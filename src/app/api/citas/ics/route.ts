import { NextRequest, NextResponse } from "next/server";
import { supabase, getWorkerNameById, mapWorkerIdToDoctorName } from "@/lib/supabase";
import { generateIcsContent } from "@/lib/calendar-links";
import { DateTime } from "luxon";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const paramTitle = searchParams.get("title");
    const paramStart = searchParams.get("start");
    const paramDoctor = searchParams.get("doctor");
    const paramClinic = searchParams.get("clinic");

    let title = paramTitle || "Cita Médica";
    let description = "Cita programada en la clínica.";
    let location = paramClinic || "ClinicNova";
    let startIso = paramStart || DateTime.now().setZone("Europe/Madrid").toISO()!;
    let endIso = "";
    let appointmentId = id || "";

    if (id && supabase) {
      const isNumeric = /^\d+$/.test(id);
      const query = supabase.from("citas_generadas_v2").select("*");
      const { data: appt } = isNumeric
        ? await query.eq("id_cita", Number(id)).maybeSingle()
        : await query.eq("id_googlecalendar", id).maybeSingle();

      if (appt) {
        appointmentId = String(appt.id_cita);
        const doctorName = appt.id_trabajador
          ? (await getWorkerNameById(appt.id_trabajador)) || mapWorkerIdToDoctorName(appt.id_trabajador)
          : "Especialista";

        const clinicName = paramClinic || "ClinicNova";
        const patientName = appt.nombre_cliente || "Paciente";
        const motivo = appt.motivo || "Consulta / Revisión";

        title = `Cita Dental en ${clinicName} - ${doctorName}`;
        description =
          `Cita médica para: ${patientName}\\n` +
          `Especialista: ${doctorName}\\n` +
          `Motivo: ${motivo}\\n` +
          `Clínica: ${clinicName}\\n` +
          `Estado: Confirmada`;
        location = `${clinicName} - Tu Clínica Dental de Confianza`;
        startIso = appt.fecha || startIso;
        endIso = appt.fecha_fin || "";
      }
    }

    const icsString = generateIcsContent({
      id: appointmentId,
      title,
      description,
      location,
      startIso,
      endIso,
    });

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
  } catch (error) {
    console.error("[ICS API] Error generando archivo iCalendar:", error);
    return NextResponse.json({ error: "Error generando calendario" }, { status: 500 });
  }
}
