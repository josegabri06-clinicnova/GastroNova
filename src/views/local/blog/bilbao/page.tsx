import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Bilbao', region: 'País Vasco', slug: 'blog-automatizacion-clinicas-bilbao',
  metaTitle: 'Blog Automatización Clínicas Bilbao | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Bilbao con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas del País Vasco.', metaKeywords: 'blog automatización clínicas Bilbao, IA clínicas Bilbao, WhatsApp automatizado clínicas Bilbao, software clínica Bilbao',
  latitude: 43.263, longitude: -2.935,
  heroTitle: 'Blog de automatización para clínicas de Bilbao', heroSubtitle: 'Estrategias y casos de éxito para clínicas privadas en Bilbao y País Vasco. Automatiza y lidera el mercado sanitario vasco.',
  heroImageQuery: 'Bilbao Spain Guggenheim Museum modern architecture professional healthcare technology blog background editorial photography clean aesthetic Basque Country',
};
export default function BlogBilbaoPage() { return <LocalBlogPage config={config} />; }