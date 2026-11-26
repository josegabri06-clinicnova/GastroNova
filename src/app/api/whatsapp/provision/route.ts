import { NextRequest, NextResponse } from "next/server";
import { provisionWhatsAppClient, syncTemplateStatuses } from "@/lib/whatsapp-service";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const reqId = Number(searchParams.get("clientId") || "0") || null;
    const tenant = await requireTenantAccess(request, reqId, [
      "propietario",
      "administrador",
    ]);
    const statuses = await syncTemplateStatuses(tenant.restaurantId);
    return NextResponse.json({
      success: true,
      clientId: tenant.restaurantId,
      statuses,
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const reqId = Number(body.clientId || body.restaurantId || "0") || null;
    const tenant = await requireTenantAccess(request, reqId, [
      "propietario",
      "administrador",
    ]);

    const result = await provisionWhatsAppClient(tenant.restaurantId);
    return NextResponse.json(
      { success: result.success, result },
      { status: result.success ? 200 : 400 },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
