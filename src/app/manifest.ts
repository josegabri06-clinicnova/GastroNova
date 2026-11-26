import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GastroNova | Software de Hostelería & Asistente IA',
    short_name: 'GastroNova',
    description:
      'Plataforma integral de gestión para restaurantes: reservas por WhatsApp, lectura de albaranes con IA, control de caja, P&G y personal.',
    start_url: '/admin/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FBFBFA',
    theme_color: '#183B6B',
    lang: 'es',
    categories: ['food', 'business', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192x192.png?v=20261126_gn',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512x512.png?v=20261126_gn',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/apple-touch-icon.png?v=20261126_gn',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Reservas',
        short_name: 'Reservas',
        description: 'Ver y gestionar reservas en tiempo real',
        url: '/admin/reservas',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Dashboard',
        short_name: 'Inicio',
        description: 'Resumen general del restaurante',
        url: '/admin/dashboard',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Albaranes IA',
        short_name: 'Albaranes',
        description: 'Lectura automática de albaranes y facturas',
        url: '/admin/albaranes',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Caja y Cierre',
        short_name: 'Caja',
        description: 'Control diario de caja y propinas',
        url: '/admin/caja',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
    ],
  };
}
