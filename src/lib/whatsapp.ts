/**
 * Cliente para la Meta WhatsApp Cloud API (Graph API v21.0)
 * Soporta Textos, Mensajes Interactivos, Listas y Plantillas (Templates)
 */

const GRAPH_API_URL = "https://graph.facebook.com/v21.0";

function getMetaConfig() {
  const token = process.env.META_WA_ACCESS_TOKEN;
  const phoneNumberId = process.env.META_WA_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.warn(
      "[WhatsApp API] Faltan variables META_WA_ACCESS_TOKEN o META_WA_PHONE_NUMBER_ID."
    );
  }

  return { token, phoneNumberId };
}

/**
 * Reconstruye el texto legible de la plantilla oficial aprobada para registro en el Inbox
 */
function formatTemplateReadableText(templateName: string, components: any[] = []): string {
  const bodyComp = components?.find((c) => c.type === "body");
  const params: string[] = bodyComp?.parameters?.map((p: any) => p.text || "") || [];

  switch (templateName) {
    case "reserva_mesa_confirmacion":
      return (
        `¡Hola ${params[0] || "Comensal"}! 🍽️ Te confirmamos que tu mesa en *${params[1] || "el restaurante"}* está reservada con éxito:\n\n` +
        `📅 Fecha: ${params[2] || ""}\n` +
        `⏰ Hora: ${params[3] || ""}\n` +
        `👥 Personas: ${params[4] || ""}\n` +
        `📍 Zona: ${params[5] || "Salón Principal"}\n\n` +
        `Si necesitas modificar o cancelar tu reserva, responde directamente a este WhatsApp. ¡Te esperamos!`
      );
    case "reconfirmacion_mesa_3h":
      return (
        `¡Hola ${params[0] || "Comensal"}! 🍽️ En 3 horas te esperamos en *${params[1] || "el restaurante"}* para tu reserva de *${params[2] || "varias"} personas* a las *${params[3] || ""}*.\n\n` +
        `Por favor, selecciona una opción abajo para reconfirmar tu mesa:\n` +
        `[Sí, confirmamos mesa] [Liberar mesa]`
      );
    case "modificacion_reserva_mesa":
      return (
        `¡Hola ${params[0] || "Comensal"}! 🔄 Tu reserva en *${params[1] || "el restaurante"}* ha sido modificada con éxito:\n\n` +
        `📅 Nueva Fecha: ${params[2] || ""}\n` +
        `⏰ Nueva Hora: ${params[3] || ""}\n` +
        `👥 Personas: ${params[4] || ""}\n\n` +
        `Tu mesa ha sido actualizada en nuestro sistema. ¡Muchas gracias!`
      );
    case "cancelacion_reserva_mesa":
      return (
        `¡Hola ${params[0] || "Comensal"}! ❌ Te confirmamos que tu reserva del ${params[1] || ""} a las ${params[2] || ""} en *${params[3] || "el restaurante"}* ha sido cancelada.\n\n` +
        `Agradecemos que nos hayas avisado para liberar la mesa. ¡Esperamos recibirte pronto!`
      );
    case "bienvenida_carta_reservas":
      return (
        `¡Hola! 👋 Te damos la bienvenida a *${params[0] || "el restaurante"}* 🍽️🍷\n\n` +
        `¿Quieres reservar mesa o ver nuestra carta? Pulsa una opción abajo 👇\n` +
        `Horario de cocina: ${params[1] || ""}\n` +
        `[Reservar mesa] [Ver Carta] [Mis Reservas]`
      );
    case "confirmacion_cita":
      return (
        `¡Hola ${params[0] || "Paciente"}! 👋 Te confirmamos que tu cita en ${params[1] || "nuestra clínica"} ha sido agendada con éxito:\n\n` +
        `📅 Fecha: ${params[2] || ""}\n` +
        `⏰ Hora: ${params[3] || ""}\n` +
        `👨‍⚕️ Consulta: ${params[4] || ""}\n\n` +
        `📍 Te esperamos en nuestra clínica. Si necesitas modificarla o tienes alguna duda, puedes responder directamente a este WhatsApp. ¡Muchas gracias!`
      );
    case "cancelacion_cita":
      return (
        `¡Hola ${params[0] || "Paciente"}! ❌ Te confirmamos que tu cita del ${params[1] || ""} a las ${params[2] || ""} en ${params[3] || "nuestra clínica"} ha sido cancelada correctamente.\n\n` +
        `Si deseas reagendarla para otro día o consultar nuevos huecos disponibles con nuestros doctores, indícanoslo por este chat. ¡Un saludo cordial!`
      );
    case "cancelacion_cita_flow":
      return (
        `¡Hola ${params[0] || "Paciente"}! ❌ Te confirmamos que tu cita del ${params[1] || ""} a las ${params[2] || ""} en ${params[3] || "nuestra clínica"} ha sido cancelada correctamente.\n\n` +
        `Si deseas reagendarla para otro día, pulsa el botón de abajo para reservar tu nuevo turno 👇\n` +
        `[Reservar Cita]`
      );
    case "modificacion_cita":
      return (
        `¡Hola ${params[0] || "Paciente"}! 🔄 Tu cita en ${params[1] || "nuestra clínica"} ha sido modificada con éxito:\n\n` +
        `📅 Nueva Fecha: ${params[2] || ""}\n` +
        `⏰ Nueva Hora: ${params[3] || ""}\n` +
        `👨‍⚕️ Consulta: ${params[4] || ""}\n\n` +
        `Tu agenda ha sido actualizada en nuestro sistema. Si necesitas cualquier otro cambio, respóndenos a este mensaje. ¡Hasta pronto!`
      );
    case "modificacion_cita_flow":
      return (
        `¡Hola ${params[0] || "Paciente"}! 🔄 Tu cita en ${params[1] || "nuestra clínica"} ha sido modificada con éxito:\n\n` +
        `📅 Nueva Fecha: ${params[2] || ""}\n` +
        `⏰ Nueva Hora: ${params[3] || ""}\n` +
        `👨‍⚕️ Consulta: ${params[4] || ""}\n\n` +
        `Tu agenda ha sido actualizada en nuestro sistema. Si necesitas realizar cualquier otro cambio, pulsa en el botón de abajo 👇\n` +
        `[Gestionar Cita]`
      );
    case "confirmacion_cita_48h":
      return (
        `Estimado/a ${params[0] || "Paciente"}, le recordamos que tiene una cita reservada en ${params[1] || "nuestra clínica"} para el ${params[2] || ""} a las ${params[3] || ""} con ${params[4] || "el especialista"}.\n\n` +
        `Por favor, seleccione una opción abajo para gestionar su cita.\n` +
        `⚠️Si no responde a este mensaje, entenderemos que todo está correcto y su cita se dará como confirmada automáticamente.\n` +
        `[Confirmar cita] [Modificar cita] [Cancelar cita]`
      );
    case "recordatorio_cita_24h":
      return (
        `Hola ${params[0] || "Paciente"}, te recordamos tu cita programada para mañana en ${params[1] || "nuestra clínica"}:\n\n` +
        `• Fecha: ${params[2] || ""}\n` +
        `• Hora: ${params[3] || ""}\n` +
        `• Especialista: ${params[4] || ""}\n\n` +
        `¡Te esperamos puntual para tu consulta!`
      );
    case "recordatorio_24h_asistencia":
      return (
        `Hola ${params[0] || "Paciente"}, te recordamos tu cita programada para mañana en ${params[1] || "nuestra clínica"}:\n\n` +
        `• 📅 Fecha: ${params[2] || ""}\n` +
        `• ⏰ Hora: ${params[3] || ""}\n` +
        `• 👨‍⚕️ Especialista: ${params[4] || ""}\n\n` +
        `Por favor, indícanos si acudirás a tu consulta seleccionando una opción abajo:\n` +
        `[Confirmar Asistencia] [No asistiré]`
      );
    case "recordatorio_24h_confirmar":
      return (
        `Hola ${params[0] || "Paciente"}, te recordamos tu cita programada para mañana en ${params[1] || "nuestra clínica"}:\n\n` +
        `• 📅 Fecha: ${params[2] || ""}\n` +
        `• ⏰ Hora: ${params[3] || ""}\n` +
        `• 👨‍⚕️ Especialista: ${params[4] || ""}\n\n` +
        `Por favor, pulsa el botón abajo para confirmar tu asistencia a la consulta. ¡Te esperamos!\n` +
        `[Confirmar Asistencia] [Modificar Cita]`
      );
    case "coger_cita_dentok2":
      return (
        `👋 ¡Hola! Te compartimos el enlace oficial para reservar tu cita en ${params[0] || "Clínica ClinicNova"}.\n` +
        `Horario: ${params[1] || "L-V 08:00-14:00 / 16:00-21:00"}\n[Reservar Cita]`
      );
    case "modificar_cita_dentok_solcitud":
      return `Gestiona aquí tu cita\n[Gestionar Cita]`;
    case "adelanto_cita_prioritaria":
      return (
        `¡Hola ${params[0] || "Paciente"}! ⚡ Tenemos un hueco disponible anticipado en ${params[1] || "nuestra clínica"} con ${params[2] || "el especialista"} el ${params[3] || ""} a las ${params[4] || ""}.\n` +
        `[Sí, adelantar cita] [Mantener mi cita]`
      );
    case "resena_google_post_visita":
      return (
        `⭐ ¡Hola ${params[0] || "Paciente"}! Gracias por visitarnos en ${params[1] || "nuestra clínica"}.\n` +
        `¿Nos dejarías una valoración rápida en Google? Tu opinión ayuda a otros pacientes:\n` +
        `[Dejar mi reseña en Google]`
      );
    default:
      if (params.length > 0) {
        return `📋 [Plantilla Meta: ${templateName}]\n${params.join(" · ")}`;
      }
      return `📋 [Plantilla Meta: ${templateName}]`;
  }
}

/**
 * Envía una plantilla oficial aprobada en Meta (Template)
 * Por ejemplo: "coger_cita_dentok2" en idioma "en"
 */
export async function sendTemplateMessage({
  to,
  templateName = "coger_cita_dentok2",
  languageCode = "en",
  components = [],
  phoneNumberId,
}: {
  to: string;
  templateName?: string;
  languageCode?: string;
  components?: any[];
  phoneNumberId?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return null;

  const payload: any = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: languageCode },
    },
  };

  if (components && components.length > 0) {
    payload.template.components = components;
  }

  try {
    const response = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || data?.error) {
      console.error("[WhatsApp API] Error enviando Template:", data);
      return data;
    }

    // Auto-registrar en el live chat inbox sólo cuando Meta acepta el mensaje
    try {
      const { recordChatMessage } = await import("./chat-store");
      const readableText = formatTemplateReadableText(templateName, components);
      await recordChatMessage({
        phone: to,
        sender: "bot",
        text: readableText,
        metadata: {
          targetPhoneId,
          templateName,
          languageCode,
          messageId: data?.messages?.[0]?.id,
          type: "official_template",
        },
      });
    } catch (logErr) {
      // Ignorar error de log
    }

    return data;
  } catch (error) {
    console.error("[WhatsApp API] Error de red enviando Template:", error);
    return null;
  }
}

/**
 * Resuelve de forma infalible el ID de la clínica (1 o 93) según el objeto clinic o el phoneNumberId de Meta
 */
export function resolveTargetClinicId(clinic?: any, phoneNumberId?: string): number {
  if (clinic?.id_clinica && Number(clinic.id_clinica) > 0) return Number(clinic.id_clinica);
  if (clinic?.id && Number(clinic.id) > 0) return Number(clinic.id);
  const phoneIdStr = String(phoneNumberId || "");
  if (phoneIdStr.includes("922866517583306")) return 1;
  if (phoneIdStr.includes("1294530183750741")) return 93;
  return 1;
}

// ==============================================================================
// 🍽️ FUNCIONES OFICIALES DE PLANTILLAS PARA RESTAURANTES (GASTRONOVA)
// ==============================================================================

/**
 * Envía la plantilla oficial de Confirmación de Reserva de Mesa (reserva_mesa_confirmacion)
 */
