import type { Metadata } from 'next';
import { SulavSBrandPage } from '@/components/brand/SulavSBrandPage';

export const metadata: Metadata = {
  title: 'SulavS Brand Guidelines',
  description: 'SulavS logo, color, icon, typography and voice guidelines.',
};

export default function BrandPage() {
  return <SulavSBrandPage />;
}
