import type { Metadata } from 'next';
import { blogArticles, type BlogArticle } from '@/mocks/blog';
import ClientCatchAll from '../ClientCatchAll';

const siteUrl = 'https://clinic-nova.com';

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const fullPath = slug.join('/');

  // 1. Manejo de Artículos de Blog Individuales
  if (slug[0] === 'blog' && slug[1]) {
    const articleSlug = slug[1];
    const article = blogArticles.find((a) => a.slug === articleSlug);

    if (article) {
      return {
        title: `${article.title} | ClinicNova`,
        description: article.excerpt,
        alternates: {
          canonical: `${siteUrl}/blog/${article.slug}`,
        },
        openGraph: {
          title: article.title,
          description: article.excerpt,
          url: `${siteUrl}/blog/${article.slug}`,
          type: 'article',
          publishedTime: article.publishedAt,
          authors: [article.author],
          images: [
            {
              url: article.coverImage,
              width: 1200,
              height: 630,
              alt: article.title,
            },
          ],
        },
        twitter: {
          card: 'summary_large_image',
          title: article.title,
          description: article.excerpt,
          images: [article.coverImage],
        },
      };
    }
  }

  // 2. Blog Principal
  if (fullPath === 'blog') {
    return {
      title: 'Blog de Gestión y Automatización para Clínicas Privadas | ClinicNova',
      description:
        'Artículos, guías y comparativas sobre reducción de ausencias, WhatsApp con IA y gestión de citas en clínicas dentales, estéticas y médicas.',
      alternates: {
        canonical: `${siteUrl}/blog`,
      },
    };
  }

  // 3. Páginas de Especialidad
  if (fullPath === 'clinicas-dentales') {
    return {
      title: 'Software para Clínicas Dentales con WhatsApp e IA | ClinicNova',
      description:
        'Automatiza citas de revisiones, limpiezas e implantes. Recordatorios interactivos anti-ausencias e integración directa con Google Calendar.',
      alternates: {
        canonical: `${siteUrl}/clinicas-dentales`,
      },
    };
  }

  if (fullPath === 'clinicas-esteticas') {
    return {
      title: 'Software para Clínicas Estéticas con WhatsApp 24/7 | ClinicNova',
      description:
        'Atención 24/7 de tratamientos, neuromoduladores, ácido hialurónico y captación de pacientes en centros de medicina estética.',
      alternates: {
        canonical: `${siteUrl}/clinicas-esteticas`,
      },
    };
  }

  if (fullPath === 'clinicas-medicas') {
    return {
      title: 'Software para Policlínicas y Centros Médicos | ClinicNova',
      description:
        'Gestión multidoctor, multigabinete y multiagenda médica con IA en WhatsApp. Reduce llamadas a recepción y elimina solapamientos.',
      alternates: {
        canonical: `${siteUrl}/clinicas-medicas`,
      },
    };
  }

  if (fullPath === 'prueba-whatsapp') {
    return {
      title: 'Prueba el Asistente IA de WhatsApp en Vivo | ClinicNova',
      description:
        'Interactúa en directo con el asistente de WhatsApp para clínicas. Comprueba cómo agenda citas, responde dudas y rescata cancelaciones.',
      alternates: {
        canonical: `${siteUrl}/prueba-whatsapp`,
      },
    };
  }

  if (fullPath === 'demo') {
    return {
      title: 'Solicitar Demostración de ClinicNova para tu Clínica',
      description:
        'Reserva una demostración guiada de 15 minutos y descubre cómo ClinicNova automatiza la recepción de tu consulta médica.',
      alternates: {
        canonical: `${siteUrl}/demo`,
      },
    };
  }

  // 4. Páginas Locales por Ciudad
  if (fullPath.startsWith('software-gestion-clinica-dental-')) {
    const city = fullPath.replace('software-gestion-clinica-dental-', '');
    const capitalizedCity = city.charAt(0).toUpperCase() + city.slice(1);
    return {
      title: `Software Gestión Clínica Dental en ${capitalizedCity} | ClinicNova IA y WhatsApp`,
      description: `ClinicNova automatiza clínicas dentales en ${capitalizedCity} con IA: WhatsApp automatizado, recordatorios y rescate de citas. Prueba gratis 14 días.`,
      alternates: {
        canonical: `${siteUrl}/${fullPath}`,
      },
    };
  }

  if (fullPath.startsWith('software-gestion-clinica-estetica-')) {
    const city = fullPath.replace('software-gestion-clinica-estetica-', '');
    const capitalizedCity = city.charAt(0).toUpperCase() + city.slice(1);
    return {
      title: `Software Gestión Clínica Estética en ${capitalizedCity} | ClinicNova`,
      description: `Automatización 24/7 para centros de medicina estética en ${capitalizedCity}. Gestión de citas y resolución de dudas por WhatsApp.`,
      alternates: {
        canonical: `${siteUrl}/${fullPath}`,
      },
    };
  }

  if (fullPath.startsWith('software-gestion-clinica-medica-')) {
    const city = fullPath.replace('software-gestion-clinica-medica-', '');
    const capitalizedCity = city.charAt(0).toUpperCase() + city.slice(1);
    return {
      title: `Software Gestión Policlínica y Centro Médico en ${capitalizedCity} | ClinicNova`,
      description: `Gestión médica multidoctor y multiagenda en ${capitalizedCity}. Integración con Google Calendar y WhatsApp oficial.`,
      alternates: {
        canonical: `${siteUrl}/${fullPath}`,
      },
    };
  }

  // 5. Fallback por defecto
  return {
    title: 'ClinicNova | Software Clínico & Asistente IA 24/7',
    description:
      'Automatiza la captación de citas, recordatorios y rescate de cancelaciones por WhatsApp 24/7 en tu clínica médica, dental o estética.',
    alternates: {
      canonical: `${siteUrl}/${fullPath}`,
    },
  };
}