export async function sendOfficialReservaConfirmacionTemplate({
  to,
  phoneNumberId,
  comensalNombre,
  restauranteNombre,
  fecha,
  hora,
  numeroPersonas,
  zonaNombre = "Salón Principal",
}: {
  to: string;
  phoneNumberId?: string;
  comensalNombre: string;
  restauranteNombre: string;
  fecha: string;
  hora: string;
  numeroPersonas: number | string;
  zonaNombre?: string;
}) {
  const components = [
    {
      type: "body",
      parameters: [
        { type: "text", text: comensalNombre || "Comensal" },
        { type: "text", text: restauranteNombre || "Restaurante" },
        { type: "text", text: fecha },
        { type: "text", text: hora },
        { type: "text", text: `${numeroPersonas} personas` },
        { type: "text", text: zonaNombre },
      ],
    },
  ];

  const res = await sendTemplateMessage({
    to,
    templateName: "reserva_mesa_confirmacion",
    languageCode: "es",
    components,
    phoneNumberId,
  });

  // Si la plantilla aún no está aprobada en Meta, fallback elegante a mensaje de texto enriquecido
  if (!res || res.error) {
    console.warn("[WhatsApp API] Fallback de reserva_mesa_confirmacion a texto interactivo:", res?.error?.message);
    return sendTextMessage(
      to,
      `¡Hola *${comensalNombre || "Comensal"}*! 🍽️\n\n` +
      `Te confirmamos que tu mesa en *${restauranteNombre || "nuestro restaurante"}* está reservada con éxito:\n\n` +
      `📅 *Fecha:* ${fecha}\n` +
      `⏰ *Hora:* ${hora}\n` +
      `👥 *Personas:* ${numeroPersonas}\n` +
      `📍 *Zona:* ${zonaNombre}\n\n` +
      `Si necesitas modificar o cancelar tu reserva, responde directamente a este mensaje.\n¡Os esperamos con todo listo! ✨`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla interactiva de Reconfirmación a 3 horas del servicio (reconfirmacion_mesa_3h)
 * ¡El arma central contra el No-Show!
 */
export async function sendOfficialReconfirmacion3hTemplate({
  to,
  phoneNumberId,
  comensalNombre,
  restauranteNombre,
  hora,
  numeroPersonas,
  idReserva,
}: {
  to: string;
  phoneNumberId?: string;
  comensalNombre: string;
  restauranteNombre: string;
  hora: string;
  numeroPersonas: number | string;
  idReserva?: number;
}) {
  const components = [
    {
      type: "body",
      parameters: [
        { type: "text", text: comensalNombre || "Comensal" },
        { type: "text", text: restauranteNombre || "Restaurante" },
        { type: "text", text: String(numeroPersonas || "varias") },
        { type: "text", text: hora },
      ],
    },
  ];

  const res = await sendTemplateMessage({
    to,
    templateName: "reconfirmacion_mesa_3h",
    languageCode: "es",
    components,
    phoneNumberId,
  });

  // Fallback si la plantilla de Meta está pendiente de aprobación: enviamos botones interactivos directos
  if (!res || res.error) {
    console.warn("[WhatsApp API] Fallback de reconfirmacion_mesa_3h a botones interactivos:", res?.error?.message);
    const bodyText =
      `¡Hola *${comensalNombre || "Comensal"}*! 🍽️\n\n` +
      `En 3 horas os esperamos en *${restauranteNombre || "nuestro restaurante"}* para vuestra reserva de *${numeroPersonas} comensales* a las *${hora}*.\n\n` +
      `Por favor, indícanos si confirmáis vuestra asistencia para tener vuestra mesa preparada:`;

    const buttons = [
      { id: idReserva ? `btn_confirmo_mesa_${idReserva}` : "btn_confirmo_mesa", title: "Sí, confirmamos" },
      { id: idReserva ? `btn_libero_mesa_${idReserva}` : "btn_libero_mesa", title: "Liberar mesa" },
    ];

    return sendInteractiveButtons(to, bodyText, buttons, `${restauranteNombre} · Reconfirmación`, undefined, phoneNumberId);
  }

  return res;
}

/**
 * Envía la plantilla oficial de Cancelación de Reserva de Mesa (cancelacion_reserva_mesa)
 */
export async function sendOfficialCancelacionReservaTemplate({
  to,
  phoneNumberId,
  comensalNombre,
  fecha,
  hora,
  restauranteNombre,
}: {
  to: string;
  phoneNumberId?: string;
  comensalNombre: string;
  fecha: string;
  hora: string;
  restauranteNombre: string;
}) {
  const components = [
    {
      type: "body",
      parameters: [
        { type: "text", text: comensalNombre || "Comensal" },
        { type: "text", text: fecha },
        { type: "text", text: hora },
        { type: "text", text: restauranteNombre || "Restaurante" },
      ],
    },
  ];

  const res = await sendTemplateMessage({
    to,
    templateName: "cancelacion_reserva_mesa",
    languageCode: "es",
    components,
    phoneNumberId,
  });

  if (!res || res.error) {
    return sendTextMessage(
      to,
      `¡Hola *${comensalNombre || "Comensal"}*! ❌\n\n` +
      `Te confirmamos que tu reserva del *${fecha}* a las *${hora}* en *${restauranteNombre || "nuestro restaurante"}* ha sido cancelada.\n\n` +
      `Agradecemos enormemente que nos hayas avisado para liberar la mesa. ¡Esperamos recibiros muy pronto! 👍`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla oficial de Modificación de Reserva de Mesa (modificacion_reserva_mesa)
 */
export async function sendOfficialModificacionReservaTemplate({
  to,
  phoneNumberId,
  comensalNombre,
  restauranteNombre,
  fecha,
  hora,
  numeroPersonas,
}: {
  to: string;
  phoneNumberId?: string;
  comensalNombre: string;
  restauranteNombre: string;
  fecha: string;
  hora: string;
  numeroPersonas: number | string;
}) {
  const components = [
    {
      type: "body",
      parameters: [
        { type: "text", text: comensalNombre || "Comensal" },
        { type: "text", text: restauranteNombre || "Restaurante" },
        { type: "text", text: fecha },
        { type: "text", text: hora },
        { type: "text", text: `${numeroPersonas} personas` },
      ],
    },
  ];

  const res = await sendTemplateMessage({
    to,
    templateName: "modificacion_reserva_mesa",
    languageCode: "es",
    components,
    phoneNumberId,
  });

  if (!res || res.error) {
    return sendTextMessage(
      to,
      `¡Hola *${comensalNombre || "Comensal"}*! 🔄\n\n` +
      `Tu reserva en *${restauranteNombre || "nuestro restaurante"}* ha sido modificada con éxito:\n\n` +
      `📅 *Nueva fecha:* ${fecha}\n` +
      `⏰ *Nueva hora:* ${hora}\n` +
      `👥 *Comensales:* ${numeroPersonas}\n\n` +
      `¡Nos vemos pronto!`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla de Bienvenida y Carta / Menú Gastronómico (bienvenida_carta_reservas)
 */
export async function sendOfficialBienvenidaCartaTemplate({
  to,
  phoneNumberId,
  comensalNombre,
  restauranteNombre,
}: {
  to: string;
  phoneNumberId?: string;
  comensalNombre: string;
  restauranteNombre: string;
}) {
  const components = [
    {
      type: "body",
      parameters: [
        { type: "text", text: comensalNombre || "Comensal" },
        { type: "text", text: restauranteNombre || "Restaurante" },
      ],
    },
  ];

  const res = await sendTemplateMessage({
    to,
    templateName: "bienvenida_carta_reservas",
    languageCode: "es",
    components,
    phoneNumberId,
  });

  if (!res || res.error) {
    const buttons = [
      { id: "btn_reservar_mesa", title: "Reservar Mesa" },
      { id: "btn_ver_carta", title: "Ver Carta / Menú" },
    ];
    return sendInteractiveButtons(
      to,
      `¡Bienvenido/a a *${restauranteNombre || "nuestro restaurante"}*! 🍽️✨\n\n` +
      `Nos alegra saludarte. Aquí puedes consultar nuestra carta de temporada o reservar tu mesa de forma instantánea.`,
      buttons,
      `${restauranteNombre} · Reservas`,
      undefined,
      phoneNumberId
    );
  }

  return res;
}


/**
 * Envía la plantilla oficial aprobada en Meta para Agendar Cita (coger_cita_dentok2)
 * Incluye botones de respuesta rápida (Quick Reply) que activan la réplica en código sin depender de Meta Flows
 */
export async function sendOfficialBookingTemplate({
  to,
  phoneNumberId,
  flowToken,
  clinicName = "Clínica ClinicNova",
  clinicSchedule = "L-V 08:00-14:00 / 16:00-21:00",
  clinicId,
}: {
  to: string;
  phoneNumberId?: string;
  flowToken?: string;
  clinicName?: string;
  clinicSchedule?: string;
  clinicId?: number;
}) {
  const targetClinicId = clinicId || resolveTargetClinicId(null, phoneNumberId);
  const safeName = typeof clinicName === "string" && clinicName.trim()
    ? clinicName.trim()
    : (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");
  const safeSchedule = typeof clinicSchedule === "string" && clinicSchedule.trim()
    ? clinicSchedule.trim()
    : "L-V 08:00-14:00 / 16:00-21:00";

  // Enviar invitación interactiva oficial con botón directo [Acceder a mi portal]
  return sendPatientPortalInvitation({
    to,
    clinic: { id_clinica: targetClinicId, nombre_clinica: safeName, horario_atencion: safeSchedule },
    phoneNumberId,
    mode: "booking",
  });
}

/**
 * Envía la plantilla oficial aprobada en Meta para Bienvenida y Reserva en el Portal (bienvenida_portal_paciente)
 * Mensaje oficial fuera de la ventana de 24h con botón interactivo de acceso directo al portal de la clínica
 */
export async function sendOfficialWelcomePortalTemplate({
  to,
  phoneNumberId,
  clinicName = "Clínica ClinicNova",
  clinicId,
}: {
  to: string;
  phoneNumberId?: string;
  clinicName?: string;
  clinicId?: number;
}) {
  const targetClinicId = clinicId || resolveTargetClinicId(null, phoneNumberId);
  const safeName = typeof clinicName === "string" && clinicName.trim()
    ? clinicName.trim()
    : (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");
  const cleanPhone = to.replace(/\D/g, "");
  const portalUrlParam = `?clinic=${targetClinicId}&phone=${cleanPhone}`;

  return sendTemplateMessage({
    to,
    templateName: "bienvenida_portal_paciente",
    languageCode: "es",
    components: [
      {
        type: "header",
        parameters: [
          { type: "text", text: safeName }
        ],
      },
      {
        type: "button",
        sub_type: "url",
        index: "0",
        parameters: [
          { type: "text", text: portalUrlParam }
        ],
      },
    ],
    phoneNumberId,
  });
}

/**
 * Envía la plantilla oficial aprobada en Meta para Gestionar Cita
 * Incluye botón directo al portal de pacientes en modo gestión [Acceder a mi portal]
 */
export async function sendOfficialManageTemplate({
  to,
  phoneNumberId,
  flowToken,
  clinicName = "Clínica ClinicNova",
  clinicId,
}: {
  to: string;
  phoneNumberId?: string;
  flowToken?: string;
  clinicName?: string;
  clinicId?: number;
}) {
  const targetClinicId = clinicId || resolveTargetClinicId(null, phoneNumberId);
  const safeName = typeof clinicName === "string" && clinicName.trim()
    ? clinicName.trim()
    : (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");

  return sendPatientPortalInvitation({
    to,
    clinic: { id_clinica: targetClinicId, nombre_clinica: safeName },
    phoneNumberId,
    mode: "manage",
  });
}

/**
 * Envía la plantilla oficial de confirmación de cita (confirmacion_cita)
 */
export async function sendOfficialConfirmationTemplate({
  to,
  patientName,
  clinicName,
  date,
  time,
  service,
  phoneNumberId,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  date: string;
  time: string;
  service: string;
  phoneNumberId?: string;
}) {
  const res = await sendTemplateMessage({
    to,
    templateName: "confirmacion_cita",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
          { type: "text", text: date },
          { type: "text", text: time },
          { type: "text", text: service },
        ],
      },
    ],
  });

  if (!res || res.error) {
    console.warn(
      `[WhatsApp API] Plantilla 'confirmacion_cita' no disponible para PhoneId ${phoneNumberId}. Enviando confirmación por texto directo...`
    );
    return sendTextMessage(
      to,
      `¡Hola ${patientName}! 👋 Te confirmamos que tu cita en *${clinicName}* ha sido agendada con éxito:\n\n📅 Fecha: ${date}\n⏰ Hora: ${time}\n🦷 Consulta: ${service}\n\n¡Te esperamos en nuestra clínica!`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla oficial de modificación de cita
 * Prioriza "modificacion_cita_flow" (con botón nativo Flow oficial) y fallback a "modificacion_cita"
 */
export async function sendOfficialModificationTemplate({
  to,
  patientName,
  clinicName,
  date,
  time,
  service,
  phoneNumberId,
  flowToken,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  date: string;
  time: string;
  service: string;
  phoneNumberId?: string;
  flowToken?: string;
}) {
  // 1. Intentar prioritariamente la plantilla con botón nativo Flow de Gestionar Cita
  try {
    const flowRes = await sendTemplateMessage({
      to,
      templateName: "modificacion_cita_flow",
      languageCode: "es",
      phoneNumberId,
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: patientName },
            { type: "text", text: clinicName },
            { type: "text", text: date },
            { type: "text", text: time },
            { type: "text", text: service },
          ],
        },
        {
          type: "button",
          sub_type: "flow",
          index: "0",
          parameters: [
            {
              type: "action",
              action: {
                flow_token: flowToken || `manage_mod_${to}`,
              },
            },
          ],
        },
      ],
    });

    if (flowRes && !flowRes.error) {
      return flowRes;
    }
  } catch (flowErr) {
    console.warn("[WhatsApp API] Fallback a modificacion_cita sin flow:", flowErr);
  }

  // 2. Fallback a plantilla clásica modificacion_cita
  const res = await sendTemplateMessage({
    to,
    templateName: "modificacion_cita",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
          { type: "text", text: date },
          { type: "text", text: time },
          { type: "text", text: service },
        ],
      },
    ],
  });

  if (!res || res.error) {
    console.warn(
      `[WhatsApp API] Plantilla 'modificacion_cita' no disponible para PhoneId ${phoneNumberId}. Enviando modificación por texto directo...`
    );
    return sendTextMessage(
      to,
      `🔄 ¡Hola ${patientName}! Te confirmamos que tu cita en *${clinicName}* ha sido modificada con éxito:\n\n📅 Fecha: ${date}\n⏰ Hora: ${time}\n🦷 Consulta: ${service}\n\n¡Te esperamos en nuestra clínica!`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla oficial de cancelación de cita
 * Prioriza "cancelacion_cita_flow" (con botón nativo Flow oficial) y fallback a "cancelacion_cita"
 */
export async function sendOfficialCancellationTemplate({
  to,
  patientName,
  date,
  time,
  clinicName,
  phoneNumberId,
  flowToken,
}: {
  to: string;
  patientName: string;
  date: string;
  time: string;
  clinicName: string;
  phoneNumberId?: string;
  flowToken?: string;
}) {
  // 1. Intentar prioritariamente la plantilla con botón nativo Flow de Reagendar
  try {
    const flowRes = await sendTemplateMessage({
      to,
      templateName: "cancelacion_cita_flow",
      languageCode: "es",
      phoneNumberId,
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: patientName },
            { type: "text", text: date },
            { type: "text", text: time },
            { type: "text", text: clinicName },
          ],
        },
        {
          type: "button",
          sub_type: "flow",
          index: "0",
          parameters: [
            {
              type: "action",
              action: {
                flow_token: flowToken || `book_reagendar_${to}`,
              },
            },
          ],
        },
      ],
    });

    if (flowRes && !flowRes.error) {
      return flowRes;
    }
  } catch (flowErr) {
    console.warn("[WhatsApp API] Fallback a cancelacion_cita sin flow:", flowErr);
  }

  // 2. Fallback a plantilla clásica aprobada cancelacion_cita
  const res = await sendTemplateMessage({
    to,
    templateName: "cancelacion_cita",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: date },
          { type: "text", text: time },
          { type: "text", text: clinicName },
        ],
      },
    ],
  });

  if (!res || res.error) {
    console.warn(
      `[WhatsApp API] Plantilla 'cancelacion_cita' no disponible para PhoneId ${phoneNumberId}. Enviando cancelación por texto directo...`
    );
    return sendTextMessage(
      to,
      `❌ Hola ${patientName}. Te confirmamos que tu cita del ${date} a las ${time} en *${clinicName}* ha sido cancelada con éxito.\n\nSi deseas reagendarla para otro día o consultar nuevos turnos disponibles, puedes abrir nuestro portal en cualquier momento. ¡Un saludo cordial!`,
      phoneNumberId
    );
  }

  return res;
}

