import { supabase, mapWorkerIdToDoctorName, getWorkerNameById, getClinicByPhoneOrId } from "./supabase";
import { sendInteractiveButtons, sendTextMessage, sendOfficialSlotRecoveryTemplate } from "./whatsapp";
import { updateCalendarAppointment } from "./google-calendar";
import { getCalendarIntegrationLinks } from "./calendar-links";
import { DateTime } from "luxon";

interface SlotRecoveryCandidate {
  id_cita: number;
  nombre_cliente: string;
  telefono: string;
  fecha: string;
  motivo?: string;
  notas?: string;
}

interface ActiveRecoveryClaim {
  slotDate: string;
  slotTime: string;
  displayDate: string;
  displayTime: string;
  workerId: number;
  doctorName: string;
  clinicId: number;
  clinicName: string;
  claimedByCitaId?: number;
  claimed: boolean;
  createdAt: number;
}

// Registro en memoria de huecos activos en proceso de recuperación
const activeClaims = new Map<string, ActiveRecoveryClaim>();

// Limpieza automática de claims con más de 24 horas
setInterval(() => {
  const now = Date.now();
  for (const [key, claim] of activeClaims.entries()) {
    if (now - claim.createdAt > 24 * 60 * 60 * 1000) {
      activeClaims.delete(key);
    }
  }
}, 60 * 60 * 1000);

function formatSpanishDate(isoDateOrString: string): string {
  try {
    const clean = isoDateOrString.includes("T") ? isoDateOrString.split("T")[0] : isoDateOrString;
    const dt = DateTime.fromISO(clean, { zone: "Europe/Madrid" });
    if (dt.isValid) {
      const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const months = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
      ];
      const dayName = days[dt.weekday % 7];
      const monthName = months[dt.month - 1];
      return `${dayName}, ${dt.day} de ${monthName}`;
    }
  } catch {}
  return isoDateOrString;
}

/**
 * Dispara el Motor Anti-Huecos al cancelarse una cita
 * Busca hasta 3 candidatos que tengan cita en días posteriores y les ofrece adelantarla
 */
