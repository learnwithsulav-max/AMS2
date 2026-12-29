import { MarketplaceLogin } from '@/components/marketplace/MarketplaceLogin';

type Role = 'CUSTOMER' | 'VENDOR' | 'ADMIN';
const validRoles = new Set<Role>(['CUSTOMER', 'VENDOR', 'ADMIN']);

export default async function MarketplaceLoginPage({ searchParams }: {
  searchParams: Promise<{ role?: string; error?: string }>;
}) {
  const params = await searchParams;
  const requestedRole = String(params.role || '').toUpperCase() as Role;
  return <MarketplaceLogin initialRole={validRoles.has(requestedRole) ? requestedRole : 'CUSTOMER'} initialError={params.error || ''} />;
}
