'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';

let browserClient: SupabaseClient | undefined;

export function createClient(): SupabaseClient {
  if (!browserClient) {
    const { url, key } = getSupabaseConfig();
    const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np')
      .replace(/^www\./i, '')
      .toLowerCase();
    const cookieDomain = rootDomain === 'localhost' ? undefined : `.${rootDomain}`;
    browserClient = createBrowserClient(url, key, {
      auth: { experimental: { passkey: true } },
      cookieOptions: cookieDomain
        ? { domain: cookieDomain, path: '/', sameSite: 'lax', secure: typeof window !== 'undefined' && window.location.protocol === 'https:' }
        : undefined,
    });
  }
  return browserClient;
}
