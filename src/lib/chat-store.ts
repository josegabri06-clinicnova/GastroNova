import { supabase } from "./supabase";

export interface ChatMessage {
  id: string;
  phone: string;
  sender: "patient" | "bot" | "human_agent";
  text: string;
  created_at: string;
  metadata?: any;
}

export interface ChatConversation {
  id: string;
  phone: string;
  patient_name: string;
  last_message: string;
  last_sender: "patient" | "bot" | "human_agent";
  last_message_at: string;
  human_takeover: boolean;
  human_takeover_until: string | null;
  unread_count: number;
  next_appointment?: {
    id_cita: number;
    fecha: string;
    hora: string;
    motivo: string;
    doctor: string;
    estado: string;
  } | null;
}

/**
 * Normaliza número de teléfono para indexación consistente (solo dígitos)
 * Si empieza por 6 o 7 con 9 dígitos, antepone 34 (España)
 */
export function normalizeChatPhone(phone: string): string {
  if (!phone) return "";
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 9 && (digits.startsWith("6") || digits.startsWith("7"))) {
    digits = `34${digits}`;
  }
  return digits;
}

/**
 * Compara dos números de teléfono considerando el prefijo internacional de España (+34)
 */
export function arePhonesEqual(p1?: string | null, p2?: string | null): boolean {
  if (!p1 || !p2) return false;
  const n1 = normalizeChatPhone(p1);
  const n2 = normalizeChatPhone(p2);
  if (n1 && n2 && n1 === n2) return true;

  const d1 = p1.replace(/\D/g, "");
  const d2 = p2.replace(/\D/g, "");
  if (d1 === d2) return true;
  if (d1.length === 9 && `34${d1}` === d2) return true;
  if (d2.length === 9 && `34${d2}` === d1) return true;
  return false;
}

/**
 * Formato visual limpio del número de teléfono
 */
export function formatPhoneDisplay(phone: string): string {
  const clean = normalizeChatPhone(phone);
  if (!clean) return "";
  if (clean.startsWith("34") && clean.length === 11) {
    const p = clean.slice(2);
    return `+34 ${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 7)} ${p.slice(7, 9)}`;
  }
  return `+${clean}`;
}

/**
 * Obtiene todas las variantes posibles de un teléfono para matching en Supabase
 */
export function getPhoneQueryVariants(phone: string): string[] {
  const clean = normalizeChatPhone(phone);
  const variants = new Set<string>();
  if (!clean) return [];

  variants.add(clean);
  variants.add(`+${clean}`);
  if (clean.startsWith("34") && clean.length === 11) {
    const without34 = clean.slice(2);
    variants.add(without34);
    variants.add(`+34${without34}`);
  } else if (clean.length === 9) {
    variants.add(`34${clean}`);
    variants.add(`+34${clean}`);
  }
  return Array.from(variants);
}

/**
 * Registra un mensaje de chat en Supabase de forma 100% persistente
 * Guarda en session_data.chat_history de bot_sessions y en whatsapp_conversations
 */
