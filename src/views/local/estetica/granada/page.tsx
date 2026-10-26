import LocalEsteticaLandingPage from '../../components/LocalEsteticaLandingPage';
import { type EsteticaCityConfig } from '../../components/LocalEsteticaLandingPage';
import { generateGranadaEsteticaLocalLandingSchema, generateGranadaEsteticaLocalBusinessSchema } from '@/utils/seo';

const config: EsteticaCityConfig = {
  city: 'Granada', region: 'Andalucía', slug: 'software-gestion-clinica-estetica-granada',
  metaTitle: 'Software Gestion Clinica Estetica Granada | ClinicNova IA y WhatsApp',
  metaDescription: 'ClinicNova automatiza clínicas estéticas en Granada con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
  metaKeywords: 'software gestión clínica estética Granada, WhatsApp automatizado clínica estética Granada, fidelización pacientes estética Granada, IA clínica estética Granada',
  latitude: 37.1773, longitude: -3.5986,
  heroBadge: 'Software para Clínicas Estéticas de Granada',
  heroTitle: 'Automatiza tu clínica estética en Granada con IA y', heroHighlight: 'WhatsApp',
  heroParagraph: 'ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética de Granada. Aumenta la retención de pacientes un 71% y optimiza tu agenda.',
  stats: [{ value: '34%', label: 'Más ocupación de agenda', icon: 'ri-calendar-check-line' },{ value: '71%', label: 'Tasa de retorno pacientes', icon: 'ri-user-heart-line' },{ value: '24/7', label: 'Atención automatizada', icon: 'ri-robot-line' },{ value: '48h', label: 'Implementación completa', icon: 'ri-time-line' }],
  problemTitle: '¿Tu clínica estética en Granada pierde pacientes por falta de seguimiento?',
  problemParagraph: 'Una clínica estética media en Granada con 18 citas diarias y una tasa de retorno del 45% pierde más de 100.000 euros anuales en pacientes que no vuelven.',
  problemItems: ['El 55% de los pacientes de estética no vuelven','2-4 horas diarias de gestión manual','Instrucciones pre y post tratamiento olvidadas','WhatsApp sin respuesta fuera del horario'],
  features: [
    { icon: 'ri-whatsapp-line', color: 'bg-green-50 text-green-600', title: 'WhatsApp automatizado para clínicas estéticas de Granada', desc: 'Responde consultas, agenda citas y envía recordatorios. Tu clínica de Granada atiende 24/7.' },
    { icon: 'ri-send-plane-line', color: 'bg-violet-50 text-violet-600', title: 'Instrucciones pre y post tratamiento automáticas', desc: 'Envío automático de preparación y cuidados posteriores para cada tratamiento.' },
    { icon: 'ri-calendar-2-line', color: 'bg-pink-50 text-pink-600', title: 'Optimización de agenda', desc: 'La IA optimiza el calendario para máxima ocupación sin solapamientos.' },
    { icon: 'ri-vip-crown-line', color: 'bg-amber-50 text-amber-600', title: 'Experiencia VIP para pacientes de Granada', desc: 'Comunicaciones personalizadas y propuestas de próximas sesiones en el momento ideal.' },
    { icon: 'ri-list-check-3', color: 'bg-rose-50 text-rose-600', title: 'Gestión de listas de espera', desc: 'Rellena huecos automáticamente con pacientes en lista de espera.' },
    { icon: 'ri-shield-check-line', color: 'bg-teal-50 text-teal-600', title: 'Privacidad garantizada', desc: 'Cumplimiento RGPD completo con cifrado de comunicaciones.' },
  ],
  testimonials: [
    { name: 'Dra. Carmen Albaicín', role: 'Directora, Centro Estético Albaicín — Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical&width=80&height=80&seq=est-gra01&orientation=squarish', text: 'En Granada, la competencia en estética es alta. ClinicNova nos ha permitido diferenciarnos con una atención automatizada de primer nivel.', rating: 5 },
    { name: 'Dr. Rafael Montes', role: 'Propietario, Clínica Estética Montes — Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical&width=80&height=80&seq=est-gra02&orientation=squarish', text: 'La automatización de instrucciones pre-tratamiento es espectacular. Los pacientes llegan preparados y los resultados son mejores.', rating: 5 },
    { name: 'Dra. Isabel Nieves', role: 'Directora, Estética Nieves — Granada', avatar: 'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center&width=80&height=80&seq=est-gra03&orientation=squarish', text: 'La ocupación de nuestra agenda subió del 68% al 90% gracias a la gestión automática de listas de espera.', rating: 5 },
  ],
  faqs: [
    { q: '¿ClinicNova funciona para clínicas estéticas pequeñas en Granada?', a: 'Sí. ClinicNova se adapta perfectamente a clínicas de cualquier tamaño, desde centros grandes hasta consultas boutique.' },
    { q: '¿Puedo personalizar las instrucciones de cada tratamiento en Granada?', a: 'Sí, completamente. Configuras las instrucciones específicas para cada tipo de tratamiento estético.' },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica estética en Granada hoy',
  ctaParagraph: '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateGranadaEsteticaLocalLandingSchema,
  generateLocalBusinessSchema: generateGranadaEsteticaLocalBusinessSchema,
  heroImageQuery: 'luxury aesthetic clinic interior elegant white decor Alhambra view Granada treatment room professional beauty medical center soft lighting high end',
  problemImageQuery: 'stressed aesthetic clinic receptionist overwhelmed phone calls paperwork Granada clinic healthcare problem messy desk',
  articleTags: ['Clínica estética','IA','Automatización','WhatsApp Business'],
};

export default function GranadaEsteticaPage() { return <LocalEsteticaLandingPage config={config} />; }