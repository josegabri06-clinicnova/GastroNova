"use client";

import React, { useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { dateLabel } from "@/lib/albaranes/calculations";
import type { StaffLeave, StaffShift, StaffTimeclock } from "@/lib/gastronova-types";

export default function HorariosFichajesPage() {
  const { activeLocation, activeStaff, staff, ops, upsertShift, addTimeclock, upsertLeave } =
    useRestaurant();

  const [tab, setTab] = useState<"turnos" | "fichajes" | "ausencias">("turnos");
  const [shiftDraft, setShiftDraft] = useState<StaffShift | null>(null);
  const [clockDraft, setClockDraft] = useState<StaffTimeclock | null>(null);
  const [leaveDraft, setLeaveDraft] = useState<StaffLeave | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const staffName = (id: number) =>
    staff.find((s) => s.id_usuario === id)?.nombre || `Empleado #${id}`;

  const today = new Date().toISOString().slice(0, 10);

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftDraft) return;
    if (shiftDraft.end <= shiftDraft.start) {
      setError("La hora de salida debe ser posterior a la entrada.");
      return;
    }
    const overlaps = ops.shifts.some(
      (s) =>
        s.id !== shiftDraft.id &&
        s.employeeId === shiftDraft.employeeId &&
        s.date === shiftDraft.date &&
        !(shiftDraft.end <= s.start || shiftDraft.start >= s.end),
    );
    if (overlaps) {
      setError("El turno se solapa con otro ya asignado para este empleado.");
      return;
    }
    upsertShift(shiftDraft);
    setShiftDraft(null);
    setError("");
    setToast("Turno guardado.");
  };

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Control horario, turnos y ausencias
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Planificación de cuadrantes sin solapamientos, fichajes de jornada y vacaciones en {activeLocation.nombre}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setClockDraft({
                id: `tc-${Date.now()}`,
                employeeId: activeStaff.id_usuario,
                date: today,
                clockIn: new Date().toTimeString().slice(0, 5),
                clockOut: "17:00",
                regularHours: 4.5,
                extraHours: 0,
                source: "terminal",
                status: "Validado",
              })
            }
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-sm font-medium cursor-pointer"
          >
            + Registrar fichaje
          </button>
          <button
            type="button"
            onClick={() => {
              setError("");
              setShiftDraft({
                id: `sh-${Date.now()}`,
                employeeId: staff[0]?.id_usuario || 1,
                date: today,
                start: "13:00",
                end: "17:00",
                published: true,
              });
            }}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
          >
            + Asignar turno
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
          { id: "turnos", label: `Turnos (${ops.shifts.length})` },
          { id: "fichajes", label: `Fichajes (${ops.timeclocks.length})` },
          { id: "ausencias", label: `Ausencias (${ops.leaves.length})` },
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

      {tab === "turnos" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div tabIndex={0} role="region" aria-label="Cuadrante de turnos" className="gn-table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Empleado</th>
                  <th className="p-3 text-left">Horario</th>
                  <th className="p-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {ops.shifts.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3">{dateLabel(s.date)}</td>
                    <td className="p-3 font-medium text-[#18181B]">{staffName(s.employeeId)}</td>
                    <td className="p-3 font-mono text-xs">
                      {s.start} – {s.end}
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D]">
                        {s.published ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "fichajes" && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div tabIndex={0} role="region" aria-label="Registro de fichajes" className="gn-table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Empleado</th>
                  <th className="p-3 text-left">Entrada / Salida</th>
                  <th className="p-3 text-right">Horas Ord.</th>
                  <th className="p-3 text-right">Extras</th>
                  <th className="p-3 text-center">Origen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {ops.timeclocks.map((tc) => (
                  <tr key={tc.id}>
                    <td className="p-3">{dateLabel(tc.date)}</td>
                    <td className="p-3 font-medium">{staffName(tc.employeeId)}</td>
                    <td className="p-3 font-mono text-xs">
                      {tc.clockIn} – {tc.clockOut}
                    </td>
                    <td className="p-3 text-right">{tc.regularHours}h</td>
                    <td className="p-3 text-right">{tc.extraHours}h</td>
                    <td className="p-3 text-center text-xs uppercase">{tc.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "ausencias" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setLeaveDraft({
                  id: `lv-${Date.now()}`,
                  employeeId: activeStaff.id_usuario,
                  type: "Vacaciones",
                  startDate: today,
                  endDate: today,
                  status: "Pendiente",
                  note: "",
                })
              }
              className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-xs font-medium cursor-pointer"
            >
              + Solicitar ausencia
            </button>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div tabIndex={0} role="region" aria-label="Solicitudes de ausencia" className="gn-table-scroll">
              <table className="w-full text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                  <tr>
                    <th className="p-3 text-left">Empleado</th>
                    <th className="p-3 text-left">Tipo</th>
                    <th className="p-3 text-left">Fechas</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {ops.leaves.map((lv) => (
                    <tr key={lv.id}>
                      <td className="p-3 font-medium">{staffName(lv.employeeId)}</td>
                      <td className="p-3">{lv.type}</td>
                      <td className="p-3 text-xs">
                        {dateLabel(lv.startDate)} – {dateLabel(lv.endDate)}
                      </td>
                      <td className="p-3 text-center text-xs">{lv.status}</td>
                      <td className="p-3 text-right space-x-2">
                        {lv.status === "Pendiente" && (
                          <>
                            <button
                              type="button"
                              onClick={() => upsertLeave({ ...lv, status: "Aprobada" })}
                              className="px-2.5 py-1 rounded bg-[#F0FDF4] text-[#15803D] text-xs font-medium cursor-pointer"
                            >
                              Aprobar
                            </button>
                            <button
                              type="button"
                              onClick={() => upsertLeave({ ...lv, status: "Rechazada" })}
                              className="px-2.5 py-1 rounded bg-[#FEF2F2] text-[#B91C1C] text-xs font-medium cursor-pointer"
                            >
                              Rechazar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {shiftDraft && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveShift}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">Asignar turno</h2>
            <div className="space-y-3 text-sm">
              <select
                value={shiftDraft.employeeId}
                onChange={(e) =>
                  setShiftDraft({ ...shiftDraft, employeeId: Number(e.target.value) })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              >
                {staff.map((m) => (
                  <option key={m.id_usuario} value={m.id_usuario}>
                    {m.nombre} ({m.departamento})
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={shiftDraft.date}
                onChange={(e) => setShiftDraft({ ...shiftDraft, date: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="time"
                  value={shiftDraft.start}
                  onChange={(e) => setShiftDraft({ ...shiftDraft, start: e.target.value })}
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
                <input
                  type="time"
                  value={shiftDraft.end}
                  onChange={(e) => setShiftDraft({ ...shiftDraft, end: e.target.value })}
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
              </div>
              {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShiftDraft(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar turno
              </button>
            </div>
          </form>
        </div>
      )}

      {clockDraft && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addTimeclock(clockDraft);
              setClockDraft(null);
              setToast("Fichaje registrado.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">Registrar fichaje</h2>
            <div className="space-y-3 text-sm">
              <select
                value={clockDraft.employeeId}
                onChange={(e) =>
                  setClockDraft({ ...clockDraft, employeeId: Number(e.target.value) })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              >
                {staff.map((m) => (
                  <option key={m.id_usuario} value={m.id_usuario}>
                    {m.nombre}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="time"
                  value={clockDraft.clockIn}
                  onChange={(e) => setClockDraft({ ...clockDraft, clockIn: e.target.value })}
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
                <input
                  type="time"
                  value={clockDraft.clockOut}
                  onChange={(e) => setClockDraft({ ...clockDraft, clockOut: e.target.value })}
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClockDraft(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Guardar fichaje
              </button>
            </div>
          </form>
        </div>
      )}

      {leaveDraft && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertLeave(leaveDraft);
              setLeaveDraft(null);
              setToast("Solicitud registrada.");
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">Solicitar ausencia</h2>
            <div className="space-y-3 text-sm">
              <select
                value={leaveDraft.type}
                onChange={(e) =>
                  setLeaveDraft({
                    ...leaveDraft,
                    type: e.target.value as StaffLeave["type"],
                  })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              >
                <option value="Vacaciones">Vacaciones</option>
                <option value="Asuntos propios">Asuntos propios</option>
                <option value="Baja médica">Baja médica</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={leaveDraft.startDate}
                  onChange={(e) =>
                    setLeaveDraft({ ...leaveDraft, startDate: e.target.value })
                  }
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
                <input
                  type="date"
                  value={leaveDraft.endDate}
                  onChange={(e) =>
                    setLeaveDraft({ ...leaveDraft, endDate: e.target.value })
                  }
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLeaveDraft(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Enviar solicitud
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
