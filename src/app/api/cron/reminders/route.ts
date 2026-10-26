import { NextRequest, NextResponse } from "next/server";
import {
  getAppointmentsNeeding48hReminder,
  getAppointmentsNeeding24hReminder,
  getAppointmentsNeedingReviewRequest,
  getAppointmentsNeeding3mRecall,
  mark48hReminderSent,
  mark24hReminderSent,
  markReviewRequestSent,
  mark3mRecallSent,
} from "@/lib/supabase";
import {
  sendAppointmentConfirmation48h,
  sendAppointmentReminder24h,
  sendPostVisitReviewRequest,
  send3MonthRecall,
} from "@/lib/bot-engine";

export const dynamic = "force-dynamic";

/**
 * Endpoint de Cron para automatizaciones de WhatsApp:
 * 1. Confirmación de asistencia 48h
 * 2. Recordatorio final de cita 24h
 * 3. Google Reviews Booster (Post-Visita ~2h después de la consulta)
 * 4. Recall automático trimestral (~3 meses sin cita activa)
 * Puede ser invocado automáticamente por Vercel Cron o mediante webhook / n8n
 */
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const apiKeyHeader = request.headers.get("x-api-key");
    const searchParams = request.nextUrl.searchParams;
    const querySecret = searchParams.get("secret") || searchParams.get("apiKey") || searchParams.get("key");

    console.log("[Cron Automation] ⏰ Iniciando ejecutor de recordatorios, reseñas y recall de ClinicNova...");

    const results48h: Array<{ id?: string; phone: string; status: string }> = [];
    const results24h: Array<{ id?: string; phone: string; status: string }> = [];
    const resultsReviews: Array<{ id?: string; phone: string; status: string }> = [];
    const resultsRecalls: Array<{ id?: string; phone: string; status: string }> = [];

    // 1. Política Oficial: Desactivado aviso de 48h para enviar un ÚNICO recordatorio a las 24h previas con botón
    // (Unificado a 24 horas para evitar saturar al paciente y maximizar ratio de confirmación)

    // 2. Procesar citas de 24h (Recordatorio final con detalles de fecha, hora y lugar)
    const appts24h = await getAppointmentsNeeding24hReminder();
    console.log(`[Cron Automation] ⏰ Citas pendientes de recordatorio final 24h: ${appts24h.length}`);

    for (const appt of appts24h) {
      if (!appt.patient_phone) continue;
      try {
        await sendAppointmentReminder24h(appt);
        if (appt.id) {
          await mark24hReminderSent(appt.id);
        }
        results24h.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: "sent_24h",
        });
        console.log(`[Cron Automation] ✅ Recordatorio 24h enviado a ${appt.patient_phone} (Cita: ${appt.appointment_date})`);
      } catch (err: any) {
        console.error(`[Cron Automation] ❌ Error enviando 24h a ${appt.patient_phone}:`, err);
        results24h.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: `error: ${err.message}`,
        });
      }
    }

    // 3. Google Reviews Booster (Post-Visita ~2h después de la cita finalizada)
    const apptsReviews = await getAppointmentsNeedingReviewRequest();
    console.log(`[Cron Automation] ⭐ Citas pendientes de reseña post-visita: ${apptsReviews.length}`);

    for (const appt of apptsReviews) {
      if (!appt.patient_phone) continue;
      try {
        await sendPostVisitReviewRequest(appt);
        if (appt.id) {
          await markReviewRequestSent(appt.id);
        }
        resultsReviews.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: "sent_review_request",
        });
        console.log(`[Cron Automation] ✅ Solicitud de reseña enviada a ${appt.patient_phone}`);
      } catch (err: any) {
        console.error(`[Cron Automation] ❌ Error enviando reseña a ${appt.patient_phone}:`, err);
        resultsReviews.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: `error: ${err.message}`,
        });
      }
    }

    // 4. Recall Trimestral Automático (~3 meses desde la última cita sin citas activas futuras)
    const apptsRecalls = await getAppointmentsNeeding3mRecall();
    console.log(`[Cron Automation] 🔄 Pacientes pendientes de recall 3 meses: ${apptsRecalls.length}`);

    for (const appt of apptsRecalls) {
      if (!appt.patient_phone) continue;
      try {
        await send3MonthRecall(appt);
        if (appt.id) {
          await mark3mRecallSent(appt.id);
        }
        resultsRecalls.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: "sent_3m_recall",
        });
        console.log(`[Cron Automation] ✅ Recall 3 meses enviado a ${appt.patient_phone}`);
      } catch (err: any) {
        console.error(`[Cron Automation] ❌ Error enviando recall a ${appt.patient_phone}:`, err);
        resultsRecalls.push({
          id: appt.id,
          phone: appt.patient_phone,
          status: `error: ${err.message}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      reminders_48h: {
        status: "unificado_en_recordatorio_unico_24h",
        processed: 0,
        sent: 0,
        details: results48h,
      },
      reminders_24h: {
        processed: appts24h.length,
        sent: results24h.filter((r) => r.status === "sent_24h").length,
        details: results24h,
      },
      reviews_booster: {
        processed: apptsReviews.length,
        sent: resultsReviews.filter((r) => r.status === "sent_review_request").length,
        details: resultsReviews,
      },
      recalls_3m: {
        processed: apptsRecalls.length,
        sent: resultsRecalls.filter((r) => r.status === "sent_3m_recall").length,
        details: resultsRecalls,
      },
      recalls_6m: {
        processed: apptsRecalls.length,
        sent: resultsRecalls.filter((r) => r.status === "sent_3m_recall").length,
        details: resultsRecalls,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[Cron Automation] Error en el ejecutor de automatizaciones:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * Soporte para POST en caso de invocación desde n8n o triggers externos
 */
export async function POST(request: NextRequest) {
  return GET(request);
}
