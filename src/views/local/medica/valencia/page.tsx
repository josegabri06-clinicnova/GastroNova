import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateValenciaMedicaLocalLandingSchema, generateValenciaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = {
  city: 'Valencia', region: 'Comunidad Valenciana', slug: 'software-gestion-clinica-medica-valencia',
  metaTitle: 'Software Gestion Clinica Medica Valencia | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Valencia con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica médica Valencia, WhatsApp automatizado consulta médica Valencia, recordatorios citas médicas Valencia, IA consulta médica Valencia',
  latitude: 39.4699, longitude: -0.3763,
  heroBadge: 'Software para Clínicas Médicas de Valencia', heroTitle: 'Automatiza tu clínica médica en Valencia y alcanza el', heroHighlight: '95% de confirmaciones',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta privada de Valencia. Reduce ausencias un 70% y atiende pacientes 24/7.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Valencia pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica privada media en Valencia con 30 citas diarias y un 18% de ausencias pierde más de 150.000 euros anuales en consultas vacías.',
  problemItems: ['18% de ausencias en clínicas médicas de Valencia','2-4 horas diarias en comunicaciones','Instrucciones pre-consulta ignoradas','Falta de seguimiento a pacientes'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Valencia', desc: 'Responde consultas, agenda citas y envía recordatorios. Tu clínica de Valencia atiende 24/7.' },
    { icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios multicapa', desc: 'Estrategia en 4 momentos para alcanzar el 95% de confirmaciones.' },
    { icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Envío automático de preparación para cada tipo de consulta.' },
    { icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones y salud preventiva automatizadas.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Sincronización con Google Calendar y confirmación automática.' },
    { icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento normativo para datos de salud.' },
  ],
  testimonials: [
    { name: 'Dr. Vicente Blasco', role: 'Director, Centro Médico Blasco — Valencia', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Valencia%20background%20headshot&width=80&height=80&seq=med-val01&orientation=squarish', text: 'En solo un mes con ClinicNova, las confirmaciones pasaron del 78% al 94%. Una diferencia brutal en nuestra clínica de Valencia.', rating: 5 },
    { name: 'Dra. Amparo Gil', role: 'Directora, Clínica Médica Gil — Valencia', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Valencia%20background%20headshot&width=80&height=80&seq=med-val02&orientation=squarish', text: 'Mis recepcionistas han pasado de hacer 4 horas de llamadas a gestionar solo excepciones. El cambio es radical.', rating: 5 },
    { name: 'Dr. Enrique Solís', role: 'Director, Consulta Médica Solís — Valencia', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20confident%20smile%20medical%20office%20Valencia%20background%20headshot&width=80&height=80&seq=med-val03&orientation=squarish', text: 'Los pacientes de Valencia valoran la respuesta inmediata por WhatsApp. Hemos notado un aumento en la satisfacción.', rating: 5 },
  ],
  faqs: [{ q: '¿ClinicNova funciona para médicos de familia en Valencia?', a: 'Sí. ClinicNova se adapta a cualquier especialidad médica, desde medicina general hasta especialidades.' },{ q: '¿Cumple con el RGPD en la Comunidad Valenciana?', a: 'Sí, completamente. Gestionamos consentimientos y ciframos todos los datos de salud.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Valencia hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateValenciaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateValenciaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Valencia interior bright clean professional consultation room Ciudad Artes Ciencias view natural light minimalist healthcare',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Valencia healthcare administration problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function ValenciaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }