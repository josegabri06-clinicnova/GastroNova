import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = { city: 'Alicante', region: 'Comunidad Valenciana', slug: 'blog-automatizacion-clinicas-alicante',
  metaTitle: 'Blog Automatización Clínicas Alicante | ClinicNova', metaDescription: 'Artículos y guías sobre automatización de clínicas en Alicante con IA. WhatsApp automatizado para clínicas dentales, estéticas y médicas de Alicante.', metaKeywords: 'blog automatización clínicas Alicante, IA clínicas Alicante, WhatsApp automatizado clínicas Alicante, software clínica Alicante',
  latitude: 38.3452, longitude: -0.481,
  heroTitle: 'Blog de automatización para clínicas de Alicante', heroSubtitle: 'Guías y estrategias para clínicas privadas en Alicante. Descubre cómo la IA está transformando el sector sanitario en la Costa Blanca.',
  heroImageQuery: 'Alicante Spain Mediterranean coast Santa Barbara castle modern professional healthcare technology blog background editorial photography clean aesthetic',
};
export default function BlogAlicantePage() { return <LocalBlogPage config={config} />; }