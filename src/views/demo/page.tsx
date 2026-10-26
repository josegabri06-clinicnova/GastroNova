import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../home/components/Navbar';
import Footer from '../home/components/Footer';
import { generateDemoPageSchema, generateOrganizationSchema } from '../../utils/seo';

const steps = [
  {
    icon: 'ri-whatsapp-line',
    color: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10',
    title: 'El paciente escribe por WhatsApp',
    description: 'El paciente contacta a la clínica a cualquier hora. La IA responde al instante, sin esperas ni llamadas perdidas.',
  },
  {
    icon: 'ri-robot-2-line',
    color: 'text-[#4A9FFF]',
    bg: 'bg-[#4A9FFF]/10',
    title: 'La IA gestiona la conversación',
    description: 'Entiende la intención del paciente, recoge los datos necesarios y propone los horarios disponibles en tiempo real.',
  },
  {
    icon: 'ri-calendar-check-line',
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    title: 'La cita queda registrada',
    description: 'La cita se agenda automáticamente en el sistema. El paciente recibe confirmación y recordatorios sin intervención humana.',
  },
  {
    icon: 'ri-bar-chart-2-line',
    color: 'text-[#A78BFA]',
    bg: 'bg-[#A78BFA]/10',
    title: 'Tú controlas todo desde el panel',
    description: 'Visualiza citas, pacientes, facturas e informes desde un único panel. Tu equipo solo interviene cuando realmente importa.',
  },
];

export default function DemoPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.title = 'Demo ClinicNova - Automatización con IA para Clínicas';

    const setMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', 'Mira en vídeo cómo ClinicNova automatiza la gestión de citas, WhatsApp y recordatorios en clínicas dentales, estéticas y médicas con inteligencia artificial.');
    setMeta('keywords', 'demo ClinicNova, automatización clínicas IA, gestión citas WhatsApp, software clínicas privadas');
    setMeta('robots', 'index, follow');
    setMeta('og:title', 'Demo ClinicNova - Automatización con IA para Clínicas', true);
    setMeta('og:description', 'Mira en vídeo cómo ClinicNova automatiza la gestión de citas, WhatsApp y recordatorios en clínicas dentales, estéticas y médicas con inteligencia artificial.', true);
    setMeta('og:url', `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/demo`, true);
    setMeta('og:type', 'website', true);
    setMeta('twitter:title', 'Demo ClinicNova - Automatización con IA para Clínicas');
    setMeta('twitter:description', 'Mira en vídeo cómo ClinicNova automatiza la gestión de citas, WhatsApp y recordatorios con IA.');

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/demo`;

    const schemas = [generateDemoPageSchema(), generateOrganizationSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      script.id = `demo-schema-${i}`;
      document.head.appendChild(script);
      scriptEls.push(script);
    });

    return () => {
      scriptEls.forEach(s => s.parentNode?.removeChild(s));
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1419] flex flex-col">
      <Navbar isScrolled={isScrolled} />

      {/* Hero de la página */}
      <div className="pt-32 pb-16 px-6 text-center">
        <span className="inline-block bg-[#2B7FFF]/15 text-[#4A9FFF] text-sm font-semibold px-4 py-1.5 rounded-full mb-4 tracking-wide uppercase">
          Demo en vivo
        </span>
        <h1
          className="text-4xl md:text-5xl font-bold text-white mb-5"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          Mira cómo funciona <span className="text-[#4A9FFF]">ClinicNova</span>
        </h1>
        <p className="text-lg text-[#B8C5D6] max-w-2xl mx-auto leading-relaxed">
          En menos de 3 minutos verás cómo una clínica real automatiza su gestión de citas, WhatsApp y recordatorios con IA.
        </p>
      </div>

      {/* Video */}
      <div className="max-w-4xl mx-auto w-full px-6 mb-20">
        <div className="relative aspect-video bg-[#1a2332] rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
          <iframe
            src="https://www.loom.com/embed/109b1500eb984fb7b03ca121a127d5ce"
            frameBorder="0"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
            title="Demo ClinicNova - Automatización con IA para clínicas"
          ></iframe>
        </div>
      </div>

      {/* Pasos */}
      <div className="max-w-6xl mx-auto w-full px-6 pb-24">
        <h2
          className="text-2xl font-bold text-white text-center mb-10"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          ¿Cómo funciona paso a paso?
        </h2>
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

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-[#B8C5D6] mb-6 text-base">
            ¿Listo para automatizar tu clínica?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/admin/login')}
              className="bg-[#2B7FFF] text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-[#1E6FEF] transition-all shadow-lg hover:shadow-xl whitespace-nowrap cursor-pointer"
            >
              Acceder al panel
            </button>
            <button
              onClick={() => navigate('/')}
              className="border border-white/20 text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-white/5 transition-all whitespace-nowrap cursor-pointer"
            >
              Ver más información
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
