import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GastroNovaLogo from '@/components/GastroNovaLogo';

const WHATSAPP_NUMBER = '34618298911';
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hola! Me gustaría probar el asistente de reservas de GastroNova para ver cómo gestiona mesas en mi restaurante.'
);

const steps = [
  {
    icon: 'ri-whatsapp-line',
    color: '#25D366',
    title: 'Abre WhatsApp',
    desc: 'Haz clic en el botón de abajo y se abrirá una conversación directa con nuestro asistente de reservas.',
  },
  {
    icon: 'ri-user-star-line',
    color: '#F59E0B',
    title: 'Escribe como comensal',
    desc: 'Pide mesa para 4 personas el viernes a las 21:30, consulta alérgenos o solicita terraza... exactamente como un cliente real.',
  },
  {
    icon: 'ri-restaurant-2-line',
    color: '#3B82F6',
    title: 'Ve la sala en directo',
    desc: 'El asistente reserva la mesa, verifica aforo de cocina por turno y actualiza el Plano de Sala 2.5D al instante.',
  },
];

const examples = [
  { text: '"Quiero mesa para 4 este viernes a las 21:30"', icon: 'ri-restaurant-line' },
  { text: '"¿Tenéis hueco en terraza para 2 mañana comida?"', icon: 'ri-sun-line' },
  { text: '"Somos 6 personas, uno es celíaco"', icon: 'ri-heart-pulse-line' },
  { text: '"Necesito cambiar la reserva de las 21h a las 22h"', icon: 'ri-time-line' },
  { text: '"¿A qué hora cierra el servicio de cenas hoy?"', icon: 'ri-information-line' },
  { text: '"Quiero anular mi reserva de hoy a mediodía"', icon: 'ri-close-circle-line' },
];

