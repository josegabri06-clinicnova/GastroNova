export const generateOrganizationSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: 'ClinicNova',
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/129e651643fee2460e2866f725d6f05e.png',
      width: 200,
      height: 60
    },
    description: 'Software de gestión de clínicas privadas con automatización IA para clínicas dentales, estéticas y médicas. WhatsApp automatizado, gestión de citas y recordatorios 24/7.',
    foundingDate: '2024',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Murcia',
      addressRegion: 'Región de Murcia',
      addressCountry: 'ES'
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+34-683-258-693',
        contactType: 'customer service',
        email: 'xtechconsultantit@gmail.com',
        availableLanguage: ['es'],
        contactOption: 'TollFree',
        areaServed: 'ES'
      },
      {
        '@type': 'ContactPoint',
        telephone: '+34-683-258-693',
        contactType: 'sales',
        availableLanguage: ['es'],
        areaServed: 'ES'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ]
  };
};

export const generateWebPageSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software de Gestion de Clinicas Privadas - ClinicNova',
    description: 'ClinicNova automatiza tu clínica dental, estética o médica con IA. Gestión inteligente de WhatsApp, citas y recordatorios 24/7. Reduce pacientes perdidos, aumenta confirmaciones y mejora ingresos sin aumentar personal.',
    url: siteUrl,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl
    }
  };
};

export const generateSoftwareApplicationSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'ClinicNova',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'HealthcareApplication',
    operatingSystem: 'Web, iOS, Android',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
      description: 'Demo gratuita 14 días disponible',
      availability: 'https://schema.org/InStock'
    },
    description: 'Software de gestión de clínicas privadas con IA. Automatización de WhatsApp, gestión de citas y recordatorios automáticos para clínicas dentales, estéticas y médicas. Reduce ausencias un 70% y atiende pacientes 24/7.',
    url: siteUrl,
    screenshot: 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png',
    featureList: [
      'Automatización de WhatsApp con IA',
      'Gestión inteligente de citas',
      'Recordatorios automáticos de citas',
      'Integración con Google Calendar',
      'Atención 24/7 sin intervención humana',
      'Panel de control en tiempo real',
      'Informes y estadísticas de clínica'
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      ratingCount: '50',
      reviewCount: '50',
      bestRating: '5',
      worstRating: '1'
    },
    review: [
      {
        '@type': 'Review',
        author: { '@type': 'Person', name: 'Dra. Carmen Ruiz' },
        reviewRating: { '@type': 'Rating', ratingValue: '5', bestRating: '5' },
        reviewBody: 'ClinicNova ha transformado nuestra clínica dental. Las ausencias bajaron un 65% en el primer mes.'
      },
      {
        '@type': 'Review',
        author: { '@type': 'Person', name: 'Dr. Alejandro Martínez' },
        reviewRating: { '@type': 'Rating', ratingValue: '5', bestRating: '5' },
        reviewBody: 'La automatización de WhatsApp es increíble. Nuestros pacientes reciben respuesta inmediata a cualquier hora.'
      }
    ]
  };
};

export const generateServiceSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Automatización de Clínicas Privadas con IA',
    serviceType: 'Software de Gestión Clínica',
    provider: {
      '@type': 'Organization',
      name: 'ClinicNova',
      url: siteUrl
    },
    description: 'Servicio de automatización integral para clínicas privadas. Incluye WhatsApp automatizado con IA, gestión de citas, recordatorios automáticos y atención al paciente 24/7. Ideal para clínicas dentales, estéticas y médicas en España.',
    areaServed: {
      '@type': 'Country',
      name: 'España'
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Planes ClinicNova',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Plan Starter',
            description: 'Automatización básica de WhatsApp y gestión de citas para clínicas pequeñas'
          }
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Plan Pro',
            description: 'Automatización completa con IA, recordatorios avanzados e integraciones para clínicas medianas'
          }
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Plan Enterprise',
            description: 'Solución personalizada para grupos de clínicas y centros médicos con múltiples sedes'
          }
        }
      ]
    },
    url: siteUrl
  };
};

export const generateLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova',
    image: `${siteUrl}/logo.png`,
    '@id': siteUrl,
    url: siteUrl,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '',
      addressLocality: 'Murcia',
      addressRegion: 'Murcia',
      postalCode: '',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 37.9922,
      longitude: -1.1307
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ]
  };
};

export const generateFAQSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo funciona la automatización de WhatsApp para clínicas?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'ClinicNova utiliza IA para gestionar automáticamente las conversaciones de WhatsApp de tu clínica. El sistema responde consultas, agenda citas, envía recordatorios y confirma asistencias 24/7 sin intervención humana.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Cuánto tiempo tarda la implementación?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'La implementación de ClinicNova es rápida y sencilla. En menos de 48 horas tu clínica puede estar completamente operativa con el sistema de automatización funcionando.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Necesito conocimientos técnicos para usar ClinicNova?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, ClinicNova está diseñado para ser intuitivo y fácil de usar. No necesitas conocimientos técnicos. Nuestro equipo te guía en todo el proceso de configuración y formación del equipo.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Qué tipos de clínicas pueden usar ClinicNova?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'ClinicNova es ideal para clínicas dentales, clínicas estéticas, centros médicos, consultorios privados y cualquier establecimiento de salud que necesite optimizar la gestión de citas y comunicación con pacientes.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Cómo reduce ClinicNova los pacientes perdidos?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'ClinicNova envía recordatorios automáticos por WhatsApp antes de cada cita, solicita confirmaciones y reagenda automáticamente si es necesario. Esto reduce hasta un 70% las ausencias de pacientes.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Hay permanencia o contrato de larga duración?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No existe ningún tipo de permanencia. Todos los planes incluyen un período de prueba de 14 días y garantía de satisfacción. Puedes cancelar en cualquier momento sin penalizaciones.'
        }
      },
      {
        '@type': 'Question',
        name: '¿ClinicNova se integra con Google Calendar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí, ClinicNova se integra de forma nativa con Google Calendar. Todas las citas gestionadas por la IA se sincronizan automáticamente con el calendario de tu clínica en tiempo real.'
        }
      },
      {
        '@type': 'Question',
        name: '¿Qué soporte técnico incluye el servicio?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Todos los planes incluyen soporte técnico prioritario por WhatsApp y email, formación completa del equipo y actualizaciones continuas del sistema sin coste adicional.'
        }
      }
    ]
  };
};

export const generateBreadcrumbSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: siteUrl
      }
    ]
  };
};

export const generateWebSiteSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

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
      name: 'ClinicNova'
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/blog?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };
};

export const generateBlogListingSchema = (articles: Array<{ slug: string; title: string; excerpt: string; publishedAt: string; coverImage: string; author: string }>) => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${siteUrl}/blog`,
    name: 'Blog ClinicNova — Automatización e IA para Clínicas Privadas',
    description: 'Artículos, guías y estrategias sobre automatización de clínicas privadas con IA, WhatsApp automatizado y gestión inteligente de citas.',
    url: `${siteUrl}/blog`,
    inLanguage: 'es-ES',
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'ClinicNova',
      url: siteUrl
    },
    blogPost: articles.map(a => ({
      '@type': 'BlogPosting',
      headline: a.title,
      description: a.excerpt,
      url: `${siteUrl}/blog/${a.slug}`,
      datePublished: a.publishedAt,
      image: a.coverImage,
      author: {
        '@type': 'Person',
        name: a.author
      }
    }))
  };
};

export const generateBlogPostSchema = (article: {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  coverImage: string;
  author: string;
  authorRole: string;
  readTime: number;
  tags: string[];
  category: string;
}) => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  const articleUrl = `${siteUrl}/blog/${article.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': articleUrl,
    headline: article.title,
    description: article.excerpt,
    url: articleUrl,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: 'es-ES',
    image: {
      '@type': 'ImageObject',
      url: article.coverImage,
      width: 1200,
      height: 630
    },
    author: {
      '@type': 'Person',
      name: article.author,
      jobTitle: article.authorRole,
      url: siteUrl,
      worksFor: {
        '@type': 'Organization',
        name: 'ClinicNova',
        url: siteUrl
      }
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'ClinicNova',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/129e651643fee2460e2866f725d6f05e.png',
        width: 200,
        height: 60
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl
    },
    keywords: article.tags.join(', '),
    articleSection: article.category,
    timeRequired: `PT${article.readTime}M`,
    isPartOf: {
      '@type': 'Blog',
      '@id': `${siteUrl}/blog`,
      name: 'Blog ClinicNova'
    }
  };
};

export const generateArticleBreadcrumbSchema = (article: { slug: string; title: string; category: string }) => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: siteUrl
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${siteUrl}/blog`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.category,
        item: `${siteUrl}/blog/${article.slug}`
      }
    ]
  };
};

export const generateDemoPageSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Demo ClinicNova - Automatización con IA para Clínicas',
    description: 'Mira en vídeo cómo ClinicNova automatiza la gestión de citas, WhatsApp y recordatorios en clínicas dentales, estéticas y médicas con inteligencia artificial.',
    url: `${siteUrl}/demo`,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
};

export const generatePrivacyPolicySchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Política de Privacidad - ClinicNova',
    description: 'Política de privacidad de ClinicNova. Información sobre el tratamiento de datos personales, derechos de los usuarios y cumplimiento del RGPD.',
    url: `${siteUrl}/politica-de-privacidad`,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
};

export const generateLegalNoticeSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Aviso Legal - ClinicNova',
    description: 'Aviso legal de ClinicNova. Información legal sobre el uso del sitio web, condiciones generales y datos identificativos de la empresa.',
    url: `${siteUrl}/aviso-legal`,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
};

export const generateTerminosDeUsoSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Términos de Uso - ClinicNova',
    description: 'Términos de uso de ClinicNova. Condiciones generales de contratación, derechos y obligaciones de los usuarios de la plataforma de gestión de clínicas.',
    url: `${siteUrl}/terminos-de-uso`,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
};

export const generateCookiePolicySchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Política de Cookies - ClinicNova',
    description: 'Política de cookies de ClinicNova. Información detallada sobre las cookies que utilizamos, su finalidad, duración y cómo gestionarlas según el RGPD.',
    url: `${siteUrl}/politica-de-cookies`,
    inLanguage: 'es-ES',
    dateModified: '2025-07-14',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
  };
};

export const generateClinicasDentalesSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestión Clínicas Dentales con IA y WhatsApp | ClinicNova',
    description: 'ClinicNova automatiza tu clínica dental con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/clinicas-dentales`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: { '@type': 'Country', name: 'España' },
      description: 'Automatización completa para clínicas dentales: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Clínicas Dentales', item: `${siteUrl}/clinicas-dentales` }
      ]
    }
  };
};

