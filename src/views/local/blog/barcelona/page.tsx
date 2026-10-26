import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Barcelona', region: 'Cataluña', slug: 'blog-automatizacion-clinicas-barcelona',
  metaTitle: 'Blog Automatización Clínicas Barcelona | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Barcelona con IA. WhatsApp automatizado y gestión inteligente de citas para clínicas dentales, estéticas y médicas de Barcelona.', metaKeywords: 'blog automatización clínicas Barcelona, IA clínicas Barcelona, WhatsApp automatizado clínicas Barcelona, software clínica Barcelona',
  latitude: 41.3851, longitude: 2.1734,
  heroTitle: 'Blog de automatización para clínicas de Barcelona', heroSubtitle: 'Estrategias y casos de éxito para clínicas privadas en Barcelona. Automatiza con IA y destaca en el mercado sanitario catalán.',
  heroImageQuery: 'Barcelona Spain skyline Sagrada Familia modern architecture professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogBarcelonaPage() { return <LocalBlogPage config={config} />; }