export default function PruebaWhatsApp() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const siteUrl = 'https://gastronova.es';
    const pageUrl = `${siteUrl}/prueba-whatsapp`;
    const title = 'Prueba el Asistente IA de GastroNova por WhatsApp | Reservas de Restaurante';
    const description = 'Prueba ahora el motor de reservas automáticas por WhatsApp para restaurantes. Verifica aforos, asigna mesas en sala y activa el protocolo Anti-No-Show a 3 horas.';
    const keywords = 'prueba asistente reservas restaurante WhatsApp, demo GastroNova WhatsApp, reservas restaurante IA, protocolo anti-no-show hosteleria';
    const ogImage = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';

    document.title = title;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        const [attrName, attrVal] = attr.split('=');
        el.setAttribute(attrName, attrVal ?? attr);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;

    setMeta('meta[name="description"]', 'name=description', description);
    setMeta('meta[name="keywords"]', 'name=keywords', keywords);
    setMeta('meta[name="robots"]', 'name=robots', 'index, follow');

    setMeta('meta[property="og:title"]', 'property=og:title', title);
    setMeta('meta[property="og:description"]', 'property=og:description', description);
    setMeta('meta[property="og:url"]', 'property=og:url', pageUrl);
    setMeta('meta[property="og:type"]', 'property=og:type', 'website');
    setMeta('meta[property="og:image"]', 'property=og:image', ogImage);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Prueba el asistente IA de GastroNova por WhatsApp');

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);
  }, []);

  const handleOpenWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`, '_blank');
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText('+34 618 298 911');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 font-sans antialiased">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#07090E]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            <i className="ri-arrow-left-line text-base"></i>
            Volver al inicio
          </button>
          <div className="cursor-pointer" onClick={() => navigate('/')}>
            <GastroNovaLogo size="sm" variant="dark" />
          </div>
          <button
            onClick={() => navigate('/admin/sala')}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-all cursor-pointer"
          >
            <i className="ri-layout-grid-line"></i>
            <span>Plano de Sala 2.5D</span>
          </button>
        </div>
      </div>

      <div className="pt-20">
        {/* Hero */}
        <section
          className={`relative overflow-hidden transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          {/* Background gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(245,158,11,0.15),rgba(255,255,255,0))]"></div>

          <div className="relative max-w-4xl mx-auto px-6 py-20 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] px-4 py-1.5 rounded-full text-xs font-semibold mb-8">
              <span className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse"></span>
              Demo en Vivo — WhatsApp Meta Cloud API v22.0
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight tracking-tight">
              Habla con el maître virtual<br />
              <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent">
                como si fueras un comensal
              </span>
            </h1>

            <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
              Este es el mismo motor que conecta tu restaurante con WhatsApp. Pruébalo ahora y comprueba cómo conversa en lenguaje natural, consulta turnos de cocina y reserva mesas en tiempo real.
            </p>

            {/* Main CTA */}
            <button
              onClick={handleOpenWhatsApp}
              className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#1DB954] text-white px-9 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-[#25D366]/30 cursor-pointer transform hover:scale-105"
            >
              <i className="ri-whatsapp-line text-2xl"></i>
              Probar reserva por WhatsApp
            </button>

            {/* Number copy */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="text-slate-400 text-sm">O chatea directamente al</span>
              <button
                onClick={handleCopyNumber}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer"
              >
                <i className="ri-phone-line text-sm text-amber-400"></i>
                +34 618 298 911
                <i className={`text-sm ${copied ? 'ri-check-line text-[#25D366]' : 'ri-file-copy-line text-slate-400'}`}></i>
              </button>
              {copied && (
                <span className="text-[#25D366] text-xs font-medium animate-pulse">¡Copiado!</span>
              )}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-5xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              ¿Cómo funciona la prueba?
            </h2>
            <p className="text-gray-500 text-base">Tres pasos y en menos de un minuto ves la magia</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-7 border border-gray-100 transition-all duration-500 hover:border-gray-200 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 120 + 200}ms` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: `${step.color}18` }}
                >
                  <i className={`${step.icon} text-2xl`} style={{ color: step.color }}></i>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: step.color }}
                  >
                    {i + 1}
                  </span>
                  <h3 className="font-bold text-gray-900 text-base">{step.title}</h3>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Example messages */}
        <section className="bg-white border-y border-gray-100 py-16">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Prueba a escribir algo como...
              </h2>
              <p className="text-gray-500 text-sm">Mensajes reales que envían los pacientes cada día</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {examples.map((ex, i) => (
                <button
                  key={i}
                  onClick={handleOpenWhatsApp}
                  className="flex items-center gap-3 bg-[#F8FAFF] hover:bg-[#EEF4FF] border border-gray-100 hover:border-[#2B7FFF]/30 rounded-xl px-5 py-4 text-left transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 flex items-center justify-center bg-[#2B7FFF]/10 rounded-lg shrink-0">
                    <i className={`${ex.icon} text-[#2B7FFF] text-base`}></i>
                  </div>
                  <span className="text-gray-700 text-sm font-medium group-hover:text-[#2B7FFF] transition-colors leading-snug">
                    {ex.text}
                  </span>
                  <i className="ri-arrow-right-line text-gray-300 group-hover:text-[#2B7FFF] ml-auto shrink-0 transition-colors"></i>
                </button>
              ))}
            </div>

            <div className="text-center mt-8">
              <button
                onClick={handleOpenWhatsApp}
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1DB954] text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer whitespace-nowrap shadow-md hover:shadow-lg"
              >
                <i className="ri-whatsapp-line text-xl"></i>
                Abrir WhatsApp y probar
              </button>
            </div>
          </div>
        </section>

        {/* What happens after */}
        <section className="max-w-5xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-semibold mb-5">
                <i className="ri-layout-grid-line"></i>
                Sincronización Total con Sala
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-5 leading-tight">
                Mientras el asistente conversa,<br />
                <span className="text-amber-400">el maître lo ve todo en el plano</span>
              </h2>
              <p className="text-slate-300 text-base leading-relaxed mb-6">
                Cada reserva queda fijada en el plano 2.5D con su mesa asignada, comensales, alérgenos y franja de turno. A las 3 horas previas al servicio, el motor dispara automáticamente el botón de reconfirmación.
              </p>
              <ul className="space-y-3">
                {[
                  'Mesas bloqueadas por turno sin solapamientos',
                  'Protocolo Anti-No-Show a 3 horas con reconfirmación por botón',
                  'Chat en vivo para tomar el control manual cuando el maître lo decida',
                  'Cero comisiones por cubierto ni intermediación',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 flex items-center justify-center bg-emerald-500/15 rounded-full shrink-0">
                      <i className="ri-check-line text-emerald-400 text-xs"></i>
                    </div>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <button
                  onClick={() => navigate('/admin/sala')}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer"
                >
                  <i className="ri-eye-line text-amber-400"></i>
                  Ver Plano de Sala 2.5D ahora
                </button>
              </div>
            </div>

            {/* Visual Box */}
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0B0F1A] p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  RESERVA ENTRANTE WHATSAPP
                </div>
                <span className="text-xs text-amber-400 font-semibold">Turno 21:30</span>
              </div>
              <div className="bg-[#12192B] rounded-xl p-4 border border-white/5 mb-3">
                <p className="text-xs text-slate-400 mb-1">Cliente:</p>
                <p className="text-sm font-bold text-white">Alejandro Gómez (4 pax) • Mesa M-1</p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-medium">
                  <i className="ri-checkbox-circle-line"></i>
                  Confirmada 3h antes vía WhatsApp
                </div>
              </div>
              <div className="text-xs text-slate-400 leading-relaxed">
                El motor verifica capacidad en tiempo real en Supabase y asegura que la cocina nunca se sature en picos de comandas.
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-gradient-to-b from-[#0A0E18] to-[#04060A] py-16 border-t border-white/5">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              ¿Listo para automatizar las reservas de tu restaurante?
            </h2>
            <p className="text-slate-400 text-base mb-8">
              Puesta en marcha en 48 horas con el número de WhatsApp oficial de tu restaurante.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleOpenWhatsApp}
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1DB954] text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer shadow-lg"
              >
                <i className="ri-whatsapp-line text-xl"></i>
                Probar en WhatsApp
              </button>
              <button
                onClick={() => navigate('/admin/sala')}
                className="inline-flex items-center gap-2 border border-white/20 text-white hover:bg-white/10 px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer"
              >
                <i className="ri-layout-grid-line text-amber-400 text-xl"></i>
                Entrar al Plano de Sala
              </button>
            </div>
          </div>
        </section>

        {/* Footer minimal */}
        <div className="bg-[#04060A] py-6 text-center border-t border-white/5">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} GastroNova · Plataforma SaaS de Reservas y Gestión de Sala para Restaurantes
          </p>
        </div>
      </div>
    </div>
  );
}
