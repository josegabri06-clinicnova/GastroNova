import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductShowcase() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'dashboard'>('whatsapp');

  const steps = [
    {
      icon: 'ri-whatsapp-line',
      color: '#25D366',
      title: 'Respuesta inmediata 24/7 en WhatsApp',
      desc: 'El paciente escribe a cualquier hora. La IA sanitaria responde dudas de tratamientos, precios y disponibilidad en segundos.'
    },
    {
      icon: 'ri-calendar-check-line',
      color: '#2B7FFF',
      title: 'Gestión y reserva en tiempo real',
      desc: 'Sincronización directa con Google Calendar y tu agenda de clínica. Propone huecos libres y confirma citas sin duplicados.'
    },
    {
      icon: 'ri-notification-3-line',
      color: '#F59E0B',
      title: 'Recordatorios automáticos y 0 ausencias',
      desc: 'Envía avisos 48h y 24h antes por WhatsApp. Si cancelan, el hueco se libera automáticamente para otro paciente.'
    }
  ];

  return (
    <section id="solution" className="bg-[#0B1528] py-24 md:py-32 relative overflow-hidden text-white border-t border-b border-white/10">
      {/* Radial dot grid texture */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }}
      ></div>

      {/* Ambient glow */}
      <div className="absolute top-1/3 -left-40 w-96 h-96 bg-[#2B7FFF]/15 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-10 -right-40 w-96 h-96 bg-[#10B981]/15 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs sm:text-sm font-bold text-[#7EC8FF] uppercase tracking-widest mb-3">
            LA SOLUCIÓN INTELIGENTE
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
            ClinicNova automatiza tu clínica con IA
          </h2>
          <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed">
            Tu recepcionista digital 24/7: atiende consultas en WhatsApp, sincroniza citas en tu calendario y elimina las ausencias sin duplicar trabajo.
          </p>
        </div>

        {/* 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: 3 steps */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {steps.map((step, i) => (
              <div
                key={i}
                className="bg-[#131F37]/80 border border-white/10 rounded-2xl p-6 hover:bg-[#131F37] hover:border-[#2B7FFF]/50 transition-all duration-300 shadow-lg"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner"
                    style={{ backgroundColor: `${step.color}20`, color: step.color }}
                  >
                    <i className={`${step.icon} text-2xl`}></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1.5">{step.title}</h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                onClick={() => navigate('/prueba-whatsapp')}
                className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3.5 rounded-full font-bold text-sm hover:bg-[#20ba5a] transition-all cursor-pointer shadow-lg shadow-[#25D366]/20"
              >
                <i className="ri-whatsapp-line text-lg"></i>
                Probar Asistente en WhatsApp
              </button>
              <button
                onClick={() => navigate('/demo')}
                className="text-[#7EC8FF] hover:text-white font-semibold text-sm transition-colors cursor-pointer flex items-center gap-1.5"
              >
                Ver Demo guiada →
              </button>
            </div>
          </div>

          {/* Right: Visual Showcase (WhatsApp Chat Preview OR Real SaaS Dashboard UI) */}
          <div className="lg:col-span-7">
            {/* View Switcher Tabs */}
            <div className="flex items-center justify-center gap-2 mb-4 bg-[#131F37] p-1.5 rounded-2xl w-fit mx-auto border border-white/15 shadow-md">
              <button
                onClick={() => setActiveTab('whatsapp')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'whatsapp'
                    ? 'bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <i className="ri-whatsapp-line text-base"></i>
                Conversación WhatsApp
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'dashboard'
                    ? 'bg-[#2B7FFF] text-white shadow-lg shadow-[#2B7FFF]/20'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <i className="ri-dashboard-3-line text-base"></i>
                Panel de Gestión en Directo
              </button>
            </div>

            {/* Tab 1: WhatsApp Simulated Chat */}
            {activeTab === 'whatsapp' ? (
              <div className="bg-[#0f172a] border border-white/15 rounded-3xl p-5 sm:p-7 shadow-2xl relative">
                {/* Chat Top Bar */}
                <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center text-white font-bold shadow-md">
                      <i className="ri-robot-2-line text-xl"></i>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">ClinicNova AI Assistant</h4>
                      <p className="text-xs text-[#10B981] flex items-center gap-1 font-medium">
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span> En línea · WhatsApp Business Oficial
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#7EC8FF] bg-[#2B7FFF]/20 border border-[#2B7FFF]/30 px-2.5 py-1 rounded-md font-medium">
                    Google Calendar Sync
                  </span>
                </div>

                {/* Chat Stream */}
                <div className="flex flex-col gap-3 text-xs sm:text-sm">
                  <div className="self-end bg-[#005C4B] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[85%] shadow-md">
                    <p>Hola, quería pedir cita para una revisión esta semana.</p>
                    <span className="text-[10px] text-white/60 block text-right mt-1">10:14</span>
                  </div>

                  <div className="self-start bg-[#1e293b] text-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3 max-w-[90%] shadow-md border border-white/10">
                    <p className="font-semibold text-[#7EC8FF] mb-1">ClinicNova IA:</p>
                    <p>¡Hola! Con gusto te ayudo. He consultado la agenda y estos son los huecos libres disponibles:</p>
                    <div className="mt-2.5 space-y-1.5">
                      <div className="bg-white/10 p-2.5 rounded-xl flex justify-between items-center text-xs">
                        <span className="font-medium text-white">📅 Jueves 12 — 16:30h (Dra. Ruiz)</span>
                        <span className="text-[#10B981] font-bold bg-[#10B981]/20 px-2 py-0.5 rounded">Disponible</span>
                      </div>
                      <div className="bg-white/10 p-2.5 rounded-xl flex justify-between items-center text-xs">
                        <span className="font-medium text-white">📅 Viernes 13 — 11:00h (Dr. Mora)</span>
                        <span className="text-[#10B981] font-bold bg-[#10B981]/20 px-2 py-0.5 rounded">Disponible</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-white/40 block text-right mt-2">10:14 · Respuesta automática &lt; 2s</span>
                  </div>

                  <div className="self-end bg-[#005C4B] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[85%] shadow-md">
                    <p>El jueves a las 16:30h con la Dra. Ruiz. Soy Carlos Gómez.</p>
                    <span className="text-[10px] text-white/60 block text-right mt-1">10:15</span>
                  </div>

                  <div className="self-start bg-[#1e293b] text-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3.5 max-w-[92%] shadow-md border border-[#10B981]/50">
                    <p className="font-bold text-[#10B981] mb-1 flex items-center gap-1.5">
                      <i className="ri-checkbox-circle-fill text-base"></i>
                      Cita Confirmada & Sincronizada en Calendario
                    </p>
                    <p className="text-xs text-white/90 leading-relaxed">
                      Perfecto Carlos, tu cita para <strong>Revisión General</strong> ha quedado reservada con la <strong>Dra. Ruiz</strong> para el <strong>Jueves 12 a las 16:30h</strong>. Te enviaremos un recordatorio 24h antes por aquí.
                    </p>
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
                      <span>✓ Google Calendar Actualizado</span>
                      <span className="text-[#10B981] font-semibold">Gabinete 1 Asignado</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Tab 2: Real SaaS Live Dashboard UI */
              <div className="bg-[#0f172a] border border-white/15 rounded-3xl p-5 sm:p-7 shadow-2xl relative flex flex-col gap-4">
                {/* Dashboard Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="ri-hospital-line text-[#2B7FFF] text-base"></i>
                      Panel de Control Clínico
                    </h4>
                    <p className="text-xs text-gray-400">Clínica Dental & Médica Salud+</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                      IA 24/7 Conectada
                    </span>
                  </div>
                </div>

                {/* 3 Metric Mini Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#1e293b] border border-white/10 rounded-xl p-3 text-center">
                    <p className="text-lg sm:text-2xl font-extrabold text-[#10B981]">98.4%</p>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-medium">Asistencia Citas</p>
                  </div>
                  <div className="bg-[#1e293b] border border-white/10 rounded-xl p-3 text-center">
                    <p className="text-lg sm:text-2xl font-extrabold text-[#2B7FFF]">&lt; 3s</p>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-medium">Respuesta IA</p>
                  </div>
                  <div className="bg-[#1e293b] border border-white/10 rounded-xl p-3 text-center">
                    <p className="text-lg sm:text-2xl font-extrabold text-[#F59E0B]">0</p>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-medium">Ausencias sin aviso</p>
                  </div>
                </div>

                {/* Live Agenda Feed */}
                <div className="bg-[#1e293b] border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                      <i className="ri-calendar-event-line text-[#2B7FFF]"></i>
                      Agenda de Hoy en Directo
                    </h5>
                    <span className="text-[11px] text-[#7EC8FF] font-medium">Sincronizado</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-white font-mono">10:00</span>
                        <div>
                          <p className="font-semibold text-white">Carlos Gómez</p>
                          <p className="text-[11px] text-gray-400">Revisión · Dra. Ruiz</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 px-2 py-0.5 rounded-full font-bold">
                        Confirmada WhatsApp
                      </span>
                    </div>

                    <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-white font-mono">11:30</span>
                        <div>
                          <p className="font-semibold text-white">Marta Ramos</p>
                          <p className="text-[11px] text-gray-400">Ortodoncia · Dr. Mora</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-[#2B7FFF]/20 text-[#7EC8FF] border border-[#2B7FFF]/30 px-2 py-0.5 rounded-full font-bold">
                        Recordatorio 24h OK
                      </span>
                    </div>

                    <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-white font-mono">16:30</span>
                        <div>
                          <p className="font-semibold text-white">Laura Prieto</p>
                          <p className="text-[11px] text-gray-400">Primera Cita · Dra. Ruiz</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/30 px-2 py-0.5 rounded-full font-bold">
                        Agendada por IA
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-center text-gray-400 flex items-center justify-center gap-2">
                  <i className="ri-shield-check-line text-[#10B981]"></i>
                  Conexión encriptada con Supabase y Meta Cloud API
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
