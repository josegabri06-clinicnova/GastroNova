const costs = [
  {
    icon: 'ri-calendar-close-line',
    label: 'Citas no confirmadas',
    without: '~8 ausencias/mes',
    withClinic: '0–1 ausencias/mes',
    impact: '−1.600€/mes',
  },
  {
    icon: 'ri-phone-line',
    label: 'Llamadas perdidas',
    without: '40% sin responder',
    withClinic: '0% sin responder',
    impact: '−2.000€/mes',
  },
  {
    icon: 'ri-time-line',
    label: 'Horas de recepción',
    without: '3h/día en gestión manual',
    withClinic: '20 min/día',
    impact: '−1.200€/mes',
  },
  {
    icon: 'ri-user-unfollow-line',
    label: 'Pacientes perdidos',
    without: 'Sin seguimiento post-cita',
    withClinic: 'Reactivación automática',
    impact: '−800€/mes',
  },
];

export default function Problem() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-bold text-[#1a2332] uppercase tracking-wider mb-4">
            EL COSTE REAL DE NO AUTOMATIZAR
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-[#0A0F1A] mb-3">
            Tu clínica pierde dinero cada día
          </h2>
          <p className="text-xl text-[#4A5568] mt-3">
            No importa si eres dental, estética, médica, fisioterapia o podología. Sin automatización, todas las clínicas pierden lo mismo.
          </p>
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block rounded-2xl border border-[#E5E7EB] overflow-hidden mb-8">
          <div className="grid grid-cols-4 bg-[#F7F9FC] border-b border-[#E5E7EB] px-6 py-3">
            <div className="col-span-1"></div>
            <div className="text-center text-xs font-bold uppercase tracking-wider text-[#FF6B6B]">Sin ClinicNova</div>
            <div className="text-center text-xs font-bold uppercase tracking-wider text-[#10B981]">Con ClinicNova</div>
            <div className="text-center text-xs font-bold uppercase tracking-wider text-[#1a2332]">Impacto</div>
          </div>

          {costs.map((row, i) => (
            <div
              key={i}
              className={`grid grid-cols-4 items-center px-6 py-5 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FAFAFA]'} border-b border-[#F0F0F0] last:border-0`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-[#F0F7FF] rounded-lg flex-shrink-0">
                  <i className={`${row.icon} text-[#1a2332] text-base`}></i>
                </div>
                <span className="text-sm font-semibold text-[#0A0F1A]">{row.label}</span>
              </div>
              <div className="text-center text-sm text-[#FF6B6B] font-medium">{row.without}</div>
              <div className="text-center text-sm text-[#10B981] font-medium">{row.withClinic}</div>
              <div className="text-center text-sm font-bold text-[#1a2332]">{row.impact}</div>
            </div>
          ))}

          <div className="grid grid-cols-4 items-center px-6 py-5 bg-[#1a2332]">
            <div className="col-span-3 text-white font-bold text-base">
              Pérdida mensual estimada sin automatización
            </div>
            <div className="text-center text-[#FF6B6B] font-bold text-xl">−5.600€/mes</div>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="sm:hidden flex flex-col gap-4 mb-8">
          {costs.map((row, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#E5E7EB] p-5 bg-white"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 flex items-center justify-center bg-[#F0F7FF] rounded-lg flex-shrink-0">
                  <i className={`${row.icon} text-[#1a2332] text-lg`}></i>
                </div>
                <span className="text-base font-bold text-[#0A0F1A]">{row.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FEF2F2] rounded-xl p-3 text-center">
                  <p className="text-xs font-semibold text-[#FF6B6B] uppercase mb-1">Sin ClinicNova</p>
                  <p className="text-sm font-medium text-[#0A0F1A]">{row.without}</p>
                </div>
                <div className="bg-[#ECFDF5] rounded-xl p-3 text-center">
                  <p className="text-xs font-semibold text-[#10B981] uppercase mb-1">Con ClinicNova</p>
                  <p className="text-sm font-medium text-[#0A0F1A]">{row.withClinic}</p>
                </div>
              </div>
              <div className="mt-3 text-center bg-[#1a2332] rounded-xl py-2">
                <span className="text-sm font-bold text-[#FF6B6B]">{row.impact}</span>
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-[#1a2332] p-5 text-center">
            <p className="text-white font-bold text-base mb-1">Pérdida mensual estimada sin automatización</p>
            <p className="text-[#FF6B6B] font-black text-2xl">−5.600€/mes</p>
          </div>
        </div>

        <div className="bg-[#F0FDF4] border border-[#10B981]/40 rounded-xl px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#065F46] font-semibold text-base text-center sm:text-left">
            <i className="ri-lightbulb-line mr-2"></i>
            ClinicNova cuesta <strong>590€/mes</strong>. La inacción cuesta <strong>5.600€/mes</strong>.
          </p>
          <button
            onClick={() => {
              const el = document.getElementById('pricing');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="whitespace-nowrap bg-[#10B981] text-white px-6 py-3 rounded-full text-sm font-bold hover:bg-[#059669] transition-all cursor-pointer"
          >
            Ver el plan →
          </button>
        </div>
      </div>
    </section>
  );
}
