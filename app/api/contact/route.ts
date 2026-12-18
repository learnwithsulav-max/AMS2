import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';
import { BRAND } from '@/lib/brand';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 3000) : '';

  if (name.length < 2) {
    return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ error: 'Please enter a message (at least 5 characters).' }, { status: 400 });
  }

  const ip =
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
    null;

  try {
    await admin.from('activity_log').insert({
      actor: `${name} <${email}>`,
      action: 'public_contact_inquiry',
      meta: { name, email, phone: phone || null, message, ip },
    });

    await admin.from('notification_outbox').insert({
      dedupe_key: `contact:${Date.now()}:${email.slice(0, 40)}`,
      channel: 'email',
      recipient: BRAND.contact.emails.support,
      subject: `Website Contact Inquiry from ${name}`,
      message: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nMessage:\n${message}`,
      purpose: 'general',
    });
  } catch (err) {
    console.error('Could not record contact inquiry:', err);
  }

  return NextResponse.json({ ok: true });
}
