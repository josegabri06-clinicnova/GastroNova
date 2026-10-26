import { google } from "googleapis";
import { DateTime } from "luxon";
import { AvailableSlot } from "./types";
import { supabase, getCalendarForWorker } from "./supabase";

const CLINIC_TIMEZONE = process.env.CLINIC_TIMEZONE || "Europe/Madrid";

function getCalendarId(): string {
  const envId = process.env.GOOGLE_CALENDAR_ID;
  if (envId && envId !== "primary") {
    return envId;
  }
  return "josegabri06@gmail.com";
}

// Horario de Clínica ClinicNova: L-V 08:00-14:00 y 16:00-21:00
const WORKING_HOURS = {
  morning: { start: "08:00", end: "14:00" },
  afternoon: { start: "16:00", end: "21:00" },
  slotDurationMinutes: 60, // Duración de cada cita (1 hora)
};

function sanitizePrivateKey(rawKey: string): string {
  let clean = rawKey.trim();
  while (
    (clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))
  ) {
    clean = clean.slice(1, -1).trim();
  }
  return clean.replace(/\\n/g, "\n").replace(/\r/g, "");
}

let cachedCalendarClient: any = null;
const slotsMemoryCache = new Map<string, { timestamp: number; slots: AvailableSlot[] }>();
const CACHE_TTL_MS = 60 * 1000; // 60 segundos de caché ultrarrápida

/**
 * Invalida la caché en memoria de slots de calendario
 */
export function clearSlotsCache(dateStr?: string) {
  if (dateStr) {
    for (const key of slotsMemoryCache.keys()) {
      if (key.startsWith(dateStr)) {
        slotsMemoryCache.delete(key);
      }
    }
  } else {
    slotsMemoryCache.clear();
  }
}

/**
 * Obtiene el cliente autenticado de Google Calendar
 * Soporta Service Account (Recomendado) o credenciales OAuth2
 */
function getCalendarClient() {
  if (cachedCalendarClient) {
    return cachedCalendarClient;
  }

  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;

  if (serviceAccountEmail && rawKey) {
    const privateKey = sanitizePrivateKey(rawKey);

    const auth = new google.auth.JWT({
      email: serviceAccountEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });

    cachedCalendarClient = google.calendar({ version: "v3", auth });
    return cachedCalendarClient;
  }

  // Fallback a OAuth2
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (clientId && clientSecret && refreshToken) {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    cachedCalendarClient = google.calendar({ version: "v3", auth: oauth2Client });
    return cachedCalendarClient;
  }

  console.warn(
    "[Google Calendar] No hay credenciales configuradas (Service Account ni OAuth2)."
  );
  return null;
}

/**
 * Calcula los huecos libres para una fecha dada (formato YYYY-MM-DD)
 * Cruzando el horario de la clínica con la disponibilidad real de Google Calendar
 */
