import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { admin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

type PortalKind = 'agency' | 'exam';

export async function POST(request: Request) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const portal: PortalKind = body?.portal === 'exam' ? 'exam' : body?.portal === 'agency' ? 'agency' : ('' as any);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const meta = body?.metadata && typeof body.metadata === 'object' ? body.metadata : {};

  if (!portal || !email || !password) {
    return NextResponse.json({ error: 'Portal, email, and password are required.' }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !anonKey) {
    return NextResponse.json({ error: 'Authentication service is not configured.' }, { status: 503 });
  }

  // Verify the user owns this email by checking their existing password
  const verifier = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
  const { data: signInData, error: signInError } = await verifier.auth.signInWithPassword({ email, password });
  if (signInError || !signInData.user) {
    return NextResponse.json(
      {
        error:
          portal === 'agency'
            ? 'This email already exists (e.g. on Exam Portal). Enter your existing password to also activate Agency Portal.'
            : 'This email already exists (e.g. on Agency Portal). Enter your existing password to also activate Exam Portal.',
      },
      { status: 401 }
    );
  }

  const user = signInData.user;
  const { data: profile, error: profileErr } = await admin
    .from('profiles')
    .select('id,portal_type,name,phone')
    .eq('id', user.id)
    .maybeSingle();

  if (profileErr) {
    return NextResponse.json({ error: 'Could not check your account profile.' }, { status: 503 });
  }

  const existingPortals = new Set<PortalKind>(
    Array.isArray(user.user_metadata?.portals)
      ? user.user_metadata.portals.filter((p: unknown): p is PortalKind => p === 'agency' || p === 'exam')
      : []
  );
  if (profile?.portal_type === 'agent') existingPortals.add('agency');
  if (profile?.portal_type === 'exam_candidate') existingPortals.add('exam');

  // Block duplicate registration on the SAME portal
  if (existingPortals.has(portal)) {
    return NextResponse.json(
      {
        error:
          portal === 'agency'
            ? 'This email is already registered on the Agency Portal. Please log in instead.'
            : 'This email is already registered on the Exam Portal. Please log in instead.',
      },
      { status: 409 }
    );
  }

  existingPortals.add(portal);
  const nextPortals = Array.from(existingPortals);

  const updatedMeta: Record<string, any> = {
    ...(user.user_metadata || {}),
    portals: nextPortals,
  };
  if (meta.name) updatedMeta.name = String(meta.name).trim();
  if (meta.phone) updatedMeta.phone = String(meta.phone).trim();
  if (typeof meta.whatsapp_opt_in === 'boolean') updatedMeta.whatsapp_opt_in = meta.whatsapp_opt_in;
  if (typeof meta.daily_updates_opt_in === 'boolean') updatedMeta.daily_updates_opt_in = meta.daily_updates_opt_in;
  if (portal === 'agency') {
    if (meta.license_no) updatedMeta.license_no = String(meta.license_no).trim();
    if (meta.pan_number) updatedMeta.pan_number = String(meta.pan_number).trim();
    if (meta.company) updatedMeta.company = String(meta.company).trim();
    if (meta.upline_code) updatedMeta.upline_code = String(meta.upline_code).trim();
    if (meta.address) updatedMeta.address = String(meta.address).trim();
    if (meta.branch) updatedMeta.branch = String(meta.branch).trim();
  }

  const { error: metaErr } = await admin.auth.admin.updateUserById(user.id, {
    user_metadata: updatedMeta,
  });
  if (metaErr) {
    return NextResponse.json({ error: 'Could not update portal access.' }, { status: 500 });
  }

  if (portal === 'agency') {
    const profilePatch: Record<string, any> = {
      portal_type: 'agent',
    };
    if (meta.name && !profile?.name) profilePatch.name = String(meta.name).trim();
    if (meta.phone && !profile?.phone) profilePatch.phone = String(meta.phone).trim();
    if (meta.license_no) profilePatch.license_no = String(meta.license_no).trim();
    if (meta.address) profilePatch.address = String(meta.address).trim();
    if (meta.branch) profilePatch.branch = String(meta.branch).trim();
    if (typeof meta.whatsapp_opt_in === 'boolean') profilePatch.whatsapp_opt_in = meta.whatsapp_opt_in;

    await admin.from('profiles').update(profilePatch).eq('id', user.id);

    // Ensure 7-day trial exists when activating Agency Portal
    const trialEnds = new Date(Date.now() + 7 * 86400000).toISOString();
    await admin
      .from('agency_subscriptions')
      .upsert(
        { agent_id: user.id, plan: 'trial', status: 'trial', trial_ends_at: trialEnds },
        { onConflict: 'agent_id', ignoreDuplicates: true }
      );
  }

  return NextResponse.json({ ok: true, portals: nextPortals });
}
