import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateBarcelonaMedicaLocalLandingSchema, generateBarcelonaMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = {
  city: 'Barcelona', region: 'Cataluña', slug: 'software-gestion-clinica-medica-barcelona',
  metaTitle: 'Software Gestion Clinica Medica Barcelona | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Barcelona con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica médica Barcelona, WhatsApp automatizado consulta médica Barcelona, recordatorios citas médicas Barcelona, IA consulta médica Barcelona',
  latitude: 41.3851, longitude: 2.1734,
  heroBadge: 'Software para Clínicas Médicas de Barcelona', heroTitle: 'Automatiza tu clínica médica en Barcelona y alcanza el', heroHighlight: '95% de confirmaciones',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta privada de Barcelona. Reduce ausencias un 70% y atiende pacientes 24/7.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Barcelona pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica privada media en Barcelona con 35 citas diarias y un 18% de ausencias pierde más de 180.000 euros anuales en consultas vacías y tiempo administrativo.',
  problemItems: ['18% de ausencias en clínicas médicas de Barcelona','2-4 horas diarias gestionando comunicaciones','Instrucciones pre-consulta ignoradas','Pacientes que no vuelven por falta de seguimiento'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Barcelona', desc: 'Responde consultas, agenda citas y envía recordatorios. Tu clínica de Barcelona atiende 24/7.' },
    { icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios en 4 momentos', desc: 'Estrategia de recordatorios que lleva la confirmación al 95%.' },
    { icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Envío automático de preparación para cada tipo de consulta médica.' },
    { icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Recordatorios de revisiones y salud preventiva automatizados.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda', desc: 'Sincronización con Google Calendar. Pacientes confirman solos.' },
    { icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad y RGPD', desc: 'Cumplimiento normativo para datos de salud.' },
  ],
  testimonials: [
    { name: 'Dr. Marc Pujol', role: 'Director, Centre Mèdic Pujol — Barcelona', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Barcelona%20background%20headshot&width=80&height=80&seq=med-bcn01&orientation=squarish', text: 'En Barcelona la competencia médica es alta. ClinicNova nos ha permitido destacar con una atención automatizada de primer nivel.', rating: 5 },
    { name: 'Dra. Núria Ferrer', role: 'Directora, Clínica Mèdica Ferrer — Barcelona', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Barcelona%20background%20headshot&width=80&height=80&seq=med-bcn02&orientation=squarish', text: 'El primer mes ya notamos el cambio. Las confirmaciones subieron al 93% y el equipo dejó de hacer llamadas.', rating: 5 },
    { name: 'Dr. Jordi Soler', role: 'Director, Consulta Mèdica Soler — Barcelona', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20confident%20smile%20medical%20office%20Barcelona%20background%20headshot&width=80&height=80&seq=med-bcn03&orientation=squarish', text: 'La automatización de instrucciones pre-consulta ahorra tiempo en cada visita. Los pacientes llegan preparados.', rating: 5 },
  ],
  faqs: [{ q: '¿ClinicNova funciona en catalán para pacientes de Barcelona?', a: 'Sí. ClinicNova puede comunicarse en catalán y castellano según la preferencia de cada paciente.' },{ q: '¿Cumple con la normativa de datos médicos en Barcelona?', a: 'Sí. Cumplimiento RGPD completo para datos de salud con cifrado de comunicaciones.' },{ q: '¿Se integra con el sistema sanitario catalán?', a: 'ClinicNova se integra con Google Calendar y cualquier gestor con exportación iCal, independientemente del sistema sanitario.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Barcelona hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateBarcelonaMedicaLocalLandingSchema, generateLocalBusinessSchema: generateBarcelonaMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Barcelona interior bright clean professional consultation room Sagrada Familia view natural light minimalist healthcare design',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Barcelona healthcare administration problem messy desk',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function BarcelonaMedicaPage() { return <LocalMedicaLandingPage config={config} />; }