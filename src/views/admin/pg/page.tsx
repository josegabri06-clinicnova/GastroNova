"use client";

import React, { useMemo, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { cents, money, taxBreakdown } from "@/lib/albaranes/calculations";

export default function CuentaExplotacionPGPage() {
  const { activeLocation, staff, ops } = useRestaurant();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [fixedExpenses, setFixedExpenses] = useState(2800);
  const [laborMonthly, setLaborMonthly] = useState(Math.max(3200, staff.length * 1650));

  const pg = useMemo(() => {
    const ticketsMonth = ops.tickets.filter((t) => t.date.startsWith(month));
    const docsMonth = ops.documents.filter(
      (d) =>
        d.date.startsWith(month) &&
        (d.status === "Validado" || d.status === "Pagado"),
    );

    const ventasBrutas = cents(ticketsMonth.reduce((s, t) => s + t.total, 0));
    const ingresosNetos = cents(ventasBrutas / 1.1);
    const comprasNetas = cents(
      docsMonth.reduce((s, d) => s + taxBreakdown(d).baseTotal, 0),
    );
    const margenBruto = cents(ingresosNetos - comprasNetas);
    const ebitda = cents(margenBruto - laborMonthly - fixedExpenses);

    const foodCostPct = ingresosNetos > 0 ? (comprasNetas / ingresosNetos) * 100 : 0;
    const laborPct = ingresosNetos > 0 ? (laborMonthly / ingresosNetos) * 100 : 0;
    const ebitdaPct = ingresosNetos > 0 ? (ebitda / ingresosNetos) * 100 : 0;

    return {
      ventasBrutas,
      ingresosNetos,
      comprasNetas,
      margenBruto,
      ebitda,
      foodCostPct,
      laborPct,
      ebitdaPct,
      docsCount: docsMonth.length,
      ticketsCount: ticketsMonth.length,
    };
  }, [ops.tickets, ops.documents, month, fixedExpenses, laborMonthly]);

  const rows = [
    { label: "1. Ventas brutas TPV (con IVA)", value: pg.ventasBrutas, pct: "-", bold: false },
    { label: "2. Ingresos netos por devengo (sin IVA)", value: pg.ingresosNetos, pct: "100.0%", bold: true },
    { label: "3. Compras de materia prima (Albaranes validados)", value: -pg.comprasNetas, pct: `${pg.foodCostPct.toFixed(1)}%`, bold: false },
    { label: "4. Margen Bruto de Explotación", value: pg.margenBruto, pct: `${(100 - pg.foodCostPct).toFixed(1)}%`, bold: true },
    { label: "5. Coste de Personal (Nóminas + SS)", value: -laborMonthly, pct: `${pg.laborPct.toFixed(1)}%`, bold: false },
    { label: "6. Gastos Generales (Alquiler, suministros, SaaS)", value: -fixedExpenses, pct: pg.ingresosNetos > 0 ? `${((fixedExpenses / pg.ingresosNetos) * 100).toFixed(1)}%` : "0.0%", bold: false },
    { label: "7. EBITDA Operativo", value: pg.ebitda, pct: `${pg.ebitdaPct.toFixed(1)}%`, bold: true },
  ];

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Cuenta de Explotación (P&G) por Devengo
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Rentabilidad real de {activeLocation.nombre}: ventas netas frente a compras validadas, personal y EBITDA.
          </p>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm bg-white"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs text-[#71717A]">Food Cost s/ venta neta</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">
            {pg.foodCostPct.toFixed(1)}%
          </p>
          <p className="text-xs text-[#71717A] mt-1">Objetivo hostelería: 25% – 33%</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs text-[#71717A]">Margen Bruto</span>
          <p className="text-2xl font-semibold text-[#183B6B] mt-1">
            {money(pg.margenBruto)}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            {pg.ticketsCount} tickets · {pg.docsCount} documentos compra
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          <span className="text-xs text-[#71717A]">EBITDA Estimado</span>
          <p
            className={`text-2xl font-semibold mt-1 ${
              pg.ebitda >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
            }`}
          >
            {money(pg.ebitda)}
          </p>
          <p className="text-xs text-[#71717A] mt-1">Margen EBITDA: {pg.ebitdaPct.toFixed(1)}%</p>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="text-xs text-[#71717A] block mb-1">
            Coste mensual estimado de personal (€)
          </label>
          <input
            type="number"
            step="50"
            value={laborMonthly}
            onChange={(e) => setLaborMonthly(Number(e.target.value))}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
          />
        </div>
        <div>
          <label className="text-xs text-[#71717A] block mb-1">
            Gastos estructurales fijos (€/mes)
          </label>
          <input
            type="number"
            step="50"
            value={fixedExpenses}
            onChange={(e) => setFixedExpenses(Number(e.target.value))}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Cuenta de pérdidas y ganancias" className="gn-table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
              <tr>
                <th className="p-3.5 text-left">Partida analítica</th>
                <th className="p-3.5 text-right">% s/ Venta Neta</th>
                <th className="p-3.5 text-right">Importe (€)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {rows.map((r, i) => (
                <tr key={i} className={r.bold ? "bg-[#FAFAFA] font-semibold" : ""}>
                  <td className="p-3.5 text-[#18181B]">{r.label}</td>
                  <td className="p-3.5 text-right text-[#52525B]">{r.pct}</td>
                  <td
                    className={`p-3.5 text-right ${
                      r.value < 0 ? "text-[#B91C1C]" : "text-[#18181B]"
                    }`}
                  >
                    {money(r.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
