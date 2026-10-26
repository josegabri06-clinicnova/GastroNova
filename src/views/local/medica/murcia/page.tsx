import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateMurciaMedicaLocalLandingSchema, generateMurciaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Murcia', region: 'Región de Murcia', slug: 'software-gestion-clinica-medica-murcia',
  metaTitle: 'Software Gestion Clinica Medica Murcia | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Murcia con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Murcia, WhatsApp automatizado consulta médica Murcia, recordatorios citas médicas Murcia',
  latitude: 37.9922, longitude: -1.1307,
  heroBadge: 'Software para Clínicas Médicas de Murcia', heroTitle: 'Automatiza tu clínica médica en Murcia con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Murcia. Con soporte presencial. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Murcia pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Murcia con 25 citas diarias y un 18% de ausencias pierde más de 120.000 euros anuales. ClinicNova tiene sede en Murcia con soporte presencial.',
  problemItems: ['18% de ausencias en clínicas de Murcia','Horas diarias en llamadas','Soporte cercano disponible'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Murcia', desc: 'Atiende pacientes 24/7 con soporte presencial en Murcia.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa para 95% de confirmaciones.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Google Calendar sync.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. Juan Carlos Marín', role: 'Director, Centro Médico Marín — Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Murcia%20background%20headshot&width=80&height=80&seq=med-mur01&orientation=squarish', text: 'Tener el soporte de ClinicNova aquí en Murcia es una ventaja enorme. Vinieron a formar al equipo en persona y en 48h estábamos operativos.', rating: 5 },{ name: 'Dra. Consuelo Pérez', role: 'Directora, Clínica Médica Pérez — Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Murcia%20background%20headshot&width=80&height=80&seq=med-mur02&orientation=squarish', text: 'Ser de Murcia como ClinicNova nos da confianza. Además, el sistema funciona de maravilla. Confirmaciones al 94%.', rating: 5 }],
  faqs: [{ q: '¿ClinicNova ofrece soporte presencial en Murcia?', a: 'Sí. Al tener sede en Murcia, ofrecemos soporte presencial y formación in-situ para clínicas de la Región de Murcia.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Murcia hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Soporte presencial en Murcia.',
  generateLandingSchema: generateMurciaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateMurciaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Murcia interior bright clean professional Mediterranean architecture natural light minimalist healthcare design Spain',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Murcia healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function MurciaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }