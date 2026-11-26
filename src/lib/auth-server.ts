import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "./supabase-admin";
import { isSuperAdminEmail } from "@/utils/superadmin";
import type { StaffRole } from "./gastronova-types";

export interface AuthenticatedTenant {
  user: User;
  email: string;
  isSuperAdmin: boolean;
  restaurantId: number;
  allowedRestaurantIds: number[];
  role: StaffRole;
}

export class AuthError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  // Fallback: inspect Supabase auth cookie if present
  const cookieHeader = request.headers.get("cookie") || "";
  if (cookieHeader) {
    for (const part of cookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      if (k.startsWith("sb-") && k.endsWith("-auth-token")) {
        try {
          const parsed = JSON.parse(v);
          if (typeof parsed?.access_token === "string") return parsed.access_token;
          if (Array.isArray(parsed) && typeof parsed[0] === "string") return parsed[0];
        } catch {}
      }
    }
  }

  return null;
}

/**
 * Verifies the Supabase JWT server-side. Rejects unauthenticated requests with 401.
 */
export async function requireAuthenticatedUser(request: Request): Promise<{
  user: User;
  email: string;
  isSuperAdmin: boolean;
}> {
  const token = extractBearerToken(request);
  if (!token) {
    throw new AuthError("Sesión requerida. Inicia sesión para continuar.", 401);
  }

  const admin = getSupabaseAdmin();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user?.email) {
    throw new AuthError("Sesión inválida o expirada.", 401);
  }

  const email = data.user.email.trim().toLowerCase();
  return {
    user: data.user,
    email,
    isSuperAdmin: isSuperAdminEmail(email),
  };
}

/**
 * Verifies both authentication (401) and strict tenant ownership + optional role check (403).
 */
export async function requireTenantAccess(
  request: Request,
  requestedRestaurantId?: number | null,
  allowedRoles?: StaffRole[],
): Promise<AuthenticatedTenant> {
  const { user, email, isSuperAdmin } = await requireAuthenticatedUser(request);
  const admin = getSupabaseAdmin();

  let memberships: { id_usuario: number; id_restaurante: number; rol: StaffRole; user_id: string | null }[] = [];

  try {
    const { data, error } = await admin
      .from("usuarios_restaurante")
      .select("id_usuario, id_restaurante, rol, user_id, email, activo")
      .or(`user_id.eq.${user.id},email.eq.${email}`)
      .eq("activo", true);

    if (!error && data?.length) {
      memberships = data.map((m: any) => ({
        id_usuario: m.id_usuario,
        id_restaurante: Number(m.id_restaurante),
        rol: (m.rol || "sala") as StaffRole,
        user_id: m.user_id || null,
      }));

      // Bind user_id automatically on first verified login
      const unbound = memberships.filter((m) => !m.user_id);
      if (unbound.length) {
        await admin
          .from("usuarios_restaurante")
          .update({ user_id: user.id })
          .in("id_usuario", unbound.map((u) => u.id_usuario));
      }
    }
  } catch {
    // Table may not be migrated yet; handled below only for superadmin
  }

  if (isSuperAdmin) {
    let allIds = memberships.map((m) => m.id_restaurante);
    try {
      const { data: restRows } = await admin
        .from("restaurantes")
        .select("id_restaurante")
        .eq("activo", true);
      if (restRows?.length) {
        allIds = restRows.map((r: any) => Number(r.id_restaurante));
      }
    } catch {}
    const uniqueIds = [...new Set(allIds.length ? allIds : [1])];
    const targetId =
      requestedRestaurantId && uniqueIds.includes(requestedRestaurantId)
        ? requestedRestaurantId
        : uniqueIds[0];

    if (requestedRestaurantId && !uniqueIds.includes(requestedRestaurantId)) {
      throw new AuthError("El restaurante solicitado no existe o está inactivo.", 404);
    }

    return {
      user,
      email,
      isSuperAdmin: true,
      restaurantId: targetId,
      allowedRestaurantIds: uniqueIds,
      role: "propietario",
    };
  }

  if (!memberships.length) {
    throw new AuthError(
      "Tu usuario no está asignado a ningún restaurante activo en GastroNova.",
      403,
    );
  }

  const allowedIds = [...new Set(memberships.map((m) => m.id_restaurante))];
  const targetId = requestedRestaurantId || allowedIds[0];

  if (!allowedIds.includes(targetId)) {
    throw new AuthError(
      "Acceso denegado: no tienes permisos sobre este restaurante.",
      403,
    );
  }

  const activeMembership =
    memberships.find((m) => m.id_restaurante === targetId) || memberships[0];

  if (allowedRoles && allowedRoles.length && !allowedRoles.includes(activeMembership.rol)) {
    throw new AuthError(
      "Permisos insuficientes para realizar esta operación.",
      403,
    );
  }

  return {
    user,
    email,
    isSuperAdmin: false,
    restaurantId: targetId,
    allowedRestaurantIds: allowedIds,
    role: activeMembership.rol,
  };
}

export function authErrorResponse(err: unknown): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: err.status },
    );
  }
  const msg = err instanceof Error ? err.message : "Error interno";
  return NextResponse.json({ success: false, error: msg }, { status: 500 });
}

/**
 * Verifies Meta WhatsApp webhook HMAC-SHA256 signature when META_APP_SECRET is set.
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const secret = process.env.META_APP_SECRET?.trim();
  if (!secret) return true; // Only enforced when META_APP_SECRET is configured
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) return false;

  const expected =
    "sha256=" +
    crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Protects internal cron routes against unauthorized public invocation.
 */
export function isAuthorizedCronRequest(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return process.env.NODE_ENV !== "production";
  }
  const auth = request.headers.get("authorization") || "";
  return auth === `Bearer ${cronSecret}`;
}
