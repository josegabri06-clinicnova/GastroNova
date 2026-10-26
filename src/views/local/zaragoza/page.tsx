import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import { generateZaragozaLocalLandingSchema, generateZaragozaLocalBusinessSchema } from '@/utils/seo';

const config: CityConfig = {
  city: 'Zaragoza', region: 'Aragón', slug: 'software-gestion-clinica-dental-zaragoza',
  metaTitle: 'Software Gestion Clinica Dental Zaragoza | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas dentales en Zaragoza con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica dental Zaragoza, WhatsApp automatizado clínica dental Zaragoza, recordatorios citas dentales Zaragoza, reducir ausencias clínica dental Zaragoza, IA clínica dental Zaragoza',
  latitude: 41.6488, longitude: -0.8891,
  heroBadge: 'Software para Clínicas Dentales de Zaragoza',
  heroTitle: 'Automatiza tu clínica dental en Zaragoza con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Zaragoza. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos sin contratar más personal.',
  stats: [{ value: '70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '+28%', label: 'Aumento de facturación', icon: 'ri-line-chart-line' }],
  problemTitle: '¿Tu clínica dental en Zaragoza pierde dinero por ausencias y gestión manual?',
  problemParagraph: 'Una clínica dental media en Zaragoza con 30 citas diarias y un 18% de ausencias pierde más de 150.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación, gestión de WhatsApp y reprogramaciones manuales.',
  problemItems: ['Entre el 15% y el 25% de las citas no se presentan en clínicas de Zaragoza','2-4 horas diarias de gestión manual de comunicaciones','Pacientes que no vuelven por falta de seguimiento','WhatsApp sin respuesta fuera del horario de la clínica','Agenda con huecos que podrían llenarse automáticamente'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas dentales de Zaragoza', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica dental de Zaragoza atiende pacientes 24/7 sin intervención del equipo.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda dental', desc: 'Sincronización en tiempo real con Google Calendar. Los pacientes confirman, cancelan o reprograman solos.' },
    { icon: 'ri-notification-3-line', color: 'bg-teal-50 text-teal-600', title: 'Recordatorios automáticos de citas', desc: 'Sistema de recordatorios en 3 momentos clave: 72h, 24h y 2h antes de la cita. Reduce ausencias hasta un 70% desde el primer mes.' },
    { icon: 'ri-user-heart-line', color: 'bg-cyan-50 text-cyan-600', title: 'Fidelización de pacientes dentales', desc: 'Seguimientos automáticos post-tratamiento, recordatorios de revisiones periódicas y comunicaciones personalizadas.' },
    { icon: 'ri-bar-chart-2-line', color: 'bg-sky-50 text-sky-600', title: 'Panel de control en tiempo real', desc: 'Visualiza el rendimiento de tu clínica dental: tasa de ocupación, ausencias, confirmaciones y métricas clave.' },
    { icon: 'ri-shield-check-line', color: 'bg-indigo-50 text-indigo-600', title: 'Cumplimiento RGPD garantizado', desc: 'Toda la gestión de datos de pacientes cumple con el RGPD. Consentimientos automáticos, cifrado de datos incluido.' },
  ],
  testimonials: [
    { name: 'Dr. Miguel Ángel Sanz', role: 'Director, Clínica Dental Sanz — Centro, Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=zgz-d01&orientation=squarish', text: 'Implementamos ClinicNova hace dos meses y las ausencias pasaron del 20% al 5%. Los pacientes del centro de Zaragoza confirman solos y el equipo está encantado.', rating: 5 },
    { name: 'Dra. Laura Gimeno', role: 'Propietaria, Clínica Gimeno Dental — Actur, Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=zgz-d02&orientation=squarish', text: 'No tuvimos que cambiar nuestro software. ClinicNova se conectó en un día y el ROI fue positivo desde el primer mes en nuestra clínica dental de Zaragoza.', rating: 5 },
    { name: 'Dr. Carlos Abadía', role: 'Director, Dental Abadía — Romareda, Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=zgz-d03&orientation=squarish', text: 'Lo que más valoro es que los pacientes reciben instrucciones pre y post tratamiento automáticamente. Menos llamadas, menos errores.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova es compatible con mi software de gestión dental en Zaragoza?', a: 'Sí. ClinicNova se integra con Google Calendar y cualquier software con exportación iCal. No necesitas cambiar tu sistema actual.' },
    { q: '¿Cuánto tiempo tarda la implementación en una clínica dental de Zaragoza?', a: 'En menos de 48 horas tu clínica dental de Zaragoza puede estar completamente operativa. Nuestro equipo gestiona toda la configuración.' },
    { q: '¿Qué pasa si un paciente quiere hablar con una persona real?', a: 'La IA detecta cuándo una consulta requiere atención humana y deriva automáticamente al equipo de la clínica.' },
    { q: '¿Cumple con el RGPD para datos de pacientes dentales en Zaragoza?', a: 'Sí. ClinicNova gestiona consentimientos automáticamente, cifra todos los datos y cumple con la normativa RGPD para datos de salud.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Zaragoza hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateZaragozaLocalLandingSchema,
  generateLocalBusinessSchema: generateZaragozaLocalBusinessSchema,
  heroImageQuery: 'modern dental clinic interior bright white clean professional dental chair panoramic window Zaragoza Basilica del Pilar view natural light minimalist luxury design',
  problemImageQuery: 'stressed dental clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk healthcare administration problem Zaragoza office',
  articleTags: ['Clínica dental','Software dental','WhatsApp','Automatización'],
};

export default function ZaragozaPage() { return <LocalLandingPage config={config} />; }