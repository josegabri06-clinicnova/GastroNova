"use client";

import React, { useMemo, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import {
  dateLabel,
  money,
  productPriceHistory,
  recipeCost,
} from "@/lib/albaranes/calculations";
import {
  PRODUCT_CATEGORIES,
  type ProductRecord,
  type RecipeRecord,
} from "@/lib/gastronova-types";

export default function ProductosEscandallosPage() {
  const {
    activeLocation,
    activeStaff,
    ops,
    upsertProduct,
    upsertRecipe,
    addAdjustment,
  } = useRestaurant();

  const [tab, setTab] = useState<"catalogo" | "escandallos" | "inventario">("catalogo");
  const [catFilter, setCatFilter] = useState("Todas");
  const [editingProd, setEditingProd] = useState<ProductRecord | null>(null);
  const [aliasesText, setAliasesText] = useState("");
  const [editingRecipe, setEditingRecipe] = useState<RecipeRecord | null>(null);
  const [countTarget, setCountTarget] = useState<{
    product: ProductRecord;
    after: number;
    reason: string;
  } | null>(null);
  const [toast, setToast] = useState("");

  const filteredProducts = useMemo(
    () =>
      ops.products.filter(
        (p) => catFilter === "Todas" || p.category === catFilter,
      ),
    [ops.products, catFilter],
  );

  const openProdModal = (p: ProductRecord) => {
    setEditingProd(p);
    setAliasesText((p.aliases || []).join(", "));
  };

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Materias primas, inventario y escandallos
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Diccionario de alias para OCR, control de stock y coste teórico por plato en {activeLocation.nombre}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === "escandallos") {
              setEditingRecipe({
                id: `rec-${Date.now()}`,
                name: "",
                category: "Principales",
                price: 18,
                labor: 1.5,
                ingredients: ops.products[0]
                  ? [{ product: ops.products[0].id, qty: 0.2, loss: 5 }]
                  : [],
              });
            } else {
              openProdModal({
                id: `prod-${Date.now()}`,
                sku: "",
                name: "",
                aliases: [],
                category: PRODUCT_CATEGORIES[0],
                unit: "kg",
                location: "Cámara principal",
                min: 2,
                stock: 0,
                tax: 10,
                updated: new Date().toISOString().slice(0, 10),
              });
            }
          }}
          className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
        >
          {tab === "escandallos" ? "+ Nuevo escandallo" : "+ Nueva materia prima"}
        </button>
      </div>

      {toast && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs w-fit">
        {[
          { id: "catalogo", label: "Catálogo y alias IA" },
          { id: "escandallos", label: `Escandallos (${ops.recipes.length})` },
          { id: "inventario", label: "Stock y recuentos" },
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

      {tab === "catalogo" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-xs text-[#71717A]">
              {filteredProducts.length} materias primas configuradas
            </span>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              <option value="Todas">Todas las familias</option>
              {PRODUCT_CATEGORIES.map((c) => (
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
                  <th className="p-3 text-left">Producto</th>
                  <th className="p-3 text-left">Familia</th>
                  <th className="p-3 text-left">Unidad / Pack</th>
                  <th className="p-3 text-right">Último precio</th>
                  <th className="p-3 text-right">IVA</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredProducts.map((p) => {
                  const last = productPriceHistory(ops, p.id)[0];
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="p-3">
                        <span className="font-medium text-[#18181B]">{p.name}</span>
                        {p.sku && (
                          <span className="ml-2 text-[11px] font-mono text-[#71717A]">
                            #{p.sku}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-xs text-[#52525B]">{p.category}</td>
                      <td className="p-3 text-xs text-[#52525B]">
                        {p.packUnit && p.packQty
                          ? `${p.unit} (${p.packUnit} = ${p.packQty} ${p.unit})`
                          : p.unit}
                      </td>
                      <td className="p-3 text-right font-medium text-[#183B6B]">
                        {last ? `${money(last.price)} / ${p.unit}` : "Sin albarán"}
                      </td>
                      <td className="p-3 text-right text-xs">{p.tax}%</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => openProdModal(p)}
                          className="px-3 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] hover:bg-[#F4F4F5] cursor-pointer"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "escandallos" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ops.recipes.map((r) => {
            const cost = recipeCost(ops, r);
            const margin = r.price - cost;
            const foodCostPct = r.price > 0 ? (cost / r.price) * 100 : 0;
            return (
              <div
                key={r.id}
                className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-[#18181B]">{r.name}</h3>
                    <p className="text-xs text-[#71717A]">
                      {r.category} · {r.ingredients.length} ingrediente(s)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingRecipe(r)}
                    className="px-3 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] cursor-pointer"
                  >
                    Editar
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg p-3 text-xs">
                  <div>
                    <span className="text-[#71717A] block">Coste teórico</span>
                    <strong className="text-sm text-[#18181B]">{money(cost)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">PVP sin IVA</span>
                    <strong className="text-sm text-[#18181B]">{money(r.price)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">Food Cost / Margen</span>
                    <strong
                      className={`text-sm ${
                        foodCostPct <= 35 ? "text-[#15803D]" : "text-[#B45309]"
                      }`}
                    >
                      {foodCostPct.toFixed(1)}% · {money(margin)}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "inventario" && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div tabIndex={0} role="region" aria-label="Inventario actual de productos" className="gn-table-scroll">
              <table className="w-full text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                  <tr>
                    <th className="p-3 text-left">Producto</th>
                    <th className="p-3 text-left">Ubicación</th>
                    <th className="p-3 text-right">Stock actual</th>
                    <th className="p-3 text-right">Mínimo</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-right">Recuento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {ops.products.map((p) => {
                    const low = p.stock <= p.min;
                    return (
                      <tr key={p.id}>
                        <td className="p-3 font-medium text-[#18181B]">{p.name}</td>
                        <td className="p-3 text-xs text-[#52525B]">{p.location}</td>
                        <td className="p-3 text-right font-semibold">
                          {p.stock} {p.unit}
                        </td>
                        <td className="p-3 text-right text-[#71717A]">
                          {p.min} {p.unit}
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              low
                                ? "bg-[#FEF2F2] text-[#B91C1C]"
                                : "bg-[#F0FDF4] text-[#15803D]"
                            }`}
                          >
                            {low ? "Bajo mínimo" : "Correcto"}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setCountTarget({
                                product: p,
                                after: p.stock,
                                reason: "Recuento físico periódico",
                              })
                            }
                            className="px-3 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] cursor-pointer"
                          >
                            Ajustar stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
            <h3 className="text-sm font-semibold text-[#18181B] mb-2">
              Historial de mermas y recuentos
            </h3>
            {ops.adjustments.slice(0, 6).map((a) => (
              <div
                key={a.id}
                className="py-2 border-b last:border-b-0 border-[#F4F4F5] text-xs flex items-center justify-between"
              >
                <span>
                  {dateLabel(a.date)} ·{" "}
                  <strong>
                    {ops.products.find((p) => p.id === a.product)?.name || a.product}
                  </strong>{" "}
                  ({a.reason})
                </span>
                <span className="font-mono">
                  {a.before} → <strong>{a.after}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Producto */}
      {editingProd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await upsertProduct({
                ...editingProd,
                aliases: aliasesText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              });
              setEditingProd(null);
              setToast("Materia prima actualizada.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              {editingProd.name || "Nueva materia prima"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#71717A] block mb-1">Nombre estándar</label>
                <input
                  required
                  value={editingProd.name}
                  onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">SKU proveedor</label>
                <input
                  value={editingProd.sku || ""}
                  onChange={(e) => setEditingProd({ ...editingProd, sku: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Familia</label>
                <select
                  value={editingProd.category}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, category: e.target.value })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Unidad base</label>
                <input
                  required
                  value={editingProd.unit}
                  onChange={(e) => setEditingProd({ ...editingProd, unit: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">IVA defecto (%)</label>
                <select
                  value={editingProd.tax}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, tax: Number(e.target.value) })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                >
                  {[0, 4, 5, 10, 21].map((t) => (
                    <option key={t} value={t}>
                      {t}%
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Pack (ej. caja)</label>
                <input
                  value={editingProd.packUnit || ""}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, packUnit: e.target.value || undefined })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Factor pack</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingProd.packQty ?? ""}
                  onChange={(e) =>
                    setEditingProd({
                      ...editingProd,
                      packQty: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#71717A] block mb-1">
                  Alias OCR (separados por coma para que la IA lo reconozca)
                </label>
                <input
                  value={aliasesText}
                  onChange={(e) => setAliasesText(e.target.value)}
                  placeholder="PULPO CC +1700GR, PULPO COCIDO MAKRO"
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Escandallo */}
      {editingRecipe && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await upsertRecipe(editingRecipe);
              setEditingRecipe(null);
              setToast("Escandallo guardado.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              Ficha técnica de escandallo
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#71717A] block mb-1">Nombre del plato</label>
                <input
                  required
                  value={editingRecipe.name}
                  onChange={(e) =>
                    setEditingRecipe({ ...editingRecipe, name: e.target.value })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">PVP sin IVA (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingRecipe.price}
                  onChange={(e) =>
                    setEditingRecipe({ ...editingRecipe, price: Number(e.target.value) })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#18181B]">Ingredientes</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingRecipe({
                      ...editingRecipe,
                      ingredients: [
                        ...editingRecipe.ingredients,
                        { product: ops.products[0]?.id || "", qty: 0.1, loss: 0 },
                      ],
                    })
                  }
                  className="text-xs font-medium text-[#183B6B] cursor-pointer"
                >
                  + Añadir ingrediente
                </button>
              </div>
              {editingRecipe.ingredients.map((ing, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center text-xs">
                  <select
                    value={ing.product}
                    onChange={(e) => {
                      const next = [...editingRecipe.ingredients];
                      next[idx] = { ...next[idx], product: e.target.value };
                      setEditingRecipe({ ...editingRecipe, ingredients: next });
                    }}
                    className="col-span-6 border border-[#E5E7EB] rounded-lg px-2 py-1.5"
                  >
                    {ops.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.unit})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.001"
                    value={ing.qty}
                    onChange={(e) => {
                      const next = [...editingRecipe.ingredients];
                      next[idx] = { ...next[idx], qty: Number(e.target.value) };
                      setEditingRecipe({ ...editingRecipe, ingredients: next });
                    }}
                    placeholder="Cant."
                    className="col-span-2 border border-[#E5E7EB] rounded-lg px-2 py-1.5 text-right"
                  />
                  <input
                    type="number"
                    step="1"
                    value={ing.loss}
                    onChange={(e) => {
                      const next = [...editingRecipe.ingredients];
                      next[idx] = { ...next[idx], loss: Number(e.target.value) };
                      setEditingRecipe({ ...editingRecipe, ingredients: next });
                    }}
                    placeholder="Merma%"
                    className="col-span-3 border border-[#E5E7EB] rounded-lg px-2 py-1.5 text-right"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingRecipe({
                        ...editingRecipe,
                        ingredients: editingRecipe.ingredients.filter((_, i) => i !== idx),
                      })
                    }
                    className="col-span-1 text-[#B91C1C] cursor-pointer"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRecipe(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar escandallo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Recuento Stock */}
      {countTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await addAdjustment({
                id: `adj-${Date.now()}`,
                product: countTarget.product.id,
                date: new Date().toISOString().slice(0, 10),
                before: countTarget.product.stock,
                after: countTarget.after,
                reason: countTarget.reason,
                user: activeStaff.nombre,
              });
              setCountTarget(null);
              setToast("Recuento de inventario registrado.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              Ajuste de stock · {countTarget.product.name}
            </h2>
            <p className="text-xs text-[#71717A]">
              Stock anterior: {countTarget.product.stock} {countTarget.product.unit}
            </p>
            <div>
              <label className="text-xs text-[#71717A] block mb-1">
                Nueva cantidad ({countTarget.product.unit})
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={countTarget.after}
                onChange={(e) =>
                  setCountTarget({ ...countTarget, after: Number(e.target.value) })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[#71717A] block mb-1">Motivo</label>
              <input
                required
                value={countTarget.reason}
                onChange={(e) =>
                  setCountTarget({ ...countTarget, reason: e.target.value })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCountTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Confirmar ajuste
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
