import LocalLandingPage from '../components/LocalLandingPage';
import { type CityConfig } from '../components/LocalLandingPage';
import {
  generateBilbaoLocalLandingSchema,
  generateBilbaoLocalBusinessSchema,
} from '@/utils/seo';

const config: CityConfig = {
  city: 'Bilbao',
  region: 'País Vasco',
  slug: 'software-gestion-clinica-dental-bilbao',
  metaTitle:
    'Software Gestion Clinica Dental Bilbao | ClinicNova IA y WhatsApp',
  metaDescription:
    'ClinicNova automatiza clínicas dentales en Bilbao con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
  metaKeywords:
    'software gestión clínica dental Bilbao, WhatsApp automatizado clínica dental Bilbao, recordatorios citas dentales Bilbao, reducir ausencias clínica dental Bilbao, IA clínica dental Bilbao, automatización clínica dental Bilbao',
  latitude: 43.263,
  longitude: -2.935,
  heroBadge: 'Software para Clínicas Dentales de Bilbao',
  heroTitle: 'Automatiza tu clínica dental en Bilbao con IA y',
  heroHighlight: 'WhatsApp',
  heroParagraph:
    'ClinicNova gestiona automáticamente las citas, recordatorios y comunicaciones de tu clínica dental en Bilbao. Reduce ausencias un 70%, atiende pacientes 24/7 y aumenta tus ingresos sin contratar más personal.',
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
    '¿Tu clínica dental en Bilbao pierde dinero por ausencias y gestión manual?',
  problemParagraph:
    'Una clínica dental media en Bilbao con 40 citas diarias y un 18% de ausencias pierde más de 200.000 euros anuales en tiempo de sillón vacío. A esto se suma el tiempo que tu equipo dedica a llamadas de confirmación, gestión de WhatsApp y reprogramaciones manuales.',
  problemItems: [
    'Entre el 15% y el 25% de las citas no se presentan en clínicas de Bilbao',
    '2-4 horas diarias de gestión manual de comunicaciones',
    'Pacientes que no vuelven por falta de seguimiento',
    'WhatsApp sin respuesta fuera del horario de la clínica',
    'Agenda con huecos que podrían llenarse automáticamente',
  ],
  features: [
    {
      icon: 'ri-whatsapp-line',
      color: 'bg-green-50 text-green-600',
      title: 'WhatsApp automatizado para clínicas dentales de Bilbao',
      desc: 'Responde consultas, agenda citas y envía recordatorios automáticos por WhatsApp. Tu clínica dental de Bilbao atiende pacientes 24/7 sin intervención del equipo.',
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
      name: 'Dra. Carmen Ruiz',
      role: 'Directora, Clínica Dental Ruiz — Bilbao',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic%20Bilbao%20Basque%20style&width=80&height=80&seq=bil-t01&orientation=squarish',
      text: 'En tres semanas bajamos de un 22% de ausencias a un 6%. Los pacientes de Bilbao confirman solos y el equipo ya no pierde tiempo en llamadas. ClinicNova ha transformado nuestra clínica dental.',
      rating: 5,
    },
    {
      name: 'Dr. Antonio Vega',
      role: 'Director, Centro Médico Vega — Bilbao',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20male%20dentist%20doctor%20portrait%20white%20coat%20confident%20smile%20clinic%20background%20headshot%20clean%20aesthetic%20Bilbao%20Basque%20style&width=80&height=80&seq=bil-t02&orientation=squarish',
      text: 'Antes teníamos un 18% de ausencias. Con la estrategia de recordatorios de ClinicNova bajamos al 4% en 6 semanas. El ROI fue inmediato en nuestra clínica de Bilbao.',
      rating: 5,
    },
    {
      name: 'Dra. Laura Sánchez',
      role: 'Directora, Clínica Dental Sánchez — Bilbao',
      avatar:
        'https://readdy.ai/api/search-image?query=professional%20female%20dentist%20doctor%20portrait%20white%20coat%20smiling%20clinic%20background%20headshot%20clean%20aesthetic%20Bilbao%20Basque%20style&width=80&height=80&seq=bil-t03&orientation=squarish',
      text: 'Lo que más valoro es que los pacientes reciben instrucciones pre y post tratamiento automáticamente. Menos llamadas, menos errores y pacientes mucho más satisfechos en nuestra clínica bilbaína.',
      rating: 5,
    },
  ],
  faqs: [
    {
      q: '¿ClinicNova es compatible con mi software de gestión dental en Bilbao?',
      a: 'Sí. ClinicNova se integra con Google Calendar y cualquier software con exportación iCal. No necesitas cambiar tu sistema actual, funciona en paralelo.',
    },
    {
      q: '¿Cuánto tiempo tarda la implementación en una clínica dental de Bilbao?',
      a: 'En menos de 48 horas tu clínica dental de Bilbao puede estar completamente operativa. Nuestro equipo gestiona toda la configuración y forma a tu equipo.',
    },
    {
      q: '¿Qué pasa si un paciente quiere hablar con una persona real?',
      a: 'La IA detecta cuándo una consulta requiere atención humana y deriva automáticamente al equipo de la clínica, con todo el contexto de la conversación.',
    },
    {
      q: '¿Cumple con el RGPD para datos de pacientes dentales en Bilbao?',
      a: 'Sí. ClinicNova gestiona consentimientos automáticamente, cifra todos los datos y cumple con la normativa RGPD para datos de salud.',
    },
  ],
  ctaTitle: 'Empieza a automatizar tu clínica dental en Bilbao hoy',
  ctaParagraph:
    '14 días de prueba gratuita. Sin permanencia. Sin tarjeta de crédito. Implementación en 48 horas.',
  generateLandingSchema: generateBilbaoLocalLandingSchema,
  generateLocalBusinessSchema: generateBilbaoLocalBusinessSchema,
  heroImageQuery:
    'modern dental clinic interior bright white clean professional dental chair equipment panoramic window natural light minimalist design luxury private clinic Bilbao Basque style elegant warm',
  problemImageQuery:
    'stressed dental clinic receptionist overwhelmed with phone calls paperwork busy front desk multiple screens messy desk healthcare administration problem Bilbao office',
  articleTags: [
    'Clínica dental',
    'Software dental',
    'WhatsApp',
    'Automatización',
  ],
};

export default function BilbaoPage() {
  return <LocalLandingPage config={config} />;
}