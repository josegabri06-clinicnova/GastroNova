"use client";

import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { MesaRestaurante, ZonaRestaurante, TurnoServicio, ReservaRecord } from "@/lib/types";
import { DateTime } from "luxon";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "@/context/RestaurantContext";

export default function PlanoSalaPage() {
  const navigate = useNavigate();
  const { activeLocationId } = useRestaurant();
  const [zonas, setZonas] = useState<ZonaRestaurante[]>([]);
  const [mesas, setMesas] = useState<MesaRestaurante[]>([]);
  const [turnos, setTurnos] = useState<TurnoServicio[]>([]);
  const [reservas, setReservas] = useState<ReservaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);

  // Filtros de sala
  const [selectedZonaId, setSelectedZonaId] = useState<number>(1);
  const [selectedTurnoId, setSelectedTurnoId] = useState<number>(1);
  const [selectedDate, setSelectedDate] = useState<string>(
    DateTime.now().setZone("Europe/Madrid").toISODate()!
  );
  const [viewMode, setViewMode] = useState<"perspectiva" | "cenital">("perspectiva");
  const [searchQuery, setSearchQuery] = useState("");

  // Mesa seleccionada en Drawer
  const [selectedMesa, setSelectedMesa] = useState<MesaRestaurante | null>(null);
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
    clienteNombre: "",
    clienteTelefono: "",
    personas: 2,
    notas: "",
  });

  const loadSalaData = async () => {
    try {
      setLoading(true);
      setErrorState(null);

      const [zonasRes, mesasRes, turnosRes, reservasRes] = await Promise.all([
        supabase.from("zonas").select("*").eq("id_restaurante", activeLocationId).eq("activa", true),
        supabase.from("mesas").select("*").eq("id_restaurante", activeLocationId).eq("activa", true).order("id_mesa", { ascending: true }),
        supabase.from("turnos_servicio").select("*").eq("id_restaurante", activeLocationId).eq("activo", true),
        supabase
          .from("reservas")
          .select("*")
          .eq("id_restaurante", activeLocationId)
          .eq("fecha", selectedDate)
          .not("estado", "eq", "cancelada"),
      ]);

      if (zonasRes.data && zonasRes.data.length > 0) {
        setZonas(zonasRes.data);
        if (!selectedZonaId) setSelectedZonaId(zonasRes.data[0].id_zona);
      }
      if (mesasRes.data && mesasRes.data.length > 0) setMesas(mesasRes.data);
      if (turnosRes.data && turnosRes.data.length > 0) {
        setTurnos(turnosRes.data);
        if (!selectedTurnoId) setSelectedTurnoId(turnosRes.data[0].id_turno);
      }
      if (reservasRes.data) setReservas(reservasRes.data as ReservaRecord[]);
    } catch (err: any) {
      console.error("[PlanoSala] Error cargando datos:", err);
      setErrorState("No se pudo cargar el plano de sala. Comprueba la conexión.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalaData();

    const channel = supabase
      .channel("sala-realtime-v4")
      .on("postgres_changes", { event: "*", schema: "public", table: "reservas" }, () => {
        loadSalaData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedDate, activeLocationId]);

  // Mapa de reservas por id_mesa para el turno seleccionado
  const reservaPorMesa = useMemo(() => {
    const map = new Map<number, ReservaRecord>();
    for (const r of reservas) {
      if (r.id_mesa && (r.id_turno === selectedTurnoId || !r.id_turno)) {
        map.set(r.id_mesa, r);
      }
    }
    return map;
  }, [reservas, selectedTurnoId]);

  // Mesas filtradas por zona y búsqueda
  const mesasZona = useMemo(() => {
    return mesas.filter((m) => {
      const matchZona = !m.id_zona || m.id_zona === selectedZonaId;
      if (!matchZona) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const res = reservaPorMesa.get(m.id_mesa);
      return (
        m.numero_mesa.toLowerCase().includes(q) ||
        res?.cliente_nombre?.toLowerCase().includes(q) ||
        res?.cliente_telefono?.includes(q)
      );
    });
  }, [mesas, selectedZonaId, searchQuery, reservaPorMesa]);

  const activeReserva = selectedMesa ? reservaPorMesa.get(selectedMesa.id_mesa) : null;

  const handleCambiarEstado = async (nuevoEstado: string) => {
    if (!activeReserva?.id_reserva) return;
    try {
      await supabase
        .from("reservas")
        .update({ estado: nuevoEstado, updated_at: new Date().toISOString() })
        .eq("id_reserva", activeReserva.id_reserva);
      await loadSalaData();
    } catch (err) {
      console.error("Error cambiando estado:", err);
    }
  };

  const handleLiberarMesa = async () => {
    if (!activeReserva?.id_reserva) return;
    try {
      await supabase
        .from("reservas")
        .update({ estado: "cancelada", updated_at: new Date().toISOString() })
        .eq("id_reserva", activeReserva.id_reserva);
      setSelectedMesa(null);
      await loadSalaData();
    } catch (err) {
      console.error("Error liberando mesa:", err);
    }
  };

  const handleCrearWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMesa) return;

    try {
      const nowMadrid = DateTime.now().setZone("Europe/Madrid");
      const horaActual = nowMadrid.toFormat("HH:mm:ss");

      await supabase.from("reservas").insert({
        id_restaurante: activeLocationId,
        id_mesa: selectedMesa.id_mesa,
        id_turno: selectedTurnoId,
        cliente_nombre: walkInForm.clienteNombre || "Cliente de paso",
        cliente_telefono: walkInForm.clienteTelefono || "+34000000000",
        fecha: selectedDate,
        hora: horaActual,
        numero_personas: walkInForm.personas,
        estado: "sentada",
        origen: "walk_in",
        notas_alergenos: walkInForm.notas || null,
        reconfirmacion_enviada: false,
      });

      setShowWalkInModal(false);
      setWalkInForm({ clienteNombre: "", clienteTelefono: "", personas: 2, notas: "" });
      await loadSalaData();
    } catch (err) {
      console.error("Error creando walk-in:", err);
    }
  };

  // Métricas del plano
  const stats = useMemo(() => {
    let libres = 0;
    let reservadas = 0;
    let confirmadas = 0;
    let sentadas = 0;

    for (const m of mesasZona) {
      const res = reservaPorMesa.get(m.id_mesa);
      if (!res) {
        libres++;
      } else if (res.estado === "sentada") {
        sentadas++;
      } else if (res.estado === "reconfirmada_3h" || res.estado === "confirmada") {
        confirmadas++;
      } else {
        reservadas++;
      }
    }

    const total = mesasZona.length;
    const ocupadas = sentadas + reservadas + confirmadas;
    const ocupacion = total > 0 ? Math.round((ocupadas / total) * 100) : 0;
    return { libres, reservadas, confirmadas, sentadas, ocupacion, total };
  }, [mesasZona, reservaPorMesa]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 bg-[#FBFBFA] text-[#18181B] font-sans">
      {/* 1. Encabezado de sala y controles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Plano de sala
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Estado de las mesas, ocupación del turno y asignación directa.
          </p>
        </div>

        {/* Controles de fecha, turno y vista */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Fecha */}
          <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm">
            <i className="ri-calendar-line text-[#71717A]"></i>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-[#18181B] font-medium focus:outline-none cursor-pointer"
            />
          </div>

          {/* Turnos */}
          <div className="flex items-center bg-white border border-[#E5E7EB] p-1 rounded-lg text-xs">
            {turnos.map((t) => (
              <button
                key={t.id_turno}
                onClick={() => setSelectedTurnoId(t.id_turno)}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  selectedTurnoId === t.id_turno
                    ? "bg-[#183B6B] text-white font-medium"
                    : "text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                {t.nombre}
              </button>
            ))}
          </div>

          {/* Selector de visualización (Perspectiva vs Cenital) */}
          <div className="flex items-center bg-white border border-[#E5E7EB] p-1 rounded-lg text-xs">
            <button
              onClick={() => setViewMode("perspectiva")}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "perspectiva"
                  ? "bg-[#F4F4F5] text-[#18181B] font-medium"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              Perspectiva
            </button>
            <button
              onClick={() => setViewMode("cenital")}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "cenital"
                  ? "bg-[#F4F4F5] text-[#18181B] font-medium"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              Cenital
            </button>
          </div>

          <button
            onClick={loadSalaData}
            title="Actualizar datos"
            className="p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            aria-label="Actualizar"
          >
            <i className={`ri-refresh-line text-sm ${loading ? "animate-spin" : ""}`}></i>
          </button>
        </div>
      </div>

      {/* 2. Barra de Zonas y Cifras de Ocupación */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3.5 border-b border-[#E5E7EB]">
        {/* Selector de Zonas */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#71717A] uppercase tracking-wider mr-1">
            Zona:
          </span>
          {zonas.map((z) => (
            <button
              key={z.id_zona}
              onClick={() => setSelectedZonaId(z.id_zona)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedZonaId === z.id_zona
                  ? "bg-[#18181B] text-white"
                  : "bg-white text-[#52525B] hover:text-[#18181B] border border-[#E5E7EB]"
              }`}
            >
              {z.nombre}
            </button>
          ))}
        </div>

        {/* Métricas discretas del turno */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#52525B]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Libres:</span>
            <strong className="text-[#18181B]">{stats.libres}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#183B6B]"></span>
            <span>Confirmadas:</span>
            <strong className="text-[#18181B]">{stats.confirmadas}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            <span>En sala:</span>
            <strong className="text-[#18181B]">{stats.sentadas}</strong>
          </div>
          <div className="pl-3 border-l border-[#E5E7EB]">
            <span>Ocupación:</span>
            <strong className="text-[#18181B] ml-1">{stats.ocupacion}%</strong>
          </div>
        </div>
      </div>

      {/* 3. Espacio de Trabajo del Plano de Mesas */}
      <div className="mt-6">
        {loading ? (
          <div className="p-16 text-center text-sm text-[#71717A] bg-white rounded-xl border border-[#E5E7EB]">
            Cargando plano de mesas...
          </div>
        ) : errorState ? (
          <div className="p-12 text-center text-sm text-[#B91C1C] bg-white rounded-xl border border-[#E5E7EB] space-y-3">
            <p>{errorState}</p>
            <button
              onClick={loadSalaData}
              className="px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B]"
            >
              Reintentar
            </button>
          </div>
        ) : mesasZona.length === 0 ? (
          <div className="p-16 text-center text-sm text-[#52525B] bg-white rounded-xl border border-[#E5E7EB] space-y-3">
            <p className="font-medium text-[#18181B]">No hay mesas configuradas en esta zona.</p>
            <p className="text-xs text-[#71717A] max-w-sm mx-auto">
              Puedes añadir mesas a esta zona o gestionar la configuración del restaurante.
            </p>
            <button
              onClick={() => navigate("/admin/configuracion")}
              className="px-3.5 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium hover:bg-[#122C52]"
            >
              Configurar mesas
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 transition-all duration-200 ${
              viewMode === "perspectiva" ? "perspective-[1200px]" : ""
            }`}
          >
            {mesasZona.map((mesa) => {
              const reserva = reservaPorMesa.get(mesa.id_mesa);
              const isSelected = selectedMesa?.id_mesa === mesa.id_mesa;

              let statusBorder = "border-[#E5E7EB]";
              let statusLabel = "Libre";
              let statusBadgeColor = "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]";

              if (reserva) {
                if (reserva.estado === "sentada") {
                  statusBorder = "border-[#93C5FD]";
                  statusLabel = "En sala";
                  statusBadgeColor = "text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]";
                } else if (reserva.estado === "reconfirmada_3h" || reserva.estado === "confirmada") {
                  statusBorder = "border-[#BBF7D0]";
                  statusLabel = "Confirmada";
                  statusBadgeColor = "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]";
                } else {
                  statusBorder = "border-[#FDE68A]";
                  statusLabel = "Pendiente";
                  statusBadgeColor = "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]";
                }
              }

              return (
                <div
                  key={mesa.id_mesa}
                  onClick={() => setSelectedMesa(mesa)}
                  className={`bg-white rounded-xl p-4 border transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[145px] hover:border-[#183B6B] ${statusBorder} ${
                    isSelected ? "ring-2 ring-[#183B6B]" : ""
                  }`}
                  style={{
                    transform:
                      viewMode === "perspectiva"
                        ? "rotateX(4deg) rotateY(-2deg)"
                        : "none",
                  }}
                >
                  {/* Encabezado Mesa */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">
                        {mesa.numero_mesa}
                      </p>
                      <p className="text-xs text-[#71717A]">
                        {mesa.capacidad_minima}-{mesa.capacidad_maxima} comensales
                      </p>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium border ${statusBadgeColor}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {/* Detalle Reserva */}
                  <div className="my-2">
                    {reserva ? (
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-[#18181B] truncate">
                          {reserva.cliente_nombre}
                        </p>
                        <p className="text-xs text-[#52525B]">
                          {reserva.hora.slice(0, 5)} h · {reserva.numero_personas || (reserva as any).personas || 2} personas
                        </p>
                        {reserva.notas_alergenos && (
                          <p className="text-xs text-[#B45309] truncate">
                            Nota: {reserva.notas_alergenos}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#71717A] py-1">
                        Mesa disponible
                      </p>
                    )}
                  </div>

                  {/* Pie de tarjeta */}
                  <div className="pt-2 border-t border-[#F4F4F5] flex items-center justify-between text-xs text-[#71717A]">
                    <span>{reserva ? "Asignada" : "Sin asignar"}</span>
                    <span className="text-[#183B6B] font-medium hover:underline flex items-center gap-0.5">
                      Ver mesa
                      <i className="ri-arrow-right-s-line text-sm"></i>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Slide-Over Lateral de Inspección y Gestión de Mesa */}
      {selectedMesa && (
        <aside className="fixed right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-[#E5E7EB] shadow-xl z-50 p-6 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header Drawer */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
              <div>
                <h2 className="text-base font-semibold text-[#18181B]">
                  {selectedMesa.numero_mesa}
                </h2>
                <p className="text-xs text-[#71717A]">
                  Capacidad: {selectedMesa.capacidad_minima} a {selectedMesa.capacidad_maxima} comensales
                </p>
              </div>
              <button
                onClick={() => setSelectedMesa(null)}
                className="w-8 h-8 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Cerrar panel"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            {/* Contenido de la Reserva */}
            <div className="py-5 space-y-4 text-sm">
              {activeReserva ? (
                <div className="space-y-4">
                  <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Reserva del turno
                      </span>
                      <span className="text-xs font-medium text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                        {activeReserva.estado === "reconfirmada_3h" ? "Confirmada (3h)" : activeReserva.estado}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-[#18181B]">
                        {activeReserva.cliente_nombre}
                      </h3>
                      <p className="text-xs text-[#52525B] mt-0.5">
                        {activeReserva.cliente_telefono}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E5E7EB] text-xs">
                      <div>
                        <span className="text-[#71717A] block">Hora pase:</span>
                        <span className="font-semibold text-[#18181B] text-sm">
                          {activeReserva.hora.slice(0, 5)} h
                        </span>
                      </div>
                      <div>
                        <span className="text-[#71717A] block">Comensales:</span>
                        <span className="font-semibold text-[#18181B] text-sm">
                          {activeReserva.numero_personas || (activeReserva as any).personas || 2} personas
                        </span>
                      </div>
                    </div>

                    {activeReserva.notas_alergenos && (
                      <div className="text-xs bg-[#FFFBEB] border border-[#FDE68A] p-2.5 rounded-lg text-[#B45309]">
                        <strong>Nota:</strong> {activeReserva.notas_alergenos}
                      </div>
                    )}
                  </div>

                  {/* Acciones de Sala */}
                  <div className="space-y-2 pt-2">
                    {activeReserva.estado !== "sentada" && (
                      <button
                        onClick={() => handleCambiarEstado("sentada")}
                        className="w-full py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        Marcar como sentados
                      </button>
                    )}

                    <button
                      onClick={() => handleCambiarEstado("finalizada")}
                      className="w-full py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#18181B] transition-colors cursor-pointer"
                    >
                      Finalizar servicio / Cobrar
                    </button>

                    <button
                      onClick={handleLiberarMesa}
                      className="w-full py-2 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      Liberar mesa
                    </button>
                  </div>
                </div>
              ) : (
                /* Mesa Libre: Walk-in */
                <div className="p-6 text-center space-y-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                  <p className="font-medium text-[#18181B] text-sm">Mesa libre</p>
                  <p className="text-xs text-[#71717A]">
                    Esta mesa no tiene reserva en este turno. Puedes asignar clientes de paso directamente.
                  </p>
                  <button
                    onClick={() => setShowWalkInModal(true)}
                    className="w-full py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Sentar comensales de paso
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB] text-xs text-[#71717A] flex items-center justify-between">
            <span>Restaurante Piloto</span>
            <span className="text-emerald-600 font-medium">Servicio activo</span>
          </div>
        </aside>
      )}

      {/* 5. Modal Walk-In */}
      {showWalkInModal && selectedMesa && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h3 className="text-base font-semibold text-[#18181B]">
                Sentar en {selectedMesa.numero_mesa}
              </h3>
              <button
                onClick={() => setShowWalkInModal(false)}
                className="text-[#71717A] hover:text-[#18181B] cursor-pointer"
                aria-label="Cerrar"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            <form onSubmit={handleCrearWalkIn} className="space-y-4 text-sm">
              <div>
                <label className="block text-[#18181B] font-medium text-xs mb-1">
                  Nombre del comensal:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Laura Méndez"
                  value={walkInForm.clienteNombre}
                  onChange={(e) => setWalkInForm({ ...walkInForm, clienteNombre: e.target.value })}
                  className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                />
              </div>

              <div>
                <label className="block text-[#18181B] font-medium text-xs mb-1">
                  Número de comensales:
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedMesa.capacidad_maxima}
                  required
                  value={walkInForm.personas}
                  onChange={(e) => setWalkInForm({ ...walkInForm, personas: Number(e.target.value) })}
                  className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-medium"
                >
                  Sentar ahora
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
