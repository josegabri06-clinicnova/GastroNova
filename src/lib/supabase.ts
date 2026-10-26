import { createClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { AppointmentRecord, BotSessionData, BotState } from "./types";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://fgsxxowrwpbrotmwedrs.supabase.co";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_BtMhTCH2nJQbriicNp5dcA_SVrXRtHD";

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: typeof window !== "undefined",
    autoRefreshToken: typeof window !== "undefined",
  },
});

// Memoria caché temporal en caso de fallback
const inMemorySessions = new Map<string, BotSessionData>();

export interface ClinicConfig {
  id_clinica: number;
  nombre_clinica: string;
  telefono: string;
  phone_number_id?: string;
  timezone: string;
  horario_atencion?: any;
  horas_recordatorio?: number;
  maps?: string;
}

/**
 * Normaliza variantes de números de teléfono para búsquedas en BD
 */
export function getPhoneVariants(phone: string): string[] {
  const raw = (phone || "").trim();
  const digits = raw.replace(/\D/g, "");
  const variants = new Set<string>();

  if (raw) variants.add(raw);
  if (digits) {
    variants.add(digits);
    variants.add(`+${digits}`);
    if (digits.startsWith("34") && digits.length === 11) {
      variants.add(digits.slice(2));
      variants.add(`+34${digits.slice(2)}`);
    } else if (digits.length === 9) {
      variants.add(`34${digits}`);
      variants.add(`+34${digits}`);
    }
  }
  return Array.from(variants);
}

/**
 * Obtiene la configuración de una clínica por su phone_number_id o ID
 */
export async function getClinicByPhoneOrId(
  identifier?: string | number
): Promise<ClinicConfig> {
  const fallback: ClinicConfig = {
    id_clinica: 1,
    nombre_clinica: "Clínica ClinicNova",
    telefono: "34618298911",
    phone_number_id: "922866517583306",
    timezone: "Europe/Madrid",
    horas_recordatorio: 24,
    maps: "https://maps.app.goo.gl/SSq6mbeb1fefePz76",
  };

  if (!supabase || !identifier) return fallback;

  try {
    const idStr = String(identifier).trim();
    const isNumeric = /^\d+$/.test(idStr);

    let query = supabase.from("clinicas").select("*");
    if (isNumeric && Number(idStr) < 1000) {
      query = query.eq("id_clinica", Number(idStr));
    } else {
      query = query.or(`whatsapp_phone_number_id.eq.${idStr},phone_number_id.eq.${idStr},whatsapp_display_phone_number.eq.${idStr},telefono.eq.${idStr}`);
    }

    const { data, error } = await query.maybeSingle();
    if (!error && data) {
      return {
        id_clinica: data.id_clinica,
        nombre_clinica: data.nombre_clinica || "Clínica Dental",
        telefono: data.whatsapp_display_phone_number || data.telefono,
        phone_number_id: data.whatsapp_phone_number_id || data.phone_number_id,
        timezone: data.timezone || "Europe/Madrid",
        horario_atencion: data.horario_atencion,
        horas_recordatorio: data.horas_recordatorio || 24,
        maps: data.maps || fallback.maps,
      };
    }
  } catch (err) {
    console.error("[Supabase] Error obteniendo clínica:", err);
  }
  return fallback;
}

/**
 * Obtiene la lista dinámica de doctores activos de una clínica para el WhatsApp Flow
 */
export async function getWorkersForClinic(
  clinicId: number = 1
): Promise<Array<{ id: string; title: string }>> {
  if (!supabase) {
    return [
      { id: "1", title: "👨‍⚕️ Dr. Jose" },
      { id: "2", title: "👨‍⚕️ Dr. Manuel" },
    ];
  }

  try {
    const { data, error } = await supabase
      .from("trabajadores_v2")
      .select("id_trabajador, nombre")
      .eq("id_clinica", clinicId)
      .eq("activo", true)
      .order("id_trabajador", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((w) => ({
        id: String(w.id_trabajador),
        title: w.nombre.startsWith("Dr") || w.nombre.startsWith("Dra") || w.nombre.startsWith("👨‍⚕️") || w.nombre.startsWith("👩‍⚕️")
          ? w.nombre
          : `👨‍⚕️ ${w.nombre}`,
      }));
    }
  } catch (err) {
    console.error("[Supabase] Error obteniendo doctores:", err);
  }

  return [
    { id: "1", title: "👨‍⚕️ Dr. Jose" },
    { id: "2", title: "👨‍⚕️ Dr. Manuel" },
  ];
}

