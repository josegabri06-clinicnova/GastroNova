import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import {
  AppointmentRecord,
  BotSessionData,
  BotState,
  RestauranteConfig,
  ReservaRecord,
  TurnoServicio,
  MesaRestaurante,
  ComensalRecord,
} from "./types";

let cachedSupabase: SupabaseClient | null = null;
let runtimeSupabaseUrl = "";
let runtimeSupabaseAnonKey = "";
let configFetchPromise: Promise<boolean> | null = null;

export async function ensureBrowserSupabaseConfig(): Promise<boolean> {
  const bakedUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || runtimeSupabaseUrl;
  const bakedKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || runtimeSupabaseAnonKey;
  if (bakedUrl && bakedKey) return true;
  if (typeof window === "undefined") return false;

  if (!configFetchPromise) {
    configFetchPromise = fetch("/api/auth/public-config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.configured && d.url && d.anonKey) {
          runtimeSupabaseUrl = String(d.url).trim();
          runtimeSupabaseAnonKey = String(d.anonKey).trim();
          cachedSupabase = null;
          return true;
        }
        return false;
      })
      .catch(() => false);
  }
  return configFetchPromise;
}

function getSupabaseClient(): SupabaseClient {
  if (cachedSupabase) return cachedSupabase;
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    (typeof window === "undefined" ? process.env.SUPABASE_URL?.trim() : "") ||
    runtimeSupabaseUrl;
  const supabaseKey =
    (typeof window === "undefined" ? process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() : undefined) ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    (typeof window === "undefined" ? process.env.SUPABASE_ANON_KEY?.trim() : "") ||
    runtimeSupabaseAnonKey;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "SUPABASE_CONFIG_MISSING: Configura NEXT_PUBLIC_SUPABASE_URL/ANON_KEY (o SUPABASE_URL/SUPABASE_ANON_KEY) en Vercel.",
    );
  }

  cachedSupabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: typeof window !== "undefined",
      autoRefreshToken: typeof window !== "undefined",
    },
  });
  return cachedSupabase;
}

/** Lazy proxy so Next.js build-time route collection never throws when env vars aren't injected yet. */
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = getSupabaseClient();
    const val = Reflect.get(client, prop, client);
    return typeof val === "function" ? val.bind(client) : val;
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
 * Obtiene la configuración de un restaurante por su phone_number_id, ID o slug (Multi-Tenant)
 */
export async function getRestaurantByPhoneOrId(
  identifier?: string | number
): Promise<RestauranteConfig> {
  const fallback: RestauranteConfig = {
    id_restaurante: 1,
    nombre: "Restaurante Piloto Madrid",
    slug: "restaurante-madrid-centro",
    telefono: "+34600000000",
    direccion: "Calle Gran Vía, Madrid",
    ciudad: "Madrid",
    aforo_maximo: 70,
    modo_turnos: "fijos",
    timezone: "Europe/Madrid",
    activo: true,
    automation_enabled: true,
  };

  if (!supabase) return fallback;

  try {
    const idStr = String(identifier || "").trim();
    const isNumeric = /^\d+$/.test(idStr);

    let query = supabase.from("restaurantes").select("*");

    if (identifier && isNumeric && Number(idStr) < 1000) {
      query = query.eq("id_restaurante", Number(idStr));
    } else if (identifier && idStr) {
      query = query.or(
        `whatsapp_phone_number_id.eq.${idStr},telefono.eq.${idStr},slug.eq.${idStr}`
      );
    } else {
      // Si no se especifica, toma el primer restaurante activo
      query = query.eq("activo", true).order("id_restaurante", { ascending: true }).limit(1);
    }

    const { data, error } = await query.maybeSingle();
    if (!error && data) {
      return {
        id_restaurante: data.id_restaurante,
        nombre: data.nombre || fallback.nombre,
        slug: data.slug || fallback.slug,
        cif: data.cif,
        direccion: data.direccion || fallback.direccion,
        ciudad: data.ciudad || "Madrid",
        codigo_postal: data.codigo_postal,
        telefono: data.whatsapp_display_phone_number || data.telefono || fallback.telefono,
        email: data.email,
        web: data.web,
        whatsapp_waba_id: data.whatsapp_waba_id,
        whatsapp_phone_number_id: data.whatsapp_phone_number_id,
        whatsapp_display_phone_number: data.whatsapp_display_phone_number,
        whatsapp_verified_name: data.whatsapp_verified_name,
        whatsapp_connection_status: data.whatsapp_connection_status,
        aforo_maximo: data.aforo_maximo || 70,
        tiempo_medio_mesa_minutos: data.tiempo_medio_mesa_minutos || 90,
        antelacion_minima_horas: data.antelacion_minima_horas || 1,
        antelacion_maxima_dias: data.antelacion_maxima_dias || 60,
        modo_turnos: data.modo_turnos || "fijos",
        admite_ninos: data.admite_ninos !== false,
        admite_mascotas: data.admite_mascotas || false,
        politica_cancelacion: data.politica_cancelacion,
        timezone: data.timezone || "Europe/Madrid",
        activo: data.activo !== false,
        automation_enabled: data.automation_enabled !== false,
      };
    }
  } catch (err) {
    console.error("[Supabase] Error obteniendo restaurante:", err);
  }

  return fallback;
}

