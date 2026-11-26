import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";
import { DateTime } from "luxon";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restIdParam = searchParams.get("restaurantId") || searchParams.get("id_restaurante") || searchParams.get("clinicId");
    const reqRestId = restIdParam ? Number(restIdParam) : null;
    const tenant = await requireTenantAccess(request, reqRestId);
    const restaurantId = tenant.restaurantId;

    const nowMadrid = DateTime.now().setZone("Europe/Madrid");
    const todayStr = nowMadrid.toFormat("yyyy-MM-dd");

    // 1. Obtener todas las reservas del restaurante en Supabase
    const { data: allReservas, error } = await supabase
      .from("reservas")
      .select("*")
      .eq("id_restaurante", restaurantId)
      .order("fecha", { ascending: false });

    if (error) {
      console.error("[Dashboard API] Error al obtener reservas:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const reservas = allReservas || [];

    // 2. Reservas de hoy
    const todayReservas = reservas.filter((res: any) => {
      if (!res.fecha) return false;
      const fStr = res.fecha.includes("T") ? res.fecha.split("T")[0] : res.fecha;
      return fStr === todayStr && res.estado !== "cancelada";
    });

    // 3. Métricas de sala de hoy
    const totalComensalesHoy = todayReservas.reduce((acc: number, r: any) => acc + (Number(r.numero_personas) || 2), 0);
    const reconfirmadas3hCount = todayReservas.filter((r: any) => r.estado === "reconfirmada_3h" || r.reconfirmada_3h).length;
    const sentadasCount = todayReservas.filter((r: any) => r.estado === "sentada").length;
    const pendientesCount = todayReservas.filter((r: any) => r.estado === "pendiente" || r.estado === "confirmada").length;

    // 4. Comensales únicos registrados
    const uniquePhones = new Set<string>();
    reservas.forEach((r: any) => {
      if (r.cliente_telefono) uniquePhones.add(r.cliente_telefono);
    });

    const totalComensalesHistorico = Math.max(uniquePhones.size, 1);

    // 5. Dinero salvado por Anti-No-Show (Ticket medio estimado: 38€ por persona)
    const ticketMedioPersona = 38;
    const noShowProtectedEuros = todayReservas
      .filter((r: any) => r.estado === "reconfirmada_3h" || r.estado === "sentada")
      .reduce((acc: number, r: any) => acc + ((Number(r.numero_personas) || 2) * ticketMedioPersona), 0);

    // 6. Próximas llegadas de hoy para widget
    const upcoming = todayReservas
      .sort((a: any, b: any) => (a.hora || "00:00").localeCompare(b.hora || "00:00"))
      .slice(0, 8)
      .map((r: any) => ({
        id: r.id_reserva,
        patientName: r.cliente_nombre || "Comensal",
        time: `${(r.hora || "14:00").slice(0, 5)} h`,
        type: `${r.numero_personas} comensales · ${r.zona_preferida || "Salón"}`,
        status: r.estado === "reconfirmada_3h" ? "Reconfirmada 3h" : r.estado === "sentada" ? "En Sala" : "Confirmada",
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(r.cliente_nombre || "C")}&background=F59E0B&color=fff`,
      }));

    // 7. Actividad reciente
    const recentReservas = reservas.slice(0, 5);
    const activities = recentReservas.map((r: any) => {
      const createdDt = r.created_at ? DateTime.fromISO(r.created_at, { zone: "Europe/Madrid" }) : null;
      let timeAgo = "Reciente";
      if (createdDt && createdDt.isValid) {
        const diffMinutes = Math.floor(nowMadrid.diff(createdDt, "minutes").minutes);
        if (diffMinutes < 60) {
          timeAgo = `Hace ${Math.max(diffMinutes, 1)} min`;
        } else if (diffMinutes < 1440) {
          timeAgo = `Hace ${Math.floor(diffMinutes / 60)}h`;
        } else {
          timeAgo = `Hace ${Math.floor(diffMinutes / 1440)}d`;
        }
      }

      return {
        id: r.id_reserva,
        type: "reservation",
        description: `Mesa ${r.numero_personas} pax: ${r.cliente_nombre || "Comensal"} (${r.fecha} ${(r.hora || "").slice(0, 5)})`,
        time: timeAgo,
        icon: "ri-restaurant-2-line",
        color: "bg-amber-50 text-amber-600",
      };
    });

    // 8. Gráfico de ocupación acumulada de los meses del año
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const currentYear = nowMadrid.year;
    const currentMonthIdx = nowMadrid.month - 1;

    const monthCounts = new Array(12).fill(0);
    reservas.forEach((r: any) => {
      if (!r.fecha) return;
      const dt = DateTime.fromISO(r.fecha, { zone: "Europe/Madrid" });
      if (dt.isValid && dt.year === currentYear) {
        monthCounts[dt.month - 1]++;
      }
    });

    const chartData = monthNames.slice(0, currentMonthIdx + 1).map((m, idx) => ({
      month: m,
      citas: monthCounts[idx] || (idx === currentMonthIdx ? reservas.length : 0),
    }));

    return NextResponse.json({
      success: true,
      metrics: {
        totalPatients: totalComensalesHistorico,
        todayAppointments: todayReservas.length,
        todayPax: totalComensalesHoy,
        reconfirmed3h: reconfirmadas3hCount,
        seated: sentadasCount,
        pendingAppointments: pendientesCount,
        completedAppointments: sentadasCount,
        noShowProtectedEuros,
      },
      upcomingAppointments: upcoming,
      recentActivity: activities,
      chartData,
    });
  } catch (error: any) {
    return authErrorResponse(error);
  }
}
