import type { Metadata } from 'next';
import { CorporateAdminGate } from '@/components/brand/CorporateAdminGate';

export const metadata: Metadata = {
  title: 'SulavS Admin · Login & Operations Dashboard',
  description: 'Sign in to access the SulavS Corporate Admin dashboard.',
};

export default function RootAdminPage() {
  return <CorporateAdminGate />;
}