/**
 * Envía la plantilla oficial de confirmación 48h (confirmacion_cita_48h)
 * con variables para Paciente, Clínica, Fecha, Hora y Doctor
 */
export async function sendOfficialConfirmation48hTemplate({
  to,
  patientName,
  clinicName,
  date,
  time,
  doctor,
  phoneNumberId,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  date: string;
  time: string;
  doctor: string;
  phoneNumberId?: string;
}) {
  return sendTemplateMessage({
    to,
    templateName: "confirmacion_cita_48h",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
          { type: "text", text: date },
          { type: "text", text: time },
          { type: "text", text: doctor },
        ],
      },
    ],
  });
}

/**
/**
 * Envía la plantilla oficial de recordatorio 24h
 * Prioriza "recordatorio_24h_confirmar" (con botones de Confirmar Asistencia y Modificar Cita)
 * y realiza fallback automático a "recordatorio_cita_24h"
 */
export async function sendOfficialReminder24hTemplate({
  to,
  patientName,
  clinicName,
  date,
  time,
  doctor,
  phoneNumberId,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  date: string;
  time: string;
  doctor: string;
  phoneNumberId?: string;
}) {
  // 1. Intentar prioritariamente la plantilla oficial con botones "Confirmar Asistencia" y "No asistiré"
  try {
    const btnRes = await sendTemplateMessage({
      to,
      templateName: "recordatorio_24h_asistencia",
      languageCode: "es",
      phoneNumberId,
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: patientName },
            { type: "text", text: clinicName },
            { type: "text", text: date },
            { type: "text", text: time },
            { type: "text", text: doctor },
          ],
        },
      ],
    });

    if (btnRes && !btnRes.error) {
      return btnRes;
    }
  } catch (err) {
    console.warn("[WhatsApp API] Fallback de recordatorio_24h_asistencia a recordatorio_24h_confirmar:", err);
  }

  // 2. Intentar plantilla oficial con "Confirmar Asistencia" y "Modificar Cita"
  try {
    const btnRes = await sendTemplateMessage({
      to,
      templateName: "recordatorio_24h_confirmar",
      languageCode: "es",
      phoneNumberId,
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: patientName },
            { type: "text", text: clinicName },
            { type: "text", text: date },
            { type: "text", text: time },
            { type: "text", text: doctor },
          ],
        },
      ],
    });

    if (btnRes && !btnRes.error) {
      return btnRes;
    }
  } catch (err) {
    console.warn("[WhatsApp API] Fallback a recordatorio_cita_24h:", err);
  }

  // 2. Fallback a la plantilla clásica recordatorio_cita_24h
  return sendTemplateMessage({
    to,
    templateName: "recordatorio_cita_24h",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
          { type: "text", text: date },
          { type: "text", text: time },
          { type: "text", text: doctor },
        ],
      },
    ],
  });
}

