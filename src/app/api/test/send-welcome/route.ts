import { NextRequest, NextResponse } from "next/server";
import { sendDirectBookingFlow } from "@/lib/bot-engine";
import { authErrorResponse, requireAuthenticatedUser } from "@/lib/auth-server";

/**
 * Endpoint de prueba para enviar el WhatsApp Flow directo de Agendar Cita
 * Uso: GET /api/test/send-welcome?phone=34612345678
 */
export async function GET(request: NextRequest) {
  try {
    const { isSuperAdmin } = await requireAuthenticatedUser(request);
    if (!isSuperAdmin) {
      return NextResponse.json({ error: "Solo superadmin" }, { status: 403 });
    }
  } catch (err) {
    return authErrorResponse(err);
  }
  const searchParams = request.nextUrl.searchParams;
  const phone = searchParams.get("phone");

  if (!process.env.META_WA_ACCESS_TOKEN || !process.env.META_WA_PHONE_NUMBER_ID) {
    return NextResponse.json(
      {
        success: false,
        error: "Faltan las variables META_WA_ACCESS_TOKEN o META_WA_PHONE_NUMBER_ID en .env.local.",
      },
      { status: 400 }
    );
  }

  if (!phone) {
    return NextResponse.json(
      { success: false, error: "Debes proporcionar el parámetro ?phone=346XXXXXXXX" },
      { status: 400 }
    );
  }

  const cleanPhone = phone.replace(/[^0-9]/g, "");

  try {
    const result = await sendDirectBookingFlow(cleanPhone);

    if (!result || result.error) {
      return NextResponse.json(
        {
          success: false,
          error: result?.error?.message || "Meta rechazó el envío de la plantilla.",
          metaResponse: result,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Plantilla oficial coger_cita_dentok2 enviada a ${cleanPhone}`,
      metaResponse: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
