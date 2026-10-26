import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ClinicNova | Software Clínico & Asistente IA',
    short_name: 'ClinicNova',
    description: 'Plataforma médica de gestión clínica, agenda y automatización de WhatsApp 24/7.',
    start_url: '/admin/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FFFFFF',
    theme_color: '#0284C7',
    lang: 'es',
    categories: ['medical', 'business', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Agenda de Citas',
        short_name: 'Citas',
        description: 'Ver y gestionar citas en tiempo real',
        url: '/admin/citas',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Dashboard',
        short_name: 'Inicio',
        description: 'Resumen general de la clínica',
        url: '/admin/dashboard',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Pacientes',
        short_name: 'Pacientes',
        description: 'Directorio de pacientes',
        url: '/admin/pacientes',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Facturas',
        short_name: 'Facturas',
        description: 'Facturación y cobros',
        url: '/admin/facturas',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
    ],
  };
}
