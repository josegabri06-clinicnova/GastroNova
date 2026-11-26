import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://gastronova.es";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GastroNova | Reservas WhatsApp & Plano de Sala 2.5D para Restaurantes",
    template: "%s | GastroNova",
  },
  description:
    "Plataforma SaaS B2B de reservas automatizadas por WhatsApp 24/7 con Meta Cloud API v22.0, plano de sala 2.5D interactivo y motor anti-no-show a 3 horas para restaurantes.",
  applicationName: "GastroNova",
  authors: [{ name: "GastroNova Hospitality Technologies", url: siteUrl }],
  creator: "GastroNova",
  publisher: "GastroNova",
  keywords: [
    "software reservas restaurantes",
    "whatsapp automatizado restaurante",
    "plano de sala restaurante interactivo",
    "gestion de mesas hosteleria",
    "anti no show restaurantes",
    "libro de reservas digital restaurante",
    "software sin comisiones por cubierto",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "GastroNova | Gestión de reservas y control de sala para restaurantes",
    description:
      "Plataforma de reservas de WhatsApp, confirmación automática de llegadas y plano de sala interactivo para restaurantes.",
    url: siteUrl,
    siteName: "GastroNova",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GastroNova | Gestión de reservas y control de sala",
    description:
      "Organiza las reservas de tu restaurante por WhatsApp con confirmación previa y plano de sala en tiempo real.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "GastroNova",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.svg?v=20261126_gn", type: "image/svg+xml" },
      { url: "/favicon-32x32.png?v=20261126_gn", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=20261126_gn", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico?v=20261126_gn", sizes: "any" },
    ],
    shortcut: ["/favicon.ico?v=20261126_gn"],
    apple: [
      { url: "/apple-touch-icon.png?v=20261126_gn", sizes: "180x180", type: "image/png" },
      { url: "/icons/apple-touch-icon.png?v=20261126_gn", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#FBFBFA",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "GastroNova",
    url: siteUrl,
    logo: `${siteUrl}/original-icon.png`,
    description:
      "Plataforma de reservas automatizadas por WhatsApp 24/7 y plano de sala 2.5D interactivo para restaurantes.",
    foundingDate: "2024",
    address: {
      "@type": "PostalAddress",
      addressCountry: "ES",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        availableLanguage: ["es"],
      },
    ],
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "GastroNova",
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Restaurant Table Management Software",
    operatingSystem: "Web, Cloud, iOS, Android",
    url: siteUrl,
    offers: {
      "@type": "Offer",
      price: "149.00",
      priceCurrency: "EUR",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
    },
    featureList: [
      "Motor Oficial de WhatsApp con Meta Cloud API v22.0",
      "Plano de sala interactivo en 2.5D y cenital",
      "Protocolo Anti-No-Show a 3 horas con botón de reconfirmación",
      "Libro de reservas multi-turno y gestión de aforos",
      "0 € de comisiones por cubierto ni intermediarios",
    ],
  };

  return (
    <html lang="es" className="h-full antialiased scroll-smooth">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261126_gn" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=20261126_gn" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=20261126_gn" />
        <link rel="shortcut icon" href="/favicon.ico?v=20261126_gn" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=20261126_gn" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png?v=20261126_gn" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="GastroNova" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/remixicon@4.5.0/fonts/remixicon.css"
        />
        {/* Datos Estructurados JSON-LD Inmediatos para Googlebot, Bingbot e IAs */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        {/* Meta / Facebook JavaScript SDK Oficial */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              function statusChangeCallback(response) {
                console.log('[Meta Login] statusChangeCallback:', response);
                if (response && response.status === 'connected') {
                  window.dispatchEvent(new CustomEvent('meta-auth-success', { detail: response }));
                }
              }

              function checkLoginState() {
                if (typeof FB !== 'undefined') {
                  FB.getLoginStatus(function(response) {
                    statusChangeCallback(response);
                  });
                }
              }

              window.checkLoginState = checkLoginState;
              window.statusChangeCallback = statusChangeCallback;

              window.fbAsyncInit = function() {
                FB.init({
                  appId      : '1914226022812919',
                  cookie     : true,
                  xfbml      : true,
                  version    : 'v21.0'
                });
                FB.AppEvents.logPageView();   

                FB.getLoginStatus(function(response) {
                  statusChangeCallback(response);
                });
              };

              (function(d, s, id){
                 var js, fjs = d.getElementsByTagName(s)[0];
                 if (d.getElementById(id)) {return;}
                 js = d.createElement(s); js.id = id;
                 js.src = "https://connect.facebook.net/en_US/sdk.js";
                 fjs.parentNode.insertBefore(js, fjs);
               }(document, 'script', 'facebook-jssdk'));
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FBFBFA] text-[#18181B] font-sans antialiased selection:bg-[#183B6B] selection:text-white">
        <div id="fb-root"></div>
        {children}
      </body>
    </html>
  );
}
