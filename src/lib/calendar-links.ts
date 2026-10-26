import { DateTime } from "luxon";

export interface CalendarEventPayload {
  id?: string | number;
  title: string;
  description: string;
  location: string;
  startIso: string;
  endIso?: string;
  clinicName?: string;
  doctorName?: string;
  patientName?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://clinic-nova.com";

/**
 * Convierte una fecha ISO a formato UTC para iCalendar / Google (YYYYMMDDTHHmmssZ)
 */
function toUtcCompact(isoString: string): string {
  const dt = DateTime.fromISO(isoString, { zone: "Europe/Madrid" });
  if (!dt.isValid) {
    return DateTime.now().toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'");
  }
  return dt.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'");
}

/**
 * Genera el contenido de un archivo .ics (RFC 5545) compatible con Apple Calendar,
 * Outlook, Google Calendar y clientes de escritorio/móvil.
 */
export function generateIcsContent(event: CalendarEventPayload): string {
  const startCompact = toUtcCompact(event.startIso);
  const endIso =
    event.endIso ||
    DateTime.fromISO(event.startIso, { zone: "Europe/Madrid" })
      .plus({ minutes: 30 })
      .toISO() ||
    event.startIso;
  const endCompact = toUtcCompact(endIso);
  const nowCompact = DateTime.now().toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'");
  const uid = event.id ? `cita-${event.id}@clinic-nova.com` : `cita-${Date.now()}@clinic-nova.com`;

  // Sanitizar textos para iCalendar (escapar comas y saltos de línea)
  const cleanSummary = (event.title || "Cita Médica").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const cleanDescription = (event.description || "").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const cleanLocation = (event.location || "ClinicNova").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClinicNova//SaaS Medical Calendar//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:ClinicNova Citas",
    "X-WR-TIMEZONE:Europe/Madrid",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowCompact}`,
    `DTSTART:${startCompact}`,
    `DTEND:${endCompact}`,
    `SUMMARY:${cleanSummary}`,
    `DESCRIPTION:${cleanDescription}`,
    `LOCATION:${cleanLocation}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:1",
    // Alarma 1: 2 horas antes de la cita
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:Recordatorio: Tu cita en ${cleanLocation} es en 2 horas`,
    "END:VALARM",
    // Alarma 2: 24 horas antes de la cita
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Recordatorio: Mañana tienes tu cita médica`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return icsLines.join("\r\n");
}

/**
 * Genera el enlace universal para Google Calendar (Android / Web)
 */
export function generateGoogleCalendarUrl(event: CalendarEventPayload): string {
  const startCompact = toUtcCompact(event.startIso);
  const endIso =
    event.endIso ||
    DateTime.fromISO(event.startIso, { zone: "Europe/Madrid" })
      .plus({ minutes: 30 })
      .toISO() ||
    event.startIso;
  const endCompact = toUtcCompact(endIso);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${startCompact}/${endCompact}`,
    details: event.description,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Genera la suite completa de enlaces de calendario para un paciente
 */
export function getCalendarIntegrationLinks(event: CalendarEventPayload) {
  const appointmentId = event.id ? String(event.id) : "";
  const googleUrl = generateGoogleCalendarUrl(event);

  // Enlaces cortos ultra-limpios en el dominio oficial de la clínica (1 sola línea cada uno)
  const shortGoogleUrl = appointmentId
    ? `${BASE_URL}/cal/g/${appointmentId}`
    : googleUrl;

  const shortAppleUrl = appointmentId
    ? `${BASE_URL}/cal/i/${appointmentId}`
    : `${BASE_URL}/api/citas/ics?title=${encodeURIComponent(event.title)}&start=${encodeURIComponent(event.startIso)}`;

  const smartUrl = appointmentId
    ? `${BASE_URL}/cal/${appointmentId}`
    : `${BASE_URL}/citas/calendario`;

  // Enlace directo al endpoint .ics (optimizado para Apple Calendar / iOS)
  const icsUrl = appointmentId
    ? `${BASE_URL}/api/citas/ics?id=${appointmentId}`
    : `${BASE_URL}/api/citas/ics?title=${encodeURIComponent(event.title)}&start=${encodeURIComponent(event.startIso)}`;

  // Enlace a la página web inteligente responsive (Apple + Android)
  const landingUrl = appointmentId
    ? `${BASE_URL}/citas/calendario?id=${appointmentId}`
    : `${BASE_URL}/citas/calendario`;

  const whatsAppSnippet =
    `📲 *Añade tu cita a tu móvil con 1 clic:*\n` +
    `• 🤖 *Android:* ${shortGoogleUrl}\n` +
    `• 🍏 *iPhone:* ${shortAppleUrl}`;

  return {
    googleUrl,
    icsUrl,
    shortGoogleUrl,
    shortAppleUrl,
    smartUrl,
    landingUrl,
    whatsAppSnippet,
  };
}
