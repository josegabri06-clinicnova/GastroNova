import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { blogArticles } from '@/mocks/blog';
import { generateClinicasMedicasSchema, generateOrganizationSchema } from '@/utils/seo';

const medicasArticles = blogArticles.filter(a =>
  a.tags.some(t => ['Recordatorios', 'Clínica médica', 'Estrategia', 'Automatización'].includes(t))
).slice(0, 3);

const stats = [
  { value: '95%', label: 'Tasa de confirmación de citas', icon: 'ri-checkbox-circle-line' },
  { value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },
  { value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },
  { value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' },
];

const features = [
  {
    icon: 'ri-whatsapp-line',
    color: 'bg-green-50 text-green-600',
    title: 'WhatsApp automatizado para consultas médicas',
    desc: 'Gestión completa de consultas, agendado y recordatorios por WhatsApp. Tu consulta médica privada atiende pacientes 24/7 sin intervención del equipo.',
  },
  {
    icon: 'ri-notification-3-line',
    color: 'bg-sky-50 text-sky-600',
    title: 'Recordatorios automáticos en 4 momentos clave',
    desc: 'Confirmación al agendar, recordatorio 72h antes, 24h antes y 2h antes. La estrategia exacta que lleva la tasa de confirmación al 95%.',
  },
  {
    icon: 'ri-file-list-3-line',
    color: 'bg-indigo-50 text-indigo-600',
    title: 'Instrucciones médicas pre-consulta automáticas',
    desc: 'Envío automático de preparación para analíticas, ayuno, medicación a suspender y cualquier instrucción específica de cada tipo de consulta.',
  },
  {
    icon: 'ri-user-follow-line',
    color: 'bg-teal-50 text-teal-600',
    title: 'Seguimiento post-consulta automatizado',
    desc: 'Recordatorios de revisiones periódicas, seguimiento de tratamientos y comunicaciones de salud preventiva que fidelizan al paciente.',
  },
  {
    icon: 'ri-calendar-2-line',
    color: 'bg-emerald-50 text-emerald-600',
    title: 'Gestión inteligente de agenda médica',
    desc: 'Sincronización en tiempo real con Google Calendar. Pacientes que confirman, cancelan o reprograman solos. Agenda siempre optimizada.',
  },
  {
    icon: 'ri-lock-password-line',
    color: 'bg-rose-50 text-rose-600',
    title: 'Seguridad y cumplimiento normativo médico',
    desc: 'Cumplimiento RGPD para datos de salud, cifrado de comunicaciones y registro de actividades de tratamiento. Seguridad de nivel hospitalario.',
  },
];

const testimonials = [
  {
    name: 'Dr. Antonio Vega',
    role: 'Director, Centro Médico Vega — Alicante',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20background%20headshot&width=80&height=80&seq=tmed01&orientation=squarish',
    text: 'Antes teníamos un 18% de ausencias. Con la estrategia de recordatorios de ClinicNova bajamos al 4% en 6 semanas. El ROI fue inmediato y el equipo ya no pierde tiempo en llamadas.',
    rating: 5,
  },
  {
    name: 'Dra. Isabel Torres',
    role: 'Directora, Clínica Médica Torres — Barcelona',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20background%20headshot&width=80&height=80&seq=tmed02&orientation=squarish',
    text: 'El primer mes ya recuperamos la inversión de todo el año. No es que sea rentable, es que no automatizar es lo que sale caro. Nuestros pacientes están mucho más satisfechos.',
    rating: 5,
  },
  {
    name: 'Dr. Roberto Jiménez',
    role: 'Propietario, Consulta Médica Jiménez — Zaragoza',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20confident%20smile%20medical%20office%20background%20headshot&width=80&height=80&seq=tmed03&orientation=squarish',
    text: 'Lo que más valoro es la automatización de instrucciones pre-consulta. Los pacientes llegan perfectamente preparados para analíticas y exploraciones. Ahorramos tiempo en cada consulta.',
    rating: 5,
  },
];

const faqs = [
  {
    q: '¿ClinicNova cumple con la normativa de protección de datos médicos?',
    a: 'Sí. ClinicNova cumple con el RGPD para datos de salud (categoría especial). Gestiona consentimientos automáticamente, cifra todas las comunicaciones y mantiene el registro de actividades de tratamiento.',
  },
  {
    q: '¿Puedo configurar instrucciones específicas para cada tipo de consulta médica?',
    a: 'Sí, completamente personalizable. Configuras las instrucciones para cada tipo de consulta (analítica, revisión, primera visita, etc.) y el sistema las envía automáticamente.',
  },
  {
    q: '¿Funciona para consultas médicas con un solo médico?',
    a: 'Sí. ClinicNova es igual de efectivo para una consulta médica individual que para un centro médico con varios especialistas. Se adapta al tamaño de tu práctica.',
  },
  {
    q: '¿Qué pasa si un paciente tiene una urgencia médica?',
    a: 'El sistema detecta mensajes de urgencia y los deriva inmediatamente al médico o al equipo de guardia, con toda la información del paciente disponible.',
  },
];

export default function ClinicasMedicasPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const pageUrl = `${siteUrl}/clinicas-medicas`;
    const title = 'Software Gestión Clínicas Médicas Privadas con IA | ClinicNova';
    const description = 'ClinicNova automatiza tu clínica médica privada con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.';
    const keywords = 'software gestión clínica médica, WhatsApp automatizado consulta médica, recordatorios citas médicas, reducir ausencias clínica privada, IA atención pacientes';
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

    const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) canonical.href = pageUrl;

    setMeta('meta[name="description"]', 'name=description', description);
    setMeta('meta[name="keywords"]', 'name=keywords', keywords);
    setMeta('meta[name="robots"]', 'name=robots', 'index, follow');

    setMeta('meta[property="og:title"]', 'property=og:title', title);
    setMeta('meta[property="og:description"]', 'property=og:description', description);
    setMeta('meta[property="og:url"]', 'property=og:url', pageUrl);
    setMeta('meta[property="og:type"]', 'property=og:type', 'website');
    setMeta('meta[property="og:image"]', 'property=og:image', ogImage);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Software de gestión para clínicas médicas privadas con IA - ClinicNova');

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    const schemas = [generateClinicasMedicasSchema(), generateOrganizationSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-medica-${i}`;
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scriptEls.push(script);
    });
    return () => { scriptEls.forEach(s => s.parentNode?.removeChild(s)); };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={false} />

      {/* Hero */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://readdy.ai/api/search-image?query=modern%20private%20medical%20clinic%20interior%20bright%20clean%20professional%20consultation%20room%20doctor%20desk%20computer%20equipment%20white%20walls%20natural%20light%20minimalist%20design&width=1440&height=700&seq=medhero01&orientation=landscape')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/20" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <i className="ri-heart-pulse-line text-sky-400 text-sm"></i>
              <span className="text-white text-sm font-medium">Software para Clínicas Médicas Privadas</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Automatiza tu clínica médica privada y alcanza el <span className="text-sky-400">95% de confirmaciones</span>
            </h1>
            <p className="text-lg text-white/85 leading-relaxed mb-8">
              ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta privada. Reduce ausencias un <strong className="text-white">70%</strong> y atiende pacientes 24/7 sin aumentar personal.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate('/demo')}
                className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all whitespace-nowrap cursor-pointer"
              >
                Ver demo gratuita
              </button>
              <button
                onClick={() => navigate('/prueba-whatsapp')}
                className="bg-white/10 backdrop-blur-sm border border-white/30 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-white/20 transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
              >
                <i className="ri-whatsapp-line text-green-400"></i>
                Probar WhatsApp gratis
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#F5F9FF] py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="w-12 h-12 flex items-center justify-center bg-sky-50 rounded-xl mx-auto mb-3">
                  <i className={`${s.icon} text-sky-500 text-xl`}></i>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Automatización completa para clínicas médicas privadas
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Desde la primera consulta hasta el seguimiento post-tratamiento, ClinicNova automatiza cada punto de contacto con el paciente de tu clínica médica privada.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-[#F5F9FF] rounded-2xl p-6 border border-gray-100">
              <div className={`w-11 h-11 flex items-center justify-center rounded-xl ${f.color} mb-4`}>
                <i className={`${f.icon} text-xl`}></i>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-base">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-[#F5F9FF]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Clínicas médicas privadas que confían en ClinicNova
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-gray-100">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <i key={i} className="ri-star-fill text-amber-400 text-sm"></i>
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-5 italic">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover object-top" />
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                    <div className="text-gray-400 text-xs">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Preguntas frecuentes sobre ClinicNova para clínicas médicas
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details key={faq.q} className="bg-[#F5F9FF] rounded-xl border border-gray-100 group">
                <summary className="flex items-center justify-between p-5 cursor-pointer font-medium text-gray-900 text-sm list-none">
                  {faq.q}
                  <i className="ri-add-line text-gray-400 group-open:hidden text-lg flex-shrink-0 ml-3"></i>
                  <i className="ri-subtract-line text-gray-400 hidden group-open:block text-lg flex-shrink-0 ml-3"></i>
                </summary>
                <div className="px-5 pb-5 text-gray-500 text-sm leading-relaxed">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Blog */}
      {medicasArticles.length > 0 && (
        <section className="py-20 bg-[#F5F9FF]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Artículos sobre automatización de clínicas médicas
              </h2>
              <Link to="/blog" className="text-sky-500 hover:text-sky-600 text-sm font-medium flex items-center gap-1">
                Ver todos <i className="ri-arrow-right-line"></i>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {medicasArticles.map((a) => (
                <Link key={a.id} to={`/blog/${a.slug}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-sky-200 transition-all">
                  <img src={a.coverImage} alt={a.title} className="w-full h-44 object-cover object-top" />
                  <div className="p-5">
                    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${a.categoryColor}`}>{a.category}</span>
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 group-hover:text-sky-500 transition-colors">{a.title}</h3>
                    <p className="text-gray-400 text-xs">{a.readTime} min de lectura</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-sky-600">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Empieza a automatizar tu clínica médica hoy
          </h2>
          <p className="text-sky-100 mb-8 text-lg">
            14 días de prueba gratuita. Sin permanencia. Implementación en 48 horas.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/demo')}
              className="bg-white text-sky-600 px-8 py-3.5 rounded-full font-semibold text-base hover:bg-sky-50 transition-all whitespace-nowrap cursor-pointer"
            >
              Solicitar demo gratuita
            </button>
            <button
              onClick={() => navigate('/prueba-whatsapp')}
              className="border border-white/40 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-white/10 transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"
            >
              <i className="ri-whatsapp-line"></i>
              Probar WhatsApp ahora
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
