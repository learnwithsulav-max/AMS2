import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';

export type MarketplaceRole = 'CUSTOMER' | 'VENDOR' | 'ADMIN';

export type MarketplaceProfile = {
  id: string;
  role: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
};

export async function requireMarketplaceProfile(role?: MarketplaceRole) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(role === 'ADMIN' ? '/admin/login' : `/login${role ? `?role=${role.toLowerCase()}` : ''}`);

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id,role,full_name,phone,email')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !profile) redirect(role === 'ADMIN' ? '/admin/login?error=profile' : '/login?error=profile');
  const actualRole = String(profile.role || '').toUpperCase();
  if (role && actualRole !== role) {
    if (actualRole === 'CUSTOMER' || actualRole === 'VENDOR' || actualRole === 'ADMIN') {
      redirect(actualRole === 'ADMIN' ? '/admin' : `/${actualRole.toLowerCase()}`);
    }
    redirect(role === 'ADMIN' ? '/admin/login?error=role' : '/login?error=role');
  }
  return { supabase, user, profile: profile as MarketplaceProfile };
}

export function dashboardForRole(role: string) {
  switch (role.toUpperCase()) {
    case 'CUSTOMER': return '/customer';
    case 'VENDOR': return '/vendor';
    case 'ADMIN': return '/admin';
    default: return '/login?error=role';
  }
}
