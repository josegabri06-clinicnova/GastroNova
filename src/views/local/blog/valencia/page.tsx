import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Valencia', region: 'Comunidad Valenciana', slug: 'blog-automatizacion-clinicas-valencia',
  metaTitle: 'Blog Automatización Clínicas Valencia | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Valencia con IA. Estrategias para clínicas dentales, estéticas y médicas de la Comunidad Valenciana.', metaKeywords: 'blog automatización clínicas Valencia, IA clínicas Valencia, WhatsApp automatizado clínicas Valencia, software clínica Valencia',
  latitude: 39.4699, longitude: -0.3763,
  heroTitle: 'Blog de automatización para clínicas de Valencia', heroSubtitle: 'Descubre cómo las clínicas de Valencia están usando IA y WhatsApp automatizado para reducir ausencias y aumentar ingresos.',
  heroImageQuery: 'Valencia Spain City Arts Sciences modern architecture professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogValenciaPage() { return <LocalBlogPage config={config} />; }