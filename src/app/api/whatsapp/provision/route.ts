import { NextRequest, NextResponse } from "next/server";
import { provisionWhatsAppClient, syncTemplateStatuses } from "@/lib/whatsapp-service";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * GET: Consulta estado de aprovisionamiento y sincroniza estados de plantillas
 * Uso: GET /api/whatsapp/provision?clientId=1
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const clientId = Number(searchParams.get("clientId") || "1");

  try {
    const statuses = await syncTemplateStatuses(clientId);
    return NextResponse.json({ success: true, clientId, statuses }, { headers: corsHeaders });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}

/**
 * POST: Ejecuta o reintenta el aprovisionamiento completo para un cliente
 * Body: { clientId: 1 }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const clientId = Number(body.clientId || body.client_id || body.id_clinica || "1");

    const result = await provisionWhatsAppClient(clientId);

    return NextResponse.json(
      {
        success: result.success,
        result,
      },
      { headers: corsHeaders, status: result.success ? 200 : 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
