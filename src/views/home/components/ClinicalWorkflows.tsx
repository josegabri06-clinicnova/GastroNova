import { useState } from 'react';

type WorkflowKey = 'triage' | 'rescate' | 'sync';

interface WorkflowItem {
  id: WorkflowKey;
  stepNum: string;
  badge: string;
  badgeColor: string;
  title: string;
  summary: string;
  bulletPoints: string[];
  techSpec: string;
  mockUI: {
    header: string;
    sub: string;
    flowSteps: {
      action: string;
      detail: string;
      status: string;
      statusColor: string;
    }[];
  };
}

const workflows: WorkflowItem[] = [
  {
    id: 'triage',
    stepNum: '01',
    badge: 'Triage Clínico',
    badgeColor: 'text-blue-700 bg-blue-50 border-blue-200',
    title: 'Cualificación inteligente antes de pisar la clínica',
    summary: 'El asistente formula preguntas clínicas protocolizadas según el motivo de consulta para distinguir urgencias de tratamientos de alto ticket y calcular la duración exacta de gabinete.',
    bulletPoints: [
      'Distingue entre revisiones básicas (30m) y cirugías / implantes (60m).',
      'Detecta síntomas de alarma y prioriza huecos de urgencia en el día.',
      'Envía pautas previas al paciente (ayunas, consentimiento, radiografías).'
    ],
    techSpec: 'Motor LLM Sanitario con reglas de Triage y Sanitización RGPD',
    mockUI: {
      header: 'Protocolo de Triage · Odontología & Estética',
      sub: 'Clasificación de Motivo de Consulta en Tiempo Real',
      flowSteps: [
        {
          action: 'Detección de Intención',
          detail: '"Quiero arreglarme los dientes torcidos con fundas transparentes"',
          status: 'Ortodoncia Invisible',
          statusColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
        },
        {
          action: 'Cálculo de Recursos',
          detail: 'Asignación requerida: 45 min + Escáner Intraoral iTero',
          status: 'Gabinete 3 Reservado',
          statusColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
        },
        {
          action: 'Confirmación y Pautas',
          detail: 'Instrucciones previas y ficha de anamnesis digital enviada por WhatsApp',
          status: 'Completado ✓',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        }
      ]
    }
  },
  {
    id: 'rescate',
    stepNum: '02',
    badge: 'Anti-Ausencias Activo',
    badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    title: 'Rescate de huecos cancelados en menos de 3 minutos',
    summary: 'Cuando un paciente cancela por WhatsApp, el sistema no deja el sillón vacío: consulta la lista de espera de esa especialidad y ofrece el hueco liberado al instante.',
    bulletPoints: [
      'Recordatorios interactivos 48h y 24h antes con botones Sí / Modificar.',
      'Si el paciente avisa que no puede, el hueco se libera en milisegundos.',
      'Avisa automáticamente a los pacientes prioritarios en lista de espera.'
    ],
    techSpec: 'Algoritmo de Matching de Cola de Espera & Webhooks de Liberación',
    mockUI: {
      header: 'Cola de Rescate de Citas Canceladas',
      sub: 'Tiempo medio de reasignación: 2 min 40 seg',
      flowSteps: [
        {
          action: '15:10 · Cancelación Recibida',
          detail: 'Paciente Elena S. avisa que no puede asistir mañana a las 11:00h',
          status: 'Hueco Liberado',
          statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
        },
        {
          action: '15:11 · Notificación a Lista de Espera',
          detail: 'Mensaje enviado a 2 pacientes que solicitaron cita urgente con el Dr. Mora',
          status: '2 Notificados',
          statusColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
        },
        {
          action: '15:13 · Cita Reasignada',
          detail: 'Paciente Mario R. confirma y ocupa el sillón liberado',
          status: '0€ Pérdida ✓',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        }
      ]
    }
  },
  {
    id: 'sync',
    stepNum: '03',
    badge: 'Integración Sanitaria',
    badgeColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    title: 'Sincronización multi-doctor sin duplicados ni solapes',
    summary: 'Conecta con tu software de gestión actual o con calendarios de Google Calendar / Doctoralia para reflejar citas en tiempo real y coordinar varios profesionales a la vez.',
    bulletPoints: [
      'Agendas independientes para cada especialista con sus propios horarios.',
      'Control de festivos, bloqueos médicos y descansos entre citas.',
      'Visibilidad unificada en un panel limpio y encriptado de extremo a extremo.'
    ],
    techSpec: 'Integración Bidireccional OAuth2 + Webhooks Realtime Supabase',
    mockUI: {
      header: 'Matriz de Disponibilidad de Especialistas',
      sub: 'Coordinación Multigabinete en Vivo',
      flowSteps: [
        {
          action: 'Dra. Ruiz (Implantología)',
          detail: 'Agenda activa: Lu, Mi, Ju (09:00 - 14:00 | 16:00 - 20:00)',
          status: '92% Ocupación',
          statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
        },
        {
          action: 'Dr. Mora (Odontología General)',
          detail: 'Agenda activa: Lu a Vi (10:00 - 18:00)',
          status: '88% Ocupación',
          statusColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
        },
        {
          action: 'Gabinete Quirúrgico & TAC',
          detail: 'Gestión de recursos físicos para evitar colisiones de aparatología',
          status: 'Sin Solapamientos ✓',
          statusColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
        }
      ]
    }
  }
];

