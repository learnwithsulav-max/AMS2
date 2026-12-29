import type { Metadata } from 'next';
import { CorporateAdminGate } from '@/components/brand/CorporateAdminGate';

export const metadata: Metadata = {
  title: 'SulavS Corporate Admin · Dashboard',
  description: 'Authenticated SulavS Corporate Admin operations dashboard.',
};

export default function RootAdminDashboardPage() {
  return <CorporateAdminGate />;
}
