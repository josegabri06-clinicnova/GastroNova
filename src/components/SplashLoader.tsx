import React from 'react';
import GastroNovaLogo from './GastroNovaLogo';

interface SplashLoaderProps {
  label?: string;
}

export default function SplashLoader({ label = 'Cargando GastroNova' }: SplashLoaderProps) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#FBFBFA] p-6 select-none">
      <div className="flex flex-col items-center gap-5 max-w-sm text-center">
        <GastroNovaLogo size="lg" />

        <div className="flex flex-col items-center gap-2.5">
          <p className="text-sm text-[#71717A] tracking-normal font-medium">
            {label}
          </p>
          <div className="w-28 h-0.5 bg-[#E5E7EB] rounded-full overflow-hidden">
            <div className="h-full bg-[#183B6B] rounded-full w-1/2 animate-[pulse_1.2s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>
    </div>
  );
}