/**
 * Envía la plantilla oficial aprobada en Meta para solicitud de Reseña en Google (resena_google_post_visita)
 * Variables en Body: {{1}} = Paciente, {{2}} = Clínica
 * Botón URL: "Dejar mi reseña"
 */
export async function sendOfficialReviewTemplate({
  to,
  patientName,
  clinicName,
  phoneNumberId,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  phoneNumberId?: string;
}) {
  return sendTemplateMessage({
    to,
    templateName: "resena_google_post_visita",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
        ],
      },
    ],
  });
}

/**
 * Envía la plantilla oficial aprobada en Meta para Oferta de Adelanto de Cita (adelanto_cita_prioritaria)
 * 7 Variables:
 * {{1}} = Paciente, {{2}} = Clínica, {{3}} = Doctor,
 * {{4}} = Nueva Fecha, {{5}} = Nueva Hora,
 * {{6}} = Fecha Original, {{7}} = Hora Original
 */
export async function sendOfficialSlotRecoveryTemplate({
  to,
  patientName,
  clinicName,
  doctorName,
  newDate,
  newTime,
  origDate,
  origTime,
  phoneNumberId,
}: {
  to: string;
  patientName: string;
  clinicName: string;
  doctorName: string;
  newDate: string;
  newTime: string;
  origDate: string;
  origTime: string;
  phoneNumberId?: string;
}) {
  return sendTemplateMessage({
    to,
    templateName: "adelanto_cita_prioritaria",
    languageCode: "es",
    phoneNumberId,
    components: [
      {
        type: "body",
        parameters: [
          { type: "text", text: patientName },
          { type: "text", text: clinicName },
          { type: "text", text: doctorName },
          { type: "text", text: newDate },
          { type: "text", text: newTime },
          { type: "text", text: origDate },
          { type: "text", text: origTime },
        ],
      },
    ],
  });
}

