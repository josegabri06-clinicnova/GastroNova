import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  authErrorResponse,
  requireAuthenticatedUser,
  requireTenantAccess,
} from "@/lib/auth-server";
import {
  assertSafeTenantStoragePath,
  sanitizeStorageFilename,
  validateFileSignature,
} from "@/lib/file-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "albaranes-originales";
const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_FILE_BYTES = 12 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    await requireAuthenticatedUser(req);
    const form = await req.formData();
    const restaurantId = Number(form.get("restaurantId") || "0") || null;
    const docId = String(form.get("docId") || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "");

    const tenant = await requireTenantAccess(req, restaurantId, [
      "propietario",
      "administrador",
      "cocina",
      "compras",
    ]);

    const rawFiles = form
      .getAll("files")
      .concat(form.getAll("file"))
      .filter((v): v is File => v instanceof File && v.size > 0);

    if (!rawFiles.length) {
      return NextResponse.json(
        { error: "No se adjuntaron archivos." },
        { status: 400 },
      );
    }

    const admin = getSupabaseAdmin();
    const uploadedPaths: string[] = [];

    for (let i = 0; i < rawFiles.length && i < 6; i++) {
      const file = rawFiles[i];
      const claimedMime =
        file.type ||
        (file.name.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "image/jpeg");

      if (!ALLOWED_MIMES.has(claimedMime) || file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `Archivo inválido o superior a 12 MB (${file.name}).` },
          { status: 400 },
        );
      }

      const bytes = Buffer.from(await file.arrayBuffer());
      const sig = validateFileSignature(bytes, claimedMime);
      if (!sig.valid) {
        return NextResponse.json(
          {
            error: `El contenido real de «${file.name}» no coincide con un JPG, PNG, WebP o PDF válido.`,
          },
          { status: 400 },
        );
      }

      const safeName = sanitizeStorageFilename(file.name);
      const storagePath = `${tenant.restaurantId}/${docId}/${i}_${safeName}`;

      const { error } = await admin.storage
        .from(BUCKET)
        .upload(storagePath, bytes, {
          contentType: sig.detectedMime || claimedMime,
          upsert: false,
        });

      if (error) {
        return NextResponse.json(
          { error: `Error guardando original en Storage: ${error.message}` },
          { status: 500 },
        );
      }
      uploadedPaths.push(storagePath);
    }

    return NextResponse.json({ success: true, paths: uploadedPaths });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = Number(searchParams.get("restaurantId") || "0") || null;
    const rawPath = searchParams.get("path") || "";

    const tenant = await requireTenantAccess(req, restaurantId);
    const safePath = assertSafeTenantStoragePath(rawPath, tenant.restaurantId);

    const admin = getSupabaseAdmin();
    const { data, error } = await admin.storage.from(BUCKET).download(safePath);

    if (error || !data) {
      return NextResponse.json(
        { error: "Documento original no encontrado." },
        { status: 404 },
      );
    }

    const buf = Buffer.from(await data.arrayBuffer());
    const lower = safePath.toLowerCase();
    const contentType = lower.endsWith(".pdf")
      ? "application/pdf"
      : lower.endsWith(".png")
        ? "image/png"
        : lower.endsWith(".webp")
          ? "image/webp"
          : "image/jpeg";

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Security-Policy": "sandbox",
      },
    });
  } catch (err) {
    return authErrorResponse(err);
  }
}
