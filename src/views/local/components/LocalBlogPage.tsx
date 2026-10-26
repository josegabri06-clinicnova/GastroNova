import { useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { blogArticles } from '@/mocks/blog';
import {
  generateBlogCityWebPageSchema,
  generateBlogCityBreadcrumbSchema,
  generateBlogCityLocalBusinessSchema,
  generateBlogCityWebSiteSchema,
} from '@/utils/seo-blog-city';

export interface BlogCityConfig {
  city: string;
  region: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  latitude: number;
  longitude: number;
  heroTitle: string;
  heroSubtitle: string;
  heroImageQuery: string;
}

interface LocalBlogPageProps {
  config: BlogCityConfig;
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function LocalBlogPage({ config }: LocalBlogPageProps) {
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
    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', config.metaTitle);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', config.metaDescription);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    let geoRegion = document.querySelector('meta[name="geo.region"]') as HTMLMetaElement | null;
    if (!geoRegion) { geoRegion = document.createElement('meta'); geoRegion.setAttribute('name', 'geo.region'); document.head.appendChild(geoRegion); }
    geoRegion.setAttribute('content', `ES-${config.region}`);

    let geoPlacename = document.querySelector('meta[name="geo.placename"]') as HTMLMetaElement | null;
    if (!geoPlacename) { geoPlacename = document.createElement('meta'); geoPlacename.setAttribute('name', 'geo.placename'); document.head.appendChild(geoPlacename); }
    geoPlacename.setAttribute('content', config.city);

    let geoPosition = document.querySelector('meta[name="geo.position"]') as HTMLMetaElement | null;
    if (!geoPosition) { geoPosition = document.createElement('meta'); geoPosition.setAttribute('name', 'geo.position'); document.head.appendChild(geoPosition); }
    geoPosition.setAttribute('content', `${config.latitude};${config.longitude}`);

    let geoICBM = document.querySelector('meta[name="ICBM"]') as HTMLMetaElement | null;
    if (!geoICBM) { geoICBM = document.createElement('meta'); geoICBM.setAttribute('name', 'ICBM'); document.head.appendChild(geoICBM); }
    geoICBM.setAttribute('content', `${config.latitude}, ${config.longitude}`);

    const schemas = [
      generateBlogCityWebPageSchema(config.city, config.slug, config.metaDescription),
      generateBlogCityBreadcrumbSchema(config.city, config.slug),
      generateBlogCityLocalBusinessSchema(config.city, config.region, config.slug, config.latitude, config.longitude),
      generateBlogCityWebSiteSchema(),
    ];

    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = `schema-blog-city-${i}`;
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      scriptEls.push(script);
    });
    return () => { scriptEls.forEach(s => s.parentNode?.removeChild(s)); };
  }, [config, pageUrl, setMeta]);

  const featured = blogArticles.filter(a => a.featured).slice(0, 2);
  const rest = blogArticles.filter(a => !a.featured);

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={false} />

      {/* Hero */}
      <section className="relative min-h-[450px] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28config.heroImageQuery%29%7D&width=1440&height=500&seq=${config.slug}-hero&orientation=landscape')` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/20" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <i className="ri-article-line text-sky-400 text-sm"></i>
              <span className="text-white text-sm font-medium">Blog ClinicNova — {config.city}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>{config.heroTitle}</h1>
            <p className="text-lg text-white/85 leading-relaxed mb-8">{config.heroSubtitle}</p>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>Artículos sobre automatización de clínicas en {config.city}</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Guías, estrategias y casos de éxito para directores de clínicas privadas en {config.city} que quieren crecer con automatización.</p>
        </div>

        {featured.length > 0 && (
          <div className="mb-16">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">Destacados</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featured.map(article => (
                <article key={article.id} onClick={() => navigate(`/blog/${article.slug}`)} className="group cursor-pointer bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-sky-200 hover:shadow-lg transition-all duration-300">
                  <div className="relative overflow-hidden h-56">
                    <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full ${article.categoryColor}`}>{article.category}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 leading-snug group-hover:text-sky-500 transition-colors line-clamp-2">{article.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed mb-5 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={article.authorAvatar} alt={article.author} className="w-8 h-8 rounded-full object-cover object-top" loading="lazy" decoding="async" />
                        <div><p className="text-xs font-semibold text-gray-900">{article.author}</p><p className="text-xs text-gray-400">{formatDate(article.publishedAt)}</p></div>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-gray-400"><i className="ri-time-line"></i>{article.readTime} min</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {rest.length > 0 && (
          <div>
            {featured.length > 0 && <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">Más artículos</h3>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map(article => (
                <article key={article.id} onClick={() => navigate(`/blog/${article.slug}`)} className="group cursor-pointer bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-sky-200 hover:shadow-lg transition-all duration-300">
                  <div className="relative overflow-hidden h-44">
                    <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
                    <span className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full ${article.categoryColor}`}>{article.category}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-gray-900 mb-2 leading-snug group-hover:text-sky-500 transition-colors line-clamp-2">{article.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-400">{formatDate(article.publishedAt)}</p>
                      <span className="flex items-center gap-1 text-xs text-gray-400"><i className="ri-time-line"></i>{article.readTime} min</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <div className="mt-20 bg-gradient-to-br from-sky-600 to-sky-700 rounded-3xl p-10 md:p-14 text-center">
          <div className="w-14 h-14 flex items-center justify-center bg-white/20 rounded-2xl mx-auto mb-6"><i className="ri-rocket-line text-white text-2xl"></i></div>
          <h3 className="text-3xl font-bold text-white mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>¿Clínica en {config.city}? Automatiza hoy</h3>
          <p className="text-sky-100 mb-8 max-w-md mx-auto text-base">Prueba ClinicNova 14 días gratis. Sin tarjeta de crédito, sin permanencia. Implementación en 48 horas.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/demo')} className="bg-white text-sky-600 px-8 py-3.5 rounded-full font-semibold text-base hover:bg-sky-50 transition-all whitespace-nowrap cursor-pointer">Solicitar demo gratuita</button>
            <button onClick={() => navigate('/prueba-whatsapp')} className="border border-white/40 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-white/10 transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"><i className="ri-whatsapp-line"></i>Probar WhatsApp ahora</button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}