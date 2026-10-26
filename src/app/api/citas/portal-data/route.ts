import { NextRequest, NextResponse } from "next/server";
import { supabase, getClinicByPhoneOrId, getCalendarForWorker } from "@/lib/supabase";
import { FLOW_REPLICA_TREATMENTS } from "@/lib/bot-engine";
import { DateTime } from "luxon";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clinicIdParam = searchParams.get("clinic") || searchParams.get("clinicId") || "1";
    const phoneParam = searchParams.get("phone") || searchParams.get("patientPhone") || "";
    const clinicId = Number(clinicIdParam);

    // 1. Obtener datos de la clínica
    const clinic = await getClinicByPhoneOrId(clinicId);

    // 2. Obtener doctores activos de la clínica
    let doctors: any[] = [];
    if (supabase) {
      const { data: workersData } = await supabase
        .from("trabajadores_v2")
        .select("id_trabajador, nombre, especialidad, rol, id_calendario_google, activo")
        .eq("id_clinica", clinicId)
        .eq("activo", true)
        .order("id_trabajador", { ascending: true });

      if (workersData && workersData.length > 0) {
        doctors = workersData.map((w) => ({
          id: w.id_trabajador,
          name: w.nombre,
          specialty: w.especialidad || "Odontología General",
          role: w.rol || "dentista",
          hasCustomCalendar: !!w.id_calendario_google,
        }));
      }
    }

    // Si no hay doctores registrados, proveer doctores por defecto
    if (doctors.length === 0) {
      doctors = [
        { id: 1, name: "Dr. Jose", specialty: "Odontología General", role: "dentista" },
        { id: 2, name: "Dr. Manuel", specialty: "Cirugía e Implantes", role: "dentista" },
      ];
    }

    // 3. Obtener citas activas del paciente si se especificó teléfono
    let activeAppointments: any[] = [];
    const cleanPhone = phoneParam.replace(/\D/g, "");
    if (cleanPhone && supabase) {
      const tz = clinic.timezone || "Europe/Madrid";
      const nowIso = DateTime.now().setZone(tz).toISO()!;

      // Buscar citas con teléfono exacto o sufijo de 9 dígitos
      const phoneSuffix = cleanPhone.slice(-9);

      const { data: apptsData } = await supabase
        .from("citas_generadas_v2")
        .select("*")
        .eq("id_clinica", clinicId)
        .or(`telefono.ilike.%${phoneSuffix}%,telefono.eq.${cleanPhone}`)
        .gte("fecha", nowIso.slice(0, 10))
        .not("estado", "in", '("Cancelada","cancelled","Cancelado","No Show","no_show")')
        .order("fecha", { ascending: true });

      if (apptsData && apptsData.length > 0) {
        activeAppointments = apptsData.map((a) => {
          const dt = a.fecha ? DateTime.fromISO(a.fecha, { zone: tz }) : null;
          return {
            id: a.id_cita,
            date: dt && dt.isValid ? dt.toFormat("yyyy-MM-dd") : a.fecha,
            dateFormatted: dt && dt.isValid ? dt.setLocale("es").toFormat("EEEE, d 'de' MMMM 'de' yyyy") : a.fecha,
            time: dt && dt.isValid ? dt.toFormat("HH:mm") : "10:00",
            doctor: a.doctor || "Especialista",
            treatment: a.motivo || "Consulta General",
            status: a.estado || "Confirmada",
            patientName: a.nombre_cliente || "Paciente",
            googleCalendarEventId: a.google_calendar_event_id,
          };
        });
      }
    }

    const safeSchedule =
      typeof clinic.horario_atencion === "string" && clinic.horario_atencion.trim()
        ? clinic.horario_atencion.trim()
        : "L-V 09:00 - 14:30 / 16:00 - 20:30 h";

    return NextResponse.json({
      success: true,
      clinic: {
        id: Number(clinic.id_clinica) || 1,
        name: typeof clinic.nombre_clinica === "string" ? clinic.nombre_clinica : "Clínica Dental",
        phone: typeof clinic.telefono === "string" ? clinic.telefono : "",
        address: typeof (clinic as any).direccion === "string" ? (clinic as any).direccion : "",
        city: typeof (clinic as any).ciudad === "string" ? (clinic as any).ciudad : "",
        schedule: safeSchedule,
        timezone: typeof clinic.timezone === "string" ? clinic.timezone : "Europe/Madrid",
      },
      doctors,
      treatments: FLOW_REPLICA_TREATMENTS,
      activeAppointments,
    });
  } catch (error: any) {
    console.error("[Portal Data API] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error al cargar datos del portal" },
      { status: 500 }
    );
  }
}
