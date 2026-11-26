"use client";

import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { ReservaRecord, RestauranteConfig, TurnoServicio } from "@/lib/types";
import { DateTime } from "luxon";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "@/context/RestaurantContext";
import {
  docTotal,
  money,
  taxBreakdown,
} from "@/lib/albaranes/calculations";

type FinanceWindow = "month" | "30d" | "all";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { activeLocationId, activeLocation, ops, aiQuota } = useRestaurant();
  const [restaurante, setRestaurante] = useState<RestauranteConfig | null>(null);
  const [reservasHoy, setReservasHoy] = useState<ReservaRecord[]>([]);
  const [turnos, setTurnos] = useState<TurnoServicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("todas");
  const [finWindow, setFinWindow] = useState<FinanceWindow>("month");

  const todayStr = DateTime.now().setZone("Europe/Madrid").toISODate()!;
  const currentMonthPrefix = todayStr.slice(0, 7);
  const last30Str = DateTime.now().setZone("Europe/Madrid").minus({ days: 30 }).toISODate()!;
  const todayFormatted = DateTime.now()
    .setZone("Europe/Madrid")
    .setLocale("es")
    .toFormat("cccc, d 'de' LLLL");

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setErrorState(null);

      const [resRest, resTurnos, resReservas] = await Promise.all([
        supabase
          .from("restaurantes")
          .select("*")
          .eq("id_restaurante", activeLocationId)
          .maybeSingle(),
        supabase
          .from("turnos_servicio")
          .select("*")
          .eq("id_restaurante", activeLocationId)
          .eq("activo", true),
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
    } catch (err) {
      console.error("[Dashboard] Error cargando datos:", err);
      setErrorState(
        "No se pudieron cargar los datos de sala. Comprueba tu conexión.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    const channel = supabase
      .channel(`dashboard-realtime-${activeLocationId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservas" },
        () => loadDashboardData(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeLocationId]);

  // Pulso Financiero Real (Ventas vs Compras vs Proveedores — reemplaza los Excels)
  const finance = useMemo(() => {
    const inPeriod = (dateIso: string) => {
      if (finWindow === "all") return true;
      if (finWindow === "month") return (dateIso || "").startsWith(currentMonthPrefix);
      return (dateIso || "") >= last30Str;
    };

    const periodTickets = ops.tickets.filter((t) => inPeriod(t.date));
    const periodDocs = ops.documents.filter((d) => inPeriod(d.date));

    const salesGross = periodTickets.reduce((s, t) => s + t.total, 0);
    const salesCard = periodTickets
      .filter((t) => t.payment === "Tarjeta")
      .reduce((s, t) => s + t.total, 0);
    const salesCash = periodTickets
      .filter((t) => t.payment === "Efectivo")
      .reduce((s, t) => s + t.total, 0);

    let spendTotal = 0;
    let spendBase = 0;
    let spendTax = 0;
    let pendingReviewDocs = 0;
    const bySupplier = new Map<
      string,
      { name: string; total: number; docs: number }
    >();

    for (const d of periodDocs) {
      const b = taxBreakdown(d);
      spendTotal += b.total;
      spendBase += b.baseTotal;
      spendTax += b.taxTotal;
      if (d.status === "Pendiente de revisión" || d.status === "Incidencia") {
        pendingReviewDocs++;
      }

      const supName =
        ops.suppliers.find((s) => s.id === d.supplier)?.name ||
        d.supplierNameRaw ||
        (d.supplier.startsWith("new:") ? d.supplier.slice(4) : d.supplier) ||
        "Sin proveedor";
      const prev = bySupplier.get(supName) || { name: supName, total: 0, docs: 0 };
      prev.total += b.total;
      prev.docs += 1;
      bySupplier.set(supName, prev);
    }

    const topSuppliers = Array.from(bySupplier.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const grossMargin = salesGross - spendTotal;
    const costRatio = salesGross > 0 ? Math.round((spendTotal / salesGross) * 100) : 0;

    // Últimas alertas de variación de precios reales en documentos
    const priceAlerts = ops.documents
      .flatMap((d) =>
        (d.extractionMeta?.priceAlerts || []).map((a) => ({
          ...a,
          docNumber: d.number,
          date: d.date,
        })),
      )
      .slice(0, 4);

    const latestClosure = ops.closures[0] || null;

    return {
      salesGross,
      salesCard,
      salesCash,
      ticketsCount: periodTickets.length,
      spendTotal,
      spendBase,
      spendTax,
      docsCount: periodDocs.length,
      pendingReviewDocs,
      grossMargin,
      costRatio,
      topSuppliers,
      priceAlerts,
      latestClosure,
    };
  }, [ops, finWindow, currentMonthPrefix, last30Str]);

  // Métricas del servicio de sala de hoy
  const metrics = useMemo(() => {
    const totalReservas = reservasHoy.length;
    const totalPersonas = reservasHoy.reduce(
      (acc, r) => acc + (r.numero_personas || (r as any).personas || 0),
      0,
    );
    const confirmadas = reservasHoy.filter(
      (r) => r.estado === "reconfirmada_3h" || r.estado === "confirmada",
    ).length;
    const pendientes = reservasHoy.filter(
      (r) => r.estado === "pendiente" || !r.reconfirmacion_enviada,
    ).length;
    const enSala = reservasHoy.filter((r) => r.estado === "sentada").length;

    const aforo = restaurante?.aforo_maximo || activeLocation.aforo_maximo || 70;
    const porcentajeOcupacion = Math.min(
      100,
      Math.round((totalPersonas / Math.max(1, aforo)) * 100),
    );

    return {
      totalReservas,
      totalPersonas,
      confirmadas,
      pendientes,
      enSala,
      aforo,
      porcentajeOcupacion,
    };
  }, [reservasHoy, restaurante, activeLocation.aforo_maximo]);

  const filteredReservas = useMemo(() => {
    if (filterStatus === "todas") return reservasHoy;
    if (filterStatus === "pendientes") {
      return reservasHoy.filter(
        (r) => r.estado === "pendiente" || !r.reconfirmacion_enviada,
      );
    }
    if (filterStatus === "confirmadas") {
      return reservasHoy.filter(
        (r) => r.estado === "reconfirmada_3h" || r.estado === "confirmada",
      );
    }
    if (filterStatus === "sentada") {
      return reservasHoy.filter((r) => r.estado === "sentada");
    }
    return reservasHoy;
  }, [reservasHoy, filterStatus]);

  const reservasConAtencion = useMemo(() => {
    return reservasHoy
      .filter(
        (r) =>
          r.estado === "pendiente" ||
          (r.notas_alergenos && r.notas_alergenos.trim().length > 0),
      )
      .slice(0, 4);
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
    <div className="w-full space-y-6 sm:space-y-8 font-sans">
      {/* 1. Cabecera Ejecutiva */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Panel de Control · {restaurante?.nombre || activeLocation.nombre}
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5 capitalize">
            {todayFormatted} · Ventas, gastos, margen real y sala en un solo vistazo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs">
            {[
              { id: "month", label: "Este mes" },
              { id: "30d", label: "30 días" },
              { id: "all", label: "Histórico" },
            ].map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setFinWindow(w.id as FinanceWindow)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  finWindow === w.id
                    ? "bg-white text-[#18181B] font-semibold shadow-2xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/albaranes")}
            className="px-3.5 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <i aria-hidden="true" className="ri-camera-lens-line"></i>
            <span>Subir albarán IA</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/ventas")}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#18181B] hover:bg-[#F4F4F5] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            Cierre Z TPV
          </button>
        </div>
      </div>

      {/* 2. Pulso Económico Real: Ventas, Gastos, Margen y Caja */}
      <section aria-label="Resumen económico" className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate("/admin/ventas")}
            className="bg-white border border-[#E5E7EB] hover:border-[#183B6B] rounded-xl p-4 sm:p-5 text-left transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#71717A] block">Ventas TPV</span>
            <p className="text-xl sm:text-3xl font-semibold text-[#18181B] mt-1">
              {money(finance.salesGross)}
            </p>
            <span className="text-[11px] text-[#71717A] mt-1 block">
              {finance.ticketsCount} registros · Tarjeta {money(finance.salesCard)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/albaranes")}
            className="bg-white border border-[#E5E7EB] hover:border-[#183B6B] rounded-xl p-4 sm:p-5 text-left transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#71717A] block">
              Gasto en compras y facturas
            </span>
            <p className="text-xl sm:text-3xl font-semibold text-[#183B6B] mt-1">
              {money(finance.spendTotal)}
            </p>
            <span className="text-[11px] text-[#71717A] mt-1 block">
              {finance.docsCount} docs · IVA sop. {money(finance.spendTax)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/pg")}
            className="bg-white border border-[#E5E7EB] hover:border-[#183B6B] rounded-xl p-4 sm:p-5 text-left transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#71717A] block">
              Margen operativo (Ventas − Compras)
            </span>
            <p
              className={`text-xl sm:text-3xl font-semibold mt-1 ${
                finance.grossMargin >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
              }`}
            >
              {money(finance.grossMargin)}
            </p>
            <span className="text-[11px] text-[#71717A] mt-1 block">
              {finance.salesGross > 0
                ? `Compras = ${finance.costRatio}% s/ venta`
                : "Sube tus ventas TPV para ver el %"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/caja")}
            className="bg-white border border-[#E5E7EB] hover:border-[#183B6B] rounded-xl p-4 sm:p-5 text-left transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#71717A] block">
              Control pendiente / IA mes
            </span>
            <p className="text-xl sm:text-3xl font-semibold text-[#18181B] mt-1">
              {finance.pendingReviewDocs}{" "}
              <span className="text-xs sm:text-sm font-normal text-[#71717A]">
                sin validar
              </span>
            </p>
            <span className="text-[11px] text-[#71717A] mt-1 block">
              IA restante: {aiQuota.restantes}/{aiQuota.cuota_limite} ·{" "}
              {ops.suppliers.length} proveedores
            </span>
          </button>
        </div>

        {/* 3. Inteligencia de Compras: Top Proveedores y Subidas de Precio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-[#18181B]">
                  En qué proveedores se va tu dinero
                </h2>
                <p className="text-xs text-[#71717A]">
                  Ranking automático acumulado desde tus albaranes y facturas sin tocar Excels.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/admin/proveedores")}
                className="text-xs font-medium text-[#183B6B] hover:underline cursor-pointer shrink-0"
              >
                Ver directorio →
              </button>
            </div>

            {finance.topSuppliers.length === 0 ? (
              <div className="rounded-xl bg-[#FAFAFA] border border-dashed border-[#D1D5DB] p-5 text-center space-y-2">
                <p className="text-xs sm:text-sm text-[#52525B]">
                  Todavía no hay compras registradas en este periodo.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/admin/albaranes")}
                  className="px-3.5 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium cursor-pointer"
                >
                  Subir primera factura o albarán
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                {finance.topSuppliers.map((sup) => {
                  const pct =
                    finance.spendTotal > 0
                      ? Math.round((sup.total / finance.spendTotal) * 100)
                      : 0;
                  return (
                    <div key={sup.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#18181B] truncate">
                          {sup.name}{" "}
                          <span className="text-[#71717A] font-normal">
                            ({sup.docs} {sup.docs === 1 ? "doc" : "docs"})
                          </span>
                        </span>
                        <span className="font-semibold text-[#18181B] shrink-0">
                          {money(sup.total)}{" "}
                          <span className="text-[#71717A] font-normal">({pct}%)</span>
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#F4F4F5] overflow-hidden">
                        <div
                          className="h-full bg-[#183B6B] rounded-full"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-[#18181B]">
                  Alertas de precios y accesos clave
                </h2>
                <p className="text-xs text-[#71717A]">
                  Control de subidas ocultas y módulos financieros.
                </p>
              </div>
            </div>

            {finance.priceAlerts.length > 0 ? (
              <div className="space-y-2">
                {finance.priceAlerts.map((a, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#991B1B] truncate">
                        {a.productName}
                      </p>
                      <p className="text-[11px] text-[#7F1D1D]">
                        {money(a.previousPrice)} → {money(a.newPrice)} · Doc {a.docNumber}
                      </p>
                    </div>
                    <span className="font-semibold text-[#B91C1C] shrink-0">
                      {a.diffPct > 0 ? `+${a.diffPct}%` : `${a.diffPct}%`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-xs text-[#52525B]">
                Sin alertas de subida de precios detectadas todavía. Al comparar dos albaranes de un mismo producto aparecerán aquí automáticamente.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => navigate("/admin/pg")}
                className="p-2.5 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAFA] text-left cursor-pointer"
              >
                <p className="font-semibold text-[#18181B]">Cuenta P&amp;G</p>
                <p className="text-[11px] text-[#71717A]">EBITDA y márgenes</p>
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/productos")}
                className="p-2.5 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAFA] text-left cursor-pointer"
              >
                <p className="font-semibold text-[#18181B]">
                  Productos ({ops.products.length})
                </p>
                <p className="text-[11px] text-[#71717A]">Catálogo y escandallos</p>
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/informes-fiscales")}
                className="p-2.5 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAFA] text-left cursor-pointer"
              >
                <p className="font-semibold text-[#18181B]">Modelo 303 / IVA</p>
                <p className="text-[11px] text-[#71717A]">Pack gestoría ZIP</p>
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/caja")}
                className="p-2.5 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAFA] text-left cursor-pointer"
              >
                <p className="font-semibold text-[#18181B]">Cierres de caja</p>
                <p className="text-[11px] text-[#71717A]">
                  {finance.latestClosure
                    ? `Último: ${money(finance.latestClosure.counted)}`
                    : "Sin arqueos aún"}
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Operativa de Sala de Hoy (Reservas WhatsApp + Aforo) */}
      <section aria-label="Servicio de sala de hoy" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-[#18181B]">
            Servicio de sala hoy
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/admin/sala")}
              className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
            >
              Ver plano de sala
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/reservas?action=nueva")}
              className="px-3 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium hover:bg-[#122C52] cursor-pointer"
            >
              + Nueva reserva
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <span className="text-xs font-medium text-[#71717A] block">Reservas hoy</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-semibold text-[#18181B]">
                {metrics.totalReservas}
              </span>
              <span className="text-xs text-[#71717A]">
                ({metrics.totalPersonas} pax)
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <span className="text-xs font-medium text-[#71717A] block">Confirmadas</span>
            <span className="text-2xl font-semibold text-[#15803D] mt-1 block">
              {metrics.confirmadas}
            </span>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <span className="text-xs font-medium text-[#71717A] block">Pendientes</span>
            <span className="text-2xl font-semibold text-[#B45309] mt-1 block">
              {metrics.pendientes}
            </span>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <span className="text-xs font-medium text-[#71717A] block">Ocupación</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-semibold text-[#18181B]">
                {metrics.porcentajeOcupacion}%
              </span>
              <span className="text-xs text-[#71717A]">
                {metrics.totalPersonas}/{metrics.aforo}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div className="p-4 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-[#18181B]">
                  Próximas llegadas
                </h3>
                <p className="text-xs text-[#71717A]">
                  Organizadas por hora de servicio para recepción en sala.
                </p>
              </div>

              <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs w-fit">
                {[
                  { id: "todas", label: `Todas (${reservasHoy.length})` },
                  { id: "confirmadas", label: `Conf. (${metrics.confirmadas})` },
                  { id: "pendientes", label: `Pend. (${metrics.pendientes})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterStatus(f.id)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      filterStatus === f.id
                        ? "bg-white text-[#18181B] font-medium shadow-xs"
                        : "text-[#71717A] hover:text-[#18181B]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-[#71717A]">
                Cargando reservas del servicio...
              </div>
            ) : errorState ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-[#B91C1C]">{errorState}</p>
                <button
                  type="button"
                  onClick={loadDashboardData}
                  className="px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B]"
                >
                  Reintentar
                </button>
              </div>
            ) : filteredReservas.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-[#52525B]">
                  {filterStatus === "todas"
                    ? "No hay reservas registradas para hoy."
                    : "No hay reservas con este filtro para hoy."}
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/admin/reservas?action=nueva")}
                  className="px-3.5 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium hover:bg-[#122C52] cursor-pointer"
                >
                  + Crear reserva
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {filteredReservas.map((r) => {
                  const mesaNumero = r.mesas?.numero_mesa || "Sin mesa";
                  const isConfirmada =
                    r.estado === "reconfirmada_3h" || r.estado === "confirmada";
                  const isSentada = r.estado === "sentada";

                  return (
                    <div
                      key={r.id_reserva}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFA] transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-14 h-12 bg-[#F4F4F5] rounded-lg flex flex-col items-center justify-center shrink-0 text-[#18181B]">
                          <span className="text-sm font-semibold leading-none">
                            {r.hora.slice(0, 5)}
                          </span>
                          <span className="text-[10px] text-[#71717A] mt-0.5">hora</span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-medium text-[#18181B]">
                              {r.cliente_nombre}
                            </h4>
                            <span className="text-xs text-[#71717A]">
                              · {r.numero_personas || (r as any).personas || 2} pax
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] mt-1">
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

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span
                          className={`text-xs px-2.5 py-1 rounded font-medium ${
                            isSentada || isConfirmada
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
                            type="button"
                            onClick={() => handleSentarComensal(r.id_reserva)}
                            className="px-3 py-1 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
                          >
                            Sentar
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label={`Abrir WhatsApp de ${r.cliente_nombre}`}
                          onClick={() =>
                            navigate(
                              `/admin/chat?phone=${encodeURIComponent(r.cliente_telefono)}`,
                            )
                          }
                          className="p-2 rounded-lg border border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#183B6B] hover:bg-[#F4F4F5] cursor-pointer"
                        >
                          <i aria-hidden="true" className="ri-whatsapp-line text-sm"></i>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-[#18181B]">
                Requieren atención
              </h3>
              <p className="text-xs text-[#71717A] mt-0.5">
                Confirmaciones pendientes o alérgenos.
              </p>

              <div className="mt-3 divide-y divide-[#E5E7EB]">
                {reservasConAtencion.length === 0 ? (
                  <p className="text-xs text-[#71717A] py-2">
                    Sin alertas de sala pendientes ahora.
                  </p>
                ) : (
                  reservasConAtencion.map((r) => (
                    <div key={r.id_reserva} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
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
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/admin/chat?phone=${encodeURIComponent(r.cliente_telefono)}`,
                          )
                        }
                        className="text-xs text-[#183B6B] hover:underline font-medium cursor-pointer"
                      >
                        Recordar por WhatsApp
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5">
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
      </section>
    </div>
  );
}
