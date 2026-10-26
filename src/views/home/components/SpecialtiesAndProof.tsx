import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SpecialtiesAndProof() {
  const navigate = useNavigate();
  const [selectedSpecialty, setSelectedSpecialty] = useState(0);

  const specialties = [
    {
      id: 'dental',
      label: 'Clínica Dental',
      headline: 'Revisiones, limpiezas y tratamientos complejos',
      description:
        'Clasifica el motivo de consulta dental (urgencia, implantes, ortodoncia invisible), asigna gabinete disponible y envía instrucciones previas.',
      metric: '+45%',
      metricLabel: 'citas de tratamientos de alto valor',
      route: '/clinicas-dentales',
      tag: 'Odontología General & Especialidades',
    },
    {
      id: 'estetica',
      label: 'Medicina Estética',
      headline: 'Resolución de dudas sobre tratamientos y promociones',
      description:
        'Atiende consultas de neuromoduladores, ácido hialurónico y aparatología 24/7. Envía recomendaciones previas y recordatorios de revisión.',
      metric: '0',
      metricLabel: 'leads perdidos en campañas publicitarias',
      route: '/clinicas-esteticas',
      tag: 'Centros y Clínicas Estéticas',
    },
    {
      id: 'medica',
      label: 'Policlínicas Médicas',
      headline: 'Múltiples facultativos y agendas independientes',
      description:
        'Coordina varias especialidades médicas (dermatología, ginecología, traumatología) sincronizando calendarios independientes sin solapamientos.',
      metric: '78%',
      metricLabel: 'reducción en volumen de llamadas a recepción',
      route: '/clinicas-medicas',
      tag: 'Centros Multidisciplinares',
    },
    {
      id: 'fisio',
      label: 'Fisioterapia & Salud',
      headline: 'Agendamiento periódico y reactivación de pacientes',
      description:
        'Facilita la reserva ágil de sesiones recurrentes de rehabilitación y reactiva de forma automática a pacientes que pausaron su pauta.',
      metric: '2.4x',
      metricLabel: 'mayor recurrencia en sesiones periódicas',
      route: '/demo',
      tag: 'Fisioterapia, Osteopatía y Podología',
    },
  ];

  const testimonials = [
    {
      quote:
        'Antes perdíamos más de 2 horas al día atendiendo WhatsApps. Ahora el asistente lo gestiona todo con precisión y el equipo se centra 100% en los pacientes.',
      name: 'Dra. Carmen Ruiz',
      role: 'Directora Médica · Clínica Sonrisa',
      tag: 'Dental',
    },
    {
      quote:
        'Las ausencias sin aviso se redujeron drásticamente desde las primeras semanas. Los recordatorios interactivos por WhatsApp son un antes y un después.',
      name: 'Dr. Alejandro Mora',
      role: 'Fundador · Centro Médico Salud+',
      tag: 'Policlínica',
    },
    {
      quote:
        'Nuestras pacientes escriben por las tardes y fines de semana. ClinicNova responde de inmediato y cierra las citas de estética al instante.',
      name: 'Laura Sánchez',
      role: 'Gerente · Estética Nova',
      tag: 'Estética',
    },
  ];

  const active = specialties[selectedSpecialty];

  return (
    <section className="py-28 md:py-36 bg-[#000000] text-white border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-mono mb-4 block">
            Especialidades Médicas
          </span>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] text-white leading-[1.08] mb-6">
            Adaptado al protocolo de cada consulta.
          </h2>
          <p className="text-lg sm:text-xl text-neutral-400 font-normal leading-relaxed">
            Tiempos de gabinete, preparación previa y cualificación clínica configurados a la medida de tu especialidad.
          </p>
        </div>

        {/* Minimalist Apple Pill Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {specialties.map((item, index) => {
            const isSelected = selectedSpecialty === index;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedSpecialty(index)}
                className={`px-5 py-2.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-white/[0.04] text-neutral-400 border border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Specialty Showcase Card */}
        <div className="bg-neutral-950/70 border border-white/[0.08] rounded-[32px] p-8 sm:p-14 mb-20 backdrop-blur-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <span className="text-xs font-mono uppercase tracking-wider text-sky-400 block mb-3">
                {active.tag}
              </span>
              <h3 className="text-2xl sm:text-4xl font-medium text-white tracking-[-0.02em] mb-5 leading-tight">
                {active.headline}
              </h3>
              <p className="text-base text-neutral-400 font-normal leading-relaxed mb-8">
                {active.description}
              </p>
              <button
                onClick={() => navigate(active.route)}
                className="inline-flex items-center gap-2 text-xs font-medium text-white hover:text-neutral-300 transition-colors cursor-pointer group"
              >
                <span>Ver detalles de integración</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </button>
            </div>

            <div className="md:col-span-5 flex flex-col justify-center items-start md:items-end p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
              <span className="text-5xl sm:text-6xl font-semibold text-white tracking-tight leading-none mb-2">
                {active.metric}
              </span>
              <span className="text-xs text-neutral-500 font-normal text-left md:text-right max-w-[200px]">
                {active.metricLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Minimalist Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-neutral-950/50 border border-white/[0.06] rounded-2xl p-7 flex flex-col justify-between"
            >
              <p className="text-sm text-neutral-300 font-normal leading-relaxed mb-6 italic">
                “{t.quote}”
              </p>
              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-medium text-white">{t.name}</h4>
                  <span className="text-[11px] text-neutral-500">{t.role}</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-400 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded">
                  {t.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
