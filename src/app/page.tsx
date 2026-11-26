import type { Metadata } from "next";
import ClientHome from "./ClientHome";

export const metadata: Metadata = {
  title: "GastroNova | Gestión de reservas y control de sala para restaurantes",
  description:
    "Gestión de reservas directas por WhatsApp sin comisiones por cubierto, confirmación automática de llegadas y plano de sala en tiempo real para restaurantes.",
  alternates: {
    canonical: "https://gastronova.es",
  },
  openGraph: {
    title: "GastroNova | Gestión de reservas y control de sala para restaurantes",
    description:
      "Plataforma para hostelería: reservas por WhatsApp sin peajes por cubierto, confirmación de llegadas y plano de mesas interactivo.",
    url: "https://gastronova.es",
    siteName: "GastroNova",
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
        name: "¿Cómo funciona la reserva automatizada por WhatsApp?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "GastroNova se conecta directamente con la API oficial de Meta WhatsApp Cloud v22.0. Conversa en lenguaje natural, comprueba turnos y aforos en Supabase y confirma la mesa sin intervención humana.",
        },
      },
      {
        "@type": "Question",
        name: "¿Qué es el protocolo Anti-No-Show de 3 horas?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Exactamente 3 horas antes del servicio, GastroNova envía un WhatsApp interactivo al comensal con botones de Confirmar o Liberar Mesa. Si cancela, la mesa se asigna inmediatamente a la lista de espera.",
        },
      },
      {
        "@type": "Question",
        name: "¿Hay comisión por comensal o cubierto como en TheFork?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Cero euros. GastroNova opera con suscripción fija de software. Todos los clientes y comensales son propiedad directa de tu restaurante.",
        },
      },
      {
        "@type": "Question",
        name: "¿Funciona en iPad o tablet de sala?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sí, el plano de sala 2.5D y el libro de reservas están optimizados para pantallas táctiles y tablets en barra o atril de maître.",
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
        <h1>GastroNova: Software de reservas por WhatsApp y plano de sala para restaurantes</h1>
        <p>
          Organiza reservas por WhatsApp oficial, gestiona mesas con plano interactivo
          en tiempo real y confirma las llegadas con avisos automáticos a 3 horas.
        </p>
        <h2>Tipos de Restaurante</h2>
        <p>Restaurantes gastronómicos, bistrós, grupos hosteleros y locales con terraza y doble turno.</p>
        <h2>Tarifas</h2>
        <p>Puesta en marcha e implantación: 490 € pago único. Suscripción de sala: 149 €/mes sin comisión por cubierto.</p>
      </section>

      {/* Aplicación Interactiva en Cliente */}
      <ClientHome />
    </>
  );
}