export async function getAvailableSlots(
  dateStr: string,
  calendarIdOverride?: string,
  workerId?: number,
  customSlotDuration?: number
): Promise<AvailableSlot[]> {
  const targetDate = DateTime.fromISO(dateStr, { zone: CLINIC_TIMEZONE });

  if (!targetDate.isValid) {
    console.error("[Google Calendar] Fecha inválida:", dateStr);
    return [];
  }

  // Si es sábado o domingo (weekday 6 o 7), no hay disponibilidad (0 ms)
  if (targetDate.weekday > 5) {
    return [];
  }

  const slotDuration = customSlotDuration && customSlotDuration > 0
    ? customSlotDuration
    : WORKING_HOURS.slotDurationMinutes;

  const cacheKey = `${dateStr}_${calendarIdOverride || "default"}_${workerId || "all"}_${slotDuration}`;

  // 1. Revisar caché en memoria
  const cached = slotsMemoryCache.get(cacheKey);
  const nowMs = Date.now();
  if (cached && nowMs - cached.timestamp < CACHE_TTL_MS) {
    return cached.slots;
  }

  const calendar = getCalendarClient();
  let calendarId = calendarIdOverride;
  if (!calendarId && workerId) {
    try {
      const workerCal = await getCalendarForWorker(workerId);
      if (workerCal) calendarId = workerCal;
    } catch {}
  }
  if (!calendarId) {
    calendarId = getCalendarId();
  }

  const now = DateTime.now().setZone(CLINIC_TIMEZONE);

  // Definir los bloques de trabajo del día
  const [mStartH, mStartM] = WORKING_HOURS.morning.start.split(":").map(Number);
  const [mEndH, mEndM] = WORKING_HOURS.morning.end.split(":").map(Number);
  const [aStartH, aStartM] = WORKING_HOURS.afternoon.start.split(":").map(Number);
  const [aEndH, aEndM] = WORKING_HOURS.afternoon.end.split(":").map(Number);

  const morningStart = targetDate.set({ hour: mStartH, minute: mStartM, second: 0, millisecond: 0 });
  const morningEnd = targetDate.set({ hour: mEndH, minute: mEndM, second: 0, millisecond: 0 });
  const afternoonStart = targetDate.set({ hour: aStartH, minute: aStartM, second: 0, millisecond: 0 });
  const afternoonEnd = targetDate.set({ hour: aEndH, minute: aEndM, second: 0, millisecond: 0 });

  // Generar todos los intervalos teóricos del día
  const potentialSlots: Array<{ start: DateTime; end: DateTime }> = [];

  // Mañana
  let current = morningStart;
  while (current.plus({ minutes: slotDuration }) <= morningEnd) {
    potentialSlots.push({
      start: current,
      end: current.plus({ minutes: slotDuration }),
    });
    current = current.plus({ minutes: slotDuration });
  }

  // Tarde
  current = afternoonStart;
  while (current.plus({ minutes: slotDuration }) <= afternoonEnd) {
    potentialSlots.push({
      start: current,
      end: current.plus({ minutes: slotDuration }),
    });
    current = current.plus({ minutes: slotDuration });
  }

  const busyTimes: Array<{ start: DateTime; end: DateTime }> = [];

  // A. Consultar Supabase citas_generadas_v2 (Fuente de verdad primaria e instantánea)
  try {
    if (supabase) {
      const dayStart = targetDate.startOf("day").minus({ hours: 4 }).toISO()!;
      const dayEnd = targetDate.endOf("day").plus({ hours: 4 }).toISO()!;

      let query = supabase
        .from("citas_generadas_v2")
        .select("id_cita, fecha, fecha_fin, id_trabajador, estado")
        .gte("fecha", dayStart)
        .lte("fecha", dayEnd)
        .not("estado", "in", '("Cancelada","cancelled","Cancelado","No Show","no_show")');

      if (workerId) {
        query = query.or(`id_trabajador.eq.${workerId},id_trabajador.is.null`);
      }

      const { data: dbAppointments, error: dbError } = await query;
      if (!dbError && dbAppointments && dbAppointments.length > 0) {
        for (const appt of dbAppointments) {
          if (!appt.fecha) continue;
          const aStart = DateTime.fromISO(appt.fecha, { zone: CLINIC_TIMEZONE });
          const aEnd = appt.fecha_fin
            ? DateTime.fromISO(appt.fecha_fin, { zone: CLINIC_TIMEZONE })
            : aStart.plus({ minutes: WORKING_HOURS.slotDurationMinutes });

          if (aStart.isValid && aEnd.isValid) {
            if (aStart.toISODate() === dateStr || (aStart < afternoonEnd && aEnd > morningStart)) {
              busyTimes.push({ start: aStart, end: aEnd });
            }
          }
        }
      }
    }
  } catch (dbErr) {
    console.warn("[Google Calendar] Error cruzando citas con Supabase:", dbErr);
  }

  // B. Consultar Google Calendar FreeBusy (eventos agendados en Google Calendar)
  if (calendar) {
    try {
      const queryPromise = calendar.freebusy.query({
        requestBody: {
          timeMin: morningStart.toISO() || undefined,
          timeMax: afternoonEnd.toISO() || undefined,
          timeZone: CLINIC_TIMEZONE,
          items: [{ id: calendarId }],
        },
      });

      const timeoutPromise = new Promise<any>((_, reject) =>
        setTimeout(() => reject(new Error("Timeout")), 1500)
      );

      const freeBusyResponse = await Promise.race([queryPromise, timeoutPromise]);
      const calendarEntries = freeBusyResponse.data.calendars || {};
      const busyRanges =
        calendarEntries[calendarId]?.busy ||
        (Object.values(calendarEntries)[0] as any)?.busy ||
        [];

      for (const b of busyRanges) {
        if (b.start && b.end) {
          busyTimes.push({
            start: DateTime.fromISO(b.start!, { zone: CLINIC_TIMEZONE }),
            end: DateTime.fromISO(b.end!, { zone: CLINIC_TIMEZONE }),
          });
        }
      }
    } catch (gcalErr) {
      console.warn("[Google Calendar] Fallback o timeout FreeBusy para", dateStr);
    }
  }

  // Filtrar slots libres (no solapados con eventos ocupados y no en el pasado)
  const available = potentialSlots.filter((slot) => {
    if (slot.start <= now.plus({ minutes: 15 })) {
      return false;
    }

    const isOverlapping = busyTimes.some(
      (busy) => slot.start < busy.end && slot.end > busy.start
    );

    return !isOverlapping;
  });

  const resultSlots = available.map((s) => ({
    id: `slot_${s.start.toFormat("yyyy-LL-dd_HH-mm")}`,
    date: dateStr,
    timeLabel: `${s.start.toFormat("HH:mm")} - ${s.end.toFormat("HH:mm")}`,
    startIso: s.start.toISO() || "",
    endIso: s.end.toISO() || "",
  }));

  // Guardar en caché en memoria
  slotsMemoryCache.set(cacheKey, {
    timestamp: nowMs,
    slots: resultSlots,
  });

  return resultSlots;
}

