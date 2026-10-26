import { NextRequest, NextResponse } from "next/server";
import { MetaWebhookPayload } from "@/lib/types";
import { markMessageAsRead } from "@/lib/whatsapp";
import { processIncomingMessage } from "@/lib/bot-engine";
import {
  getClientByPhoneNumberId,
  checkHumanTakeover,
  recordHumanAgentMessage,
  recordPatientMessage,
} from "@/lib/whatsapp-service";
import { recordChatMessage, toggleChatTakeover } from "@/lib/chat-store";
import { supabase } from "@/lib/supabase";

/**
 * GET: Handshake de verificación de Meta Developers
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedVerifyToken =
    process.env.META_WA_VERIFY_TOKEN || "clinicnova_webhook_verify_token_seguro";

  if (mode === "subscribe" && token === expectedVerifyToken) {
    console.log("[Webhook WhatsApp] ✅ Verificación de Meta exitosa");
    return new Response(challenge, { status: 200 });
  }

  console.warn(
    "[Webhook WhatsApp] ❌ Intento de verificación fallido. Token incorrecto:",
    token
  );
  return new Response("Forbidden", { status: 403 });
}

/**
 * POST: Receptor de eventos, mensajes, WhatsApp Flows (nfm_reply) y Coexistencia
 */
export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as any;

    const entry = payload.entry?.[0];
    const change = entry?.changes?.[0];
    const field = change?.field;
    const value = change?.value;

    // 1. Manejo de Actualizaciones de Estado de Plantillas de Meta (message_template_status_update)
    if (field === "message_template_status_update" && value) {
      const templateName = value.message_template_name;
      const event = value.event; // 'APPROVED', 'REJECTED', 'PAUSED', 'PENDING'
      const wabaId = entry?.id;

      console.log(`[Webhook WhatsApp] 📢 Template Status Update para WABA ${wabaId}: '${templateName}' -> ${event}`);

      if (supabase && templateName) {
        await supabase
          .from("whatsapp_client_templates")
          .update({
            status: event,
            rejection_reason: value.reason || null,
            last_synced_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("meta_name", templateName);
      }

      return NextResponse.json({ status: "template_updated" }, { status: 200 });
    }

    // 2. Detección de Mensajes de la Recepcionista / Agente Humano desde WhatsApp Business App (SMB Echoes)
    if (value?.statuses && value.statuses.length > 0) {
      return NextResponse.json({ status: "status_update_ignored" }, { status: 200 });
    }

    const messages = value?.messages;

    if (!messages || messages.length === 0) {
      return NextResponse.json({ status: "ignored_event" }, { status: 200 });
    }

    const message = messages[0];
    const from = message.from; // Teléfono del paciente
    const messageId = message.id;
    const contact = value.contacts?.[0];
    const patientName = contact?.profile?.name || "Paciente";
    const phoneNumberId = value?.metadata?.phone_number_id;

    if (!phoneNumberId) {
      console.log("[Webhook WhatsApp] 🛑 Evento sin phone_number_id en metadata. Ignorado.");
      return NextResponse.json({ status: "ignored_missing_phone_id" }, { status: 200 });
    }

    // Condición de seguridad multi-inquilino:
    // Solo procesar y responder si el phone_number_id pertenece a una clínica dental activa en ClinicNova
    const client = await getClientByPhoneNumberId(phoneNumberId);

    if (!client || !client.id_clinica) {
      console.log(
        `[Webhook WhatsApp] 🛑 Mensaje ignorado para Phone ID ${phoneNumberId} (no pertenece a ninguna clínica dental registrada y activa en ClinicNova)`
      );
      return NextResponse.json(
        { status: "ignored_unregistered_clinic", phone_number_id: phoneNumberId },
        { status: 200 }
      );
    }

    const clientId = client.id_clinica;

    // 3. Comprobar si la conversación está en Takeover Humano (Coexistencia)
    const isTakeoverActive = await checkHumanTakeover(clientId, from);

    // Marcar como leído
    if (messageId) {
      await markMessageAsRead(messageId, phoneNumberId);
    }

    let text: string | undefined;
    let buttonId: string | undefined;
    let nfmReplyJson: string | undefined;

    if (message.type === "text") {
      text = message.text?.body;
    } else if (message.type === "interactive") {
      const interactive = message.interactive;
      if (interactive?.type === "button_reply") {
        buttonId = interactive.button_reply?.id;
        text = interactive.button_reply?.title || text;
      } else if (interactive?.type === "list_reply") {
        buttonId = interactive.list_reply?.id;
        text = interactive.list_reply?.title || text;
      } else if (interactive?.type === "nfm_reply") {
        // Respuesta nativa del WhatsApp Flow (Agendar cita Dentok / modificar_cita_dentok)
        nfmReplyJson = interactive.nfm_reply?.response_json;
        console.log("[Webhook WhatsApp] 📝 Formulario Flow completado:", nfmReplyJson);
      }
    } else if (message.type === "button") {
      buttonId = (message as any).button?.payload || (message as any).button?.text;
      text = (message as any).button?.text || text;
    }

    console.log(
      `[Webhook WhatsApp] 📩 Mensaje procesando de ${from} (${patientName}) para WABA PhoneId: ${phoneNumberId} (Clínica #${clientId}, Takeover: ${isTakeoverActive}):`,
      { text, buttonId, hasFlowJson: !!nfmReplyJson }
    );

    // Registrar mensaje del paciente en el sistema de chat y actualizar conversación
    const patientMsgText =
      text ||
      (nfmReplyJson
        ? "📝 [Formulario Flow completado]"
        : buttonId
        ? `🔘 [Botón pulsado: ${buttonId}]`
        : "Mensaje multimedia");

    try {
      await recordChatMessage({
        phone: from,
        sender: "patient",
        text: patientMsgText,
        metadata: { messageId, buttonId, hasFlowJson: !!nfmReplyJson },
      });
      await recordPatientMessage(clientId, phoneNumberId, from);
    } catch (chatRecErr) {
      console.warn("[Webhook WhatsApp] Error registrando mensaje en chat-store:", chatRecErr);
    }

    // 4. Comprobar si el mensaje expresa intención explícita de agendar, modificar o cancelar cita, o interacción interactiva con Flows
    const normalizedIncoming = (text || "").toLowerCase().trim();
    const isAppointmentBookingIntent =
      /(reserv|agend|coger|pedir|quiero|necesito|solicitar|darme|sacar|horario|hueco|disponib).*(cita|hora|consulta|turno|dentista|visita)/i.test(normalizedIncoming) ||
      /(quiero|necesito|puedo|para).*(coger|pedir|reservar|agendar).*(cita)?/i.test(normalizedIncoming) ||
      /^(cita|pedir cita|coger cita|reservar|agendar|quiero una cita|quiero coger una cita|quiero cita|nueva cita|consulta)$/i.test(normalizedIncoming);

    const isAppointmentManageIntent =
      /(cambi|modif|mover|anul|cancel|pospon|reagend|reprogram).*(cita)?/i.test(normalizedIncoming);

    const isInteractiveFlowAction = Boolean(buttonId) || Boolean(nfmReplyJson);

    const shouldAutoResumeBot = isAppointmentBookingIntent || isAppointmentManageIntent || isInteractiveFlowAction;

    // Si el takeover humano está activo:
    // Si el paciente pide una cita o interactúa con un Flow, reactivamos automáticamente el bot para no perder la conversión
    if (isTakeoverActive) {
      if (shouldAutoResumeBot) {
        console.log(`[Webhook WhatsApp] ⚡ Intención de cita detectada ("${text}") durante Modo Humano. Desactivando modo humano y reactivando bot automáticamente para ${from}.`);
        try {
          await toggleChatTakeover(from, false);
        } catch (tErr) {
          console.warn("[Webhook WhatsApp] Error al reactivar bot automáticamente:", tErr);
        }
      } else {
        console.log(`[Webhook WhatsApp] ⏸️ Bot silenciado: Recepcionista atendiendo manualmente a ${from}.`);
        return NextResponse.json({ status: "human_takeover_active" }, { status: 200 });
      }
    }

    // Procesar de forma obligatoria y síncrona en el contexto Serverless
    try {
      const result = await processIncomingMessage({
        from,
        patientName,
        text,
        buttonId,
        nfmReplyJson,
        phoneNumberId,
      });
      console.log(`[Webhook WhatsApp] ✅ Procesado completado para ${from}:`, result);
    } catch (err) {
      console.error("[Webhook WhatsApp] ❌ Error procesando mensaje:", err);
    }

    return NextResponse.json({ status: "received" }, { status: 200 });
  } catch (error) {
    console.error("[Webhook WhatsApp] Error en Webhook POST:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

