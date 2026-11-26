"use client";

import React, { useEffect, useState } from "react";

const DEFAULT_STEPS = [
  "Optimizando resolución y nitidez del documento...",
  "Extrayendo proveedor, fecha, número y cada línea con IA...",
  "Calculando bases imponibles, IVA (4 %, 10 %, 21 %) y cuadre...",
  "Comparando precios unitarios con tu histórico de compras...",
];

interface AiScanProgressProps {
  title?: string;
  fileCount?: number;
  steps?: string[];
}

export default function AiScanProgress({
  title = "Escaneando con Gemini Vision",
  fileCount = 1,
  steps = DEFAULT_STEPS,
}: AiScanProgressProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1 < steps.length ? prev + 1 : prev));
    }, 2400);
    return () => window.clearInterval(id);
  }, [steps]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F274A] via-[#183B6B] to-[#1E4E8C] text-white p-5 sm:p-6 border border-[#3B82F6]/30 shadow-lg space-y-4"
    >
      <div className="flex items-center gap-4">
        {/* Mini icono documento con haz láser animado */}
        <div className="relative w-12 h-14 rounded-xl bg-white/10 border border-white/20 flex flex-col justify-center gap-1.5 px-2.5 shrink-0 overflow-hidden">
          <span className="block h-1 w-5 rounded bg-white/40" />
          <span className="block h-1 w-7 rounded bg-white/30" />
          <span className="block h-1 w-6 rounded bg-white/30" />
          <span className="block h-1 w-4 rounded bg-blue-300/60" />
          <div
            aria-hidden="true"
            className="gn-scan-beam absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent shadow-[0_0_8px_#60A5FA]"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-white">
              {title}
            </h3>
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span className="gn-dot-1 w-1.5 h-1.5 rounded-full bg-[#93C5FD]" />
              <span className="gn-dot-2 w-1.5 h-1.5 rounded-full bg-[#93C5FD]" />
              <span className="gn-dot-3 w-1.5 h-1.5 rounded-full bg-[#FFFFFF]" />
            </span>
          </div>

          <p className="text-xs text-blue-100/90 mt-1 leading-snug">
            {steps[stepIdx]}
          </p>
        </div>
      </div>

      <progress
        aria-label={title}
        className="gn-ai-progress block"
      />

      <div className="flex items-center justify-between text-[11px] text-blue-100/80">
        <span>
          {fileCount} {fileCount === 1 ? "archivo en proceso" : "archivos en proceso"}
        </span>
        <span className="font-mono">
          Paso {stepIdx + 1}/{steps.length}
        </span>
      </div>
    </div>
  );
}
