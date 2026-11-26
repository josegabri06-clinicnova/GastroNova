import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const rl = checkRateLimit(`bootstrap-get:${getClientIp(request)}`, 30, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });
    if (error) {
      return NextResponse.json({ needsSetup: false });
    }
    return NextResponse.json({ needsSetup: (data?.users?.length || 0) === 0 });
  } catch {
    return NextResponse.json({ needsSetup: false });
  }
}

export async function POST(request: NextRequest) {
  try {
    const rl = checkRateLimit(
      `bootstrap-post:${getClientIp(request)}`,
      5,
      5 * 60 * 1000,
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Demasiados intentos. Espera ${rl.retryAfterSeconds}s.` },
        { status: 429 },
      );
    }

    const admin = getSupabaseAdmin();
    const { data: existing, error: listErr } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });

    if (listErr) {
      return NextResponse.json(
        { error: "No se pudo verificar el estado de usuarios." },
        { status: 500 },
      );
    }

    if ((existing?.users?.length || 0) > 0) {
      return NextResponse.json(
        {
          error:
            "El sistema ya está inicializado. Solicita una invitación al propietario.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const nombre = String(body.nombre || "").trim() || "Propietario";
    const restaurantName = String(body.restaurantName || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Introduce un correo electrónico válido." },
        { status: 400 },
      );
    }
    if (password.length < 10) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 10 caracteres." },
        { status: 400 },
      );
    }

    const { data: created, error: createErr } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: nombre,
          role: "propietario",
        },
      });

    if (createErr || !created?.user) {
      return NextResponse.json(
        { error: createErr?.message || "No se pudo crear la cuenta inicial." },
        { status: 400 },
      );
    }

    if (restaurantName) {
      await admin
        .from("restaurantes")
        .update({ nombre: restaurantName, email })
        .eq("id_restaurante", 1)
        .then(() => null, () => null);
    }

    await admin
      .from("usuarios_restaurante")
      .insert({
        user_id: created.user.id,
        id_restaurante: 1,
        nombre,
        email,
        rol: "propietario",
        departamento: "Dirección",
        pin_acceso: "1111",
        activo: true,
      })
      .then(() => null, () => null);

    return NextResponse.json({
      success: true,
      message: "Cuenta de propietario inicializada correctamente.",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error inesperado";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
