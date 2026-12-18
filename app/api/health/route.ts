import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np').replace(/^www\./i, '');
  const configured = Boolean(supabaseUrl && supabaseKey);

  let supabase: 'not_configured' | 'reachable' | 'unreachable' = 'not_configured';
  if (configured) {
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/health`, {
        headers: { apikey: supabaseKey!, Authorization: `Bearer ${supabaseKey}` },
        cache: 'no-store',
      });
      supabase = response.ok ? 'reachable' : 'unreachable';
    } catch {
      supabase = 'unreachable';
    }
  }

  return NextResponse.json(
    { status: configured && supabase === 'reachable' ? 'ready' : 'degraded', rootDomain, supabase },
    { status: configured && supabase === 'reachable' ? 200 : 503 },
  );
}