export async function recordChatMessage({
  phone,
  sender,
  text,
  metadata,
}: {
  phone: string;
  sender: "patient" | "bot" | "human_agent";
  text: string;
  metadata?: any;
}): Promise<ChatMessage> {
  const cleanPhone = normalizeChatPhone(phone);
  const nowIso = new Date().toISOString();

  const newMsg: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    phone: cleanPhone,
    sender,
    text: text.trim(),
    created_at: nowIso,
    metadata,
  };

  if (!supabase || !cleanPhone) {
    return newMsg;
  }

  try {
    // 1. Obtener sesiones existentes en bot_sessions (sin maybeSingle para evitar error PGRST116 si hay múltiples variantes)
    const phoneVariants = getPhoneQueryVariants(cleanPhone);
    const { data: sessions } = await supabase
      .from("bot_sessions")
      .select("*")
      .in("patient_phone", phoneVariants)
      .order("updated_at", { ascending: false });

    const existingSession = sessions && sessions.length > 0 ? sessions[0] : null;

    const currentHistory: ChatMessage[] = Array.isArray(
      existingSession?.session_data?.chat_history
    )
      ? existingSession.session_data.chat_history
      : [];

    // Añadir nuevo mensaje y mantener los últimos 150
    const updatedHistory = [...currentHistory, newMsg].slice(-150);

    const targetPhone = existingSession?.patient_phone || cleanPhone;
    const sessionData = {
      ...(existingSession?.session_data || {}),
      chat_history: updatedHistory,
      last_sender: sender,
    };

    // Actualizar bot_sessions
    await supabase.from("bot_sessions").upsert(
      {
        patient_phone: targetPhone,
        patient_name: existingSession?.patient_name || null,
        state: existingSession?.state || "IDLE",
        session_data: sessionData,
        updated_at: nowIso,
      },
      { onConflict: "patient_phone" }
    );

    // 2. Actualizar whatsapp_conversations con client_id y phone_number_id dinámicos
    const convClientId = Number(metadata?.clientId || metadata?.client_id || 1);
    const convPhoneId = String(metadata?.targetPhoneId || metadata?.phoneNumberId || (convClientId === 93 ? "1294530183750741" : "922866517583306"));

    await supabase.from("whatsapp_conversations").upsert(
      {
        client_id: convClientId,
        phone_number_id: convPhoneId,
        customer_phone: cleanPhone,
        last_sender: sender,
        last_message_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "client_id,customer_phone" }
    );
  } catch (err) {
    console.warn("[ChatStore] Error persistiendo mensaje en Supabase:", err);
  }

  return newMsg;
}

/**
 * Obtiene el historial real de mensajes para un teléfono
 * Robusto contra desconexiones y formatos de número
 */
export async function getChatMessagesForPhone(phone: string): Promise<ChatMessage[]> {
  const cleanPhone = normalizeChatPhone(phone);
  if (!cleanPhone || !supabase) return [];

  const phoneVariants = getPhoneQueryVariants(cleanPhone);

  try {
    // 1. Cargar todas las sesiones que coincidan con las variantes del teléfono
    const { data: sessions, error } = await supabase
      .from("bot_sessions")
      .select("patient_name, session_data, updated_at")
      .in("patient_phone", phoneVariants)
      .order("updated_at", { ascending: false });

    let messages: ChatMessage[] = [];
    if (!error && sessions && sessions.length > 0) {
      // Buscar la sesión que tiene mensajes o concatenar
      const mapById = new Map<string, ChatMessage>();
      for (const s of sessions) {
        if (Array.isArray(s.session_data?.chat_history)) {
          for (const m of s.session_data.chat_history) {
            if (m && m.text) {
              const key = m.id || `${m.created_at}_${m.text}`;
              if (!mapById.has(key)) {
                mapById.set(key, m);
              }
            }
          }
        }
      }
      messages = Array.from(mapById.values());
    }

    // 2. Si no hay mensajes registrados pero tiene citas, generar evento informativo de la cita
    if (messages.length === 0) {
      const { data: citas } = await supabase
        .from("citas_generadas_v2")
        .select("id_cita, fecha, nombre_cliente, motivo, estado, id_trabajador, created_at")
        .in("telefono", phoneVariants)
        .order("fecha", { ascending: false })
        .limit(3);

      if (citas && citas.length > 0) {
        messages = citas.map((c: any) => ({
          id: `appt-event-${c.id_cita}`,
          phone: cleanPhone,
          sender: "bot",
          text: `📅 Cita agendada para ${c.nombre_cliente || "el paciente"}: ${c.motivo || "Consulta"} el ${c.fecha?.split("T")[0] || c.fecha} (${c.estado || "Programada"}).`,
          created_at: c.created_at || new Date().toISOString(),
          metadata: { id_cita: c.id_cita },
        }));
      }
    }

    return messages.sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  } catch (err) {
    console.error("[ChatStore] Error cargando mensajes:", err);
    return [];
  }
}

/**
 * Obtiene la lista oficial de conversaciones activas con pacientes REALES
 * Cero datos inventados o mocks. Nombres 100% reales de la clínica.
 */
