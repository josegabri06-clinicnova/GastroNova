import { NextResponse } from "next/server";
import {
  authErrorResponse,
  requireAuthenticatedUser,
  requireTenantAccess,
} from "@/lib/auth-server";
import { validateFileSignature } from "@/lib/file-security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getVisionStatus,
  VisionKeyMissingError,
  type UploadedDocPart,
} from "@/lib/albaranes/extractor";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  getQuotaForRestaurant,
  incrementQuotaForRestaurant,
} from "@/lib/ai-quota";
import { extractCierreZDocument } from "@/lib/ventas/z-extractor";

export const runtime = "nodejs";

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_FILES = 4;
const MAX_FILE_BYTES = 12 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const authed = await requireAuthenticatedUser(req);
    const form = await req.formData();

    const rawRestId = form.get("restaurantId");
    const parsedRestId =
      rawRestId && /^\d+$/.test(String(rawRestId)) ? Number(rawRestId) : null;

    const tenant = await requireTenantAccess(req, parsedRestId, [
      "propietario",
      "administrador",
      "sala",
      "gestoria",
    ]);

    const rl = checkRateLimit(`extract_z:${authed.user.id}:${getClientIp(req)}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Demasiadas lecturas rápidas. Reintenta en ${rl.retryAfterSeconds}s.`,
        },
        { status: 429 },
      );
    }

    const uploadedFiles = form.getAll("files") as File[];
    const single = form.get("file") as File | null;
    const files = uploadedFiles.length ? uploadedFiles : single ? [single] : [];

    if (!files.length) {
      return NextResponse.json(
        { error: "No se recibió ninguna foto o PDF del Cierre Z." },
        { status: 400 },
      );
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Máximo ${MAX_FILES} páginas por Cierre Z.` },
        { status: 400 },
      );
    }

    const parts: UploadedDocPart[] = [];
    for (const f of files) {
      if (f.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `El archivo "${f.name}" supera 12 MB.` },
          { status: 400 },
        );
      }
      const mime = f.type || "image/jpeg";
      if (!ALLOWED_MIMES.has(mime)) {
        return NextResponse.json(
          { error: `Formato no permitido (${mime}). Sube JPG, PNG, WebP o PDF.` },
          { status: 400 },
        );
      }
      const bytes = Buffer.from(await f.arrayBuffer());
      const sig = validateFileSignature(bytes, mime);
      if (!sig.valid) {
        return NextResponse.json(
          {
            error: `El archivo "${f.name}" no supera la verificación de firma real (magic bytes).`,
          },
          { status: 400 },
        );
      }
      parts.push({ name: f.name, mime: sig.detectedMime || mime, bytes });
    }

    const quota = await getQuotaForRestaurant(tenant.restaurantId);
    if (quota.restantes <= 0) {
      return NextResponse.json(
        {
          error: `Has alcanzado tu cuota mensual de ${quota.cuota_limite} lecturas IA (${quota.periodo}).`,
          code: "AI_QUOTA_EXCEEDED",
          quota,
        },
        { status: 429 },
      );
    }

    let restaurantName = String(form.get("restaurantName") || "").trim();
    if (!restaurantName) {
      try {
        const admin = getSupabaseAdmin();
        const { data: rest } = await admin
          .from("restaurantes")
          .select("nombre")
          .eq("id_restaurante", tenant.restaurantId)
          .maybeSingle();
        restaurantName = rest?.nombre || `Restaurante #${tenant.restaurantId}`;
      } catch {
        restaurantName = `Restaurante #${tenant.restaurantId}`;
      }
    }

    const extraction = await extractCierreZDocument(parts, restaurantName);
    const updatedQuota = await incrementQuotaForRestaurant(
      tenant.restaurantId,
      1,
      parts.length,
    );

    return NextResponse.json({
      success: true,
      cierreZ: extraction,
      quota: updatedQuota,
      vision: getVisionStatus(),
    });
  } catch (err) {
    if (err instanceof VisionKeyMissingError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 },
      );
    }
    return authErrorResponse(err);
  }
}
