"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRestaurant } from "@/context/RestaurantContext";
import { authFetch } from "@/lib/auth-fetch";
import { compressDocumentFiles } from "@/lib/image-compress";
import {
  cents,
  dateLabel,
  detectPriceAlerts,
  docTotal,
  lineBase,
  money,
  taxBreakdown,
} from "@/lib/albaranes/calculations";
import {
  createDocumentsZip,
  downloadAccountingExcel,
  downloadBlob,
  printOfficialAccountingReport,
} from "@/lib/albaranes/export";
import {
  getLocalOriginalFile,
  saveLocalOriginalFile,
} from "@/lib/albaranes/file-store";
import type {
  DocLine,
  ExtractedDocResult,
  PurchaseDoc,
  SupplierRecord,
} from "@/lib/gastronova-types";
import AiScanProgress from "@/components/AiScanProgress";

interface PreviewItem {
  url: string;
  mime: string;
  name: string;
}

function DocumentOriginalViewer({
  doc,
  restaurantId,
}: {
  doc: PurchaseDoc;
  restaurantId: number;
}) {
  const [items, setItems] = useState<PreviewItem[]>([]);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setPage(0);
    setZoom(1);
    setRotation(0);
    setMissing(false);
    let alive = true;
    const urls: string[] = [];

    if (doc.previewUrls?.length) {
      setItems(
        doc.previewUrls.map((url, idx) => ({
          url,
          mime: url.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg",
          name: `${doc.type} ${doc.number} (${idx + 1}/${doc.previewUrls!.length})`,
        })),
      );
      return;
    }

    const fileIds = doc.files || [];
    if (!fileIds.length) {
      setItems([]);
      return;
    }

    Promise.all(
      fileIds.map(async (fid) => {
        if (fid.includes("/")) {
          const res = await authFetch(
            `/api/albaranes/file?restaurantId=${restaurantId}&path=${encodeURIComponent(fid)}`,
          );
          if (res.ok) return await res.blob();
        }
        return await getLocalOriginalFile(fid);
      }),
    )
      .then((blobs) => {
        if (!alive) return;
        const resolved: PreviewItem[] = [];
        blobs.forEach((blob, i) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            urls.push(url);
            resolved.push({
              url,
              mime: doc.mimes?.[i] || blob.type || "image/jpeg",
              name: doc.filenames?.[i] || `Página ${i + 1}`,
            });
          }
        });
        if (!resolved.length) setMissing(true);
        setItems(resolved);
      })
      .catch(() => {
        if (alive) setMissing(true);
      });

    return () => {
      alive = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [doc, restaurantId]);

  const current = items[Math.min(page, Math.max(0, items.length - 1))];
  const isPdf = current?.mime === "application/pdf";

  if (!items.length) {
    return (
      <div className="h-full min-h-[340px] flex flex-col items-center justify-center bg-[#FAFAFA] border border-[#E5E7EB] rounded-xl p-6 text-center">
        <i className="ri-file-text-line text-3xl text-[#9CA3AF] mb-2"></i>
        <p className="text-sm font-medium text-[#18181B]">
          {missing ? "Original no disponible en este navegador" : "Documento registrado sin archivo adjunto"}
        </p>
        <p className="text-xs text-[#71717A] mt-1">
          {doc.type} {doc.number} · {dateLabel(doc.date)}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border border-[#E5E7EB] rounded-xl overflow-hidden bg-[#FAFAFA]">
      <div className="px-3 py-2 bg-white border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#18181B] truncate max-w-[180px]">
            {current?.name}
          </span>
          {items.length > 1 && (
            <div className="flex items-center gap-1">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                    page === i
                      ? "bg-[#183B6B] text-white"
                      : "bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B]"
                  }`}
                >
                  Pág. {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!isPdf && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
                className="px-2 py-1 rounded border border-[#E5E7EB] bg-white text-xs hover:bg-[#F4F4F5] cursor-pointer"
                title="Alejar"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="px-2 py-1 rounded border border-[#E5E7EB] bg-white text-xs hover:bg-[#F4F4F5] cursor-pointer"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.35).toFixed(2))))}
                className="px-2 py-1 rounded border border-[#E5E7EB] bg-white text-xs hover:bg-[#F4F4F5] cursor-pointer"
                title="Acercar"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="px-2 py-1 rounded border border-[#E5E7EB] bg-white text-xs hover:bg-[#F4F4F5] cursor-pointer"
                title="Rotar 90°"
              >
                <i className="ri-clockwise-line"></i>
              </button>
            </>
          )}
          {current && (
            <a
              href={current.url}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-1 rounded border border-[#E5E7EB] bg-white text-xs text-[#183B6B] hover:bg-[#EEF2F9]"
            >
              Abrir
            </a>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-[380px] max-h-[68vh] overflow-auto flex items-center justify-center p-3">
        {isPdf ? (
          <iframe
            src={current.url}
            title={current.name}
            className="w-full h-[540px] rounded border border-[#E5E7EB] bg-white"
          />
        ) : (
          <img
            src={current.url}
            alt={current.name}
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transformOrigin: "center center",
            }}
            className="max-w-full max-h-[60vh] object-contain transition-transform duration-150 rounded"
          />
        )}
      </div>
    </div>
  );
}

export default function AlbaranesPage() {
  const {
    activeLocationId,
    activeLocation,
    activeStaff,
    aiQuota,
    setAiQuota,
    ops,
    saveDocument,
    deleteDocuments,
    upsertSupplier,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<"bandeja" | "gastos" | "gestoria">("bandeja");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [typeFilter, setTypeFilter] = useState("Todos");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Upload & Gemini extraction modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [compressInfo, setCompressInfo] = useState("");
  const [visionInfo, setVisionInfo] = useState<{
    configured: boolean;
    provider: string;
    model: string | null;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Workbench review modal
  const [draft, setDraft] = useState<PurchaseDoc | null>(null);
  const [draftError, setDraftError] = useState("");
  const [mobileDraftTab, setMobileDraftTab] = useState<"lines" | "original">("lines");
  const [showWarnings, setShowWarnings] = useState(false);
  const [toast, setToast] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const fileThumbs = useMemo(
    () =>
      uploadFiles.map((f) => ({
        file: f,
        isPdf: f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
        url: f.type.startsWith("image/") ? URL.createObjectURL(f) : "",
      })),
    [uploadFiles],
  );

  useEffect(() => {
    return () => {
      fileThumbs.forEach((t) => {
        if (t.url) URL.revokeObjectURL(t.url);
      });
    };
  }, [fileThumbs]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  useEffect(() => {
    if (!uploadOpen) return;
    authFetch(`/api/albaranes/extract?restaurantId=${activeLocationId}`)
      .then((r) => r.json())
      .then((d) => {
        setVisionInfo({
          configured: Boolean(d.configured),
          provider: d.provider || "offline-fallback",
          model: d.model || null,
        });
        if (d.quota) setAiQuota(d.quota);
      })
      .catch(() => {});
  }, [uploadOpen, activeLocationId, setAiQuota]);

  const supplierName = (id: string, raw?: string) =>
    ops.suppliers.find((s) => s.id === id)?.name || raw || id;

  const filteredDocs = useMemo(() => {
    return ops.documents.filter((d) => {
      const sName = supplierName(d.supplier, d.supplierNameRaw).toLowerCase();
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        d.number.toLowerCase().includes(q) ||
        sName.includes(q) ||
        d.lines.some((l) => (l.rawName || "").toLowerCase().includes(q));
      const matchStatus = statusFilter === "Todos" || d.status === statusFilter;
      const matchType = typeFilter === "Todos" || d.type === typeFilter;
      const matchSupplier = !supplierFilter || d.supplier === supplierFilter;
      return matchSearch && matchStatus && matchType && matchSupplier;
    });
  }, [ops.documents, ops.suppliers, search, statusFilter, typeFilter, supplierFilter]);

  const metrics = useMemo(() => {
    const validated = ops.documents.filter(
      (d) => d.status === "Validado" || d.status === "Pagado",
    );
    const pending = ops.documents.filter((d) => d.status === "Pendiente de revisión");
    const incidents = ops.documents.filter((d) => d.status === "Incidencia");
    const totalValidated = validated.reduce((s, d) => s + docTotal(d), 0);
    const totalPending = pending.reduce((s, d) => s + docTotal(d), 0);
    return {
      totalCount: ops.documents.length,
      pendingCount: pending.length,
      incidentsCount: incidents.length,
      totalValidated,
      totalPending,
    };
  }, [ops.documents]);

  const handlePickFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const valid: File[] = [];
    for (const f of Array.from(list)) {
      const ok =
        ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(f.type) ||
        f.name.toLowerCase().endsWith(".pdf");
      if (!ok || f.size > 12 * 1024 * 1024) {
        setExtractError(`El archivo «${f.name}» debe ser JPG, PNG, WebP o PDF de hasta 12 MB.`);
        return;
      }
      valid.push(f);
    }
    setUploadFiles((prev) => [...prev, ...valid].slice(0, 6));
    setExtractError("");
  };

  const handleExtractWithAI = async () => {
    if (!uploadFiles.length) return;
    setExtracting(true);
    setExtractError("");
    setCompressInfo("");

    try {
      const { files: optimizedFiles, savedBytes } = await compressDocumentFiles(uploadFiles);
      if (savedBytes > 1024) {
        setCompressInfo(
          `Imágenes optimizadas antes de enviar (-${(savedBytes / 1024).toFixed(0)} KB).`,
        );
      }

      const form = new FormData();
      form.append("restaurantId", String(activeLocationId));
      form.append(
        "catalog",
        JSON.stringify({ suppliers: ops.suppliers, products: ops.products }),
      );
      optimizedFiles.forEach((f) => form.append("files", f));

      const res = await authFetch("/api/albaranes/extract", {
        method: "POST",
        body: form,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Error ${res.status} al extraer documento.`);
      }

      if (data.quota) setAiQuota(data.quota);

      const extracted = data as ExtractedDocResult;
      const docId = `doc-${Date.now()}`;
      const storedMimes: string[] = [];
      const storedNames: string[] = [];

      // Try private Supabase Storage first, keep local IndexedDB as cache
      let storedIds: string[] = [];
      try {
        const upForm = new FormData();
        upForm.append("restaurantId", String(activeLocationId));
        upForm.append("docId", docId);
        optimizedFiles.forEach((f) => upForm.append("files", f));
        const upRes = await authFetch("/api/albaranes/file", {
          method: "POST",
          body: upForm,
        });
        if (upRes.ok) {
          const upJson = await upRes.json();
          if (Array.isArray(upJson.paths)) storedIds = upJson.paths;
        }
      } catch {}

      for (let i = 0; i < optimizedFiles.length; i++) {
        const fid = storedIds[i] || `${docId}-${i}`;
        if (!storedIds[i]) storedIds.push(fid);
        await saveLocalOriginalFile(fid, optimizedFiles[i]).catch(() => {});
        storedMimes.push(optimizedFiles[i].type || "image/jpeg");
        storedNames.push(optimizedFiles[i].name);
      }

      const alerts = detectPriceAlerts(extracted.lines, extracted.supplier, ops, 5);
      const newDoc: PurchaseDoc = {
        id: docId,
        number: extracted.number,
        supplier: extracted.supplier,
        supplierNameRaw: extracted.matchedNewSupplier?.name,
        date: extracted.date,
        type: extracted.type,
        status: "Pendiente de revisión",
        lines: extracted.lines,
        printedBase: extracted.printedBase,
        printedTotal: extracted.printedTotal,
        extractionMeta: {
          ...extracted.extractionMeta,
          priceAlerts: alerts,
        },
        history: [
          `${activeStaff.nombre} · Extracción IA (${extracted.extractionMeta.engine}, confianza ${extracted.extractionMeta.confidence}%)`,
        ],
        files: storedIds,
        mimes: storedMimes,
        filenames: storedNames,
        subDocuments: extracted.subDocuments,
      };

      await saveDocument(newDoc);
      setUploadOpen(false);
      setUploadFiles([]);
      setDraft({ ...newDoc, lines: newDoc.lines.map((l) => ({ ...l })) });
      setDraftError("");
      showToast("Documento leído con Gemini Vision. Revisa las líneas y valida.");
    } catch (err) {
      setExtractError(
        err instanceof Error ? err.message : "No se pudo procesar el documento.",
      );
    } finally {
      setExtracting(false);
    }
  };

  const duplicateExists = useMemo(() => {
    if (!draft) return false;
    return ops.documents.some(
      (d) =>
        d.id !== draft.id &&
        d.supplier === draft.supplier &&
        d.type === draft.type &&
        d.number.trim().toLowerCase() === draft.number.trim().toLowerCase(),
    );
  }, [draft, ops.documents]);

  const handleSaveDraft = async (nextStatus: PurchaseDoc["status"]) => {
    if (!draft) return;
    if (nextStatus === "Validado" && duplicateExists) {
      setDraftError(
        "Ya existe otro documento validado o registrado con este mismo proveedor, tipo y número.",
      );
      return;
    }

    const updated: PurchaseDoc = {
      ...draft,
      number: draft.number.trim() || "S/N",
      status: nextStatus,
      history: [
        ...draft.history,
        `${activeStaff.nombre} · ${nextStatus} · ${money(docTotal(draft))}`,
      ],
    };
    await saveDocument(updated);
    setDraft(null);
    setDraftError("");
    showToast(`Documento ${updated.number} guardado como ${nextStatus.toLowerCase()}.`);
  };

  const handleQuickCreateSupplier = async () => {
    if (!draft?.supplierNameRaw) return;
    const newSup: SupplierRecord = {
      id: `sup-${Date.now()}`,
      name: draft.supplierNameRaw,
      legal: draft.supplierNameRaw,
      tax: "",
      phone: "",
      email: "",
      category: "General",
      contact: "",
      terms: "30 días",
      notes: "Alta rápida desde lectura de albarán IA.",
      active: true,
    };
    await upsertSupplier(newSup);
    setDraft({ ...draft, supplier: newSup.id });
    showToast(`Proveedor «${newSup.name}» creado y vinculado.`);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const target = selectedIds.length
        ? ops.documents.filter((d) => selectedIds.includes(d.id))
        : filteredDocs;
      const blob = await createDocumentsZip(
        target,
        ops.suppliers,
        ops.products,
        activeLocation,
      );
      downloadBlob(
        blob,
        `GastroNova_Gestoria_${activeLocation.slug || "local"}_${new Date().toISOString().slice(0, 10)}.zip`,
      );
      showToast(`Pack ZIP generado con ${target.length} documento(s) y Libro Excel.`);
    } finally {
      setIsExporting(false);
    }
  };

  const draftBreakdown = draft ? taxBreakdown(draft) : null;
  const draftTotalVal = draftBreakdown?.total ?? 0;
  const draftDelta =
    draft?.printedTotal !== undefined ? cents(draftTotalVal - draft.printedTotal) : 0;

  return (
    <div className="w-full space-y-6 font-sans">
      {/* Cabecera */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
              Albaranes y facturas de compra
            </h1>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B] border border-[#D5E0F2]">
              IA · {aiQuota.documentos_procesados}/{aiQuota.cuota_limite} mes
            </span>
          </div>
          <p className="text-sm text-[#52525B] mt-0.5">
            Lectura multimodal con Gemini Vision, cuadre al céntimo y control multi-IVA para {activeLocation.nombre}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadAccountingExcel(
                filteredDocs,
                ops.suppliers,
                ops.products,
                activeLocation,
                `GastroNova_Compras_${activeLocation.slug}`,
              )
            }
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#18181B] hover:bg-[#F4F4F5] text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <i className="ri-file-excel-2-line text-[#183B6B]"></i>
            <span>Excel 303</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportZip}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#18181B] hover:bg-[#F4F4F5] text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <i className="ri-folder-zip-line text-[#183B6B]"></i>
            <span>{isExporting ? "Generando ZIP..." : "Pack ZIP Gestoría"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setExtractError("");
              setCompressInfo("");
              setUploadFiles([]);
              setUploadOpen(true);
            }}
            className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <i className="ri-camera-lens-line"></i>
            <span>Subir albarán / factura IA</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-[#EEF2F9] border border-[#D5E0F2] text-[#183B6B] px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="text-xs underline cursor-pointer">
            Cerrar
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Compras validadas</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">{money(metrics.totalValidated)}</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Pendientes de revisar</span>
          <p className="text-2xl font-semibold text-[#B45309] mt-1">
            {metrics.pendingCount} <span className="text-sm font-normal text-[#71717A]">({money(metrics.totalPending)})</span>
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Incidencias abiertas</span>
          <p className="text-2xl font-semibold text-[#18181B] mt-1">{metrics.incidentsCount}</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4">
          <span className="text-xs font-medium text-[#71717A] block">Cuota IA disponible</span>
          <p className="text-2xl font-semibold text-[#183B6B] mt-1">
            {aiQuota.restantes} <span className="text-sm font-normal text-[#71717A]">docs</span>
          </p>
        </div>
      </div>

      {/* Tabs + Filtros */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-lg text-xs w-fit">
            {[
              { id: "bandeja", label: "Bandeja de documentos" },
              { id: "gastos", label: "Libro de IVA" },
              { id: "gestoria", label: "Imprimir / Exportar" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? "bg-white text-[#18181B] font-semibold shadow-2xs"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar nº, proveedor o producto..."
              className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm w-56"
            />
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              <option value="">Todos los proveedores</option>
              {ops.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              <option value="Todos">Todos los tipos</option>
              <option value="Albarán">Albarán</option>
              <option value="Factura">Factura</option>
              <option value="Abono">Abono</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-sm cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente de revisión">Pendiente de revisión</option>
              <option value="Validado">Validado</option>
              <option value="Incidencia">Incidencia</option>
              <option value="Pagado">Pagado</option>
            </select>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="px-4 py-2.5 bg-[#EEF2F9] border-b border-[#D5E0F2] flex items-center justify-between text-xs">
            <span className="font-semibold text-[#183B6B]">
              {selectedIds.length} documento(s) seleccionado(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1 rounded border border-[#D5E0F2] bg-white text-[#183B6B] cursor-pointer"
              >
                Deseleccionar
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDocuments(selectedIds);
                  setSelectedIds([]);
                  showToast("Documentos eliminados.");
                }}
                className="px-2.5 py-1 rounded bg-[#B91C1C] text-white cursor-pointer"
              >
                Eliminar seleccionados
              </button>
            </div>
          </div>
        )}

        {activeTab === "bandeja" && (
          <>
            {/* Tarjetas táctiles en móvil (< md) */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {filteredDocs.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#71717A]">
                  No hay albaranes ni facturas con los filtros seleccionados.
                </div>
              ) : (
                filteredDocs.map((doc) => {
                  const b = taxBreakdown(doc);
                  const balanced = doc.extractionMeta?.mathBalanced ?? true;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setDraft({ ...doc, lines: doc.lines.map((l) => ({ ...l })) });
                        setDraftError("");
                        setMobileDraftTab("lines");
                      }}
                      className="w-full p-4 text-left hover:bg-[#FAFAFA] active:bg-[#F4F4F5] transition-colors space-y-2 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#18181B] truncate">
                            {supplierName(doc.supplier, doc.supplierNameRaw)}
                          </p>
                          <p className="text-xs text-[#71717A] mt-0.5">
                            {doc.type} {doc.number} · {dateLabel(doc.date)}
                          </p>
                        </div>
                        <span className="text-base font-semibold text-[#183B6B] shrink-0">
                          {money(b.total)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                              doc.status === "Validado" || doc.status === "Pagado"
                                ? "bg-[#F0FDF4] text-[#15803D]"
                                : doc.status === "Incidencia"
                                  ? "bg-[#FEF2F2] text-[#B91C1C]"
                                  : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {doc.status}
                          </span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                              balanced
                                ? "bg-[#EEF2F9] text-[#183B6B]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {balanced ? "Cuadrado" : "Revisar"} · {doc.extractionMeta?.confidence ?? 99}%
                          </span>
                        </div>
                        <span className="text-xs font-medium text-[#183B6B]">
                          Revisar →
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Tabla completa en iPad/Desktop (>= md) */}
            <div tabIndex={0} role="region" aria-label="Bandeja de albaranes y facturas" className="hidden md:block gn-table-scroll">
              <table className="w-full text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-xs text-[#71717A] uppercase">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        filteredDocs.length > 0 &&
                        selectedIds.length === filteredDocs.length
                      }
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked ? filteredDocs.map((d) => d.id) : [],
                        )
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Documento</th>
                  <th className="p-3 text-left">Proveedor</th>
                  <th className="p-3 text-right">Base Imp.</th>
                  <th className="p-3 text-right">Total c/IVA</th>
                  <th className="p-3 text-center">IA / Cuadre</th>
                  <th className="p-3 text-center">Estado</th>
                  <th className="p-3 text-right">Revisión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-sm text-[#71717A]">
                      No hay albaranes ni facturas con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => {
                    const b = taxBreakdown(doc);
                    const balanced = doc.extractionMeta?.mathBalanced ?? true;
                    return (
                      <tr key={doc.id} className="hover:bg-[#FAFAFA]">
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(doc.id)}
                            onChange={(e) =>
                              setSelectedIds((prev) =>
                                e.target.checked
                                  ? [...prev, doc.id]
                                  : prev.filter((x) => x !== doc.id),
                              )
                            }
                          />
                        </td>
                        <td className="p-3 whitespace-nowrap text-[#52525B]">
                          {dateLabel(doc.date)}
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-[#18181B]">{doc.number}</span>
                          <span className="ml-2 text-xs text-[#71717A]">{doc.type}</span>
                        </td>
                        <td className="p-3 text-[#18181B]">
                          {supplierName(doc.supplier, doc.supplierNameRaw)}
                        </td>
                        <td className="p-3 text-right text-[#52525B]">
                          {money(b.baseTotal)}
                        </td>
                        <td className="p-3 text-right font-semibold text-[#18181B]">
                          {money(b.total)}
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              balanced
                                ? "bg-[#F0FDF4] text-[#15803D]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {balanced ? "Cuadrado" : "Revisar"} · {doc.extractionMeta?.confidence ?? 99}%
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                              doc.status === "Validado" || doc.status === "Pagado"
                                ? "bg-[#F0FDF4] text-[#15803D]"
                                : doc.status === "Incidencia"
                                  ? "bg-[#FEF2F2] text-[#B91C1C]"
                                  : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft({ ...doc, lines: doc.lines.map((l) => ({ ...l })) });
                              setDraftError("");
                              setMobileDraftTab("lines");
                            }}
                            className="px-3 py-1 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#183B6B] cursor-pointer"
                          >
                            Revisar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </>
        )}

        {activeTab === "gastos" && (
          <div className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#18181B]">
              Desglose de IVA Soportado por Tipo (4% / 10% / 21%)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[4, 10, 21].map((rate) => {
                const docsVal = filteredDocs.filter(
                  (d) => d.status === "Validado" || d.status === "Pagado",
                );
                const sumBase = docsVal.reduce((acc, d) => {
                  const found = taxBreakdown(d).byRate.find((r) => r.rate === rate);
                  return acc + (found?.base || 0);
                }, 0);
                const sumTax = docsVal.reduce((acc, d) => {
                  const found = taxBreakdown(d).byRate.find((r) => r.rate === rate);
                  return acc + (found?.tax || 0);
                }, 0);
                return (
                  <div key={rate} className="border border-[#E5E7EB] rounded-xl p-4 bg-[#FAFAFA]">
                    <span className="text-xs font-semibold text-[#183B6B]">IVA {rate}%</span>
                    <p className="text-lg font-semibold text-[#18181B] mt-1">
                      Base: {money(sumBase)}
                    </p>
                    <p className="text-sm text-[#52525B]">Cuota soportada: {money(sumTax)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "gestoria" && (
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#18181B]">
                Libro Oficial para Asesoría Fiscal ({activeLocation.email_gestoria || "Sin email configurado"})
              </h2>
              <p className="text-xs text-[#71717A] mt-1">
                Descarga el Excel con 3 hojas (Facturas, Detalle de Productos y Resumen IVA 303), el ZIP con originales o imprime el libro oficial.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                printOfficialAccountingReport(filteredDocs, ops.suppliers, activeLocation)
              }
              className="px-4 py-2 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
            >
              Imprimir Libro Oficial PDF
            </button>
          </div>
        )}
      </div>

      {/* Modal Subir Albarán / Factura IA */}
      {uploadOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-t-2xl sm:rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92dvh] overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#18181B]">
                  Subir o fotografiar albarán IA
                </h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                  {visionInfo?.configured
                    ? `Gemini Vision (${visionInfo.model})`
                    : "Motor IA listo"}{" "}
                  · Cuota: {aiQuota.restantes}/{aiQuota.cuota_limite} mes
                </p>
              </div>
              <button
                type="button"
                disabled={extracting}
                onClick={() => setUploadOpen(false)}
                aria-label="Cerrar"
                className="p-2 rounded-lg hover:bg-[#F4F4F5] cursor-pointer disabled:opacity-40"
              >
                <i aria-hidden="true" className="ri-close-line text-lg"></i>
              </button>
            </div>

            {extracting ? (
              <AiScanProgress
                title="Leyendo documento con IA"
                fileCount={uploadFiles.length || 1}
              />
            ) : (
              <>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePickFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#D1D5DB] hover:border-[#183B6B] rounded-2xl p-6 sm:p-8 text-center cursor-pointer bg-[#FAFAFA] transition-colors"
                >
                  <i aria-hidden="true" className="ri-upload-cloud-2-line text-3xl text-[#183B6B] mb-2 block"></i>
                  <p className="text-sm font-semibold text-[#18181B]">
                    Elige archivos, galería o PDF (máx. 6 páginas)
                  </p>
                  <p className="text-xs text-[#71717A] mt-1">
                    Compatible con JPG, PNG, WebP y PDF · Compresión automática
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf,application/pdf"
                    onChange={(e) => handlePickFiles(e.target.files)}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePickFiles(e.target.files)}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2.5 rounded-xl border border-[#D5E0F2] bg-[#EEF2F9] hover:bg-[#E1E9F6] text-[#183B6B] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <i aria-hidden="true" className="ri-folder-open-line text-sm"></i>
                    <span>Archivos / Fotos / PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-[#18181B] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <i aria-hidden="true" className="ri-camera-line text-sm text-[#183B6B]"></i>
                    <span>Hacer foto ahora</span>
                  </button>
                </div>

                {fileThumbs.length > 0 && (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {fileThumbs.map((t, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2.5 text-xs bg-[#F4F4F5] px-2.5 py-2 rounded-xl"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {t.url ? (
                            <img
                              src={t.url}
                              alt={t.file.name}
                              className="w-9 h-9 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#183B6B] flex items-center justify-center shrink-0">
                              <i aria-hidden="true" className="ri-file-pdf-2-line text-base"></i>
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#18181B]">{t.file.name}</p>
                            <p className="text-[11px] text-[#71717A]">
                              {(t.file.size / 1024).toFixed(0)} KB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setUploadFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-[#B91C1C] font-medium px-2 py-1 cursor-pointer shrink-0"
                        >
                          Quitar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {compressInfo && (
              <p className="text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2 rounded-lg">
                {compressInfo}
              </p>
            )}

            {extractError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg">
                {extractError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={extracting}
                onClick={() => setUploadOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm cursor-pointer disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!uploadFiles.length || extracting}
                onClick={handleExtractWithAI}
                className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {extracting ? (
                  <>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="gn-dot-1 w-1.5 h-1.5 rounded-full bg-white" />
                      <span className="gn-dot-2 w-1.5 h-1.5 rounded-full bg-white" />
                      <span className="gn-dot-3 w-1.5 h-1.5 rounded-full bg-white" />
                    </span>
                    <span>Procesando</span>
                  </>
                ) : (
                  <>
                    <i aria-hidden="true" className="ri-sparkling-line"></i>
                    <span>Extraer datos con IA</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Workbench Lado a Lado */}
      {draft && draftBreakdown && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-t-2xl sm:rounded-2xl w-full max-w-6xl h-[94dvh] sm:h-auto sm:max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 sm:px-5 py-3 border-b border-[#E5E7EB] flex items-center justify-between gap-2 bg-[#FAFAFA]">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <h2 className="text-sm sm:text-lg font-semibold text-[#18181B] truncate">
                  {draft.type} · {draft.number}
                </h2>
                <span className="text-[11px] sm:text-xs px-2 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B] font-medium shrink-0">
                  IA {draft.extractionMeta?.confidence ?? 99}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Cerrar revisión"
                className="p-2 rounded-lg hover:bg-[#E5E7EB] cursor-pointer shrink-0"
              >
                <i aria-hidden="true" className="ri-close-line text-lg"></i>
              </button>
            </div>

            {/* Selector rápido móvil / iPad vertical entre Líneas y Original */}
            <div className="lg:hidden px-4 py-2 border-b border-[#E5E7EB] bg-white grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMobileDraftTab("lines")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  mobileDraftTab === "lines"
                    ? "bg-[#183B6B] text-white"
                    : "bg-[#F4F4F5] text-[#52525B]"
                }`}
              >
                Líneas y totales ({draft.lines.length})
              </button>
              <button
                type="button"
                onClick={() => setMobileDraftTab("original")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  mobileDraftTab === "original"
                    ? "bg-[#183B6B] text-white"
                    : "bg-[#F4F4F5] text-[#52525B]"
                }`}
              >
                Ver foto / PDF original
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Visor Original Izquierda */}
              <div className={`lg:col-span-5 ${mobileDraftTab === "original" ? "block" : "hidden lg:block"}`}>
                <DocumentOriginalViewer doc={draft} restaurantId={activeLocationId} />
              </div>

              {/* Formulario Editable Derecha */}
              <div className={`lg:col-span-7 space-y-4 ${mobileDraftTab === "lines" ? "block" : "hidden lg:block"}`}>
                {/* Resumen instantáneo arriba (sin scroll) */}
                <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[#71717A] block">Base Imponible</span>
                    <strong className="text-sm text-[#18181B]">{money(draftBreakdown.baseTotal)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">IVA Total</span>
                    <strong className="text-sm text-[#18181B]">{money(draftBreakdown.taxTotal)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">Total Calculado</span>
                    <strong className="text-sm text-[#183B6B]">{money(draftTotalVal)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] block">Cuadre OCR</span>
                    <strong
                      className={`text-sm ${
                        Math.abs(draftDelta) <= 0.02 ? "text-[#15803D]" : "text-[#B45309]"
                      }`}
                    >
                      {draft.printedTotal !== undefined
                        ? Math.abs(draftDelta) <= 0.02
                          ? `✓ ${money(draft.printedTotal)}`
                          : `Δ ${draftDelta.toFixed(2)} €`
                        : "Sin pie"}
                    </strong>
                  </div>
                </div>

                {/* Alertas de subida de precios (si existen) */}
                {Boolean(draft.extractionMeta?.priceAlerts?.length) && (
                  <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3 text-xs text-[#991B1B] space-y-1">
                    <p className="font-semibold">Subidas de precio detectadas:</p>
                    {draft.extractionMeta?.priceAlerts?.map((a, i) => (
                      <p key={i}>
                        • {a.productName}: {money(a.previousPrice)} → {money(a.newPrice)} ({a.diffPct > 0 ? `+${a.diffPct}%` : `${a.diffPct}%`})
                      </p>
                    ))}
                  </div>
                )}

                {/* Observaciones IA colapsadas por defecto salvo descuadre matemático */}
                {Boolean(draft.extractionMeta?.warnings?.length) && (
                  <div className="border border-[#FDE68A] bg-[#FFFBEB]/70 rounded-xl px-3 py-2 text-xs text-[#92400E]">
                    <button
                      type="button"
                      onClick={() => setShowWarnings((v) => !v)}
                      className="w-full flex items-center justify-between font-medium cursor-pointer text-left"
                    >
                      <span>
                        {draft.extractionMeta!.warnings.length} observación(es) de lectura IA
                      </span>
                      <i
                        aria-hidden="true"
                        className={showWarnings || Math.abs(draftDelta) > 0.02 ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"}
                      />
                    </button>
                    {(showWarnings || Math.abs(draftDelta) > 0.02) && (
                      <div className="mt-2 pt-2 border-t border-[#FDE68A]/70 space-y-1">
                        {draft.extractionMeta?.warnings.map((w, i) => (
                          <p key={i}>• {w}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {draft.supplierNameRaw &&
                  !ops.suppliers.some((s) => s.id === draft.supplier) && (
                    <div className="bg-[#EEF2F9] border border-[#D5E0F2] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <span className="text-[#183B6B]">
                        Proveedor nuevo detectado: <strong>{draft.supplierNameRaw}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={handleQuickCreateSupplier}
                        className="px-3 py-1.5 rounded-lg bg-[#183B6B] text-white font-medium cursor-pointer shrink-0 w-fit"
                      >
                        + Guardar proveedor en directorio
                      </button>
                    </div>
                  )}

                {/* Cabecera espaciada (evita solapes del selector fecha en iOS Safari) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs text-[#71717A] block mb-1">Tipo</label>
                    <select
                      value={draft.type}
                      onChange={(e) =>
                        setDraft({ ...draft, type: e.target.value as PurchaseDoc["type"] })
                      }
                      className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-sm"
                    >
                      <option value="Albarán">Albarán</option>
                      <option value="Factura">Factura</option>
                      <option value="Abono">Abono</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#71717A] block mb-1">Número</label>
                    <input
                      type="text"
                      value={draft.number}
                      onChange={(e) => setDraft({ ...draft, number: e.target.value })}
                      className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#71717A] block mb-1">Fecha</label>
                    <input
                      type="date"
                      value={draft.date}
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                      className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#71717A] block mb-1">Proveedor</label>
                    <select
                      value={draft.supplier}
                      onChange={(e) => setDraft({ ...draft, supplier: e.target.value })}
                      className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-sm"
                    >
                      {!ops.suppliers.some((s) => s.id === draft.supplier) && (
                        <option value={draft.supplier}>
                          {draft.supplierNameRaw ? `${draft.supplierNameRaw} (nuevo)` : "Proveedor nuevo"}
                        </option>
                      )}
                      {ops.suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Líneas editables móvil (tarjetas limpias orientadas a lectura clara) */}
                <div className="md:hidden space-y-3">
                  {draft.lines.map((line, idx) => (
                    <div
                      key={idx}
                      className="border border-[#E5E7EB] rounded-xl p-3.5 bg-white space-y-2.5 text-xs shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <input
                            type="text"
                            value={line.rawName || ""}
                            placeholder={`Concepto línea ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...draft.lines];
                              next[idx] = { ...next[idx], rawName: e.target.value };
                              setDraft({ ...draft, lines: next });
                            }}
                            className="w-full font-semibold text-sm text-[#18181B] border-0 border-b border-transparent focus:border-[#E5E7EB] px-0 py-0.5 bg-transparent"
                          />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-semibold text-[#183B6B]">
                            {money(lineBase(line))}
                          </span>
                          <button
                            type="button"
                            aria-label={`Eliminar línea ${idx + 1}`}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                lines: draft.lines.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-[#B91C1C] p-1 cursor-pointer"
                          >
                            <i aria-hidden="true" className="ri-delete-bin-line" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[11px] text-[#71717A] block mb-0.5">Cantidad</label>
                          <input
                            type="number"
                            step="0.001"
                            value={line.qty}
                            onChange={(e) => {
                              const next = [...draft.lines];
                              next[idx] = { ...next[idx], qty: Number(e.target.value) };
                              setDraft({ ...draft, lines: next });
                            }}
                            className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-right bg-[#FAFAFA]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#71717A] block mb-0.5">Precio (€)</label>
                          <input
                            type="number"
                            step="0.0001"
                            value={line.price}
                            onChange={(e) => {
                              const next = [...draft.lines];
                              next[idx] = { ...next[idx], price: Number(e.target.value) };
                              setDraft({ ...draft, lines: next });
                            }}
                            className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-right bg-[#FAFAFA]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#71717A] block mb-0.5">IVA %</label>
                          <select
                            value={line.tax}
                            onChange={(e) => {
                              const next = [...draft.lines];
                              next[idx] = { ...next[idx], tax: Number(e.target.value) };
                              setDraft({ ...draft, lines: next });
                            }}
                            className="w-full border border-[#E5E7EB] rounded-lg px-2 py-1.5 bg-[#FAFAFA]"
                          >
                            {[0, 4, 5, 10, 21].map((t) => (
                              <option key={t} value={t}>
                                {t}%
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-[#71717A] block mb-0.5">
                          Vínculo a catálogo (opcional)
                        </label>
                        <select
                          value={line.product}
                          onChange={(e) => {
                            const next = [...draft.lines];
                            next[idx] = { ...next[idx], product: e.target.value };
                            setDraft({ ...draft, lines: next });
                          }}
                          className="w-full border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-xs bg-white"
                        >
                          <option value="unmatched">Gasto / Concepto libre (sin vincular)</option>
                          {ops.products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Líneas editables iPad/Desktop */}
                <div tabIndex={0} role="region" aria-label="Líneas del documento" className="hidden md:block border border-[#E5E7EB] rounded-xl gn-table-scroll">
                  <table className="w-full text-xs">
                    <thead className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#71717A]">
                      <tr>
                        <th className="p-2 text-left">Producto catálogo / Concepto</th>
                        <th className="p-2 text-right w-16">Cant.</th>
                        <th className="p-2 text-left w-16">Ud.</th>
                        <th className="p-2 text-right w-20">Precio</th>
                        <th className="p-2 text-right w-14">Dto%</th>
                        <th className="p-2 text-right w-16">IVA%</th>
                        <th className="p-2 text-right w-20">Neto</th>
                        <th className="p-2 w-8"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {draft.lines.map((line, idx) => (
                        <tr key={idx}>
                          <td className="p-1.5 space-y-1">
                            <select
                              value={line.product}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], product: e.target.value };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1.5 py-1 text-xs"
                            >
                              <option value="unmatched">-- Sin vincular --</option>
                              {ops.products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            {line.rawName && (
                              <p className="text-[10px] text-[#71717A] truncate max-w-[200px]">
                                OCR: {line.rawName}
                              </p>
                            )}
                          </td>
                          <td className="p-1.5">
                            <input
                              type="number"
                              step="0.001"
                              value={line.qty}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], qty: Number(e.target.value) };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1.5 py-1 text-right"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={line.unit}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], unit: e.target.value };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1.5 py-1"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="number"
                              step="0.0001"
                              value={line.price}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], price: Number(e.target.value) };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1.5 py-1 text-right"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="number"
                              step="0.01"
                              value={line.discount}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], discount: Number(e.target.value) };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1.5 py-1 text-right"
                            />
                          </td>
                          <td className="p-1.5">
                            <select
                              value={line.tax}
                              onChange={(e) => {
                                const next = [...draft.lines];
                                next[idx] = { ...next[idx], tax: Number(e.target.value) };
                                setDraft({ ...draft, lines: next });
                              }}
                              className="w-full border border-[#E5E7EB] rounded px-1 py-1 text-right"
                            >
                              {[0, 4, 5, 10, 21].map((t) => (
                                <option key={t} value={t}>
                                  {t}%
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-1.5 text-right font-medium text-[#18181B]">
                            {money(lineBase(line))}
                          </td>
                          <td className="p-1.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  lines: draft.lines.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-[#B91C1C] cursor-pointer"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      lines: [
                        ...draft.lines,
                        {
                          product: ops.products[0]?.id || "unmatched",
                          rawName: "Nueva línea",
                          qty: 1,
                          unit: "ud",
                          price: 0,
                          discount: 0,
                          tax: 10,
                        } as DocLine,
                      ],
                    })
                  }
                  className="text-xs font-medium text-[#183B6B] hover:underline cursor-pointer"
                >
                  + Añadir línea manual
                </button>

                {(duplicateExists || draftError) && (
                  <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg">
                    {draftError ||
                      "Aviso: ya existe otro documento con el mismo proveedor, tipo y número."}
                  </p>
                )}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-[#E5E7EB] bg-white grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
              <button
                type="button"
                onClick={() => handleSaveDraft("Incidencia")}
                className="px-3 py-2 rounded-lg border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] text-xs font-medium cursor-pointer"
              >
                Incidencia
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft("Pendiente de revisión")}
                className="px-3 py-2 rounded-lg border border-[#E5E7EB] text-[#18181B] hover:bg-[#F4F4F5] text-xs font-medium cursor-pointer"
              >
                Borrador
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft("Pagado")}
                className="px-3 py-2 rounded-lg border border-[#D5E0F2] bg-[#EEF2F9] text-[#183B6B] hover:bg-[#E2E8F5] text-xs font-medium cursor-pointer"
              >
                Validar y Pagado
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft("Validado")}
                className="px-4 py-2 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-semibold cursor-pointer"
              >
                ✓ Validar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
