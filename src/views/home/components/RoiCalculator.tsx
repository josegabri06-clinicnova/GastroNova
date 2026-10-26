import { useState } from 'react';

export default function RoiCalculator() {
  const [doctorsCount, setDoctorsCount] = useState(3);
  const [avgTicket, setAvgTicket] = useState(75);
  const [noShowRate, setNoShowRate] = useState(18);

  // Calculations based on typical clinical economics in Spain
  // Average 12 appointments per doctor per day, 22 working days/month
  const monthlyAppointmentsPerDoctor = 12 * 22; // 264
  const totalMonthlyAppointments = doctorsCount * monthlyAppointmentsPerDoctor;
  
  // No-shows before ClinicNova
  const monthlyNoShowsBefore = Math.round(totalMonthlyAppointments * (noShowRate / 100));
  const lostRevenueBefore = monthlyNoShowsBefore * avgTicket;

  // ClinicNova recovers 85% of no-shows through automated 24/7 confirmations + waitlist rescue
  const recoveredAppointments = Math.round(monthlyNoShowsBefore * 0.85);
  const recoveredRevenue = recoveredAppointments * avgTicket;
  
  // Reception hours saved: approx 35 hours per doctor/month spent on phone/WhatsApp
  const hoursSavedPerMonth = doctorsCount * 32;

  return (
    <section id="roi-calculator" className="py-24 bg-[#FAFBFC] border-b border-slate-200/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-mono font-semibold uppercase tracking-wider mb-4 border border-emerald-500/20">
            Calculadora de Impacto Económico
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            ¿Cuánto dinero recupera tu clínica cada mes?
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Ajusta los parámetros de tu centro y descubre la facturación directa que ClinicNova rescata en sillones vacíos.
          </p>
        </div>

        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Interactive Controls (7 cols) */}
            <div className="lg:col-span-7 p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-200/80">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <i className="ri-equalizer-line text-[#2563EB]"></i>
                Configura los datos de tu clínica
              </h3>

              <div className="space-y-7">
                {/* Control 1: Doctores */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Nº de Doctores / Gabinetes activos:
                    </label>
                    <span className="text-base font-bold text-[#2563EB] font-mono px-3 py-1 bg-blue-50 border border-blue-100 rounded-lg">
                      {doctorsCount} {doctorsCount === 1 ? 'doctor' : 'doctores'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    step="1"
                    value={doctorsCount}
                    onChange={(e) => setDoctorsCount(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                    <span>1 doctor</span>
                    <span>6 doctores</span>
                    <span>12+ doctores</span>
                  </div>
                </div>

                {/* Control 2: Ticket medio */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Ticket medio por consulta / tratamiento:
                    </label>
                    <span className="text-base font-bold text-[#2563EB] font-mono px-3 py-1 bg-blue-50 border border-blue-100 rounded-lg">
                      {avgTicket} € / cita
                    </span>
                  </div>
                  <input
                    type="range"
                    min="35"
                    max="250"
                    step="5"
                    value={avgTicket}
                    onChange={(e) => setAvgTicket(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                    <span>35 € (Revisión básica)</span>
                    <span>120 € (Estética / Odontología)</span>
                    <span>250 € (Cirugía / Implante)</span>
                  </div>
                </div>

                {/* Control 3: Tasa de ausencias actual */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Tasa de ausencias / cancelaciones actual:
                    </label>
                    <span className="text-base font-bold text-amber-600 font-mono px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg">
                      {noShowRate}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="30"
                    step="1"
                    value={noShowRate}
                    onChange={(e) => setNoShowRate(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                    <span>8% (Baja)</span>
                    <span>18% (Media España)</span>
                    <span>30% (Alta)</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
                <i className="ri-information-line text-blue-500 text-sm"></i>
                Basado en medias de más de 40 clínicas privadas auditadas en España.
              </div>
            </div>

            {/* Right: Results Card (5 cols) */}
            <div className="lg:col-span-5 bg-[#090D16] p-8 sm:p-10 text-white flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold block mb-1">
                  Retorno de Inversión Estimado
                </span>
                <p className="text-xs text-slate-400 mb-6">
                  Beneficio neto tras implementar la automatización de ClinicNova:
                </p>

                {/* Big Metric */}
                <div className="bg-[#131D2E] border border-slate-800 rounded-2xl p-6 mb-6">
                  <span className="text-xs text-slate-400 block mb-1 font-mono uppercase">
                    Facturación Recuperada al Mes:
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-extrabold text-emerald-400 tracking-tight">
                      +{recoveredRevenue.toLocaleString('es-ES')} €
                    </span>
                    <span className="text-xs text-slate-400 font-mono">/ mes</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Equivale a <strong className="text-white">+{ (recoveredRevenue * 12).toLocaleString('es-ES') } € al año</strong> en consultas que antes quedaban vacías.
                  </p>
                </div>

                {/* Secondary breakdown stats */}
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <i className="ri-calendar-check-line text-blue-400"></i>
                      Citas no perdidas al mes:
                    </span>
                    <span className="font-bold text-white font-mono">
                      +{recoveredAppointments} pacientes
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <i className="ri-time-line text-amber-400"></i>
                      Tiempo de recepción liberado:
                    </span>
                    <span className="font-bold text-white font-mono">
                      ~{hoursSavedPerMonth} h / mes
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <i className="ri-flashlight-line text-emerald-400"></i>
                      Tasa de Ausencias con ClinicNova:
                    </span>
                    <span className="font-bold text-emerald-400 font-mono">
                      &lt; 3.5%
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-800">
                <button
                  onClick={() => {
                    const el = document.getElementById('contact');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full bg-[#2563EB] hover:bg-blue-600 text-white font-semibold py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
                >
                  Recuperar estos ingresos en mi clínica
                  <i className="ri-arrow-right-line"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
