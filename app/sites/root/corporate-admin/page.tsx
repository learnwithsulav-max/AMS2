import type { Metadata } from 'next';
import { SulavSCorporateDashboard } from '@/components/brand/SulavSCorporateDashboard';

export const metadata: Metadata = {
  title: 'SulavS Corporate Admin · Operations Overview',
  description: 'SulavS Corporate Admin dashboard for vendor KYC, sales CRM, staff tasks, and NPR payouts.',
};

export default function CorporateAdminPage() {
  return <SulavSCorporateDashboard />;
}
