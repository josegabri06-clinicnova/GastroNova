import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/google-calendar";
import { authErrorResponse, requireAuthenticatedUser } from "@/lib/auth-server";
import { DateTime } from "luxon";

/**
 * Endpoint de prueba para verificar el cálculo de disponibilidad
 * Uso: GET /api/test/availability?date=2026-09-29
 */
export async function GET(request: NextRequest) {
  try {
    const { isSuperAdmin } = await requireAuthenticatedUser(request);
    if (!isSuperAdmin) {
      return NextResponse.json({ error: "Solo superadmin" }, { status: 403 });
    }
    const searchParams = request.nextUrl.searchParams;
  const dateParam = searchParams.get("date");
  const durationParam = parseInt(searchParams.get("duration") || "60", 10);
  const duration = durationParam > 0 ? durationParam : 60;

  const targetDate = dateParam || DateTime.now().setZone("Europe/Madrid").toISODate() || "";
  const slots = await getAvailableSlots(targetDate, undefined, undefined, duration);

  return NextResponse.json({
    clinic: "Clínica ClinicNova",
    timezone: "Europe/Madrid",
    date: targetDate,
    slotDurationMinutes: duration,
    workingHours: `L-V 08:00-14:00 / 16:00-21:00 (Citas de ${duration} min)`,
    totalSlotsAvailable: slots.length,
    slots,
  });
  } catch (err) {
    return authErrorResponse(err);
  }
}
