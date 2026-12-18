import 'server-only';
import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';
import { requirePortalUser } from '@/lib/portal-auth';

export async function requireExamUser(request: Request) {
  const auth = await requirePortalUser(request, false);
  if (auth.response) return { user: null, profile: null, response: auth.response };

  const { data: profile, error } = await admin
    .from('profiles')
    .select('id,name,email,phone,portal_type,whatsapp_opt_in,role')
    .eq('id', auth.user.id)
    .maybeSingle();

  if (error) {
    return {
      user: null,
      profile: null,
      response: NextResponse.json({ error: 'Could not verify your exam account.' }, { status: 503 }),
    };
  }
  if (!profile) {
    return {
      user: null,
      profile: null,
      response: NextResponse.json({ error: 'Your account profile could not be found.' }, { status: 403 }),
    };
  }

  return { user: auth.user, profile, response: null };
}
