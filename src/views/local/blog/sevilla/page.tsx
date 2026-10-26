import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Sevilla', region: 'Andalucía', slug: 'blog-automatizacion-clinicas-sevilla',
  metaTitle: 'Blog Automatización Clínicas Sevilla | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Sevilla con IA. WhatsApp automatizado y gestión inteligente para clínicas dentales, estéticas y médicas de Sevilla.', metaKeywords: 'blog automatización clínicas Sevilla, IA clínicas Sevilla, WhatsApp automatizado clínicas Sevilla, software clínica Sevilla',
  latitude: 37.3891, longitude: -5.9845,
  heroTitle: 'Blog de automatización para clínicas de Sevilla', heroSubtitle: 'Estrategias de automatización con IA para clínicas privadas en Sevilla. Casos reales y guías prácticas.',
  heroImageQuery: 'Sevilla Spain Giralda Plaza Espana modern professional healthcare technology blog background editorial photography clean aesthetic warm Andalusian tones',
};
export default function BlogSevillaPage() { return <LocalBlogPage config={config} />; }