import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateGranadaMedicaLocalLandingSchema, generateGranadaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Granada', region: 'Andalucía', slug: 'software-gestion-clinica-medica-granada',
  metaTitle: 'Software Gestion Clinica Medica Granada | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Granada con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Granada, WhatsApp automatizado consulta médica Granada, recordatorios citas médicas Granada',
  latitude: 37.1773, longitude: -3.5986,
  heroBadge: 'Software para Clínicas Médicas de Granada', heroTitle: 'Automatiza tu clínica médica en Granada con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Granada. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Granada pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Granada con 25 citas diarias y un 18% de ausencias pierde más de 120.000 euros anuales.',
  problemItems: ['18% de ausencias en clínicas de Granada','Horas diarias perdidas en llamadas','Instrucciones ignoradas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Granada', desc: 'Atiende pacientes 24/7 por WhatsApp.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Google Calendar sync.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. Francisco Alhambra', role: 'Director, Centro Médico Alhambra — Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Granada%20background%20headshot&width=80&height=80&seq=med-gra01&orientation=squarish', text: 'Siendo una ciudad con mucha población estudiantil, los pacientes de Granada valoran mucho poder gestionar sus citas por WhatsApp.', rating: 5 },{ name: 'Dra. Inmaculada Nieves', role: 'Directora, Clínica Médica Nieves — Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Granada%20background%20headshot&width=80&height=80&seq=med-gra02&orientation=squarish', text: 'Desde que automatizamos, las confirmaciones subieron al 92% y el equipo dedica más tiempo a los pacientes.', rating: 5 }],
  faqs: [{ q: '¿Funciona para clínicas cercanas a la Universidad de Granada?', a: 'Sí. ClinicNova es ideal para el perfil de pacientes jóvenes y estudiantes que prefieren WhatsApp a las llamadas.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Granada hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito.',
  generateLandingSchema: generateGranadaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateGranadaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Granada interior bright clean professional Alhambra view Sierra Nevada natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Granada healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function GranadaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }