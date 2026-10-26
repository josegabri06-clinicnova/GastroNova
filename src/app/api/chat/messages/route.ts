import { NextRequest, NextResponse } from "next/server";
import { getChatMessagesForPhone, normalizeChatPhone } from "@/lib/chat-store";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json({ success: false, error: "Teléfono requerido" }, { status: 400 });
    }

    const messages = await getChatMessagesForPhone(phone);
    return NextResponse.json({ success: true, phone: normalizeChatPhone(phone), messages });
  } catch (error: any) {
    console.error("[Chat API] Error al obtener mensajes:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