/**
 * Envía un mensaje de texto simple por WhatsApp
 */
export async function sendTextMessage(to: string, text: string, phoneNumberId?: string, sender: "bot" | "human_agent" = "bot") {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return null;

  try {
    const response = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: false, body: text },
      }),
    });

    const data = await response.json();
    if (!response.ok || data?.error) {
      console.error("[WhatsApp API] Error enviando texto:", data);
      return data;
    }

    // Auto-registrar en el live chat inbox sólo si fue exitoso
    try {
      const { recordChatMessage } = await import("./chat-store");
      await recordChatMessage({
        phone: to,
        sender,
        text,
        metadata: { targetPhoneId, messageId: data?.messages?.[0]?.id },
      });
    } catch (logErr) {
      // Ignorar error de log
    }

    return data;
  } catch (error) {
    console.error("[WhatsApp API] Error de red enviando texto:", error);
    return null;
  }
}

/**
 * Envía un mensaje con botones de respuesta rápida (Hasta 3 botones)
 */
export async function sendInteractiveButtons(
  to: string,
  bodyText: string,
  buttons: Array<{ id: string; title: string }>,
  headerText?: string,
  footerText?: string,
  phoneNumberId?: string
) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return null;

  const payload: any = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: {
        buttons: buttons.slice(0, 3).map((btn) => ({
          type: "reply",
          reply: {
            id: btn.id,
            title: btn.title.slice(0, 20),
          },
        })),
      },
    },
  };

  if (headerText) {
    payload.interactive.header = { type: "text", text: headerText };
  }
  if (footerText) {
    payload.interactive.footer = { text: footerText };
  }

  try {
    const response = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || data?.error) {
      console.error("[WhatsApp API] Error enviando botones interactivos:", data);
      return data;
    }

    // Auto-registrar en el live chat inbox sólo si fue exitoso
    try {
      const { recordChatMessage } = await import("./chat-store");
      const btnSummary = buttons.map((b) => `[${b.title}]`).join(" ");
      await recordChatMessage({
        phone: to,
        sender: "bot",
        text: `${bodyText}\n${btnSummary}`,
        metadata: { targetPhoneId, buttons, messageId: data?.messages?.[0]?.id },
      });
    } catch (logErr) {
      // Ignorar error de log
    }

    return data;
  } catch (error) {
    console.error("[WhatsApp API] Error de red enviando botones:", error);
    return null;
  }
}

/**
 * Envía una lista desplegable interactiva (Hasta 10 opciones)
 */
export async function sendInteractiveList(
  to: string,
  bodyText: string,
  buttonLabel: string,
  sections: Array<{
    title: string;
    rows: Array<{ id: string; title: string; description?: string }>;
  }>,
  headerText?: string,
  footerText?: string,
  phoneNumberId?: string
) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return null;

  const payload: any = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: bodyText },
      action: {
        button: buttonLabel.slice(0, 20),
        sections: sections.map((sec) => ({
          title: sec.title.slice(0, 24),
          rows: sec.rows.slice(0, 10).map((r) => ({
            id: r.id,
            title: r.title.slice(0, 24),
            description: r.description ? r.description.slice(0, 72) : undefined,
          })),
        })),
      },
    },
  };

  if (headerText) {
    payload.interactive.header = { type: "text", text: headerText };
  }
  if (footerText) {
    payload.interactive.footer = { text: footerText };
  }

  try {
    const response = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("[WhatsApp API] Error enviando lista interactiva:", data);
    }
    return data;
  } catch (error) {
    console.error("[WhatsApp API] Error de red enviando lista:", error);
    return null;
  }
}

/**
 * Marca un mensaje como leído (Doble check azul en WhatsApp)
 */
export async function markMessageAsRead(messageId: string, phoneNumberId?: string) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return;

  try {
    await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        status: "read",
        message_id: messageId,
      }),
    });
  } catch {
    // Silencioso
  }
}

/**
 * Envía un mensaje interactivo directo de tipo WhatsApp Flow (sin necesidad de plantillas previas)
 */
export async function sendInteractiveFlowMessage({
  to,
  flowId,
  flowCta = "Agendar cita",
  screen = "AGENDAR_CITA",
  flowToken,
  bodyText,
  headerText,
  footerText,
  data = {},
  phoneNumberId,
}: {
  to: string;
  flowId: string;
  flowCta?: string;
  screen?: string;
  flowToken: string;
  bodyText: string;
  headerText?: string;
  footerText?: string;
  data?: Record<string, any>;
  phoneNumberId?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  if (!token || !targetPhoneId) return null;

  const payload: any = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "flow",
      body: { text: bodyText },
      action: {
        name: "flow",
        parameters: {
          flow_message_version: "3",
          flow_token: flowToken,
          flow_id: flowId,
          flow_cta: flowCta,
          flow_action: "navigate",
          flow_action_payload: {
            screen,
            ...(data && Object.keys(data).length > 0 ? { data } : {}),
          },
        },
      },
    },
  };

  if (headerText) {
    payload.interactive.header = { type: "text", text: headerText };
  }
  if (footerText) {
    payload.interactive.footer = { text: footerText };
  }

  try {
    const response = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const resData = await response.json();
    if (!response.ok) {
      console.error("[WhatsApp API] Error enviando WhatsApp Flow Message:", resData);
    }
    return resData;
  } catch (error) {
    console.error("[WhatsApp API] Error de red enviando Flow:", error);
    return null;
  }
}

/**
 * Envía invitación interactiva al Portal del Paciente oficial (Webview en 1 solo proceso)
 * Abre el navegador integrado de WhatsApp con la agenda y gestión de citas de la clínica
 */
