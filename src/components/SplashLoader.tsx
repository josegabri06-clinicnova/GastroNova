import React from 'react';
import ClinicNovaLogo from './ClinicNovaLogo';

interface SplashLoaderProps {
  label?: string;
}

export default function SplashLoader({ label = 'Iniciando ClinicNova' }: SplashLoaderProps) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-white via-slate-50/80 to-slate-100/60 p-6 select-none animate-in fade-in duration-300">
      <div className="flex flex-col items-center gap-6 max-w-sm text-center">
        {/* Logomarca oficial tipográfica de alta fidelidad */}
        <div className="relative group">
          <div className="absolute -inset-4 bg-sky-500/10 rounded-full blur-xl animate-pulse" />
          <ClinicNovaLogo size="xl" className="relative drop-shadow-sm" />
        </div>

        {/* Indicador de carga sutil y corporativo */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
            <span className="text-xs font-semibold text-slate-700 tracking-wide">
              {label}
            </span>
          </div>

          <div className="w-36 h-1 bg-slate-200/70 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 rounded-full w-2/3 animate-[pulse_1.5s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>
    </div>
  );
}
