import { NextRequest, NextResponse } from "next/server";
import { recordChatMessage, toggleChatTakeover, normalizeChatPhone } from "@/lib/chat-store";
import { sendTextMessage } from "@/lib/whatsapp";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  try {
    await requireTenantAccess(request, null, [
      "propietario",
      "administrador",
      "sala",
    ]);
    const body = await request.json();
    const { phone, text, pauseBotMinutes = 60 } = body;

    if (!phone || !text || !text.trim()) {
      return NextResponse.json(
        { success: false, error: "Teléfono y texto del mensaje son obligatorios" },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeChatPhone(phone);

    // 1. Enviar mensaje por Meta WhatsApp Cloud API
    let metaResult = null;
    try {
      metaResult = await sendTextMessage(cleanPhone, text.trim());
    } catch (sendErr) {
      console.error("[Chat Send API] Error enviando mensaje por WhatsApp:", sendErr);
    }

    // 2. Registrar el mensaje en el historial del chat
    const savedMsg = await recordChatMessage({
      phone: cleanPhone,
      sender: "human_agent",
      text: text.trim(),
      metadata: { meta_response: metaResult },
    });

    // 3. Activar Takeover Humano automáticamente para no pisar la conversación con el bot
    const takeoverStatus = await toggleChatTakeover(cleanPhone, true, pauseBotMinutes);

    return NextResponse.json({
      success: true,
      message: savedMsg,
      metaResult,
      human_takeover: takeoverStatus.human_takeover,
      takeover_until: takeoverStatus.takeover_until,
    });
  } catch (error: any) {
    return authErrorResponse(error);
  }
}
