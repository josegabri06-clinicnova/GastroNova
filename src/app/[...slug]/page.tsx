import type { Metadata } from "next";
import ClientCatchAll from "../ClientCatchAll";

const siteUrl = "https://gastronova.es";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const fullPath = slug.join("/");

  if (fullPath === "prueba-whatsapp") {
    return {
      title: "Prueba el Asistente de Reservas WhatsApp | GastroNova",
      description:
        "Interactúa en directo con el asistente de reservas por WhatsApp para restaurantes.",
      alternates: { canonical: `${siteUrl}/prueba-whatsapp` },
    };
  }

  if (fullPath === "demo") {
    return {
      title: "Solicitar Demostración | GastroNova",
      description:
        "Reserva una demostración de GastroNova para gestionar sala, reservas WhatsApp, albaranes con IA y costes de tu restaurante.",
      alternates: { canonical: `${siteUrl}/demo` },
    };
  }

  return {
    title: "GastroNova | Plataforma Integral para Restaurantes",
    description:
      "Reservas por WhatsApp, plano de sala interactivo, albaranes con IA, escandallos, caja y P&G para hostelería.",
    alternates: { canonical: `${siteUrl}/${fullPath}` },
  };
}

export default async function CatchAllPage() {
  return <ClientCatchAll />;
}
