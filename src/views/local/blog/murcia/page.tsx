import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Murcia', region: 'Región de Murcia', slug: 'blog-automatizacion-clinicas-murcia',
  metaTitle: 'Blog Automatización Clínicas Murcia | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Murcia con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Murcia y Región de Murcia.', metaKeywords: 'blog automatización clínicas Murcia, IA clínicas Murcia, WhatsApp automatizado clínicas Murcia, software clínica Murcia',
  latitude: 37.9922, longitude: -1.1307,
  heroTitle: 'Blog de automatización para clínicas de Murcia', heroSubtitle: 'Estrategias para clínicas privadas en Murcia. ClinicNova tiene sede en Murcia — conoce de cerca cómo la IA transforma el sector sanitario.',
  heroImageQuery: 'Murcia Spain Cathedral Segura river modern professional healthcare technology blog background editorial photography clean aesthetic Mediterranean',
};
export default function BlogMurciaPage() { return <LocalBlogPage config={config} />; }