export const generateClinicasEsteticasSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestión Clínicas Estéticas con IA y WhatsApp | ClinicNova',
    description: 'ClinicNova automatiza tu clínica estética con IA: WhatsApp automatizado, instrucciones pre/post tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/clinicas-esteticas`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: { '@type': 'Country', name: 'España' },
      description: 'Automatización diseñada para clínicas estéticas: instrucciones de tratamiento, listas de espera y fidelización de pacientes con IA.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Clínicas Estéticas', item: `${siteUrl}/clinicas-esteticas` }
      ]
    }
  };
};

export const generateClinicasMedicasSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestión Clínicas Médicas Privadas con IA | ClinicNova',
    description: 'ClinicNova automatiza tu clínica médica privada con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.',
    url: `${siteUrl}/clinicas-medicas`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Médicas Privadas',
      serviceType: 'Automatización de Clínicas Médicas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: { '@type': 'Country', name: 'España' },
      description: 'Automatización completa para clínicas médicas privadas: recordatorios multicapa, instrucciones pre-consulta y seguimientos automáticos.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Clínicas Médicas', item: `${siteUrl}/clinicas-medicas` }
      ]
    }
  };
};

export const generatePruebaWhatsAppSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Prueba el Asistente IA de ClinicNova por WhatsApp | Demo Gratis',
    description: 'Prueba ahora mismo el asistente de inteligencia artificial de ClinicNova directamente por WhatsApp. Comprueba cómo gestiona citas, responde pacientes y funciona 24/7 en tu clínica.',
    url: `${siteUrl}/prueba-whatsapp`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    potentialAction: {
      '@type': 'InteractAction',
      name: 'Probar asistente IA por WhatsApp',
      description: 'Inicia una conversación con el asistente de ClinicNova por WhatsApp para ver cómo funciona la automatización de citas en tiempo real',
      target: 'https://wa.me/34618298911'
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Prueba WhatsApp', item: `${siteUrl}/prueba-whatsapp` }
      ]
    }
  };
};

export const generateMadridLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Madrid | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Madrid con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-madrid`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Madrid',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Madrid',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Madrid: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Madrid'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Madrid', item: `${siteUrl}/software-gestion-clinica-dental-madrid` }
      ]
    }
  };
};

export const generateMadridLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Madrid',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-madrid`,
    url: `${siteUrl}/software-gestion-clinica-dental-madrid`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Madrid',
      addressRegion: 'Comunidad de Madrid',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 40.4168,
      longitude: -3.7038
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Madrid',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Madrid. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateBarcelonaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Barcelona | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Barcelona con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-barcelona`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Barcelona',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Barcelona',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Barcelona: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Barcelona'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Barcelona', item: `${siteUrl}/software-gestion-clinica-dental-barcelona` }
      ]
    }
  };
};

export const generateBarcelonaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Barcelona',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-barcelona`,
    url: `${siteUrl}/software-gestion-clinica-dental-barcelona`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Barcelona',
      addressRegion: 'Cataluña',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 41.3851,
      longitude: 2.1734
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Barcelona',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Barcelona. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateValenciaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Valencia | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Valencia con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-valencia`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Valencia',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Valencia',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Valencia: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Valencia'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Valencia', item: `${siteUrl}/software-gestion-clinica-dental-valencia` }
      ]
    }
  };
};

export const generateValenciaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Valencia',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-valencia`,
    url: `${siteUrl}/software-gestion-clinica-dental-valencia`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Valencia',
      addressRegion: 'Comunidad Valenciana',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 39.4699,
      longitude: -0.3763
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Valencia',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Valencia. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateSevillaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Sevilla | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Sevilla con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-sevilla`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Sevilla',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Sevilla',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Sevilla: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Sevilla'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Sevilla', item: `${siteUrl}/software-gestion-clinica-dental-sevilla` }
      ]
    }
  };
};

export const generateSevillaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Sevilla',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-sevilla`,
    url: `${siteUrl}/software-gestion-clinica-dental-sevilla`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Sevilla',
      addressRegion: 'Andalucía',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 37.3891,
      longitude: -5.9845
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Sevilla',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Sevilla. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateMalagaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Málaga | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Málaga con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-malaga`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Málaga',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Málaga',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Málaga: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Málaga'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Málaga', item: `${siteUrl}/software-gestion-clinica-dental-malaga` }
      ]
    }
  };
};

export const generateMalagaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Málaga',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-malaga`,
    url: `${siteUrl}/software-gestion-clinica-dental-malaga`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Málaga',
      addressRegion: 'Andalucía',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 36.7213,
      longitude: -4.4214
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Málaga',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Málaga. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateBilbaoLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Bilbao | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Bilbao con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-bilbao`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Bilbao',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Bilbao',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Bilbao: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Bilbao'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Bilbao', item: `${siteUrl}/software-gestion-clinica-dental-bilbao` }
      ]
    }
  };
};

export const generateBilbaoLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Bilbao',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-bilbao`,
    url: `${siteUrl}/software-gestion-clinica-dental-bilbao`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bilbao',
      addressRegion: 'País Vasco',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 43.263,
      longitude: -2.935
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Bilbao',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Bilbao. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateAlicanteLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Alicante | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Alicante con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-alicante`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Dentales en Alicante',
      serviceType: 'Automatización de Clínicas Dentales con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Alicante',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas dentales de Alicante: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Alicante'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Alicante', item: `${siteUrl}/software-gestion-clinica-dental-alicante` }
      ]
    }
  };
};

export const generateAlicanteLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Dentales Alicante',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-dental-alicante`,
    url: `${siteUrl}/software-gestion-clinica-dental-alicante`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Alicante',
      addressRegion: 'Comunidad Valenciana',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.3452,
      longitude: -0.481
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Alicante',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas dentales en Alicante. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.'
  };
};

