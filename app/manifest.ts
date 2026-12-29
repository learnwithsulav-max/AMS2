import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'SulavS',
    short_name: 'SulavS',
    description: 'Everything You Need, One Digital Hub.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F4F7FA',
    theme_color: '#1B538D',
    icons: [
      { src: '/brand/01_Logo/sulavs-icon-192.png?v=20261229', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/01_Logo/sulavs-icon-512.png?v=20261229', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