export async function sendPatientPortalInvitation({
  to,
  clinic,
  patientName = "",
  phoneNumberId,
  mode = "booking",
  customCtaTitle,
}: {
  to: string;
  clinic: any;
  patientName?: string;
  phoneNumberId?: string;
  mode?: "booking" | "manage";
  customCtaTitle?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  const cleanPhone = to.replace(/\D/g, "");
  const targetClinicId = resolveTargetClinicId(clinic, targetPhoneId);
  const clinicName = clinic?.nombre_clinica || (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");

  const cleanName = patientName && patientName !== "Paciente" && patientName.trim() ? patientName.trim() : "";
  const nameParam = cleanName ? `&name=${encodeURIComponent(cleanName)}` : "";
  const portalUrl = `https://clinic-nova.com/citas/portal?clinic=${targetClinicId}&phone=${cleanPhone}${nameParam}${mode === "manage" ? "&tab=citas" : ""}`;

  const ctaTitle = customCtaTitle || "Acceder a mi portal";

  const safeGreeting = cleanName
    ? `¡Hola, *${cleanName}*! 👋`
    : `¡Hola! 👋 Te damos la bienvenida.`;

  const bodyText = mode === "manage"
    ? `${safeGreeting}\n\n` +
      `Accede a tu portal oficial para gestionar tus consultas:\n\n` +
      `• 📋 *Consultar citas y horarios*\n` +
      `• ✏️ *Modificar fecha o especialista*\n` +
      `• ❌ *Anular turno si no puedes asistir*`
    : `${safeGreeting}\n\n` +
      `Para reservar tu cita en tiempo real, abre nuestro portal oficial:\n\n` +
      `• 🩺 *Elige tratamiento y doctor*\n` +
      `• 📅 *Consulta huecos libres en directo*\n` +
      `• ⚡ *Confirmación inmediata en 1 clic*`;

  const footerText = "Portal del Paciente 24/7";

  // 1. Intentar mensaje interactivo nativo con botón CTA_URL (Abre la webview dentro de WhatsApp)
  const ctaPayload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: cleanPhone,
    type: "interactive",
    interactive: {
      type: "cta_url",
      header: {
        type: "text",
        text: `🦷 ${clinicName}`,
      },
      body: {
        text: bodyText,
      },
      footer: {
        text: footerText,
      },
      action: {
        name: "cta_url",
        parameters: {
          display_text: ctaTitle,
          url: portalUrl,
        },
      },
    },
  };

  try {
    const res = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(ctaPayload),
    });

    const data = await res.json();
    if (res.ok && !data.error) {
      try {
        const { recordChatMessage } = await import("./chat-store");
        await recordChatMessage({
          phone: cleanPhone,
          sender: "bot",
          text: `[Portal del Paciente: ${ctaTitle}] ${portalUrl}`,
          metadata: { targetPhoneId, messageId: data?.messages?.[0]?.id, type: "patient_portal_invitation" },
        });
      } catch (logErr) {
        // Ignorar
      }
      return data;
    }
    console.warn("[WhatsApp API] Fallback de cta_url a mensaje de texto enriquecido:", data);
  } catch (err) {
    console.warn("[WhatsApp API] Error enviando cta_url:", err);
  }

  // 2. Fallback a mensaje directo con enlace clickable
  return sendTextMessage(
    cleanPhone,
    `${bodyText}\n\n👉 *Pulsa aquí para acceder a tu portal:* \n${portalUrl}\n\n_Acceso seguro sin contraseñas._ ✨`,
    targetPhoneId
  );
}

/**
 * Envía la confirmación oficial de cita en UN ÚNICO MENSAJE enriquecido e interactivo
 * con todos los detalles de la cita (fecha, hora, doctor, tratamiento)
 * y el botón directo oficial [Acceder a mi portal].
 */
export async function sendAppointmentConfirmationCtaMessage({
  to,
  clinic,
  patientName = "",
  date,
  time,
  doctor = "Especialista asignado",
  treatment = "Consulta General",
  phoneNumberId,
  customCtaTitle,
}: {
  to: string;
  clinic: any;
  patientName?: string;
  date: string;
  time: string;
  doctor?: string;
  treatment?: string;
  phoneNumberId?: string;
  customCtaTitle?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  const cleanPhone = to.replace(/\D/g, "");
  const targetClinicId = resolveTargetClinicId(clinic, targetPhoneId);
  const clinicName = clinic?.nombre_clinica || (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");

  const cleanName = patientName && patientName !== "Paciente" && patientName.trim() ? patientName.trim() : "";
  const nameParam = cleanName ? `&name=${encodeURIComponent(cleanName)}` : "";
  const portalUrl = `https://clinic-nova.com/citas/portal?clinic=${targetClinicId}&phone=${cleanPhone}${nameParam}&tab=citas`;

  const ctaTitle = customCtaTitle || "Acceder a mi portal";

  const safeGreeting = cleanName
    ? `¡Hola, *${cleanName}*! 👋`
    : `¡Hola! 👋`;

  const bodyText =
    `${safeGreeting}\n\n` +
    `✅ *Tu cita ha sido confirmada con éxito:*\n\n` +
    `• 📅 *Fecha:* ${date}\n` +
    `• ⏰ *Hora:* ${time}\n` +
    `• 👨‍⚕️ *Especialista:* ${doctor}\n` +
    `• 🩺 *Tratamiento:* ${treatment}\n` +
    `• 📍 *Ubicación:* ${clinicName}\n\n` +
    `Puedes consultar los detalles de tu turno o gestionarlo cuando lo necesites pulsando el botón oficial 👇`;

  const footerText = "Portal del Paciente 24/7";

  const ctaPayload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: cleanPhone,
    type: "interactive",
    interactive: {
      type: "cta_url",
      header: {
        type: "text",
        text: `🦷 ${clinicName}`,
      },
      body: {
        text: bodyText,
      },
      footer: {
        text: footerText,
      },
      action: {
        name: "cta_url",
        parameters: {
          display_text: ctaTitle,
          url: portalUrl,
        },
      },
    },
  };

  try {
    const res = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(ctaPayload),
    });

    const data = await res.json();
    if (res.ok && !data.error) {
      try {
        const { recordChatMessage } = await import("./chat-store");
        await recordChatMessage({
          phone: cleanPhone,
          sender: "bot",
          text: `✅ [Cita Confirmada] ${date} ${time} - ${treatment} (${doctor}) [${ctaTitle}] ${portalUrl}`,
          metadata: { targetPhoneId, messageId: data?.messages?.[0]?.id, type: "appointment_confirmation_cta" },
        });
      } catch (logErr) {
        // Ignorar
      }
      return data;
    }
    console.warn("[WhatsApp API] Error de Meta enviando CTA confirmation:", data);
    return { error: data?.error || "Error enviando mensaje interactivo de confirmación" };
  } catch (err: any) {
    console.warn("[WhatsApp API] Excepción enviando CTA confirmation:", err);
    return { error: err.message || err };
  }
}