export const generateMadridEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Madrid | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Madrid con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-madrid`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Madrid',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Madrid',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Madrid: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Madrid'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Madrid', item: `${siteUrl}/software-gestion-clinica-estetica-madrid` }
      ]
    }
  };
};

export const generateMadridEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Madrid',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-madrid`,
    url: `${siteUrl}/software-gestion-clinica-estetica-madrid`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Madrid',
      addressRegion: 'Comunidad de Madrid',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 40.4168,
      longitude: -3.7038
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Madrid',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Madrid. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateBarcelonaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Barcelona | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Barcelona con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-barcelona`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Barcelona',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Barcelona',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Barcelona: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Barcelona'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Barcelona', item: `${siteUrl}/software-gestion-clinica-estetica-barcelona` }
      ]
    }
  };
};

export const generateBarcelonaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Barcelona',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-barcelona`,
    url: `${siteUrl}/software-gestion-clinica-estetica-barcelona`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Barcelona',
      addressRegion: 'Cataluña',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 41.3851,
      longitude: 2.1734
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Barcelona',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Barcelona. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateValenciaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Valencia | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Valencia con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-valencia`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Valencia',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Valencia',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Valencia: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Valencia'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Valencia', item: `${siteUrl}/software-gestion-clinica-estetica-valencia` }
      ]
    }
  };
};

export const generateValenciaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Valencia',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-valencia`,
    url: `${siteUrl}/software-gestion-clinica-estetica-valencia`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Valencia',
      addressRegion: 'Comunidad Valenciana',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 39.4699,
      longitude: -0.3763
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Valencia',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Valencia. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateSevillaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Sevilla | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Sevilla con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-sevilla`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Sevilla',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Sevilla',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Sevilla: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Sevilla'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Sevilla', item: `${siteUrl}/software-gestion-clinica-estetica-sevilla` }
      ]
    }
  };
};

export const generateSevillaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Sevilla',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-sevilla`,
    url: `${siteUrl}/software-gestion-clinica-estetica-sevilla`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Sevilla',
      addressRegion: 'Andalucía',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 37.3891,
      longitude: -5.9845
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Sevilla',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Sevilla. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateMalagaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Málaga | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Málaga con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-malaga`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Málaga',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Málaga',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Málaga: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Málaga'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Málaga', item: `${siteUrl}/software-gestion-clinica-estetica-malaga` }
      ]
    }
  };
};

export const generateMalagaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Málaga',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-malaga`,
    url: `${siteUrl}/software-gestion-clinica-estetica-malaga`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Málaga',
      addressRegion: 'Andalucía',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 36.7213,
      longitude: -4.4214
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Málaga',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Málaga. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateBilbaoEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Bilbao | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Bilbao con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-bilbao`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Bilbao',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Bilbao',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Bilbao: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Bilbao'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Bilbao', item: `${siteUrl}/software-gestion-clinica-estetica-bilbao` }
      ]
    }
  };
};

export const generateBilbaoEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Bilbao',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-bilbao`,
    url: `${siteUrl}/software-gestion-clinica-estetica-bilbao`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bilbao',
      addressRegion: 'País Vasco',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 43.263,
      longitude: -2.935
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Bilbao',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Bilbao. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

export const generateAlicanteEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Estetica Alicante | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas estéticas en Alicante con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-estetica-alicante`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-03',
    isPartOf: {
      '@type': 'WebSite',
      name: 'ClinicNova',
      url: siteUrl,
    },
    about: {
      '@type': 'Service',
      name: 'Software de Gestión para Clínicas Estéticas en Alicante',
      serviceType: 'Automatización de Clínicas Estéticas con IA',
      provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl },
      areaServed: {
        '@type': 'City',
        name: 'Alicante',
        containedInPlace: { '@type': 'Country', name: 'España' }
      },
      description: 'Automatización completa para clínicas estéticas de Alicante: WhatsApp con IA, instrucciones pre/post tratamiento y gestión de agenda. Aumenta retención un 71%.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: 'Prueba gratuita 14 días en Alicante'
      }
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Software gestión clínica estética Alicante', item: `${siteUrl}/software-gestion-clinica-estetica-alicante` }
      ]
    }
  };
};

export const generateAlicanteEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ClinicNova - Software Gestión Clínicas Estéticas Alicante',
    image: `${siteUrl}/logo.png`,
    '@id': `${siteUrl}/software-gestion-clinica-estetica-alicante`,
    url: `${siteUrl}/software-gestion-clinica-estetica-alicante`,
    telephone: '+34-683-258-693',
    email: 'xtechconsultantit@gmail.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Alicante',
      addressRegion: 'Comunidad Valenciana',
      addressCountry: 'ES'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.3452,
      longitude: -0.481
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00'
      }
    ],
    sameAs: [
      'https://linkedin.com/company/clinicnova',
      'https://instagram.com/clinicnova',
      'https://youtube.com/@clinicnova'
    ],
    areaServed: {
      '@type': 'City',
      name: 'Alicante',
      containedInPlace: { '@type': 'Country', name: 'España' }
    },
    priceRange: '€€',
    description: 'Software de gestión con IA para clínicas estéticas en Alicante. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas. Prueba gratuita 14 días.'
  };
};

// === Zaragoza Dental ===
export const generateZaragozaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Zaragoza | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Zaragoza con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-zaragoza`,
    inLanguage: 'es-ES',
    dateModified: '2026-06-13',
    isPartOf: { '@type': 'WebSite', name: 'ClinicNova', url: siteUrl },
    about: { '@type': 'Service', name: 'Software de Gestión para Clínicas Dentales en Zaragoza', serviceType: 'Automatización de Clínicas Dentales con IA', provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl }, areaServed: { '@type': 'City', name: 'Zaragoza', containedInPlace: { '@type': 'Country', name: 'España' } }, description: 'Automatización completa para clínicas dentales de Zaragoza: WhatsApp con IA, recordatorios de citas y gestión de agenda. Reduce ausencias un 70%.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: 'Prueba gratuita 14 días en Zaragoza' } },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Zaragoza', item: `${siteUrl}/software-gestion-clinica-dental-zaragoza` }] }
  };
};
export const generateZaragozaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'ClinicNova - Software Gestión Clínicas Dentales Zaragoza', image: `${siteUrl}/logo.png`, '@id': `${siteUrl}/software-gestion-clinica-dental-zaragoza`, url: `${siteUrl}/software-gestion-clinica-dental-zaragoza`, telephone: '+34-683-258-693', email: 'xtechconsultantit@gmail.com', address: { '@type': 'PostalAddress', addressLocality: 'Zaragoza', addressRegion: 'Aragón', addressCountry: 'ES' }, geo: { '@type': 'GeoCoordinates', latitude: 41.6488, longitude: -0.8891 }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '18:00' }], sameAs: ['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'], areaServed: { '@type': 'City', name: 'Zaragoza', containedInPlace: { '@type': 'Country', name: 'España' } }, priceRange: '€€', description: 'Software de gestión con IA para clínicas dentales en Zaragoza. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.' };
};

// === Granada Dental ===
export const generateGranadaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Granada | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Granada con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-granada`, inLanguage: 'es-ES', dateModified: '2026-06-13',
    isPartOf: { '@type': 'WebSite', name: 'ClinicNova', url: siteUrl },
    about: { '@type': 'Service', name: 'Software de Gestión para Clínicas Dentales en Granada', serviceType: 'Automatización de Clínicas Dentales con IA', provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl }, areaServed: { '@type': 'City', name: 'Granada', containedInPlace: { '@type': 'Country', name: 'España' } }, description: 'Automatización completa para clínicas dentales de Granada: WhatsApp con IA, recordatorios de citas y gestión de agenda.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: 'Prueba gratuita 14 días en Granada' } },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Granada', item: `${siteUrl}/software-gestion-clinica-dental-granada` }] }
  };
};
export const generateGranadaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'ClinicNova - Software Gestión Clínicas Dentales Granada', image: `${siteUrl}/logo.png`, '@id': `${siteUrl}/software-gestion-clinica-dental-granada`, url: `${siteUrl}/software-gestion-clinica-dental-granada`, telephone: '+34-683-258-693', email: 'xtechconsultantit@gmail.com', address: { '@type': 'PostalAddress', addressLocality: 'Granada', addressRegion: 'Andalucía', addressCountry: 'ES' }, geo: { '@type': 'GeoCoordinates', latitude: 37.1773, longitude: -3.5986 }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '18:00' }], sameAs: ['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'], areaServed: { '@type': 'City', name: 'Granada', containedInPlace: { '@type': 'Country', name: 'España' } }, priceRange: '€€', description: 'Software de gestión con IA para clínicas dentales en Granada. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.' };
};

// === Murcia Dental ===
export const generateMurciaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Murcia | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Murcia con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-murcia`, inLanguage: 'es-ES', dateModified: '2026-06-13',
    isPartOf: { '@type': 'WebSite', name: 'ClinicNova', url: siteUrl },
    about: { '@type': 'Service', name: 'Software de Gestión para Clínicas Dentales en Murcia', serviceType: 'Automatización de Clínicas Dentales con IA', provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl }, areaServed: { '@type': 'City', name: 'Murcia', containedInPlace: { '@type': 'Country', name: 'España' } }, description: 'Automatización completa para clínicas dentales de Murcia: WhatsApp con IA, recordatorios de citas y gestión de agenda.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: 'Prueba gratuita 14 días en Murcia' } },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Murcia', item: `${siteUrl}/software-gestion-clinica-dental-murcia` }] }
  };
};
export const generateMurciaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'ClinicNova - Software Gestión Clínicas Dentales Murcia', image: `${siteUrl}/logo.png`, '@id': `${siteUrl}/software-gestion-clinica-dental-murcia`, url: `${siteUrl}/software-gestion-clinica-dental-murcia`, telephone: '+34-683-258-693', email: 'xtechconsultantit@gmail.com', address: { '@type': 'PostalAddress', addressLocality: 'Murcia', addressRegion: 'Región de Murcia', addressCountry: 'ES' }, geo: { '@type': 'GeoCoordinates', latitude: 37.9922, longitude: -1.1307 }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '18:00' }], sameAs: ['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'], areaServed: { '@type': 'City', name: 'Murcia', containedInPlace: { '@type': 'Country', name: 'España' } }, priceRange: '€€', description: 'Software de gestión con IA para clínicas dentales en Murcia. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.' };
};

// === Valladolid Dental ===
export const generateValladolidLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: 'Software Gestion Clinica Dental Valladolid | ClinicNova IA y WhatsApp',
    description: 'ClinicNova automatiza clínicas dentales en Valladolid con IA: WhatsApp automatizado, recordatorios de citas y gestión inteligente. Reduce ausencias un 70% y aumenta ingresos. Prueba gratis 14 días.',
    url: `${siteUrl}/software-gestion-clinica-dental-valladolid`, inLanguage: 'es-ES', dateModified: '2026-06-13',
    isPartOf: { '@type': 'WebSite', name: 'ClinicNova', url: siteUrl },
    about: { '@type': 'Service', name: 'Software de Gestión para Clínicas Dentales en Valladolid', serviceType: 'Automatización de Clínicas Dentales con IA', provider: { '@type': 'Organization', name: 'ClinicNova', url: siteUrl }, areaServed: { '@type': 'City', name: 'Valladolid', containedInPlace: { '@type': 'Country', name: 'España' } }, description: 'Automatización completa para clínicas dentales de Valladolid: WhatsApp con IA, recordatorios de citas y gestión de agenda.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: 'Prueba gratuita 14 días en Valladolid' } },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Software gestión clínica dental Valladolid', item: `${siteUrl}/software-gestion-clinica-dental-valladolid` }] }
  };
};
export const generateValladolidLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'ClinicNova - Software Gestión Clínicas Dentales Valladolid', image: `${siteUrl}/logo.png`, '@id': `${siteUrl}/software-gestion-clinica-dental-valladolid`, url: `${siteUrl}/software-gestion-clinica-dental-valladolid`, telephone: '+34-683-258-693', email: 'xtechconsultantit@gmail.com', address: { '@type': 'PostalAddress', addressLocality: 'Valladolid', addressRegion: 'Castilla y León', addressCountry: 'ES' }, geo: { '@type': 'GeoCoordinates', latitude: 41.6523, longitude: -4.7245 }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '18:00' }], sameAs: ['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'], areaServed: { '@type': 'City', name: 'Valladolid', containedInPlace: { '@type': 'Country', name: 'España' } }, priceRange: '€€', description: 'Software de gestión con IA para clínicas dentales en Valladolid. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes. Prueba gratuita 14 días.' };
};

