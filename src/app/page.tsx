import type { Metadata } from "next";
import ClientHome from "./ClientHome";

export const metadata: Metadata = {
  title: "ClinicNova | Software Clínico & Asistente IA para WhatsApp 24/7",
  description:
    "Automatiza la captación de citas, recordatorios interactivos y rescate de cancelaciones por WhatsApp 24/7 en tu clínica dental, estética o médica.",
  alternates: {
    canonical: "https://clinic-nova.com",
  },
  openGraph: {
    title: "ClinicNova | Software Clínico & Asistente IA para WhatsApp 24/7",
    description:
      "Automatiza citas y recordatorios en tu clínica médica, dental o estética con IA oficial de Meta Cloud API.",
    url: "https://clinic-nova.com",
    siteName: "ClinicNova",
    type: "website",
  },
};

export default function Page() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "¿Cómo funciona la gestión automatizada por WhatsApp?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "ClinicNova se conecta oficialmente a la API de WhatsApp de Meta y comprende el lenguaje natural de los pacientes para agendar citas, verificar disponibilidad y enviar recordatorios 24/7.",
        },
      },
      {
        "@type": "Question",
        name: "¿Cuánto tiempo tarda la puesta en marcha?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "En menos de 72 horas tu clínica queda totalmente configurada y operativa con doctores, duraciones de consulta y tratamientos.",
        },
      },
      {
        "@type": "Question",
        name: "¿Qué ocurre si un paciente cancela o anula su cita?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "El sistema actualiza el calendario en tiempo real y ofrece el hueco cancelado a pacientes en lista de espera automáticamente para evitar sillones vacíos.",
        },
      },
      {
        "@type": "Question",
        name: "¿Se sincroniza con el calendario de la clínica?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sí, cuenta con sincronización bidireccional en tiempo real con Google Calendar y sistemas de gestión de clínica.",
        },
      },
      {
        "@type": "Question",
        name: "¿Cumple con el RGPD y normativas sanitarias?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Totalmente. Utilizamos infraestructura oficial certificada de Meta Cloud API con cifrado de extremo a extremo y cumplimos el RGPD europeo para datos de salud.",
        },
      },
    ],
  };

  return (
    <>
      {/* Schema FAQ Estructurado directo en servidor */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Contenido semántico SSR para indexación de Google e IAs */}
      <section className="sr-only">
        <h1>ClinicNova: Software de Gestión para Clínicas Privadas con IA y WhatsApp</h1>
        <p>
          Automatiza la captación de citas médicas, recordatorios interactivos anti-ausencias y
          rescate de cancelaciones 24/7 con integración oficial de Meta Cloud API y Google Calendar.
        </p>
        <h2>Especialidades Médicas</h2>
        <p>Clínicas Dentales, Medicina Estética, Policlínicas y Centros de Fisioterapia.</p>
        <h2>Tarifas</h2>
        <p>Puesta en marcha: 1.000 € pago único. Suscripción: 590 €/mes todo incluido sin permanencia.</p>
      </section>

      {/* Aplicación Interactiva en Cliente */}
      <ClientHome />
    </>
  );
}
