import { useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { blogArticles } from '@/mocks/blog';

export interface EsteticaCityConfig {
  city: string;
  region: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  latitude: number;
  longitude: number;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroParagraph: string;
  stats: { value: string; label: string; icon: string }[];
  problemTitle: string;
  problemParagraph: string;
  problemItems: string[];
  features: { icon: string; color: string; title: string; desc: string }[];
  testimonials: { name: string; role: string; avatar: string; text: string; rating: number }[];
  faqs: { q: string; a: string }[];
  ctaTitle: string;
  ctaParagraph: string;
  generateLandingSchema: () => Record<string, unknown>;
  generateLocalBusinessSchema: () => Record<string, unknown>;
  heroImageQuery: string;
  problemImageQuery: string;
  articleTags: string[];
}

interface LocalEsteticaLandingPageProps {
  config: EsteticaCityConfig;
}

export default function LocalEsteticaLandingPage({ config }: LocalEsteticaLandingPageProps) {
  const navigate = useNavigate();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  const pageUrl = `${siteUrl}/${config.slug}`;

  const setMeta = useCallback((selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      const [attrName, attrVal] = attr.split('=');
      el.setAttribute(attrName, attrVal ?? attr);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  }, []);

  useEffect(() => {
    document.title = config.metaTitle;

    const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) canonical.href = pageUrl;

    setMeta('meta[name="description"]', 'name=description', config.metaDescription);
    setMeta('meta[name="keywords"]', 'name=keywords', config.metaKeywords);
    setMeta('meta[name="robots"]', 'name=robots', 'index, follow');

    setMeta('meta[property="og:title"]', 'property=og:title', config.metaTitle);
    setMeta('meta[property="og:description"]', 'property=og:description', config.metaDescription);
    setMeta('meta[property="og:url"]', 'property=og:url', pageUrl);
    setMeta('meta[property="og:type"]', 'property=og:type', 'website');

    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';
    setMeta('meta[property="og:image"]', 'property=og:image', ogImage);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', `Software de gestión para clínicas estéticas en ${config.city} - ClinicNova`);

    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', config.metaTitle);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', config.metaDescription);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    let geoRegion = document.querySelector('meta[name="geo.region"]') as HTMLMetaElement | null;
    if (!geoRegion) {
      geoRegion = document.createElement('meta');
      geoRegion.setAttribute('name', 'geo.region');
      document.head.appendChild(geoRegion);
    }
    geoRegion.setAttribute('content', `ES-${config.region}`);

    let geoPlacename = document.querySelector('meta[name="geo.placename"]') as HTMLMetaElement | null;
    if (!geoPlacename) {
      geoPlacename = document.createElement('meta');
      geoPlacename.setAttribute('name', 'geo.placename');
      document.head.appendChild(geoPlacename);
    }
    geoPlacename.setAttribute('content', config.city);

    let geoPosition = document.querySelector('meta[name="geo.position"]') as HTMLMetaElement | null;
    if (!geoPosition) {
      geoPosition = document.createElement('meta');
      geoPosition.setAttribute('name', 'geo.position');
      document.head.appendChild(geoPosition);
    }
    geoPosition.setAttribute('content', `${config.latitude};${config.longitude}`);

    let geoICBM = document.querySelector('meta[name="ICBM"]') as HTMLMetaElement | null;
    if (!geoICBM) {
      geoICBM = document.createElement('meta');
      geoICBM.setAttribute('name', 'ICBM');
      document.head.appendChild(geoICBM);
    }
    geoICBM.setAttribute('content', `${config.latitude}, ${config.longitude}`);

    const schemas = [config.generateLandingSchema(), config.generateLocalBusinessSchema()];
    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-estetica-${config.city}-${i}`;
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scriptEls.push(script);
    });

    return () => {
      scriptEls.forEach(s => s.parentNode?.removeChild(s));
    };
  }, [config, pageUrl, setMeta]);

  const cityArticles = blogArticles.filter(a =>
    a.tags.some(t => config.articleTags.includes(t))
  ).slice(0, 3);

  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={false} />

      {/* Hero */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28config.heroImageQuery%29%7D&width=1440&height=700&seq=${config.slug}-hero&orientation=landscape')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/20" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <i className="ri-sparkling-line text-pink-400 text-sm"></i>
              <span className="text-white text-sm font-medium">{config.heroBadge}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {config.heroTitle} <span className="text-pink-400">{config.heroHighlight}</span>
            </h1>
            <p className="text-lg text-white/85 leading-relaxed mb-8">
              {config.heroParagraph}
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
            {config.stats.map((s) => (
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

      {/* Problem */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {config.problemTitle}
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              {config.problemParagraph}
            </p>
            <ul className="space-y-3">
              {config.problemItems.map((item) => (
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
              src={`https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28config.problemImageQuery%29%7D&width=600&height=450&seq=${config.slug}-problem&orientation=landscape`}
              alt={`Problemas de gestión en clínica estética de ${config.city} sin automatización`}
              className="w-full h-[350px] object-cover object-top rounded-2xl"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-[#FDF8F8]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Todo lo que necesita tu clínica estética de {config.city} para automatizarse
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              ClinicNova integra todas las herramientas de automatización que una clínica estética de {config.city} necesita en una sola plataforma, sin complicaciones técnicas.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.features.map((f) => (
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
          <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Clínicas estéticas de {config.city} que ya automatizaron con ClinicNova
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {config.testimonials.map((t) => (
            <div key={t.name} className="bg-[#FDF8F8] rounded-2xl p-6 border border-gray-100">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <i key={i} className="ri-star-fill text-amber-400 text-sm"></i>
                ))}
              </div>
              <p className="text-gray-700 text-sm leading-relaxed mb-5 italic">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover object-top" loading="lazy" decoding="async" />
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
      <section className="py-20 bg-[#FDF8F8]">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Preguntas frecuentes sobre ClinicNova para clínicas estéticas de {config.city}
          </h2>
          <div className="space-y-4">
            {config.faqs.map((faq) => (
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
      {cityArticles.length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Artículos sobre automatización de clínicas estéticas
            </h2>
            <Link to="/blog" className="text-pink-500 hover:text-pink-600 text-sm font-medium flex items-center gap-1">
              Ver todos <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cityArticles.map((a) => (
              <Link key={a.id} to={`/blog/${a.slug}`} className="group bg-[#FDF8F8] rounded-2xl overflow-hidden border border-gray-100 hover:border-pink-200 transition-all">
                <img src={a.coverImage} alt={a.title} className="w-full h-44 object-cover object-top" loading="lazy" decoding="async" />
                <div className="p-5">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${a.categoryColor}`}>{a.category}</span>
                  <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 group-hover:text-pink-600 transition-colors">{a.title}</h3>
                  <p className="text-gray-400 text-xs">{a.readTime} min de lectura</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section id="contact" className="py-20 bg-gradient-to-r from-pink-500 to-rose-500">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {config.ctaTitle}
          </h2>
          <p className="text-pink-100 mb-8 text-lg">
            {config.ctaParagraph}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/demo')}
              className="bg-white text-pink-600 px-8 py-3.5 rounded-full font-semibold text-base hover:bg-pink-50 transition-all whitespace-nowrap cursor-pointer"
            >
              Solicitar demo gratuita
            </button>
            <button
              onClick={scrollToContact}
              className="border border-white/40 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-white/10 transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"
            >
              <i className="ri-whatsapp-line"></i>
              Contactar por WhatsApp
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}