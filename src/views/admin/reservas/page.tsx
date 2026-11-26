"use client";

import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { ReservaRecord, TurnoServicio, MesaRestaurante } from "@/lib/types";
import { DateTime } from "luxon";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useRestaurant } from "@/context/RestaurantContext";

export default function ReservasPage() {
  const navigate = useNavigate();
  const { activeLocationId } = useRestaurant();
  const [searchParams] = useSearchParams();
  const [reservas, setReservas] = useState<ReservaRecord[]>([]);
  const [turnos, setTurnos] = useState<TurnoServicio[]>([]);
  const [mesas, setMesas] = useState<MesaRestaurante[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);

  // Filtros
  const [selectedDate, setSelectedDate] = useState<string>(
    DateTime.now().setZone("Europe/Madrid").toISODate()!
  );
  const [filterTurnoId, setFilterTurnoId] = useState<string>("all");
  const [filterEstado, setFilterEstado] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get("q") || "");

  // Modal Nueva Reserva
  const [showModal, setShowModal] = useState(searchParams.get("action") === "nueva");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    clienteNombre: "",
    clienteTelefono: "",
    clienteEmail: "",
    fecha: DateTime.now().setZone("Europe/Madrid").toISODate()!,
    hora: "14:00",
    numeroPersonas: 2,
    idTurno: 1,
    idMesa: 1,
    zonaPreferida: "Salón Principal",
    notasAlergenos: "",
  });

  const loadReservas = async () => {
    try {
      setLoading(true);
      setErrorState(null);

      const [resTurnos, resMesas, resReservas] = await Promise.all([
        supabase.from("turnos_servicio").select("*").eq("id_restaurante", activeLocationId).eq("activo", true),
        supabase.from("mesas").select("*").eq("id_restaurante", activeLocationId).eq("activa", true),
        supabase
          .from("reservas")
          .select(`
            *,
            mesas:id_mesa (numero_mesa, capacidad_maxima),
            turnos_servicio:id_turno (nombre, tipo, hora_inicio, hora_fin)
          `)
          .eq("id_restaurante", activeLocationId)
          .eq("fecha", selectedDate)
          .order("hora", { ascending: true }),
      ]);

      if (resTurnos.data) {
        setTurnos(resTurnos.data);
        if (resTurnos.data.length > 0 && formData.idTurno === 1) {
          setFormData((prev) => ({ ...prev, idTurno: resTurnos.data[0].id_turno }));
        }
      }
      if (resMesas.data) {
        setMesas(resMesas.data);
        if (resMesas.data.length > 0 && formData.idMesa === 1) {
          setFormData((prev) => ({ ...prev, idMesa: resMesas.data[0].id_mesa }));
        }
      }
      if (resReservas.data) setReservas(resReservas.data as ReservaRecord[]);
    } catch (err: any) {
      console.error("[Reservas] Error cargando reservas:", err);
      setErrorState("No se pudieron cargar las reservas para esta fecha.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservas();

    const channel = supabase
      .channel("reservas-realtime-v3")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservas" },
        () => loadReservas()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedDate, activeLocationId]);

  // Filtrado reactivo
  const filteredReservas = useMemo(() => {
    return reservas.filter((r) => {
      const matchTurno =
        filterTurnoId === "all" || String(r.id_turno) === filterTurnoId;
      const matchEstado =
        filterEstado === "all" || r.estado === filterEstado;
      const matchSearch =
        !searchTerm ||
        r.cliente_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.cliente_telefono.includes(searchTerm) ||
        (r.mesas?.numero_mesa && r.mesas.numero_mesa.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchTurno && matchEstado && matchSearch;
    });
  }, [reservas, filterTurnoId, filterEstado, searchTerm]);

  // Resumen del día
  const summary = useMemo(() => {
    const totalPax = reservas.reduce((acc, r) => acc + (r.numero_personas || (r as any).personas || 0), 0);
    const confirmadas = reservas.filter((r) => r.estado === "reconfirmada_3h" || r.estado === "confirmada").length;
    const sentadas = reservas.filter((r) => r.estado === "sentada").length;
    const canceladas = reservas.filter((r) => r.estado === "cancelada").length;
    const pendientes = reservas.filter((r) => r.estado === "pendiente" || !r.reconfirmacion_enviada).length;
    return { totalPax, confirmadas, sentadas, canceladas, pendientes, total: reservas.length };
  }, [reservas]);

  const handleUpdateEstado = async (idReserva: number, nuevoEstado: string) => {
    try {
      await supabase
        .from("reservas")
        .update({
          estado: nuevoEstado,
          updated_at: new Date().toISOString(),
        })
        .eq("id_reserva", idReserva);

      await loadReservas();
    } catch (err) {
      console.error("Error actualizando estado:", err);
    }
  };

  const handleCrearReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase.from("reservas").insert({
        id_restaurante: activeLocationId,
        cliente_nombre: formData.clienteNombre,
        cliente_telefono: formData.clienteTelefono,
        cliente_email: formData.clienteEmail || null,
        fecha: formData.fecha,
        hora: `${formData.hora}:00`,
        numero_personas: Number(formData.numeroPersonas),
        id_turno: Number(formData.idTurno),
        id_mesa: Number(formData.idMesa),
        zona_preferida: formData.zonaPreferida,
        notas_alergenos: formData.notasAlergenos || null,
        estado: "confirmada",
        origen: "portal_web",
        reconfirmacion_enviada: false,
      });

      if (!error) {
        setShowModal(false);
        setFormData({
          clienteNombre: "",
          clienteTelefono: "",
          clienteEmail: "",
          fecha: selectedDate,
          hora: "14:00",
          numeroPersonas: 2,
          idTurno: turnos[0]?.id_turno || 1,
          idMesa: mesas[0]?.id_mesa || 1,
          zonaPreferida: "Salón Principal",
          notasAlergenos: "",
        });
        await loadReservas();
      } else {
        alert("No se pudo crear la reserva: " + error.message);
      }
    } catch (err) {
      console.error("Error creando reserva:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6 font-sans">
      {/* 1. Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Libro de reservas
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Listado completo de reservas, estado de confirmación y asignación de mesas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Selector de fecha */}
          <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm">
            <i className="ri-calendar-line text-[#71717A]"></i>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-[#18181B] font-medium focus:outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <i className="ri-add-line text-base"></i>
            <span>Nueva reserva</span>
          </button>
        </div>
      </div>

      {/* 2. Cifras de resumen del día */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Total reservas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-semibold text-[#18181B]">{summary.total}</span>
            <span className="text-xs text-[#71717A]">({summary.totalPax} personas)</span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Confirmadas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-semibold text-[#15803D]">{summary.confirmadas}</span>
            <span className="text-xs text-[#15803D]">asistencia validada</span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">En sala ahora</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-semibold text-[#183B6B]">{summary.sentadas}</span>
            <span className="text-xs text-[#71717A]">mesas sentadas</span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Canceladas / Liberadas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-semibold text-[#71717A]">{summary.canceladas}</span>
            <span className="text-xs text-[#71717A]">huecos liberados</span>
          </div>
        </div>
      </div>

      {/* 3. Barra de búsqueda y filtros agrupados */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm">
        <div className="relative flex-1 max-w-md">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm"></i>
          <input
            type="text"
            placeholder="Buscar por cliente, teléfono o mesa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg pl-8 pr-3 py-1.5 text-sm text-[#18181B] placeholder-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#183B6B]"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Turno */}
          <select
            value={filterTurnoId}
            onChange={(e) => setFilterTurnoId(e.target.value)}
            className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm text-[#18181B] focus:outline-none focus:border-[#183B6B] cursor-pointer"
          >
            <option value="all">Todos los turnos</option>
            {turnos.map((t) => (
              <option key={t.id_turno} value={String(t.id_turno)}>
                {t.nombre} ({t.hora_inicio?.slice(0, 5)}h)
              </option>
            ))}
          </select>

          {/* Estado */}
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm text-[#18181B] focus:outline-none focus:border-[#183B6B] cursor-pointer"
          >
            <option value="all">Todos los estados</option>
            <option value="reconfirmada_3h">Confirmada (3h antes)</option>
            <option value="confirmada">Confirmada</option>
            <option value="sentada">En sala</option>
            <option value="finalizada">Finalizada</option>
            <option value="cancelada">Cancelada / Liberada</option>
          </select>

          {(searchTerm || filterTurnoId !== "all" || filterEstado !== "all") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterTurnoId("all");
                setFilterEstado("all");
              }}
              className="text-xs text-[#71717A] hover:text-[#18181B] underline cursor-pointer ml-1"
            >
              Restablecer
            </button>
          )}
        </div>
      </div>

      {/* 4. Tabla de reservas legible y espaciosa */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#71717A] text-xs font-medium">
              <tr>
                <th className="py-3 px-4 font-medium">Hora</th>
                <th className="py-3 px-4 font-medium">Cliente</th>
                <th className="py-3 px-4 font-medium">Personas</th>
                <th className="py-3 px-4 font-medium">Mesa / Zona</th>
                <th className="py-3 px-4 font-medium">Turno</th>
                <th className="py-3 px-4 font-medium">Estado</th>
                <th className="py-3 px-4 font-medium">Notas</th>
                <th className="py-3 px-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-[#71717A]">
                    Cargando reservas del restaurante...
                  </td>
                </tr>
              ) : errorState ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-[#B91C1C]">
                    {errorState}
                  </td>
                </tr>
              ) : filteredReservas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center space-y-3">
                    <p className="text-sm text-[#52525B]">
                      {searchTerm || filterTurnoId !== "all" || filterEstado !== "all"
                        ? "No hay reservas que coincidan con estos filtros."
                        : `No hay reservas programadas para el ${selectedDate}.`}
                    </p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium hover:bg-[#122C52] cursor-pointer"
                    >
                      + Crear reserva
                    </button>
                  </td>
                </tr>
              ) : (
                filteredReservas.map((res) => {
                  const isSentada = res.estado === "sentada";
                  const isCancelada = res.estado === "cancelada";
                  const isConfirmada = res.estado === "reconfirmada_3h" || res.estado === "confirmada";

                  // Señal discreta con texto
                  let estadoColor = "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]";
                  let estadoTexto = "Pendiente";
                  let estadoDot = "bg-[#D97706]";

                  if (isSentada) {
                    estadoColor = "text-[#1E40AF] bg-[#EFF6FF] border-[#BFDBFE]";
                    estadoTexto = "En sala";
                    estadoDot = "bg-[#2563EB]";
                  } else if (isConfirmada) {
                    estadoColor = "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]";
                    estadoTexto = res.estado === "reconfirmada_3h" ? "Confirmada (3h)" : "Confirmada";
                    estadoDot = "bg-[#16A34A]";
                  } else if (isCancelada) {
                    estadoColor = "text-[#71717A] bg-[#F4F4F5] border-[#E4E4E7]";
                    estadoTexto = "Cancelada";
                    estadoDot = "bg-[#A1A1AA]";
                  }

                  return (
                    <tr
                      key={res.id_reserva}
                      className="hover:bg-[#F9FAFB] transition-colors"
                    >
                      {/* Hora */}
                      <td className="py-3 px-4 font-semibold text-[#18181B] whitespace-nowrap">
                        {res.hora.slice(0, 5)} h
                      </td>

                      {/* Cliente */}
                      <td className="py-3 px-4">
                        <span className="font-medium text-[#18181B] block">
                          {res.cliente_nombre}
                        </span>
                        <span className="text-xs text-[#71717A] font-mono">
                          {res.cliente_telefono}
                        </span>
                      </td>

                      {/* Personas */}
                      <td className="py-3 px-4 font-medium text-[#18181B]">
                        {res.numero_personas || (res as any).personas || 2} pax
                      </td>

                      {/* Mesa */}
                      <td className="py-3 px-4">
                        <span className="font-medium text-[#18181B]">
                          {res.mesas?.numero_mesa || "Sin asignar"}
                        </span>
                        <span className="text-xs text-[#71717A] block">
                          {res.zona_preferida || "Salón"}
                        </span>
                      </td>

                      {/* Turno */}
                      <td className="py-3 px-4 text-[#52525B]">
                        {res.turnos_servicio?.nombre || "Comida"}
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${estadoColor}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${estadoDot}`}></span>
                          {estadoTexto}
                        </span>
                      </td>

                      {/* Notas */}
                      <td className="py-3 px-4 text-xs text-[#71717A] max-w-[180px] truncate">
                        {res.notas_alergenos || "—"}
                      </td>

                      {/* Acciones */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isSentada && !isCancelada && (
                            <button
                              onClick={() => handleUpdateEstado(res.id_reserva!, "sentada")}
                              className="px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#18181B] cursor-pointer"
                            >
                              Sentar
                            </button>
                          )}

                          {isSentada && (
                            <button
                              onClick={() => handleUpdateEstado(res.id_reserva!, "finalizada")}
                              className="px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#18181B] cursor-pointer"
                            >
                              Cobrar
                            </button>
                          )}

                          {!isCancelada && (
                            <button
                              onClick={() => handleUpdateEstado(res.id_reserva!, "cancelada")}
                              className="px-2 py-1 rounded-md text-xs text-[#71717A] hover:text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                              title="Cancelar reserva"
                            >
                              Liberar
                            </button>
                          )}

                          <button
                            onClick={() => navigate(`/admin/chat?phone=${encodeURIComponent(res.cliente_telefono)}`)}
                            className="p-1 rounded-md text-[#52525B] hover:text-[#183B6B] hover:bg-[#F4F4F5] cursor-pointer"
                            title="Chat WhatsApp"
                          >
                            <i className="ri-whatsapp-line text-sm"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Modal Nueva Reserva */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h3 className="text-base font-semibold text-[#18181B]">
                Nueva reserva manual
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#71717A] hover:text-[#18181B] cursor-pointer"
                aria-label="Cerrar modal"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleCrearReserva} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Nombre comensal:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Marcos Ramos"
                    value={formData.clienteNombre}
                    onChange={(e) => setFormData({ ...formData, clienteNombre: e.target.value })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  />
                </div>
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Teléfono WhatsApp:</label>
                  <input
                    type="tel"
                    required
                    placeholder="+34 600 000 000"
                    value={formData.clienteTelefono}
                    onChange={(e) => setFormData({ ...formData, clienteTelefono: e.target.value })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Fecha:</label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  />
                </div>
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Hora:</label>
                  <input
                    type="time"
                    required
                    value={formData.hora}
                    onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  />
                </div>
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Comensales:</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={formData.numeroPersonas}
                    onChange={(e) => setFormData({ ...formData, numeroPersonas: Number(e.target.value) })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Turno de servicio:</label>
                  <select
                    value={formData.idTurno}
                    onChange={(e) => setFormData({ ...formData, idTurno: Number(e.target.value) })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  >
                    {turnos.map((t) => (
                      <option key={t.id_turno} value={t.id_turno}>
                        {t.nombre} ({t.hora_inicio.slice(0, 5)}h)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#18181B] font-medium text-xs mb-1">Mesa asignada:</label>
                  <select
                    value={formData.idMesa}
                    onChange={(e) => setFormData({ ...formData, idMesa: Number(e.target.value) })}
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                  >
                    {mesas.map((m) => (
                      <option key={m.id_mesa} value={m.id_mesa}>
                        {m.numero_mesa} ({m.capacidad_minima}-{m.capacidad_maxima} pax)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#18181B] font-medium text-xs mb-1">Notas especiales o alérgenos:</label>
                <input
                  type="text"
                  placeholder="Ej. Celíaco, trona para bebé, aniversario..."
                  value={formData.notasAlergenos}
                  onChange={(e) => setFormData({ ...formData, notasAlergenos: e.target.value })}
                  className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#18181B] focus:outline-none focus:bg-white focus:border-[#183B6B]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Confirmar reserva"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
