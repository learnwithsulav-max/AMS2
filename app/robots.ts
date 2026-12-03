import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/sites/admin/'],
      },
    ],
    sitemap: 'https://www.sulavs.com.np/sitemap.xml',
  };
}