/**
 * Envía la modificación oficial de cita en UN ÚNICO MENSAJE enriquecido e interactivo
 */
export async function sendAppointmentModificationCtaMessage({
  to,
  clinic,
  patientName = "",
  date,
  time,
  doctor = "Especialista asignado",
  treatment = "Consulta General",
  phoneNumberId,
  customCtaTitle,
}: {
  to: string;
  clinic: any;
  patientName?: string;
  date: string;
  time: string;
  doctor?: string;
  treatment?: string;
  phoneNumberId?: string;
  customCtaTitle?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  const cleanPhone = to.replace(/\D/g, "");
  const targetClinicId = resolveTargetClinicId(clinic, targetPhoneId);
  const clinicName = clinic?.nombre_clinica || (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");

  const cleanName = patientName && patientName !== "Paciente" && patientName.trim() ? patientName.trim() : "";
  const nameParam = cleanName ? `&name=${encodeURIComponent(cleanName)}` : "";
  const portalUrl = `https://clinic-nova.com/citas/portal?clinic=${targetClinicId}&phone=${cleanPhone}${nameParam}&tab=citas`;

  const ctaTitle = customCtaTitle || "Acceder a mi portal";

  const safeGreeting = cleanName
    ? `¡Hola, *${cleanName}*! 👋`
    : `¡Hola! 👋`;

  const bodyText =
    `${safeGreeting}\n\n` +
    `🔄 *Tu cita ha sido modificada con éxito:*\n\n` +
    `• 📅 *Nueva Fecha:* ${date}\n` +
    `• ⏰ *Nueva Hora:* ${time}\n` +
    `• 👨‍⚕️ *Especialista:* ${doctor}\n` +
    `• 🩺 *Tratamiento:* ${treatment}\n` +
    `• 📍 *Ubicación:* ${clinicName}\n\n` +
    `Tu agenda ha sido actualizada en nuestro sistema. Puedes consultar o gestionar tu turno en tu portal oficial 👇`;

  const footerText = "Portal del Paciente 24/7";

  const ctaPayload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: cleanPhone,
    type: "interactive",
    interactive: {
      type: "cta_url",
      header: {
        type: "text",
        text: `🦷 ${clinicName}`,
      },
      body: {
        text: bodyText,
      },
      footer: {
        text: footerText,
      },
      action: {
        name: "cta_url",
        parameters: {
          display_text: ctaTitle,
          url: portalUrl,
        },
      },
    },
  };

  try {
    const res = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(ctaPayload),
    });

    const data = await res.json();
    if (res.ok && !data.error) {
      try {
        const { recordChatMessage } = await import("./chat-store");
        await recordChatMessage({
          phone: cleanPhone,
          sender: "bot",
          text: `🔄 [Cita Modificada] ${date} ${time} - ${treatment} (${doctor}) [${ctaTitle}] ${portalUrl}`,
          metadata: { targetPhoneId, messageId: data?.messages?.[0]?.id, type: "appointment_modification_cta" },
        });
      } catch (logErr) {
        // Ignorar
      }
      return data;
    }
    console.warn("[WhatsApp API] Error de Meta enviando CTA modification:", data);
    return { error: data?.error || "Error enviando mensaje interactivo de modificación" };
  } catch (err: any) {
    console.warn("[WhatsApp API] Excepción enviando CTA modification:", err);
    return { error: err.message || err };
  }
}

/**
 * Envía la anulación oficial de cita en UN ÚNICO MENSAJE enriquecido e interactivo
 */
export async function sendAppointmentCancellationCtaMessage({
  to,
  clinic,
  patientName = "",
  date,
  time,
  phoneNumberId,
  customCtaTitle,
}: {
  to: string;
  clinic: any;
  patientName?: string;
  date: string;
  time: string;
  phoneNumberId?: string;
  customCtaTitle?: string;
}) {
  const { token, phoneNumberId: defaultPhoneId } = getMetaConfig();
  const targetPhoneId = phoneNumberId || defaultPhoneId;
  const cleanPhone = to.replace(/\D/g, "");
  const targetClinicId = resolveTargetClinicId(clinic, targetPhoneId);
  const clinicName = clinic?.nombre_clinica || (targetClinicId === 1 ? "Clínica ClinicNova" : "Clinica Prueba");

  const cleanName = patientName && patientName !== "Paciente" && patientName.trim() ? patientName.trim() : "";
  const nameParam = cleanName ? `&name=${encodeURIComponent(cleanName)}` : "";
  const portalUrl = `https://clinic-nova.com/citas/portal?clinic=${targetClinicId}&phone=${cleanPhone}${nameParam}`;

  const ctaTitle = customCtaTitle || "Acceder a mi portal";

  const safeGreeting = cleanName
    ? `¡Hola, *${cleanName}*! 👋`
    : `¡Hola! 👋`;

  const bodyText =
    `${safeGreeting}\n\n` +
    `❌ *Tu cita ha sido cancelada correctamente:*\n\n` +
    `• 📅 *Fecha cancelada:* ${date}\n` +
    `• ⏰ *Hora:* ${time}\n` +
    `• 📍 *Clínica:* ${clinicName}\n\n` +
    `Si deseas reservar un nuevo turno o consultar huecos disponibles con nuestros doctores, abre nuestro portal oficial 👇`;

  const footerText = "Portal del Paciente 24/7";

  const ctaPayload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: cleanPhone,
    type: "interactive",
    interactive: {
      type: "cta_url",
      header: {
        type: "text",
        text: `🦷 ${clinicName}`,
      },
      body: {
        text: bodyText,
      },
      footer: {
        text: footerText,
      },
      action: {
        name: "cta_url",
        parameters: {
          display_text: ctaTitle,
          url: portalUrl,
        },
      },
    },
  };

  try {
    const res = await fetch(`${GRAPH_API_URL}/${targetPhoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(ctaPayload),
    });

    const data = await res.json();
    if (res.ok && !data.error) {
      try {
        const { recordChatMessage } = await import("./chat-store");
        await recordChatMessage({
          phone: cleanPhone,
          sender: "bot",
          text: `❌ [Cita Cancelada] ${date} ${time} [${ctaTitle}] ${portalUrl}`,
          metadata: { targetPhoneId, messageId: data?.messages?.[0]?.id, type: "appointment_cancellation_cta" },
        });
      } catch (logErr) {
        // Ignorar
      }
      return data;
    }
    console.warn("[WhatsApp API] Error de Meta enviando CTA cancellation:", data);
    return { error: data?.error || "Error enviando mensaje interactivo de cancelación" };
  } catch (err: any) {
    console.warn("[WhatsApp API] Excepción enviando CTA cancellation:", err);
    return { error: err.message || err };
  }
}

