import React from 'react';

interface GastroNovaLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'horizontal' | 'stacked' | 'symbol-only' | 'wordmark-only';
  className?: string;
  showIcon?: boolean;
}

export default function GastroNovaLogo({
  variant = 'light',
  size = 'md',
  layout = 'horizontal',
  className = '',
  showIcon = true,
}: GastroNovaLogoProps) {
  const isDark = variant === 'dark';

  const sizeMap = {
    sm: { icon: 'w-4 h-4', text: 'text-[15px]', gap: 'gap-2' },
    md: { icon: 'w-5 h-5', text: 'text-[17px]', gap: 'gap-2.5' },
    lg: { icon: 'w-6 h-6', text: 'text-[20px]', gap: 'gap-3' },
    xl: { icon: 'w-8 h-8', text: 'text-[24px]', gap: 'gap-3.5' },
  };

  const { icon, text, gap } = sizeMap[size];

  // Símbolo limpio y arquitectónico de mesa / sala gastronómica en azul tinta
  const renderSymbol = () => (
    <div className={`relative ${icon} flex-shrink-0 flex items-center justify-center`}>
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Mesa de sala geométrica precisa */}
        <rect x="2" y="5" width="20" height="3" rx="1.5" fill={isDark ? "#FFFFFF" : "#183B6B"} />
        <rect x="5" y="8" width="2" height="11" rx="1" fill={isDark ? "#D1D5DB" : "#183B6B"} opacity="0.8" />
        <rect x="17" y="8" width="2" height="11" rx="1" fill={isDark ? "#D1D5DB" : "#183B6B"} opacity="0.8" />
        {/* Indicador de asiento central */}
        <circle cx="12" cy="3" r="1.5" fill={isDark ? "#93C5FD" : "#2563EB"} />
      </svg>
    </div>
  );

  if (layout === 'symbol-only') {
    return <div className={`inline-flex items-center ${className}`}>{renderSymbol()}</div>;
  }

  return (
    <div className={`inline-flex items-center ${gap} select-none ${className}`}>
      {showIcon && layout !== 'wordmark-only' && renderSymbol()}

      <div className="flex items-center tracking-[-0.025em] font-sans">
        <span
          className={`font-semibold ${text} ${
            isDark ? 'text-white' : 'text-[#18181B]'
          }`}
        >
          Gastro
        </span>
        <span
          className={`font-semibold ${text} ${
            isDark ? 'text-blue-300' : 'text-[#183B6B]'
          }`}
        >
          Nova
        </span>
      </div>
    </div>
  );
}
