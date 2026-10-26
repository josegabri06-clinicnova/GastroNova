import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Granada', region: 'Andalucía', slug: 'blog-automatizacion-clinicas-granada',
  metaTitle: 'Blog Automatización Clínicas Granada | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Granada con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Granada.', metaKeywords: 'blog automatización clínicas Granada, IA clínicas Granada, WhatsApp automatizado clínicas Granada, software clínica Granada',
  latitude: 37.1773, longitude: -3.5986,
  heroTitle: 'Blog de automatización para clínicas de Granada', heroSubtitle: 'Guías y estrategias para clínicas privadas en Granada. Automatiza con IA y optimiza la gestión de tu consulta.',
  heroImageQuery: 'Granada Spain Alhambra Sierra Nevada mountains modern professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogGranadaPage() { return <LocalBlogPage config={config} />; }