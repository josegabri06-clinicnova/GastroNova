const getSiteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

export function generateBlogCityWebPageSchema(city: string, slug: string, description: string) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': pageUrl,
    name: `Blog ClinicNova — Automatización e IA para Clínicas en ${city}`,
    description,
    url: pageUrl,
    inLanguage: 'es-ES',
    dateModified: '2026-06-13',
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'ClinicNova',
      url: siteUrl,
    },
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
}

export function generateBlogCityBreadcrumbSchema(city: string, slug: string) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: `Automatización clínicas en ${city}`, item: pageUrl },
    ],
  };
}

export function generateBlogCityLocalBusinessSchema(city: string, region: string, slug: string, lat: number, lon: number) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `ClinicNova — Blog Automatización Clínicas Privadas ${city}`,
    image: `${siteUrl}/logo.png`,
    '@id': pageUrl,
    url: pageUrl,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressRegion: region,
      addressCountry: 'ES',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: lat,
      longitude: lon,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova',
    ],
    areaServed: {
      '@type': 'City',
      name: city,
      containedInPlace: { '@type': 'Country', name: 'España' },
    },
    priceRange: '€€',
    description: `Blog sobre automatización de clínicas privadas con IA en ${city}. Artículos, guías y estrategias para clínicas dentales, estéticas y médicas. WhatsApp automatizado y gestión inteligente de citas.`,
  };
}

export function generateBlogCityWebSiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'ClinicNova',
    url: siteUrl,
    description: 'Software de gestión de clínicas privadas con IA. Automatización de WhatsApp, citas y recordatorios para clínicas dentales, estéticas y médicas.',
    inLanguage: 'es-ES',
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'ClinicNova',
    },
  };
}