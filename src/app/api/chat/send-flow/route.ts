import { NextRequest, NextResponse } from "next/server";
import { recordChatMessage, toggleChatTakeover, normalizeChatPhone, getChatMessagesForPhone } from "@/lib/chat-store";
import {
  sendOfficialReservaConfirmacionTemplate,
  sendOfficialReconfirmacion3hTemplate,
  sendOfficialCancelacionReservaTemplate,
  sendOfficialModificacionReservaTemplate,
  sendOfficialBienvenidaCartaTemplate,
  sendOfficialBookingTemplate,
  sendOfficialManageTemplate,
  sendOfficialConfirmationTemplate,
  sendOfficialModificationTemplate,
  sendOfficialCancellationTemplate,
  sendOfficialReminder24hTemplate,
  sendOfficialReviewTemplate,
  sendOfficialSlotRecoveryTemplate
} from "@/lib/whatsapp";
import { getRestaurantByPhoneOrId, supabase } from "@/lib/supabase";
import {
  authErrorResponse,
  requireAuthenticatedUser,
  requireTenantAccess,
} from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  try {
    await requireAuthenticatedUser(request);
    const body = await request.json();
    const {
      phone,
      clinicId,
      restaurantId,
      type = "reconfirmacion_3h",
      customDetails = {},
    } = body;

    const reqRestId = Number(restaurantId || clinicId || customDetails.restaurantId || "0") || null;
    const tenant = await requireTenantAccess(request, reqRestId, [
      "propietario",
      "administrador",
      "sala",
    ]);

    if (!phone) {
      return NextResponse.json({ success: false, error: "Teléfono requerido" }, { status: 400 });
    }

    const cleanPhone = normalizeChatPhone(phone);
    const restaurant = await getRestaurantByPhoneOrId(tenant.restaurantId);
    const targetPhoneId = restaurant.whatsapp_phone_number_id || process.env.META_WA_PHONE_NUMBER_ID;
    const restaurantName = restaurant.nombre || "Restaurante";

    // Intentar autocompletar variables si no vienen en customDetails desde comensales y reservas
    let comensalName = customDetails.patientName?.trim() || customDetails.comensalName?.trim();
    let date = customDetails.date?.trim();
    let time = customDetails.time?.trim();
    let pax = customDetails.pax || customDetails.personas || 2;
    let zoneName = customDetails.zona || "Salón Principal";
    let idReserva = customDetails.idReserva;

    if (!comensalName || !date || !time) {
      try {
        const last9 = cleanPhone.slice(-9);
        const { data: resData } = await supabase
          .from("reservas")
          .select("*")
          .eq("id_restaurante", restaurant.id_restaurante)
          .ilike("cliente_telefono", `%${last9}%`)
          .order("fecha", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (resData) {
          if (!comensalName && resData.cliente_nombre) comensalName = resData.cliente_nombre.trim();
          if (!date && resData.fecha) date = resData.fecha;
          if (!time && resData.hora) time = resData.hora.slice(0, 5);
          if (resData.numero_personas) pax = resData.numero_personas;
          if (resData.zona_preferida) zoneName = resData.zona_preferida;
          if (!idReserva) idReserva = resData.id_reserva;
        }

        if (!comensalName) {
          const { data: comensal } = await supabase
            .from("comensales")
            .select("nombre")
            .eq("id_restaurante", restaurant.id_restaurante)
            .ilike("telefono", `%${last9}%`)
            .maybeSingle();

          if (comensal?.nombre) comensalName = comensal.nombre.trim();
        }
      } catch (err) {
        console.warn("[Send-Flow API] No se pudo autocompletar desde reservas:", err);
      }
    }

    // Fallbacks elegantes
    comensalName = comensalName || "Comensal";
    date = date || new Date().toISOString().split("T")[0];
    time = time || "14:00";

    let result: any = null;
    let label = "";

    switch (type) {
      // 🍽️ PLANTILLAS OFICIALES DE RESTAURANTE (GASTRONOVA)
      case "reconfirmacion_3h":
      case "reconfirmacion_mesa_3h":
      case "reminder_24h": {
        result = await sendOfficialReconfirmacion3hTemplate({
          to: cleanPhone,
          comensalNombre: comensalName,
          restauranteNombre: restaurantName,
          hora: time,
          numeroPersonas: pax,
          idReserva,
          phoneNumberId: targetPhoneId,
        });
        label = `⏰ Reconfirmación Anti-No-Show (3h antes) enviada a ${comensalName} (${time})`;
        break;
      }

      case "reserva_confirmacion":
      case "reserva_mesa_confirmacion":
      case "confirmation": {
        result = await sendOfficialReservaConfirmacionTemplate({
          to: cleanPhone,
          comensalNombre: comensalName,
          restauranteNombre: restaurantName,
          fecha: date,
          hora: time,
          numeroPersonas: pax,
          zonaNombre: zoneName,
          phoneNumberId: targetPhoneId,
        });
        label = `✅ Confirmación Oficial de Mesa enviada a ${comensalName} (${date} ${time})`;
        break;
      }

      case "cancellation":
      case "cancelacion":
      case "cancelacion_reserva_mesa": {
        result = await sendOfficialCancelacionReservaTemplate({
          to: cleanPhone,
          comensalNombre: comensalName,
          fecha: date,
          hora: time,
          restauranteNombre: restaurantName,
          phoneNumberId: targetPhoneId,
        });
        label = `❌ Notificación de Cancelación de Reserva enviada a ${comensalName} (${date})`;
        break;
      }

      case "modification":
      case "modificacion":
      case "modificacion_reserva_mesa": {
        result = await sendOfficialModificacionReservaTemplate({
          to: cleanPhone,
          comensalNombre: comensalName,
          restauranteNombre: restaurantName,
          fecha: date,
          hora: time,
          numeroPersonas: pax,
          phoneNumberId: targetPhoneId,
        });
        label = `🔄 Notificación de Modificación enviada a ${comensalName} (${date} ${time})`;
        break;
      }

      case "bienvenida_carta":
      case "bienvenida_carta_reservas":
      case "booking": {
        result = await sendOfficialBienvenidaCartaTemplate({
          to: cleanPhone,
          comensalNombre: comensalName,
          restauranteNombre: restaurantName,
          phoneNumberId: targetPhoneId,
        });
        label = `📖 Bienvenida y Carta enviada a ${comensalName}`;
        break;
      }

      case "review": {
        result = await sendOfficialReviewTemplate({
          to: cleanPhone,
          patientName: comensalName,
          clinicName: restaurantName,
          phoneNumberId: targetPhoneId,
        });
        label = "⭐ Solicitud de Reseña de Google enviada";
        break;
      }

      default:
        return NextResponse.json({ success: false, error: `Tipo de plantilla desconocido: ${type}` }, { status: 400 });
    }

    if (result?.error) {
      console.error("[Chat Send-Flow API] Meta API Error:", result.error);
      return NextResponse.json({
        success: false,
        error: result.error.message || "Error al enviar la plantilla oficial a través de Meta WhatsApp",
        meta_error: result.error
      }, { status: 400 });
    }

    // Reactivar el bot para que procese automáticamente las respuestas o botones del paciente
    const takeoverStatus = await toggleChatTakeover(cleanPhone, false);

    // Obtener los mensajes actualizados para devolver el último registrado
    const allMsgs = await getChatMessagesForPhone(cleanPhone);
    const lastMsg = allMsgs.length > 0 ? allMsgs[allMsgs.length - 1] : {
      id: `msg-${Date.now()}`,
      phone: cleanPhone,
      sender: "bot",
      text: label,
      created_at: new Date().toISOString(),
      metadata: { flow_sent: type, meta_response: result },
    };

    return NextResponse.json({
      success: true,
      label,
      message: lastMsg,
      human_takeover: takeoverStatus.human_takeover,
      meta_response: result,
    });
  } catch (error: any) {
    return authErrorResponse(error);
  }
}
