import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogArticles } from '@/mocks/blog';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import { generateBlogListingSchema, generateWebSiteSchema } from '@/utils/seo';

const ALL_CATEGORIES = ['Todos', 'Automatización', 'Inteligencia Artificial', 'WhatsApp', 'Software', 'Estrategia', 'Negocio'];

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function BlogPage() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const siteUrl = 'https://clinic-nova.com';

  useEffect(() => {
    window.scrollTo(0, 0);

    const blogUrl = `${siteUrl}/blog`;
    const title = 'Blog ClinicNova | Automatización e IA para Clínicas Privadas';
    const description = 'Artículos, guías y estrategias sobre automatización de clínicas privadas con IA, WhatsApp automatizado y gestión inteligente de citas. Aprende de los mejores.';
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

    const setLink = (rel: string, href: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    setMeta('meta[name="description"]', 'name=description', description);
    setMeta('meta[name="keywords"]', 'name=keywords', 'blog automatización clínicas, IA clínicas privadas, WhatsApp automatizado clínicas, gestión citas médicas, software clínica dental');
    setLink('canonical', blogUrl);

    // Open Graph
    setMeta('meta[property="og:title"]', 'property=og:title', title);
    setMeta('meta[property="og:description"]', 'property=og:description', description);
    setMeta('meta[property="og:url"]', 'property=og:url', blogUrl);
    setMeta('meta[property="og:type"]', 'property=og:type', 'website');
    setMeta('meta[property="og:image"]', 'property=og:image', ogImage);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', 'Blog ClinicNova - Automatización e IA para Clínicas');

    // Twitter Card
    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', ogImage);

    // JSON-LD schemas
    const schemas = [
      generateBlogListingSchema(blogArticles),
      generateWebSiteSchema(),
    ];

    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      script.id = `blog-list-schema-${i}`;
      document.head.appendChild(script);
      scriptEls.push(script);
    });

    return () => {
      scriptEls.forEach(s => s.parentNode?.removeChild(s));
      setLink('canonical', siteUrl + '/');
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filtered = blogArticles.filter((a) => {
    const matchCat = activeCategory === 'Todos' || a.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.tags.some(t => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const featured = filtered.filter(a => a.featured);
  const rest = filtered.filter(a => !a.featured);

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={isScrolled} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0A0F1A] via-[#111827] to-[#0A0F1A] pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-full mb-6 border border-white/10">
            <i className="ri-article-line text-sm"></i>
            Blog ClinicNova
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Automatización e IA<br />
            <span className="text-[#4A9FFF]">para clínicas privadas</span>
          </h1>
          <p className="text-xl text-[#9CA3AF] max-w-2xl mx-auto mb-10">
            Guías, estrategias y casos reales para directores de clínicas que quieren crecer sin aumentar personal.
          </p>

          {/* Search */}
          <div className="max-w-xl mx-auto relative">
            <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280] text-lg"></i>
            <input
              type="text"
              placeholder="Buscar artículos..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-5 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder-[#6B7280] text-sm focus:outline-none focus:border-[#4A9FFF] transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Category filter */}
      <div className="sticky top-[64px] z-30 bg-white border-b border-[#F3F4F6] shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 overflow-x-auto py-4 scrollbar-hide">
            {ALL_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#0A0F1A] text-white'
                    : 'bg-[#F3F4F6] text-[#4A5568] hover:bg-[#E5E7EB]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-16">

        {filtered.length === 0 && (
          <div className="text-center py-24">
            <div className="w-16 h-16 flex items-center justify-center bg-[#F3F4F6] rounded-full mx-auto mb-4">
              <i className="ri-search-line text-2xl text-[#9CA3AF]"></i>
            </div>
            <p className="text-lg font-semibold text-[#0A0F1A] mb-2">No encontramos artículos</p>
            <p className="text-[#6B7280] text-sm">Prueba con otra búsqueda o categoría</p>
          </div>
        )}

        {/* Featured articles */}
        {featured.length > 0 && (
          <div className="mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6B7280] mb-8">Artículos destacados</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featured.map(article => (
                <article
                  key={article.id}
                  onClick={() => navigate(`/blog/${article.slug}`)}
                  className="group cursor-pointer bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden hover:border-[#0A0F1A]/20 hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative overflow-hidden h-56">
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full ${article.categoryColor}`}>
                      {article.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-[#0A0F1A] mb-3 leading-snug group-hover:text-[#2B7FFF] transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-[#4A5568] text-sm leading-relaxed mb-5 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={article.authorAvatar} alt={article.author} className="w-8 h-8 rounded-full object-cover object-top" />
                        <div>
                          <p className="text-xs font-semibold text-[#0A0F1A]">{article.author}</p>
                          <p className="text-xs text-[#9CA3AF]">{formatDate(article.publishedAt)}</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                        <i className="ri-time-line"></i>
                        {article.readTime} min
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Rest of articles */}
        {rest.length > 0 && (
          <div>
            {featured.length > 0 && (
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6B7280] mb-8">Más artículos</h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map(article => (
                <article
                  key={article.id}
                  onClick={() => navigate(`/blog/${article.slug}`)}
                  className="group cursor-pointer bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden hover:border-[#0A0F1A]/20 hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative overflow-hidden h-44">
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full ${article.categoryColor}`}>
                      {article.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-[#0A0F1A] mb-2 leading-snug group-hover:text-[#2B7FFF] transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-[#4A5568] text-sm leading-relaxed mb-4 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={article.authorAvatar} alt={article.author} className="w-7 h-7 rounded-full object-cover object-top" />
                        <p className="text-xs text-[#6B7280]">{formatDate(article.publishedAt)}</p>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                        <i className="ri-time-line"></i>
                        {article.readTime} min
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Newsletter CTA */}
        <div className="mt-20 bg-gradient-to-br from-[#0A0F1A] to-[#111827] rounded-3xl p-10 md:p-14 text-center">
          <div className="w-14 h-14 flex items-center justify-center bg-[#4A9FFF]/20 rounded-2xl mx-auto mb-6">
            <i className="ri-mail-send-line text-[#4A9FFF] text-2xl"></i>
          </div>
          <h3 className="text-3xl font-bold text-white mb-3">Recibe los mejores artículos</h3>
          <p className="text-[#9CA3AF] mb-8 max-w-md mx-auto text-base">
            Una vez al mes, los mejores artículos sobre automatización de clínicas directamente en tu email. Sin spam.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="tu@clinica.com"
              className="flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-[#6B7280] text-sm focus:outline-none focus:border-[#4A9FFF] transition-colors"
            />
            <button className="bg-[#4A9FFF] text-white px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-[#2B7FFF] transition-all whitespace-nowrap cursor-pointer">
              Suscribirme
            </button>
          </div>
          <p className="text-xs text-[#6B7280] mt-4">Sin spam. Cancela cuando quieras.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}