import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateValladolidMedicaLocalLandingSchema, generateValladolidMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Valladolid', region: 'Castilla y León', slug: 'software-gestion-clinica-medica-valladolid',
  metaTitle: 'Software Gestion Clinica Medica Valladolid | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Valladolid con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Valladolid, WhatsApp automatizado consulta médica Valladolid, recordatorios citas médicas Valladolid',
  latitude: 41.6523, longitude: -4.7245,
  heroBadge: 'Software para Clínicas Médicas de Valladolid', heroTitle: 'Automatiza tu clínica médica en Valladolid con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Valladolid. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Valladolid pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Valladolid con 22 citas diarias y un 18% de ausencias pierde más de 100.000 euros anuales.',
  problemItems: ['18% de ausencias en clínicas de Valladolid','Horas diarias en llamadas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Valladolid', desc: 'Atiende pacientes 24/7.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Google Calendar sync.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. Ángel Matilla', role: 'Director, Centro Médico Matilla — Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Valladolid%20background%20headshot&width=80&height=80&seq=med-vll01&orientation=squarish', text: 'En Valladolid nos conocemos todos. ClinicNova nos ha ayudado a profesionalizar la atención sin perder la cercanía.', rating: 5 }],
  faqs: [{ q: '¿ClinicNova funciona para clínicas de Castilla y León?', a: 'Sí. ClinicNova funciona en toda España. Ofrecemos soporte remoto completo para Valladolid y toda Castilla y León.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Valladolid hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito.',
  generateLandingSchema: generateValladolidMedicaLocalLandingSchema, generateLocalBusinessSchema: generateValladolidMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Valladolid interior bright clean professional Castilla Leon architecture natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Valladolid healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function ValladolidMedicaPage() { return <LocalMedicaLandingPage config={config} />; }