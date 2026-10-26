import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { blogArticles } from '@/mocks/blog';
import { generateClinicasDentalesSchema, generateOrganizationSchema } from '@/utils/seo';

const dentalArticles = blogArticles.filter(a =>
  a.tags.some(t => ['Clínica dental', 'Software dental', 'WhatsApp', 'Automatización'].includes(t))
).slice(0, 3);

const stats = [
  { value: '70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },
  { value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },
  { value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },
  { value: '+28%', label: 'Aumento de facturación', icon: 'ri-line-chart-line' },
];

const features = [
  {
    icon: 'ri-whatsapp-line',
    color: 'bg-green-50 text-green-600',
    title: 'WhatsApp automatizado para clínicas dentales',
    desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica dental atiende pacientes 24/7 sin intervención del equipo.',
  },
  {
    icon: 'ri-calendar-2-line',
    color: 'bg-emerald-50 text-emerald-600',
    title: 'Gestión inteligente de agenda dental',
    desc: 'Sincronización en tiempo real con Google Calendar. Los pacientes confirman, cancelan o reprograman solos. El calendario siempre optimizado.',
  },
  {
    icon: 'ri-notification-3-line',
    color: 'bg-teal-50 text-teal-600',
    title: 'Recordatorios automáticos de citas',
    desc: 'Sistema de recordatorios en 3 momentos clave: 72h, 24h y 2h antes de la cita. Reduce ausencias hasta un 70% desde el primer mes.',
  },
  {
    icon: 'ri-user-heart-line',
    color: 'bg-cyan-50 text-cyan-600',
    title: 'Fidelización de pacientes dentales',
    desc: 'Seguimientos automáticos post-tratamiento, recordatorios de revisiones periódicas y comunicaciones personalizadas que aumentan la retención.',
  },
  {
    icon: 'ri-bar-chart-2-line',
    color: 'bg-sky-50 text-sky-600',
    title: 'Panel de control en tiempo real',
    desc: 'Visualiza el rendimiento de tu clínica dental: tasa de ocupación, ausencias, confirmaciones y métricas clave desde un único panel.',
  },
  {
    icon: 'ri-shield-check-line',
    color: 'bg-indigo-50 text-indigo-600',
    title: 'Cumplimiento RGPD garantizado',
    desc: 'Toda la gestión de datos de pacientes cumple con el RGPD. Consentimientos automáticos, cifrado de datos y registro de actividades incluido.',
  },
];

const testimonials = [
  {
    name: 'Dra. Carmen Ruiz',
    role: 'Directora, Clínica Dental Ruiz — Valencia',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot&width=80&height=80&seq=tdent01&orientation=squarish',
    text: 'En tres semanas bajamos de un 22% de ausencias a un 6%. Los pacientes confirman solos y el equipo ya no pierde tiempo en llamadas. ClinicNova ha transformado nuestra clínica dental.',
    rating: 5,
  },
  {
    name: 'Dr. Marcos Fernández',
    role: 'Propietario, Sonrisa Perfecta — Sevilla',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot&width=80&height=80&seq=tdent02&orientation=squarish',
    text: 'No tuvimos que cambiar nuestro software de gestión. ClinicNova se conectó en un día y desde entonces funciona en paralelo. El ROI fue positivo desde el primer mes.',
    rating: 5,
  },
  {
    name: 'Dra. Laura Sánchez',
    role: 'Directora, Clínica Dental Sánchez — Bilbao',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot&width=80&height=80&seq=tdent03&orientation=squarish',
    text: 'Lo que más valoro es que los pacientes reciben instrucciones pre y post tratamiento automáticamente. Menos llamadas, menos errores y pacientes mucho más satisfechos.',
    rating: 5,
  },
];

const faqs = [
  {
    q: '¿ClinicNova es compatible con mi software de gestión dental actual?',
    a: 'Sí. ClinicNova se integra con Google Calendar y cualquier software con exportación iCal. No necesitas cambiar tu sistema actual, funciona en paralelo.',
  },
  {
    q: '¿Cuánto tiempo tarda la implementación en una clínica dental?',
    a: 'En menos de 48 horas tu clínica dental puede estar completamente operativa. Nuestro equipo gestiona toda la configuración y forma a tu equipo.',
  },
  {
    q: '¿Qué pasa si un paciente quiere hablar con una persona real?',
    a: 'La IA detecta cuándo una consulta requiere atención humana y deriva automáticamente al equipo de la clínica, con todo el contexto de la conversación.',
  },
  {
    q: '¿Cumple con el RGPD para datos de pacientes dentales?',
    a: 'Sí. ClinicNova gestiona consentimientos automáticamente, cifra todos los datos y cumple con la normativa RGPD para datos de salud.',
  },
];

export default function ClinicasDentalesPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const pageUrl = `${siteUrl}/clinicas-dentales`;
    const title = 'Software Gestión Clínicas Dentales con IA y WhatsApp | ClinicNova';
    const description = 'ClinicNova automatiza tu clínica dental con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.';
    const keywords = 'software gestión clínica dental, WhatsApp automatizado clínica dental, recordatorios citas dentales, reducir ausencias clínica dental, IA clínica dental';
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
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Software de gestión para clínicas dentales con IA - ClinicNova');

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    const schemas = [generateClinicasDentalesSchema(), generateOrganizationSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-dental-${i}`;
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
          style={{ backgroundImage: `url('https://readdy.ai/api/search-image?query=modern%20dental%20clinic%20interior%20bright%20white%20clean%20professional%20dental%20chair%20equipment%20panoramic%20window%20natural%20light%20minimalist%20design%20luxury%20private%20clinic&width=1440&height=700&seq=dentalhero01&orientation=landscape')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/20" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <i className="ri-tooth-line text-emerald-400 text-sm"></i>
              <span className="text-white text-sm font-medium">Software para Clínicas Dentales con IA</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold text-white leading-tight mb-6 tracking-tight">
              Menos sillones vacíos. <br />
              <span className="text-emerald-400">Tu clínica dental en piloto automático.</span>
            </h1>
            <p className="text-lg text-white/85 leading-relaxed mb-8">
              ClinicNova gestiona citas de ortodoncia, implantes y revisiones por WhatsApp oficial 24/7. Reduce hasta un <strong className="text-white">70% de ausencias</strong> y rescata cancelaciones al instante sin cambiar de software médico (compatible con Gesden, Clinic Cloud y Google Calendar).
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5">
              <button
                onClick={() => navigate('/prueba-whatsapp')}
                className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-950/40"
              >
                <i className="ri-whatsapp-line text-xl"></i>
                <span>Probar Asistente en WhatsApp en 30s →</span>
              </button>
              <button
                onClick={() => navigate('/demo')}
                className="bg-white/10 backdrop-blur-sm border border-white/30 text-white px-8 py-3.5 rounded-full font-medium text-base hover:bg-white/20 transition-all whitespace-nowrap cursor-pointer"
              >
                Solicitar demo guiada
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#F8FAF9] py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="w-12 h-12 flex items-center justify-center bg-emerald-50 rounded-xl mx-auto mb-3">
                  <i className={`${s.icon} text-emerald-600 text-xl`}></i>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              ¿Tu clínica dental pierde dinero por ausencias y gestión manual?
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Una clínica dental media con 40 citas diarias y un 18% de ausencias pierde más de <strong>200.000 euros anuales</strong> en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación, gestión de WhatsApp y reprogramaciones manuales.
            </p>
            <ul className="space-y-3">
              {[
                'Entre el 15% y el 25% de las citas no se presentan',
                '2-4 horas diarias de gestión manual de comunicaciones',
                'Pacientes que no vuelven por falta de seguimiento',
                'WhatsApp sin respuesta fuera del horario de la clínica',
                'Agenda con huecos que podrían llenarse automáticamente',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-close-circle-line text-red-400 text-lg"></i>
                  </div>
                  <span className="text-gray-600 text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <img
              src="https://readdy.ai/api/search-image?query=stressed%20dental%20clinic%20receptionist%20overwhelmed%20with%20phone%20calls%20paperwork%20busy%20front%20desk%20multiple%20screens%20messy%20desk%20healthcare%20administration%20problem&width=600&height=450&seq=dentalproblem01&orientation=landscape"
              alt="Problemas de gestión en clínica dental sin automatización"
              className="w-full h-[350px] object-cover object-top rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-[#F8FAF9]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Todo lo que necesita tu clínica dental para automatizarse
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              ClinicNova integra todas las herramientas de automatización que una clínica dental necesita en una sola plataforma, sin complicaciones técnicas.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 border border-gray-100">
                <div className={`w-11 h-11 flex items-center justify-center rounded-xl ${f.color} mb-4`}>
                  <i className={`${f.icon} text-xl`}></i>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-base">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Clínicas dentales que ya han automatizado con ClinicNova
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-[#F8FAF9] rounded-2xl p-6 border border-gray-100">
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
      </section>

      {/* FAQ */}
      <section className="py-20 bg-[#F8FAF9]">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">
            Preguntas frecuentes sobre ClinicNova para clínicas dentales
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details key={faq.q} className="bg-white rounded-xl border border-gray-100 group">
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

      {/* Blog articles */}
      {dentalArticles.length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-bold text-gray-900">
              Artículos sobre automatización de clínicas dentales
            </h2>
            <Link to="/blog" className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1">
              Ver todos <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dentalArticles.map((a) => (
              <Link key={a.id} to={`/blog/${a.slug}`} className="group bg-[#F8FAF9] rounded-2xl overflow-hidden border border-gray-100 hover:border-emerald-200 transition-all">
                <img src={a.coverImage} alt={a.title} className="w-full h-44 object-cover object-top" />
                <div className="p-5">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${a.categoryColor}`}>{a.category}</span>
                  <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 group-hover:text-emerald-600 transition-colors">{a.title}</h3>
                  <p className="text-gray-400 text-xs">{a.readTime} min de lectura</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-emerald-600">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Empieza a automatizar tu clínica dental hoy
          </h2>
          <p className="text-emerald-100 mb-8 text-lg">
            14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/demo')}
              className="bg-white text-emerald-600 px-8 py-3.5 rounded-full font-semibold text-base hover:bg-emerald-50 transition-all whitespace-nowrap cursor-pointer"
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
