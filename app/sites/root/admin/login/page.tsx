import { MarketplaceLogin } from '@/components/marketplace/MarketplaceLogin';

export default async function MarketplaceAdminLoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return <MarketplaceLogin initialRole="ADMIN" initialError={params.error || ''} adminPortal />;
}
