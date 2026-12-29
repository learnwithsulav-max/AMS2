import './globals.css';
import { I18nProvider } from '@/lib/i18n';
import type { Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Noto_Sans_Devanagari, Poppins } from 'next/font/google';
import type { Metadata } from 'next';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SulavS',
  description: 'One trusted digital hub for Nepali households, businesses, professionals and diaspora services.',
  metadataBase: new URL('https://www.sulavs.com.np'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'ne_NP',
    alternateLocale: ['en_US'],
    url: 'https://www.sulavs.com.np',
    title: 'SulavS | Everything You Need, One Digital Hub.',
    description: 'One trusted digital hub for Nepali households, businesses, professionals and diaspora services.',
    siteName: 'SulavS',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SulavS | Everything You Need, One Digital Hub.',
    description: 'One trusted digital hub for Nepali households, businesses, professionals and diaspora services.',
  },
  manifest: '/manifest.webmanifest',
  applicationName: 'SulavS',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'SulavS' },
  icons: {
    icon: [
      { url: '/brand/01_Logo/sulavs-app-icon.svg?v=20261229', sizes: '64x64', type: 'image/svg+xml' },
      { url: '/brand/01_Logo/sulavs-icon-32.png?v=20261229', sizes: '32x32', type: 'image/png' },
      { url: '/brand/01_Logo/sulavs-icon-16.png?v=20261229', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/brand/01_Logo/sulavs-icon-180.png?v=20261229', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#1B538D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'SulavS',
      url: 'https://www.sulavs.com.np',
      email: 'info@sulavs.com.np',
      contactPoint: { '@type': 'ContactPoint', telephone: '+977-9857053594', contactType: 'customer service', areaServed: 'NP' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'SulavS',
      url: 'https://www.sulavs.com.np',
      image: 'https://www.sulavs.com.np/brand/01_Logo/sulavs-app-icon-512.png?v=20261229',
      address: { '@type': 'PostalAddress', addressCountry: 'NP' },
      areaServed: 'Nepal',
    },
  ];
  return (
    <html lang="en" className={`${poppins.variable} ${notoDevanagari.variable}`}>
      <body>
        {structuredData.map((data, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
          />
        ))}
        <I18nProvider>{children}</I18nProvider>
        <Analytics />
      </body>
    </html>
  );
}
