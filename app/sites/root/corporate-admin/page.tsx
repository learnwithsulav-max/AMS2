import type { Metadata } from 'next';
import { CorporateAdminGate } from '@/components/brand/CorporateAdminGate';

export const metadata: Metadata = {
  title: 'SulavS Corporate Admin · Operations Overview',
  description: 'Authenticated SulavS Corporate Admin dashboard for vendor KYC, sales CRM, staff tasks, HRIS, and NPR payouts.',
};

export default function CorporateAdminPage() {
  return <CorporateAdminGate />;
}
