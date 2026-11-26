import { NextRequest, NextResponse } from "next/server";
import { getConversationsList } from "@/lib/chat-store";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  try {
    await requireTenantAccess(request);
    const conversations = await getConversationsList();
    return NextResponse.json({ success: true, conversations });
  } catch (error) {
    return authErrorResponse(error);
  }
}
