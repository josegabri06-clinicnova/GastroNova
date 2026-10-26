import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generatePruebaWhatsAppSchema, generateOrganizationSchema } from '@/utils/seo';
import ClinicNovaLogo from '@/components/ClinicNovaLogo';

const WHATSAPP_NUMBER = '34618298911';
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hola! Me gustaría probar el asistente de ClinicNova para ver cómo funcionaría en mi clínica.'
);

const steps = [
  {
    icon: 'ri-whatsapp-line',
    color: '#25D366',
    title: 'Abre WhatsApp',
    desc: 'Haz clic en el botón de abajo y se abrirá una conversación directa con nuestro asistente de IA.',
  },
  {
    icon: 'ri-message-3-line',
    color: '#2B7FFF',
    title: 'Escribe como paciente',
    desc: 'Pide una cita, consulta horarios, pregunta por servicios... exactamente como lo haría un paciente real.',
  },
  {
    icon: 'ri-robot-line',
    color: '#7C3AED',
    title: 'Ve la IA en acción',
    desc: 'El asistente responde al instante, gestiona la cita y actualiza el panel de administración automáticamente.',
  },
];

const examples = [
  { text: '"Quiero pedir cita para el martes"', icon: 'ri-calendar-check-line' },
  { text: '"¿Cuál es el horario de la clínica?"', icon: 'ri-time-line' },
  { text: '"Necesito cancelar mi cita de mañana"', icon: 'ri-calendar-close-line' },
  { text: '"¿Cuánto cuesta una limpieza dental?"', icon: 'ri-money-euro-circle-line' },
  { text: '"¿Tenéis disponibilidad esta semana?"', icon: 'ri-search-line' },
  { text: '"Quiero cambiar mi cita al jueves"', icon: 'ri-refresh-line' },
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
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const pageUrl = `${siteUrl}/prueba-whatsapp`;
    const title = 'Prueba el Asistente IA de ClinicNova por WhatsApp | Demo Gratis';
    const description = 'Prueba ahora mismo el asistente de inteligencia artificial de ClinicNova directamente por WhatsApp. Comprueba cómo gestiona citas, responde pacientes y funciona 24/7 en tu clínica.';
    const keywords = 'prueba asistente IA clínica WhatsApp, demo ClinicNova WhatsApp, asistente virtual clínica gratis, automatización WhatsApp clínica demo';
    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';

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
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Prueba el asistente IA de ClinicNova por WhatsApp');

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    const schemas = [generatePruebaWhatsAppSchema(), generateOrganizationSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-prueba-wa-${i}`;
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scriptEls.push(script);
    });

    return () => {
      scriptEls.forEach(s => s.parentNode?.removeChild(s));
    };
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
    <div className="min-h-screen bg-[#F8FAFF]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer text-sm font-medium"
          >
            <i className="ri-arrow-left-line text-base"></i>
            Volver
          </button>
          <div className="cursor-pointer" onClick={() => navigate('/')}>
            <ClinicNovaLogo size="sm" />
          </div>
          <button
            onClick={() => navigate('/admin/login')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#2B7FFF] transition-colors cursor-pointer font-medium"
          >
            <i className="ri-user-line"></i>
            <span className="hidden sm:inline">Acceso admin</span>
          </button>
        </div>
      </div>

      <div className="pt-20">
        {/* Hero */}
        <section
          className={`relative overflow-hidden transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0A1628] via-[#0D1F3C] to-[#0A1628]"></div>
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, #2B7FFF 0%, transparent 50%), radial-gradient(circle at 80% 20%, #25D366 0%, transparent 40%)',
            }}
          ></div>

          <div className="relative max-w-4xl mx-auto px-6 py-20 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#25D366]/20 border border-[#25D366]/30 text-[#25D366] px-4 py-1.5 rounded-full text-sm font-semibold mb-8">
              <span className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse"></span>
              Demo en vivo — Asistente activo ahora mismo
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Habla con el asistente de IA<br />
              <span className="text-[#7EC8FF]">como si fueras un paciente</span>
            </h1>

            <p className="text-lg text-[#9CA3AF] max-w-2xl mx-auto mb-10 leading-relaxed">
              Este es el mismo bot que instalaríamos en tu clínica. Pruébalo ahora por WhatsApp y comprueba cómo gestiona citas, responde preguntas y trabaja 24/7 sin que tengas que hacer nada.
            </p>

            {/* Main CTA */}
            <button
              onClick={handleOpenWhatsApp}
              className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#1DB954] text-white px-10 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-[#25D366]/30 hover:shadow-2xl cursor-pointer whitespace-nowrap transform hover:scale-105"
            >
              <i className="ri-whatsapp-line text-2xl"></i>
              Probar el asistente ahora
            </button>

            {/* Number copy */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <span className="text-[#6B7280] text-sm">O escribe directamente al</span>
              <button
                onClick={handleCopyNumber}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <i className="ri-phone-line text-sm"></i>
                +34 618 298 911
                <i className={`text-sm ${copied ? 'ri-check-line text-[#25D366]' : 'ri-file-copy-line text-[#9CA3AF]'}`}></i>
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
              <div className="inline-flex items-center gap-2 bg-[#2B7FFF]/10 text-[#2B7FFF] px-3 py-1 rounded-full text-xs font-semibold mb-5">
                <i className="ri-dashboard-line"></i>
                Panel de administración
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-5 leading-tight">
                Mientras el bot habla,<br />
                <span className="text-[#2B7FFF]">tú lo ves todo en tiempo real</span>
              </h2>
              <p className="text-gray-500 text-base leading-relaxed mb-6">
                Cada conversación, cita gestionada y mensaje enviado aparece automáticamente en el panel de ClinicNova. Sin trabajo manual, sin perder información.
              </p>
              <ul className="space-y-3">
                {[
                  'Citas creadas y confirmadas automáticamente',
                  'Historial de conversaciones con cada paciente',
                  'Notificaciones y recordatorios sin intervención',
                  'Estadísticas de uso y rendimiento del bot',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-700">
                    <div className="w-5 h-5 flex items-center justify-center bg-[#25D366]/15 rounded-full shrink-0">
                      <i className="ri-check-line text-[#25D366] text-xs"></i>
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Video demo */}
            <div className="rounded-2xl overflow-hidden border border-gray-200 bg-black">
              <video
                src="https://storage.readdy-site.link/project_files/3f103c7d-9272-42c6-afaa-d15619ad2761/72ffc8b3-5b7f-4cbe-9bb1-8d71a43b9313_0412.mp4?v=e8581f586e8b2bf4cc4b8ba0defc4528"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-gradient-to-br from-[#0A1628] to-[#0D1F3C] py-16">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              ¿Te ha convencido? Llévalo a tu clínica
            </h2>
            <p className="text-[#9CA3AF] text-base mb-8">
              Esto es solo una muestra. Imagina esto personalizado con el nombre de tu clínica, tus servicios y tu horario real.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleOpenWhatsApp}
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1DB954] text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer whitespace-nowrap shadow-lg"
              >
                <i className="ri-whatsapp-line text-xl"></i>
                Probar ahora
              </button>
              <button
                onClick={() => navigate('/#contact')}
                className="inline-flex items-center gap-2 border border-white/20 text-white hover:bg-white/10 px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer whitespace-nowrap"
              >
                <i className="ri-calendar-line text-xl"></i>
                Solicitar demo personalizada
              </button>
            </div>
          </div>
        </section>

        {/* Footer minimal */}
        <div className="bg-[#0A0F1A] py-6 text-center">
          <p className="text-[#6B7280] text-sm">
            © 2025 ClinicNova · Este número es exclusivo para demostraciones
          </p>
        </div>
      </div>
    </div>
  );
}
