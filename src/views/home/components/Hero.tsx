import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToPricing = () => {
    const element = document.getElementById('pricing');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="relative min-h-[92vh] flex flex-col items-center justify-center overflow-hidden bg-[#000000] text-white pt-32 pb-24 md:pt-44 md:pb-32">
      {/* Subtle, refined ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-b from-blue-600/15 via-sky-500/8 to-transparent blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 text-center">
        {/* Apple-style Category Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl text-neutral-300 text-xs font-normal mb-8 tracking-tight">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
          <span>Software de gestión médica con IA para WhatsApp</span>
        </div>

        {/* Apple Headline: Large, confident, uncluttered */}
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.035em] text-white leading-[1.04] max-w-4xl mx-auto">
          Tu clínica.
          <span className="block text-neutral-400 font-normal mt-2 sm:mt-3">
            En piloto automático.
          </span>
        </h1>

        {/* Airy, breathable subtitle */}
        <p className="text-lg sm:text-xl text-neutral-400 max-w-2xl mx-auto font-normal leading-relaxed mt-6 sm:mt-8">
          Captación de citas por WhatsApp 24/7, agenda sincronizada en tiempo real y rescate de citas canceladas para clínicas privadas.
        </p>

        {/* Apple-style Pill Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-9 mb-16">
          <button
            onClick={scrollToContact}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-white hover:bg-neutral-200 text-black font-medium text-sm transition-all shadow-sm cursor-pointer"
          >
            Solicitar demo gratuita
          </button>

          <button
            onClick={() => navigate('/prueba-whatsapp')}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10 font-normal text-sm backdrop-blur-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <i className="ri-whatsapp-fill text-emerald-400 text-base"></i>
            <span>Probar asistente en WhatsApp</span>
          </button>
        </div>

        {/* Software Showcase Frame (Hardware / Glass Apple-grade Mockup) */}
        <div className="relative mx-auto max-w-4xl rounded-2xl md:rounded-3xl border border-white/[0.1] bg-neutral-950/70 p-2 sm:p-3 backdrop-blur-2xl shadow-[0_20px_80px_rgba(0,0,0,0.8)]">
          {/* Subtle Window Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.06] mb-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700/80"></span>
            </div>
            <span className="text-[11px] font-mono text-neutral-500">clinic-nova.com/admin/dashboard</span>
            <div className="w-10"></div>
          </div>

          {/* Software Content Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-2 text-left">
            {/* Left: Agenda & Metrics Card */}
            <div className="md:col-span-7 bg-neutral-900/60 rounded-xl p-5 border border-white/[0.05]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-xs text-neutral-400 uppercase tracking-wider block">Agenda de Hoy</span>
                  <h4 className="text-base font-medium text-white">Dentok Murcia</h4>
                </div>
                <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  98% Ocupación
                </span>
              </div>

              {/* Sample Slot Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.05]">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-sky-400">09:00</span>
                    <div>
                      <span className="text-xs font-medium text-white block">Jose Gabriel C.</span>
                      <span className="text-[11px] text-neutral-400">Dr. Luis Carlos · Revisión General</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded">Confirmada</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.05]">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-sky-400">10:00</span>
                    <div>
                      <span className="text-xs font-medium text-white block">María Fernández</span>
                      <span className="text-[11px] text-neutral-400">Dra. Ana · Ortodoncia Invisible</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded">Confirmada</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/[0.05] border border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-emerald-400">11:00</span>
                    <div>
                      <span className="text-xs font-medium text-white block">Carlos Martínez</span>
                      <span className="text-[11px] text-emerald-400">⚡ Rescatado de Lista de Espera</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Rescatada</span>
                </div>
              </div>
            </div>

            {/* Right: WhatsApp Flow Live Simulation Card */}
            <div className="md:col-span-5 bg-neutral-900/60 rounded-xl p-5 border border-white/[0.05] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/[0.05]">
                  <i className="ri-whatsapp-fill text-emerald-400 text-lg"></i>
                  <span className="text-xs font-medium text-white">WhatsApp Cloud Oficial</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="bg-emerald-950/40 text-emerald-200 border border-emerald-500/20 rounded-xl p-3">
                    <p className="font-medium mb-1">🎉 ¡Cita confirmada con éxito!</p>
                    <p className="text-[11px] text-neutral-300">• Martes, 10:00 h</p>
                    <p className="text-[11px] text-neutral-300">• Dr. Luis Carlos</p>
                    <div className="mt-2 pt-2 border-t border-emerald-500/20 flex gap-2">
                      <span className="text-[10px] text-sky-400 underline">Añadir a Apple Cal</span>
                      <span className="text-[10px] text-sky-400 underline">Google Cal</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 text-center text-[11px] text-neutral-400">
                Sincronización instantánea con agenda
              </div>
            </div>
          </div>
        </div>

        {/* Minimalist Metrics Strip */}
        <div className="pt-16 grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-3xl mx-auto text-center">
          <div>
            <span className="block text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              +50
            </span>
            <span className="text-xs text-neutral-400 font-normal mt-1 block">
              Clínicas activas
            </span>
          </div>

          <div>
            <span className="block text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              −85%
            </span>
            <span className="text-xs text-neutral-400 font-normal mt-1 block">
              Cancelaciones vacías
            </span>
          </div>

          <div>
            <span className="block text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              24/7
            </span>
            <span className="text-xs text-neutral-400 font-normal mt-1 block">
              Atención inmediata
            </span>
          </div>

          <div>
            <span className="block text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              100%
            </span>
            <span className="text-xs text-neutral-400 font-normal mt-1 block">
              Meta Cloud API oficial
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}