import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Málaga', region: 'Andalucía', slug: 'blog-automatizacion-clinicas-malaga',
  metaTitle: 'Blog Automatización Clínicas Málaga | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Málaga con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Málaga y Costa del Sol.', metaKeywords: 'blog automatización clínicas Málaga, IA clínicas Málaga, WhatsApp automatizado clínicas Málaga, software clínica Málaga',
  latitude: 36.7213, longitude: -4.4214,
  heroTitle: 'Blog de automatización para clínicas de Málaga', heroSubtitle: 'Guías y estrategias para clínicas privadas en Málaga y Costa del Sol. Automatiza con IA y destaca en el sector sanitario andaluz.',
  heroImageQuery: 'Malaga Spain Costa del Sol Mediterranean sea view modern professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogMalagaPage() { return <LocalBlogPage config={config} />; }