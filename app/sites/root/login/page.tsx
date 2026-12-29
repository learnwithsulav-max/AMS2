import { MarketplaceLogin } from '@/components/marketplace/MarketplaceLogin';
import { redirect } from 'next/navigation';

type Role = 'CUSTOMER' | 'VENDOR';
const validRoles = new Set<Role>(['CUSTOMER', 'VENDOR']);

export default async function MarketplaceLoginPage({ searchParams }: {
  searchParams: Promise<{ role?: string; error?: string }>;
}) {
  const params = await searchParams;
  const requestedRole = String(params.role || '').toUpperCase() as Role;
  if (params.role?.toUpperCase() === 'ADMIN') redirect('/admin/login');
  return <MarketplaceLogin initialRole={validRoles.has(requestedRole) ? requestedRole : 'CUSTOMER'} initialError={params.error || ''} />;
}
