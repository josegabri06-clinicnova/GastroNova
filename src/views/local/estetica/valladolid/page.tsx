import LocalEsteticaLandingPage from '../../components/LocalEsteticaLandingPage';
import { type EsteticaCityConfig } from '../../components/LocalEsteticaLandingPage';
import { generateValladolidEsteticaLocalLandingSchema, generateValladolidEsteticaLocalBusinessSchema } from '@/utils/seo';

const config: EsteticaCityConfig = {
  city: 'Valladolid', region: 'Castilla y León', slug: 'software-gestion-clinica-estetica-valladolid',
  metaTitle: 'Software Gestion Clinica Estetica Valladolid | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas estéticas en Valladolid con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica estética Valladolid, WhatsApp automatizado clínica estética Valladolid, fidelización pacientes estética Valladolid, IA clínica estética Valladolid',
  latitude: 41.6523, longitude: -4.7245,
  heroBadge: 'Software para Clínicas Estéticas de Valladolid',
  heroTitle: 'Automatiza tu clínica estética en Valladolid con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética de Valladolid. Aumenta la retención un 71% y optimiza tu agenda.',
  stats: [{ value: '34%', label: 'Más ocupación de agenda', icon: 'ri-calendar-check-line' },{ value: '71%', label: 'Tasa de retorno pacientes', icon: 'ri-user-heart-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica estética en Valladolid pierde pacientes por falta de seguimiento?',
  problemParagraph: 'Una clínica estética media en Valladolid con 16 citas diarias y una tasa de retorno del 45% pierde más de 85.000 euros anuales en pacientes que no vuelven.',
  problemItems: ['El 55% de los pacientes de estética no vuelven','2-4 horas diarias de gestión manual','Instrucciones pre y post tratamiento olvidadas','WhatsApp sin respuesta fuera del horario'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas estéticas de Valladolid', desc: 'Responde consultas, agenda citas y envía recordatorios. Tu clínica de Valladolid atiende 24/7.' },
    { icon: 'ri-send-plane-line', color: 'bg-violet-50 text-violet-600', title: 'Instrucciones pre y post tratamiento', desc: 'Envío automático de preparación y cuidados posteriores.' },
    { icon: 'ri-calendar-2-line', color: 'bg-pink-50 text-pink-600', title: 'Optimización de agenda', desc: 'La IA optimiza el calendario para máxima ocupación.' },
    { icon: 'ri-vip-crown-line', color: 'bg-amber-50 text-amber-600', title: 'Experiencia VIP para Valladolid', desc: 'Comunicaciones personalizadas y propuestas de próximas sesiones.' },
    { icon: 'ri-list-check-3', color: 'bg-rose-50 text-rose-600', title: 'Gestión de listas de espera', desc: 'Rellena huecos automáticamente con pacientes en espera.' },
    { icon: 'ri-shield-check-line', color: 'bg-teal-50 text-teal-600', title: 'Privacidad garantizada', desc: 'Cumplimiento RGPD completo con cifrado de comunicaciones.' },
  ],
  testimonials: [
    { name: 'Dra. Rosa María Vega', role: 'Directora, Centro Estético Vega — Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical&width=80&height=80&seq=est-val01&orientation=squarish', text: 'ClinicNova ha transformado nuestra clínica estética en Valladolid. La tasa de retorno subió al 69% y las ausencias bajaron drásticamente.', rating: 5 },
    { name: 'Dr. Ángel Prieto', role: 'Propietario, Clínica Estética Prieto — Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical&width=80&height=80&seq=est-val02&orientation=squarish', text: 'Lo mejor es la automatización de recordatorios. Los pacientes confirman solos y el equipo ya no pierde tiempo en llamadas.', rating: 5 },
    { name: 'Dra. Nuria Castellanos', role: 'Directora, Estética Castellanos — Valladolid', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center&width=80&height=80&seq=est-val03&orientation=squarish', text: 'La gestión de listas de espera nos ha permitido alcanzar el 91% de ocupación. Un sueño hecho realidad.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova funciona en clínicas estéticas de Valladolid?', a: 'Sí. Tenemos clínicas estéticas en Valladolid usando ClinicNova con resultados excelentes. Pruébalo gratis 14 días.' },
    { q: '¿Puedo personalizar las instrucciones de tratamiento en Valladolid?', a: 'Sí, completamente. Configuras las instrucciones para cada tipo de tratamiento de tu clínica.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica estética en Valladolid hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateValladolidEsteticaLocalLandingSchema,
  generateLocalBusinessSchema: generateValladolidEsteticaLocalBusinessSchema,
  heroImageQuery: 'luxury aesthetic clinic interior elegant white decor Valladolid Spain Castilla Leon treatment room professional beauty medical center soft lighting high end',
  problemImageQuery: 'stressed aesthetic clinic receptionist overwhelmed phone calls Valladolid clinic healthcare problem messy desk',
  articleTags: ['Clínica estética','IA','Automatización','WhatsApp Business'],
};

export default function ValladolidEsteticaPage() { return <LocalEsteticaLandingPage config={config} />; }