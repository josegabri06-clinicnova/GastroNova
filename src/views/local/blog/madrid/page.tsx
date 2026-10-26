import LocalBlogPage from '../../components/LocalBlogPage';
import { type BlogCityConfig } from '../../components/LocalBlogPage';
const config: BlogCityConfig = {
  city: 'Madrid', region: 'Comunidad de Madrid', slug: 'blog-automatizacion-clinicas-madrid',
  metaTitle: 'Blog Automatización Clínicas Madrid | ClinicNova',
  metaDescription: 'Artículos, guías y estrategias sobre automatización de clínicas privadas en Madrid con IA. WhatsApp automatizado, gestión de citas y más para clínicas dentales, estéticas y médicas de Madrid.',
  metaKeywords: 'blog automatización clínicas Madrid, IA clínicas Madrid, WhatsApp automatizado clínicas Madrid, gestión citas Madrid, software clínica Madrid',
  latitude: 40.4168, longitude: -3.7038,
  heroTitle: 'Blog de automatización para clínicas de Madrid', heroSubtitle: 'Guías, estrategias y casos de éxito para directores de clínicas dentales, estéticas y médicas en Madrid que quieren automatizar y crecer con IA.',
  heroImageQuery: 'Madrid Spain skyline Gran Via modern buildings business district professional healthcare technology blog background editorial photography clean aesthetic warm tones',
};
export default function BlogMadridPage() { return <LocalBlogPage config={config} />; }