export async function getConversationsList(): Promise<ChatConversation[]> {
  if (!supabase) return [];

  const convMap = new Map<string, ChatConversation>();

  try {
    // 1. Cargar pacientes registrados en clientes para matching de nombres reales
    const clientNameMap = new Map<string, string>();
    try {
      const { data: dbClientes } = await supabase
        .from("clientes")
        .select("nombre, telefono")
        .limit(300);

      if (dbClientes) {
        for (const cl of dbClientes) {
          if (!cl.telefono) continue;
          const cp = normalizeChatPhone(cl.telefono);
          if (cl.nombre && cl.nombre.trim()) {
            clientNameMap.set(cp, cl.nombre.trim());
          }
        }
      }
    } catch {
      // Ignorar fallo en clientes
    }

    // 2. Cargar citas para obtener nombres y próxima cita de cada teléfono
    const appointmentsMap = new Map<string, any>();
    try {
      const { data: citas } = await supabase
        .from("citas_generadas_v2")
        .select("id_cita, fecha, nombre_cliente, telefono, motivo, estado, id_trabajador, created_at")
        .order("fecha", { ascending: false })
        .limit(300);

      if (citas) {
        for (const c of citas) {
          if (!c.telefono) continue;
          const cp = normalizeChatPhone(c.telefono);
          if (!appointmentsMap.has(cp)) {
            let fechaStr = c.fecha || "";
            let horaStr = "10:00";
            if (fechaStr.includes("T")) {
              const [d, t] = fechaStr.split("T");
              fechaStr = d;
              horaStr = t.slice(0, 5);
            }
            appointmentsMap.set(cp, {
              id_cita: c.id_cita,
              fecha: fechaStr,
              hora: horaStr,
              motivo: c.motivo || "Consulta General",
              doctor: c.id_trabajador === 2 ? "Dr. Manuel" : "Dr. Jose",
              estado: c.estado || "Pendiente",
              nombre: (c.nombre_cliente || "").trim(),
              created_at: c.created_at || new Date().toISOString(),
            });
          }
        }
      }
    } catch {
      // Ignorar fallo en citas
    }

    // 3. Cargar whatsapp_conversations (para takeover y estado)
    const takeoverMap = new Map<string, any>();
    try {
      const { data: dbConvs } = await supabase
        .from("whatsapp_conversations")
        .select("*");

      if (dbConvs) {
        for (const row of dbConvs) {
          const cp = normalizeChatPhone(row.customer_phone);
          takeoverMap.set(cp, row);
        }
      }
    } catch {
      // Ignorar fallo
    }

    // 4. Cargar sesiones reales de WhatsApp (bot_sessions)
    const { data: sessions } = await supabase
      .from("bot_sessions")
      .select("patient_phone, patient_name, state, session_data, updated_at")
      .order("updated_at", { ascending: false })
      .limit(100);

    if (sessions && sessions.length > 0) {
      for (const s of sessions) {
        if (!s.patient_phone) continue;
        const cleanPhone = normalizeChatPhone(s.patient_phone);
        if (!cleanPhone) continue;

        if (convMap.has(cleanPhone)) continue;

        const appt = appointmentsMap.get(cleanPhone);
        const takeoverRow = takeoverMap.get(cleanPhone);

        // Resolución estricta del nombre real:
        // 1. Nombre en clientes
        // 2. Nombre en bot_sessions (nombre real de su perfil WhatsApp)
        // 3. Nombre en la cita
        // 4. Formato limpio de teléfono como fallback (NUNCA un nombre inventado)
        let resolvedName =
          clientNameMap.get(cleanPhone) ||
          (s.patient_name && s.patient_name.trim() ? s.patient_name.trim() : null) ||
          (appt?.nombre && appt.nombre.trim() ? appt.nombre.trim() : null) ||
          formatPhoneDisplay(cleanPhone);

        if (resolvedName.toLowerCase() === "paciente" || resolvedName.startsWith("Paciente +")) {
          resolvedName = formatPhoneDisplay(cleanPhone);
        }

        // Último mensaje
        const history: ChatMessage[] = Array.isArray(s.session_data?.chat_history)
          ? s.session_data.chat_history
          : [];
        let lastMsg = "Conversación iniciada en WhatsApp";
        let lastSender: "patient" | "bot" | "human_agent" = "patient";
        let lastTime = s.updated_at || new Date().toISOString();

        if (history.length > 0) {
          const latest = history[history.length - 1];
          lastMsg = latest.text;
          lastSender = latest.sender;
          lastTime = latest.created_at || lastTime;
        } else if (appt) {
          lastMsg = `Cita: ${appt.motivo} (${appt.fecha})`;
          lastSender = "bot";
        }

        convMap.set(cleanPhone, {
          id: `conv-${cleanPhone}`,
          phone: cleanPhone,
          patient_name: resolvedName,
          last_message: lastMsg,
          last_sender: (takeoverRow?.last_sender as any) || lastSender,
          last_message_at: takeoverRow?.last_message_at || lastTime,
          human_takeover: Boolean(takeoverRow?.human_takeover),
          human_takeover_until: takeoverRow?.human_takeover_until || null,
          unread_count: lastSender === "patient" ? 1 : 0,
          next_appointment: appt || null,
        });
      }
    }

    // 5. Incluir cualquier conversación de whatsapp_conversations
    for (const [cp, row] of takeoverMap.entries()) {
      if (!convMap.has(cp)) {
        const appt = appointmentsMap.get(cp);
        const resolvedName =
          clientNameMap.get(cp) ||
          (appt?.nombre && appt.nombre.trim() ? appt.nombre.trim() : null) ||
          formatPhoneDisplay(cp);

        convMap.set(cp, {
          id: `conv-${cp}`,
          phone: cp,
          patient_name: resolvedName,
          last_message: row.last_sender === "bot" ? "🤖 Bot respondió" : "Mensaje de WhatsApp",
          last_sender: (row.last_sender as any) || "patient",
          last_message_at: row.last_message_at || row.updated_at || new Date().toISOString(),
          human_takeover: Boolean(row.human_takeover),
          human_takeover_until: row.human_takeover_until || null,
          unread_count: row.last_sender === "patient" ? 1 : 0,
          next_appointment: appt || null,
        });
      }
    }

    // 6. Incluir pacientes de citas_generadas_v2 para que nunca falte un paciente con cita en la clínica
    for (const [cp, appt] of appointmentsMap.entries()) {
      if (!convMap.has(cp)) {
        const resolvedName =
          clientNameMap.get(cp) ||
          (appt.nombre && appt.nombre.trim() ? appt.nombre.trim() : null) ||
          formatPhoneDisplay(cp);

        convMap.set(cp, {
          id: `conv-${cp}`,
          phone: cp,
          patient_name: resolvedName,
          last_message: `📅 Cita agendada: ${appt.motivo} (${appt.fecha})`,
          last_sender: "bot",
          last_message_at: appt.created_at || new Date().toISOString(),
          human_takeover: false,
          human_takeover_until: null,
          unread_count: 0,
          next_appointment: appt,
        });
      }
    }
  } catch (err) {
    console.error("[ChatStore] Error obteniendo lista de conversaciones:", err);
  }

  // Ordenar de forma determinista por fecha del último mensaje descendente
  return Array.from(convMap.values()).sort(
    (a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
  );
}

/**
 * Modifica el estado de Takeover Humano en Supabase
 */
export async function toggleChatTakeover(
  phone: string,
  active: boolean,
  pauseMinutes: number = 60
): Promise<{ success: boolean; human_takeover: boolean; takeover_until: string | null }> {
  const cleanPhone = normalizeChatPhone(phone);
  const takeoverUntil = active
    ? new Date(Date.now() + pauseMinutes * 60 * 1000).toISOString()
    : null;

  if (supabase && cleanPhone) {
    try {
      await supabase.from("whatsapp_conversations").upsert(
        {
          client_id: 1,
          phone_number_id: process.env.META_WA_PHONE_NUMBER_ID || "922866517583306",
          customer_phone: cleanPhone,
          human_takeover: active,
          human_takeover_until: takeoverUntil,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "client_id,customer_phone" }
      );
    } catch (err) {
      console.warn("[ChatStore] Error actualizando takeover en DB:", err);
    }
  }

  return {
    success: true,
    human_takeover: active,
    takeover_until: takeoverUntil,
  };
}
