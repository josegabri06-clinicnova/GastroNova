import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  authErrorResponse,
  requireAuthenticatedUser,
  requireTenantAccess,
} from "@/lib/auth-server";
import { validateFileSignature } from "@/lib/file-security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getQuotaForRestaurant,
  incrementQuotaForRestaurant,
} from "@/lib/ai-quota";
import {
  extractPurchaseDocument,
  getVisionStatus,
  VisionKeyMissingError,
  type UploadedDocPart,
} from "@/lib/albaranes/extractor";
import { createSeedOperationsState } from "@/lib/albaranes/seed";
import type {
  ProductRecord,
  SupplierRecord,
} from "@/lib/gastronova-types";

export const runtime = "nodejs";

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_FILES = 6;
const MAX_FILE_BYTES = 12 * 1024 * 1024;

async function loadRestaurantCatalog(
  restaurantId: number,
  fallbackCatalogRaw: FormDataEntryValue | null,
): Promise<{
  restaurantName: string;
  restaurantTax?: string;
  suppliers: SupplierRecord[];
  products: ProductRecord[];
}> {
  let restaurantName = "GastroNova Restaurante";
  let restaurantTax: string | undefined;
  let suppliers: SupplierRecord[] = [];
  let products: ProductRecord[] = [];

  try {
    const admin = getSupabaseAdmin();
    const { data: rest } = await admin
      .from("restaurantes")
      .select("nombre, cif")
      .eq("id_restaurante", restaurantId)
      .maybeSingle();

    if (rest?.nombre) restaurantName = rest.nombre;
    if (rest?.cif) restaurantTax = rest.cif;

    const [supRes, prodRes] = await Promise.all([
      admin
        .from("proveedores")
        .select("*")
        .eq("id_restaurante", restaurantId)
        .eq("activo", true),
      admin
        .from("materias_primas")
        .select("*")
        .eq("id_restaurante", restaurantId)
        .eq("activo", true),
    ]);

    if (!supRes.error && supRes.data?.length) {
      suppliers = supRes.data.map((s: any) => ({
        id: String(s.id_proveedor),
        name: s.nombre,
        legal: s.razon_social || s.nombre,
        tax: s.cif || "",
        phone: s.telefono || "",
        email: s.email || "",
        category: s.categoria || "General",
        contact: s.contacto || "",
        terms: s.condiciones_pago || "30 días",
        notes: s.notas || "",
        active: s.activo !== false,
      }));
    }

    if (!prodRes.error && prodRes.data?.length) {
      products = prodRes.data.map((p: any) => ({
        id: String(p.id_producto),
        sku: p.sku || undefined,
        name: p.nombre,
        aliases: Array.isArray(p.aliases) ? p.aliases : [],
        category: p.categoria || "Despensa",
        unit: p.unidad || "kg",
        packUnit: p.unidad_pack || undefined,
        packQty: p.factor_pack ? Number(p.factor_pack) : undefined,
        location: p.ubicacion || "Almacén",
        min: Number(p.stock_minimo || 0),
        stock: Number(p.stock_actual || 0),
        tax: Number(p.iva_defecto ?? 10),
        updated: String(p.updated_at || "").slice(0, 10),
      }));
    }
  } catch { }

  if ((!suppliers.length || !products.length) && typeof fallbackCatalogRaw === "string" && fallbackCatalogRaw.trim()) {
    try {
      const parsed = JSON.parse(fallbackCatalogRaw) as {
        suppliers?: SupplierRecord[];
        products?: ProductRecord[];
      };
      if (!suppliers.length && Array.isArray(parsed.suppliers)) {
        suppliers = parsed.suppliers.slice(0, 100);
      }
      if (!products.length && Array.isArray(parsed.products)) {
        products = parsed.products.slice(0, 150);
      }
    } catch { }
  }

  if (!suppliers.length || !products.length) {
    const seed = createSeedOperationsState(new Date().toISOString().slice(0, 10));
    if (!suppliers.length) suppliers = seed.suppliers;
    if (!products.length) products = seed.products;
  }

  return { restaurantName, restaurantTax, suppliers, products };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reqRestId = Number(searchParams.get("restaurantId") || "0") || null;
    const tenant = await requireTenantAccess(request, reqRestId);
    const quota = await getQuotaForRestaurant(tenant.restaurantId);
    return NextResponse.json({
      ...getVisionStatus(),
      quota,
    });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAuthenticatedUser(req);
    const form = await req.formData();
    const reqRestId = Number(form.get("restaurantId") || "0") || null;

    const tenant = await requireTenantAccess(req, reqRestId, [
      "propietario",
      "administrador",
      "cocina",
      "compras",
    ]);

    const rl = checkRateLimit(
      `extract:${tenant.user.id}:${getClientIp(req)}`,
      20,
      60 * 1000,
    );
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Demasiadas peticiones de extracción. Espera ${rl.retryAfterSeconds}s.`,
        },
        { status: 429 },
      );
    }

    const quota = await getQuotaForRestaurant(tenant.restaurantId);
    if (quota.documentos_procesados >= quota.cuota_limite) {
      return NextResponse.json(
        {
          error: `Has alcanzado la cuota mensual de ${quota.cuota_limite} documentos IA para este local (${quota.periodo}). Amplía tu plan para seguir procesando albaranes.`,
          code: "QUOTA_EXCEEDED",
          quota,
        },
        { status: 429 },
      );
    }

    const rawFiles = form
      .getAll("files")
      .concat(form.getAll("file"))
      .filter((v): v is File => v instanceof File && v.size > 0);

    if (!rawFiles.length) {
      return NextResponse.json(
        { error: "Adjunta al menos una imagen o PDF." },
        { status: 400 },
      );
    }
    if (rawFiles.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Máximo ${MAX_FILES} páginas por documento.` },
        { status: 400 },
      );
    }

    const parts: UploadedDocPart[] = [];
    for (const file of rawFiles) {
      const mime =
        file.type ||
        (file.name.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "image/jpeg");
      if (!ALLOWED_MIMES.has(mime)) {
        return NextResponse.json(
          { error: `Formato no compatible (${file.name}): usa JPG, PNG, WebP o PDF.` },
          { status: 400 },
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `El archivo ${file.name} supera el límite de 12 MB.` },
          { status: 400 },
        );
      }
      const bytes = Buffer.from(await file.arrayBuffer());
      const sig = validateFileSignature(bytes, mime);
      if (!sig.valid) {
        return NextResponse.json(
          {
            error: `El archivo «${file.name}» no supera la verificación de firma real (magic bytes).`,
          },
          { status: 400 },
        );
      }
      parts.push({ name: file.name, mime: sig.detectedMime || mime, bytes });
    }

    const catalog = await loadRestaurantCatalog(
      tenant.restaurantId,
      form.get("catalog"),
    );

    const result = await extractPurchaseDocument(parts, catalog);
    const updatedQuota = await incrementQuotaForRestaurant(
      tenant.restaurantId,
      1,
      parts.length,
      quota.cuota_limite,
    );

    return NextResponse.json({
      ...result,
      quota: updatedQuota,
    });
  } catch (err) {
    if (err instanceof VisionKeyMissingError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          status: getVisionStatus(),
        },
        { status: 422 },
      );
    }
    return authErrorResponse(err);
  }
}
