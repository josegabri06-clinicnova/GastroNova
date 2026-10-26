import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateAlicanteMedicaLocalLandingSchema, generateAlicanteMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Alicante', region: 'Comunidad Valenciana', slug: 'software-gestion-clinica-medica-alicante',
  metaTitle: 'Software Gestion Clinica Medica Alicante | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Alicante con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Alicante, WhatsApp automatizado consulta médica Alicante, recordatorios citas médicas Alicante',
  latitude: 38.3452, longitude: -0.481,
  heroBadge: 'Software para Clínicas Médicas de Alicante', heroTitle: 'Automatiza tu clínica médica en Alicante con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Alicante. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Alicante pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Alicante con 25 citas diarias y un 18% de ausencias pierde más de 120.000 euros anuales.',
  problemItems: ['18% de ausencias en clínicas de Alicante','2-4 horas diarias en llamadas','Instrucciones pre-consulta ignoradas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Alicante', desc: 'Atiende pacientes 24/7 por WhatsApp.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa para 95% de confirmaciones.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática para cada consulta.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Sincronización Google Calendar.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. José Miguel Peral', role: 'Director, Centro Médico Peral — Alicante', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Alicante%20background%20headshot&width=80&height=80&seq=med-ali01&orientation=squarish', text: 'En Alicante tenemos pacientes internacionales y nacionales. ClinicNova gestiona las comunicaciones en castellano de forma impecable.', rating: 5 },{ name: 'Dra. María Teresa Rico', role: 'Directora, Clínica Médica Rico — Alicante', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Alicante%20background%20headshot&width=80&height=80&seq=med-ali02&orientation=squarish', text: 'Muchos pacientes mayores en Alicante. Con ClinicNova reciben recordatorios por WhatsApp que les resultan muy cómodos.', rating: 5 }],
  faqs: [{ q: '¿Funciona para pacientes internacionales en Alicante?', a: 'Sí. ClinicNova se comunica en castellano por defecto, ideal para la diversidad de pacientes en Alicante.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Alicante hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia.',
  generateLandingSchema: generateAlicanteMedicaLocalLandingSchema, generateLocalBusinessSchema: generateAlicanteMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Alicante interior bright clean professional Mediterranean sea view natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Alicante healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function AlicanteMedicaPage() { return <LocalMedicaLandingPage config={config} />; }