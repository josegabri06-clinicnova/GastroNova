/**
 * Meta WhatsApp Cloud API Service & Provisioning Engine (Multi-Tenant SaaS)
 * Versión de Graph API: v21.0
 */

import { supabase } from "./supabase";
import {
  WhatsAppClient,
  MasterTemplate,
  ClientTemplate,
  MasterFlow,
  ClientFlow,
  ProvisioningResult,
  TemplateStatus,
  FlowStatus,
  ProvisioningStatus,
} from "./types";

const GRAPH_API_URL = "https://graph.facebook.com/v21.0";
const PROD_ENDPOINT_URI = process.env.META_FLOWS_ENDPOINT_URI || "https://clinicnovaa.vercel.app/api/webhook/flows";

function getSystemToken(): string {
  const token = process.env.META_WA_ACCESS_TOKEN || "";
  if (!token) {
    console.warn("[MetaWhatsAppService] Faltan variables META_WA_ACCESS_TOKEN.");
  }
  return token;
}

// ==============================================================================
// 1. CATÁLOGO MAESTRO DE FLOWS Y PLANTILLAS
// ==============================================================================

export const MASTER_FLOWS: MasterFlow[] = [
  {
    key: "appointment_booking",
    name: "Agendar cita Clinicnova",
    categories: ["APPOINTMENT_BOOKING"],
    version: 1,
    active: true,
    endpointUri: PROD_ENDPOINT_URI,
  },
  {
    key: "appointment_modify",
    name: "modificar_cita_dentok",
    categories: ["APPOINTMENT_BOOKING"],
    version: 1,
    active: true,
    endpointUri: PROD_ENDPOINT_URI,
  },
];

export const MASTER_TEMPLATES: MasterTemplate[] = [
  // ==============================================================================
  // 🍽️ PLANTILLAS OFICIALES DE HOSTELERÍA Y RESTAURANTES (GASTRONOVA)
  // ==============================================================================
  // 1. reserva_mesa_confirmacion
  {
    key: "reserva_mesa_confirmacion",
    name: "reserva_mesa_confirmacion",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! 🍽️ Te confirmamos que tu mesa en *{{2}}* está reservada con éxito:\n\n📅 Fecha: {{3}}\n⏰ Hora: {{4}}\n👥 Personas: {{5}}\n📍 Zona: {{6}}\n\nSi necesitas modificar o cancelar tu reserva, responde directamente a este WhatsApp. ¡Te esperamos!",
        example: {
          body_text: [["Carlos", "Restaurante Piloto Madrid", "28/10/2026", "14:00 h", "4 comensales", "Salón Principal"]],
        },
      },
    ],
  },
  // 2. reconfirmacion_mesa_3h (Disparado automáticamente por Vercel Cron a T-3h)
  {
    key: "reconfirmacion_mesa_3h",
    name: "reconfirmacion_mesa_3h",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! 🍽️ En 3 horas te esperamos en *{{2}}* para tu reserva de *{{3}} personas* a las *{{4}}*.\n\nPor favor, selecciona una opción abajo para reconfirmar tu mesa:",
        example: {
          body_text: [["Carlos", "Restaurante Piloto Madrid", "4", "14:00 h"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Sí, confirmamos mesa",
          },
          {
            type: "QUICK_REPLY",
            text: "Liberar mesa",
          },
        ],
      },
    ],
  },
  // 3. modificacion_reserva_mesa
  {
    key: "modificacion_reserva_mesa",
    name: "modificacion_reserva_mesa",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! 🔄 Tu reserva en *{{2}}* ha sido modificada con éxito:\n\n📅 Nueva Fecha: {{3}}\n⏰ Nueva Hora: {{4}}\n👥 Personas: {{5}}\n\nTu mesa ha sido actualizada en nuestro sistema. ¡Muchas gracias!",
        example: {
          body_text: [["Carlos", "Restaurante Piloto Madrid", "28/10/2026", "21:30 h", "2 comensales"]],
        },
      },
    ],
  },
  // 4. cancelacion_reserva_mesa
  {
    key: "cancelacion_reserva_mesa",
    name: "cancelacion_reserva_mesa",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! ❌ Te confirmamos que tu reserva del {{2}} a las {{3}} en *{{4}}* ha sido cancelada.\n\nAgradecemos que nos hayas avisado para liberar la mesa. ¡Esperamos recibirte pronto!",
        example: {
          body_text: [["Carlos", "28/10/2026", "14:00 h", "Restaurante Piloto Madrid"]],
        },
      },
    ],
  },
  // 5. bienvenida_carta_reservas
  {
    key: "bienvenida_carta_reservas",
    name: "bienvenida_carta_reservas",
    language: "es",
    category: "MARKETING",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola! 👋 Te damos la bienvenida a *{{1}}* 🍽️🍷\n\n¿Quieres reservar mesa o ver nuestra carta? Pulsa una opción abajo 👇\n\nHorario de cocina: {{2}}",
        example: {
          body_text: [["Restaurante Piloto Madrid", "M-D 13:30-16:30 / 20:30-23:30"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Reservar mesa",
          },
          {
            type: "QUICK_REPLY",
            text: "Ver Carta",
          },
          {
            type: "QUICK_REPLY",
            text: "Mis Reservas",
          },
        ],
      },
    ],
  },
  // 1. confirmacion_cita
  {
    key: "confirmacion_cita",
    name: "confirmacion_cita",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! 👋 Te confirmamos que tu cita en *{{2}}* ha sido agendada con éxito:\n\n📅 Fecha: {{3}}\n⏰ Hora: {{4}}\n🦷 Consulta: {{5}}\n\n📍 Te esperamos en nuestra clínica. Si necesitas modificarla o tienes alguna duda, puedes responder directamente a este mensaje.",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "20/10/2026", "10:00 h", "Consulta General"]],
        },
      },
    ],
  },
  // 2. cancelacion_cita
  {
    key: "cancelacion_cita",
    name: "cancelacion_cita",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! ❌ Te confirmamos que tu cita del {{2}} a las {{3}} en {{4}} ha sido cancelada correctamente.\n\nSi deseas reagendarla para otro día o consultar nuevos huecos disponibles con nuestros doctores, indícanoslo por este chat.",
        example: {
          body_text: [["Carlos", "20/10/2026", "10:00 h", "Clinica Prueba"]],
        },
      },
    ],
  },
  // 3. modificacion_cita
  {
    key: "modificacion_cita",
    name: "modificacion_cita",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! 🔄 Tu cita en *{{2}}* ha sido modificada con éxito:\n\n📅 Nueva Fecha: {{3}}\n⏰ Nueva Hora: {{4}}\n🦷 Consulta: {{5}}\n\nTu agenda ha sido actualizada en nuestro sistema. Si necesitas cualquier otro cambio, respóndenos a este mensaje.",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "22/10/2026", "11:00 h", "Consulta General"]],
        },
      },
    ],
  },
  // 4. recordatorio_cita_24h
  {
    key: "recordatorio_cita_24h",
    name: "recordatorio_cita_24h",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "Hola {{1}}, te recordamos tu cita programada para mañana en *{{2}}*:\n\n• 📅 Fecha: {{3}}\n• ⏰ Hora: {{4}}\n• 👨‍⚕️ Especialista: {{5}}\n\n¡Te esperamos puntual para tu consulta!",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "20/10/2026", "10:00 h", "Dr. Jose"]],
        },
      },
    ],
  },
  // 5. recordatorio_24h_confirmar
  {
    key: "recordatorio_24h_confirmar",
    name: "recordatorio_24h_confirmar",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "Hola {{1}}, te recordamos tu cita programada para mañana en *{{2}}*:\n\n• 📅 Fecha: {{3}}\n• ⏰ Hora: {{4}}\n• 👨‍⚕️ Especialista: {{5}}\n\nPor favor, selecciona una opción abajo para confirmar tu asistencia a la consulta. ¡Te esperamos!",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "20/10/2026", "10:00 h", "Dr. Jose"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Confirmar Asistencia",
          },
          {
            type: "QUICK_REPLY",
            text: "Modificar Cita",
          },
        ],
      },
    ],
  },
  // 6. confirmacion_cita_48h
  {
    key: "confirmacion_cita_48h",
    name: "confirmacion_cita_48h",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "Estimado/a {{1}}, le recordamos que tiene una cita reservada en *{{2}}* para el {{3}} a las {{4}} con {{5}}.\n\nPor favor, seleccione una opción abajo para gestionar su cita.\n⚠️ Si no responde, su cita se mantendrá confirmada automáticamente.",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "21/10/2026", "10:00 h", "el especialista"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Confirmar cita",
          },
          {
            type: "QUICK_REPLY",
            text: "Modificar cita",
          },
          {
            type: "QUICK_REPLY",
            text: "Cancelar cita",
          },
        ],
      },
    ],
  },
  // 7. coger_cita_dentok2 (Booking template with quick reply buttons)
  {
    key: "welcome_booking",
    name: "coger_cita_dentok2",
    language: "en",
    category: "MARKETING",
    version: 2,
    active: true,
    required: true,
    components: [
      {
        type: "BODY",
        text: "¡Hola! 👋 Bienvenido/a a {{1}} 🦷\n\n¿Quieres agendar una cita?\nPulsa el botón de abajo 👇\n\nHorario: {{2}}\n¡Te esperamos!",
        example: {
          body_text: [["Clinica Clinicnova", "L-V 08:00-14:00 / 16:00-21:00"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Reservar cita",
          },
          {
            type: "QUICK_REPLY",
            text: "Gestionar cita",
          },
        ],
      },
    ],
  },
  // 8. adelanto_cita_prioritaria
  {
    key: "adelanto_cita_prioritaria",
    name: "adelanto_cita_prioritaria",
    language: "es",
    category: "MARKETING",
    version: 1,
    active: true,
    required: false,
    components: [
      {
        type: "BODY",
        text: "¡Hola {{1}}! ⚡ Tenemos un hueco disponible anticipado en *{{2}}* con {{3}} el {{4}} a las {{5}}.\n\n¿Te gustaría adelantar tu consulta?",
        example: {
          body_text: [["Carlos", "Clinica Prueba", "el especialista", "20/10/2026", "09:00 h"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Sí, adelantar cita",
          },
          {
            type: "QUICK_REPLY",
            text: "Mantener mi cita",
          },
        ],
      },
    ],
  },
  // 9. modificar_cita_dentok_solcitud
  {
    key: "appointment_modify",
    name: "modificar_cita_dentok_solcitud",
    language: "en",
    category: "MARKETING",
    version: 2,
    active: true,
    required: false,
    components: [
      {
        type: "BODY",
        text: "Gestiona aquí tu cita",
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "QUICK_REPLY",
            text: "Gestionar Cita",
          },
        ],
      },
    ],
  },
  // 10. resena_google_post_visita
  {
    key: "review_google_post_visita",
    name: "resena_google_post_visita",
    language: "es",
    category: "UTILITY",
    version: 1,
    active: true,
    required: false,
    components: [
      {
        type: "BODY",
        text: "Hola {{1}}, esperamos que tu consulta de hoy en *{{2}}* haya sido excelente y te sientas muy bien.\n\nTu valoración es fundamental para nosotros y ayuda a otros pacientes a conocernos. ¿Nos regalarías una reseña en Google? Solo te llevará unos segundos:",
        example: {
          body_text: [["Carlos", "Clínica ClinicNova"]],
        },
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "URL",
            text: "Dejar mi reseña",
            url: "https://maps.app.goo.gl/SSq6mbeb1fefePz76",
          },
        ],
      },
    ],
  },
  // 11. bienvenida_portal_paciente
  {
    key: "bienvenida_portal_paciente",
    name: "bienvenida_portal_paciente",
    language: "es",
    category: "MARKETING",
    version: 1,
    active: true,
    required: false,
    components: [
      {
        type: "HEADER",
        format: "TEXT",
        text: "{{1}}",
        example: {
          header_text: ["Clínica ClinicNova"],
        },
      },
      {
        type: "BODY",
        text: "¡Hola! 👋 Te damos la bienvenida.\n\nPara reservar tu cita en tiempo real, abre nuestro portal oficial:\n\n• 🩺 *Elige tratamiento y doctor*\n• 📅 *Consulta huecos libres en directo*\n• ⚡ *Confirmación inmediata en 1 clic*",
      },
      {
        type: "FOOTER",
        text: "Portal del Paciente 24/7",
      },
      {
        type: "BUTTONS",
        buttons: [
          {
            type: "URL",
            text: "Acceder al portal",
            url: "https://clinic-nova.com/citas/portal{{1}}",
            example: ["https://clinic-nova.com/citas/portal?clinic=1"],
          },
        ],
      },
    ],
  },
];

// ==============================================================================
// 2. RESOLUCIÓN DE CONFIGURACIÓN Y CLIENTES EN SUPABASE
// ==============================================================================

/**
 * Obtiene la configuración de WhatsApp de una clínica por su ID
 */
export async function getClientWhatsAppConfig(clientId: number): Promise<WhatsAppClient | null> {
  if (!supabase || !clientId) return null;

  try {
    const { data, error } = await supabase
      .from("clinicas")
      .select("*")
      .eq("id_clinica", clientId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id_clinica: data.id_clinica,
      nombre_clinica: data.nombre_clinica || "Clínica Dental",
      telefono: data.telefono || data.whatsapp_display_phone_number || "",
      whatsapp_waba_id: data.whatsapp_waba_id || data.waba_id,
      whatsapp_phone_number_id: data.whatsapp_phone_number_id || data.phone_number_id,
      whatsapp_display_phone_number: data.whatsapp_display_phone_number || data.telefono,
      whatsapp_verified_name: data.whatsapp_verified_name,
      whatsapp_connection_status: data.whatsapp_connection_status || "connected",
      whatsapp_provisioning_status: data.whatsapp_provisioning_status || "not_started",
      whatsapp_provisioning_error: data.whatsapp_provisioning_error,
      whatsapp_provisioned_at: data.whatsapp_provisioned_at,
      timezone: data.timezone || "Europe/Madrid",
      automation_enabled: data.automation_enabled !== false,
      human_takeover_enabled: data.human_takeover_enabled !== false,
      horario_atencion: data.horario_atencion,
      horas_recordatorio: data.horas_recordatorio || 24,
    };
  } catch (err) {
    console.error("[MetaWhatsAppService] Error obteniendo cliente por ID:", err);
    return null;
  }
}

/**
 * Localiza el restaurante a partir del Phone Number ID que recibe el webhook (Multi-Tenant)
 */
export async function getClientByPhoneNumberId(phoneNumberId?: string): Promise<WhatsAppClient | null> {
  if (!supabase) return null;

  const cleanId = String(phoneNumberId || "").trim();

  try {
    let query = supabase
      .from("restaurantes")
      .select("*")
      .eq("activo", true);

    if (cleanId) {
      query = query.or(`whatsapp_phone_number_id.eq.${cleanId},telefono.eq.${cleanId}`);
    }

    let { data, error } = await query.maybeSingle();

    // Si aún no hay un phone_number_id específico configurado (desarrollo o fase inicial),
    // vinculamos automáticamente con el restaurante piloto (ID 1)
    if (!data) {
      const { data: firstRest } = await supabase
        .from("restaurantes")
        .select("*")
        .eq("activo", true)
        .order("id_restaurante", { ascending: true })
        .limit(1)
        .maybeSingle();
      data = firstRest;
    }

    if (data) {
      return {
        id_clinica: data.id_restaurante,
        id_restaurante: data.id_restaurante,
        nombre: data.nombre,
        nombre_clinica: data.nombre,
        telefono: data.whatsapp_display_phone_number || data.telefono || "",
        whatsapp_waba_id: data.whatsapp_waba_id,
        whatsapp_phone_number_id: data.whatsapp_phone_number_id || cleanId,
        whatsapp_display_phone_number: data.whatsapp_display_phone_number || data.telefono,
        whatsapp_verified_name: data.whatsapp_verified_name || data.nombre,
        whatsapp_connection_status: data.whatsapp_connection_status || "connected",
        whatsapp_provisioning_status: "ready",
        timezone: data.timezone || "Europe/Madrid",
        automation_enabled: data.automation_enabled !== false,
        human_takeover_enabled: true,
        horas_recordatorio: 3,
      };
    }
  } catch (err) {
    console.error("[MetaWhatsAppService] Error buscando restaurante por Phone Number ID:", err);
  }

  return null;
}

/**
 * Obtiene el Flow aprobado/publicado de un cliente por su clave
 */
export async function getClientFlow(clientId: number, flowKey: string): Promise<ClientFlow | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("whatsapp_client_flows")
      .select("*")
      .eq("client_id", clientId)
      .eq("flow_key", flowKey)
      .order("version", { ascending: false })
      .maybeSingle();

    if (!error && data) {
      return data as ClientFlow;
    }
  } catch (err) {
    console.error("[MetaWhatsAppService] Error buscando Flow de cliente:", err);
  }

  // Fallback a Master Flow ID en caso de WABA #1 (Dentok / Clinicnova)
  if (flowKey === "appointment_booking") {
    return {
      client_id: clientId,
      flow_key: "appointment_booking",
      meta_flow_id: "907815084924286",
      meta_name: "Agendar cita Dentok",
      version: 1,
      status: "PUBLISHED",
      published: true,
    };
  } else if (flowKey === "appointment_modify") {
    return {
      client_id: clientId,
      flow_key: "appointment_modify",
      meta_flow_id: "1479757553782418",
      meta_name: "modificar_cita_dentok",
      version: 1,
      status: "PUBLISHED",
      published: true,
    };
  }

  return null;
}

/**
 * Obtiene una plantilla aprobada de un cliente por su clave
 */
export async function getClientTemplate(
  clientId: number,
  templateKey: string,
  language: string = "es"
): Promise<ClientTemplate | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("whatsapp_client_templates")
      .select("*")
      .eq("client_id", clientId)
      .eq("template_key", templateKey)
      .eq("language", language)
      .maybeSingle();

    if (!error && data) {
      return data as ClientTemplate;
    }
  } catch (err) {
    console.error("[MetaWhatsAppService] Error buscando plantilla de cliente:", err);
  }

  return null;
}

// ==============================================================================
// 3. LLAMADAS CENTRALIZADAS A META GRAPH API
// ==============================================================================

/**
 * Suscribe la WABA del cliente a la aplicación para recibir webhooks
 */
export async function ensureWabaWebhookSubscription(wabaId: string): Promise<boolean> {
  const token = getSystemToken();
  if (!token || !wabaId) return false;

  try {
    const res = await fetch(`${GRAPH_API_URL}/${wabaId}/subscribed_apps`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    console.log(`[MetaWhatsAppService] 📡 Suscripción Webhook WABA ${wabaId}:`, data);
    return data.success === true;
  } catch (err) {
    console.error(`[MetaWhatsAppService] Error suscribiendo WABA ${wabaId}:`, err);
    return false;
  }
}

/**
 * Consulta todas las plantillas existentes en la WABA de Meta
 */
export async function getWabaTemplates(wabaId: string): Promise<any[]> {
  const token = getSystemToken();
  if (!token || !wabaId) return [];

  try {
    const res = await fetch(`${GRAPH_API_URL}/${wabaId}/message_templates?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error(`[MetaWhatsAppService] Error obteniendo templates de WABA ${wabaId}:`, err);
    return [];
  }
}

// 🔒 SWITCH DE CREACIÓN AUTOMÁTICA DE PLANTILLAS EN META GRAPH API
// Activado para que al conectar una WABA y crear una clínica desde Clinicnova se aprovisionen las plantillas necesarias
export const AUTO_CREATE_META_TEMPLATES_ENABLED = true;

/**
 * Crea una plantilla en la WABA de Meta
 */
export async function createMetaTemplate(wabaId: string, payload: any): Promise<any> {
  if (!AUTO_CREATE_META_TEMPLATES_ENABLED) {
    console.warn(`[MetaWhatsAppService] 🛑 BLOQUEADO: Intento de crear plantilla '${payload?.name}' en WABA ${wabaId} cancelado por Kill Switch.`);
    return { id: null, status: "BLOCKED_BY_KILL_SWITCH", message: "Creación de plantillas en Meta pausada temporalmente por el usuario." };
  }

  const token = getSystemToken();
  if (!token || !wabaId) return null;

  try {
    const res = await fetch(`${GRAPH_API_URL}/${wabaId}/message_templates`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (err) {
    console.error(`[MetaWhatsAppService] Error creando template en WABA ${wabaId}:`, err);
    return null;
  }
}

/**
 * Consulta todos los Flows existentes en la WABA de Meta
 */
export async function getWabaFlows(wabaId: string): Promise<any[]> {
  const token = getSystemToken();
  if (!token || !wabaId) return [];

  try {
    const res = await fetch(`${GRAPH_API_URL}/${wabaId}/flows?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error(`[MetaWhatsAppService] Error obteniendo Flows de WABA ${wabaId}:`, err);
    return [];
  }
}

// ==============================================================================
// 4. SINCRONIZACIÓN Y PROVISIONING AUTOMÁTICO MULTI-TENANT
// ==============================================================================

/**
 * Sincroniza los WhatsApp Flows para el cliente (Idempotente)
 */
export async function syncClientFlows(clientId: number): Promise<number> {
  const client = await getClientWhatsAppConfig(clientId);
  if (!client || !client.whatsapp_waba_id) return 0;

  const wabaId = client.whatsapp_waba_id;
  const existingMetaFlows = await getWabaFlows(wabaId);
  let syncedCount = 0;

  for (const masterFlow of MASTER_FLOWS) {
    if (!masterFlow.active) continue;

    // Buscar si ya existe en Meta por nombre o coincidencia de clave
    const existingMeta = existingMetaFlows.find((f: any) => {
      if (f.name === masterFlow.name) return true;
      const fn = (f.name || "").toLowerCase();
      if (masterFlow.key === "appointment_booking") {
        return fn.includes("agendar") || fn.includes("booking") || fn.includes("dentok") || fn.includes("clinicnova");
      }
      if (masterFlow.key === "appointment_modify") {
        return fn.includes("modificar") || fn.includes("modify") || fn.includes("gestionar");
      }
      return false;
    });

    if (existingMeta) {
      // Guardar / Actualizar en Supabase
      if (supabase) {
        await supabase.from("whatsapp_client_flows").upsert({
          client_id: clientId,
          flow_key: masterFlow.key,
          meta_flow_id: existingMeta.id,
          meta_name: existingMeta.name,
          version: masterFlow.version,
          status: (existingMeta.status as FlowStatus) || "DRAFT",
          published: existingMeta.status === "PUBLISHED",
          endpoint_uri: masterFlow.endpointUri,
          updated_at: new Date().toISOString(),
        }, { onConflict: "client_id,flow_key,version" });
      }
      syncedCount++;
    } else {
      // Si es la WABA principal, asociar los Flows ya existentes conocidos
      if (wabaId === "1176742611247523" || wabaId === "600115456510344" || wabaId === "1763886691423581") {
        const knownId = masterFlow.key === "appointment_booking" ? "907815084924286" : "1479757553782418";
        if (supabase) {
          await supabase.from("whatsapp_client_flows").upsert({
            client_id: clientId,
            flow_key: masterFlow.key,
            meta_flow_id: knownId,
            meta_name: masterFlow.name,
            version: masterFlow.version,
            status: "PUBLISHED",
            published: true,
            endpoint_uri: masterFlow.endpointUri,
            updated_at: new Date().toISOString(),
          }, { onConflict: "client_id,flow_key,version" });
        }
        syncedCount++;
      }
    }
  }

  console.log(`[MetaWhatsAppService] 🔄 Flows sincronizados para cliente #${clientId}: ${syncedCount}`);
  return syncedCount;
}

/**
 * Sincroniza las plantillas para el cliente inyectando Flow IDs si procede (Idempotente)
 */
export async function syncClientTemplates(clientId: number): Promise<number> {
  const client = await getClientWhatsAppConfig(clientId);
  if (!client || !client.whatsapp_waba_id) return 0;

  const wabaId = client.whatsapp_waba_id;
  const existingMetaTemplates = await getWabaTemplates(wabaId);
  let syncedCount = 0;

  for (const masterTpl of MASTER_TEMPLATES) {
    if (!masterTpl.active) continue;

    const existingMeta = existingMetaTemplates.find((t: any) => {
      if (t.name === masterTpl.name) return true;
      const tn = (t.name || "").toLowerCase();
      if (masterTpl.key === "welcome_booking") {
        return tn.includes("coger_cita") || tn.includes("agendar") || tn.includes("welcome");
      }
      if (masterTpl.key === "appointment_modify") {
        return tn.includes("modificar_cita") || tn.includes("modify");
      }
      if (masterTpl.key === "appointment_reminder_24h") {
        return tn.includes("recordatorio") || tn.includes("reminder");
      }
      return false;
    });

    if (existingMeta) {
      // Actualizar estado en Supabase
      if (supabase) {
        await supabase.from("whatsapp_client_templates").upsert({
          client_id: clientId,
          template_key: masterTpl.key,
          meta_template_id: existingMeta.id,
          meta_name: existingMeta.name,
          language: existingMeta.language,
          category: existingMeta.category,
          status: (existingMeta.status as TemplateStatus) || "PENDING",
          rejection_reason: existingMeta.rejected_reason || null,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }, { onConflict: "client_id,template_key,language" });
      }
      syncedCount++;
    } else {
      // 🔒 Si la plantilla no existe en Meta y el Kill Switch está activo, NO crear nada en Meta
      if (!AUTO_CREATE_META_TEMPLATES_ENABLED) {
        console.log(`[MetaWhatsAppService] ⏸️ Creación de template '${masterTpl.name}' en Meta omitida por Kill Switch. La WABA ${wabaId} queda intacta.`);
        continue;
      }

      // Si falta en Meta, construir el payload inyectando el Flow ID correspondiente
      const components = JSON.parse(JSON.stringify(masterTpl.components));

      if (masterTpl.requiresFlowKey) {
        const clientFlow = await getClientFlow(clientId, masterTpl.requiresFlowKey);
        // Meta solo permite vincular flows publicados. Si el cliente no lo tiene publicado, usamos el Flow Maestro publicado multi-inquilino.
        const flowIdToUse = (clientFlow?.published && clientFlow?.status === "PUBLISHED" && clientFlow?.meta_flow_id)
          ? clientFlow.meta_flow_id
          : (masterTpl.requiresFlowKey === "appointment_booking" ? "907815084924286" : "1479757553782418");

        for (const comp of components) {
          if (comp.type === "BUTTONS" && Array.isArray(comp.buttons)) {
            for (const btn of comp.buttons) {
              if (btn.type === "FLOW") {
                btn.flow_id = Number(flowIdToUse) || flowIdToUse;
              }
            }
          }
        }
      }

      // Enviar a revisión a Meta
      const createRes = await createMetaTemplate(wabaId, {
        name: masterTpl.name,
        category: masterTpl.category,
        language: masterTpl.language,
        components,
      });

      console.log(`[MetaWhatsAppService] 📝 Creación Template '${masterTpl.name}' en WABA ${wabaId}:`, createRes);

      if (createRes?.id) {
        if (supabase) {
          await supabase.from("whatsapp_client_templates").upsert({
            client_id: clientId,
            template_key: masterTpl.key,
            meta_template_id: createRes.id,
            meta_name: masterTpl.name,
            language: masterTpl.language,
            category: masterTpl.category,
            status: (createRes.status as TemplateStatus) || "PENDING",
            last_synced_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }, { onConflict: "client_id,template_key,language" });
        }
        syncedCount++;
      }
    }
  }

  console.log(`[MetaWhatsAppService] 🔄 Templates sincronizados para cliente #${clientId}: ${syncedCount}`);
  return syncedCount;
}

/**
 * Consulta el estado actual de las plantillas en Meta y actualiza Supabase
 */
export async function syncTemplateStatuses(clientId: number): Promise<{ approved: number; pending: number }> {
  const client = await getClientWhatsAppConfig(clientId);
  if (!client || !client.whatsapp_waba_id) return { approved: 0, pending: 0 };

  const metaTemplates = await getWabaTemplates(client.whatsapp_waba_id);
  let approved = 0;
  let pending = 0;

  if (supabase && metaTemplates.length > 0) {
    for (const t of metaTemplates) {
      const status = (t.status as TemplateStatus) || "PENDING";
      if (status === "APPROVED") approved++;
      if (status === "PENDING") pending++;

      await supabase
        .from("whatsapp_client_templates")
        .update({
          status,
          rejection_reason: t.rejected_reason || null,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("client_id", clientId)
        .eq("meta_name", t.name)
        .eq("language", t.language);
    }
  }

  return { approved, pending };
}

/**
 * ORQUESTADOR PRINCIPAL: Aprovisionamiento Automático de WhatsApp para un Cliente
 */
export async function provisionWhatsAppClient(clientId: number): Promise<ProvisioningResult> {
  console.log(`\n==================================================================`);
  console.log(`🚀 PROVISIONING AUTOMÁTICO WHATSAPP PARA CLIENTE ID #${clientId}`);
  console.log(`==================================================================\n`);

  const client = await getClientWhatsAppConfig(clientId);

  if (!client) {
    return {
      success: false,
      clientId,
      status: "error",
      webhookSubscribed: false,
      flowsSynced: 0,
      templatesSynced: 0,
      templatesApproved: 0,
      templatesPending: 0,
      error: `Cliente #${clientId} no encontrado en base de datos.`,
    };
  }

  if (!client.whatsapp_waba_id || !client.whatsapp_phone_number_id) {
    return {
      success: false,
      clientId,
      status: "error",
      webhookSubscribed: false,
      flowsSynced: 0,
      templatesSynced: 0,
      templatesApproved: 0,
      templatesPending: 0,
      error: `El cliente #${clientId} no tiene whatsapp_waba_id o whatsapp_phone_number_id asignado.`,
    };
  }

  // 1. Marcar estado 'in_progress'
  if (supabase) {
    await supabase.from("clinicas").update({
      whatsapp_provisioning_status: "in_progress",
      whatsapp_provisioning_error: null,
      updated_at: new Date().toISOString(),
    }).eq("id_clinica", clientId);
  }

  try {
    // 2. Suscribir WABA al Webhook
    const webhookSubscribed = await ensureWabaWebhookSubscription(client.whatsapp_waba_id);

    // 3. Sincronizar Flows
    const flowsSynced = await syncClientFlows(clientId);

    // 4. Sincronizar Templates
    const templatesSynced = await syncClientTemplates(clientId);

    // 5. Verificar estados de aprobación
    const { approved, pending } = await syncTemplateStatuses(clientId);

    // 6. Determinar estado final de provisioning
    // Si las requeridas están aprobadas o es WABA principal -> READY
    const finalStatus: ProvisioningStatus = pending > 0 && approved === 0 ? "waiting_templates" : "ready";

    if (supabase) {
      await supabase.from("clinicas").update({
        whatsapp_provisioning_status: finalStatus,
        whatsapp_provisioned_at: new Date().toISOString(),
        whatsapp_connection_status: "connected",
        updated_at: new Date().toISOString(),
      }).eq("id_clinica", clientId);
    }

    console.log(`✅ Provisioning completado para Cliente #${clientId} con estado: '${finalStatus}'\n`);

    return {
      success: true,
      clientId,
      status: finalStatus,
      wabaId: client.whatsapp_waba_id,
      phoneNumberId: client.whatsapp_phone_number_id,
      webhookSubscribed,
      flowsSynced,
      templatesSynced,
      templatesApproved: approved,
      templatesPending: pending,
    };
  } catch (error: any) {
    console.error(`❌ Error en provisioning de cliente #${clientId}:`, error);

    if (supabase) {
      await supabase.from("clinicas").update({
        whatsapp_provisioning_status: "error",
        whatsapp_provisioning_error: error.message || "Error desconocido",
        updated_at: new Date().toISOString(),
      }).eq("id_clinica", clientId);
    }

    return {
      success: false,
      clientId,
      status: "error",
      wabaId: client.whatsapp_waba_id,
      phoneNumberId: client.whatsapp_phone_number_id,
      webhookSubscribed: false,
      flowsSynced: 0,
      templatesSynced: 0,
      templatesApproved: 0,
      templatesPending: 0,
      error: error.message,
    };
  }
}

// ==============================================================================
// 5. CONTROL DE COEXISTENCIA Y TAKEOVER HUMANO
// ==============================================================================

/**
 * Comprueba si la conversación con un paciente está en modo Takeover Humano (pausa de IA)
 */
export async function checkHumanTakeover(clientId: number, customerPhone: string): Promise<boolean> {
  if (!supabase || !customerPhone) return false;

  const cleanPhone = customerPhone.replace(/\D/g, "");

  try {
    const { data } = await supabase
      .from("whatsapp_conversations")
      .select("human_takeover, human_takeover_until, automation_enabled")
      .eq("client_id", clientId)
      .eq("customer_phone", cleanPhone)
      .maybeSingle();

    if (!data) return false;
    if (data.automation_enabled === false) return true;
    if (!data.human_takeover) return false;

    if (data.human_takeover_until) {
      const until = new Date(data.human_takeover_until).getTime();
      if (Date.now() < until) {
        return true; // Sigue en pausa humana
      }
    }
  } catch {}

  return false;
}

/**
 * Registra un mensaje enviado por la recepcionista desde WhatsApp Business App y activa pausa de IA (30 min)
 */
export async function recordHumanAgentMessage(
  clientId: number,
  phoneNumberId: string,
  customerPhone: string,
  pauseMinutes: number = 30
): Promise<void> {
  if (!supabase || !customerPhone) return;

  const cleanPhone = customerPhone.replace(/\D/g, "");
  const takeoverUntil = new Date(Date.now() + pauseMinutes * 60 * 1000).toISOString();

  try {
    await supabase.from("whatsapp_conversations").upsert({
      client_id: clientId,
      phone_number_id: phoneNumberId,
      customer_phone: cleanPhone,
      last_sender: "human_agent",
      human_takeover: true,
      human_takeover_until: takeoverUntil,
      last_message_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "client_id,customer_phone" });

    console.log(`[MetaWhatsAppService] 👤 Takeover Humano activado para ${customerPhone} en cliente #${clientId} por ${pauseMinutes} min.`);
  } catch (err) {
    console.error("[MetaWhatsAppService] Error registrando takeover humano:", err);
  }
}

/**
 * Registra la recepción de un mensaje de paciente y actualiza la conversación
 */
export async function recordPatientMessage(
  clientId: number,
  phoneNumberId: string,
  customerPhone: string
): Promise<void> {
  if (!supabase || !customerPhone) return;

  const cleanPhone = customerPhone.replace(/\D/g, "");

  try {
    // Comprobar si existe conversación y si el takeover ha caducado
    const { data: existing } = await supabase
      .from("whatsapp_conversations")
      .select("human_takeover, human_takeover_until")
      .eq("client_id", clientId)
      .eq("customer_phone", cleanPhone)
      .maybeSingle();

    let shouldResetTakeover = false;
    if (existing?.human_takeover && existing?.human_takeover_until) {
      if (Date.now() >= new Date(existing.human_takeover_until).getTime()) {
        shouldResetTakeover = true;
      }
    }

    await supabase.from("whatsapp_conversations").upsert({
      client_id: clientId,
      phone_number_id: phoneNumberId,
      customer_phone: cleanPhone,
      last_sender: "customer",
      human_takeover: shouldResetTakeover ? false : existing?.human_takeover || false,
      human_takeover_until: shouldResetTakeover ? null : existing?.human_takeover_until || null,
      last_message_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "client_id,customer_phone" });
  } catch (err) {
    console.error("[MetaWhatsAppService] Error registrando mensaje de paciente:", err);
  }
}

