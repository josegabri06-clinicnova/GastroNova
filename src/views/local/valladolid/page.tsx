import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import { generateValladolidLocalLandingSchema, generateValladolidLocalBusinessSchema } from '@/utils/seo';

const config: CityConfig = {
  city: 'Valladolid', region: 'Castilla y León', slug: 'software-gestion-clinica-dental-valladolid',
  metaTitle: 'Software Gestion Clinica Dental Valladolid | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas dentales en Valladolid con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica dental Valladolid, WhatsApp automatizado clínica dental Valladolid, recordatorios citas dentales Valladolid, IA clínica dental Valladolid',
  latitude: 41.6523, longitude: -4.7245,
  heroBadge: 'Software para Clínicas Dentales de Valladolid',
  heroTitle: 'Automatiza tu clínica dental en Valladolid con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Valladolid. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos.',
  stats: [{ value: '70%', label: 'Reducción de ausencias', icon: 'ri-calendar-check-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '+28%', label: 'Aumento de facturación', icon: 'ri-line-chart-line' }],
  problemTitle: '¿Tu clínica dental en Valladolid pierde dinero por ausencias y gestión manual?',
  problemParagraph: 'Una clínica dental media en Valladolid con 25 citas diarias y un 18% de ausencias pierde más de 110.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas y gestión de WhatsApp.',
  problemItems: ['Entre el 15% y el 25% de las citas no se presentan en clínicas de Valladolid','2-4 horas diarias de gestión manual','Pacientes que no vuelven por falta de seguimiento','WhatsApp sin respuesta fuera del horario'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas dentales de Valladolid', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos. Tu clínica de Valladolid atiende 24/7.' },
    { icon: 'ri-calendar-2-line', color: 'bg-emerald-50 text-emerald-600', title: 'Gestión inteligente de agenda', desc: 'Sincronización con Google Calendar. Pacientes confirman, cancelan o reprograman solos.' },
    { icon: 'ri-notification-3-line', color: 'bg-teal-50 text-teal-600', title: 'Recordatorios automáticos', desc: 'Recordatorios en 3 momentos clave. Reduce ausencias hasta un 70%.' },
    { icon: 'ri-user-heart-line', color: 'bg-cyan-50 text-cyan-600', title: 'Fidelización de pacientes', desc: 'Seguimientos automáticos y recordatorios de revisiones periódicas.' },
    { icon: 'ri-bar-chart-2-line', color: 'bg-sky-50 text-sky-600', title: 'Panel de control', desc: 'Visualiza métricas clave de tu clínica dental en tiempo real.' },
    { icon: 'ri-shield-check-line', color: 'bg-indigo-50 text-indigo-600', title: 'Cumplimiento RGPD', desc: 'Consentimientos automáticos y cifrado de datos de pacientes incluido.' },
  ],
  testimonials: [
    { name: 'Dr. Alberto Delgado', role: 'Director, Clínica Dental Delgado — Centro, Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=val-d01&orientation=squarish', text: 'En solo un mes con ClinicNova, las ausencias pasaron del 21% al 5%. Mis pacientes de Valladolid confirman solos por WhatsApp y el equipo respira.', rating: 5 },
    { name: 'Dra. Cristina Hernández', role: 'Propietaria, Clínica Dental Hernández — Parquesol, Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=val-d02&orientation=squarish', text: 'Lo mejor es que no tuvimos que cambiar nada. ClinicNova se integró con nuestro gestor actual en horas. El ROI fue inmediato.', rating: 5 },
    { name: 'Dr. Luis Miguel Pardo', role: 'Director, Dental Pardo — Rondilla, Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic&width=80&height=80&seq=val-d03&orientation=squarish', text: 'La automatización de recordatorios nos ha permitido dejar de hacer llamadas. Ahora el equipo se centra en atender a los pacientes.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova funciona bien en clínicas dentales de Valladolid?', a: 'Sí. Tenemos varias clínicas en Valladolid usando ClinicNova con excelentes resultados. La prueba gratuita te permite comprobarlo sin riesgo.' },
    { q: '¿Ofrecen soporte y formación en Valladolid?', a: 'Sí. Ofrecemos formación remota completa y soporte prioritario para todas las clínicas de Valladolid y Castilla y León.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Valladolid hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateValladolidLocalLandingSchema,
  generateLocalBusinessSchema: generateValladolidLocalBusinessSchema,
  heroImageQuery: 'modern dental clinic interior bright white clean professional Valladolid Spain Castilla y Leon architecture dental chair natural light minimalist design',
  problemImageQuery: 'stressed dental clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk Valladolid clinic healthcare problem',
  articleTags: ['Clínica dental','Software dental','WhatsApp','Automatización'],
};

export default function ValladolidPage() { return <LocalLandingPage config={config} />; }