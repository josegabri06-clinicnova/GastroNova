"use client";

import React, { useMemo, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { cents, dateLabel, money, signedMovement } from "@/lib/albaranes/calculations";
import type { CashClosure, CashMovement, TipDistribution } from "@/lib/gastronova-types";

const DENOMINATIONS = [
  500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01,
];

const MOVE_TYPES = [
  "Entrada",
  "Salida",
  "Retirada",
  "Pago a proveedor",
  "Gasto extraordinario",
  "Ajuste positivo",
  "Ajuste negativo",
];

export default function CajaPropinasPage() {
  const { activeLocation, activeStaff, staff, ops, addMovement, saveClosure, saveTipDistribution } =
    useRestaurant();

  const [tab, setTab] = useState<"arqueos" | "movimientos" | "propinas">("arqueos");
  const [closureModal, setClosureModal] = useState<CashClosure | null>(null);
  const [closureError, setClosureError] = useState("");
  const [moveModal, setMoveModal] = useState<CashMovement | null>(null);
  const [tipModal, setTipModal] = useState(false);
  const [tipTotal, setTipTotal] = useState(180);
  const [tipHours, setTipHours] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {};
    staff.forEach((s) => {
      init[s.id_usuario] = 8;
    });
    return init;
  });
  const [toast, setToast] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  const openNewClosure = () => {
    const shift = "Cena";
    const tickets = ops.tickets.filter((t) => t.date === today && t.shift === shift);
    const pay = (k: string) =>
      cents(tickets.filter((t) => t.payment === k).reduce((s, t) => s + t.total, 0));

    setClosureError("");
    setClosureModal({
      id: `clo-${Date.now()}`,
      date: today,
      shift,
      person: activeStaff.nombre,
      opening: Number(activeLocation.fondo_caja_defecto || 300),
      cash: pay("Efectivo"),
      card: pay("Tarjeta"),
      other: pay("Otros"),
      tipCash: 0,
      tipCard: 0,
      expected: 0,
      counted: 0,
      note: "",
      status: "Borrador",
      history: [],
      balances: {},
    });
  };

  const closureComputed = useMemo(() => {
    if (!closureModal) return { expected: 0, diff: 0 };
    const shiftMoves = ops.moves.filter(
      (m) => m.date === closureModal.date && m.shift === closureModal.shift,
    );
    const movesNet = cents(shiftMoves.reduce((s, m) => s + signedMovement(m), 0));
    const expected = cents(
      closureModal.opening + closureModal.cash + movesNet + closureModal.tipCash,
    );
    const diff = cents(closureModal.counted - expected);
    return { expected, diff };
  }, [closureModal, ops.moves]);

  const handleSaveClosure = async (status: "Borrador" | "Validado") => {
    if (!closureModal) return;
    if (status === "Validado" && closureComputed.diff !== 0 && !closureModal.note.trim()) {
      setClosureError("Documenta el motivo del descuadre antes de validar el cierre.");
      return;
    }
    const record: CashClosure = {
      ...closureModal,
      expected: closureComputed.expected,
      status,
      history: [
        ...closureModal.history,
        `${activeStaff.nombre} · ${status} · contado ${money(closureModal.counted)} · dif. ${money(closureComputed.diff)}`,
      ],
    };
    await saveClosure(record);
    setClosureModal(null);
    setToast(`Cierre guardado como ${status.toLowerCase()}.`);
  };

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Control de caja y propinas
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Arqueo de billetes y monedas por turno, movimientos de efectivo y reparto de propinas en {activeLocation.nombre}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setMoveModal({
                id: `mov-${Date.now()}`,
                date: today,
                shift: "Comida",
                type: "Pago a proveedor",
                amount: 0,
                note: "",
                user: activeStaff.nombre,
              })
            }
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-sm font-medium cursor-pointer"
          >
            + Movimiento
          </button>
          <button
            type="button"
            onClick={openNewClosure}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
          >
            + Nuevo cierre de caja
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs w-fit">
        {[
          { id: "arqueos", label: `Cierres de caja (${ops.closures.length})` },
          { id: "movimientos", label: `Movimientos (${ops.moves.length})` },
          { id: "propinas", label: `Reparto de propinas (${ops.tips.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-3 py-1.5 rounded-md cursor-pointer ${
              tab === t.id
                ? "bg-white text-[#18181B] font-semibold shadow-2xs"
                : "text-[#71717A] hover:text-[#18181B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "arqueos" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div tabIndex={0} role="region" aria-label="Arqueos de caja" className="gn-table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Jornada</th>
                  <th className="p-3 text-left">Turno</th>
                  <th className="p-3 text-left">Responsable</th>
                  <th className="p-3 text-right">Esperado</th>
                  <th className="p-3 text-right">Contado</th>
                  <th className="p-3 text-right">Diferencia</th>
                  <th className="p-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {ops.closures.map((c) => {
                  const diff = cents(c.counted - c.expected);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setClosureModal(c)}
                      className="hover:bg-[#FAFAFA] cursor-pointer"
                    >
                      <td className="p-3">{dateLabel(c.date)}</td>
                      <td className="p-3">{c.shift}</td>
                      <td className="p-3">{c.person}</td>
                      <td className="p-3 text-right">{money(c.expected)}</td>
                      <td className="p-3 text-right font-semibold">{money(c.counted)}</td>
                      <td
                        className={`p-3 text-right font-semibold ${
                          diff === 0 ? "text-[#15803D]" : "text-[#B45309]"
                        }`}
                      >
                        {money(diff)}
                      </td>
                      <td className="p-3 text-center text-xs">{c.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "movimientos" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div tabIndex={0} role="region" aria-label="Movimientos de efectivo" className="gn-table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Turno</th>
                  <th className="p-3 text-left">Tipo</th>
                  <th className="p-3 text-left">Nota</th>
                  <th className="p-3 text-right">Importe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {ops.moves.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3">{dateLabel(m.date)}</td>
                    <td className="p-3">{m.shift}</td>
                    <td className="p-3 font-medium">{m.type}</td>
                    <td className="p-3 text-xs text-[#52525B]">{m.note}</td>
                    <td className="p-3 text-right font-semibold">
                      {money(signedMovement(m))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "propinas" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTipModal(true)}
              className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-xs font-medium cursor-pointer"
            >
              + Calcular reparto de propinas
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ops.tips.map((t) => (
              <div key={t.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#18181B]">
                      {dateLabel(t.date)} · {t.criterion}
                    </h3>
                    <p className="text-xs text-[#71717A]">Estado: {t.status}</p>
                  </div>
                  <strong className="text-lg text-[#183B6B]">{money(t.total)}</strong>
                </div>
                <div className="divide-y divide-[#F4F4F5] text-xs">
                  {t.shares.map((sh, i) => (
                    <div key={i} className="py-1.5 flex justify-between">
                      <span>
                        {sh.name} ({sh.hours}h)
                      </span>
                      <strong>{money(sh.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Arqueo */}
      {closureModal && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#18181B]">
                Cierre y arqueo de caja
              </h2>
              <button
                type="button"
                onClick={() => setClosureModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-[#71717A] block mb-1">Fecha</label>
                <input
                  type="date"
                  value={closureModal.date}
                  onChange={(e) => setClosureModal({ ...closureModal, date: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[#71717A] block mb-1">Turno</label>
                <select
                  value={closureModal.shift}
                  onChange={(e) => setClosureModal({ ...closureModal, shift: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-sm"
                >
                  <option value="Comida">Comida</option>
                  <option value="Cena">Cena</option>
                </select>
              </div>
              <div>
                <label className="text-[#71717A] block mb-1">Fondo inicial (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={closureModal.opening}
                  onChange={(e) =>
                    setClosureModal({ ...closureModal, opening: Number(e.target.value) })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[#71717A] block mb-1">Ventas efectivo (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={closureModal.cash}
                  onChange={(e) =>
                    setClosureModal({ ...closureModal, cash: Number(e.target.value) })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#18181B] uppercase mb-2">
                Conteo de billetes y monedas
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs">
                {DENOMINATIONS.map((den) => {
                  const key = String(den);
                  const qty = closureModal.balances[key] || 0;
                  return (
                    <div key={key} className="border border-[#E5E7EB] rounded-lg p-2 bg-[#FAFAFA]">
                      <span className="text-[#71717A] block mb-1">
                        {den >= 1 ? `${den} €` : `${Math.round(den * 100)} cts`}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={qty}
                        onChange={(e) => {
                          const nextBalances = {
                            ...closureModal.balances,
                            [key]: Math.max(0, Number(e.target.value)),
                          };
                          const counted = cents(
                            Object.entries(nextBalances).reduce(
                              (s, [k, v]) => s + Number(k) * Number(v || 0),
                              0,
                            ),
                          );
                          setClosureModal({
                            ...closureModal,
                            balances: nextBalances,
                            counted,
                          });
                        }}
                        className="w-full border border-[#E5E7EB] rounded px-2 py-1 text-right bg-white"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-[#FAFAFA] border border-[#E5E7EB] rounded-xl p-4 text-xs">
              <div>
                <span className="text-[#71717A] block">Efectivo esperado</span>
                <strong className="text-base text-[#18181B]">{money(closureComputed.expected)}</strong>
              </div>
              <div>
                <span className="text-[#71717A] block">Efectivo contado</span>
                <strong className="text-base text-[#183B6B]">{money(closureModal.counted)}</strong>
              </div>
              <div>
                <span className="text-[#71717A] block">Diferencia</span>
                <strong
                  className={`text-base ${
                    closureComputed.diff === 0 ? "text-[#15803D]" : "text-[#B45309]"
                  }`}
                >
                  {money(closureComputed.diff)}
                </strong>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#71717A] block mb-1">Observaciones / Justificación</label>
              <input
                value={closureModal.note}
                onChange={(e) => setClosureModal({ ...closureModal, note: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm"
              />
            </div>

            {closureError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg">
                {closureError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleSaveClosure("Borrador")}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Guardar borrador
              </button>
              <button
                type="button"
                onClick={() => handleSaveClosure("Validado")}
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Validar cierre
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Movimiento */}
      {moveModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await addMovement(moveModal);
              setMoveModal(null);
              setToast("Movimiento de caja registrado.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">Nuevo movimiento de caja</h2>
            <div className="space-y-3 text-sm">
              <select
                value={moveModal.type}
                onChange={(e) => setMoveModal({ ...moveModal, type: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              >
                {MOVE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                required
                placeholder="Importe (€)"
                value={moveModal.amount || ""}
                onChange={(e) =>
                  setMoveModal({ ...moveModal, amount: Number(e.target.value) })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
              <input
                required
                placeholder="Concepto / motivo"
                value={moveModal.note}
                onChange={(e) => setMoveModal({ ...moveModal, note: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveModal(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Registrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Reparto de Propinas */}
      {tipModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const activePeople = staff.filter((s) => (tipHours[s.id_usuario] || 0) > 0);
              const sumHours = activePeople.reduce(
                (s, m) => s + (tipHours[m.id_usuario] || 0),
                0,
              );
              const shares = activePeople.map((m) => ({
                name: m.nombre,
                hours: tipHours[m.id_usuario] || 0,
                amount: sumHours > 0 ? cents((tipTotal * (tipHours[m.id_usuario] || 0)) / sumHours) : 0,
              }));
              const dist: TipDistribution = {
                id: `tip-${Date.now()}`,
                date: today,
                criterion: "Proporcional por horas trabajadas",
                total: tipTotal,
                shares,
                status: "Validado",
              };
              await saveTipDistribution(dist);
              setTipModal(false);
              setToast("Reparto de propinas guardado.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              Reparto proporcional de propinas
            </h2>
            <div>
              <label className="text-xs text-[#71717A] block mb-1">Bote total a repartir (€)</label>
              <input
                type="number"
                step="0.01"
                value={tipTotal}
                onChange={(e) => setTipTotal(Number(e.target.value))}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {staff.map((m) => (
                <div key={m.id_usuario} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#18181B]">
                    {m.nombre} ({m.rol})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={tipHours[m.id_usuario] ?? 0}
                    onChange={(e) =>
                      setTipHours({ ...tipHours, [m.id_usuario]: Number(e.target.value) })
                    }
                    className="w-24 border border-[#E5E7EB] rounded px-2 py-1 text-right"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTipModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar reparto
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
