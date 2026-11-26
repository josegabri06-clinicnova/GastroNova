"use client";

import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { ComensalRecord } from "@/lib/types";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "@/context/RestaurantContext";

export default function ComensalesPage() {
  const navigate = useNavigate();
  const { activeLocationId } = useRestaurant();
  const [comensales, setComensales] = useState<ComensalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTag, setFilterTag] = useState("all");

  const loadComensales = async () => {
    try {
      setLoading(true);
      setErrorState(null);
      const { data, error } = await supabase
        .from("comensales")
        .select("*")
        .eq("id_restaurante", activeLocationId)
        .order("total_reservas", { ascending: false });

      if (error) throw error;
      if (data) {
        setComensales(data as ComensalRecord[]);
      }
    } catch (err: any) {
      console.error("[Comensales] Error cargando datos:", err);
      setErrorState("No se pudo cargar el listado de clientes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComensales();
  }, [activeLocationId]);

  const filtered = useMemo(() => {
    return comensales.filter((c) => {
      const matchSearch =
        !searchTerm ||
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.telefono.includes(searchTerm);

      const matchTag = filterTag === "all" || c.etiqueta === filterTag;
      return matchSearch && matchTag;
    });
  }, [comensales, searchTerm, filterTag]);

  return (
    <div className="w-full space-y-6 font-sans">
      {/* 1. Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
            Clientes
          </h1>
          <p className="text-sm text-[#52525B] mt-0.5">
            Historial de reservas, notas y preferencias de comensales.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm"></i>
            <input
              type="text"
              placeholder="Buscar por nombre o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 bg-white border border-[#E5E7EB] rounded-lg pl-8 pr-3 py-1.5 text-sm text-[#18181B] placeholder-[#9CA3AF] focus:outline-none focus:border-[#183B6B]"
            />
          </div>

          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm text-[#18181B] focus:outline-none focus:border-[#183B6B] cursor-pointer"
          >
            <option value="all">Todas las categorías</option>
            <option value="vip">Clientes VIP</option>
            <option value="habitual">Habituales</option>
            <option value="nuevo">Nuevos</option>
            <option value="alerta_noshow">Alerta no-show</option>
          </select>
        </div>
      </div>

      {/* 2. Grid de Clientes */}
      {loading ? (
        <div className="p-16 text-center text-sm text-[#71717A] bg-white rounded-xl border border-[#E5E7EB]">
          Cargando listado de clientes...
        </div>
      ) : errorState ? (
        <div className="p-12 text-center text-sm text-[#B91C1C] bg-white rounded-xl border border-[#E5E7EB] space-y-2">
          <p>{errorState}</p>
          <button
            onClick={loadComensales}
            className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#18181B]"
          >
            Reintentar
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center text-sm text-[#52525B] bg-white rounded-xl border border-[#E5E7EB]">
          {searchTerm || filterTag !== "all"
            ? "No se han encontrado clientes con los filtros seleccionados."
            : "No hay clientes registrados todavía. Se guardarán automáticamente cuando reserven por WhatsApp o en sala."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const isVip = c.etiqueta === "vip" || (c.total_reservas || 0) >= 3;
            const hasNoShows = (c.total_no_shows || 0) > 0;

            return (
              <div
                key={c.id_comensal || c.telefono}
                className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3.5 hover:border-[#183B6B] transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-[#18181B] text-base leading-tight">
                      {c.nombre}
                    </h3>
                    <p className="text-xs text-[#71717A] font-mono mt-0.5">
                      {c.telefono}
                    </p>
                  </div>

                  {isVip && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#EEF2F9] text-[#183B6B] border border-[#D5E0F2]">
                      VIP
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAFAFA] p-3 rounded-lg border border-[#F4F4F5]">
                  <div>
                    <span className="text-[#71717A] block">Total visitas:</span>
                    <strong className="text-[#18181B] text-sm font-semibold">
                      {c.total_reservas || 1} reservas
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">No-shows:</span>
                    <strong className={`text-sm font-semibold ${hasNoShows ? "text-[#B91C1C]" : "text-[#15803D]"}`}>
                      {c.total_no_shows || 0}
                    </strong>
                  </div>
                </div>

                {c.alergenos_preferencias && (
                  <div className="text-xs bg-[#FFFBEB] border border-[#FDE68A] p-2.5 rounded-lg text-[#B45309]">
                    <span className="font-medium block text-[11px]">Notas / Alérgenos:</span>
                    {c.alergenos_preferencias}
                  </div>
                )}

                <div className="pt-2 border-t border-[#F4F4F5]">
                  <button
                    onClick={() => navigate(`/admin/chat?phone=${encodeURIComponent(c.telefono)}`)}
                    className="w-full py-2 rounded-lg border border-[#E5E7EB] hover:bg-[#F4F4F5] text-[#18181B] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className="ri-whatsapp-line text-sm text-[#15803D]"></i>
                    <span>Conversación WhatsApp</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
