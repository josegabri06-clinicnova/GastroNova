import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { blogArticles, BlogSection } from '@/mocks/blog';
import Navbar from '@/views/home/components/Navbar';
import Footer from '@/views/home/components/Footer';
import {
  generateBlogPostSchema,
  generateArticleBreadcrumbSchema,
  generateWebSiteSchema,
} from '@/utils/seo';

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function ArticleContent({ sections }: { sections: BlogSection[] }) {
  return (
    <div className="prose-custom">
      {sections.map((section, i) => {
        switch (section.type) {
          case 'paragraph':
            return (
              <p key={i} className="text-[#374151] text-lg leading-relaxed mb-6">
                {section.text}
              </p>
            );
          case 'h2':
            return (
              <h2 key={i} className="text-2xl md:text-3xl font-bold text-[#0A0F1A] mt-12 mb-5 leading-snug">
                {section.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} className="text-xl font-bold text-[#0A0F1A] mt-8 mb-4">
                {section.text}
              </h3>
            );
          case 'list':
            return (
              <ul key={i} className="mb-6 space-y-3">
                {section.items?.map((item, j) => (
                  <li key={j} className="flex items-start gap-3 text-[#374151] text-base leading-relaxed">
                    <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center bg-[#EBF5FF] rounded-full mt-0.5">
                      <i className="ri-check-line text-[#2B7FFF] text-xs"></i>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            );
          case 'quote':
            return (
              <blockquote key={i} className="my-8 pl-6 border-l-4 border-[#4A9FFF] bg-[#F0F7FF] rounded-r-xl py-5 pr-6">
                <p className="text-[#1E3A5F] text-base italic leading-relaxed">{section.text}</p>
              </blockquote>
            );
          case 'highlight':
            return (
              <div key={i} className="my-8 bg-gradient-to-r from-[#0A0F1A] to-[#1a2332] rounded-2xl p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-[#4A9FFF]/20 rounded-xl flex-shrink-0 mt-0.5">
                    <i className="ri-lightbulb-line text-[#4A9FFF] text-lg"></i>
                  </div>
                  <p className="text-white text-base md:text-lg font-medium leading-relaxed">{section.text}</p>
                </div>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  const article = blogArticles.find(a => a.slug === slug);
  const related = blogArticles.filter(a => a.slug !== slug && (a.category === article?.category || a.featured)).slice(0, 3);

  const siteUrl = 'https://clinic-nova.com';

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!article) return;

    const articleUrl = `${siteUrl}/blog/${article.slug}`;

    // Title
    document.title = `${article.title} | Blog GastroNova`;

    // Helper to set/create meta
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

    // Core meta
    setMeta('meta[name="description"]', 'name=description', article.excerpt);
    setMeta('meta[name="keywords"]', 'name=keywords', article.tags.join(', '));
    setMeta('meta[name="author"]', 'name=author', article.author);
    setLink('canonical', articleUrl);

    // Open Graph
    setMeta('meta[property="og:title"]', 'property=og:title', `${article.title} | GastroNova`);
    setMeta('meta[property="og:description"]', 'property=og:description', article.excerpt);
    setMeta('meta[property="og:url"]', 'property=og:url', articleUrl);
    setMeta('meta[property="og:type"]', 'property=og:type', 'article');
    setMeta('meta[property="og:image"]', 'property=og:image', article.coverImage);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', article.title);
    setMeta('meta[property="article:published_time"]', 'property=article:published_time', article.publishedAt);
    setMeta('meta[property="article:author"]', 'property=article:author', article.author);
    setMeta('meta[property="article:section"]', 'property=article:section', article.category);
    article.tags.forEach((tag, i) => {
      let el = document.querySelector(`meta[property="article:tag"][data-idx="${i}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', 'article:tag');
        el.setAttribute('data-idx', String(i));
        document.head.appendChild(el);
      }
      el.setAttribute('content', tag);
    });

    // Twitter Card
    setMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', `${article.title} | GastroNova`);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', article.excerpt);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', article.coverImage);
    setMeta('meta[name="twitter:image:alt"]', 'name=twitter:image:alt', article.title);

    // JSON-LD schemas
    const schemas = [
      generateBlogPostSchema(article),
      generateArticleBreadcrumbSchema(article),
      generateWebSiteSchema(),
    ];

    const scriptEls: HTMLScriptElement[] = [];
    schemas.forEach((schema, i) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      script.id = `blog-schema-${i}`;
      document.head.appendChild(script);
      scriptEls.push(script);
    });

    return () => {
      scriptEls.forEach(s => s.parentNode?.removeChild(s));
      // Restore canonical to homepage on unmount
      setLink('canonical', siteUrl + '/');
    };
  }, [article]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setReadingProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!article) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar isScrolled />
        <div className="flex-1 flex items-center justify-center flex-col gap-4 py-32">
          <div className="w-16 h-16 flex items-center justify-center bg-[#F3F4F6] rounded-full">
            <i className="ri-file-unknow-line text-2xl text-[#9CA3AF]"></i>
          </div>
          <h1 className="text-2xl font-bold text-[#0A0F1A]">Artículo no encontrado</h1>
          <button onClick={() => navigate('/blog')} className="text-[#2B7FFF] font-semibold text-sm cursor-pointer hover:underline">
            Volver al blog
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Reading progress bar */}
      <div
        className="fixed top-0 left-0 z-[60] h-1 bg-[#4A9FFF] transition-all duration-100"
        style={{ width: `${readingProgress}%` }}
      />

      <Navbar isScrolled={isScrolled} />

      {/* Hero */}
      <section className="pt-24 pb-0">
        <div className="max-w-4xl mx-auto px-6 pt-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-[#9CA3AF] mb-8">
            <button onClick={() => navigate('/')} className="hover:text-[#0A0F1A] transition-colors cursor-pointer">Inicio</button>
            <i className="ri-arrow-right-s-line"></i>
            <button onClick={() => navigate('/blog')} className="hover:text-[#0A0F1A] transition-colors cursor-pointer">Blog</button>
            <i className="ri-arrow-right-s-line"></i>
            <span className="text-[#0A0F1A] font-medium truncate max-w-xs">{article.category}</span>
          </nav>

          {/* Category + meta */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${article.categoryColor}`}>
              {article.category}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-[#6B7280]">
              <i className="ri-time-line"></i>
              {article.readTime} min de lectura
            </span>
            <span className="flex items-center gap-1.5 text-sm text-[#6B7280]">
              <i className="ri-calendar-line"></i>
              {formatDate(article.publishedAt)}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-5xl font-bold text-[#0A0F1A] leading-tight mb-6">
            {article.title}
          </h1>

          {/* Excerpt */}
          <p className="text-xl text-[#4A5568] leading-relaxed mb-8">
            {article.excerpt}
          </p>

          {/* Author */}
          <div className="flex items-center gap-4 pb-8 border-b border-[#F3F4F6]">
            <img
              src={article.authorAvatar}
              alt={article.author}
              className="w-12 h-12 rounded-full object-cover object-top"
            />
            <div>
              <p className="font-semibold text-[#0A0F1A] text-sm">{article.author}</p>
              <p className="text-xs text-[#6B7280]">{article.authorRole}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => navigator.clipboard.writeText(window.location.href)}
                className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:border-[#0A0F1A] hover:text-[#0A0F1A] transition-all cursor-pointer"
                title="Copiar enlace"
              >
                <i className="ri-link text-base"></i>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:border-[#0A0F1A] hover:text-[#0A0F1A] transition-all cursor-pointer"
                title="Compartir en X"
              >
                <i className="ri-twitter-x-line text-base"></i>
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:border-[#0A0F1A] hover:text-[#0A0F1A] transition-all cursor-pointer"
                title="Compartir en LinkedIn"
              >
                <i className="ri-linkedin-fill text-base"></i>
              </a>
            </div>
          </div>
        </div>

        {/* Cover image */}
        <div className="max-w-5xl mx-auto px-6 mt-8">
          <div className="w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Article body */}
      <section className="max-w-4xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-12">
          {/* Content */}
          <div>
            <ArticleContent sections={article.content} />

            {/* Tags */}
            <div className="mt-12 pt-8 border-t border-[#F3F4F6]">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9CA3AF] mb-4">Etiquetas</p>
              <div className="flex flex-wrap gap-2">
                {article.tags.map(tag => (
                  <span key={tag} className="px-4 py-1.5 bg-[#F3F4F6] text-[#374151] text-sm rounded-full font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Local SEO links */}
            <div className="mt-10 pt-8 border-t border-[#F3F4F6]">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9CA3AF] mb-5">Software por ciudad</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#4A5568] mb-2 flex items-center gap-1">
                    <i className="ri-tooth-line text-emerald-500"></i> Clínicas Dentales
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { city: 'Madrid', slug: 'madrid' },{ city: 'Barcelona', slug: 'barcelona' },{ city: 'Valencia', slug: 'valencia' },{ city: 'Sevilla', slug: 'sevilla' },{ city: 'Málaga', slug: 'malaga' },{ city: 'Bilbao', slug: 'bilbao' },{ city: 'Alicante', slug: 'alicante' },{ city: 'Zaragoza', slug: 'zaragoza' },{ city: 'Granada', slug: 'granada' },{ city: 'Murcia', slug: 'murcia' },{ city: 'Valladolid', slug: 'valladolid' },
                    ].map(({ city, slug }) => (
                      <button key={slug} onClick={() => { navigate(`/software-gestion-clinica-dental-${slug}`); window.scrollTo(0, 0); }} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full font-medium hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap">{city}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#4A5568] mb-2 flex items-center gap-1">
                    <i className="ri-sparkling-line text-pink-500"></i> Clínicas Estéticas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { city: 'Madrid', slug: 'madrid' },{ city: 'Barcelona', slug: 'barcelona' },{ city: 'Valencia', slug: 'valencia' },{ city: 'Sevilla', slug: 'sevilla' },{ city: 'Málaga', slug: 'malaga' },{ city: 'Bilbao', slug: 'bilbao' },{ city: 'Alicante', slug: 'alicante' },{ city: 'Zaragoza', slug: 'zaragoza' },{ city: 'Granada', slug: 'granada' },{ city: 'Murcia', slug: 'murcia' },{ city: 'Valladolid', slug: 'valladolid' },
                    ].map(({ city, slug }) => (
                      <button key={slug} onClick={() => { navigate(`/software-gestion-clinica-estetica-${slug}`); window.scrollTo(0, 0); }} className="px-3 py-1 bg-pink-50 text-pink-700 text-xs rounded-full font-medium hover:bg-pink-100 transition-colors cursor-pointer whitespace-nowrap">{city}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#4A5568] mb-2 flex items-center gap-1">
                    <i className="ri-heart-pulse-line text-sky-500"></i> Clínicas Médicas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { city: 'Madrid', slug: 'madrid' },{ city: 'Barcelona', slug: 'barcelona' },{ city: 'Valencia', slug: 'valencia' },{ city: 'Sevilla', slug: 'sevilla' },{ city: 'Málaga', slug: 'malaga' },{ city: 'Bilbao', slug: 'bilbao' },{ city: 'Alicante', slug: 'alicante' },{ city: 'Zaragoza', slug: 'zaragoza' },{ city: 'Granada', slug: 'granada' },{ city: 'Murcia', slug: 'murcia' },{ city: 'Valladolid', slug: 'valladolid' },
                    ].map(({ city, slug }) => (
                      <button key={slug} onClick={() => { navigate(`/software-gestion-clinica-medica-${slug}`); window.scrollTo(0, 0); }} className="px-3 py-1 bg-sky-50 text-sky-700 text-xs rounded-full font-medium hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap">{city}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-12 bg-gradient-to-br from-[#0A0F1A] to-[#1a2332] rounded-3xl p-8 md:p-10 text-center">
              <div className="w-12 h-12 flex items-center justify-center bg-[#4A9FFF]/20 rounded-2xl mx-auto mb-5">
                <i className="ri-rocket-line text-[#4A9FFF] text-xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">¿Listo para profesionalizar tu restaurante?</h3>
              <p className="text-[#9CA3AF] mb-7 text-base max-w-sm mx-auto">
                Solicita una demo personalizada de GastroNova para tu sala, cocina y gestión contable.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => { navigate('/'); setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 150); }}
                  className="bg-[#4A9FFF] text-white px-8 py-3.5 rounded-full font-semibold text-sm hover:bg-[#2B7FFF] transition-all whitespace-nowrap cursor-pointer"
                >
                  Solicitar Demo Gratuita
                </button>
                <button
                  onClick={() => navigate('/prueba-whatsapp')}
                  className="bg-[#25D366] text-white px-8 py-3.5 rounded-full font-semibold text-sm hover:bg-[#20BA5A] transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"
                >
                  <i className="ri-whatsapp-line text-base"></i>
                  Probar WhatsApp
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-6">
              {/* WhatsApp Live Simulator Card */}
              <div className="bg-gradient-to-br from-emerald-950/80 to-[#0A101D] border border-emerald-500/30 rounded-2xl p-5 text-white shadow-lg backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">Prueba en Directo</span>
                </div>
                <h4 className="text-sm font-semibold text-white mb-2 leading-snug">
                  ¿Quieres ver cómo responde la IA en WhatsApp?
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                  Simula una reserva de cita o cancelación en 30 segundos. Sin instalar nada.
                </p>
                <button
                  onClick={() => navigate('/prueba-whatsapp')}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                >
                  <i className="ri-whatsapp-line text-sm"></i>
                  <span>Probar Asistente en Vivo →</span>
                </button>
              </div>

              {/* Author card */}
              <div className="bg-[#F9FAFB] rounded-2xl p-5 border border-[#E5E7EB]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#9CA3AF] mb-4">Autor</p>
                <div className="flex items-center gap-3 mb-3">
                  <img src={article.authorAvatar} alt={article.author} className="w-12 h-12 rounded-full object-cover object-top" />
                  <div>
                    <p className="font-bold text-[#0A0F1A] text-sm">{article.author}</p>
                    <p className="text-xs text-[#6B7280]">{article.authorRole}</p>
                  </div>
                </div>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Especialistas en automatización operativa, reservas y control financiero para hostelería en GastroNova.
                </p>
              </div>

              {/* Related articles */}
              {related.length > 0 && (
                <div className="bg-[#F9FAFB] rounded-2xl p-5 border border-[#E5E7EB]">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#9CA3AF] mb-4">Artículos relacionados</p>
                  <div className="space-y-4">
                    {related.map(rel => (
                      <button
                        key={rel.id}
                        onClick={() => { navigate(`/blog/${rel.slug}`); window.scrollTo(0, 0); }}
                        className="w-full text-left group cursor-pointer"
                      >
                        <div className="flex gap-3">
                          <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden">
                            <img src={rel.coverImage} alt={rel.title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#0A0F1A] leading-snug line-clamp-2 group-hover:text-[#2B7FFF] transition-colors">
                              {rel.title}
                            </p>
                            <p className="text-xs text-[#9CA3AF] mt-1">{rel.readTime} min</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Share */}
              <div className="bg-[#F9FAFB] rounded-2xl p-5 border border-[#E5E7EB]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#9CA3AF] mb-4">Compartir</p>
                <div className="flex gap-2">
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(window.location.href)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#E5E7EB] text-[#374151] text-xs font-semibold hover:bg-[#0A0F1A] hover:text-white transition-all cursor-pointer"
                  >
                    <i className="ri-twitter-x-line"></i> X
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#E5E7EB] text-[#374151] text-xs font-semibold hover:bg-[#0A0F1A] hover:text-white transition-all cursor-pointer"
                  >
                    <i className="ri-linkedin-fill"></i> LinkedIn
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(window.location.href)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#E5E7EB] text-[#374151] text-xs font-semibold hover:bg-[#0A0F1A] hover:text-white transition-all cursor-pointer"
                  >
                    <i className="ri-link"></i> Copiar
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related articles bottom */}
      {related.length > 0 && (
        <section className="bg-[#F9FAFB] py-16 border-t border-[#E5E7EB]">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl font-bold text-[#0A0F1A] mb-8">Sigue leyendo</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map(rel => (
                <article
                  key={rel.id}
                  onClick={() => { navigate(`/blog/${rel.slug}`); window.scrollTo(0, 0); }}
                  className="group cursor-pointer bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="h-44 overflow-hidden">
                    <img src={rel.coverImage} alt={rel.title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-5">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${rel.categoryColor}`}>{rel.category}</span>
                    <h3 className="text-base font-bold text-[#0A0F1A] mt-3 mb-2 leading-snug group-hover:text-[#2B7FFF] transition-colors line-clamp-2">
                      {rel.title}
                    </h3>
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-xs text-[#9CA3AF]">{formatDate(rel.publishedAt)}</p>
                      <span className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                        <i className="ri-time-line"></i>{rel.readTime} min
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}