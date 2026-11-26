import type { BlogArticle } from '@/mocks/blog';

export const GASTRONOVA_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://gastronova.es';

const ORG_LOGO = {
  '@type': 'ImageObject',
  url: `${GASTRONOVA_SITE_URL}/icons/icon-512x512.png`,
  width: 512,
  height: 512,
};

export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${GASTRONOVA_SITE_URL}/#organization`,
  name: 'GastroNova',
  url: GASTRONOVA_SITE_URL,
  logo: ORG_LOGO,
  description:
    'Plataforma integral SaaS para restaurantes en España: reservas por WhatsApp con IA, lectura de albaranes y facturas con visión artificial, escandallos, cierre de caja, P&G y gestión multi-local.',
  foundingDate: '2025',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Madrid',
    addressRegion: 'Comunidad de Madrid',
    addressCountry: 'ES',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+34-683-258-693',
      contactType: 'customer service',
      email: 'xtechconsultantit@gmail.com',
      availableLanguage: ['es'],
      areaServed: 'ES',
    },
  ],
});

export const generateWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${GASTRONOVA_SITE_URL}/#website`,
  url: GASTRONOVA_SITE_URL,
  name: 'GastroNova | Software para Restaurantes con IA',
  inLanguage: 'es-ES',
  publisher: {
    '@id': `${GASTRONOVA_SITE_URL}/#organization`,
  },
});

export const generateDemoPageSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Solicitar Demo - GastroNova | Software de Hostelería e IA',
  description:
    'Descubre en directo cómo GastroNova automatiza reservas en sala por WhatsApp y digitaliza albaranes con IA para tu restaurante.',
  url: `${GASTRONOVA_SITE_URL}/demo`,
  inLanguage: 'es-ES',
});

export const generatePrivacyPolicySchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Política de Privacidad - GastroNova',
  description:
    'Política de privacidad y cumplimiento RGPD / LOPDGDD de GastroNova para restaurantes y establecimientos de hostelería.',
  url: `${GASTRONOVA_SITE_URL}/politica-de-privacidad`,
  inLanguage: 'es-ES',
});

export const generateLegalNoticeSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Aviso Legal - GastroNova',
  description:
    'Aviso legal e información societaria conforme a la LSSI-CE de GastroNova.',
  url: `${GASTRONOVA_SITE_URL}/aviso-legal`,
  inLanguage: 'es-ES',
});

export const generateTerminosDeUsoSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Términos de Uso - GastroNova',
  description:
    'Condiciones generales de uso y suscripción de la plataforma SaaS GastroNova para hostelería.',
  url: `${GASTRONOVA_SITE_URL}/terminos-de-uso`,
  inLanguage: 'es-ES',
});

export const generateCookiePolicySchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Política de Cookies - GastroNova',
  description:
    'Información sobre cookies técnicas y preferencias de privacidad en GastroNova.',
  url: `${GASTRONOVA_SITE_URL}/politica-de-cookies`,
  inLanguage: 'es-ES',
});

export const generateBlogListingSchema = (
  articles: Array<{
    slug: string;
    title: string;
    excerpt: string;
    publishedAt: string;
    coverImage: string;
    author: string;
  }>,
) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'Blog GastroNova — Rentabilidad, Sala y Albaranes IA',
  url: `${GASTRONOVA_SITE_URL}/blog`,
  inLanguage: 'es-ES',
  blogPost: articles.map((a) => ({
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt,
    image: a.coverImage,
    url: `${GASTRONOVA_SITE_URL}/blog/${a.slug}`,
    author: {
      '@type': 'Person',
      name: a.author,
    },
  })),
});

export const generateBlogPostSchema = (
  article: Pick<
    BlogArticle,
    'slug' | 'title' | 'excerpt' | 'publishedAt' | 'coverImage' | 'author'
  >,
) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: article.title,
  description: article.excerpt,
  datePublished: article.publishedAt,
  image: article.coverImage,
  url: `${GASTRONOVA_SITE_URL}/blog/${article.slug}`,
  inLanguage: 'es-ES',
  author: {
    '@type': 'Person',
    name: article.author,
  },
  publisher: {
    '@type': 'Organization',
    name: 'GastroNova',
    logo: ORG_LOGO,
  },
});

export const generateArticleBreadcrumbSchema = (article: {
  slug: string;
  title: string;
  category: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: GASTRONOVA_SITE_URL,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Blog',
      item: `${GASTRONOVA_SITE_URL}/blog`,
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: article.title,
      item: `${GASTRONOVA_SITE_URL}/blog/${article.slug}`,
    },
  ],
});
