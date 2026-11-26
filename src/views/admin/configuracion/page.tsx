"use client";

import React, { useEffect, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { useNavigate } from "react-router-dom";
import { GASTRONOVA_PLANS, resolvePlanByQuota } from "@/lib/plans";

export default function ConfiguracionRestaurantePage() {
  const navigate = useNavigate();
  const { activeLocation, updateLocation, aiQuota, isSuperAdmin } = useRestaurant();
  const activePlan = resolvePlanByQuota(aiQuota.cuota_limite, activeLocation.plan);
  const quotaPct = Math.min(
    100,
    Math.round((aiQuota.documentos_procesados / Math.max(1, aiQuota.cuota_limite)) * 100),
  );
  const [updatingPlan, setUpdatingPlan] = useState(false);

  const [form, setForm] = useState({
    nombre: activeLocation.nombre || "",
    cif: activeLocation.cif || "",
    direccion: activeLocation.direccion || "",
    ciudad: activeLocation.ciudad || "Madrid",
    telefono: activeLocation.telefono || "",
    email: activeLocation.email || "",
    email_gestoria: activeLocation.email_gestoria || "",
    fondo_caja_defecto: activeLocation.fondo_caja_defecto || 300,
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setForm({
      nombre: activeLocation.nombre || "",
      cif: activeLocation.cif || "",
      direccion: activeLocation.direccion || "",
      ciudad: activeLocation.ciudad || "Madrid",
      telefono: activeLocation.telefono || "",
      email: activeLocation.email || "",
      email_gestoria: activeLocation.email_gestoria || "",
      fondo_caja_defecto: activeLocation.fondo_caja_defecto || 300,
    });
  }, [activeLocation]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    await updateLocation(form);
    setSaving(false);
    setSavedMsg("Configuración del restaurante guardada correctamente.");
    setTimeout(() => setSavedMsg(""), 4000);
  };

  return (
    <div className="w-full max-w-4xl space-y-6 font-sans">
      <div className="pb-4 border-b border-[#E5E7EB]">
        <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
          Configuración del restaurante
        </h1>
        <p className="text-sm text-[#52525B] mt-0.5">
          Datos fiscales para extracción OCR, gestoría, fondo de caja y estado de tu plan GastroNova.
        </p>
      </div>

      {savedMsg && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-5"
      >
        <h2 className="text-base font-semibold text-[#18181B]">
          Datos generales y fiscales del establecimiento
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-xs text-[#71717A] block mb-1">Nombre comercial</label>
            <input
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">
              CIF / NIF del restaurante (evita confusión en OCR)
            </label>
            <input
              value={form.cif}
              onChange={(e) => setForm({ ...form, cif: e.target.value })}
              placeholder="B12345678"
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">Dirección</label>
            <input
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">Ciudad</label>
            <input
              value={form.ciudad}
              onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">Teléfono</label>
            <input
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">Email del restaurante</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">
              Email de gestoría / asesor fiscal
            </label>
            <input
              type="email"
              value={form.email_gestoria}
              onChange={(e) => setForm({ ...form, email_gestoria: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-[#71717A] block mb-1">
              Fondo de caja por defecto (€)
            </label>
            <input
              type="number"
              step="10"
              value={form.fondo_caja_defecto}
              onChange={(e) =>
                setForm({ ...form, fondo_caja_defecto: Number(e.target.value) })
              }
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#18181B]">
              Plan {activePlan.nombre} · Cuota IA ({aiQuota.periodo})
            </h3>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B]">
              {activePlan.precioMensualEur} €/mes
            </span>
          </div>
          <p className="text-xs text-[#52525B]">
            Procesados: <strong>{aiQuota.documentos_procesados}</strong> de{" "}
            <strong>{aiQuota.cuota_limite}</strong> albaranes/facturas incluidos este mes ({quotaPct}%).
          </p>
          <div className="w-full h-2 rounded-full bg-[#F4F4F5] overflow-hidden">
            <div
              className="h-full bg-[#183B6B] transition-all"
              style={{ width: `${quotaPct}%` }}
            />
          </div>
          <div className="pt-1 grid grid-cols-3 gap-2 text-[11px]">
            {Object.values(GASTRONOVA_PLANS).map((p) => {
              const isCurrent = p.id === activePlan.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!isSuperAdmin || updatingPlan || isCurrent}
                  onClick={async () => {
                    if (!isSuperAdmin || isCurrent) return;
                    setUpdatingPlan(true);
                    await updateLocation({
                      ...form,
                      plan: p.id,
                      cuota_albaranes_mes: p.cuotaAlbaranesMes,
                    });
                    setUpdatingPlan(false);
                    setSavedMsg(`Plan cambiado a ${p.nombre} (${p.cuotaAlbaranesMes} docs IA/mes).`);
                    setTimeout(() => setSavedMsg(""), 4000);
                  }}
                  title={
                    isSuperAdmin
                      ? `Asignar plan ${p.nombre} (${p.cuotaAlbaranesMes} docs/mes)`
                      : "Contacta con soporte para cambiar de plan"
                  }
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    isCurrent
                      ? "border-[#183B6B] bg-[#EEF2F9]/60 text-[#183B6B]"
                      : isSuperAdmin
                        ? "border-[#E5E7EB] text-[#18181B] hover:border-[#183B6B] hover:bg-[#FAFAFA] cursor-pointer"
                        : "border-[#E5E7EB] text-[#71717A] opacity-80 cursor-default"
                  }`}
                >
                  <p className="font-semibold flex items-center justify-between gap-1">
                    <span>{p.nombre}</span>
                    {isSuperAdmin && !isCurrent && (
                      <span className="text-[10px] text-[#183B6B]">Activar</span>
                    )}
                  </p>
                  <p>{p.cuotaAlbaranesMes} docs/mes</p>
                </button>
              );
            })}
          </div>
          {isSuperAdmin && (
            <p className="text-[11px] text-[#183B6B]">
              Modo SuperAdmin: puedes cambiar el plan de este restaurante en 1 clic.
            </p>
          )}
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">
              Equipo, roles, Kiosko PIN y multi-local
            </h3>
            <p className="text-xs text-[#52525B] mt-0.5">
              Gestiona permisos, PINs táctiles de 4 dígitos e invitaciones de acceso.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/equipo")}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] hover:bg-[#F4F4F5] cursor-pointer"
          >
            Ir a Equipo →
          </button>
        </div>
      </div>
    </div>
  );
}
