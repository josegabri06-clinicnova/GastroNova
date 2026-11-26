"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { dateLabel, money } from "@/lib/albaranes/calculations";
import { compressDocumentFiles } from "@/lib/image-compress";
import { authFetch } from "@/lib/auth-fetch";
import {
  cierreZToTickets,
  parseTpvFileToTickets,
  type ExtractedCierreZ,
} from "@/lib/ventas/tpv-import";
import type { SalesTicket } from "@/lib/gastronova-types";
import AiScanProgress from "@/components/AiScanProgress";

export default function VentasTpvPage() {
  const {
    activeLocation,
    activeStaff,
    ops,
    addTicket,
    addTicketsBatch,
    setAiQuota,
    aiQuota,
  } = useRestaurant();

  const [dateFilter, setDateFilter] = useState("");
  const [shiftFilter, setShiftFilter] = useState("Todos");
  const [selected, setSelected] = useState<SalesTicket | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    total: 95,
    guests: 2,
    payment: "Tarjeta" as SalesTicket["payment"],
    shift: "Cena",
  });

  const zInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const [extractingZ, setExtractingZ] = useState(false);
  const [zDraft, setZDraft] = useState<ExtractedCierreZ | null>(null);
  const [importDraft, setImportDraft] = useState<{
    filename: string;
    tickets: SalesTicket[];
  } | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showNotice = (type: "success" | "error", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const rows = useMemo(
    () =>
      ops.tickets.filter(
        (t) =>
          (!dateFilter || t.date === dateFilter) &&
          (shiftFilter === "Todos" || t.shift === shiftFilter),
      ),
    [ops.tickets, dateFilter, shiftFilter],
  );

  const stats = useMemo(() => {
    const total = rows.reduce((s, t) => s + t.total, 0);
    const guests = rows.reduce((s, t) => s + t.guests, 0);
    const tarjeta = rows
      .filter((t) => t.payment === "Tarjeta")
      .reduce((s, t) => s + t.total, 0);
    const efectivo = rows
      .filter((t) => t.payment === "Efectivo")
      .reduce((s, t) => s + t.total, 0);
    return {
      total,
      count: rows.length,
      avgTicket: rows.length ? total / rows.length : 0,
      avgGuest: guests ? total / guests : 0,
      tarjeta,
      efectivo,
    };
  }, [rows]);

  const handleCierreZUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (!rawFiles.length) return;

    setExtractingZ(true);
    setBanner(null);
    try {
      const prepared = await compressDocumentFiles(rawFiles);
      const fd = new FormData();
      fd.append("restaurantId", String(activeLocation.id_restaurante));
      fd.append("restaurantName", activeLocation.nombre);
      prepared.files.forEach((f) => fd.append("files", f));

      const res = await authFetch("/api/ventas/extract-z", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.cierreZ) {
        showNotice("error", data.error || "No se pudo leer el Cierre Z.");
        return;
      }
      if (data.quota) setAiQuota(data.quota);
      setZDraft(data.cierreZ);
    } catch (err) {
      showNotice(
        "error",
        err instanceof Error ? err.message : "Error de red leyendo el Cierre Z.",
      );
    } finally {
      setExtractingZ(false);
    }
  };

  const handleSpreadsheetUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const tickets = await parseTpvFileToTickets(file, activeStaff.nombre);
      if (!tickets.length) {
        showNotice(
          "error",
          "No se detectaron columnas válidas de ventas (Total / Importe / Fecha) en el archivo.",
        );
        return;
      }
      setImportDraft({ filename: file.name, tickets });
    } catch {
      showNotice(
        "error",
        "No se pudo abrir el archivo CSV/Excel. Comprueba que no esté dañado.",
      );
    }
  };

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Ventas y Adaptador Universal de TPV
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Compatible con Ágora, Revo, Glop, Square o cualquier caja: sube la foto del Cierre Z o importa su Excel en {activeLocation.nombre}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={zInputRef}
            type="file"
            accept="image/*,application/pdf"
            multiple
            className="hidden"
            onChange={handleCierreZUpload}
          />
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleSpreadsheetUpload}
          />

          <button
            type="button"
            disabled={extractingZ}
            onClick={() => zInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
          >
            <i className={extractingZ ? "ri-loader-4-line animate-spin" : "ri-camera-lens-line"} />
            <span>{extractingZ ? "Leyendo Cierre Z..." : "Leer Cierre Z (IA)"}</span>
          </button>

          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg border border-[#D5E0F2] bg-[#EEF2F9] hover:bg-[#E1E9F6] text-[#183B6B] text-sm font-medium cursor-pointer inline-flex items-center gap-2"
          >
            <i className="ri-file-excel-2-line" />
            <span>Importar CSV / Excel TPV</span>
          </button>

          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-[#18181B] text-sm font-medium cursor-pointer"
          >
            + Manual
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-medium border ${
            banner.type === "success"
              ? "bg-[#EEF2F9] border-[#D5E0F2] text-[#183B6B]"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {banner.text}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs text-[#71717A] block">Facturación filtrada</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">{money(stats.total)}</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs text-[#71717A] block">Ticket medio / por pax</span>
          <p className="text-2xl font-semibold text-[#183B6B] mt-1">
            {money(stats.avgTicket)}{" "}
            <span className="text-xs font-normal text-[#71717A]">
              ({money(stats.avgGuest)}/pax)
            </span>
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs text-[#71717A] block">Cobrado en Tarjeta</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">{money(stats.tarjeta)}</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs text-[#71717A] block">
            Cobrado en Efectivo · Cuota IA ({aiQuota.restantes}/{aiQuota.cuota_limite})
          </span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">{money(stats.efectivo)}</p>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E5E7EB] flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm"
          />
          <select
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
          >
            <option value="Todos">Todos los turnos</option>
            <option value="Comida">Comida</option>
            <option value="Cena">Cena</option>
          </select>
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="text-xs text-[#183B6B] hover:underline cursor-pointer"
            >
              Ver todas las fechas
            </button>
          )}
        </div>

        <div tabIndex={0} role="region" aria-label="Listado de tickets y cierres Z" className="gn-table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
              <tr>
                <th className="p-3 text-left">Ticket / Z</th>
                <th className="p-3 text-left">Fecha y hora</th>
                <th className="p-3 text-left">Turno</th>
                <th className="p-3 text-left">Pago</th>
                <th className="p-3 text-right">Comensales</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {rows.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setSelected(t)}
                  className="hover:bg-[#FAFAFA] cursor-pointer"
                >
                  <td className="p-3 font-medium text-[#18181B]">{t.id}</td>
                  <td className="p-3 text-[#52525B]">
                    {dateLabel(t.date)} · {t.time}
                  </td>
                  <td className="p-3">{t.shift}</td>
                  <td className="p-3 text-xs">{t.payment}</td>
                  <td className="p-3 text-right">{t.guests}</td>
                  <td className="p-3 text-right font-semibold text-[#183B6B]">{money(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {extractingZ && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <AiScanProgress
              title="Leyendo Cierre Z de TPV"
              fileCount={1}
              steps={[
                "Optimizando ticket térmico del TPV...",
                "Detectando marca de TPV, fecha y número de Z...",
                "Separando ventas en tarjeta, efectivo y comensales...",
              ]}
            />
          </div>
        </div>
      )}

      {/* Modal Revisión Cierre Z IA */}
      {zDraft && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Cierre Z detectado ({zDraft.tpvBrand})
                </h2>
                <p className="text-xs text-[#71717A]">
                  Modelo {zDraft.modelUsed} · Revisa antes de incorporar al P&amp;G.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZDraft(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
              >
                <i className="ri-close-line" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs text-[#71717A] block mb-1">TPV detectado</label>
                <input
                  value={zDraft.tpvBrand}
                  onChange={(e) => setZDraft({ ...zDraft, tpvBrand: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Nº Cierre Z</label>
                <input
                  value={zDraft.zNumber}
                  onChange={(e) => setZDraft({ ...zDraft, zNumber: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Fecha</label>
                <input
                  type="date"
                  value={zDraft.date}
                  onChange={(e) => setZDraft({ ...zDraft, date: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Comensales</label>
                <input
                  type="number"
                  min={0}
                  value={zDraft.guests}
                  onChange={(e) =>
                    setZDraft({ ...zDraft, guests: Number(e.target.value) })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Tarjeta (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={zDraft.cardAmount}
                  onChange={(e) => {
                    const cardAmount = Number(e.target.value);
                    setZDraft({
                      ...zDraft,
                      cardAmount,
                      totalGross: Number(
                        (cardAmount + zDraft.cashAmount + zDraft.otherAmount).toFixed(2),
                      ),
                    });
                  }}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Efectivo (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={zDraft.cashAmount}
                  onChange={(e) => {
                    const cashAmount = Number(e.target.value);
                    setZDraft({
                      ...zDraft,
                      cashAmount,
                      totalGross: Number(
                        (zDraft.cardAmount + cashAmount + zDraft.otherAmount).toFixed(2),
                      ),
                    });
                  }}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E7EB] rounded-xl p-3 flex justify-between items-center text-sm">
              <span className="text-[#52525B]">Total bruto del cierre Z:</span>
              <strong className="text-lg text-[#183B6B]">{money(zDraft.totalGross)}</strong>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setZDraft(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const tickets = cierreZToTickets(zDraft, activeStaff.nombre);
                  await addTicketsBatch(tickets, "cierre_z_ia");
                  showNotice(
                    "success",
                    `Cierre Z ${zDraft.zNumber} (${zDraft.tpvBrand}) guardado: ${money(zDraft.totalGross)} integrados en Ventas y P&G.`,
                  );
                  setZDraft(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Confirmar y guardar en P&amp;G
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Importación CSV/Excel TPV */}
      {importDraft && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-semibold text-[#18181B]">
              Importar ventas desde TPV externo
            </h2>
            <p className="text-sm text-[#52525B]">
              Archivo: <strong>{importDraft.filename}</strong>
              <br />
              Registros listos: <strong>{importDraft.tickets.length}</strong> · Total:{" "}
              <strong className="text-[#183B6B]">
                {money(importDraft.tickets.reduce((s, t) => s + t.total, 0))}
              </strong>
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportDraft(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  await addTicketsBatch(importDraft.tickets, "tpv_import");
                  showNotice(
                    "success",
                    `${importDraft.tickets.length} tickets importados desde ${importDraft.filename}.`,
                  );
                  setImportDraft(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Importar todo
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#18181B]">Ticket {selected.id}</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <p className="text-xs text-[#71717A]">
              {dateLabel(selected.date)} · {selected.time} · {selected.shift} · {selected.employee}
            </p>
            <div className="divide-y divide-[#F4F4F5] text-sm">
              {selected.lines.map((l, i) => (
                <div key={i} className="py-2 flex justify-between">
                  <span>
                    {l.qty}× {l.name}
                  </span>
                  <strong>{money(l.qty * l.price)}</strong>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E5E7EB] flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="text-[#183B6B]">{money(selected.total)}</span>
            </div>
          </div>
        </div>
      )}

      {newOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await addTicket({
                id: `TK-${Date.now().toString().slice(-5)}`,
                date: new Date().toISOString().slice(0, 10),
                time: new Date().toTimeString().slice(0, 5),
                total: newForm.total,
                payment: newForm.payment,
                guests: newForm.guests,
                employee: activeStaff.nombre,
                shift: newForm.shift,
                discount: 0,
                status: "Cerrado",
                lines: [
                  {
                    name: `Servicio ${newForm.shift}`,
                    family: "Restauración",
                    qty: newForm.guests,
                    price: Number((newForm.total / Math.max(1, newForm.guests)).toFixed(2)),
                  },
                ],
              });
              setNewOpen(false);
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">Registrar venta TPV</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Total (€)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newForm.total}
                  onChange={(e) => setNewForm({ ...newForm, total: Number(e.target.value) })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Comensales</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newForm.guests}
                  onChange={(e) => setNewForm({ ...newForm, guests: Number(e.target.value) })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Turno</label>
                <select
                  value={newForm.shift}
                  onChange={(e) => setNewForm({ ...newForm, shift: e.target.value })}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                >
                  <option value="Comida">Comida</option>
                  <option value="Cena">Cena</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Forma de pago</label>
                <select
                  value={newForm.payment}
                  onChange={(e) =>
                    setNewForm({ ...newForm, payment: e.target.value as SalesTicket["payment"] })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                >
                  <option value="Tarjeta">Tarjeta</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Otros">Otros</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar venta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
