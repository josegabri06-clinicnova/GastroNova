import { NextRequest, NextResponse } from "next/server";
import { supabase, getClinicByPhoneOrId } from "@/lib/supabase";
import { sendTextMessage } from "@/lib/whatsapp";
import { recordChatMessage, normalizeChatPhone } from "@/lib/chat-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id_cita,
      monto = 30,
      concepto = "Fianza de Reserva de Cita",
      pacienteNombre = "Paciente",
      telefono,
      sendWhatsAppNow = true,
      clinicId = 1,
    } = body;

    if (!telefono) {
      return NextResponse.json(
        { success: false, error: "El teléfono del paciente es obligatorio." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeChatPhone(telefono);
    const clinic = await getClinicByPhoneOrId(clinicId || 1);
    const clinicName = clinic.nombre_clinica || "Clínica ClinicNova";

    // 1. Generar Enlace de Pago (Stripe Checkout Session o Portal Seguro ClinicNova)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://clinic-nova.com";
    let paymentUrl = `${baseUrl}/pagar?cita=${id_cita || "direct"}&monto=${monto}&paciente=${encodeURIComponent(
      pacienteNombre
    )}&concepto=${encodeURIComponent(concepto)}`;

    // Si existe clave secreta de Stripe, intentar generar Checkout Session real
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      try {
        const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            "payment_method_types[0]": "card",
            "line_items[0][price_data][currency]": "eur",
            "line_items[0][price_data][product_data][name]": `${concepto} - ${clinicName}`,
            "line_items[0][price_data][unit_amount]": String(Math.round(Number(monto) * 100)),
            "line_items[0][quantity]": "1",
            mode: "payment",
            success_url: `${baseUrl}/admin/citas?fianza_pagada=true&citaId=${id_cita || ""}`,
            cancel_url: `${baseUrl}/admin/citas?fianza_cancelada=true`,
            customer_email: "",
          }),
        });

        const sessionData = await stripeRes.json();
        if (sessionData.url) {
          paymentUrl = sessionData.url;
        }
      } catch (stripeErr) {
        console.warn("[Stripe API] Fallback a link seguro interno:", stripeErr);
      }
    }

    // 2. Enviar por WhatsApp si se solicita
    let messageSent = false;
    const whatsappMessage = `¡Hola ${pacienteNombre}! 👋\n\nPara formalizar y asegurar tu cita de *${concepto}* en *${clinicName}*, puedes abonar la fianza de *${monto}€* a través de nuestra pasarela de pago seguro:\n\n💳 *Enlace de pago:* ${paymentUrl}\n\n*(Este depósito se descontará al 100% del importe final de tu tratamiento en consulta).* ¡Muchas gracias por tu confianza! ✨`;

    if (sendWhatsAppNow && cleanPhone) {
      try {
        await sendTextMessage(cleanPhone, whatsappMessage);
        messageSent = true;

        await recordChatMessage({
          phone: cleanPhone,
          sender: "human_agent",
          text: whatsappMessage,
          metadata: { id_cita, monto, paymentUrl },
        });
      } catch (waErr) {
        console.error("[Payment Link API] Error enviando WhatsApp:", waErr);
      }
    }

    // 3. Registrar metadata en citas_generadas_v2 si hay id_cita
    if (id_cita && supabase) {
      try {
        const { data: currentCita } = await supabase
          .from("citas_generadas_v2")
          .select("notas")
          .eq("id_cita", Number(id_cita))
          .maybeSingle();

        const currentNotes = currentCita?.notas || "";
        const tag = `[fianza_solicitada:${monto}€]`;
        if (!currentNotes.includes(tag)) {
          await supabase
            .from("citas_generadas_v2")
            .update({
              notas: `${currentNotes} ${tag}`.trim(),
              updated_at: new Date().toISOString(),
            })
            .eq("id_cita", Number(id_cita));
        }
      } catch (dbErr) {
        console.warn("[Payment Link API] Error actualizando notas en BD:", dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      paymentUrl,
      monto,
      concepto,
      messageSent,
    });
  } catch (error: any) {
    console.error("[Payment Link API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
