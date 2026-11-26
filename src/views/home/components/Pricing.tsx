import { GASTRONOVA_PLANS, type GastroNovaPlanId } from '@/lib/plans';

const PLAN_DETAILS: Record<
  GastroNovaPlanId,
  {
    badge?: string;
    highlight?: boolean;
    features: string[];
  }
> = {
  starter: {
    features: [
      'WhatsApp oficial 24/7 + plano de sala interactivo',
      'Reconfirmación automática 3h anti-no-shows',
      '150 albaranes y facturas con IA al mes',
      'Cuadre matemático, IVA y cierre diario de caja',
      'Soporte para 1 establecimiento · 0 % por cubierto',
    ],
  },
  pro: {
    badge: 'Más elegido',
    highlight: true,
    features: [
      'Todo lo incluido en Starter para hasta 3 locales',
      '400 albaranes y facturas con IA al mes',
      'Comparador histórico de precios y alertas de subida',
      'P&G / EBITDA mensual, escandallos y control de mermas',
      'Kiosko PIN rápido en tablet, fichajes y exportación Modelo 303',
    ],
  },
  multilocal: {
    badge: 'Grupos',
    features: [
      'Hasta 10 locales en un único panel unificado',
      '1.200 albaranes y facturas con IA al mes',
      'Permisos granulares por rol (cocina, sala, compras, gestoría)',
      'Comparativa consolidada de costes y food cost por local',
      'Onboarding y migración asistida prioritaria',
    ],
  },
};

export default function Pricing() {
  const handleScrollToContact = () => {
    const el = document.getElementById('contacto');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="precios" className="py-20 sm:py-28 bg-[#FBFBFA] border-t border-[#E5E7EB]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Precios
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            Tarifa plana mensual. <br />
            <span className="font-serif italic font-normal text-[#183B6B]">
              Sin comisión por comensal.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-4 leading-relaxed">
            Escoge la capacidad mensual de lectura de albaranes con IA y locales de tu negocio. Sin
            permanencia ni coste por reserva.
          </p>
        </div>

        {/* 3 Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(GASTRONOVA_PLANS).map((plan) => {
            const extra = PLAN_DETAILS[plan.id];
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-xl p-6 sm:p-7 flex flex-col justify-between transition-all ${
                  extra.highlight
                    ? 'border-2 border-[#183B6B] shadow-sm'
                    : 'border border-[#E5E7EB] shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-semibold text-[#183B6B] uppercase tracking-wider">
                      {plan.nombre}
                    </span>
                    {extra.badge && (
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B]">
                        {extra.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-semibold text-[#18181B]">
                      {plan.precioMensualEur} €
                    </span>
                    <span className="text-[#71717A] text-xs">/ mes</span>
                  </div>
                  <p className="text-xs text-[#71717A] mt-1.5">{plan.maxLocales}</p>
                  <p className="text-xs text-[#52525B] mt-3 leading-relaxed">{plan.resumen}</p>

                  <div className="border-t border-[#E5E7EB] my-5" />

                  <ul className="space-y-2.5">
                    {extra.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <i className="ri-check-line text-emerald-600 font-bold text-sm shrink-0 mt-0.5"></i>
                        <span className="text-xs text-[#52525B] leading-relaxed">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleScrollToContact}
                  className={`mt-7 w-full py-2.5 px-4 rounded-lg font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                    extra.highlight
                      ? 'bg-[#183B6B] hover:bg-[#122C52] text-white shadow-xs'
                      : 'border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-[#18181B]'
                  }`}
                >
                  Solicitar demo {plan.nombre}
                </button>
              </div>
            );
          })}
        </div>

        {/* Onboarding Note */}
        <div className="mt-6 bg-white border border-[#E5E7EB] rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#52525B]">
          <span>
            <strong className="text-[#18181B]">Puesta en marcha inicial (490 € pago único):</strong>{' '}
            configuración de plano de sala, turnos, verificación de WhatsApp oficial y carga de proveedores.
          </span>
          <span className="text-[#183B6B] font-medium whitespace-nowrap">
            0 € por comensal sentado
          </span>
        </div>
      </div>
    </section>
  );
}
