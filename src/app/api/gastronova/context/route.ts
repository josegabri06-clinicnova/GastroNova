import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  authErrorResponse,
  requireAuthenticatedUser,
  requireTenantAccess,
} from "@/lib/auth-server";
import { checkRateLimit, clearRateLimit, getClientIp } from "@/lib/rate-limit";
import { DEFAULT_LOCATIONS, DEFAULT_STAFF } from "@/lib/albaranes/seed";
import type { RestaurantLocation, StaffMember } from "@/lib/gastronova-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function maskStaffMember(u: any): Omit<StaffMember, "pin_acceso"> & { pin_acceso: string } {
  return {
    id_usuario: u.id_usuario,
    id_restaurante: u.id_restaurante,
    nombre: u.nombre,
    email: u.email || "",
    telefono: u.telefono || "",
    rol: u.rol || "sala",
    departamento: u.departamento || "Sala",
    pin_acceso: "••••", // Never expose real PINs to clients
    vacaciones_anuales: Number(u.vacaciones_anuales || 30),
    activo: u.activo !== false,
  };
}

export async function GET(request: NextRequest) {
  try {
    const reqRestId =
      Number(new URL(request.url).searchParams.get("restaurantId") || "0") || null;

    const tenant = await requireTenantAccess(request, reqRestId);
    const admin = getSupabaseAdmin();

    let locations: RestaurantLocation[] = DEFAULT_LOCATIONS;
    let staff: StaffMember[] = DEFAULT_STAFF.map(maskStaffMember);
    let migrationRequired = false;

    const { data: restRows, error: restErr } = await admin
      .from("restaurantes")
      .select(
        "id_restaurante, nombre, slug, cif, direccion, ciudad, telefono, email, empresa_nombre, grupo_id, plan, cuota_albaranes_mes, fondo_caja_defecto, email_gestoria, aforo_maximo, timezone, whatsapp_connection_status",
      )
      .in("id_restaurante", tenant.allowedRestaurantIds)
      .eq("activo", true)
      .order("id_restaurante", { ascending: true });

    if (!restErr && restRows?.length) {
      locations = restRows.map((r: any) => ({
        id_restaurante: r.id_restaurante,
        nombre: r.nombre,
        slug: r.slug,
        cif: r.cif || "",
        direccion: r.direccion || "",
        ciudad: r.ciudad || "Madrid",
        telefono: r.telefono || "",
        email: r.email || "",
        empresa_nombre: r.empresa_nombre || r.nombre,
        grupo_id: r.grupo_id || "grupo-principal",
        plan: r.plan || "pro",
        cuota_albaranes_mes: Number(r.cuota_albaranes_mes || 400),
        fondo_caja_defecto: Number(r.fondo_caja_defecto || 300),
        email_gestoria: r.email_gestoria || "fiscal@gestoria.es",
        aforo_maximo: Number(r.aforo_maximo || 70),
        timezone: r.timezone || "Europe/Madrid",
        whatsapp_connection_status: r.whatsapp_connection_status || "connected",
      }));
    }

    const { data: staffRows, error: staffErr } = await admin
      .from("usuarios_restaurante")
      .select("id_usuario, id_restaurante, nombre, email, telefono, rol, departamento, vacaciones_anuales, activo")
      .eq("id_restaurante", tenant.restaurantId)
      .order("id_usuario", { ascending: true });

    if (staffErr) {
      migrationRequired = true;
    } else if (staffRows?.length) {
      staff = staffRows.map(maskStaffMember);
    }

    return NextResponse.json({
      success: true,
      locations,
      staff,
      currentRole: tenant.role,
      isSuperAdmin: tenant.isSuperAdmin,
      migrationRequired,
    });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuthenticatedUser(request);
    const body = await request.json();
    const action = String(body.action || "");
    const reqRestId = Number(body.id_restaurante || "0") || null;

    const admin = getSupabaseAdmin();

    if (action === "verify_pin") {
      const tenant = await requireTenantAccess(request, reqRestId);
      const userId = Number(body.id_usuario);
      const pin = String(body.pin || "").trim();

      const rlKey = `pin:${tenant.restaurantId}:${userId}:${getClientIp(request)}`;
      const rl = checkRateLimit(rlKey, 5, 5 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          {
            success: false,
            error: `Demasiados intentos fallidos. Bloqueado ${rl.retryAfterSeconds}s por seguridad.`,
          },
          { status: 429 },
        );
      }

      const { data: user, error } = await admin
        .from("usuarios_restaurante")
        .select("id_usuario, id_restaurante, nombre, email, telefono, rol, departamento, pin_acceso, vacaciones_anuales, activo")
        .eq("id_restaurante", tenant.restaurantId)
        .eq("id_usuario", userId)
        .eq("activo", true)
        .maybeSingle();

      if (!error && user) {
        if (String(user.pin_acceso).trim() === pin) {
          clearRateLimit(rlKey);
          return NextResponse.json({ success: true, user: maskStaffMember(user) });
        }
        return NextResponse.json(
          { success: false, error: "PIN incorrecto." },
          { status: 401 },
        );
      }

      const fallbackUser = DEFAULT_STAFF.find((s) => s.id_usuario === userId);
      if (fallbackUser && fallbackUser.pin_acceso === pin) {
        clearRateLimit(rlKey);
        return NextResponse.json({
          success: true,
          user: maskStaffMember(fallbackUser),
        });
      }
      return NextResponse.json(
        { success: false, error: "PIN incorrecto." },
        { status: 401 },
      );
    }

    if (action === "create_location") {
      const tenant = await requireTenantAccess(request, null, [
        "propietario",
        "administrador",
      ]);

      const nombre = String(body.nombre || "").trim();
      if (!nombre) {
        return NextResponse.json(
          { success: false, error: "El nombre del local es obligatorio." },
          { status: 400 },
        );
      }

      const slugBase = nombre
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

      const { data: created, error } = await admin
        .from("restaurantes")
        .insert({
          nombre,
          slug,
          cif: body.cif?.trim() || null,
          direccion: body.direccion?.trim() || "",
          ciudad: body.ciudad?.trim() || "Madrid",
          telefono: body.telefono?.trim() || "+34600000000",
          email: body.email?.trim() || tenant.email,
          aforo_maximo: Number(body.aforo_maximo || 60),
          modo_turnos: "fijos",
          activo: true,
        })
        .select("id_restaurante, nombre, slug, cif, direccion, ciudad")
        .single();

      if (error || !created) {
        return NextResponse.json(
          { success: false, error: error?.message || "No se pudo crear el local." },
          { status: 500 },
        );
      }

      await Promise.all([
        admin.from("zonas").insert([
          { id_restaurante: created.id_restaurante, nombre: "Salón Principal" },
          { id_restaurante: created.id_restaurante, nombre: "Terraza" },
        ]),
        admin.from("turnos_servicio").insert([
          {
            id_restaurante: created.id_restaurante,
            tipo: "almuerzo",
            nombre: "Comidas 1er Turno",
            hora_inicio: "13:30:00",
            hora_fin: "15:15:00",
          },
          {
            id_restaurante: created.id_restaurante,
            tipo: "cena",
            nombre: "Cenas 1er Turno",
            hora_inicio: "20:30:00",
            hora_fin: "22:30:00",
          },
        ]),
        admin
          .from("usuarios_restaurante")
          .insert({
            user_id: tenant.user.id,
            id_restaurante: created.id_restaurante,
            nombre: body.ownerName || "Propietario",
            email: tenant.email,
            rol: "propietario",
            departamento: "Dirección",
            pin_acceso: "1111",
          })
          .then(() => null, () => null),
      ]);

      return NextResponse.json({ success: true, location: created });
    }

    if (action === "update_location") {
      const tenant = await requireTenantAccess(request, reqRestId, [
        "propietario",
        "administrador",
      ]);

      const patch: Record<string, unknown> = {
        nombre: body.nombre,
        cif: body.cif || null,
        direccion: body.direccion || null,
        ciudad: body.ciudad || null,
        telefono: body.telefono || null,
        email: body.email || null,
        email_gestoria: body.email_gestoria || null,
        fondo_caja_defecto: Number(body.fondo_caja_defecto || 300),
        updated_at: new Date().toISOString(),
      };

      // Solo superadmin puede modificar plan o cuota mensual de IA (anti-escalado de cuota).
      if (tenant.isSuperAdmin && body.plan) {
        const cleanPlan = String(body.plan).toLowerCase().trim();
        const quotaMap: Record<string, number> = {
          starter: 150,
          pro: 400,
          multilocal: 1200,
        };
        if (cleanPlan in quotaMap) {
          patch.plan = cleanPlan;
          patch.cuota_albaranes_mes = quotaMap[cleanPlan];
        }
      }

      const { data, error } = await admin
        .from("restaurantes")
        .update(patch)
        .eq("id_restaurante", tenant.restaurantId)
        .select("id_restaurante, nombre, slug, cif, direccion, ciudad, plan, cuota_albaranes_mes")
        .maybeSingle();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, location: data });
    }

    if (action === "upsert_staff") {
      const tenant = await requireTenantAccess(request, reqRestId, [
        "propietario",
        "administrador",
      ]);

      const rawPin = String(body.pin_acceso || "").trim();
      const validPin = /^\d{4}$/.test(rawPin) ? rawPin : undefined;
      const cleanEmail = body.email?.trim().toLowerCase() || "";
      const cleanName = String(body.nombre || "").trim();
      const crearAcceso = Boolean(body.crearAcceso && cleanEmail);

      let invitedUserId: string | null = null;
      let emailSent = false;
      let inviteLink: string | null = null;

      if (crearAcceso && cleanEmail) {
        const origin =
          request.headers.get("origin") ||
          request.nextUrl.origin ||
          process.env.NEXT_PUBLIC_APP_URL ||
          "https://gastronova.es";
        const redirectTo = `${origin}/admin/nueva-contrasena`;

        try {
          const { data: invData, error: invErr } =
            await admin.auth.admin.inviteUserByEmail(cleanEmail, {
              redirectTo,
              data: {
                full_name: cleanName,
                role: body.rol || "sala",
                restaurant_id: tenant.restaurantId,
              },
            });

          if (!invErr && invData?.user) {
            invitedUserId = invData.user.id;
            emailSent = true;
          } else {
            const { data: usersList } = await admin.auth.admin.listUsers({
              page: 1,
              perPage: 1000,
            });
            const found = usersList?.users?.find(
              (u) => u.email?.toLowerCase() === cleanEmail,
            );
            if (found) {
              invitedUserId = found.id;
            } else {
              const { data: createdAuth } = await admin.auth.admin.createUser({
                email: cleanEmail,
                email_confirm: true,
                user_metadata: {
                  full_name: cleanName,
                  role: body.rol || "sala",
                  restaurant_id: tenant.restaurantId,
                },
              });
              if (createdAuth?.user) invitedUserId = createdAuth.user.id;
            }
          }

          const { data: linkData } = await admin.auth.admin.generateLink({
            type: "recovery",
            email: cleanEmail,
            options: { redirectTo },
          });
          if (linkData?.properties?.action_link) {
            inviteLink = linkData.properties.action_link;
          }
        } catch { }
      }

      const payload: Record<string, unknown> = {
        id_restaurante: tenant.restaurantId,
        nombre: cleanName,
        email: cleanEmail || null,
        telefono: body.telefono?.trim() || null,
        rol: body.rol || "sala",
        departamento: body.departamento || "Sala",
        vacaciones_anuales: Number(body.vacaciones_anuales || 30),
        activo: body.activo !== false,
        updated_at: new Date().toISOString(),
      };
      if (invitedUserId) payload.user_id = invitedUserId;
      if (validPin) payload.pin_acceso = validPin;

      if (body.id_usuario) {
        const { data, error } = await admin
          .from("usuarios_restaurante")
          .update(payload)
          .eq("id_usuario", Number(body.id_usuario))
          .eq("id_restaurante", tenant.restaurantId)
          .select("id_usuario, id_restaurante, nombre, email, telefono, rol, departamento, vacaciones_anuales, activo")
          .single();
        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        return NextResponse.json({
          success: true,
          member: maskStaffMember(data),
          emailSent,
          inviteLink,
        });
      }

      if (!validPin) payload.pin_acceso = "1111";
      const { data, error } = await admin
        .from("usuarios_restaurante")
        .insert(payload)
        .select("id_usuario, id_restaurante, nombre, email, telefono, rol, departamento, vacaciones_anuales, activo")
        .single();
      if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      return NextResponse.json({
        success: true,
        member: maskStaffMember(data),
        emailSent,
        inviteLink,
      });
    }

    return NextResponse.json({ success: false, error: "Acción no soportada" }, { status: 400 });
  } catch (err) {
    return authErrorResponse(err);
  }
}
