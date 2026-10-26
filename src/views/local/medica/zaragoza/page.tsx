import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateZaragozaMedicaLocalLandingSchema, generateZaragozaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Zaragoza', region: 'Aragón', slug: 'software-gestion-clinica-medica-zaragoza',
  metaTitle: 'Software Gestion Clinica Medica Zaragoza | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Zaragoza con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Zaragoza, WhatsApp automatizado consulta médica Zaragoza, recordatorios citas médicas Zaragoza',
  latitude: 41.6488, longitude: -0.8891,
  heroBadge: 'Software para Clínicas Médicas de Zaragoza', heroTitle: 'Automatiza tu clínica médica en Zaragoza con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Zaragoza. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Zaragoza pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Zaragoza con 28 citas diarias y un 18% de ausencias pierde más de 140.000 euros anuales.',
  problemItems: ['18% de ausencias en clínicas de Zaragoza','Horas diarias en llamadas','Instrucciones pre-consulta ignoradas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Zaragoza', desc: 'Atiende pacientes 24/7 por WhatsApp.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia para 95% de confirmaciones.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática para cada consulta.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Sincronización Google Calendar.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. Fernando Baselga', role: 'Director, Centro Médico Baselga — Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Zaragoza%20background%20headshot&width=80&height=80&seq=med-zgz01&orientation=squarish', text: 'En Zaragoza, ClinicNova nos ha permitido automatizar toda la comunicación con pacientes. Las ausencias bajaron al 5% en dos meses.', rating: 5 },{ name: 'Dra. Lucía Aznar', role: 'Directora, Clínica Médica Aznar — Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Zaragoza%20background%20headshot&width=80&height=80&seq=med-zgz02&orientation=squarish', text: 'La automatización de instrucciones pre-consulta es lo mejor. Los pacientes llegan preparados y ahorramos tiempo en cada visita.', rating: 5 }],
  faqs: [{ q: '¿ClinicNova tiene soporte en Zaragoza?', a: 'Sí. Ofrecemos soporte prioritario y formación completa para clínicas de Zaragoza y Aragón.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Zaragoza hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito.',
  generateLandingSchema: generateZaragozaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateZaragozaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Zaragoza interior bright clean professional Basilica Pilar view natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Zaragoza healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function ZaragozaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }