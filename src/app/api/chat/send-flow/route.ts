import { NextRequest, NextResponse } from "next/server";
import { recordChatMessage, toggleChatTakeover, normalizeChatPhone, getChatMessagesForPhone } from "@/lib/chat-store";
import { 
  sendOfficialBookingTemplate, 
  sendOfficialManageTemplate,
  sendOfficialConfirmationTemplate,
  sendOfficialModificationTemplate,
  sendOfficialCancellationTemplate,
  sendOfficialReminder24hTemplate,
  sendOfficialReviewTemplate,
  sendOfficialSlotRecoveryTemplate
} from "@/lib/whatsapp";
import { getClinicByPhoneOrId, supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      phone, 
      clinicId,
      type = "booking",
      customDetails = {}
    } = body;

    if (!phone) {
      return NextResponse.json({ success: false, error: "Teléfono requerido" }, { status: 400 });
    }

    const cleanPhone = normalizeChatPhone(phone);

    // Resolver estrictamente la clínica para aislar números y evitar cruce entre clínicas
    let resolvedClinicId = clinicId || customDetails.clinicId;
    if (!resolvedClinicId && cleanPhone) {
      try {
        const last9 = cleanPhone.slice(-9);
        const { data: apptClinic } = await supabase
          .from("citas_generadas_v2")
          .select("id_clinica")
          .or(`telefono.ilike.%${last9}%,telefono_cliente.ilike.%${last9}%`)
          .order("id_cita", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (apptClinic?.id_clinica) {
          resolvedClinicId = apptClinic.id_clinica;
        }
      } catch (cErr) {
        console.warn("[Send-Flow API] Error autodetectando clínica del paciente:", cErr);
      }
    }

    const clinic = await getClinicByPhoneOrId(resolvedClinicId || 1);
    const targetPhoneId = clinic.phone_number_id;
    const clinicName = clinic.nombre_clinica || "Clínica Dental";

    // Intentar autocompletar variables si no vienen en customDetails
    let patientName = customDetails.patientName?.trim();
    let date = customDetails.date?.trim();
    let time = customDetails.time?.trim();
    let doctor = customDetails.doctor?.trim();
    let service = customDetails.service?.trim();

    // Si falta algún dato y la plantilla lo necesita, buscar la cita más relevante de este paciente EN ESTA CLÍNICA
    if (!patientName || !date || !time || !doctor || !service) {
      try {
        const last9 = cleanPhone.slice(-9);
        const { data: appt } = await supabase
          .from("citas_generadas_v2")
          .select("*")
          .eq("id_clinica", clinic.id_clinica)
          .or(`telefono.ilike.%${last9}%,telefono_cliente.ilike.%${last9}%`)
          .order("fecha", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (appt) {
          if (!patientName && appt.nombre_cliente) patientName = appt.nombre_cliente.trim();
          let fStr = appt.fecha || "";
          let hStr = "10:00";
          if (fStr.includes("T")) {
            const [d, t] = fStr.split("T");
            fStr = d;
            hStr = t.slice(0, 5);
          }
          if (!date && fStr) date = fStr;
          if (!time && hStr) time = hStr;
          if (!doctor) doctor = appt.id_trabajador === 2 ? "Dr. Manuel" : "Dr. Jose";
          if (!service && appt.motivo) service = appt.motivo;
        }
      } catch (err) {
        console.warn("[Send-Flow API] No se pudo autocompletar desde citas:", err);
      }
    }

    // Fallbacks por defecto si no existen en base de datos
    patientName = patientName || "Paciente";
    date = date || new Date(Date.now() + 86400000).toLocaleDateString("es-ES");
    time = time || "10:00";
    doctor = doctor || "Especialista";
    service = service || "Consulta General";

    let result: any = null;
    let label = "";

    switch (type) {
      case "booking": {
        const clinicSchedule = typeof clinic.horario_atencion === "string" && clinic.horario_atencion.trim()
          ? clinic.horario_atencion.trim()
          : "L-V 08:00-14:00 / 16:00-21:00";

        result = await sendOfficialBookingTemplate({
          to: cleanPhone,
          phoneNumberId: targetPhoneId,
          flowToken: `manual_book_${clinic.id_clinica}_${cleanPhone}`,
          clinicName,
          clinicSchedule,
          clinicId: clinic.id_clinica,
        });
        label = "📋 Formulario Oficial de Reserva de Cita enviado";
        break;
      }

      case "manage": {
        result = await sendOfficialManageTemplate({
          to: cleanPhone,
          phoneNumberId: targetPhoneId,
          flowToken: `manual_manage_${clinic.id_clinica}_${cleanPhone}`,
          clinicName,
          clinicId: clinic.id_clinica,
        });
        label = "🔄 Formulario Oficial de Gestión de Cita enviado";
        break;
      }

      case "reminder_24h": {
        result = await sendOfficialReminder24hTemplate({
          to: cleanPhone,
          patientName,
          clinicName,
          date,
          time: time.endsWith("h") ? time : `${time} h`,
          doctor,
          phoneNumberId: targetPhoneId,
        });
        label = `⏰ Recordatorio 24h Oficial con Botones enviado (${date} ${time})`;
        break;
      }

      case "confirmation": {
        result = await sendOfficialConfirmationTemplate({
          to: cleanPhone,
          patientName,
          clinicName,
          date,
          time,
          service,
          phoneNumberId: targetPhoneId,
        });
        label = `✅ Confirmación Oficial de Cita enviada (${date} ${time})`;
        break;
      }

      case "cancellation": {
        result = await sendOfficialCancellationTemplate({
          to: cleanPhone,
          patientName,
          date,
          time,
          clinicName,
          phoneNumberId: targetPhoneId,
          flowToken: `rebook_cancel_${clinic.id_clinica}_${cleanPhone}`,
        });
        label = `❌ Notificación Oficial de Cancelación con Botón Reagendar enviada (${date})`;
        break;
      }

      case "modification": {
        result = await sendOfficialModificationTemplate({
          to: cleanPhone,
          patientName,
          clinicName,
          date,
          time,
          service,
          phoneNumberId: targetPhoneId,
          flowToken: `mod_${clinic.id_clinica}_${cleanPhone}`,
        });
        label = `🔄 Notificación Oficial de Modificación enviada (${date} ${time})`;
        break;
      }

      case "slot_recovery": {
        const newDate = customDetails.newDate || date;
        const newTime = customDetails.newTime || time;
        const origDate = customDetails.origDate || date;
        const origTime = customDetails.origTime || "12:00";

        result = await sendOfficialSlotRecoveryTemplate({
          to: cleanPhone,
          patientName,
          clinicName,
          doctorName: doctor,
          newDate,
          newTime,
          origDate,
          origTime,
          phoneNumberId: targetPhoneId,
        });
        label = `⚡ Oferta Oficial de Adelanto de Cita enviada (${newDate} ${newTime})`;
        break;
      }

      case "review": {
        result = await sendOfficialReviewTemplate({
          to: cleanPhone,
          patientName,
          clinicName,
          phoneNumberId: targetPhoneId,
        });
        label = "⭐ Solicitud Oficial de Reseña de Google enviada";
        break;
      }

      default:
        return NextResponse.json({ success: false, error: `Tipo de plantilla o flow desconocido: ${type}` }, { status: 400 });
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
    console.error("[Chat Send-Flow API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