export default async function CatchAllPage({ params }: PageProps) {
  const { slug } = await params;
  let article: BlogArticle | undefined;

  if (slug[0] === 'blog' && slug[1]) {
    article = blogArticles.find((a) => a.slug === slug[1]);
  }

  return (
    <>
      {/* Marcado JSON-LD enriquecido cuando es un artículo de blog */}
      {article && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'BlogPosting',
                mainEntityOfPage: {
                  '@type': 'WebPage',
                  '@id': `${siteUrl}/blog/${article.slug}`,
                },
                headline: article.title,
                description: article.excerpt,
                image: article.coverImage,
                author: {
                  '@type': 'Person',
                  name: article.author,
                  jobTitle: article.authorRole,
                },
                publisher: {
                  '@type': 'Organization',
                  name: 'ClinicNova',
                  logo: {
                    '@type': 'ImageObject',
                    url: `${siteUrl}/original-icon.png`,
                  },
                },
                datePublished: article.publishedAt,
                dateModified: article.publishedAt,
                articleBody: article.excerpt,
              }),
            }}
          />

          {/* Marcado Semántico SSR para indexación inmediata de Googlebot y LLMs */}
          <article className="sr-only">
            <h1>{article.title}</h1>
            <p>{article.excerpt}</p>
            <time dateTime={article.publishedAt}>{article.publishedAt}</time>
            <span>Por {article.author}</span>
            {article.content?.map((section, idx) => (
              <div key={idx}>
                {section.type === 'h2' && <h2>{section.text}</h2>}
                {section.type === 'h3' && <h3>{section.text}</h3>}
                {section.type === 'paragraph' && <p>{section.text}</p>}
                {section.type === 'list' && (
                  <ul>
                    {section.items?.map((item, itemIdx) => (
                      <li key={itemIdx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </article>
        </>
      )}

      {/* Aplicación React Router en Cliente */}
      <ClientCatchAll />
    </>
  );
}
