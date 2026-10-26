import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateMalagaMedicaLocalLandingSchema, generateMalagaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Málaga', region: 'Andalucía', slug: 'software-gestion-clinica-medica-malaga',
  metaTitle: 'Software Gestion Clinica Medica Málaga | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Málaga con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Málaga, WhatsApp automatizado consulta médica Málaga, recordatorios citas médicas Málaga',
  latitude: 36.7213, longitude: -4.4214,
  heroBadge: 'Software para Clínicas Médicas de Málaga', heroTitle: 'Automatiza tu clínica médica en Málaga con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Málaga. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Málaga pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Málaga con 28 citas diarias y un 18% de ausencias pierde más de 140.000 euros anuales. Automatiza y recupera esos ingresos.',
  problemItems: ['18% de ausencias en clínicas de Málaga','2-4 horas diarias en comunicaciones','Instrucciones pre-consulta ignoradas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Málaga', desc: 'Atiende pacientes 24/7 por WhatsApp sin intervención del equipo.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa para el 95% de confirmaciones.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática para cada tipo de consulta.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones y salud preventiva automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Sincronización Google Calendar.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento para datos de salud.' }],
  testimonials: [{ name: 'Dr. Pablo Alarcón', role: 'Director, Centro Médico Alarcón — Málaga', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Malaga%20background%20headshot&width=80&height=80&seq=med-mal01&orientation=squarish', text: 'En Málaga capital la competencia es intensa. ClinicNova nos ha dado una ventaja competitiva enorme con la atención automatizada.', rating: 5 },{ name: 'Dra. Marina Luque', role: 'Directora, Clínica Médica Luque — Málaga', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Malaga%20background%20headshot&width=80&height=80&seq=med-mal02&orientation=squarish', text: 'Los pacientes de la Costa del Sol valoran la inmediatez. Con ClinicNova respondemos al instante aunque estemos en consulta.', rating: 5 }],
  faqs: [{ q: '¿Funciona para clínicas de la Costa del Sol?', a: 'Sí. ClinicNova funciona perfectamente tanto en Málaga capital como en municipios de la Costa del Sol.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Málaga hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito.',
  generateLandingSchema: generateMalagaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateMalagaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Malaga interior bright clean professional Mediterranean sea view natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Malaga healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function MalagaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }