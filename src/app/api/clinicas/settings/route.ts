import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://fgsxxowrwpbrotmwedrs.supabase.co";
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

const adminClient = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false },
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clinicIdParam = searchParams.get("clinicId") || searchParams.get("id_clinica") || "1";
    const clinicId = Number(clinicIdParam);

    const { data: clinica, error } = await adminClient
      .from("clinicas")
      .select("*")
      .eq("id_clinica", clinicId)
      .maybeSingle();

    if (error) {
      console.error("[API Clinicas Settings GET] Error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    if (!clinica) {
      return NextResponse.json({ success: false, error: "Clínica no encontrada" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      clinica: {
        id_clinica: clinica.id_clinica,
        nombre_clinica: clinica.nombre_clinica || "",
        nif: clinica.nif || "",
        direccion: clinica.direccion || "",
        ciudad: clinica.ciudad || "",
        pais: clinica.pais || "España",
        telefono: clinica.telefono || clinica.whatsapp_display_phone_number || "",
        email: clinica.email || "",
        descripcion: clinica.descripcion || "",
        maps: clinica.maps || "",
        duracion_cita_minutos: clinica.duracion_cita_minutos || 60,
        horas_recordatorio: clinica.horas_recordatorio || 24,
        timezone: clinica.timezone || "Europe/Madrid",
        horario_atencion: clinica.horario_atencion || null,
        phone_number_id: clinica.phone_number_id || clinica.whatsapp_phone_number_id || "",
        waba_id: clinica.waba_id || clinica.whatsapp_waba_id || "",
        whatsapp_display_phone_number: clinica.whatsapp_display_phone_number || "",
        whatsapp_verified_name: clinica.whatsapp_verified_name || "",
        whatsapp_connection_status: clinica.whatsapp_connection_status || (clinica.phone_number_id ? "connected" : "disconnected"),
      },
    });
  } catch (err: any) {
    console.error("[API Clinicas Settings GET] Unexpected error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const clinicId = Number(body.id_clinica || body.clinicId || 1);

    if (!clinicId) {
      return NextResponse.json({ success: false, error: "ID de clínica no válido" }, { status: 400 });
    }

    const updatePayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (body.nombre_clinica !== undefined) updatePayload.nombre_clinica = body.nombre_clinica.trim();
    if (body.nif !== undefined) updatePayload.nif = body.nif.trim() || null;
    if (body.direccion !== undefined) updatePayload.direccion = body.direccion.trim() || null;
    if (body.ciudad !== undefined) updatePayload.ciudad = body.ciudad.trim() || null;
    if (body.pais !== undefined) updatePayload.pais = body.pais.trim() || null;
    if (body.telefono !== undefined) updatePayload.telefono = body.telefono.trim();
    if (body.email !== undefined) updatePayload.email = body.email.trim() || null;
    if (body.descripcion !== undefined) updatePayload.descripcion = body.descripcion.trim() || null;
    if (body.maps !== undefined) updatePayload.maps = body.maps.trim() || null;
    if (body.duracion_cita_minutos !== undefined) updatePayload.duracion_cita_minutos = Number(body.duracion_cita_minutos) || 60;
    if (body.horas_recordatorio !== undefined) updatePayload.horas_recordatorio = Number(body.horas_recordatorio) || 24;
    if (body.timezone !== undefined) updatePayload.timezone = body.timezone.trim() || "Europe/Madrid";

    const { data: updated, error } = await adminClient
      .from("clinicas")
      .update(updatePayload)
      .eq("id_clinica", clinicId)
      .select()
      .maybeSingle();

    if (error) {
      console.error("[API Clinicas Settings POST] Update error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      clinica: updated,
      message: "Datos de la clínica guardados correctamente",
    });
  } catch (err: any) {
    console.error("[API Clinicas Settings POST] Unexpected error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
