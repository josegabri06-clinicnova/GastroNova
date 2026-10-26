import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import { generateGranadaLocalLandingSchema, generateGranadaLocalBusinessSchema } from '@/utils/seo';

const config: CityConfig = {
  city: 'Granada', region: 'Andalucía', slug: 'software-gestion-clinica-dental-granada',
  metaTitle: 'Software Gestion Clinica Dental Granada | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas dentales en Granada con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica dental Granada, WhatsApp automatizado clínica dental Granada, recordatorios citas dentales Granada, IA clínica dental Granada, automatización clínica dental Granada',
  latitude: 37.1773, longitude: -3.5986,
  heroBadge: 'Software para Clínicas Dentales de Granada',
  heroTitle: 'Automatiza tu clínica dental en Granada con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Granada. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos sin contratar más personal.',
  stats: [{ value: '70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '+28%', label: 'Aumento de facturación', icon: 'ri-line-chart-line' }],
  problemTitle: '¿Tu clínica dental en Granada pierde dinero por ausencias y gestión manual?',
  problemParagraph: 'Una clínica dental media en Granada con 28 citas diarias y un 18% de ausencias pierde más de 130.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas y gestión de WhatsApp.',
  problemItems: ['Entre el 15% y el 25% de las citas no se presentan en clínicas de Granada','2-4 horas diarias de gestión manual de comunicaciones','Pacientes que no vuelven por falta de seguimiento','WhatsApp sin respuesta fuera del horario de la clínica'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas dentales de Granada', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica dental de Granada atiende pacientes 24/7.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda dental', desc: 'Sincronización en tiempo real con Google Calendar. Pacientes confirman, cancelan o reprograman solos.' },
    { icon: 'ri-notification-3-line', color: 'bg-teal-50 text-teal-600', title: 'Recordatorios automáticos de citas', desc: 'Recordatorios en 3 momentos: 72h, 24h y 2h antes. Reduce ausencias hasta un 70% desde el primer mes.' },
    { icon: 'ri-user-heart-line', color: 'bg-cyan-50 text-cyan-600', title: 'Fidelización de pacientes dentales', desc: 'Seguimientos post-tratamiento, recordatorios de revisiones y comunicaciones personalizadas que aumentan la retención.' },
    { icon: 'ri-bar-chart-2-line', color: 'bg-sky-50 text-sky-600', title: 'Panel de control en tiempo real', desc: 'Visualiza tasa de ocupación, ausencias, confirmaciones y métricas clave desde un único panel.' },
    { icon: 'ri-shield-check-line', color: 'bg-indigo-50 text-indigo-600', title: 'Cumplimiento RGPD garantizado', desc: 'Gestión de datos de pacientes con consentimientos automáticos y cifrado de datos.' },
  ],
  testimonials: [
    { name: 'Dr. Francisco Molina', role: 'Director, Clínica Dental Molina — Centro, Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=gra-d01&orientation=squarish', text: 'En Granada hay mucha competencia dental. ClinicNova nos ayudó a diferenciarnos con una atención automatizada que encanta a los pacientes. Las ausencias bajaron al 6%.', rating: 5 },
    { name: 'Dra. Ana Belén Ruiz', role: 'Propietaria, Dental Ruiz — Zaidín, Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=gra-d02&orientation=squarish', text: 'La implementación fue rapidísima. En 48 horas ya teníamos el WhatsApp automatizado funcionando. Mis recepcionistas ahora se centran en los pacientes presenciales.', rating: 5 },
    { name: 'Dr. José Manuel Heredia', role: 'Director, Clínica Heredia Dental — Albaicín, Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=gra-d03&orientation=squarish', text: 'Los recordatorios automáticos por WhatsApp han sido un antes y después. Antes perdíamos 2 horas al día en llamadas. Ahora todo es automático.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova se integra con mi software de gestión dental en Granada?', a: 'Sí. ClinicNova se integra con Google Calendar y cualquier software con exportación iCal. Funciona en paralelo sin cambiar tu sistema.' },
    { q: '¿Cuánto cuesta implementar ClinicNova en mi clínica dental de Granada?', a: 'La implementación está incluida en todos los planes. En menos de 48 horas tu clínica está operativa con prueba gratuita de 14 días.' },
    { q: '¿Funciona para clínicas dentales pequeñas en Granada?', a: 'Sí. ClinicNova es igual de efectivo para clínicas con uno o varios sillones. Se adapta al tamaño de tu clínica dental.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Granada hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateGranadaLocalLandingSchema,
  generateLocalBusinessSchema: generateGranadaLocalBusinessSchema,
  heroImageQuery: 'modern dental clinic interior bright white clean professional dental chair panoramic window Granada Alhambra mountain view natural light minimalist luxury design',
  problemImageQuery: 'stressed dental clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk healthcare administration Granada office problem',
  articleTags: ['Clínica dental','Software dental','WhatsApp','Automatización'],
};

export default function GranadaPage() { return <LocalLandingPage config={config} />; }