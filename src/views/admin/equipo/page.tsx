"use client";

import React, { useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import type { StaffMember, StaffRole } from "@/lib/gastronova-types";

const ROLES: { value: StaffRole; label: string }[] = [
  { value: "propietario", label: "Propietario (Acceso total)" },
  { value: "administrador", label: "Administrador / Dirección" },
  { value: "sala", label: "Jefe / Personal de Sala" },
  { value: "cocina", label: "Jefe de Cocina" },
  { value: "compras", label: "Responsable de Compras" },
  { value: "empleado", label: "Empleado" },
  { value: "gestoria", label: "Gestoría (Solo consulta fiscal)" },
];

export default function EquipoMultiLocalPage() {
  const {
    locations,
    activeLocation,
    switchLocation,
    createLocation,
    staff,
    activeStaff,
    upsertStaffMember,
  } = useRestaurant();

  const [staffModal, setStaffModal] = useState<
    (Partial<StaffMember> & { crearAcceso?: boolean }) | null
  >(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [locModal, setLocModal] = useState(false);
  const [newLoc, setNewLoc] = useState({
    nombre: "",
    cif: "",
    direccion: "",
    ciudad: "Madrid",
    aforo_maximo: 60,
  });
  const [toast, setToast] = useState("");

  return (
    <div className="w-full space-y-8 font-sans">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Equipo, roles con PIN y multi-local
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Gestiona los locales de tu grupo de restauración y los permisos por PIN táctil de tu equipo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocModal(true)}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-sm font-medium cursor-pointer"
          >
            + Nuevo local
          </button>
          <button
            type="button"
            onClick={() =>
              setStaffModal({
                nombre: "",
                email: "",
                rol: "sala",
                departamento: "Sala",
                pin_acceso: String(Math.floor(1000 + Math.random() * 9000)),
                activo: true,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium cursor-pointer"
          >
            + Nuevo miembro
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium space-y-2">
          <p>{toast}</p>
          {inviteUrl && (
            <div className="flex items-center gap-2 text-xs">
              <input
                readOnly
                value={inviteUrl}
                className="flex-1 bg-white border border-[#D5E0F2] rounded px-2 py-1 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(inviteUrl);
                }}
                className="px-2.5 py-1 rounded bg-[#183B6B] text-white cursor-pointer"
              >
                Copiar enlace
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bloque Multi-Local */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#18181B] uppercase tracking-wider">
          Establecimientos del grupo ({locations.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {locations.map((loc) => {
            const isActive = loc.id_restaurante === activeLocation.id_restaurante;
            return (
              <div
                key={loc.id_restaurante}
                className={`bg-white rounded-xl p-5 border transition-colors ${
                  isActive ? "border-[#183B6B] ring-1 ring-[#183B6B]" : "border-[#E5E7EB]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#18181B]">{loc.nombre}</h3>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      {loc.direccion || "Sin dirección"} · {loc.ciudad || "Madrid"}
                    </p>
                  </div>
                  {isActive && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B]">
                      Activo
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-[#52525B]">
                  <span>CIF: {loc.cif || "N/D"}</span>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => switchLocation(loc.id_restaurante)}
                      className="text-[#183B6B] font-semibold hover:underline cursor-pointer"
                    >
                      Cambiar a este local →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bloque Equipo & PIN */}
      <section className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              Personal de {activeLocation.nombre}
            </h2>
            <p className="text-xs text-[#71717A]">
              Sesión activa actual: <strong>{activeStaff.nombre}</strong> ({activeStaff.rol})
            </p>
          </div>
        </div>
        <div tabIndex={0} role="region" aria-label="Listado de personal y roles" className="gn-table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
              <tr>
                <th className="p-3 text-left">Nombre</th>
                <th className="p-3 text-left">Departamento</th>
                <th className="p-3 text-left">Rol</th>
                <th className="p-3 text-center">PIN Terminal</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {staff.map((m) => (
                <tr key={m.id_usuario} className="hover:bg-[#FAFAFA]">
                  <td className="p-3 font-medium text-[#18181B]">{m.nombre}</td>
                  <td className="p-3 text-xs text-[#52525B]">{m.departamento}</td>
                  <td className="p-3 text-xs capitalize">{m.rol}</td>
                  <td className="p-3 text-center font-mono text-xs">{m.pin_acceso}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => setStaffModal(m)}
                      className="px-3 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#183B6B] cursor-pointer"
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {staffModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!staffModal.nombre?.trim()) return;
              setInviteUrl(null);
              const res = await upsertStaffMember({
                ...staffModal,
                nombre: staffModal.nombre.trim(),
              });
              setStaffModal(null);
              if (res?.inviteLink) {
                setInviteUrl(res.inviteLink);
                setToast(
                  res.emailSent
                    ? "Empleado guardado e invitación enviada por correo (enlace de respaldo abajo)."
                    : "Empleado guardado. Comparte este enlace seguro para que active su contraseña:",
                );
              } else {
                setToast("Miembro del equipo guardado.");
              }
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              {staffModal.id_usuario ? "Editar empleado" : "Nuevo miembro"}
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Nombre completo</label>
                <input
                  required
                  value={staffModal.nombre || ""}
                  onChange={(e) =>
                    setStaffModal({ ...staffModal, nombre: e.target.value })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">
                  Correo electrónico (para inicio de sesión seguro)
                </label>
                <input
                  type="email"
                  value={staffModal.email || ""}
                  onChange={(e) =>
                    setStaffModal({ ...staffModal, email: e.target.value })
                  }
                  placeholder="empleado@turestaurante.es"
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#71717A] block mb-1">Rol</label>
                  <select
                    value={staffModal.rol || "sala"}
                    onChange={(e) =>
                      setStaffModal({
                        ...staffModal,
                        rol: e.target.value as StaffRole,
                      })
                    }
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#71717A] block mb-1">PIN (4 dígitos)</label>
                  <input
                    maxLength={4}
                    pattern="\d{4}"
                    placeholder="Ej. 3333"
                    value={staffModal.pin_acceso === "••••" ? "" : (staffModal.pin_acceso || "")}
                    onChange={(e) =>
                      setStaffModal({ ...staffModal, pin_acceso: e.target.value })
                    }
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#71717A] block mb-1">Departamento</label>
                <input
                  value={staffModal.departamento || "Sala"}
                  onChange={(e) =>
                    setStaffModal({ ...staffModal, departamento: e.target.value })
                  }
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-1.5"
                />
              </div>
              {staffModal.email && (
                <label className="flex items-center gap-2 text-xs text-[#183B6B] pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(staffModal.crearAcceso)}
                    onChange={(e) =>
                      setStaffModal({ ...staffModal, crearAcceso: e.target.checked })
                    }
                  />
                  <span>Generar cuenta de acceso e invitación por enlace seguro</span>
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStaffModal(null)}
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

      {locModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await createLocation(newLoc);
              if (res.ok) {
                setLocModal(false);
                setToast("Nuevo establecimiento creado y activado.");
              }
            }}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-[#18181B]">
              Alta de nuevo restaurante (Multi-Local)
            </h2>
            <div className="space-y-3 text-sm">
              <input
                required
                placeholder="Nombre del restaurante (ej. La Salina Chamberí)"
                value={newLoc.nombre}
                onChange={(e) => setNewLoc({ ...newLoc, nombre: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
              <input
                placeholder="CIF / NIF"
                value={newLoc.cif}
                onChange={(e) => setNewLoc({ ...newLoc, cif: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
              <input
                placeholder="Dirección"
                value={newLoc.direccion}
                onChange={(e) => setNewLoc({ ...newLoc, direccion: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Ciudad"
                  value={newLoc.ciudad}
                  onChange={(e) => setNewLoc({ ...newLoc, ciudad: e.target.value })}
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Aforo máx."
                  value={newLoc.aforo_maximo}
                  onChange={(e) =>
                    setNewLoc({ ...newLoc, aforo_maximo: Number(e.target.value) })
                  }
                  className="border border-[#E5E7EB] rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLocModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
              >
                Crear establecimiento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
