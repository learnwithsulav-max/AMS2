import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agency Portal | Learn With Sulav',
  description: 'Manage insurance leads, policy renewals, TDI/BDI calculations, and public advisor profiles.',
  openGraph: {
    title: 'Agency Portal | Learn With Sulav',
    description: 'Manage insurance leads, policy renewals, TDI/BDI calculations, and public advisor profiles.',
    images: [{ url: '/logo.png', alt: 'Learn With Sulav logo' }],
  },
};

export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
