"use client";

import React, { useMemo, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import {
  dateLabel,
  docTotal,
  money,
  productPriceHistory,
} from "@/lib/albaranes/calculations";
import { SUPPLIER_CATEGORIES, type SupplierRecord } from "@/lib/gastronova-types";

export default function ProveedoresPage() {
  const { activeLocation, ops, upsertSupplier } = useRestaurant();
  const [tab, setTab] = useState<"directorio" | "comparador" | "alertas" | "pagos">("directorio");
  const [catFilter, setCatFilter] = useState("Todas");
  const [selectedProdId, setSelectedProdId] = useState(ops.products[0]?.id || "");
  const [editing, setEditing] = useState<SupplierRecord | null>(null);
  const [toast, setToast] = useState("");

  const supplierMap = useMemo(
    () => new Map(ops.suppliers.map((s) => [s.id, s])),
    [ops.suppliers],
  );

  const filteredSuppliers = useMemo(
    () =>
      ops.suppliers.filter(
        (s) => catFilter === "Todas" || s.category === catFilter,
      ),
    [ops.suppliers, catFilter],
  );

  const comparison = useMemo(() => {
    const prod = ops.products.find((p) => p.id === selectedProdId) || ops.products[0];
    if (!prod) return { prod: null, groups: [] };
    const hist = productPriceHistory(ops, prod.id);
    const groups = ops.suppliers
      .map((s) => ({
        supplier: s,
        records: hist.filter((h) => h.supplier === s.id),
      }))
      .filter((g) => g.records.length > 0)
      .sort((a, b) => a.records[0].price - b.records[0].price);
    return { prod, groups };
  }, [ops, selectedProdId]);

  const priceAlerts = useMemo(() => {
    const list: {
      productName: string;
      unit: string;
      supplierName: string;
      prevPrice: number;
      lastPrice: number;
      pct: number;
      date: string;
    }[] = [];
    for (const p of ops.products) {
      const hist = productPriceHistory(ops, p.id);
      if (hist.length >= 2 && hist[1].price > 0) {
        const pct = ((hist[0].price - hist[1].price) / hist[1].price) * 100;
        if (Math.abs(pct) >= 3) {
          list.push({
            productName: p.name,
            unit: p.unit,
            supplierName: supplierMap.get(hist[0].supplier)?.name || hist[0].supplier,
            prevPrice: hist[1].price,
            lastPrice: hist[0].price,
            pct: Number(pct.toFixed(1)),
            date: hist[0].date,
          });
        }
      }
    }
    return list;
  }, [ops, supplierMap]);

  const payables = useMemo(
    () =>
      ops.documents.filter(
        (d) => d.status === "Validado" || d.status === "Pendiente de revisión",
      ),
    [ops.documents],
  );

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Proveedores y comparador de precios
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Directorio de compras, histórico de precios normalizado sin IVA y alertas de sobrecoste en {activeLocation.nombre}.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `sup-${Date.now()}`,
              name: "",
              legal: "",
              tax: "",
              phone: "",
              email: "",
              category: SUPPLIER_CATEGORIES[0],
              contact: "",
              terms: "30 días",
              notes: "",
              active: true,
            })
          }
          className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
        >
          + Nuevo proveedor
        </button>
      </div>

      {toast && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs w-fit">
        {[
          { id: "directorio", label: "Directorio" },
          { id: "comparador", label: "Comparador de precios" },
          { id: "alertas", label: `Alertas (${priceAlerts.length})` },
          { id: "pagos", label: `Pendientes de pago (${payables.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
              tab === t.id
                ? "bg-white text-[#18181B] font-semibold shadow-2xs"
                : "text-[#71717A] hover:text-[#18181B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "directorio" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#71717A]">
              {filteredSuppliers.length} proveedores registrados
            </span>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              <option value="Todas">Todas las categorías</option>
              {SUPPLIER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Proveedor</th>
                  <th className="p-3 text-left">CIF / NIF</th>
                  <th className="p-3 text-left">Categoría</th>
                  <th className="p-3 text-left">Pago</th>
                  <th className="p-3 text-left">Contacto</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAFAFA]">
                    <td className="p-3 font-medium text-[#18181B]">{s.name}</td>
                    <td className="p-3 text-[#52525B] font-mono text-xs">{s.tax || "N/D"}</td>
                    <td className="p-3 text-xs text-[#52525B]">{s.category}</td>
                    <td className="p-3 text-xs text-[#52525B]">{s.terms}</td>
                    <td className="p-3 text-xs text-[#52525B]">{s.phone || s.email || "-"}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(s)}
                        className="px-3 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] hover:bg-[#F4F4F5] cursor-pointer"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "comparador" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#18181B]">
                Comparativa por materia prima (sin IVA)
              </h2>
              <p className="text-xs text-[#71717A]">
                Ordenado del mejor precio validado al más caro tras convertir unidades y packs.
              </p>
            </div>
            <select
              value={comparison.prod?.id || ""}
              onChange={(e) => setSelectedProdId(e.target.value)}
              className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              {ops.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit})
                </option>
              ))}
            </select>
          </div>

          {comparison.groups.length === 0 ? (
            <p className="text-sm text-[#71717A] py-8 text-center">
              Aún no hay albaranes validados para este producto.
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl">
              {comparison.groups.map((g, idx) => (
                <div key={g.supplier.id} className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-semibold text-[#18181B]">
                      {idx === 0 ? "★ " : ""}{g.supplier.name}
                    </span>
                    <p className="text-xs text-[#71717A]">
                      Última compra: {dateLabel(g.records[0].date)} · {g.records.length} registro(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-semibold text-[#183B6B]">
                      {money(g.records[0].price)} / {comparison.prod?.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "alertas" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
          {priceAlerts.length === 0 ? (
            <p className="text-sm text-[#71717A] py-8 text-center">
              Sin variaciones significativas (&ge; 3%) entre albaranes validados.
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {priceAlerts.map((a, i) => (
                <div key={i} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#18181B]">
                      {a.productName} · <span className="text-[#71717A]">{a.supplierName}</span>
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {dateLabel(a.date)} · Anterior {money(a.prevPrice)}/{a.unit} → Actual {money(a.lastPrice)}/{a.unit}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      a.pct > 0
                        ? "bg-[#FEF2F2] text-[#B91C1C]"
                        : "bg-[#F0FDF4] text-[#15803D]"
                    }`}
                  >
                    {a.pct > 0 ? `+${a.pct}%` : `${a.pct}%`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "pagos" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div tabIndex={0} role="region" aria-label="Pagos pendientes a proveedores" className="gn-table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Documento</th>
                  <th className="p-3 text-left">Proveedor</th>
                  <th className="p-3 text-left">Estado</th>
                  <th className="p-3 text-right">Importe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {payables.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3 text-[#52525B]">{dateLabel(d.date)}</td>
                    <td className="p-3 font-medium text-[#18181B]">
                      {d.type} {d.number}
                    </td>
                    <td className="p-3">{supplierMap.get(d.supplier)?.name || d.supplier}</td>
                    <td className="p-3 text-xs">{d.status}</td>
                    <td className="p-3 text-right font-semibold">{money(docTotal(d))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await upsertSupplier(editing);
              setEditing(null);
              setToast("Proveedor guardado correctamente.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              {editing.name ? `Editar: ${editing.name}` : "Nuevo proveedor"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Nombre comercial</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">CIF / NIF</label>
                <input
                  value={editing.tax}
                  onChange={(e) => setEditing({ ...editing, tax: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Categoría</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                >
                  {SUPPLIER_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Condiciones de pago</label>
                <input
                  value={editing.terms}
                  onChange={(e) => setEditing({ ...editing, terms: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Teléfono</label>
                <input
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Email pedidos</label>
                <input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-[#71717A] block mb-1">Notas</label>
              <textarea
                rows={2}
                value={editing.notes}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar proveedor
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
