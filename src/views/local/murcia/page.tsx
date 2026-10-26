import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import { generateMurciaLocalLandingSchema, generateMurciaLocalBusinessSchema } from '@/utils/seo';

const config: CityConfig = {
  city: 'Murcia', region: 'Región de Murcia', slug: 'software-gestion-clinica-dental-murcia',
  metaTitle: 'Software Gestion Clinica Dental Murcia | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas dentales en Murcia con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica dental Murcia, WhatsApp automatizado clínica dental Murcia, recordatorios citas dentales Murcia, IA clínica dental Murcia, automatización clínica dental Murcia',
  latitude: 37.9922, longitude: -1.1307,
  heroBadge: 'Software para Clínicas Dentales de Murcia',
  heroTitle: 'Automatiza tu clínica dental en Murcia con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Murcia. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos sin contratar más personal.',
  stats: [{ value: '70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '+28%', label: 'Aumento de facturación', icon: 'ri-line-chart-line' }],
  problemTitle: '¿Tu clínica dental en Murcia pierde dinero por ausencias y gestión manual?',
  problemParagraph: 'Una clínica dental media en Murcia con 25 citas diarias y un 18% de ausencias pierde más de 110.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas y gestión de WhatsApp.',
  problemItems: ['Entre el 15% y el 25% de las citas no se presentan en clínicas de Murcia','2-4 horas diarias de gestión manual','Pacientes que no vuelven por falta de seguimiento','WhatsApp sin respuesta fuera del horario'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas dentales de Murcia', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos. Tu clínica dental de Murcia atiende 24/7 sin intervención.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda', desc: 'Sincronización con Google Calendar. Pacientes confirman, cancelan o reprograman solos.' },
    { icon: 'ri-notification-3-line', color: 'bg-teal-50 text-teal-600', title: 'Recordatorios automáticos', desc: 'Recordatorios en 3 momentos clave. Reduce ausencias hasta un 70% desde el primer mes.' },
    { icon: 'ri-user-heart-line', color: 'bg-cyan-50 text-cyan-600', title: 'Fidelización de pacientes', desc: 'Seguimientos automáticos post-tratamiento y recordatorios de revisiones periódicas.' },
    { icon: 'ri-bar-chart-2-line', color: 'bg-sky-50 text-sky-600', title: 'Panel de control', desc: 'Visualiza métricas clave de tu clínica dental en tiempo real.' },
    { icon: 'ri-shield-check-line', color: 'bg-indigo-50 text-indigo-600', title: 'Cumplimiento RGPD', desc: 'Consentimientos automáticos y cifrado de datos de pacientes incluido.' },
  ],
  testimonials: [
    { name: 'Dr. Pedro García', role: 'Director, Clínica Dental García — Murcia centro', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=mur-d01&orientation=squarish', text: 'Siendo de Murcia, donde ClinicNova tiene su sede, hemos sido de los primeros en probarlo. Las ausencias bajaron del 19% al 4% en solo 6 semanas. Brutal.', rating: 5 },
    { name: 'Dra. María José López', role: 'Propietaria, Clínica Dental López — Espinardo, Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=mur-d02&orientation=squarish', text: 'El equipo está encantado. Ya no pierden tiempo en llamadas y los pacientes valoran mucho la atención inmediata por WhatsApp.', rating: 5 },
    { name: 'Dr. Antonio Navarro', role: 'Director, Clínica Navarro Dental — La Flota, Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=mur-d03&orientation=squarish', text: 'Implementamos ClinicNova en pleno verano y aún así las confirmaciones se mantuvieron altas. El ROI fue positivo desde el primer mes.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova es de Murcia? ¿Tienen soporte cercano?', a: 'Sí. ClinicNova tiene su sede en Murcia, por lo que ofrecemos soporte prioritario y cercano a las clínicas de la Región de Murcia.' },
    { q: '¿Cuánto tiempo tarda la implementación en mi clínica dental de Murcia?', a: 'En menos de 48 horas tu clínica dental de Murcia está operativa. Ofrecemos formación presencial si tu clínica está en la Región de Murcia.' },
    { q: '¿Funciona para clínicas pequeñas en pedanías de Murcia?', a: 'Sí. ClinicNova se adapta a clínicas de cualquier tamaño, desde grandes centros en Murcia capital hasta consultas en pedanías.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Murcia hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas. Soporte presencial en Murcia.',
  generateLandingSchema: generateMurciaLocalLandingSchema,
  generateLocalBusinessSchema: generateMurciaLocalBusinessSchema,
  heroImageQuery: 'modern dental clinic interior bright white clean professional Murcia Spain Mediterranean architecture dental chair natural light minimalist design luxury',
  problemImageQuery: 'stressed dental clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk Murcia clinic healthcare problem',
  articleTags: ['Clínica dental','Software dental','WhatsApp','Automatización'],
};

export default function MurciaPage() { return <LocalLandingPage config={config} />; }