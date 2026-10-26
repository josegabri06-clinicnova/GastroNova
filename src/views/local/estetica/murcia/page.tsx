import LocalEsteticaLandingPage from '../../components/LocalEsteticaLandingPage';
import { type EsteticaCityConfig } from '../../components/LocalEsteticaLandingPage';
import { generateMurciaEsteticaLocalLandingSchema, generateMurciaEsteticaLocalBusinessSchema } from '@/utils/seo';

const config: EsteticaCityConfig = {
  city: 'Murcia', region: 'Región de Murcia', slug: 'software-gestion-clinica-estetica-murcia',
  metaTitle: 'Software Gestion Clinica Estetica Murcia | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas estéticas en Murcia con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica estética Murcia, WhatsApp automatizado clínica estética Murcia, fidelización pacientes estética Murcia, IA clínica estética Murcia',
  latitude: 37.9922, longitude: -1.1307,
  heroBadge: 'Software para Clínicas Estéticas de Murcia',
  heroTitle: 'Automatiza tu clínica estética en Murcia con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética de Murcia. Aumenta la retención un 71% y optimiza tu agenda.',
  stats: [{ value: '34%', label: 'Más ocupación de agenda', icon: 'ri-calendar-check-line' },{ value: '71%', label: 'Tasa de retorno pacientes', icon: 'ri-user-heart-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica estética en Murcia pierde pacientes por falta de seguimiento?',
  problemParagraph: 'Una clínica estética media en Murcia con 18 citas diarias y una tasa de retorno del 45% pierde más de 100.000 euros anuales en pacientes que no vuelven.',
  problemItems: ['El 55% de los pacientes de estética no vuelven','2-4 horas diarias de gestión manual','Instrucciones pre y post tratamiento olvidadas','WhatsApp sin respuesta fuera del horario'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas estéticas de Murcia', desc: 'Responde consultas, agenda citas y envía recordatorios. Tu clínica de Murcia atiende 24/7.' },
    { icon: 'ri-send-plane-line', color: 'bg-violet-50 text-violet-600', title: 'Instrucciones pre y post tratamiento', desc: 'Envío automático de preparación y cuidados posteriores.' },
    { icon: 'ri-calendar-2-line', color: 'bg-pink-50 text-pink-600', title: 'Optimización de agenda', desc: 'La IA optimiza el calendario para máxima ocupación.' },
    { icon: 'ri-vip-crown-line', color: 'bg-amber-50 text-amber-600', title: 'Experiencia VIP para Murcia', desc: 'Comunicaciones personalizadas y propuestas de próximas sesiones.' },
    { icon: 'ri-list-check-3', color: 'bg-rose-50 text-rose-600', title: 'Gestión de listas de espera', desc: 'Rellena huecos automáticamente con pacientes en espera.' },
    { icon: 'ri-shield-check-line', color: 'bg-teal-50 text-teal-600', title: 'Privacidad garantizada', desc: 'Cumplimiento RGPD completo con cifrado de comunicaciones.' },
  ],
  testimonials: [
    { name: 'Dra. Lucía Marín', role: 'Directora, Centro Estético Marín — Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical&width=80&height=80&seq=est-mur01&orientation=squarish', text: 'Siendo de Murcia como ClinicNova, tenemos soporte cercano. La tasa de retorno subió del 43% al 70% en dos meses.', rating: 5 },
    { name: 'Dra. Pilar Hernández', role: 'Propietaria, Estética Hernández — Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center&width=80&height=80&seq=est-mur02&orientation=squarish', text: 'La automatización de instrucciones ha reducido las complicaciones post-tratamiento un 60%. Los pacientes están mucho más satisfechos.', rating: 5 },
    { name: 'Dr. Fernando López', role: 'Director, Clínica Estética López — Murcia', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical&width=80&height=80&seq=est-mur03&orientation=squarish', text: 'Las listas de espera automáticas nos han permitido llegar al 93% de ocupación. Algo impensable antes de ClinicNova.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova tiene soporte presencial en Murcia?', a: 'Sí. ClinicNova tiene su sede en Murcia, ofrecemos soporte prioritario y presencial para clínicas de la Región de Murcia.' },
    { q: '¿Funciona para centros de estética pequeños en Murcia?', a: 'Sí. ClinicNova se adapta a clínicas de cualquier tamaño, desde grandes centros hasta consultas boutique.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica estética en Murcia hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas. Soporte presencial en Murcia.',
  generateLandingSchema: generateMurciaEsteticaLocalLandingSchema,
  generateLocalBusinessSchema: generateMurciaEsteticaLocalBusinessSchema,
  heroImageQuery: 'luxury aesthetic clinic interior elegant white decor Murcia Spain Mediterranean style treatment room professional beauty medical center soft lighting high end',
  problemImageQuery: 'stressed aesthetic clinic receptionist overwhelmed phone calls Murcia clinic healthcare problem messy desk',
  articleTags: ['Clínica estética','IA','Automatización','WhatsApp Business'],
};

export default function MurciaEsteticaPage() { return <LocalEsteticaLandingPage config={config} />; }