/**
 * Crea una nueva cita en Google Calendar
 */
export async function createCalendarAppointment({
  patientName,
  patientPhone,
  startIso,
  endIso,
  notes,
  calendarId: calendarIdOverride,
}: {
  patientName: string;
  patientPhone: string;
  startIso: string;
  endIso: string;
  notes?: string;
  calendarId?: string;
}): Promise<string | null> {
  const calendar = getCalendarClient();
  const calendarId = calendarIdOverride || getCalendarId();

  if (!calendar) {
    console.warn("[Google Calendar] Creación simulada (sin credenciales configuradas)");
    return `simulated_event_${Date.now()}`;
  }

  console.log(`[Google Calendar] 📅 Insertando evento en calendario '${calendarId}' para ${patientName} (${startIso} - ${endIso})`);

  try {
    const res = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: `🩺 Cita Clínica ClinicNova - ${patientName}`,
        description: `Paciente: ${patientName}\nTeléfono WhatsApp: ${patientPhone}\nNotas: ${notes || "Reserva automática vía WhatsApp Bot"}`,
        start: { dateTime: startIso, timeZone: CLINIC_TIMEZONE },
        end: { dateTime: endIso, timeZone: CLINIC_TIMEZONE },
      },
    });

    console.log(`[Google Calendar] ✅ Evento insertado con éxito con ID:`, res.data.id);
    return res.data.id || null;
  } catch (error: any) {
    console.warn(`[Google Calendar] ⚠️ Error en calendario '${calendarId}':`, error?.response?.data || error?.message);

    const defaultCalendarId = getCalendarId();
    if (calendarId !== defaultCalendarId) {
      console.log(`[Google Calendar] 🔄 Reintentando inserción en calendario principal '${defaultCalendarId}'...`);
      try {
        const fallbackRes = await calendar.events.insert({
          calendarId: defaultCalendarId,
          requestBody: {
            summary: `🩺 Cita Clínica ClinicNova - ${patientName}`,
            description: `Paciente: ${patientName}\nTeléfono WhatsApp: ${patientPhone}\nNotas: ${notes || "Reserva automática vía WhatsApp Bot"}`,
            start: { dateTime: startIso, timeZone: CLINIC_TIMEZONE },
            end: { dateTime: endIso, timeZone: CLINIC_TIMEZONE },
          },
        });
        console.log(`[Google Calendar] ✅ Evento insertado con éxito en calendario principal con ID:`, fallbackRes.data.id);
        return fallbackRes.data.id || null;
      } catch (fallbackErr: any) {
        console.error("[Google Calendar] ❌ Error en calendario principal fallback:", fallbackErr?.response?.data || fallbackErr?.message);
      }
    }
    return null;
  }
}