/**
 * Obtiene el Google Calendar ID configurado para un trabajador
 */
export async function getCalendarForWorker(workerId: number): Promise<string | null> {
  if (!supabase || !workerId) return null;
  try {
    const { data } = await supabase
      .from("trabajadores_v2")
      .select("id_calendario_google")
      .eq("id_trabajador", workerId)
      .maybeSingle();
    return data?.id_calendario_google || null;
  } catch {
    return null;
  }
}

/**
 * Obtiene o crea un cliente en la tabla `clientes` vinculada a la clínica
 */
export async function getOrCreateCliente(
  phone: string,
  fullName: string,
  clinicId: number = 1
): Promise<number | null> {
  if (!supabase || !phone) return null;

  try {
    const variants = getPhoneVariants(phone);
    const { data: existing } = await supabase
      .from("clientes")
      .select("id_cliente")
      .eq("id_clinica", clinicId)
      .in("telefono", variants)
      .maybeSingle();

    if (existing?.id_cliente) {
      return existing.id_cliente;
    }

    const { data: nuevo, error } = await supabase
      .from("clientes")
      .insert({
        id_clinica: clinicId,
        telefono: phone.replace(/\D/g, ""),
        nombre: fullName || "Paciente WhatsApp",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("id_cliente")
      .single();

    if (error || !nuevo) {
      console.warn("[Supabase] Aviso creando cliente:", error?.message);
      return null;
    }

    return nuevo.id_cliente;
  } catch (err) {
    console.error("[Supabase] Excepción en getOrCreateCliente:", err);
    return null;
  }
}

/**
 * Obtiene o inicializa la sesión conversacional de un usuario
 */
export async function getOrCreateSession(
  patientPhone: string,
  defaultName?: string
): Promise<BotSessionData> {
  if (!supabase) {
    if (!inMemorySessions.has(patientPhone)) {
      inMemorySessions.set(patientPhone, {
        patientPhone,
        patientName: defaultName,
        state: "IDLE",
        lastUpdated: new Date().toISOString(),
      });
    }
    return inMemorySessions.get(patientPhone)!;
  }

  try {
    const { data, error } = await supabase
      .from("bot_sessions")
      .select("*")
      .eq("patient_phone", patientPhone)
      .maybeSingle();

    if (error || !data) {
      const newSession: BotSessionData = {
        patientPhone,
        patientName: defaultName,
        state: "IDLE",
        lastUpdated: new Date().toISOString(),
      };

      await supabase.from("bot_sessions").upsert({
        patient_phone: patientPhone,
        patient_name: defaultName,
        state: "IDLE",
        session_data: {},
        updated_at: new Date().toISOString(),
      });

      return newSession;
    }

    return {
      patientPhone: data.patient_phone,
      patientName: data.patient_name || defaultName,
      state: (data.state as BotState) || "IDLE",
      selectedDate: data.session_data?.selectedDate,
      selectedSlotStart: data.session_data?.selectedSlotStart,
      selectedSlotEnd: data.session_data?.selectedSlotEnd,
      selectedAppointmentId: data.session_data?.selectedAppointmentId,
      selectedCalendarEventId: data.session_data?.selectedCalendarEventId,
      lastUpdated: data.updated_at,
    };
  } catch {
    return inMemorySessions.get(patientPhone) || {
      patientPhone,
      patientName: defaultName,
      state: "IDLE",
      lastUpdated: new Date().toISOString(),
    };
  }
}

/**
 * Actualiza el estado y datos temporales de la sesión
 */
export async function updateSession(
  session: Partial<BotSessionData> & { patientPhone: string }
): Promise<void> {
  const current = await getOrCreateSession(session.patientPhone);
  const updated: BotSessionData = {
    ...current,
    ...session,
    lastUpdated: new Date().toISOString(),
  };

  inMemorySessions.set(session.patientPhone, updated);

  if (!supabase) return;

  try {
    await supabase.from("bot_sessions").upsert({
      patient_phone: updated.patientPhone,
      patient_name: updated.patientName,
      state: updated.state,
      session_data: {
        selectedDate: updated.selectedDate,
        selectedSlotStart: updated.selectedSlotStart,
        selectedSlotEnd: updated.selectedSlotEnd,
        selectedAppointmentId: updated.selectedAppointmentId,
        selectedCalendarEventId: updated.selectedCalendarEventId,
      },
      updated_at: updated.lastUpdated,
    });
  } catch (error) {
    console.error("[Supabase] Error actualizando bot_session:", error);
  }
}

/**
 * Resetea la sesión del usuario al estado inicial IDLE
 */
export async function resetSession(patientPhone: string): Promise<void> {
  await updateSession({
    patientPhone,
    state: "IDLE",
    selectedDate: undefined,
    selectedSlotStart: undefined,
    selectedSlotEnd: undefined,
    selectedAppointmentId: undefined,
    selectedCalendarEventId: undefined,
  });
}

/**
 * Mapea el doctor a su ID correspondiente en `trabajadores_v2`
 */
export function mapDoctorToWorkerId(doctorNameOrId?: string): number {
  if (!doctorNameOrId) return 1;
  const lower = String(doctorNameOrId).toLowerCase().trim();
  if (/^\d+$/.test(lower)) {
    return Number(lower);
  }
  if (lower.includes("manuel")) return 2;
  if (lower.includes("ana")) return 2;
  if (lower.includes("jose") && lower.includes("gabriel")) return 11;
  if (lower.includes("jose")) return 1;
  if (lower.includes("luis") || lower.includes("carlos")) return 1;
  return 1;
}

/**
 * Obtiene el nombre del doctor a partir de su ID de trabajador
 */
export function mapWorkerIdToDoctorName(workerId?: number): string {
  if (workerId === 2) return "Dr. Manuel";
  if (workerId === 11) return "Dr. Jose Gabriel";
  if (workerId === 1) return "Dr. Jose";
  return `Dr./Dra. (ID #${workerId || 1})`;
}

/**
 * Obtiene el nombre dinámico del trabajador desde Supabase
 */
export async function getWorkerNameById(workerId: number): Promise<string> {
  if (!supabase || !workerId) return "Especialista";
  try {
    const { data } = await supabase
      .from("trabajadores_v2")
      .select("nombre")
      .eq("id_trabajador", workerId)
      .maybeSingle();

    if (data?.nombre) {
      const n = data.nombre.trim();
      return n.startsWith("Dr") || n.startsWith("Dra") || n.startsWith("👨‍⚕️") || n.startsWith("👩‍⚕️")
        ? n
        : `Dr. ${n}`;
    }
  } catch {}
  return mapWorkerIdToDoctorName(workerId);
}

/**
 * Obtiene una cita por su ID primario desde `citas_generadas_v2`
 */
export async function getAppointmentById(
  id: string
): Promise<AppointmentRecord | null> {
  if (!supabase || !id) return null;

  try {
    const isNumeric = /^\d+$/.test(id);
    const query = supabase.from("citas_generadas_v2").select("*");
    
    const { data: c, error } = isNumeric
      ? await query.eq("id_cita", Number(id)).maybeSingle()
      : await query.eq("id_googlecalendar", id).maybeSingle();

    if (!error && c) {
      return {
        id: String(c.id_cita),
        id_clinica: c.id_clinica,
        patient_phone: c.telefono,
        patient_name: c.nombre_cliente || "Paciente",
        doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
        reason: c.motivo || "Revisión / Consulta",
        appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
        start_time: c.fecha,
        end_time: c.fecha_fin || c.fecha,
        google_calendar_event_id: c.id_googlecalendar || undefined,
        status: c.estado === "Cancelada" ? "CANCELLED" : "CONFIRMED",
        reminder_sent: Boolean(c.recordatorio_enviado),
        attendance_confirmed: String(c.notas || "").includes("Asistencia confirmada"),
        created_at: c.created_at,
        updated_at: c.updated_at,
      };
    }

    return null;
  } catch (error) {
    console.error("[Supabase] Error buscando cita por ID:", error);
    return null;
  }
}

/**
 * Obtiene las citas activas de un paciente desde `citas_generadas_v2` (aislado por clínica si se proporciona)
 */
export async function getUpcomingAppointments(
  patientPhone: string,
  clinicId?: number,
  minHoursAdvance: number = 0
): Promise<AppointmentRecord[]> {
  if (!supabase || !patientPhone) return [];

  const variants = getPhoneVariants(patientPhone);
  const clinic = clinicId ? await getClinicByPhoneOrId(clinicId) : null;
  const tz = clinic?.timezone || "Europe/Madrid";
  const now = DateTime.now().setZone(tz);
  const todayStartIso = now.startOf("day").toFormat("yyyy-MM-dd'T'00:00:00");
  const results: AppointmentRecord[] = [];

  const inactiveStatuses = new Set([
    "cancelada",
    "cancelled",
    "completada",
    "completed",
    "no asistió",
    "no asistio",
    "finalizada",
    "no show",
    "no_show",
  ]);

  try {
    let query = supabase
      .from("citas_generadas_v2")
      .select("*")
      .in("telefono", variants)
      .gte("fecha", todayStartIso)
      .order("fecha", { ascending: true });

    if (clinicId) {
      query = query.eq("id_clinica", clinicId);
    }

    const { data: citasV2, error } = await query;

    if (!error && citasV2 && citasV2.length > 0) {
      const cutoff = minHoursAdvance > 0 ? now.plus({ hours: minHoursAdvance }) : now;

      for (const c of citasV2) {
        const estadoNormalized = (c.estado || "").trim().toLowerCase();
        if (inactiveStatuses.has(estadoNormalized)) {
          continue;
        }

        const startDt = c.fecha ? DateTime.fromISO(c.fecha, { zone: tz }) : null;

        // Si la cita ya ha empezado (o no cumple el límite de antelación mínima en horas), se descarta
        if (startDt && startDt.isValid && startDt <= cutoff) {
          continue;
        }

        results.push({
          id: String(c.id_cita),
          id_clinica: c.id_clinica,
          patient_phone: c.telefono,
          patient_name: c.nombre_cliente || "Paciente",
          doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
          reason: c.motivo || "Revisión / Consulta",
          appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
          start_time: c.fecha,
          end_time: c.fecha_fin || c.fecha,
          google_calendar_event_id: c.id_googlecalendar || undefined,
          status: "CONFIRMED",
          reminder_sent: Boolean(c.recordatorio_enviado),
          attendance_confirmed: String(c.notas || "").includes("Asistencia confirmada"),
          created_at: c.created_at,
          updated_at: c.updated_at,
        });
      }
    }

    return results;
  } catch (error) {
    console.error("[Supabase] Error buscando citas activas:", error);
    return [];
  }
}

/**
 * Guarda una nueva cita confirmada en `citas_generadas_v2` y `clientes` (vinculada a su clínica)
 */
export async function saveConfirmedAppointment(
  appointment: AppointmentRecord,
  clinicIdOverride?: number
): Promise<string | null> {
  if (!supabase) return `simulated_appt_${Date.now()}`;

  const cleanPhone = appointment.patient_phone.replace(/\D/g, "");
  const clinicId = clinicIdOverride || 1;
  const workerId = mapDoctorToWorkerId(appointment.doctor_name);

  try {
    // 1. Asegurar registro del paciente en `clientes` para esa clínica
    const clienteId = await getOrCreateCliente(
      cleanPhone,
      appointment.patient_name,
      clinicId
    );

    // 2. Insertar en la tabla oficial de la web SaaS `citas_generadas_v2`
    const { data: citaV2, error: errV2 } = await supabase
      .from("citas_generadas_v2")
      .insert({
        id_clinica: clinicId,
        id_cliente: clienteId,
        id_trabajador: workerId,
        telefono: cleanPhone,
        nombre_cliente: appointment.patient_name,
        motivo: appointment.reason || "Revisión / Consulta",
        fecha: appointment.start_time,
        fecha_fin: appointment.end_time,
        estado: "Confirmada",
        id_googlecalendar: appointment.google_calendar_event_id || null,
        recordatorio_enviado: false,
        notas: typeof appointment.raw_flow_data === "object"
          ? JSON.stringify(appointment.raw_flow_data)
          : (appointment.raw_flow_data || ""),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("id_cita")
      .single();

    if (errV2) {
      console.error("[Supabase] Error insertando en citas_generadas_v2:", errV2);
      return null;
    }

    console.log(`[Supabase] ✅ Cita registrada en citas_generadas_v2 con ID #${citaV2?.id_cita} para clínica ID #${clinicId}`);
    return String(citaV2.id_cita);
  } catch (error) {
    console.error("[Supabase] Excepción guardando cita:", error);
    return null;
  }
}

/**
 * Obtiene todas las citas para confirmación de 48h (citas entre now + 36h y now + 60h)
 * que hayan sido reservadas con más de 24h de antelación y aún no hayan recibido el mensaje de 48h
 */
export async function getAppointmentsNeeding48hReminder(): Promise<AppointmentRecord[]> {
  if (!supabase) return [];

  try {
    const now = new Date();
    // Ventana estricta para 48h: Entre 36h y 60h en el futuro (Pasado mañana)
    const minLeadTime = new Date(now.getTime() + 36 * 60 * 60 * 1000);
    const maxLeadTime = new Date(now.getTime() + 60 * 60 * 60 * 1000);

    const appointments: AppointmentRecord[] = [];

    const { data: citasV2, error } = await supabase
      .from("citas_generadas_v2")
      .select("*")
      .in("estado", ["confirmada", "Confirmada", "pendiente", "Pendiente", "CONFIRMED", "PENDING"])
      .gte("fecha", minLeadTime.toISOString())
      .lte("fecha", maxLeadTime.toISOString())
      .order("fecha", { ascending: true });

    if (!error && citasV2) {
      for (const c of citasV2) {
        if (!c.telefono) continue;

        // Comprobar si ya se le envió el recordatorio de 48h (registrado en notas)
        const notasStr = String(c.notas || "");
        if (notasStr.includes("[48h_sent]")) continue;

        // Comprobar que la cita fue reservada con al menos 24h de antelación respecto a la hora de la cita
        const appointmentTime = new Date(c.fecha).getTime();
        const createdTime = c.created_at ? new Date(c.created_at).getTime() : now.getTime();
        const hoursInAdvance = (appointmentTime - createdTime) / (1000 * 60 * 60);

        if (hoursInAdvance >= 24) {
          appointments.push({
            id: String(c.id_cita),
            id_clinica: c.id_clinica,
            patient_phone: c.telefono,
            patient_name: c.nombre_cliente || "Paciente",
            doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
            reason: c.motivo || "Revisión / Consulta",
            appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
            start_time: c.fecha,
            end_time: c.fecha_fin || c.fecha,
            google_calendar_event_id: c.id_googlecalendar || undefined,
            status: "CONFIRMED",
            reminder_48h_sent: false,
          });
        }
      }
    }

    return appointments;
  } catch (error) {
    console.error("[Supabase] Excepción buscando citas para recordatorio 48h:", error);
    return [];
  }
}

/**
 * Obtiene todas las citas confirmadas para recordatorio 24h (citas entre now + 14h y now + 34h)
 * que aún no hayan recibido el recordatorio de 24h (MAÑANA, nunca el mismo día).
 * Si la reserva fue realizada con más de 48h de antelación, solo se envía si el paciente confirmó su asistencia.
 */
export async function getAppointmentsNeeding24hReminder(): Promise<AppointmentRecord[]> {
  if (!supabase) return [];

  try {
    // Calculado en zona horaria oficial de la clínica (Europe/Madrid)
    // Cuando n8n ejecuta a las 09:00h, selecciona con exactitud todas las citas del día siguiente (Mañana)
    const tz = "Europe/Madrid";
    const tomorrow = DateTime.now().setZone(tz).plus({ days: 1 });
    const startOfTomorrow = tomorrow.startOf("day").toISO()!;
    const endOfTomorrow = tomorrow.endOf("day").toISO()!;

    const appointments: AppointmentRecord[] = [];

    const { data: citasV2, error } = await supabase
      .from("citas_generadas_v2")
      .select("*")
      .in("estado", ["confirmada", "Confirmada", "pendiente", "Pendiente", "CONFIRMED", "PENDING"])
      .or("recordatorio_enviado.is.null,recordatorio_enviado.eq.false")
      .gte("fecha", startOfTomorrow)
      .lte("fecha", endOfTomorrow)
      .order("fecha", { ascending: true });

    if (!error && citasV2) {
      for (const c of citasV2) {
        if (!c.telefono) continue;

        const notasStr = String(c.notas || "");
        if (notasStr.includes("[24h_sent]")) continue;

        // Omitir citas recién creadas (en las últimas 2 horas):
        // El paciente acaba de recibir su recibo oficial de confirmación al reservar y no debe ser spameado inmediatamente a los pocos minutos.
        if (c.created_at) {
          const createdAtDt = DateTime.fromISO(c.created_at, { zone: tz });
          const nowDt = DateTime.now().setZone(tz);
          if (createdAtDt.isValid && createdAtDt > nowDt.minus({ hours: 2 })) {
            continue;
          }
        }

        // Toda cita activa que ocurra mañana recibe el recordatorio único de 24h con botón de confirmación

        appointments.push({
          id: String(c.id_cita),
          id_clinica: c.id_clinica,
          patient_phone: c.telefono,
          patient_name: c.nombre_cliente || "Paciente",
          doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
          reason: c.motivo || "Revisión / Consulta",
          appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
          start_time: c.fecha,
          end_time: c.fecha_fin || c.fecha,
          google_calendar_event_id: c.id_googlecalendar || undefined,
          status: "CONFIRMED",
          reminder_24h_sent: false,
        });
      }
    }

    return appointments;
  } catch (error) {
    console.error("[Supabase] Excepción buscando citas para recordatorio 24h:", error);
    return [];
  }
}

/**
 * Obtiene todas las citas confirmadas para recordatorio general
 */
export async function getAppointmentsNeedingReminder(): Promise<AppointmentRecord[]> {
  return getAppointmentsNeeding24hReminder();
}

/**
 * Marca una cita como confirmación 48h enviada
 */
export async function mark48hReminderSent(appointmentId: string): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    if (!isNumeric) return true;

    const { data: existing } = await supabase
      .from("citas_generadas_v2")
      .select("notas")
      .eq("id_cita", Number(appointmentId))
      .single();

    const currentNotes = existing?.notas || "";
    const updatedNotes = currentNotes.includes("[48h_sent]")
      ? currentNotes
      : (currentNotes ? `${currentNotes} | [48h_sent]` : "[48h_sent]");

    const { error } = await supabase
      .from("citas_generadas_v2")
      .update({
        notas: updatedNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cita", Number(appointmentId));

    return !error;
  } catch (error) {
    console.error("[Supabase] Error marcando recordatorio 48h:", error);
    return false;
  }
}

/**
 * Marca una cita como recordatorio 24h enviado
 */
export async function mark24hReminderSent(appointmentId: string): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    if (!isNumeric) return true;

    const { data: existing } = await supabase
      .from("citas_generadas_v2")
      .select("notas")
      .eq("id_cita", Number(appointmentId))
      .single();

    const currentNotes = existing?.notas || "";
    const updatedNotes = currentNotes.includes("[24h_sent]")
      ? currentNotes
      : (currentNotes ? `${currentNotes} | [24h_sent]` : "[24h_sent]");

    const { error } = await supabase
      .from("citas_generadas_v2")
      .update({
        recordatorio_enviado: true,
        fecha_recordatorio: new Date().toISOString(),
        notas: updatedNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cita", Number(appointmentId));

    return !error;
  } catch (error) {
    console.error("[Supabase] Error marcando recordatorio 24h:", error);
    return false;
  }
}

/**
 * Marca una cita como recordatorio enviado en `citas_generadas_v2`
 */
export async function markReminderSent(appointmentId: string): Promise<boolean> {
  return mark24hReminderSent(appointmentId);
}

/**
 * Marca la asistencia del paciente como confirmada en `citas_generadas_v2`
 */
export async function confirmAttendance(appointmentId: string): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    if (!isNumeric) return true;

    const { data: existing } = await supabase
      .from("citas_generadas_v2")
      .select("notas")
      .eq("id_cita", Number(appointmentId))
      .single();

    const notasActuales = existing?.notas || "";
    const nuevaNota = notasActuales
      ? `${notasActuales} | ✅ Asistencia confirmada por WhatsApp`
      : "✅ Asistencia confirmada por WhatsApp";

    const { error } = await supabase
      .from("citas_generadas_v2")
      .update({
        estado: "Confirmada",
        notas: nuevaNota,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cita", Number(appointmentId));

    return !error;
  } catch (error) {
    console.error("[Supabase] Error confirmando asistencia:", error);
    return false;
  }
}

/**
 * Normaliza el estado de una cita a su formato canónico
 */
export function normalizeAppointmentStatus(rawStatus?: string): string {
  if (!rawStatus) return "Pendiente";
  const s = rawStatus.trim().toLowerCase();
  if (s === "confirmada" || s === "confirmed") return "Confirmada";
  if (s === "cancelada" || s === "cancelled") return "Cancelada";
  if (s === "completada" || s === "completed") return "Completada";
  if (s === "no show" || s === "no_show" || s === "noshow") return "No Show";
  if (s === "pendiente" || s === "pending") return "Pendiente";
  return rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
}

/**
 * Actualiza el estado de una cita (CANCELLED / RESCHEDULED) en `citas_generadas_v2`
 */
export async function updateAppointmentRecord(
  appointmentId: string,
  updates: Partial<AppointmentRecord>
): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    const v2Updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (updates.status === "CANCELLED") {
      v2Updates.estado = "Cancelada";
    } else if (updates.status === "CONFIRMED") {
      v2Updates.estado = "Confirmada";
    }

    if (updates.start_time) v2Updates.fecha = updates.start_time;
    if (updates.end_time) v2Updates.fecha_fin = updates.end_time;
    if (updates.google_calendar_event_id) {
      v2Updates.id_googlecalendar = updates.google_calendar_event_id;
    }

    const query = supabase.from("citas_generadas_v2").update(v2Updates);
    const { error } = isNumeric
      ? await query.eq("id_cita", Number(appointmentId))
      : await query.eq("id_googlecalendar", appointmentId);

    return !error;
  } catch (error) {
    console.error("[Supabase] Error actualizando cita:", error);
    return false;
  }
}

/**
 * Obtiene todas las citas finalizadas recientemente (entre 2 y 14 horas atrás)
 * que aún no hayan recibido la solicitud de reseña de Google Maps [review_sent].
 */
export async function getAppointmentsNeedingReviewRequest(): Promise<AppointmentRecord[]> {
  if (!supabase) return [];

  try {
    const now = new Date();
    // Ventana post-visita: citas finalizadas hace entre 2 horas y 14 horas
    const minTime = new Date(now.getTime() - 14 * 60 * 60 * 1000);
    const maxTime = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const appointments: AppointmentRecord[] = [];

    const { data: citasV2, error } = await supabase
      .from("citas_generadas_v2")
      .select("*")
      .in("estado", ["confirmada", "Confirmada", "completada", "Completada", "CONFIRMED", "COMPLETED"])
      .gte("fecha", minTime.toISOString())
      .lte("fecha", maxTime.toISOString())
      .order("fecha", { ascending: false });

    if (!error && citasV2) {
      for (const c of citasV2) {
        if (!c.telefono) continue;

        const notasStr = String(c.notas || "");
        if (notasStr.includes("[review_sent]")) continue;

        appointments.push({
          id: String(c.id_cita),
          id_clinica: c.id_clinica,
          patient_phone: c.telefono,
          patient_name: c.nombre_cliente || "Paciente",
          doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
          reason: c.motivo || "Revisión / Consulta",
          appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
          start_time: c.fecha,
          end_time: c.fecha_fin || c.fecha,
          google_calendar_event_id: c.id_googlecalendar || undefined,
          status: "COMPLETED",
          review_sent: false,
        });
      }
    }

    return appointments;
  } catch (error) {
    console.error("[Supabase] Excepción buscando citas para reseña post-visita:", error);
    return [];
  }
}

/**
 * Marca una cita como solicitud de reseña enviada [review_sent]
 */
export async function markReviewRequestSent(appointmentId: string): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    if (!isNumeric) return true;

    const { data: existing } = await supabase
      .from("citas_generadas_v2")
      .select("notas")
      .eq("id_cita", Number(appointmentId))
      .single();

    const currentNotes = existing?.notas || "";
    const updatedNotes = currentNotes.includes("[review_sent]")
      ? currentNotes
      : (currentNotes ? `${currentNotes} | [review_sent]` : "[review_sent]");

    const { error } = await supabase
      .from("citas_generadas_v2")
      .update({
        notas: updatedNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cita", Number(appointmentId));

    return !error;
  } catch (error) {
    console.error("[Supabase] Error marcando reseña enviada:", error);
    return false;
  }
}

/**
 * Obtiene pacientes cuya última visita fue hace ~3 meses (entre 80 y 100 días atrás, ~90 días)
 * y que actualmente NO tienen ninguna cita activa o futura agendada.
 */
export async function getAppointmentsNeeding3mRecall(): Promise<AppointmentRecord[]> {
  if (!supabase) return [];

  try {
    const now = new Date();
    // Ventana trimestral: hace entre 80 y 100 días (~3 meses)
    const minTime = new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000);
    const maxTime = new Date(now.getTime() - 80 * 24 * 60 * 60 * 1000);

    const appointments: AppointmentRecord[] = [];
    const seenPhones = new Set<string>();

    const { data: pastCitas, error } = await supabase
      .from("citas_generadas_v2")
      .select("*")
      .in("estado", ["confirmada", "Confirmada", "completada", "Completada", "CONFIRMED", "COMPLETED"])
      .gte("fecha", minTime.toISOString())
      .lte("fecha", maxTime.toISOString())
      .order("fecha", { ascending: false });

    if (!error && pastCitas) {
      for (const c of pastCitas) {
        if (!c.telefono) continue;
        const phone = c.telefono.trim();
        if (seenPhones.has(phone)) continue;

        const notasStr = String(c.notas || "");
        if (notasStr.includes("[recall_3m_sent]") || notasStr.includes("[recall_sent]")) continue;

        // Comprobar si el paciente ya tiene alguna cita más reciente o en el futuro
        const variants = getPhoneVariants(phone);
        const { data: futureCitas } = await supabase
          .from("citas_generadas_v2")
          .select("id_cita")
          .in("telefono", variants)
          .gte("fecha", maxTime.toISOString())
          .not("estado", "in", '("cancelada","Cancelada","CANCELLED")')
          .limit(1);

        if (futureCitas && futureCitas.length > 0) {
          // El paciente ya tiene citas más recientes o futuras programadas
          continue;
        }

        seenPhones.add(phone);
        appointments.push({
          id: String(c.id_cita),
          id_clinica: c.id_clinica,
          patient_phone: phone,
          patient_name: c.nombre_cliente || "Paciente",
          doctor_name: mapWorkerIdToDoctorName(c.id_trabajador),
          reason: c.motivo || "Revisión trimestral",
          appointment_date: c.fecha ? c.fecha.split("T")[0] : "",
          start_time: c.fecha,
          end_time: c.fecha_fin || c.fecha,
          google_calendar_event_id: c.id_googlecalendar || undefined,
          status: "COMPLETED",
          recall_6m_sent: false,
        });
      }
    }

    return appointments;
  } catch (error) {
    console.error("[Supabase] Excepción buscando citas para recall de 3 meses:", error);
    return [];
  }
}

/**
 * Marca una cita como recordatorio recall de 3 meses enviado [recall_3m_sent]
 */
export async function mark3mRecallSent(appointmentId: string): Promise<boolean> {
  if (!supabase || !appointmentId) return true;

  try {
    const isNumeric = /^\d+$/.test(appointmentId);
    if (!isNumeric) return true;

    const { data: existing } = await supabase
      .from("citas_generadas_v2")
      .select("notas")
      .eq("id_cita", Number(appointmentId))
      .single();

    const currentNotes = existing?.notas || "";
    const updatedNotes = currentNotes.includes("[recall_3m_sent]")
      ? currentNotes
      : (currentNotes ? `${currentNotes} | [recall_3m_sent]` : "[recall_3m_sent]");

    const { error } = await supabase
      .from("citas_generadas_v2")
      .update({
        notas: updatedNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cita", Number(appointmentId));

    return !error;
  } catch (error) {
    console.error("[Supabase] Error marcando recall 3m enviado:", error);
    return false;
  }
}

// Aliases retrocompatibles
export const getAppointmentsNeeding6mRecall = getAppointmentsNeeding3mRecall;
export const mark6mRecallSent = mark3mRecallSent;


