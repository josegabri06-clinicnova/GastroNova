import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Valladolid', region: 'Castilla y León', slug: 'blog-automatizacion-clinicas-valladolid',
  metaTitle: 'Blog Automatización Clínicas Valladolid | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Valladolid con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Valladolid y Castilla y León.', metaKeywords: 'blog automatización clínicas Valladolid, IA clínicas Valladolid, WhatsApp automatizado clínicas Valladolid, software clínica Valladolid',
  latitude: 41.6523, longitude: -4.7245,
  heroTitle: 'Blog de automatización para clínicas de Valladolid', heroSubtitle: 'Guías y estrategias para clínicas privadas en Valladolid y Castilla y León. Descubre cómo automatizar tu consulta con IA.',
  heroImageQuery: 'Valladolid Spain Plaza Mayor modern professional healthcare technology blog background editorial photography clean aesthetic Castilla Leon',
};
export default function BlogValladolidPage() { return <LocalBlogPage config={config} />; }