/**
 * Actualiza la fecha/hora de una cita existente en Google Calendar
 */
export async function updateCalendarAppointment(
  eventId: string,
  newStartIso: string,
  newEndIso: string,
  calendarIdOverride?: string,
  patchDetails?: { summary?: string; description?: string } | string
): Promise<boolean> {
  const calendar = getCalendarClient();
  const calendarId = calendarIdOverride || getCalendarId();
  if (!calendar) return true;

  try {
    const patchBody: any = {
      start: { dateTime: newStartIso, timeZone: CLINIC_TIMEZONE },
      end: { dateTime: newEndIso, timeZone: CLINIC_TIMEZONE },
    };

    if (typeof patchDetails === "object" && patchDetails) {
      if (patchDetails.summary) patchBody.summary = patchDetails.summary;
      if (patchDetails.description) patchBody.description = patchDetails.description;
    } else if (typeof patchDetails === "string") {
      patchBody.description = patchDetails;
    }

    await calendar.events.patch({
      calendarId,
      eventId,
      requestBody: patchBody,
    });
    return true;
  } catch (error) {
    console.error("[Google Calendar] Error actualizando evento:", error);
    return false;
  }
}

/**
 * Elimina una cita de Google Calendar al anularla
 */
export async function deleteCalendarAppointment(
  eventId?: string | null,
  startTimeIso?: string | null,
  patientPhone?: string | null,
  calendarIdOverride?: string
): Promise<boolean> {
  const calendar = getCalendarClient();
  const calendarId = calendarIdOverride || getCalendarId();
  if (!calendar) return true;

  // 1. Intento directo por eventId
  if (eventId && !eventId.startsWith("simulated_")) {
    try {
      await calendar.events.delete({
        calendarId,
        eventId,
      });
      console.log(`[Google Calendar] ✅ Evento '${eventId}' eliminado con éxito de '${calendarId}'`);
      return true;
    } catch (error: any) {
      console.warn(`[Google Calendar] No se pudo borrar directamente por eventId '${eventId}':`, error?.message || error);
    }
  }

  // 2. Fallback: Buscar evento por rango de fecha/hora o teléfono en Google Calendar
  if (startTimeIso) {
    try {
      const dt = DateTime.fromISO(startTimeIso, { zone: CLINIC_TIMEZONE });
      if (dt.isValid) {
        const timeMin = dt.minus({ minutes: 15 }).toISO()!;
        const timeMax = dt.plus({ minutes: 45 }).toISO()!;

        const listRes = await calendar.events.list({
          calendarId,
          timeMin,
          timeMax,
          singleEvents: true,
        });

        const items = listRes.data.items || [];
        for (const item of items) {
          const summary = item.summary || "";
          const desc = item.description || "";
          const isMatch =
            summary.includes("Cita Clínica ClinicNova") ||
            summary.includes("Cita Dentok") ||
            (patientPhone && desc.includes(patientPhone)) ||
            (patientPhone && summary.includes(patientPhone));

          if (isMatch && item.id) {
            await calendar.events.delete({ calendarId, eventId: item.id });
            console.log(`[Google Calendar] ✅ Evento '${item.id}' eliminado vía búsqueda en '${calendarId}'`);
            return true;
          }
        }
      }
    } catch (searchErr) {
      console.error("[Google Calendar] Error buscando evento para borrar:", searchErr);
    }
  }

  return false;
}
