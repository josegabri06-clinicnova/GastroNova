import { useEffect, useRef, useState } from 'react';

const steps = [
  {
    icon: 'ri-whatsapp-line',
    color: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10',
    title: 'El paciente escribe por WhatsApp',
    description: 'El paciente contacta a la clinica a cualquier hora. La IA responde al instante, sin esperas ni llamadas perdidas.',
  },
  {
    icon: 'ri-robot-2-line',
    color: 'text-[#4A9FFF]',
    bg: 'bg-[#4A9FFF]/10',
    title: 'La IA gestiona la conversacion',
    description: 'Entiende la intencion del paciente, recoge los datos necesarios y propone los horarios disponibles en tiempo real.',
  },
  {
    icon: 'ri-calendar-check-line',
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    title: 'La cita queda registrada',
    description: 'La cita se agenda automaticamente en el sistema. El paciente recibe confirmacion y recordatorios sin intervencion humana.',
  },
  {
    icon: 'ri-bar-chart-2-line',
    color: 'text-[#A78BFA]',
    bg: 'bg-[#A78BFA]/10',
    title: 'Tu controlas todo desde el panel',
    description: 'Visualiza citas, pacientes, facturas e informes desde un unico panel. Tu equipo solo interviene cuando realmente importa.',
  },
];

function LazyVideo() {
  const ref = useRef<HTMLDivElement>(null);
  const [loadVideo, setLoadVideo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative aspect-video bg-[#1a2332] rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
      {loadVideo ? (
        <iframe
          src="https://www.loom.com/embed/109b1500eb984fb7b03ca121a127d5ce"
          frameBorder="0"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
          title="Demo ClinicNova - Automatizacion con IA para clinicas"
          loading="lazy"
        ></iframe>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#4A9FFF] border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <section id="demo" className="py-24 bg-[#0f1419]">
      <div className="max-w-6xl mx-auto px-6">

        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-[#2B7FFF]/15 text-[#4A9FFF] text-sm font-semibold px-4 py-1.5 rounded-full mb-4 tracking-wide uppercase">
            Demo en vivo
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-5" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Mira como funciona <span className="text-[#4A9FFF]">ClinicNova</span>
          </h2>
          <p className="text-lg text-[#B8C5D6] max-w-2xl mx-auto leading-relaxed">
            En menos de 3 minutos veras como una clinica real automatiza su gestion de citas, WhatsApp y recordatorios con IA.
          </p>
        </div>

        {/* Video */}
        <div className="max-w-4xl mx-auto mb-20">
          <LazyVideo />
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div
              key={index}
              className="bg-[#1a2332] border border-white/8 rounded-2xl p-6 flex flex-col gap-4 hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${step.bg}`}>
                  <i className={`${step.icon} text-xl ${step.color}`}></i>
                </div>
                <span className="text-[#7A8A9E] text-sm font-semibold">Paso {index + 1}</span>
              </div>
              <h3 className="text-white font-semibold text-base leading-snug">{step.title}</h3>
              <p className="text-[#7A8A9E] text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}