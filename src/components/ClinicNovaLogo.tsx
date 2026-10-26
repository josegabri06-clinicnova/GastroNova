import React from 'react';

interface ClinicNovaLogoProps {
  variant?: 'light' | 'dark'; // 'light' for light backgrounds, 'dark' for dark surfaces
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'horizontal' | 'stacked' | 'symbol-only' | 'wordmark-only';
  className?: string;
  showIcon?: boolean;
}

export default function ClinicNovaLogo({
  variant = 'light',
  size = 'md',
  layout = 'horizontal',
  className = '',
  showIcon = true,
}: ClinicNovaLogoProps) {
  const isDark = variant === 'dark';

  // Dimensiones proporcionales y limpias
  const sizeMap = {
    sm: { icon: 'w-5 h-5', text: 'text-[14px]', subText: 'text-[11px]', gap: 'gap-2' },
    md: { icon: 'w-7 h-7', text: 'text-[17px]', subText: 'text-[13px]', gap: 'gap-2.5' },
    lg: { icon: 'w-9 h-9', text: 'text-[22px]', subText: 'text-[16px]', gap: 'gap-3' },
    xl: { icon: 'w-12 h-12', text: 'text-[28px]', subText: 'text-[20px]', gap: 'gap-4' },
  };

  const { icon, text, subText, gap } = sizeMap[size];

  // Vector auténtico del icono original (Cruz médica redondeada de 3 brazos + nodo digital satélite)
  const renderSymbol = () => (
    <svg
      viewBox="0 0 100 100"
      className={`${icon} flex-shrink-0 transition-transform duration-200`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Barra vertical de la cruz con esquinas suaves */}
      <rect x="28" y="14" width="28" height="72" rx="10" fill="#1D70EC" />
      {/* Brazo horizontal izquierdo que se fusiona con la barra vertical */}
      <rect x="10" y="36" width="36" height="28" rx="10" fill="#1D70EC" />
      {/* Nodo / círculo satélite derecho a la misma altura horizontal */}
      <circle cx="82" cy="50" r="13" fill="#1D70EC" />
    </svg>
  );

  if (layout === 'symbol-only') {
    return <div className={`inline-flex items-center ${className}`}>{renderSymbol()}</div>;
  }

  if (layout === 'stacked') {
    return (
      <div className={`inline-flex items-center ${gap} select-none ${className}`}>
        {showIcon && renderSymbol()}
        <div className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-[0.05em] uppercase ${subText} ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
            }}
          >
            CLINIC
          </span>
          <span
            className={`font-bold tracking-[0.05em] uppercase ${subText} ${
              isDark ? 'text-white' : 'text-neutral-900'
            } mt-0.5`}
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
            }}
          >
            NOVA
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center ${gap} select-none ${className}`}>
      {showIcon && layout !== 'wordmark-only' && renderSymbol()}

      {/* Tipografía Ejecutiva Estilo Apple: Limpia, sin saturación, tracking fino */}
      <div className="flex items-center tracking-[-0.02em]">
        <span
          className={`font-semibold ${text} ${isDark ? 'text-white' : 'text-neutral-900'}`}
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
          }}
        >
          Clinic
        </span>
        <span
          className={`font-medium ${text} ${isDark ? 'text-white' : 'text-[#1D70EC]'}`}
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
          }}
        >
          Nova
        </span>
      </div>
    </div>
  );
}
