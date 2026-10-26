import LocalEsteticaLandingPage from '../../components/LocalEsteticaLandingPage';
import { type EsteticaCityConfig } from '../../components/LocalEsteticaLandingPage';
import { generateZaragozaEsteticaLocalLandingSchema, generateZaragozaEsteticaLocalBusinessSchema } from '@/utils/seo';

const config: EsteticaCityConfig = {
  city: 'Zaragoza', region: 'Aragón', slug: 'software-gestion-clinica-estetica-zaragoza',
  metaTitle: 'Software Gestion Clinica Estetica Zaragoza | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas estéticas en Zaragoza con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica estética Zaragoza, WhatsApp automatizado clínica estética Zaragoza, fidelización pacientes estética Zaragoza, IA clínica estética Zaragoza, gestión citas estética Zaragoza',
  latitude: 41.6488, longitude: -0.8891,
  heroBadge: 'Software para Clínicas Estéticas de Zaragoza',
  heroTitle: 'Automatiza tu clínica estética en Zaragoza con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética de Zaragoza. Aumenta la retención de pacientes un 71%, optimiza tu agenda y fideliza sin contratar más personal.',
  stats: [{ value: '34%', label: 'Más ocupación de agenda', icon: 'ri-calendar-check-line' },{ value: '71%', label: 'Tasa de retorno pacientes', icon: 'ri-user-heart-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica estética en Zaragoza pierde pacientes por falta de seguimiento?',
  problemParagraph: 'Una clínica estética media en Zaragoza con 20 citas diarias y una tasa de retorno del 45% pierde más de 120.000 euros anuales en pacientes que no vuelven. A esto se suma el tiempo de gestión manual de comunicaciones.',
  problemItems: ['El 55% de los pacientes de estética no vuelven por falta de seguimiento','2-4 horas diarias de gestión manual de comunicaciones','Instrucciones pre y post tratamiento olvidadas','WhatsApp sin respuesta fuera del horario de la clínica'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas estéticas de Zaragoza', desc: 'Responde consultas, agenda citas y envía recordatorios automáticos. Tu clínica estética de Zaragoza atiende 24/7 sin intervención.' },
    { icon: 'ri-send-plane-line', color: 'bg-violet-50 text-violet-600', title: 'Instrucciones pre y post tratamiento automáticas', desc: 'Envío automático de preparación y cuidados posteriores. Menos llamadas, pacientes mejor preparados.' },
    { icon: 'ri-calendar-2-line', color: 'bg-pink-50 text-pink-600', title: 'Optimización de agenda para tratamientos variables', desc: 'La IA aprende la duración real de cada tratamiento y optimiza el calendario para máxima ocupación.' },
    { icon: 'ri-vip-crown-line', color: 'bg-amber-50 text-amber-600', title: 'Experiencia VIP para pacientes de estética de Zaragoza', desc: 'Comunicaciones personalizadas, seguimientos post-tratamiento y propuestas de próximas sesiones.' },
    { icon: 'ri-list-check-3', color: 'bg-rose-50 text-rose-600', title: 'Gestión de listas de espera', desc: 'Cuando se cancela una cita, el sistema rellena el hueco automáticamente con pacientes en lista de espera.' },
    { icon: 'ri-shield-check-line', color: 'bg-teal-50 text-teal-600', title: 'Privacidad y discreción garantizada', desc: 'Cumplimiento RGPD completo. Consentimientos automáticos y cifrado de comunicaciones.' },
  ],
  testimonials: [
    { name: 'Dra. Elena Sancho', role: 'Directora, Centro Estético Sancho — Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical%20Zaragoza&width=80&height=80&seq=est-zgz01&orientation=squarish', text: 'Desde que implementamos ClinicNova, la tasa de retorno subió del 42% al 68%. Los pacientes reciben seguimiento automático y vuelven solos.', rating: 5 },
    { name: 'Dra. Marta Lázaro', role: 'Propietaria, Clínica Estética Lázaro — Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center%20headshot&width=80&height=80&seq=est-zgz02&orientation=squarish', text: 'Las instrucciones automáticas de tratamiento son un cambio brutal. Los pacientes llegan preparados y las complicaciones han bajado mucho.', rating: 5 },
    { name: 'Dr. Javier Gracia', role: 'Director, Clínica Estética Gracia — Zaragoza', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical&width=80&height=80&seq=est-zgz03&orientation=squarish', text: 'La gestión de listas de espera es increíble. Nuestra ocupación pasó del 70% al 92% en tres meses.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova gestiona tratamientos de duración variable en Zaragoza?', a: 'Sí. La IA aprende la duración real de cada tratamiento y optimiza el calendario automáticamente.' },
    { q: '¿Puedo personalizar las instrucciones en mi clínica estética de Zaragoza?', a: 'Sí, completamente. Configuras las instrucciones para cada tipo de tratamiento.' },
    { q: '¿Es discreto para pacientes de clínicas estéticas en Zaragoza?', a: 'Sí. Las comunicaciones son personalizadas y discretas, sin mencionar el tipo de tratamiento en mensajes visibles.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica estética en Zaragoza hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateZaragozaEsteticaLocalLandingSchema,
  generateLocalBusinessSchema: generateZaragozaEsteticaLocalBusinessSchema,
  heroImageQuery: 'luxury aesthetic clinic interior elegant white rose gold decor treatment room professional beauty medical center soft lighting minimalist design high end Zaragoza',
  problemImageQuery: 'stressed aesthetic clinic receptionist overwhelmed phone calls paperwork busy front desk messy desk healthcare administration Zaragoza office problem',
  articleTags: ['Clínica estética','IA','Automatización','WhatsApp Business'],
};

export default function ZaragozaEsteticaPage() { return <LocalEsteticaLandingPage config={config} />; }