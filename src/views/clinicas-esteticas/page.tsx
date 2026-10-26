import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { blogArticles } from '@/mocks/blog';
import { generateClinicasEsteticasSchema, generateOrganizationSchema } from '@/utils/seo';

const esteticaArticles = blogArticles.filter(a =>
  a.tags.some(t => ['Clínica estética', 'IA', 'Automatización', 'WhatsApp Business'].includes(t))
).slice(0, 3);

const stats = [
  { value: '34%', label: 'Más ocupación de agenda', icon: 'ri-calendar-check-line' },
  { value: '71%', label: 'Tasa de retorno pacientes', icon: 'ri-user-heart-line' },
  { value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },
  { value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },
];

const features = [
  {
    icon: 'ri-whatsapp-line',
    color: 'bg-green-50 text-green-600',
    title: 'WhatsApp automatizado para clínicas estéticas',
    desc: 'Gestión completa de consultas, agendado de citas y recordatorios por WhatsApp. Tu clínica estética responde a pacientes 24/7 con IA personalizada.',
  },
  {
    icon: 'ri-send-plane-line',
    color: 'bg-violet-50 text-violet-600',
    title: 'Instrucciones pre y post tratamiento automáticas',
    desc: 'Envío automático de preparación antes del tratamiento y cuidados posteriores. Menos llamadas, menos errores y pacientes mejor preparados.',
  },
  {
    icon: 'ri-calendar-2-line',
    color: 'bg-pink-50 text-pink-600',
    title: 'Optimización de agenda para tratamientos variables',
    desc: 'La IA aprende la duración real de cada tratamiento y optimiza el calendario para maximizar la ocupación sin solapamientos.',
  },
  {
    icon: 'ri-vip-crown-line',
    color: 'bg-amber-50 text-amber-600',
    title: 'Experiencia VIP para pacientes de estética',
    desc: 'Comunicaciones personalizadas, seguimientos post-tratamiento y propuestas de próximas sesiones en el momento ideal para cada paciente.',
  },
  {
    icon: 'ri-list-check-3',
    color: 'bg-rose-50 text-rose-600',
    title: 'Gestión de listas de espera',
    desc: 'Cuando se cancela una cita, el sistema notifica automáticamente a los pacientes en lista de espera y rellena el hueco sin intervención manual.',
  },
  {
    icon: 'ri-shield-check-line',
    color: 'bg-teal-50 text-teal-600',
    title: 'Privacidad y discreción garantizada',
    desc: 'Cumplimiento RGPD completo para datos de salud estética. Consentimientos automáticos y cifrado de todas las comunicaciones.',
  },
];

const testimonials = [
  {
    name: 'Dra. Sofía Mendoza',
    role: 'Directora, Centro Estético Lumina — Madrid',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical&width=80&height=80&seq=test01&orientation=squarish',
    text: 'Desde que implementamos ClinicNova, nuestra tasa de retorno de pacientes subió del 45% al 71%. El sistema recuerda a los pacientes cuándo es el momento de su próxima sesión y ellos mismos piden cita.',
    rating: 5,
  },
  {
    name: 'Dra. Patricia Valls',
    role: 'Propietaria, Clínica Estética Valls — Barcelona',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center%20headshot&width=80&height=80&seq=test02&orientation=squarish',
    text: 'Lo que más me sorprendió fue la automatización de instrucciones pre-tratamiento. Antes teníamos que llamar a cada paciente. Ahora el sistema lo hace solo y los pacientes llegan perfectamente preparados.',
    rating: 5,
  },
  {
    name: 'Dr. Alejandro Mora',
    role: 'Director, Clínica Estética Mora — Valencia',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical&width=80&height=80&seq=test03&orientation=squarish',
    text: 'La gestión de listas de espera es increíble. Cuando alguien cancela, el sistema rellena el hueco automáticamente. Nuestra ocupación pasó del 72% al 94% en dos meses.',
    rating: 5,
  },
];

const faqs = [
  {
    q: '¿Cómo gestiona ClinicNova los tratamientos de duración variable en clínicas estéticas?',
    a: 'La IA aprende la duración real de cada tipo de tratamiento en tu clínica y optimiza el calendario automáticamente, evitando solapamientos y maximizando la ocupación.',
  },
  {
    q: '¿Puedo personalizar las instrucciones pre y post tratamiento?',
    a: 'Sí, completamente. Configuras las instrucciones específicas para cada tipo de tratamiento y el sistema las envía automáticamente en los momentos adecuados.',
  },
  {
    q: '¿Cómo funciona la gestión de listas de espera?',
    a: 'Cuando se cancela una cita, el sistema notifica automáticamente a los pacientes en lista de espera por orden de prioridad y gestiona la confirmación del nuevo horario.',
  },
  {
    q: '¿Es discreto el sistema para pacientes de clínicas estéticas?',
    a: 'Sí. Las comunicaciones son personalizadas y discretas. El sistema nunca menciona el tipo de tratamiento en mensajes que puedan ser vistos por terceros.',
  },
];

export default function ClinicasEsteticasPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const pageUrl = `${siteUrl}/clinicas-esteticas`;
    const title = 'Software Gestión Clínicas Estéticas con IA y WhatsApp | ClinicNova';
    const description = 'ClinicNova automatiza tu clínica estética con IA: WhatsApp automatizado, instrucciones pre/post tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.';
    const keywords = 'software gestión clínica estética, WhatsApp automatizado clínica estética, automatización tratamientos estéticos, fidelización pacientes estética, IA clínica estética';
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
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Software de gestión para clínicas estéticas con IA - ClinicNova');

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    const schemas = [generateClinicasEsteticasSchema(), generateOrganizationSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-estetica-${i}`;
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
          style={{ backgroundImage: `url('https://readdy.ai/api/search-image?query=luxury%20aesthetic%20clinic%20interior%20elegant%20white%20rose%20gold%20decor%20treatment%20room%20professional%20beauty%20medical%20center%20soft%20lighting%20minimalist%20design%20high%20end&width=1440&height=700&seq=esthero01&orientation=landscape')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/45 to-black/15" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <i className="ri-sparkling-line text-pink-400 text-sm"></i>
              <span className="text-white text-sm font-medium">Software para Clínicas Estéticas</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Automatiza tu clínica estética y <span className="text-pink-400">fideliza más pacientes</span>
            </h1>
            <p className="text-lg text-white/85 leading-relaxed mb-8">
              ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética. Aumenta la retención de pacientes un <strong className="text-white">71%</strong> y optimiza tu agenda sin esfuerzo.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate('/demo')}
                className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all whitespace-nowrap cursor-pointer"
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
      <section className="bg-[#FDF8F8] py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="w-12 h-12 flex items-center justify-center bg-pink-50 rounded-xl mx-auto mb-3">
                  <i className={`${s.icon} text-pink-500 text-xl`}></i>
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
            Automatización diseñada para clínicas estéticas
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Las clínicas estéticas tienen necesidades únicas. ClinicNova está diseñado para gestionar la complejidad de tratamientos variables, instrucciones personalizadas y la alta exigencia de tus pacientes.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-[#FDF8F8] rounded-2xl p-6 border border-gray-100">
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
      <section className="py-20 bg-[#FDF8F8]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Clínicas estéticas que confían en ClinicNova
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
            Preguntas frecuentes sobre ClinicNova para clínicas estéticas
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details key={faq.q} className="bg-[#FDF8F8] rounded-xl border border-gray-100 group">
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
      {esteticaArticles.length > 0 && (
        <section className="py-20 bg-[#FDF8F8]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Artículos sobre automatización de clínicas estéticas
              </h2>
              <Link to="/blog" className="text-pink-500 hover:text-pink-600 text-sm font-medium flex items-center gap-1">
                Ver todos <i className="ri-arrow-right-line"></i>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {esteticaArticles.map((a) => (
                <Link key={a.id} to={`/blog/${a.slug}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-pink-200 transition-all">
                  <img src={a.coverImage} alt={a.title} className="w-full h-44 object-cover object-top" />
                  <div className="p-5">
                    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${a.categoryColor}`}>{a.category}</span>
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 group-hover:text-pink-500 transition-colors">{a.title}</h3>
                    <p className="text-gray-400 text-xs">{a.readTime} min de lectura</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-pink-500 to-rose-500">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Transforma la experiencia de tu clínica estética
          </h2>
          <p className="text-pink-100 mb-8 text-lg">
            14 días de prueba gratuita. Sin permanencia. Implementación en 48 horas.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/demo')}
              className="bg-white text-pink-600 px-8 py-3.5 rounded-full font-semibold text-base hover:bg-pink-50 transition-all whitespace-nowrap cursor-pointer"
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
