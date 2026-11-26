"use client";

import React, { useMemo, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { cents, dateLabel, money, taxBreakdown } from "@/lib/albaranes/calculations";
import {
  downloadAccountingExcel,
  printOfficialAccountingReport,
} from "@/lib/albaranes/export";

function getQuarterRange(year: number, quarter: number) {
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const lastDay = new Date(year, endMonth, 0).getDate();
  return {
    start: `${year}-${String(startMonth).padStart(2, "0")}-01`,
    end: `${year}-${String(endMonth).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
  };
}

export default function InformesFiscalesHosteleriaPage() {
  const { activeLocation, ops } = useRestaurant();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [quarter, setQuarter] = useState(Math.ceil((now.getMonth() + 1) / 3));

  const { start, end } = useMemo(() => getQuarterRange(year, quarter), [year, quarter]);

  const docsPeriodo = useMemo(
    () =>
      ops.documents.filter(
        (d) =>
          (d.status === "Validado" || d.status === "Pagado") &&
          d.date >= start &&
          d.date <= end,
      ),
    [ops.documents, start, end],
  );

  const ticketsPeriodo = useMemo(
    () => ops.tickets.filter((t) => t.date >= start && t.date <= end),
    [ops.tickets, start, end],
  );

  const summary = useMemo(() => {
    let base4 = 0;
    let iva4 = 0;
    let base10 = 0;
    let iva10 = 0;
    let base21 = 0;
    let iva21 = 0;

    for (const d of docsPeriodo) {
      const b = taxBreakdown(d);
      for (const r of b.byRate) {
        if (r.rate === 4) {
          base4 = cents(base4 + r.base);
          iva4 = cents(iva4 + r.tax);
        } else if (r.rate === 10) {
          base10 = cents(base10 + r.base);
          iva10 = cents(iva10 + r.tax);
        } else if (r.rate === 21) {
          base21 = cents(base21 + r.base);
          iva21 = cents(iva21 + r.tax);
        }
      }
    }

    const totalBaseCompras = cents(base4 + base10 + base21);
    const totalIvaSoportado = cents(iva4 + iva10 + iva21);
    const totalCompras = cents(totalBaseCompras + totalIvaSoportado);

    const ventasBrutas = cents(ticketsPeriodo.reduce((s, t) => s + t.total, 0));
    const ventasBase10 = cents(ventasBrutas / 1.1);
    const ivaRepercutido = cents(ventasBrutas - ventasBase10);
    const resultado303 = cents(ivaRepercutido - totalIvaSoportado);

    return {
      base4,
      iva4,
      base10,
      iva10,
      base21,
      iva21,
      totalBaseCompras,
      totalIvaSoportado,
      totalCompras,
      ventasBrutas,
      ventasBase10,
      ivaRepercutido,
      resultado303,
    };
  }, [docsPeriodo, ticketsPeriodo]);

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Informes fiscales · IVA Hostelería (Mod. 303)
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            IVA soportado en compras (4%, 10%, 21%) vs IVA repercutido de sala para {activeLocation.nombre}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadAccountingExcel(
                docsPeriodo,
                ops.suppliers,
                ops.products,
                activeLocation,
                `GastroNova_Mod303_${year}_T${quarter}`,
              )
            }
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-sm font-medium cursor-pointer"
          >
            Exportar Excel 303
          </button>
          <button
            type="button"
            onClick={() =>
              printOfficialAccountingReport(docsPeriodo, ops.suppliers, activeLocation)
            }
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
          >
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Selector de Periodo */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="text-xs text-[#71717A] block mb-1">Año fiscal</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm cursor-pointer"
          >
            {[0, 1, 2, 3].map((i) => (
              <option key={i} value={now.getFullYear() - i}>
                {now.getFullYear() - i}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-[#71717A] block mb-1">Trimestre</label>
          <select
            value={quarter}
            onChange={(e) => setQuarter(Number(e.target.value))}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm cursor-pointer"
          >
            <option value={1}>T1 · Enero – Marzo</option>
            <option value={2}>T2 · Abril – Junio</option>
            <option value={3}>T3 · Julio – Septiembre</option>
            <option value={4}>T4 · Octubre – Diciembre</option>
          </select>
        </div>
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] rounded-lg px-3 py-2 text-xs text-[#183B6B]">
          Periodo analizado: <strong>{dateLabel(start)}</strong> al{" "}
          <strong>{dateLabel(end)}</strong>
        </div>
      </div>

      {/* Resumen Modelo 303 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs font-medium text-[#71717A]">IVA Repercutido (Ventas 10%)</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">
            {money(summary.ivaRepercutido)}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            Base ventas estimada: {money(summary.ventasBase10)}
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs font-medium text-[#71717A]">IVA Soportado Deducible (Compras)</span>
          <p className="text-2xl font-semibold text-[#15803D] mt-1">
            {money(summary.totalIvaSoportado)}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            En {docsPeriodo.length} documento(s) validados
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs font-medium text-[#71717A]">Liquidación estimada Mod. 303</span>
          <p className="text-2xl font-semibold text-[#183B6B] mt-1">
            {money(summary.resultado303)}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            {summary.resultado303 >= 0 ? "A ingresar" : "A compensar"}
          </p>
        </div>
      </div>

      {/* Tabla de tramos de IVA en Hostelería */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB]">
          <h2 className="text-base font-semibold text-[#18181B]">
            Desglose de Compras por Tipo de IVA (Hostelería)
          </h2>
        </div>
        <div tabIndex={0} role="region" aria-label="Desglose de IVA por tramos" className="gn-table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
              <tr>
                <th className="p-3 text-left">Tipo impositivo</th>
                <th className="p-3 text-left">Aplicación habitual</th>
                <th className="p-3 text-right">Base Imponible</th>
                <th className="p-3 text-right">Cuota IVA</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              <tr>
                <td className="p-3 font-medium">Superreducido (4%)</td>
                <td className="p-3 text-xs text-[#52525B]">Fruta, verdura fresca, pan, leche, huevos</td>
                <td className="p-3 text-right">{money(summary.base4)}</td>
                <td className="p-3 text-right">{money(summary.iva4)}</td>
                <td className="p-3 text-right font-medium">{money(summary.base4 + summary.iva4)}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Reducido (10%)</td>
                <td className="p-3 text-xs text-[#52525B]">Pescados, mariscos, carnes, agua, alimentación general</td>
                <td className="p-3 text-right">{money(summary.base10)}</td>
                <td className="p-3 text-right">{money(summary.iva10)}</td>
                <td className="p-3 text-right font-medium">{money(summary.base10 + summary.iva10)}</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">General (21%)</td>
                <td className="p-3 text-xs text-[#52525B]">Alcohol, destilados, refrescos, envases, limpieza</td>
                <td className="p-3 text-right">{money(summary.base21)}</td>
                <td className="p-3 text-right">{money(summary.iva21)}</td>
                <td className="p-3 text-right font-medium">{money(summary.base21 + summary.iva21)}</td>
              </tr>
              <tr className="bg-[#FAFAFA] font-semibold">
                <td className="p-3" colSpan={2}>TOTAL COMPRAS DEDUCIBLES</td>
                <td className="p-3 text-right">{money(summary.totalBaseCompras)}</td>
                <td className="p-3 text-right">{money(summary.totalIvaSoportado)}</td>
                <td className="p-3 text-right text-[#183B6B]">{money(summary.totalCompras)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