// ===== ESTETICA - NUEVAS CIUDADES =====
// === Zaragoza Estetica ===
export const generateZaragozaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return { '@context':'https://schema.org','@type':'WebPage',name:'Software Gestion Clinica Estetica Zaragoza | ClinicNova IA y WhatsApp',description:'ClinicNova automatiza clínicas estéticas en Zaragoza con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',url:`${siteUrl}/software-gestion-clinica-estetica-zaragoza`,inLanguage:'es-ES',dateModified:'2026-06-13',isPartOf:{'@type':'WebSite',name:'ClinicNova',url:siteUrl},about:{'@type':'Service',name:'Software de Gestión para Clínicas Estéticas en Zaragoza',serviceType:'Automatización de Clínicas Estéticas con IA',provider:{'@type':'Organization',name:'ClinicNova',url:siteUrl},areaServed:{'@type':'City',name:'Zaragoza',containedInPlace:{'@type':'Country',name:'España'}},description:'Automatización completa para clínicas estéticas de Zaragoza.',offers:{'@type':'Offer',price:'0',priceCurrency:'EUR',description:'Prueba gratuita 14 días en Zaragoza'}},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:siteUrl},{'@type':'ListItem',position:2,name:'Software gestión clínica estética Zaragoza',item:`${siteUrl}/software-gestion-clinica-estetica-zaragoza`}]}};
};
export const generateZaragozaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'LocalBusiness',name:'ClinicNova - Software Gestión Clínicas Estéticas Zaragoza',image:`${siteUrl}/logo.png`,'@id':`${siteUrl}/software-gestion-clinica-estetica-zaragoza`,url:`${siteUrl}/software-gestion-clinica-estetica-zaragoza`,telephone:'+34-683-258-693',email:'xtechconsultantit@gmail.com',address:{'@type':'PostalAddress',addressLocality:'Zaragoza',addressRegion:'Aragón',addressCountry:'ES'},geo:{'@type':'GeoCoordinates',latitude:41.6488,longitude:-0.8891},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'}],sameAs:['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'],areaServed:{'@type':'City',name:'Zaragoza',containedInPlace:{'@type':'Country',name:'España'}},priceRange:'€€',description:'Software de gestión con IA para clínicas estéticas en Zaragoza. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas.'};
};
// === Granada Estetica ===
export const generateGranadaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'WebPage',name:'Software Gestion Clinica Estetica Granada | ClinicNova IA y WhatsApp',description:'ClinicNova automatiza clínicas estéticas en Granada con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',url:`${siteUrl}/software-gestion-clinica-estetica-granada`,inLanguage:'es-ES',dateModified:'2026-06-13',isPartOf:{'@type':'WebSite',name:'ClinicNova',url:siteUrl},about:{'@type':'Service',name:'Software de Gestión para Clínicas Estéticas en Granada',serviceType:'Automatización de Clínicas Estéticas con IA',provider:{'@type':'Organization',name:'ClinicNova',url:siteUrl},areaServed:{'@type':'City',name:'Granada',containedInPlace:{'@type':'Country',name:'España'}},description:'Automatización completa para clínicas estéticas de Granada.',offers:{'@type':'Offer',price:'0',priceCurrency:'EUR',description:'Prueba gratuita 14 días en Granada'}},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:siteUrl},{'@type':'ListItem',position:2,name:'Software gestión clínica estética Granada',item:`${siteUrl}/software-gestion-clinica-estetica-granada`}]}};
};
export const generateGranadaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'LocalBusiness',name:'ClinicNova - Software Gestión Clínicas Estéticas Granada',image:`${siteUrl}/logo.png`,'@id':`${siteUrl}/software-gestion-clinica-estetica-granada`,url:`${siteUrl}/software-gestion-clinica-estetica-granada`,telephone:'+34-683-258-693',email:'xtechconsultantit@gmail.com',address:{'@type':'PostalAddress',addressLocality:'Granada',addressRegion:'Andalucía',addressCountry:'ES'},geo:{'@type':'GeoCoordinates',latitude:37.1773,longitude:-3.5986},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'}],sameAs:['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'],areaServed:{'@type':'City',name:'Granada',containedInPlace:{'@type':'Country',name:'España'}},priceRange:'€€',description:'Software de gestión con IA para clínicas estéticas en Granada. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas.'};
};
// === Murcia Estetica ===
export const generateMurciaEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'WebPage',name:'Software Gestion Clinica Estetica Murcia | ClinicNova IA y WhatsApp',description:'ClinicNova automatiza clínicas estéticas en Murcia con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',url:`${siteUrl}/software-gestion-clinica-estetica-murcia`,inLanguage:'es-ES',dateModified:'2026-06-13',isPartOf:{'@type':'WebSite',name:'ClinicNova',url:siteUrl},about:{'@type':'Service',name:'Software de Gestión para Clínicas Estéticas en Murcia',serviceType:'Automatización de Clínicas Estéticas con IA',provider:{'@type':'Organization',name:'ClinicNova',url:siteUrl},areaServed:{'@type':'City',name:'Murcia',containedInPlace:{'@type':'Country',name:'España'}},description:'Automatización completa para clínicas estéticas de Murcia.',offers:{'@type':'Offer',price:'0',priceCurrency:'EUR',description:'Prueba gratuita 14 días en Murcia'}},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:siteUrl},{'@type':'ListItem',position:2,name:'Software gestión clínica estética Murcia',item:`${siteUrl}/software-gestion-clinica-estetica-murcia`}]}};
};
export const generateMurciaEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'LocalBusiness',name:'ClinicNova - Software Gestión Clínicas Estéticas Murcia',image:`${siteUrl}/logo.png`,'@id':`${siteUrl}/software-gestion-clinica-estetica-murcia`,url:`${siteUrl}/software-gestion-clinica-estetica-murcia`,telephone:'+34-683-258-693',email:'xtechconsultantit@gmail.com',address:{'@type':'PostalAddress',addressLocality:'Murcia',addressRegion:'Región de Murcia',addressCountry:'ES'},geo:{'@type':'GeoCoordinates',latitude:37.9922,longitude:-1.1307},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'}],sameAs:['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'],areaServed:{'@type':'City',name:'Murcia',containedInPlace:{'@type':'Country',name:'España'}},priceRange:'€€',description:'Software de gestión con IA para clínicas estéticas en Murcia. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas.'};
};
// === Valladolid Estetica ===
export const generateValladolidEsteticaLocalLandingSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'WebPage',name:'Software Gestion Clinica Estetica Valladolid | ClinicNova IA y WhatsApp',description:'ClinicNova automatiza clínicas estéticas en Valladolid con IA: WhatsApp automatizado, instrucciones de tratamiento y gestión inteligente de citas. Aumenta retención un 71%. Prueba gratis 14 días.',url:`${siteUrl}/software-gestion-clinica-estetica-valladolid`,inLanguage:'es-ES',dateModified:'2026-06-13',isPartOf:{'@type':'WebSite',name:'ClinicNova',url:siteUrl},about:{'@type':'Service',name:'Software de Gestión para Clínicas Estéticas en Valladolid',serviceType:'Automatización de Clínicas Estéticas con IA',provider:{'@type':'Organization',name:'ClinicNova',url:siteUrl},areaServed:{'@type':'City',name:'Valladolid',containedInPlace:{'@type':'Country',name:'España'}},description:'Automatización completa para clínicas estéticas de Valladolid.',offers:{'@type':'Offer',price:'0',priceCurrency:'EUR',description:'Prueba gratuita 14 días en Valladolid'}},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:siteUrl},{'@type':'ListItem',position:2,name:'Software gestión clínica estética Valladolid',item:`${siteUrl}/software-gestion-clinica-estetica-valladolid`}]}};
};
export const generateValladolidEsteticaLocalBusinessSchema = () => {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'LocalBusiness',name:'ClinicNova - Software Gestión Clínicas Estéticas Valladolid',image:`${siteUrl}/logo.png`,'@id':`${siteUrl}/software-gestion-clinica-estetica-valladolid`,url:`${siteUrl}/software-gestion-clinica-estetica-valladolid`,telephone:'+34-683-258-693',email:'xtechconsultantit@gmail.com',address:{'@type':'PostalAddress',addressLocality:'Valladolid',addressRegion:'Castilla y León',addressCountry:'ES'},geo:{'@type':'GeoCoordinates',latitude:41.6523,longitude:-4.7245},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'}],sameAs:['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'],areaServed:{'@type':'City',name:'Valladolid',containedInPlace:{'@type':'Country',name:'España'}},priceRange:'€€',description:'Software de gestión con IA para clínicas estéticas en Valladolid. Automatización de WhatsApp, instrucciones de tratamiento y gestión inteligente de citas.'};
};

