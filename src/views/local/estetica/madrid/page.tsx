import LocalEsteticaLandingPage from '../../components/LocalEsteticaLandingPage';
import { type EsteticaCityConfig } from '../../components/LocalEsteticaLandingPage';
import {
  generateMadridEsteticaLocalLandingSchema,
  generateMadridEsteticaLocalBusinessSchema,
} from '@/utils/seo';

const config: EsteticaCityConfig = {
  city: 'Madrid',
  region: 'Comunidad de Madrid',
  slug: 'software-gestion-clinica-estetica-madrid',
  metaTitle:
    'Software Gestion Clinica Estetica Madrid | ClinicNova IA y WhatsApp',
  metaDescription:
    'ClinicNova automatiza clínicas estéticas en Madrid con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
  metaKeywords:
    'software gestión clínica estética Madrid, WhatsApp automatizado clínica estética Madrid, automatización tratamientos estéticos Madrid, fidelización pacientes estética Madrid, IA clínica estética Madrid, gestión citas estética Madrid',
  latitude: 40.4168,
  longitude: -3.7038,
  heroBadge: 'Software para Clínicas Estéticas de Madrid',
  heroTitle: 'Automatiza tu clínica estética en Madrid con IA y',
  heroHighlight: 'WhatsApp',
  heroParagraph:
    'ClinicNova gestiona automáticamente citas, instrucciones de tratamiento y seguimientos en tu clínica estética de Madrid. Aumenta la retención de pacientes un 71%, optimiza tu agenda y fideliza sin contratar más personal.',
  stats: [
    {
      value: '34%',
      label: 'Más ocupación de agenda',
      icon: 'ri-calendar-check-line',
    },
    {
      value: '71%',
      label: 'Tasa de retorno pacientes',
      icon: 'ri-user-heart-line',
    },
    {
      value: '24/7',
      label: 'Atención automatizada',
      icon: 'ri-robot-line',
    },
    {
      value: '48h',
      label: 'Implementación completa',
      icon: 'ri-time-line',
    },
  ],
  problemTitle:
    '¿Tu clínica estética en Madrid pierde pacientes por falta de seguimiento y gestión manual?',
  problemParagraph:
    'Una clínica estética media en Madrid con 25 citas diarias y una tasa de retorno del 45% pierde más de 150.000 euros anuales en pacientes que no vuelven. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación, gestión de WhatsApp y seguimientos manuales.',
  problemItems: [
    'El 55% de los pacientes de estética no vuelven por falta de seguimiento',
    '2-4 horas diarias de gestión manual de comunicaciones',
    'Instrucciones pre y post tratamiento olvidadas o mal comunicadas',
    'WhatsApp sin respuesta fuera del horario de la clínica',
    'Huecos en la agenda que podrían llenarse con lista de espera',
  ],
  features: [
    {
      icon: 'ri-whatsapp-line',
      color: 'bg-green-50 text-green-600',
      title: 'WhatsApp automatizado para clínicas estéticas de Madrid',
      desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica estética de Madrid atiende pacientes 24/7 sin intervención del equipo.',
    },
    {
      icon: 'ri-send-plane-line',
      color: 'bg-violet-50 text-violet-600',
      title: 'Instrucciones pre y post tratamiento automáticas',
      desc: 'Envío automático de preparación antes del tratamiento y cuidados posteriores. Menos llamadas, menos errores y pacientes mejor preparados.',
    },
    {
      icon: 'ri-calendar-2-line',
      color: 'bg-pink-50 text-pink-600',
      title: 'Optimización de agenda para tratamientos variables',
      desc: 'La IA aprende la duración real de cada tratamiento y optimiza el calendario para maximizar la ocupación sin solapamientos.',
    },
    {
      icon: 'ri-vip-crown-line',
      color: 'bg-amber-50 text-amber-600',
      title: 'Experiencia VIP para pacientes de estética de Madrid',
      desc: 'Comunicaciones personalizadas, seguimientos post-tratamiento y propuestas de próximas sesiones en el momento ideal para cada paciente.',
    },
    {
      icon: 'ri-list-check-3',
      color: 'bg-rose-50 text-rose-600',
      title: 'Gestión de listas de espera',
      desc: 'Cuando se cancela una cita, el sistema notifica automáticamente a los pacientes en lista de espera y rellena el hueco sin intervención manual.',
    },
    {
      icon: 'ri-shield-check-line',
      color: 'bg-teal-50 text-teal-600',
      title: 'Privacidad y discreción garantizada',
      desc: 'Cumplimiento RGPD completo para datos de salud estética. Consentimientos automáticos y cifrado de todas las comunicaciones.',
    },
  ],
  testimonials: [
    {
      name: 'Dra. Sofía Mendoza',
      role: 'Directora, Centro Estético Lumina — Madrid',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20doctor%20portrait%20white%20coat%20elegant%20clinic%20background%20headshot%20confident%20smile%20beauty%20medical%20Madrid&width=80&height=80&seq=est-mad-t01&orientation=squarish',
      text: 'Desde que implementamos ClinicNova, nuestra tasa de retorno de pacientes subió del 45% al 71%. El sistema recuerda a los pacientes cuándo es el momento de su próxima sesión y ellos mismos piden cita.',
      rating: 5,
    },
    {
      name: 'Dra. Patricia Valls',
      role: 'Propietaria, Clínica Estética Valls — Madrid',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20aesthetic%20clinic%20doctor%20portrait%20elegant%20white%20coat%20confident%20smile%20beauty%20medical%20center%20headshot%20Madrid&width=80&height=80&seq=est-mad-t02&orientation=squarish',
      text: 'Lo que más me sorprendió fue la automatización de instrucciones pre-tratamiento. Antes teníamos que llamar a cada paciente. Ahora el sistema lo hace solo y los pacientes llegan perfectamente preparados.',
      rating: 5,
    },
    {
      name: 'Dr. Alejandro Mora',
      role: 'Director, Clínica Estética Mora — Madrid',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20male%20aesthetic%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20beauty%20medical%20Madrid&width=80&height=80&seq=est-mad-t03&orientation=squarish',
      text: 'La gestión de listas de espera es increíble. Cuando alguien cancela, el sistema rellena el hueco automáticamente. Nuestra ocupación pasó del 72% al 94% en dos meses.',
      rating: 5,
    },
  ],
  faqs: [
    {
      q: '¿Cómo gestiona ClinicNova los tratamientos de duración variable en clínicas estéticas de Madrid?',
      a: 'La IA aprende la duración real de cada tipo de tratamiento en tu clínica y optimiza el calendario automáticamente, evitando solapamientos y maximizando la ocupación.',
    },
    {
      q: '¿Puedo personalizar las instrucciones pre y post tratamiento en mi clínica estética de Madrid?',
      a: 'Sí, completamente. Configuras las instrucciones específicas para cada tipo de tratamiento y el sistema las envía automáticamente en los momentos adecuados.',
    },
    {
      q: '¿Cómo funciona la gestión de listas de espera en clínicas estéticas de Madrid?',
      a: 'Cuando se cancela una cita, el sistema notifica automáticamente a los pacientes en lista de espera por orden de prioridad y gestiona la confirmación del nuevo horario.',
    },
    {
      q: '¿Es discreto el sistema para pacientes de clínicas estéticas en Madrid?',
      a: 'Sí. Las comunicaciones son personalizadas y discretas. El sistema nunca menciona el tipo de tratamiento en mensajes que puedan ser vistos por terceros.',
    },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica estética en Madrid hoy',
  ctaParagraph:
    '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateMadridEsteticaLocalLandingSchema,
  generateLocalBusinessSchema: generateMadridEsteticaLocalBusinessSchema,
  heroImageQuery:
    'luxury aesthetic clinic interior elegant white rose gold decor treatment room professional beauty medical center soft lighting minimalist design high end Madrid',
  problemImageQuery:
    'stressed aesthetic clinic receptionist overwhelmed with phone calls paperwork busy front desk multiple screens messy desk healthcare administration problem Madrid office',
  articleTags: [
    'Clínica estética',
    'IA',
    'Automatización',
    'WhatsApp Business',
  ],
};

export default function MadridEsteticaPage() {
  return <LocalEsteticaLandingPage config={config} />;
}