/**
 * Adaptador de compatibilidad para código existente que llama a getClinicByPhoneOrId
 */
export async function getClinicByPhoneOrId(
  identifier?: string | number
): Promise<ClinicConfig> {
  const rest = await getRestaurantByPhoneOrId(identifier);
  return {
    id_clinica: rest.id_restaurante,
    nombre_clinica: rest.nombre,
    telefono: rest.telefono,
    phone_number_id: rest.whatsapp_phone_number_id,
    timezone: rest.timezone,
    horas_recordatorio: 3,
    maps: rest.direccion || "Calle Gran Vía, Madrid",
  };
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

// ==============================================================================
// 🍽️ FUNCIONES DE GESTIÓN DE SALA Y RESERVAS PARA RESTAURANTES (GASTRONOVA)
// ==============================================================================

/**
 * Obtiene las reservas que necesitan reconfirmación de 3 horas antes del servicio
 */
export async function getReservasNeeding3hConfirmation(): Promise<ReservaRecord[]> {
  if (!supabase) return [];

  try {
    const tz = "Europe/Madrid";
    const now = DateTime.now().setZone(tz);
    const todayStr = now.toISODate()!; // YYYY-MM-DD

    // Buscamos reservas para el día de hoy que estén confirmadas o pendientes y no hayan enviado reconfirmación
    const { data, error } = await supabase
      .from("reservas")
      .select(`
        *,
        restaurantes:id_restaurante (
          id_restaurante,
          nombre,
          telefono,
          whatsapp_phone_number_id,
          whatsapp_display_phone_number,
          timezone,
          politica_cancelacion
        ),
        turnos_servicio:id_turno (
          id_turno,
          nombre,
          tipo
        )
      `)
      .eq("fecha", todayStr)
      .eq("reconfirmacion_enviada", false)
      .in("estado", ["confirmada", "pendiente"]);

    if (error || !data) {
      if (error) console.error("[Supabase] Error buscando reservas para 3h:", error);
      return [];
    }

    const pendingConfirmation: ReservaRecord[] = [];

    for (const r of data) {
      if (!r.hora || !r.cliente_telefono) continue;

      // Calcular diferencia en minutos entre la hora de la reserva y la hora actual
      const reservaDateTime = DateTime.fromISO(`${r.fecha}T${r.hora}`, { zone: tz });
      if (!reservaDateTime.isValid) continue;

      const diffMinutes = reservaDateTime.diff(now, "minutes").minutes;

      // Ventana de disparo: cuando falten entre 150 y 210 minutos (2h30m a 3h30m), o si ya está dentro de las 3h (<= 195 min y >= 30 min)
      if (diffMinutes <= 195 && diffMinutes >= 30) {
        pendingConfirmation.push(r as ReservaRecord);
      }
    }

    return pendingConfirmation;
  } catch (err) {
    console.error("[Supabase] Excepción en getReservasNeeding3hConfirmation:", err);
    return [];
  }
}

/**
 * Marca una reserva como que ya ha recibido el mensaje de reconfirmación de 3 horas
 */
export async function mark3hReconfirmationSent(idReserva: number): Promise<boolean> {
  if (!supabase || !idReserva) return false;

  try {
    const { error } = await supabase
      .from("reservas")
      .update({
        reconfirmacion_enviada: true,
        reconfirmacion_enviada_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id_reserva", idReserva);

    return !error;
  } catch (err) {
    console.error("[Supabase] Error marcando 3h sent:", err);
    return false;
  }
}

/**
 * Reconfirma la asistencia a una reserva (ej: Comensal pulsa "Sí, confirmamos mesa")
 */
export async function confirmarReservaMesa(idReserva: number): Promise<boolean> {
  if (!supabase || !idReserva) return false;

  try {
    const { error } = await supabase
      .from("reservas")
      .update({
        estado: "reconfirmada_3h",
        reconfirmacion_respuesta: "confirmada",
        updated_at: new Date().toISOString(),
      })
      .eq("id_reserva", idReserva);

    return !error;
  } catch (err) {
    console.error("[Supabase] Error confirmando reserva de mesa:", err);
    return false;
  }
}

/**
 * Libera una mesa (ej: Comensal pulsa "Liberar mesa" o cancela)
 */
export async function liberarReservaMesa(idReserva: number): Promise<boolean> {
  if (!supabase || !idReserva) return false;

  try {
    const { error } = await supabase
      .from("reservas")
      .update({
        estado: "cancelada",
        reconfirmacion_respuesta: "cancelada",
        updated_at: new Date().toISOString(),
      })
      .eq("id_reserva", idReserva);

    return !error;
  } catch (err) {
    console.error("[Supabase] Error liberando reserva de mesa:", err);
    return false;
  }
}

/**
 * Obtiene la última reserva activa de un comensal por su teléfono
 */
export async function getUltimaReservaActiva(
  phone: string,
  idRestaurante?: number
): Promise<ReservaRecord | null> {
  if (!supabase || !phone) return null;

  try {
    const variants = getPhoneVariants(phone);
    const todayStr = DateTime.now().setZone("Europe/Madrid").toISODate()!;

    let query = supabase
      .from("reservas")
      .select(`
        *,
        restaurantes:id_restaurante (nombre, slug, direccion, telefono, timezone),
        turnos_servicio:id_turno (nombre, tipo, hora_inicio, hora_fin)
      `)
      .in("cliente_telefono", variants)
      .gte("fecha", todayStr)
      .in("estado", ["pendiente", "confirmada", "reconfirmada_3h"])
      .order("fecha", { ascending: true })
      .order("hora", { ascending: true });

    if (idRestaurante) {
      query = query.eq("id_restaurante", idRestaurante);
    }

    const { data, error } = await query.limit(1).maybeSingle();
    if (!error && data) {
      return data as ReservaRecord;
    }
  } catch (err) {
    console.error("[Supabase] Error buscando última reserva activa:", err);
  }

  return null;
}

/**
 * Obtiene todas las reservas activas (hoy y futuras) de un comensal
 */
export async function getReservasByComensal(
  phone: string,
  idRestaurante?: number
): Promise<ReservaRecord[]> {
  if (!supabase || !phone) return [];

  try {
    const variants = getPhoneVariants(phone);
    const todayStr = DateTime.now().setZone("Europe/Madrid").toISODate()!;

    let query = supabase
      .from("reservas")
      .select(`
        *,
        restaurantes:id_restaurante (nombre, direccion, telefono)
      `)
      .in("cliente_telefono", variants)
      .gte("fecha", todayStr)
      .not("estado", "in", '("cancelada","finalizada","no_show")')
      .order("fecha", { ascending: true })
      .order("hora", { ascending: true });

    if (idRestaurante) {
      query = query.eq("id_restaurante", idRestaurante);
    }

    const { data, error } = await query;
    if (!error && data) {
      return data as ReservaRecord[];
    }
  } catch (err) {
    console.error("[Supabase] Error obteniendo reservas del comensal:", err);
  }

  return [];
}

/**
 * Crea o actualiza la ficha del comensal en la tabla 'comensales'
 */
export async function crearOActualizarComensal(
  idRestaurante: number,
  nombre: string,
  telefono: string,
  alergenos?: string
): Promise<number | null> {
  if (!supabase || !telefono) return null;

  try {
    const cleanPhone = telefono.trim();

    // Buscar si ya existe
    const { data: existing } = await supabase
      .from("comensales")
      .select("id_comensal, total_reservas")
      .eq("id_restaurante", idRestaurante)
      .eq("telefono", cleanPhone)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("comensales")
        .update({
          nombre: nombre || undefined,
          alergenos_preferencias: alergenos || undefined,
          total_reservas: (existing.total_reservas || 1) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id_comensal", existing.id_comensal);
      return existing.id_comensal;
    }

    // Insertar nuevo
    const { data: inserted, error } = await supabase
      .from("comensales")
      .insert({
        id_restaurante: idRestaurante,
        nombre: nombre || "Comensal",
        telefono: cleanPhone,
        alergenos_preferencias: alergenos || null,
        total_reservas: 1,
      })
      .select("id_comensal")
      .single();

    if (!error && inserted) {
      return inserted.id_comensal;
    }
  } catch (err) {
    console.error("[Supabase] Error creando/actualizando comensal:", err);
  }

  return null;
}

/**
 * Registra una nueva reserva de mesa
 */
export async function crearReservaMesa({
  idRestaurante,
  clienteNombre,
  clienteTelefono,
  clienteEmail,
  fecha,
  hora,
  numeroPersonas,
  zonaPreferida,
  notasAlergenos,
  idTurno,
  idMesa,
}: {
  idRestaurante: number;
  clienteNombre: string;
  clienteTelefono: string;
  clienteEmail?: string;
  fecha: string;
  hora: string;
  numeroPersonas: number;
  zonaPreferida?: string;
  notasAlergenos?: string;
  idTurno?: number;
  idMesa?: number;
}): Promise<ReservaRecord | null> {
  if (!supabase) return null;

  try {
    // 1. Crear o asociar comensal
    const idComensal = await crearOActualizarComensal(
      idRestaurante,
      clienteNombre,
      clienteTelefono,
      notasAlergenos
    );

    // 2. Insertar reserva
    const { data, error } = await supabase
      .from("reservas")
      .insert({
        id_restaurante: idRestaurante,
        id_comensal: idComensal || null,
        id_mesa: idMesa || null,
        id_turno: idTurno || null,
        cliente_nombre: clienteNombre,
        cliente_telefono: clienteTelefono,
        cliente_email: clienteEmail || null,
        fecha,
        hora,
        numero_personas: numeroPersonas,
        zona_preferida: zonaPreferida || "Salón Principal",
        notas_alergenos: notasAlergenos || null,
        estado: "confirmada",
        origen: "whatsapp_bot",
        reconfirmacion_enviada: false,
      })
      .select("*")
      .single();

    if (!error && data) {
      return data as ReservaRecord;
    } else if (error) {
      console.error("[Supabase] Error insertando reserva:", error);
    }
  } catch (err) {
    console.error("[Supabase] Excepción creando reserva de mesa:", err);
  }

  return null;
}

/**
 * Obtiene los turnos de servicio de un restaurante
 */
export async function getTurnosRestaurante(idRestaurante: number): Promise<TurnoServicio[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("turnos_servicio")
      .select("*")
      .eq("id_restaurante", idRestaurante)
      .eq("activo", true)
      .order("hora_inicio", { ascending: true });

    if (!error && data) {
      return data as TurnoServicio[];
    }
  } catch (err) {
    console.error("[Supabase] Error obteniendo turnos:", err);
  }

  return [];
}


