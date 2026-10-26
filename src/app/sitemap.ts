import type { MetadataRoute } from 'next';
import { blogArticles } from '@/mocks/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://clinic-nova.com';
  const currentDate = new Date().toISOString().split('T')[0];

  // 1. Páginas Principales
  const mainPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/clinicas-dentales`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/clinicas-esteticas`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/clinicas-medicas`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/demo`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/prueba-whatsapp`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.85,
    },
  ];

  // 2. Artículos del Blog Especializados (Crucial para el ranking en Google e indexación de IA)
  const blogPages: MetadataRoute.Sitemap = blogArticles.map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: article.publishedAt || currentDate,
    changeFrequency: 'weekly',
    priority: article.slug === 'software-gestion-clinica-dental-comparativa' ? 0.9 : 0.8,
  }));

  // 3. Ciudades Principales para Landing Pages Locales
  const cities = [
    'madrid',
    'barcelona',
    'valencia',
    'sevilla',
    'malaga',
    'bilbao',
    'alicante',
    'zaragoza',
    'granada',
    'murcia',
    'valladolid',
  ];

  const localDentalPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${baseUrl}/software-gestion-clinica-dental-${city}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const localEsteticaPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${baseUrl}/software-gestion-clinica-estetica-${city}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const localMedicaPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${baseUrl}/software-gestion-clinica-medica-${city}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const localBlogPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${baseUrl}/blog-automatizacion-clinicas-${city}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  // 4. Páginas Legales y de Cumplimiento
  const legalPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/politica-de-privacidad`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/aviso-legal`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/politica-de-cookies`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terminos-de-uso`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  return [
    ...mainPages,
    ...blogPages,
    ...localDentalPages,
    ...localEsteticaPages,
    ...localMedicaPages,
    ...localBlogPages,
    ...legalPages,
  ];
}
