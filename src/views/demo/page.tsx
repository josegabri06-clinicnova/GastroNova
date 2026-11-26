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
    title: 'El comensal escribe por WhatsApp',
    description: 'El cliente pide mesa por WhatsApp a cualquier hora. La IA oficial responde al instante, verifica turnos y confirma comensales.',
  },
  {
    icon: 'ri-layout-grid-line',
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    title: 'La mesa se bloquea en el plano 2.5D',
    description: 'El sistema asigna la mejor mesa disponible en Sala o Terraza, respetando los aforos de cocina y los tiempos de rotación.',
  },
  {
    icon: 'ri-notification-badge-line',
    color: 'text-[#3B82F6]',
    bg: 'bg-[#3B82F6]/10',
    title: 'Reconfirmación Anti-No-Show a 3h',
    description: 'Tres horas antes del servicio, el comensal recibe un mensaje interactivo para reconfirmar o liberar la mesa al instante.',
  },
  {
    icon: 'ri-dashboard-2-line',
    color: 'text-[#A78BFA]',
    bg: 'bg-[#A78BFA]/10',
    title: 'El maître controla la sala en directo',
    description: 'Visualiza reservas, ocupación, estados de mesa y chat con clientes desde tablet o PC en el atril de entrada.',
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
    document.title = 'Demo GastroNova - Reservas WhatsApp y Plano de Sala 2.5D';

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

    setMeta('description', 'Descubre cómo GastroNova automatiza las reservas por WhatsApp, bloquea mesas en plano 2.5D y elimina no-shows en restaurantes.');
    setMeta('keywords', 'demo GastroNova, reservas restaurante WhatsApp, plano sala restaurante 2.5D, software hostelería');
    setMeta('robots', 'index, follow');
    setMeta('og:title', 'Demo GastroNova - Reservas WhatsApp & Sala 2.5D', true);
    setMeta('og:description', 'Descubre cómo GastroNova automatiza las reservas por WhatsApp, bloquea mesas en plano 2.5D y elimina no-shows en restaurantes.', true);
    setMeta('og:url', 'https://gastronova.es/demo', true);
    setMeta('og:type', 'website', true);
    setMeta('twitter:title', 'Demo GastroNova - Reservas WhatsApp & Sala 2.5D');
    setMeta('twitter:description', 'Descubre cómo GastroNova automatiza las reservas por WhatsApp, bloquea mesas en plano 2.5D y elimina no-shows en restaurantes.');

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = 'https://gastronova.es/demo';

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
    <div className="min-h-screen bg-[#07090E] flex flex-col text-slate-100 font-sans">
      <Navbar isScrolled={isScrolled} />

      {/* Hero de la página */}
      <div className="pt-32 pb-14 px-6 text-center">
        <span className="inline-block bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-4 tracking-wide uppercase">
          Demostración de Plataforma
        </span>
        <h1 className="text-4xl md:text-5xl font-black text-white mb-5 tracking-tight">
          Mira cómo opera <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">GastroNova</span>
        </h1>
        <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-light">
          En menos de 3 minutos comprueba cómo un restaurante gestiona reservas 24/7 sin comisiones por cubierto ni mesas vacías.
        </p>
      </div>

      {/* Visual Box */}
      <div className="max-w-4xl mx-auto w-full px-6 mb-20">
        <div className="relative aspect-video bg-[#0D121F] rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.6)] flex items-center justify-center p-8 text-center">
          <div>
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400 text-3xl">
              <i className="ri-layout-grid-line"></i>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Plano de Sala 2.5D & WhatsApp en Vivo</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
              El motor de reservas interactivo está conectado y disponible en tiempo real para el Restaurante Piloto Madrid.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => navigate('/admin/sala')}
                className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm hover:opacity-90 transition-all cursor-pointer shadow-lg"
              >
                Abrir Plano de Sala 2.5D
              </button>
              <button
                onClick={() => navigate('/prueba-whatsapp')}
                className="bg-[#25D366] text-white font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-[#1DB954] transition-all cursor-pointer shadow-lg"
              >
                Probar Asistente WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pasos */}
      <div className="max-w-6xl mx-auto w-full px-6 pb-24">
        <h2 className="text-2xl font-bold text-white text-center mb-10 tracking-tight">
          ¿Cómo funciona paso a paso?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div
              key={index}
              className="bg-[#0D121F] border border-white/5 rounded-2xl p-6 flex flex-col gap-4 hover:border-amber-500/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${step.bg}`}>
                  <i className={`${step.icon} text-xl ${step.color}`}></i>
                </div>
                <span className="text-amber-500/80 text-xs font-bold uppercase tracking-wider">Paso {index + 1}</span>
              </div>
              <h3 className="text-white font-semibold text-base leading-snug">{step.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-slate-300 mb-6 text-base font-light">
            ¿Listo para llenar tus turnos y blindar tu restaurante contra el no-show?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/admin/sala')}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-8 py-3 rounded-full font-bold text-sm transition-all shadow-lg cursor-pointer"
            >
              Entrar al Plano de Sala
            </button>
            <button
              onClick={() => navigate('/')}
              className="border border-white/20 text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-white/5 transition-all cursor-pointer"
            >
              Ver Todas las Funcionalidades
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
