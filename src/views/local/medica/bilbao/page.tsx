import LocalMedicaLandingPage from '../../components/LocalMedicaLandingPage';
import { type MedicaCityConfig } from '../../components/LocalMedicaLandingPage';
import { generateBilbaoMedicaLocalLandingSchema, generateBilbaoMedicaLocalBusinessSchema } from '@/utils/seo';
const config: MedicaCityConfig = { city: 'Bilbao', region: 'País Vasco', slug: 'software-gestion-clinica-medica-bilbao',
  metaTitle: 'Software Gestion Clinica Medica Bilbao | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas médicas privadas en Bilbao con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones.',
  metaKeywords: 'software gestión clínica médica Bilbao, WhatsApp automatizado consulta médica Bilbao, recordatorios citas médicas Bilbao, IA consulta médica Bilbao',
  latitude: 43.263, longitude: -2.935,
  heroBadge: 'Software para Clínicas Médicas de Bilbao', heroTitle: 'Automatiza tu clínica médica en Bilbao con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, recordatorios e instrucciones médicas en tu consulta de Bilbao. Reduce ausencias un 70%.',
  stats: [{ value: '95%', label: 'Tasa de confirmación', icon: 'ri-checkbox-circle-line' },{ value: '-70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '24/7', label: 'Atención a pacientes', icon: 'ri-robot-line' },{ value: '2h', label: 'Tiempo de configuración', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica médica en Bilbao pierde pacientes por gestión manual?',
  problemParagraph: 'Una clínica médica en Bilbao con 28 citas diarias y un 18% de ausencias pierde más de 140.000 euros anuales.',
  problemItems: ['18% de ausencias en clínicas de Bilbao','Horas diarias perdidas en llamadas','Instrucciones pre-consulta ignoradas'],
  features: [{ icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para Bilbao', desc: 'Atiende pacientes 24/7 por WhatsApp sin intervención.' },{ icon: 'ri-notification-3-line', color: 'bg-sky-50 text-sky-600', title: 'Recordatorios automáticos', desc: 'Estrategia multicapa para el 95% de confirmaciones.' },{ icon: 'ri-file-list-3-line', color: 'bg-indigo-50 text-indigo-600', title: 'Instrucciones pre-consulta', desc: 'Preparación automática para cada consulta.' },{ icon: 'ri-user-follow-line', color: 'bg-teal-50 text-teal-600', title: 'Seguimiento post-consulta', desc: 'Revisiones automatizadas.' },{ icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión de agenda', desc: 'Sincronización Google Calendar.' },{ icon: 'ri-lock-password-line', color: 'bg-rose-50 text-rose-600', title: 'Seguridad RGPD', desc: 'Cumplimiento datos de salud.' }],
  testimonials: [{ name: 'Dr. Iñaki Zubizarreta', role: 'Director, Centro Médico Zubizarreta — Bilbao', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Bilbao%20background%20headshot&width=80&height=80&seq=med-bil01&orientation=squarish', text: 'En Bilbao los pacientes valoran la eficiencia. ClinicNova nos permite ofrecer una atención médica automatizada de primer nivel.', rating: 5 },{ name: 'Dra. Amaia Etxebarria', role: 'Directora, Clínica Médica Etxebarria — Bilbao', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20doctor%20portrait%20white%20coat%20stethoscope%20confident%20smile%20medical%20clinic%20Bilbao%20background%20headshot&width=80&height=80&seq=med-bil02&orientation=squarish', text: 'El euskera es importante para muchos pacientes. ClinicNova permite configurar mensajes en ambos idiomas.', rating: 5 }],
  faqs: [{ q: '¿ClinicNova puede comunicarse en euskera en Bilbao?', a: 'Sí. Puedes configurar los mensajes automáticos en euskera y castellano para adaptarte a las preferencias de cada paciente.' }],
  ctaTitle: 'Empieza a automatizar tu clínica médica en Bilbao hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito.',
  generateLandingSchema: generateBilbaoMedicaLocalLandingSchema, generateLocalBusinessSchema: generateBilbaoMedicaLocalBusinessSchema,
  heroImageQuery: 'modern private medical clinic Bilbao interior bright clean professional Guggenheim view natural light minimalist healthcare design Basque Country',
  problemImageQuery: 'stressed medical clinic receptionist overwhelmed phone calls Bilbao healthcare problem',
  articleTags: ['Recordatorios','Clínica médica','Estrategia','Automatización'],
};
export default function BilbaoMedicaPage() { return <LocalMedicaLandingPage config={config} />; }