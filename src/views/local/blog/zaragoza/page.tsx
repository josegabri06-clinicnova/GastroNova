import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Zaragoza', region: 'Aragón', slug: 'blog-automatizacion-clinicas-zaragoza',
  metaTitle: 'Blog Automatización Clínicas Zaragoza | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Zaragoza con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Zaragoza y Aragón.', metaKeywords: 'blog automatización clínicas Zaragoza, IA clínicas Zaragoza, WhatsApp automatizado clínicas Zaragoza, software clínica Zaragoza',
  latitude: 41.6488, longitude: -0.8891,
  heroTitle: 'Blog de automatización para clínicas de Zaragoza', heroSubtitle: 'Estrategias y casos de éxito para clínicas privadas en Zaragoza. Automatiza con IA y crece en el mercado sanitario aragonés.',
  heroImageQuery: 'Zaragoza Spain Basilica Pilar Ebro river modern professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogZaragozaPage() { return <LocalBlogPage config={config} />; }