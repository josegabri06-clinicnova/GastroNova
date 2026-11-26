import { NextRequest, NextResponse } from "next/server";
import {
  getReservasNeeding3hConfirmation,
  mark3hReconfirmationSent,
} from "@/lib/supabase";
import { sendOfficialReconfirmacion3hTemplate } from "@/lib/whatsapp";
import { isAuthorizedCronRequest } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

/**
 * ⏰ CRON ANTI-NO-SHOW GASTRONOVA (Reconfirmación a 3 Horas del Servicio)
 * 
 * Se ejecuta automáticamente mediante Vercel Cron (ej: cada 15 o 30 minutos).
 * Detecta reservas para el día en curso cuya hora de servicio está a ~3 horas (ventana de 2h30 a 3h15),
 * y dispara la plantilla interactiva de Meta con botones [ Sí, confirmamos mesa ] | [ Liberar mesa ].
 */
export async function GET(request: NextRequest) {
  try {
    if (!isAuthorizedCronRequest(request)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.log("[Cron Anti No-Show] ⏰ Iniciando comprobación de reservas a 3 horas del servicio...");

    const reservas3h = await getReservasNeeding3hConfirmation();
    console.log(`[Cron Anti No-Show] 🍽️ Reservas detectadas a ~3h de servicio: ${reservas3h.length}`);

    const results: Array<{
      id_reserva?: number;
      restaurante: string;
      cliente: string;
      telefono: string;
      hora: string;
      personas: number;
      status: string;
    }> = [];

    for (const reserva of reservas3h) {
      if (!reserva.cliente_telefono) continue;

      const restName = reserva.restaurantes?.nombre || "Restaurante";
      const phoneId = reserva.restaurantes?.whatsapp_phone_number_id;
      const horaStr = reserva.hora ? reserva.hora.slice(0, 5) : "";

      try {
        await sendOfficialReconfirmacion3hTemplate({
          to: reserva.cliente_telefono,
          phoneNumberId: phoneId,
          comensalNombre: reserva.cliente_nombre,
          restauranteNombre: restName,
          hora: horaStr,
          numeroPersonas: reserva.numero_personas,
          idReserva: reserva.id_reserva,
        });

        if (reserva.id_reserva) {
          await mark3hReconfirmationSent(reserva.id_reserva);
        }

        results.push({
          id_reserva: reserva.id_reserva,
          restaurante: restName,
          cliente: reserva.cliente_nombre,
          telefono: reserva.cliente_telefono,
          hora: horaStr,
          personas: reserva.numero_personas,
          status: "sent_reconfirmation_3h",
        });

        console.log(
          `[Cron Anti No-Show] ✅ Reconfirmación enviada a ${reserva.cliente_telefono} (${reserva.cliente_nombre}, ${reserva.numero_personas} pax a las ${horaStr}h en ${restName})`
        );
      } catch (err: any) {
        console.error(`[Cron Anti No-Show] ❌ Error enviando a ${reserva.cliente_telefono}:`, err);
        results.push({
          id_reserva: reserva.id_reserva,
          restaurante: restName,
          cliente: reserva.cliente_nombre,
          telefono: reserva.cliente_telefono,
          hora: horaStr,
          personas: reserva.numero_personas,
          status: `error: ${err.message}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      processed: reservas3h.length,
      sent: results.filter((r) => r.status === "sent_reconfirmation_3h").length,
      details: results,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[Cron Anti No-Show] Error fatal:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
