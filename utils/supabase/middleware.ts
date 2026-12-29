import { createServerClient } from '@supabase/ssr';
import type { ResponseCookie } from 'next/dist/compiled/@edge-runtime/cookies';
import type { User } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { getSupabaseConfig } from './config';

export async function updateSession(request: NextRequest): Promise<{
  refreshedCookies: ResponseCookie[];
  user: User | null;
}> {
  const hasKey = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !hasKey) {
    return { refreshedCookies: [], user: null };
  }
  const { url, key } = getSupabaseConfig();
  const refreshedCookies: ResponseCookie[] = [];
  let user: User | null = null;

  try {
    const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np')
      .replace(/^www\./i, '')
      .toLowerCase();
    const cookieDomain = rootDomain === 'localhost' ? undefined : `.${rootDomain}`;
    const supabase = createServerClient(url, key, {
      cookieOptions: cookieDomain
        ? { domain: cookieDomain, path: '/', sameSite: 'lax', secure: true }
        : undefined,
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            refreshedCookies.push({ name, value, ...options });
          });
        },
      },
    });

    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) {
      user = data.user;
    } else if (error && error.name !== 'AuthSessionMissingError') {
      console.warn('Supabase middleware could not refresh the session:', error.message);
    }
  } catch {
    // Return empty refreshedCookies if Supabase is offline
  }
  return { refreshedCookies, user };
}
