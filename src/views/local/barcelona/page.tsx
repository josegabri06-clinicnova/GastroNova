import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import {
  generateBarcelonaLocalLandingSchema,
  generateBarcelonaLocalBusinessSchema,
} from '@/utils/seo';

const config: CityConfig = {
  city: 'Barcelona',
  region: 'Cataluña',
  slug: 'software-gestion-clinica-dental-barcelona',
  metaTitle:
    'Software Gestion Clinica Dental Barcelona | ClinicNova IA y WhatsApp',
  metaDescription:
    'ClinicNova automatiza clínicas dentales en Barcelona con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords:
    'software gestión clínica dental Barcelona, WhatsApp automatizado clínica dental Barcelona, recordatorios citas dentales Barcelona, reducir ausencias clínica dental Barcelona, IA clínica dental Barcelona, automatización clínica dental Barcelona',
  latitude: 41.3851,
  longitude: 2.1734,
  heroBadge: 'Software para Clínicas Dentales de Barcelona',
  heroTitle: 'Automatiza tu clínica dental en Barcelona con IA y',
  heroHighlight: 'WhatsApp',
  heroParagraph:
    'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Barcelona. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos sin contratar más personal.',
  stats: [
    {
      value: '70%',
      label: 'Reducción de ausencias',
      icon: 'ri-calendar-check-line',
    },
    {
      value: '48h',
      label: 'Implementación completa',
      icon: 'ri-time-line',
    },
    {
      value: '24/7',
      label: 'Atención automatizada',
      icon: 'ri-robot-line',
    },
    {
      value: '+28%',
      label: 'Aumento de facturación',
      icon: 'ri-line-chart-line',
    },
  ],
  problemTitle:
    '¿Tu clínica dental en Barcelona pierde dinero por ausencias y gestión manual?',
  problemParagraph:
    'Una clínica dental media en Barcelona con 40 citas diarias y un 18% de ausencias pierde más de 200.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación, gestión de WhatsApp y reprogramaciones manuales.',
  problemItems: [
    'Entre el 15% y el 25% de las citas no se presentan en clínicas de Barcelona',
    '2-4 horas diarias de gestión manual de comunicaciones',
    'Pacientes que no vuelven por falta de seguimiento',
    'WhatsApp sin respuesta fuera del horario de la clínica',
    'Agenda con huecos que podrían llenarse automáticamente',
  ],
  features: [
    {
      icon: 'ri-whatsapp-line',
      color: 'bg-green-50 text-green-600',
      title: 'WhatsApp automatizado para clínicas dentales de Barcelona',
      desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica dental de Barcelona atiende pacientes 24/7 sin intervención del equipo.',
    },
    {
      icon: 'ri-calendar-2-line',
      color: 'bg-emerald-50 text-emerald-600',
      title: 'Gestión inteligente de agenda dental',
      desc: 'Sincronización en tiempo real con Google Calendar. Los pacientes confirman, cancelan o reprograman solos. El calendario siempre optimizado.',
    },
    {
      icon: 'ri-notification-3-line',
      color: 'bg-teal-50 text-teal-600',
      title: 'Recordatorios automáticos de citas',
      desc: 'Sistema de recordatorios en 3 momentos clave: 72h, 24h y 2h antes de la cita. Reduce ausencias hasta un 70% desde el primer mes.',
    },
    {
      icon: 'ri-user-heart-line',
      color: 'bg-cyan-50 text-cyan-600',
      title: 'Fidelización de pacientes dentales',
      desc: 'Seguimientos automáticos post-tratamiento, recordatorios de revisiones periódicas y comunicaciones personalizadas que aumentan la retención.',
    },
    {
      icon: 'ri-bar-chart-2-line',
      color: 'bg-sky-50 text-sky-600',
      title: 'Panel de control en tiempo real',
      desc: 'Visualiza el rendimiento de tu clínica dental: tasa de ocupación, ausencias, confirmaciones y métricas clave desde un único panel.',
    },
    {
      icon: 'ri-shield-check-line',
      color: 'bg-indigo-50 text-indigo-600',
      title: 'Cumplimiento RGPD garantizado',
      desc: 'Toda la gestión de datos de pacientes cumple con el RGPD. Consentimientos automáticos, cifrado de datos y registro de actividades incluido.',
    },
  ],
  testimonials: [
    {
      name: 'Dra. Isabel Torres',
      role: 'Directora, Clínica Dental Torres — Eixample, Barcelona',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic%20Mediterranean%20style&width=80&height=80&seq=bcn-t01&orientation=squarish',
      text: 'El primer mes ya recuperamos la inversión de todo el año. Ahora atendemos 40% más pacientes con el mismo equipo en nuestra clínica del Eixample.',
      rating: 5,
    },
    {
      name: 'Dr. Jordi Martí',
      role: 'Propietario, Martí Dental — Gràcia, Barcelona',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic%20Mediterranean%20style&width=80&height=80&seq=bcn-t02&orientation=squarish',
      text: 'La automatización de WhatsApp es increíble. Nuestros pacientes de Gràcia reciben respuesta inmediata a cualquier hora. El nivel de satisfacción ha subido muchísimo.',
      rating: 5,
    },
    {
      name: 'Dra. Marta Iglesias',
      role: 'Directora, Clínica Médica Iglesias — Sants, Barcelona',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic%20Mediterranean%20style&width=80&height=80&seq=bcn-t03&orientation=squarish',
      text: 'Antes mi recepcionista pasaba las mañanas al teléfono confirmando citas. Ahora gestiona excepciones y atiende mejor a los pacientes que están en la clínica de Sants.',
      rating: 5,
    },
  ],
  faqs: [
    {
      q: '¿ClinicNova es compatible con mi software de gestión dental en Barcelona?',
      a: 'Sí. ClinicNova se integra con Google Calendar y cualquier software con exportación iCal. No necesitas cambiar tu sistema actual, funciona en paralelo.',
    },
    {
      q: '¿Cuánto tiempo tarda la implementación en una clínica dental de Barcelona?',
      a: 'En menos de 48 horas tu clínica dental de Barcelona puede estar completamente operativa. Nuestro equipo gestiona toda la configuración y forma a tu equipo.',
    },
    {
      q: '¿Qué pasa si un paciente quiere hablar con una persona real?',
      a: 'La IA detecta cuándo una consulta requiere atención humana y deriva automáticamente al equipo de la clínica, con todo el contexto de la conversación.',
    },
    {
      q: '¿Cumple con el RGPD para datos de pacientes dentales en Barcelona?',
      a: 'Sí. ClinicNova gestiona consentimientos automáticamente, cifra todos los datos y cumple con la normativa RGPD para datos de salud.',
    },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Barcelona hoy',
  ctaParagraph:
    '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateBarcelonaLocalLandingSchema,
  generateLocalBusinessSchema: generateBarcelonaLocalBusinessSchema,
  heroImageQuery:
    'modern dental clinic interior bright white clean professional dental chair equipment panoramic window natural light minimalist design luxury private clinic Barcelona Mediterranean style',
  problemImageQuery:
    'stressed dental clinic receptionist overwhelmed with phone calls paperwork busy front desk multiple screens messy desk healthcare administration problem Barcelona office',
  articleTags: [
    'Clínica dental',
    'Software dental',
    'WhatsApp',
    'Automatización',
  ],
};

export default function BarcelonaPage() {
  return <LocalLandingPage config={config} />;
}