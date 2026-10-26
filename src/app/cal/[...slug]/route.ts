import { NextRequest, NextResponse } from "next/server";
import { supabase, getWorkerNameById, mapWorkerIdToDoctorName } from "@/lib/supabase";
import {
  generateGoogleCalendarUrl,
  generateIcsContent,
  CalendarEventPayload,
} from "@/lib/calendar-links";
import { DateTime } from "luxon";

/**
 * Endpoint de redirección inteligente y acortador de URLs de calendario:
 * - /cal/g/[id]     -> Redirige (302) a Google Calendar pre-llenado (Android / Web)
 * - /cal/i/[id]     -> Descarga directa / apertura nativa de archivo .ics (iPhone / Mac)
 * - /cal/[id]       -> Detección inteligente por User-Agent (iOS -> .ics, Android -> Google, Desktop -> landing)
 */
export async function GET(
  req: NextRequest,
  props: { params: Promise<{ slug?: string[] }> }
) {
  try {
    const { slug = [] } = await props.params;
    const { searchParams } = new URL(req.url);

    // Determinar tipo y ID de cita
    let type = "";
    let appointmentId = "";

    if (slug.length >= 2) {
      // Formato: /cal/g/349 o /cal/i/349 o /cal/google/349
      type = slug[0].toLowerCase();
      appointmentId = slug[1];
    } else if (slug.length === 1) {
      const first = slug[0].toLowerCase();
      if (first === "g" || first === "google" || first === "android") {
        type = "g";
        appointmentId = searchParams.get("id") || "";
      } else if (first === "i" || first === "apple" || first === "ios" || first === "ics") {
        type = "i";
        appointmentId = searchParams.get("id") || "";
      } else {
        // Formato: /cal/349 (smart link sin prefijo de plataforma)
        appointmentId = slug[0];
      }
    } else {
      appointmentId = searchParams.get("id") || "";
      type = (searchParams.get("type") || "").toLowerCase();
    }

    // Si no se especificó tipo, detectar por User-Agent
    const userAgent = req.headers.get("user-agent") || "";
    const isIos = /iPad|iPhone|iPod/i.test(userAgent);
    const isAndroid = /Android/i.test(userAgent);

    if (!type) {
      if (isIos) {
        type = "i";
      } else if (isAndroid) {
        type = "g";
      } else {
        type = "landing";
      }
    }

    // Normalizar tipos
    const isGoogle = type === "g" || type === "google" || type === "android";
    const isApple = type === "i" || type === "apple" || type === "ios" || type === "ics";

    // Si es desktop o se pidió landing explícita
    if (type === "landing" || (!isGoogle && !isApple)) {
      const destination = appointmentId
        ? `/citas/calendario?id=${appointmentId}`
        : `/citas/calendario`;
      return NextResponse.redirect(new URL(destination, req.url), 302);
    }

    // Buscar detalles de la cita en Supabase
    let title = searchParams.get("title") || "Cita Médica en ClinicNova";
    let description = "Cita programada en la clínica dental ClinicNova.";
    let location = searchParams.get("clinic") || "ClinicNova";
    let startIso = searchParams.get("start") || DateTime.now().setZone("Europe/Madrid").toISO()!;
    let endIso = searchParams.get("end") || "";
    let doctorName = searchParams.get("doctor") || "Dr. Jose";
    let patientName = searchParams.get("patient") || "Paciente";

    if (appointmentId && supabase) {
      const isNumeric = /^\d+$/.test(appointmentId);
      const query = supabase.from("citas_generadas_v2").select("*");
      const { data: appt } = isNumeric
        ? await query.eq("id_cita", Number(appointmentId)).maybeSingle()
        : await query.eq("id_googlecalendar", appointmentId).maybeSingle();

      if (appt) {
        doctorName = appt.id_trabajador
          ? (await getWorkerNameById(appt.id_trabajador)) || mapWorkerIdToDoctorName(appt.id_trabajador)
          : (appt.doctor || "Dr. Jose");

        const clinicName = appt.clinica || "ClinicNova";
        patientName = appt.nombre_cliente || "Paciente";
        const motivo = appt.motivo || "Consulta / Revisión";

        title = `Cita Dental en ${clinicName} - ${doctorName}`;
        description =
          `Cita médica para: ${patientName}\n` +
          `Especialista: ${doctorName}\n` +
          `Motivo: ${motivo}\n` +
          `Clínica: ${clinicName}\n` +
          `Estado: Confirmada`;
        location = `${clinicName}`;
        startIso = appt.fecha || startIso;
        endIso = appt.fecha_fin || "";
      }
    }

    const eventPayload: CalendarEventPayload = {
      id: appointmentId,
      title,
      description,
      location,
      startIso,
      endIso,
      clinicName: location,
      doctorName,
      patientName,
    };

    // Caso 1: Google Calendar (Android / PC) -> Redirección 302 directa
    if (isGoogle) {
      const googleUrl = generateGoogleCalendarUrl(eventPayload);
      return NextResponse.redirect(googleUrl, { status: 302 });
    }

    // Caso 2: Apple Calendar (iPhone / iPad / Mac) -> Generar archivo .ics con alarmas nativas
    if (isApple) {
      const icsString = generateIcsContent(eventPayload);
      return new NextResponse(icsString, {
        status: 200,
        headers: {
          "Content-Type": "text/calendar; charset=utf-8",
          "Content-Disposition": 'inline; filename="cita-clinicnova.ics"',
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      });
    }

    // Fallback de seguridad
    return NextResponse.redirect(new URL(`/citas/calendario?id=${appointmentId}`, req.url), 302);
  } catch (error) {
    console.error("[Cal Shortener API] Error procesando enlace de calendario:", error);
    return NextResponse.redirect(new URL("/citas/calendario", req.url), 302);
  }
}