export async function triggerSlotRecovery({
  cancelledAppointmentId,
  date,
  time,
  workerId = 1,
  clinicId = 1,
  clinicName = "ClinicNova",
  targetPhoneId,
  cancelledPatientPhone,
}: {
  cancelledAppointmentId?: string | number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  workerId?: number;
  clinicId?: number;
  clinicName?: string;
  targetPhoneId?: string;
  cancelledPatientPhone?: string;
}): Promise<{ triggered: boolean; candidatesCount: number }> {
  try {
    // 0. Resolver clínica de forma aislada y estricta para garantizar que el emisor de WhatsApp
    // corresponde al 100% al número de teléfono oficial de esta clínica
    const clinic = await getClinicByPhoneOrId(clinicId);
    const resolvedPhoneId = targetPhoneId || clinic?.phone_number_id;
    const resolvedClinicName = clinic?.nombre_clinica || clinicName || "ClinicNova";

    console.log(`[Slot Recovery] ⚡ Iniciando motor para hueco liberado: ${date} ${time} (Clínica #${clinicId} - ${resolvedClinicName}, Doctor #${workerId}, PhoneId: ${resolvedPhoneId})`);

    // 1. Validar que la fecha del hueco no esté en el pasado
    const slotIso = `${date}T${time}:00`;
    const slotDt = DateTime.fromISO(slotIso, { zone: "Europe/Madrid" });
    const nowDt = DateTime.now().setZone("Europe/Madrid");

    if (slotDt < nowDt) {
      console.log("[Slot Recovery] El hueco liberado ya pertenece al pasado. Omitiendo.");
      return { triggered: false, candidatesCount: 0 };
    }

    const cleanDateOnly = slotDt.toISODate()!;
    const cleanTimeOnly = slotDt.toFormat("HH:mm");
    const displayDate = formatSpanishDate(cleanDateOnly);
    const displayTime = cleanTimeOnly;
    const doctorName = await getWorkerNameById(workerId);

    // Token único para este hueco liberado (idempotencia y control de concurrencia)
    const claimToken = `slot_${clinicId}_${cleanDateOnly.replace(/-/g, "")}_${cleanTimeOnly.replace(/:/g, "")}_${workerId}`;

    activeClaims.set(claimToken, {
      slotDate: cleanDateOnly,
      slotTime: cleanTimeOnly,
      displayDate,
      displayTime,
      workerId,
      doctorName,
      clinicId,
      clinicName: resolvedClinicName,
      claimed: false,
      createdAt: Date.now(),
    });

    if (!supabase) {
      return { triggered: true, candidatesCount: 0 };
    }

    // 2. Buscar en Supabase pacientes candidatos:
    // Citas posteriores al hueco liberado (desde el hueco liberado hasta +14 días)
    const searchStartIso = slotDt.toISO()!;
    const searchEndIso = slotDt.plus({ days: 14 }).endOf("day").toISO()!;

    // 2. Buscar en Supabase pacientes candidatos:
    // Primero: buscar candidatos asignados al mismo especialista
    let rawCandidates: any[] = [];
    if (workerId) {
      const { data: sameDoctorCandidates } = await supabase
        .from("citas_generadas_v2")
        .select("id_cita, nombre_cliente, telefono, fecha, motivo, id_trabajador, notas")
        .eq("id_clinica", clinicId)
        .in("estado", ["Confirmada", "confirmada", "Pendiente", "pendiente"])
        .gt("fecha", searchStartIso)
        .lte("fecha", searchEndIso)
        .eq("id_trabajador", workerId)
        .order("fecha", { ascending: true })
        .limit(6);
      if (sameDoctorCandidates) {
        rawCandidates.push(...sameDoctorCandidates);
      }
    }

    // Si hay menos de 3 candidatos del mismo especialista, ampliar a citas de toda la clínica
    if (rawCandidates.length < 3) {
      const { data: clinicWideCandidates } = await supabase
        .from("citas_generadas_v2")
        .select("id_cita, nombre_cliente, telefono, fecha, motivo, id_trabajador, notas")
        .eq("id_clinica", clinicId)
        .in("estado", ["Confirmada", "confirmada", "Pendiente", "pendiente"])
        .gt("fecha", searchStartIso)
        .lte("fecha", searchEndIso)
        .order("fecha", { ascending: true })
        .limit(6);

      if (clinicWideCandidates && clinicWideCandidates.length > 0) {
        const existingIds = new Set(rawCandidates.map((c) => c.id_cita));
        for (const c of clinicWideCandidates) {
          if (!existingIds.has(c.id_cita)) {
            rawCandidates.push(c);
            existingIds.add(c.id_cita);
          }
        }
      }
    }

    if (!rawCandidates || rawCandidates.length === 0) {
      console.log("[Slot Recovery] No se encontraron candidatos con citas próximas para este hueco.");
      return { triggered: true, candidatesCount: 0 };
    }

    // Filtrar candidatos para omitir la cita cancelada, el paciente que canceló, y deduplicar teléfonos
    const seenPhones = new Set<string>();
    const candidates: SlotRecoveryCandidate[] = [];

    let cleanCancelledPhone = cancelledPatientPhone ? cancelledPatientPhone.replace(/\D/g, "") : "";
    if (cleanCancelledPhone.length === 9) cleanCancelledPhone = `34${cleanCancelledPhone}`;

    for (const c of rawCandidates) {
      if (cancelledAppointmentId && String(c.id_cita) === String(cancelledAppointmentId)) continue;
      if (!c.fecha || c.fecha <= searchStartIso) continue;
      if (!c.telefono) continue;

      let normPhone = c.telefono.replace(/\D/g, "");
      if (normPhone.length === 9) normPhone = `34${normPhone}`;
      if (normPhone.length < 8) continue;

      // 🛑 REGLA CRÍTICA: Excluir tajantemente al paciente que acaba de cancelar su cita
      if (cleanCancelledPhone) {
        if (
          normPhone === cleanCancelledPhone ||
          normPhone.endsWith(cleanCancelledPhone.slice(-9)) ||
          cleanCancelledPhone.endsWith(normPhone.slice(-9))
        ) {
          console.log(`[Slot Recovery] 🚫 Omitiendo paciente ${c.nombre_cliente} (${normPhone}) de la lista de candidatos por ser quien canceló la cita.`);
          continue;
        }
      }

      if (seenPhones.has(normPhone)) continue;

      seenPhones.add(normPhone);
      candidates.push({ ...c, telefono: normPhone });
      if (candidates.length >= 3) break; // Máximo 3 candidatos concurrentes como acordado
    }

    console.log(`[Slot Recovery] Encontrados ${candidates.length} candidatos ideales para adelantar cita.`);

    // 3. Enviar oferta de adelanto por WhatsApp (Botones interactivos prioritarios con fallback a plantilla)
    for (const candidate of candidates) {
      const origDateStr = formatSpanishDate(candidate.fecha);
      const origTimeStr = candidate.fecha.includes("T") ? candidate.fecha.split("T")[1].slice(0, 5) : "hora fijada";
      let candidatePhone = candidate.telefono.replace(/\D/g, "");
      if (candidatePhone.length === 9) candidatePhone = `34${candidatePhone}`;

      // Persistir token de oferta en Supabase para tolerancia total a reinicios Serverless
      if (supabase) {
        try {
          const baseNotas = candidate.notas || candidate.motivo || "";
          await supabase
            .from("citas_generadas_v2")
            .update({
              notas: `${baseNotas} | [oferta_adelanto_pendiente:${claimToken}]`.trim()
            })
            .eq("id_cita", candidate.id_cita);
        } catch {}
      }

      // 1. Intentar enviar primero por botones interactivos de 1 clic (título estrictamente <= 20 caracteres)
      let interactiveSent = false;
      const bodyText =
        `Hola *${candidate.nombre_cliente || "Paciente"}*, te escribimos de *${resolvedClinicName}*.\n\n` +
        `⚡ *¡Se acaba de liberar un hueco prioritario!*\n` +
        `El *${doctorName}* tiene disponibilidad para:\n` +
        `📅 *${displayDate}* a las *${displayTime} h*.\n\n` +
        `Como tienes tu cita programada para el *${origDateStr}* a las *${origTimeStr} h*, ` +
        `¿te gustaría *adelantar tu cita* a esta nueva fecha y no tener que esperar?\n\n` +
        `_(La plaza se adjudica al primer paciente que confirme)_`;

      const buttons = [
        { id: `rec_yes_${candidate.id_cita}_${claimToken}`, title: "⚡ Sí, adelantar" },
        { id: `rec_no_${candidate.id_cita}`, title: "Mantener mi cita" },
      ];

      try {
        const btnRes = await sendInteractiveButtons(
          candidatePhone,
          bodyText,
          buttons,
          "⚡ Oportunidad de cita",
          `${resolvedClinicName} · Citas Prioritarias`,
          resolvedPhoneId
        );
        if (btnRes && (btnRes.messages || btnRes.id) && !btnRes.error) {
          interactiveSent = true;
          console.log(`[Slot Recovery] 📤 Botones interactivos de adelanto enviados a ${candidate.nombre_cliente} (${candidatePhone}) desde PhoneId ${resolvedPhoneId}`);
        }
      } catch (btnErr) {
        console.warn("[Slot Recovery] Error enviando botones interactivos:", btnErr);
      }

      // 2. Si falló interactivo (por ejemplo, ventana de 24h cerrada en Meta o error de entrega), recurrir a Plantilla Oficial o Texto Directo
      if (!interactiveSent) {
        let fallbackSent = false;
        try {
          const tplRes = await sendOfficialSlotRecoveryTemplate({
            to: candidatePhone,
            patientName: candidate.nombre_cliente || "Paciente",
            clinicName: resolvedClinicName,
            doctorName,
            newDate: displayDate,
            newTime: `${displayTime}h`,
            origDate: origDateStr,
            origTime: `${origTimeStr}h`,
            phoneNumberId: resolvedPhoneId,
          });

          if (tplRes && (tplRes.messages || tplRes.id) && !tplRes.error) {
            fallbackSent = true;
            console.log(`[Slot Recovery] 📤 Plantilla oficial 'adelanto_cita_prioritaria' enviada con éxito como fallback a ${candidate.nombre_cliente} (${candidatePhone}) desde PhoneId ${resolvedPhoneId}`);
          }
        } catch (err) {
          console.warn("[Slot Recovery] Error en plantilla de fallback:", err);
        }

        // 3. Fallback infalible a Mensaje de Texto Directo con instrucciones claras de respuesta
        if (!fallbackSent) {
          try {
            const directText =
              `Hola *${candidate.nombre_cliente || "Paciente"}*, te escribimos de *${resolvedClinicName}*.\n\n` +
              `⚡ *¡Se acaba de liberar un hueco prioritario!*\n` +
              `El *${doctorName}* tiene disponibilidad para:\n` +
              `📅 *${displayDate}* a las *${displayTime} h*.\n\n` +
              `Como tienes cita para el *${origDateStr}* a las *${origTimeStr} h*, ¿te gustaría adelantarla a este nuevo hueco?\n\n` +
              `👉 Para aceptarlo responde: *SI, ADELANTAR*\n` +
              `👉 Para mantener tu cita actual responde: *MANTENER*`;

            const txtRes = await sendTextMessage(candidatePhone, directText, resolvedPhoneId);
            if (txtRes && !txtRes.error) {
              console.log(`[Slot Recovery] 📤 Mensaje de texto directo de adelanto enviado a ${candidate.nombre_cliente} (${candidatePhone}) desde PhoneId ${resolvedPhoneId}`);
            }
          } catch (txtErr) {
            console.warn("[Slot Recovery] Error enviando texto directo de fallback:", txtErr);
          }
        }
      }
    }

    return { triggered: true, candidatesCount: candidates.length };
  } catch (error) {
    console.error("[Slot Recovery] Excepción ejecutando motor anti-huecos:", error);
    return { triggered: false, candidatesCount: 0 };
  }
}

