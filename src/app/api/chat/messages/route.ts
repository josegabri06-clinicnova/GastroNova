import { NextRequest, NextResponse } from "next/server";
import { getChatMessagesForPhone, normalizeChatPhone } from "@/lib/chat-store";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  try {
    await requireTenantAccess(request);
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");

    if (!phone) {
      return NextResponse.json({ success: false, error: "Teléfono requerido" }, { status: 400 });
    }

    const messages = await getChatMessagesForPhone(phone);
    return NextResponse.json({ success: true, phone: normalizeChatPhone(phone), messages });
  } catch (error) {
    return authErrorResponse(error);
  }
}
