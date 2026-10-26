import { NextRequest, NextResponse } from "next/server";
import { toggleChatTakeover, normalizeChatPhone } from "@/lib/chat-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, active = true, pauseMinutes = 60 } = body;

    if (!phone) {
      return NextResponse.json({ success: false, error: "Teléfono requerido" }, { status: 400 });
    }

    const cleanPhone = normalizeChatPhone(phone);
    const result = await toggleChatTakeover(cleanPhone, Boolean(active), pauseMinutes);

    return NextResponse.json({
      success: true,
      phone: cleanPhone,
      human_takeover: result.human_takeover,
      takeover_until: result.takeover_until,
    });
  } catch (error: any) {
    console.error("[Chat Takeover API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
