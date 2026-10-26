import { useNavigate } from 'react-router-dom';

export default function Benefits() {
  const navigate = useNavigate();

  const benefits = [
    {
      eyebrow: 'Atención 24/7',
      title: 'Reserva inmediata por WhatsApp',
      description:
        'Tus pacientes solicitan cita un domingo por la noche o fuera de consulta. La IA comprende el motivo, valida huecos reales y confirma en menos de un minuto.',
      metric: '0',
      metricLabel: 'pacientes perdidos fuera de horario',
      icon: 'ri-whatsapp-line',
      accent: 'emerald',
    },
    {
      eyebrow: 'Anti-Ausencias',
      title: 'Rescate de sillones cancelados',
      description:
        'Recordatorios interactivos previos a la cita. Si un paciente cancela con antelación, el sistema ofrece el hueco de inmediato a la lista de espera.',
      metric: '−85%',
      metricLabel: 'huecos vacíos sin facturar',
      icon: 'ri-calendar-check-line',
      accent: 'sky',
    },
    {
      eyebrow: 'Multidoctor & Gabinete',
      title: 'Sincronización exacta de agenda',
      description:
        'Configura doctores, especialidades, tiempos específicos por intervención y gabinetes. Coordinación en tiempo real sin solapamientos ni errores humanos.',
      metric: '+3h',
      metricLabel: 'ahorradas cada día en recepción',
      icon: 'ri-time-line',
      accent: 'indigo',
    },
  ];

  return (
    <section id="benefits" className="py-28 md:py-36 bg-[#000000] text-white border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header: Apple Minimalist */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-mono mb-4 block">
            Rendimiento Clínico
          </span>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] text-white leading-[1.08] mb-6">
            Construido para el ritmo real de tu clínica.
          </h2>
          <p className="text-lg sm:text-xl text-neutral-400 font-normal leading-relaxed">
            Elimina la fricción entre el paciente y tu consulta. Sin centralitas saturadas, sin citas perdidas en horario no comercial.
          </p>
        </div>

        {/* Bento Grid: 3 Spacious Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {benefits.map((item, index) => (
            <div
              key={index}
              className="group bg-neutral-950/70 border border-white/[0.08] hover:border-white/20 rounded-[28px] p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 backdrop-blur-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 bg-white/[0.04] border border-white/[0.08] px-3 py-1 rounded-full">
                    {item.eyebrow}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-neutral-300 group-hover:text-white transition-colors">
                    <i className={`${item.icon} text-lg`}></i>
                  </div>
                </div>

                <h3 className="text-2xl font-medium text-white tracking-[-0.02em] mb-4 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-400 font-normal leading-relaxed mb-10">
                  {item.description}
                </p>
              </div>

              <div className="pt-6 border-t border-white/[0.06] flex flex-col">
                <span className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none mb-1">
                  {item.metric}
                </span>
                <span className="text-xs text-neutral-500 font-normal">
                  {item.metricLabel}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Minimalist Medical Director Endorsement */}
        <div className="max-w-4xl mx-auto rounded-2xl bg-neutral-950/50 border border-white/[0.06] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-xl">
          <div className="flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-full bg-white/[0.08] border border-white/[0.1] text-white flex items-center justify-center font-medium text-sm flex-shrink-0">
              CR
            </div>
            <div>
              <p className="text-sm sm:text-base text-neutral-200 font-normal italic">
                “El 60% de nuestras citas de ortodoncia entran por la tarde y fin de semana. ClinicNova las confirma todas al instante.”
              </p>
              <span className="text-xs text-neutral-500 block mt-1">
                Dra. Carmen Ruiz · Directora Médica en Clínica Sonrisa
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/prueba-whatsapp')}
            className="flex-shrink-0 px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10 font-normal text-xs transition-all cursor-pointer whitespace-nowrap"
          >
            Probar Asistente →
          </button>
        </div>
      </div>
    </section>
  );
}
