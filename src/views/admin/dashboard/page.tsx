"use client";

import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { ReservaRecord, RestauranteConfig, TurnoServicio } from "@/lib/types";
import { DateTime } from "luxon";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "@/context/RestaurantContext";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { activeLocationId } = useRestaurant();
  const [restaurante, setRestaurante] = useState<RestauranteConfig | null>(null);
  const [reservasHoy, setReservasHoy] = useState<ReservaRecord[]>([]);
  const [turnos, setTurnos] = useState<TurnoServicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("todas");

  const todayStr = DateTime.now().setZone("Europe/Madrid").toISODate()!;
  const todayFormatted = DateTime.now().setZone("Europe/Madrid").setLocale("es").toFormat("cccc, d 'de' LLLL");

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setErrorState(null);

      const [resRest, resTurnos, resReservas] = await Promise.all([
        supabase.from("restaurantes").select("*").eq("id_restaurante", activeLocationId).maybeSingle(),
        supabase.from("turnos_servicio").select("*").eq("id_restaurante", activeLocationId).eq("activo", true),
        supabase
          .from("reservas")
          .select(`
            *,
            mesas:id_mesa (numero_mesa),
            turnos_servicio:id_turno (nombre, tipo)
          `)
          .eq("id_restaurante", activeLocationId)
          .eq("fecha", todayStr)
          .not("estado", "eq", "cancelada")
          .order("hora", { ascending: true }),
      ]);

      if (resRest.data) setRestaurante(resRest.data as RestauranteConfig);
      if (resTurnos.data) setTurnos(resTurnos.data as TurnoServicio[]);
      if (resReservas.data) setReservasHoy(resReservas.data as ReservaRecord[]);
    } catch (err: any) {
      console.error("[Dashboard] Error cargando datos:", err);
      setErrorState("No se pudieron cargar los datos del servicio de hoy. Comprueba la conexión.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    const channel = supabase
      .channel("dashboard-realtime-v3")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservas" },
        () => loadDashboardData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeLocationId]);

  // Métricas del servicio de hoy
  const metrics = useMemo(() => {
    const totalReservas = reservasHoy.length;
    const totalPersonas = reservasHoy.reduce((acc, r) => acc + (r.numero_personas || (r as any).personas || 0), 0);
    const confirmadas = reservasHoy.filter((r) => r.estado === "reconfirmada_3h" || r.estado === "confirmada").length;
    const pendientes = reservasHoy.filter((r) => r.estado === "pendiente" || !r.reconfirmacion_enviada).length;
    const enSala = reservasHoy.filter((r) => r.estado === "sentada").length;

    const aforo = restaurante?.aforo_maximo || 80;
    const porcentajeOcupacion = Math.min(100, Math.round((totalPersonas / aforo) * 100));

    return {
      totalReservas,
      totalPersonas,
      confirmadas,
      pendientes,
      enSala,
      aforo,
      porcentajeOcupacion,
    };
  }, [reservasHoy, restaurante]);

  // Reservas filtradas para la lista principal
  const filteredReservas = useMemo(() => {
    if (filterStatus === "todas") return reservasHoy;
    if (filterStatus === "pendientes") {
      return reservasHoy.filter((r) => r.estado === "pendiente" || !r.reconfirmacion_enviada);
    }
    if (filterStatus === "confirmadas") {
      return reservasHoy.filter((r) => r.estado === "reconfirmada_3h" || r.estado === "confirmada");
    }
    if (filterStatus === "sentada") {
      return reservasHoy.filter((r) => r.estado === "sentada");
    }
    return reservasHoy;
  }, [reservasHoy, filterStatus]);

  // Reservas que requieren atención (ej. pendientes o con alérgenos)
  const reservasConAtencion = useMemo(() => {
    return reservasHoy.filter(
      (r) =>
        r.estado === "pendiente" ||
        (r.notas_alergenos && r.notas_alergenos.trim().length > 0)
    ).slice(0, 4);
  }, [reservasHoy]);

  const handleSentarComensal = async (idReserva?: number) => {
    if (!idReserva) return;
    try {
      await supabase
        .from("reservas")
        .update({ estado: "sentada", updated_at: new Date().toISOString() })
        .eq("id_reserva", idReserva);
      loadDashboardData();
    } catch (err) {
      console.error("Error al sentar:", err);
    }
  };

  return (
    <div className="w-full space-y-8 font-sans">
      {/* 1. Encabezado principal del servicio */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
              Resumen del servicio
            </h1>
          </div>
          <p className="text-sm text-[#52525B] mt-0.5 capitalize">
            {todayFormatted} · {restaurante?.nombre || "Restaurante Piloto"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/sala")}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#18181B] hover:bg-[#F4F4F5] text-sm font-medium transition-colors cursor-pointer"
          >
            Ver plano de sala
          </button>
          <button
            onClick={() => navigate("/admin/reservas?action=nueva")}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            + Nueva reserva
          </button>
        </div>
      </div>

      {/* 2. Métricas del día organizadas sin saturación */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
          <span className="text-xs font-medium text-[#71717A] block">Reservas de hoy</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-[#18181B]">
              {metrics.totalReservas}
            </span>
            <span className="text-sm text-[#71717A]">
              ({metrics.totalPersonas} personas)
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
          <span className="text-xs font-medium text-[#71717A] block">Confirmadas</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-[#15803D]">
              {metrics.confirmadas}
            </span>
            <span className="text-xs text-[#15803D] bg-[#F0FDF4] px-1.5 py-0.5 rounded">
              Llegada segura
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
          <span className="text-xs font-medium text-[#71717A] block">Pendientes de confirmar</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-[#B45309]">
              {metrics.pendientes}
            </span>
            {metrics.pendientes > 0 && (
              <span className="text-xs text-[#B45309] bg-[#FFFBEB] px-1.5 py-0.5 rounded">
                Por revisar
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
          <span className="text-xs font-medium text-[#71717A] block">Ocupación estimada</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-[#18181B]">
              {metrics.porcentajeOcupacion}%
            </span>
            <span className="text-sm text-[#71717A]">
              {metrics.totalPersonas}/{metrics.aforo} plazas
            </span>
          </div>
        </div>
      </div>

      {/* 3. Panel de Próximas Llegadas y Atención */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Lista de Reservas del Servicio (70% ancho) */}
        <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#18181B]">
                Próximas llegadas
              </h2>
              <p className="text-xs text-[#71717A] mt-0.5">
                Organizadas por hora de servicio para recepción y asignación.
              </p>
            </div>

            {/* Filtros sutiles */}
            <div className="flex items-center gap-1.5 bg-[#F4F4F5] p-1 rounded-lg text-xs">
              <button
                onClick={() => setFilterStatus("todas")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "todas"
                    ? "bg-white text-[#18181B] font-medium shadow-xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Todas ({reservasHoy.length})
              </button>
              <button
                onClick={() => setFilterStatus("confirmadas")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "confirmadas"
                    ? "bg-white text-[#18181B] font-medium shadow-xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Confirmadas ({metrics.confirmadas})
              </button>
              <button
                onClick={() => setFilterStatus("pendientes")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "pendientes"
                    ? "bg-white text-[#18181B] font-medium shadow-xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Pendientes ({metrics.pendientes})
              </button>
            </div>
          </div>

          {/* Estados de carga, error y lista */}
          {loading ? (
            <div className="p-12 text-center text-sm text-[#71717A]">
              Cargando reservas del servicio...
            </div>
          ) : errorState ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-[#B91C1C]">{errorState}</p>
              <button
                onClick={loadDashboardData}
                className="px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Reintentar
              </button>
            </div>
          ) : filteredReservas.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-[#52525B]">
                {filterStatus === "todas"
                  ? "No hay reservas registradas para hoy."
                  : "No hay reservas con este filtro para hoy."}
              </p>
              <button
                onClick={() => navigate("/admin/reservas?action=nueva")}
                className="px-3.5 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium hover:bg-[#122C52] cursor-pointer"
              >
                + Crear primera reserva
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {filteredReservas.map((r) => {
                const mesaNumero = r.mesas?.numero_mesa || "Sin mesa";
                const isConfirmada = r.estado === "reconfirmada_3h" || r.estado === "confirmada";
                const isSentada = r.estado === "sentada";

                return (
                  <div
                    key={r.id_reserva}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFA] transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {/* Hora destacada */}
                      <div className="w-14 h-12 bg-[#F4F4F5] rounded-lg flex flex-col items-center justify-center flex-shrink-0 text-[#18181B]">
                        <span className="text-sm font-semibold leading-none">
                          {r.hora.slice(0, 5)}
                        </span>
                        <span className="text-[10px] text-[#71717A] mt-0.5">hora</span>
                      </div>

                      {/* Detalles del comensal */}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-[#18181B]">
                            {r.cliente_nombre}
                          </h3>
                          <span className="text-xs text-[#71717A]">
                            · {r.numero_personas || (r as any).personas || 2} personas
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#52525B] mt-1">
                          <span className="font-medium text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded">
                            {mesaNumero}
                          </span>
                          <span>{r.cliente_telefono}</span>
                          {r.notas_alergenos && (
                            <span className="text-[#B45309] bg-[#FFFBEB] px-1.5 py-0.5 rounded">
                              Nota: {r.notas_alergenos}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Estado y Acción */}
                    <div className="flex items-center gap-2.5 self-end sm:self-center">
                      <span
                        className={`text-xs px-2.5 py-1 rounded font-medium ${
                          isSentada
                            ? "bg-[#F0FDF4] text-[#15803D]"
                            : isConfirmada
                            ? "bg-[#F0FDF4] text-[#15803D]"
                            : "bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        {isSentada
                          ? "En sala"
                          : isConfirmada
                          ? "Confirmada"
                          : "Pendiente"}
                      </span>

                      {!isSentada && (
                        <button
                          onClick={() => handleSentarComensal(r.id_reserva)}
                          className="px-3 py-1 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                        >
                          Sentar
                        </button>
                      )}

                      <button
                        onClick={() => navigate(`/admin/chat?phone=${encodeURIComponent(r.cliente_telefono)}`)}
                        className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#183B6B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                        title="Ver chat de WhatsApp"
                      >
                        <i className="ri-whatsapp-line text-sm"></i>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna Derecha: Acciones pendientes y turnos (30% ancho) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Tarjeta de Reservas que requieren atención */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#18181B]">
              Requieren atención
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Confirmaciones pendientes o peticiones especiales.
            </p>

            <div className="mt-4 divide-y divide-[#E5E7EB]">
              {reservasConAtencion.length === 0 ? (
                <p className="text-xs text-[#71717A] py-3">
                  No hay reservas pendientes de revisión en este turno.
                </p>
              ) : (
                reservasConAtencion.map((r) => (
                  <div key={r.id_reserva} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#18181B]">
                        {r.cliente_nombre} ({r.hora.slice(0, 5)}h)
                      </span>
                      <span className="text-[#B45309] font-medium">
                        {r.estado === "pendiente" ? "Sin confirmar" : "Alérgenos"}
                      </span>
                    </div>
                    {r.notas_alergenos && (
                      <p className="text-xs text-[#71717A]">{r.notas_alergenos}</p>
                    )}
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/admin/chat?phone=${encodeURIComponent(r.cliente_telefono)}`)}
                        className="text-xs text-[#183B6B] hover:underline font-medium cursor-pointer"
                      >
                        Enviar recordatorio WhatsApp
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Turnos de Servicio */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#18181B]">
              Turnos configurados
            </h3>
            <div className="mt-3 space-y-2 text-xs text-[#52525B]">
              {turnos.length === 0 ? (
                <p className="text-[#71717A]">No hay turnos activos.</p>
              ) : (
                turnos.map((t) => (
                  <div
                    key={t.id_turno}
                    className="flex items-center justify-between py-1.5 border-b border-[#F4F4F5] last:border-b-0"
                  >
                    <span className="font-medium text-[#18181B]">{t.nombre}</span>
                    <span className="text-[#71717A]">
                      {t.hora_inicio?.slice(0, 5)} - {t.hora_fin?.slice(0, 5)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
