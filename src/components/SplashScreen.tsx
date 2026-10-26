import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinished: () => void;
}

export default function SplashScreen({ onFinished }: SplashScreenProps) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit'>('enter');

  useEffect(() => {
    // Fase 1: logo entra (600ms)
    const t1 = setTimeout(() => setPhase('hold'), 600);
    // Fase 2: se queda visible (1000ms)
    const t2 = setTimeout(() => setPhase('exit'), 1600);
    // Fase 3: fade out completo -> notificar
    const t3 = setTimeout(() => onFinished(), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onFinished]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #0f0f1a 0%, #16213e 50%, #0f3460 100%)',
        opacity: phase === 'exit' ? 0 : 1,
        transition: phase === 'exit' ? 'opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
        pointerEvents: 'none',
      }}
    >
      <style>{`
        @keyframes splashLogoIn {
          0% { opacity: 0; transform: scale(0.7) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes splashSubIn {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes splashPulse {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.08); }
        }
        @keyframes splashDotFade {
          0%, 80%, 100% { opacity: 0.3; }
          40% { opacity: 1; }
        }
        .splash-logo-anim {
          animation: splashLogoIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
        }
        .splash-sub-anim {
          animation: splashSubIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.5s both;
        }
        .splash-glow {
          animation: splashPulse 2s ease-in-out infinite;
        }
        .splash-dot { animation: splashDotFade 1.4s ease-in-out infinite; }
        .splash-dot:nth-child(2) { animation-delay: 0.2s; }
        .splash-dot:nth-child(3) { animation-delay: 0.4s; }
      `}</style>

      {/* Círculo de glow detrás del logo */}
      <div
        className="splash-glow absolute w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, #7EC8FF 0%, transparent 70%)' }}
      />

      {/* Logo */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <div className="splash-logo-anim flex items-center gap-0">
          <span
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: '3rem',
              fontWeight: 700,
              letterSpacing: '-1px',
              color: '#ffffff',
              lineHeight: 1,
            }}
          >
            Clinic
          </span>
          <span
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: '3rem',
              fontWeight: 700,
              letterSpacing: '-1px',
              color: '#7EC8FF',
              lineHeight: 1,
            }}
          >
            Nova
          </span>
        </div>

        <p
          className="splash-sub-anim text-white/50 text-sm tracking-widest uppercase"
          style={{ fontFamily: "'Poppins', sans-serif", letterSpacing: '0.25em' }}
        >
          Gestión Clínica Inteligente
        </p>

        {/* Indicador de carga */}
        <div className="splash-sub-anim flex items-center gap-1.5 mt-6">
          <span className="splash-dot w-1.5 h-1.5 rounded-full bg-[#7EC8FF] inline-block"></span>
          <span className="splash-dot w-1.5 h-1.5 rounded-full bg-[#7EC8FF] inline-block"></span>
          <span className="splash-dot w-1.5 h-1.5 rounded-full bg-[#7EC8FF] inline-block"></span>
        </div>
      </div>
    </div>
  );
}
