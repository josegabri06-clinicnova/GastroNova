export default function Pricing() {
  const allFeatures = [
    'Agente Oficial de WhatsApp verificado con Meta Cloud API',
    'Sincronización bidireccional en tiempo real con Google Calendar',
    'Recordatorios interactivos 48h y 24h anti-ausencias',
    'Rescate automático de huecos cancelados con lista de espera',
    'Triage clínico y cualificación inteligente de consultas',
    'Cumplimiento 100% estricto de RGPD Sanitario',
    'Soporte multidoctor, multigabinete y multiagenda',
    'Atención prioritaria directa por WhatsApp y teléfono',
    'Puesta en marcha y formación completa del equipo en 72 horas',
  ];

  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="pricing" className="py-28 md:py-36 bg-[#000000] text-white border-t border-white/[0.08]">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-mono mb-4 block">
            Tarifas Transparentes
          </span>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] text-white leading-[1.08] mb-6">
            Inversión clara. Retorno desde el primer mes.
          </h2>
          <p className="text-lg sm:text-xl text-neutral-400 font-normal leading-relaxed">
            Sin costes ocultos por mensaje, sin comisiones por cita gestionada y sin permanencias obligatorias.
          </p>
        </div>

        {/* Apple Titanium Pricing Card */}
        <div className="bg-neutral-950/70 border border-white/[0.1] rounded-[32px] overflow-hidden backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
          {/* Top Pricing Summary */}
          <div className="p-8 sm:p-14 border-b border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                  Plan Todo Incluido
                </span>
                <h3 className="text-2xl sm:text-3xl font-medium text-white tracking-[-0.02em] mt-3">
                  ClinicNova Sistema Integral
                </h3>
              </div>
              <span className="text-xs text-neutral-400 font-mono bg-white/[0.04] border border-white/[0.08] px-3.5 py-1.5 rounded-full">
                Operativo en 72 horas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12">
              <div>
                <span className="text-xs uppercase tracking-wider text-neutral-500 font-mono block mb-2">
                  Puesta en Marcha & Setup
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl sm:text-6xl font-semibold text-white tracking-tight">
                    1.000
                  </span>
                  <span className="text-2xl font-light text-neutral-400">€</span>
                  <span className="text-xs text-neutral-500 ml-2 font-mono">pago único</span>
                </div>
                <p className="text-xs text-neutral-400 font-normal mt-3 leading-relaxed">
                  Alta en Meta Cloud API, configuración de horarios, gabinetes, tratamientos y entrenamiento personalizado de la IA.
                </p>
              </div>

              <div>
                <span className="text-xs uppercase tracking-wider text-neutral-500 font-mono block mb-2">
                  Suscripción Mensual
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl sm:text-6xl font-semibold text-white tracking-tight">
                    590
                  </span>
                  <span className="text-2xl font-light text-neutral-400">€</span>
                  <span className="text-xs text-neutral-500 ml-2 font-mono">/ mes</span>
                </div>
                <p className="text-xs text-neutral-400 font-normal mt-3 leading-relaxed">
                  Mensajes de IA ilimitados, sincronización en tiempo real con calendarios, soporte técnico prioritario y actualizaciones.
                </p>
              </div>
            </div>
          </div>

          {/* Features list */}
          <div className="p-8 sm:p-14 bg-black/40">
            <h4 className="text-xs uppercase tracking-wider text-neutral-500 font-mono mb-8">
              Capacidades incluidas en la plataforma:
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
              {allFeatures.map((feat, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="text-emerald-400 text-sm mt-0.5 font-bold">✓</span>
                  <span className="text-sm text-neutral-300 font-normal leading-relaxed">{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-white/[0.08]">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-xs text-neutral-400">
                  Garantía de satisfacción de 14 días · Sin compromiso de permanencia
                </span>
              </div>

              <button
                onClick={scrollToContact}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-neutral-200 text-black font-medium text-xs transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                Solicitar demo y puesta en marcha
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