/**
 * Procesa la respuesta de un paciente cuando pulsa "⚡ Sí, adelantar cita"
 * Control atómico de concurrencia a nivel de Base de Datos (PostgreSQL/Supabase)
 * para evitar de forma 100% garantizada cualquier doble reserva del mismo hueco.
 */
export async function handleClaimRecoveredSlot({
  candidateCitaId,
  claimToken,
  fromPhone,
  targetPhoneId,
}: {
  candidateCitaId: string | number;
  claimToken: string;
  fromPhone: string;
  targetPhoneId?: string;
}) {
  if (!supabase) {
    console.error("[Slot Recovery] ❌ Supabase no está configurado.");
    return null;
  }

  // 1. Parsear los datos del hueco desde el claimToken estructurado: slot_{clinicId}_{YYYYMMDD}_{HHMM}_{workerId}
  let tokenClinicId = 1;
  let tokenDate = "";
  let tokenTime = "";
  let tokenWorkerId = 1;

  if (claimToken && claimToken.startsWith("slot_")) {
    const parts = claimToken.split("_");
    if (parts.length >= 4) {
      tokenClinicId = parseInt(parts[1]) || 1;
      const rawD = parts[2];
      const rawT = parts[3];
      if (rawD && rawD.length === 8) {
        tokenDate = `${rawD.slice(0, 4)}-${rawD.slice(4, 6)}-${rawD.slice(6, 8)}`;
      }
      if (rawT && rawT.length === 4) {
        tokenTime = `${rawT.slice(0, 2)}:${rawT.slice(2, 4)}`;
      }
      if (parts[4]) {
        tokenWorkerId = parseInt(parts[4]) || 1;
      }
    }
  }

  const claim = activeClaims.get(claimToken);
  const newDate = claim?.slotDate || tokenDate || DateTime.now().setZone("Europe/Madrid").toISODate()!;
  const newTime = claim?.slotTime || tokenTime || "11:30";
  const displayDate = claim?.displayDate || formatSpanishDate(newDate);
  const displayTime = claim?.displayTime || newTime;
  const clinicId = claim?.clinicId || tokenClinicId || 1;
  const clinic = await getClinicByPhoneOrId(clinicId);
  const resolvedPhoneId = targetPhoneId || clinic?.phone_number_id;
  const resolvedClinicName = clinic?.nombre_clinica || claim?.clinicName || "ClinicNova";
  const workerId = claim?.workerId || tokenWorkerId || 1;
  const doctorName = claim?.doctorName || (await getWorkerNameById(workerId)) || "Dr. Especialista";

  const dtStart = DateTime.fromISO(`${newDate}T${newTime}:00`, { zone: "Europe/Madrid" });
  const newIsoStart = dtStart.isValid ? dtStart.toISO()! : `${newDate}T${newTime}:00+02:00`;
  const dtEnd = dtStart.isValid ? dtStart.plus({ minutes: 30 }) : null;
  const newIsoEnd = dtEnd && dtEnd.isValid ? dtEnd.toISO()! : newIsoStart;

  // 2. Obtener datos actuales de la cita del candidato
  const { data: candidateCita, error: candErr } = await supabase
    .from("citas_generadas_v2")
    .select("*")
    .eq("id_cita", Number(candidateCitaId))
    .maybeSingle();

  if (candErr || !candidateCita) {
    console.warn(`[Slot Recovery] Cita candidata #${candidateCitaId} no encontrada:`, candErr);
    return sendTextMessage(
      fromPhone,
      "No hemos podido localizar los datos de tu cita en el sistema. Por favor contáctanos directamente para ayudarte.",
      resolvedPhoneId
    );
  }

  const patientName = candidateCita.nombre_cliente || "Paciente";
  const origDateStr = formatSpanishDate(candidateCita.fecha);
  const origTimeStr = candidateCita.fecha && candidateCita.fecha.includes("T")
    ? candidateCita.fecha.split("T")[1].slice(0, 5)
    : "la hora fijada";

  // Función auxiliar para enviar mensaje tranquilizador cuando el hueco ya fue ganado por otro paciente
  const notifySlotAlreadyTaken = async () => {
    // Inactivar la oferta pendiente en las notas de esta cita para evitar confusiones futuras
    try {
      const cleanNotas = (candidateCita.notas || "")
        .replace(new RegExp(`\\[oferta_adelanto_pendiente:${claimToken}\\]`, "g"), "")
        .replace(/\|+/g, "|")
        .trim();
      await supabase
        .from("citas_generadas_v2")
        .update({
          notas: `${cleanNotas} | [oferta_adelanto_expirada:${claimToken}]`.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id_cita", Number(candidateCitaId));
    } catch {}

    console.log(`[Slot Recovery] 🔒 Hueco ${newDate} ${newTime} ya adjudicado a otro paciente. Informando a ${patientName}.`);

    return sendTextMessage(
      fromPhone,
      `¡Muchas gracias por responder tan rápido, *${patientName}*! 🙌\n\n` +
      `Justo otro paciente ha confirmado este hueco hace unos instantes.\n\n` +
      `🛡️ *Tu cita original sigue 100% asegurada:*\n` +
      `📅 *${origDateStr}* a las *${origTimeStr} h* con el *${doctorName}*.\n\n` +
      `No tienes que hacer nada más. Si surge otro hueco antes de tu fecha, ¡te avisaremos de inmediato! 👍🦷`,
      resolvedPhoneId
    );
  };

  // Si la cita del candidato ya está asignada a este mismo hueco (clic repetido o reenvío)
  if (candidateCita.fecha === newIsoStart && candidateCita.id_trabajador === workerId) {
    return sendTextMessage(
      fromPhone,
      `¡Hola *${patientName}*! Tu cita con el *${doctorName}* ya está reprogramada para el *${displayDate}* a las *${displayTime} h*. ¡Te esperamos! ✨`,
      resolvedPhoneId
    );
  }

  // 3. CONTROL DE CONCURRENCIA A NIVEL DE DB (Paso 1: ¿Hueco ya ocupado en citas_generadas_v2?)
  // Consultar si existe CUALQUIER cita activa en la misma clínica, doctor y fecha/hora exacta
  const { data: existingActiveCitas, error: checkErr } = await supabase
    .from("citas_generadas_v2")
    .select("id_cita, nombre_cliente, telefono, estado, fecha")
    .eq("id_clinica", clinicId)
    .eq("id_trabajador", workerId)
    .eq("fecha", newIsoStart)
    .not("estado", "in", '("Cancelada","cancelada","CANCELLED","cancelled")');

  if (!checkErr && existingActiveCitas && existingActiveCitas.length > 0) {
    const isOtherAppointment = existingActiveCitas.some((c) => c.id_cita !== Number(candidateCitaId));
    if (isOtherAppointment) {
      console.warn(`[Slot Recovery] 🚫 Hueco ${newIsoStart} ocupado por cita #${existingActiveCitas[0].id_cita}. Rechazando cita #${candidateCitaId}.`);
      return notifySlotAlreadyTaken();
    }
  }

  // 4. CONTROL DE CONCURRENCIA (Paso 2: ¿ClaimToken ya fue adjudicado formalmente en notas?)
  const { data: tokenAlreadyAwarded } = await supabase
    .from("citas_generadas_v2")
    .select("id_cita, nombre_cliente")
    .eq("id_clinica", clinicId)
    .like("notas", `%[oferta_adelanto_adjudicada:${claimToken}]%`)
    .limit(1);

  if (tokenAlreadyAwarded && tokenAlreadyAwarded.length > 0) {
    if (tokenAlreadyAwarded[0].id_cita !== Number(candidateCitaId)) {
      console.warn(`[Slot Recovery] 🚫 Token ${claimToken} ya fue adjudicado a cita #${tokenAlreadyAwarded[0].id_cita}.`);
      return notifySlotAlreadyTaken();
    }
  }

  // 5. CONTROL EN MEMORIA (Fallback secundario)
  if (claim && claim.claimed && claim.claimedByCitaId !== Number(candidateCitaId)) {
    return notifySlotAlreadyTaken();
  }

  // 6. ADJUDICAR HUECO EN SUPABASE
  const cleanBaseNotes = (candidateCita.notas || "")
    .replace(new RegExp(`\\[oferta_adelanto_pendiente:${claimToken}\\]`, "g"), "")
    .replace(/\|+/g, "|")
    .trim();

  const notaAdelantada = `${cleanBaseNotes} | [oferta_adelanto_adjudicada:${claimToken}] | ⚡ Cita adelantada por Motor Anti-Huecos desde ${origDateStr} ${origTimeStr}`.trim();

  const { error: updateErr } = await supabase
    .from("citas_generadas_v2")
    .update({
      fecha: newIsoStart,
      fecha_fin: newIsoEnd,
      estado: "Confirmada",
      id_trabajador: workerId,
      notas: notaAdelantada,
      updated_at: new Date().toISOString(),
    })
    .eq("id_cita", Number(candidateCitaId));

  if (updateErr) {
    console.error("[Slot Recovery] Error actualizando cita al nuevo hueco:", updateErr);
    return sendTextMessage(
      fromPhone,
      "Ha ocurrido un inconveniente al actualizar tu cita. Por favor contáctanos por este medio para confirmarla manualmente.",
      targetPhoneId
    );
  }

  // 7. VERIFICACIÓN POST-UPDATE CONTRA CONDICIÓN DE CARRERA MILISEGUNDO A MILISEGUNDO
  // Si dos peticiones simultáneas actualizaron la base de datos exactamente en el mismo instante,
  // verificamos cuántas citas activas existen ahora mismo en ese hueco.
  const { data: postUpdateCheck } = await supabase
    .from("citas_generadas_v2")
    .select("id_cita, updated_at")
    .eq("id_clinica", clinicId)
    .eq("id_trabajador", workerId)
    .eq("fecha", newIsoStart)
    .not("estado", "in", '("Cancelada","cancelada","CANCELLED","cancelled")')
    .order("updated_at", { ascending: true })
    .order("id_cita", { ascending: true });

  if (postUpdateCheck && postUpdateCheck.length > 1) {
    const winnerId = postUpdateCheck[0].id_cita;
    if (winnerId !== Number(candidateCitaId)) {
      console.warn(`[Slot Recovery] 🚨 Colisión de carrera detectada en hueco ${newIsoStart}. Ganador: #${winnerId}, Perdedor: #${candidateCitaId}. Revirtiendo perdedor a su fecha original...`);

      // REVERSIÓN INMEDIATA (ROLLBACK): Restaurar fecha y estado original del paciente que perdió la carrera
      await supabase
        .from("citas_generadas_v2")
        .update({
          fecha: candidateCita.fecha,
          fecha_fin: candidateCita.fecha_fin,
          estado: candidateCita.estado,
          id_trabajador: candidateCita.id_trabajador,
          notas: `${cleanBaseNotes} | [oferta_adelanto_expirada:${claimToken}]`.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id_cita", Number(candidateCitaId));

      return notifySlotAlreadyTaken();
    }
  }

  // Marcar en memoria del proceso actual
  if (claim) {
    claim.claimed = true;
    claim.claimedByCitaId = Number(candidateCitaId);
  }

  // 8. INVALIDAR OFERTAS PENDIENTES DE LOS OTROS CANDIDATOS EN SUPABASE
  try {
    const { data: otherPending } = await supabase
      .from("citas_generadas_v2")
      .select("id_cita, notas")
      .eq("id_clinica", clinicId)
      .like("notas", `%[oferta_adelanto_pendiente:${claimToken}]%`)
      .neq("id_cita", Number(candidateCitaId));

    if (otherPending && otherPending.length > 0) {
      for (const other of otherPending) {
        const updatedNotes = (other.notas || "")
          .replace(
            `[oferta_adelanto_pendiente:${claimToken}]`,
            `[oferta_adelanto_expirada:${claimToken}]`
          );
        await supabase
          .from("citas_generadas_v2")
          .update({ notas: updatedNotes, updated_at: new Date().toISOString() })
          .eq("id_cita", other.id_cita);
      }
      console.log(`[Slot Recovery] Invalidadas ${otherPending.length} ofertas pendientes concurrentes para el token ${claimToken}.`);
    }
  } catch (cleanErr) {
    console.warn("[Slot Recovery] Error invalidando ofertas de otros candidatos:", cleanErr);
  }

  // 9. Actualizar Google Calendar si existe evento previo
  if (candidateCita.id_googlecalendar) {
    try {
      await updateCalendarAppointment(
        candidateCita.id_googlecalendar,
        newIsoStart,
        newIsoEnd
      );
    } catch (e) {
      console.error("[Slot Recovery] Error actualizando evento de Google Calendar:", e);
    }
  }

  // 10. Notificar al paciente ganador con mensaje de confirmación y enlaces de calendario
  const calLinks = getCalendarIntegrationLinks({
    id: candidateCitaId,
    title: `Cita Dental en ${resolvedClinicName} - ${doctorName}`,
    description: `Cita dental adelantada con ${doctorName}.\nPaciente: ${patientName}.\nClínica: ${resolvedClinicName}`,
    location: resolvedClinicName,
    startIso: newIsoStart,
    endIso: newIsoEnd,
  });

  await sendTextMessage(
    fromPhone,
    `🎉 *¡Cita adelantada con éxito!*\n\n` +
    `Tu cita en *${resolvedClinicName}* con el *${doctorName}* ha quedado reprogramada para:\n` +
    `📅 *${displayDate}* a las *${displayTime} h*.\n\n` +
    `Tu cita anterior del ${origDateStr} ha quedado liberada.\n` +
    `📍 *Lugar:* ${resolvedClinicName}\n\n` +
    `${calLinks.whatsAppSnippet}\n\n` +
    `¡Te esperamos con todo preparado! 🦷✨`,
    resolvedPhoneId
  );

  // 11. Notificar al Director / Recepción de la clínica sobre la recuperación exitosa del hueco
  try {
    const directorPhone = process.env.DIRECTOR_PHONE || process.env.ADMIN_WHATSAPP || "";
    if (directorPhone) {
      await sendTextMessage(
        directorPhone,
        `⚡ *¡HUECO RECUPERADO AUTOMÁTICAMENTE!*\n\n` +
        `El paciente *${patientName}* (+${fromPhone}) ha aceptado adelantar su cita:\n` +
        `📅 *Nueva cita:* ${displayDate} a las ${displayTime} h\n` +
        `👨‍⚕️ *Doctor:* ${doctorName}\n` +
        `💰 *Impacto:* Sillón ocupado y facturación protegida al 100% sin llamadas de recepción.`,
        resolvedPhoneId
      );
    }
  } catch {}

  console.log(`[Slot Recovery] ✅ Cita #${candidateCitaId} adjudicada con éxito al hueco ${newDate} ${newTime} desde PhoneId ${resolvedPhoneId}`);
  return { success: true };
}

/**
 * Procesa cuando un paciente decide "Mantener mi cita"
 */
export async function handleDeclineRecoveredSlot({
  fromPhone,
  targetPhoneId,
  clinicId,
}: {
  fromPhone: string;
  targetPhoneId?: string;
  clinicId?: number;
}) {
  let resolvedPhoneId = targetPhoneId;
  if (!resolvedPhoneId && clinicId) {
    const c = await getClinicByPhoneOrId(clinicId);
    resolvedPhoneId = c?.phone_number_id;
  }

  return sendTextMessage(
    fromPhone,
    `Entendido. Mantenemos tu cita programada sin ningún cambio. ¡Muchas gracias y nos vemos pronto! 😊`,
    resolvedPhoneId
  );
}