export default function ClinicalWorkflows() {
  const [activeTab, setActiveTab] = useState<WorkflowKey>('triage');
  const current = workflows.find((w) => w.id === activeTab) || workflows[0];

  return (
    <section id="features" className="py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-[#2563EB] text-xs font-mono font-semibold uppercase tracking-wider mb-4 border border-blue-500/20">
            Arquitectura de Flujos Clínicos
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Diseñado para la realidad operativa de una clínica
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            No es un chatbot genérico. Es un protocolo de agendamiento estructurado para resolver los cuellos de botella de recepción.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80 gap-2 flex-wrap">
            {workflows.map((wf) => (
              <button
                key={wf.id}
                onClick={() => setActiveTab(wf.id)}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === wf.id
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-mono text-xs text-slate-400">{wf.stepNum}</span>
                {wf.badge}
              </button>
            ))}
          </div>
        </div>

        {/* Active Workflow Display */}
        <div className="max-w-6xl mx-auto bg-[#FAFBFC] rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Clinical explanation */}
            <div className="lg:col-span-6">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider mb-4 border ${current.badgeColor}`}>
                {current.badge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
                {current.title}
              </h3>
              <p className="text-base text-slate-600 leading-relaxed mb-6 font-normal">
                {current.summary}
              </p>

              <div className="space-y-3 mb-8">
                {current.bulletPoints.map((pt, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-slate-700">
                    <i className="ri-check-line text-[#2563EB] font-bold text-base mt-0.5"></i>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 text-xs font-mono text-slate-500 flex items-center gap-2">
                <i className="ri-cpu-line text-blue-600"></i>
                <span>{current.techSpec}</span>
              </div>
            </div>

            {/* Right Column: High-Tech Mock UI View */}
            <div className="lg:col-span-6">
              <div className="bg-[#090D16] rounded-2xl border border-slate-800 p-6 sm:p-7 text-white shadow-2xl">
                <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-slate-800">
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">{current.mockUI.header}</h4>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{current.mockUI.sub}</p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>

                <div className="space-y-3.5">
                  {current.mockUI.flowSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="bg-[#131D2E] border border-slate-800/90 rounded-xl p-4 transition-all hover:border-slate-700"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-slate-200">{step.action}</span>
                        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${step.statusColor}`}>
                          {step.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{step.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>Audit Trail: Log de eventos cifrado</span>
                  <span className="text-emerald-400">Verificado</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
