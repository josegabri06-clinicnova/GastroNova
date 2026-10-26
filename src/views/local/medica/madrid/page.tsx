import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateMadridMedicaLocalLandingSchema, generateMadridMedicaLocalBusinessSchema } from '@/utils/seo';

const config: MedicaCityConfig = {
  city: 'Madrid', region: 'Comunidad de Madrid', slug: 'software-gestion-clinica-medica-madrid',
  metaTitle: 'Software Gestion Clinica Medica Madrid | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Madrid con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica médica Madrid, WhatsApp automatizado consulta médica Madrid, recordatorios citas médicas Madrid, IA consulta médica Madrid, automatización clínica médica Madrid',
  latitude: 40.4168, longitude: -3.7038,
  heroBadge: 'Software para Clínicas Médicas de Madrid',
  heroTitle: 'Automatiza tu clínica médica en Madrid y alcanza el', heroHighlight: '95% de confirmaciones',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta privada de Madrid. Reduce ausencias un 70% y atiende pacientes 24/7 sin aumentar personal.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Madrid pierde pacientes y tiempo por gestión manual?',
  problemParagraph: 'Una clínica médica privada media en Madrid con 35 citas diarias y un 18% de ausencias pierde más de 180.000 euros anuales. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación y gestión de WhatsApp.',
  problemItems: ['18% de ausencias en clínicas médicas de Madrid sin automatización','2-4 horas diarias gestionando comunicaciones manualmente','Instrucciones pre-consulta mal comunicadas o ignoradas','Pacientes que no vuelven por falta de seguimiento médico'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para consultas médicas de Madrid', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos. Tu clínica médica de Madrid atiende 24/7 sin intervención.' },
    { icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios en 4 momentos clave', desc: 'Confirmación al agendar, 72h, 24h y 2h antes. La estrategia que lleva la tasa de confirmación al 95%.' },
    { icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta automáticas', desc: 'Envío automático de preparación para analíticas, ayuno, medicación a suspender según cada tipo de consulta.' },
    { icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta automatizado', desc: 'Recordatorios de revisiones, seguimiento de tratamientos y comunicaciones de salud preventiva.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda médica', desc: 'Sincronización con Google Calendar. Pacientes que confirman, cancelan o reprograman solos.' },
    { icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad y cumplimiento normativo', desc: 'Cumplimiento RGPD para datos de salud, cifrado de comunicaciones y registro de actividades.' },
  ],
  testimonials: [
    { name: 'Dr. Antonio Vega', role: 'Director, Centro Médico Vega — Madrid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20background%20headshot&width=80&height=80&seq=med-mad01&orientation=squarish', text: 'Antes teníamos un 18% de ausencias. Con ClinicNova bajamos al 4% en 6 semanas. El ROI fue inmediato en nuestra consulta médica de Madrid.', rating: 5 },
    { name: 'Dra. Isabel Torres', role: 'Directora, Clínica Médica Torres — Madrid', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20background%20headshot&width=80&height=80&seq=med-mad02&orientation=squarish', text: 'El primer mes ya recuperamos la inversión de todo el año. Los pacientes de Madrid valoran muchísimo la atención inmediata por WhatsApp.', rating: 5 },
    { name: 'Dr. Roberto Jiménez', role: 'Director, Consulta Médica Jiménez — Madrid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20confident%20smile%20medical%20office%20background%20headshot&width=80&height=80&seq=med-mad03&orientation=squarish', text: 'La automatización de instrucciones pre-consulta es espectacular. Los pacientes llegan preparados para analíticas y ahorramos tiempo en cada consulta.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova cumple con la normativa de datos médicos en Madrid?', a: 'Sí. ClinicNova cumple con el RGPD para datos de salud. Gestiona consentimientos, cifra comunicaciones y mantiene registro de actividades.' },
    { q: '¿Puedo configurar instrucciones para cada tipo de consulta médica?', a: 'Sí, completamente personalizable. Configuras instrucciones para analíticas, revisiones, primeras visitas y cada tipo de consulta.' },
    { q: '¿Funciona para consultas médicas con un solo médico en Madrid?', a: 'Sí. ClinicNova es igual de efectivo para una consulta individual que para un centro médico con varios especialistas.' },
    { q: '¿Qué pasa si un paciente tiene una urgencia médica?', a: 'El sistema detecta mensajes de urgencia y los deriva inmediatamente al médico con toda la información del paciente.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Madrid hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateMadridMedicaLocalLandingSchema,
  generateLocalBusinessSchema: generateMadridMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic interior bright clean professional consultation room doctor desk computer white walls natural light Madrid minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk Madrid healthcare administration problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};

export default function MadridMedicaPage() { return <LocalMedicaLandingPage config={config} />; }