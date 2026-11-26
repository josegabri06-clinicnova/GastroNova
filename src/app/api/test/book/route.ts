import { NextRequest, NextResponse } from "next/server";
import { createCalendarAppointment } from "@/lib/google-calendar";
import { authErrorResponse, requireAuthenticatedUser } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  try {
    const { isSuperAdmin } = await requireAuthenticatedUser(request);
    if (!isSuperAdmin) {
      return NextResponse.json({ error: "Solo superadmin" }, { status: 403 });
    }
    const eventId = await createCalendarAppointment({
      patientName: "Josega Martinez Test",
      patientPhone: "34639367930",
      startIso: "2026-09-29T12:00:00+02:00",
      endIso: "2026-09-29T12:30:00+02:00",
      notes: "Test desde endpoint de diagnóstico",
    });

    return NextResponse.json({
      success: !!eventId,
      eventId,
      calendarId: process.env.GOOGLE_CALENDAR_ID,
    });
  } catch (error: any) {
    return authErrorResponse(error);
  }
}
