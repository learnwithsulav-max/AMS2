import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabaseConfig } from './config';

export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseConfig();

  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np')
    .replace(/^www\./i, '')
    .toLowerCase();
  const cookieDomain = rootDomain === 'localhost' ? undefined : `.${rootDomain}`;

  return createServerClient(url, key, {
    cookieOptions: cookieDomain ? { domain: cookieDomain, path: '/', sameSite: 'lax', secure: true } : undefined,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch (error) {
          if (error instanceof Error && error.message.includes('Cookies can only be modified')) return;
          throw error;
        }
      },
    },
  });
}
