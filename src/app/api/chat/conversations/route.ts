import { NextRequest, NextResponse } from "next/server";
import { getConversationsList } from "@/lib/chat-store";

export async function GET(request: NextRequest) {
  try {
    const conversations = await getConversationsList();
    return NextResponse.json({ success: true, conversations });
  } catch (error: any) {
    console.error("[Chat API] Error al listar conversaciones:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