// ===== MEDICA - TODAS LAS CIUDADES =====
function makeMedicaLanding(city: string, region: string, slug: string) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'WebPage',name:`Software Gestion Clinica Medica ${city} | ClinicNova IA y WhatsApp`,description:`ClinicNova automatiza clínicas médicas privadas en ${city} con IA: WhatsApp automatizado, recordatorios médicos y gestión inteligente de pacientes. Alcanza el 95% de confirmaciones. Prueba gratis 14 días.`,url:`${siteUrl}/${slug}`,inLanguage:'es-ES',dateModified:'2026-06-13',isPartOf:{'@type':'WebSite',name:'ClinicNova',url:siteUrl},about:{'@type':'Service',name:`Software de Gestión para Clínicas Médicas en ${city}`,serviceType:'Automatización de Clínicas Médicas con IA',provider:{'@type':'Organization',name:'ClinicNova',url:siteUrl},areaServed:{'@type':'City',name:city,containedInPlace:{'@type':'Country',name:'España'}},description:`Automatización completa para clínicas médicas de ${city}: WhatsApp con IA, recordatorios multicapa y seguimiento de pacientes.`,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR',description:`Prueba gratuita 14 días en ${city}`}},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:siteUrl},{'@type':'ListItem',position:2,name:`Software gestión clínica médica ${city}`,item:`${siteUrl}/${slug}`}]}};
}
function makeMedicaBusiness(city: string, region: string, slug: string, lat: number, lon: number) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
  return {'@context':'https://schema.org','@type':'LocalBusiness',name:`ClinicNova - Software Gestión Clínicas Médicas ${city}`,image:`${siteUrl}/logo.png`,'@id':`${siteUrl}/${slug}`,url:`${siteUrl}/${slug}`,telephone:'+34-683-258-693',email:'xtechconsultantit@gmail.com',address:{'@type':'PostalAddress',addressLocality:city,addressRegion:region,addressCountry:'ES'},geo:{'@type':'GeoCoordinates',latitude:lat,longitude:lon},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'}],sameAs:['https://linkedin.com/company/clinicnova','https://instagram.com/clinicnova','https://youtube.com/@clinicnova'],areaServed:{'@type':'City',name:city,containedInPlace:{'@type':'Country',name:'España'}},priceRange:'€€',description:`Software de gestión con IA para clínicas médicas privadas en ${city}. Automatización de WhatsApp, recordatorios de citas y gestión inteligente de pacientes.`};
}

export const generateMadridMedicaLocalLandingSchema = () => makeMedicaLanding('Madrid','Comunidad de Madrid','software-gestion-clinica-medica-madrid');
export const generateMadridMedicaLocalBusinessSchema = () => makeMedicaBusiness('Madrid','Comunidad de Madrid','software-gestion-clinica-medica-madrid',40.4168,-3.7038);
export const generateBarcelonaMedicaLocalLandingSchema = () => makeMedicaLanding('Barcelona','Cataluña','software-gestion-clinica-medica-barcelona');
export const generateBarcelonaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Barcelona','Cataluña','software-gestion-clinica-medica-barcelona',41.3851,2.1734);
export const generateValenciaMedicaLocalLandingSchema = () => makeMedicaLanding('Valencia','Comunidad Valenciana','software-gestion-clinica-medica-valencia');
export const generateValenciaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Valencia','Comunidad Valenciana','software-gestion-clinica-medica-valencia',39.4699,-0.3763);
export const generateSevillaMedicaLocalLandingSchema = () => makeMedicaLanding('Sevilla','Andalucía','software-gestion-clinica-medica-sevilla');
export const generateSevillaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Sevilla','Andalucía','software-gestion-clinica-medica-sevilla',37.3891,-5.9845);
export const generateMalagaMedicaLocalLandingSchema = () => makeMedicaLanding('Málaga','Andalucía','software-gestion-clinica-medica-malaga');
export const generateMalagaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Málaga','Andalucía','software-gestion-clinica-medica-malaga',36.7213,-4.4214);
export const generateBilbaoMedicaLocalLandingSchema = () => makeMedicaLanding('Bilbao','País Vasco','software-gestion-clinica-medica-bilbao');
export const generateBilbaoMedicaLocalBusinessSchema = () => makeMedicaBusiness('Bilbao','País Vasco','software-gestion-clinica-medica-bilbao',43.263,-2.935);
export const generateAlicanteMedicaLocalLandingSchema = () => makeMedicaLanding('Alicante','Comunidad Valenciana','software-gestion-clinica-medica-alicante');
export const generateAlicanteMedicaLocalBusinessSchema = () => makeMedicaBusiness('Alicante','Comunidad Valenciana','software-gestion-clinica-medica-alicante',38.3452,-0.481);
export const generateZaragozaMedicaLocalLandingSchema = () => makeMedicaLanding('Zaragoza','Aragón','software-gestion-clinica-medica-zaragoza');
export const generateZaragozaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Zaragoza','Aragón','software-gestion-clinica-medica-zaragoza',41.6488,-0.8891);
export const generateGranadaMedicaLocalLandingSchema = () => makeMedicaLanding('Granada','Andalucía','software-gestion-clinica-medica-granada');
export const generateGranadaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Granada','Andalucía','software-gestion-clinica-medica-granada',37.1773,-3.5986);
export const generateMurciaMedicaLocalLandingSchema = () => makeMedicaLanding('Murcia','Región de Murcia','software-gestion-clinica-medica-murcia');
export const generateMurciaMedicaLocalBusinessSchema = () => makeMedicaBusiness('Murcia','Región de Murcia','software-gestion-clinica-medica-murcia',37.9922,-1.1307);
export const generateValladolidMedicaLocalLandingSchema = () => makeMedicaLanding('Valladolid','Castilla y León','software-gestion-clinica-medica-valladolid');
export const generateValladolidMedicaLocalBusinessSchema = () => makeMedicaBusiness('Valladolid','Castilla y León','software-gestion-clinica-medica-valladolid',41.6523,-4.7245);