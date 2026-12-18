import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';
import { HUB_CATEGORIES } from '@/lib/sulavs-hub';

export const dynamic = 'force-dynamic';

function nepaliMobile(value: unknown) {
  if (typeof value !== 'string') return false;
  const phone = value.replace(/[()\s-]/g, '');
  return /^(?:\+977)?(?:98|97)\d{8}$/.test(phone);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const { name, phone, category, message, language } = body as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return NextResponse.json({ error: 'Enter a valid name.' }, { status: 400 });
  }
  if (!nepaliMobile(phone)) {
    return NextResponse.json({ error: 'Enter a valid Nepali mobile number.' }, { status: 400 });
  }
  if (typeof category !== 'string' || !HUB_CATEGORIES.some((item) => item.id === category)) {
    return NextResponse.json({ error: 'Choose a valid service category.' }, { status: 400 });
  }
  if (typeof message !== 'string' || message.trim().length < 5 || message.trim().length > 1500) {
    return NextResponse.json({ error: 'Describe the service you need.' }, { status: 400 });
  }
  if (language !== 'ne' && language !== 'en') {
    return NextResponse.json({ error: 'Choose a valid language.' }, { status: 400 });
  }

  const { error } = await admin.from('service_requests').insert({
    name: name.trim(),
    phone: (phone as string).replace(/[()\s-]/g, ''),
    category,
    message: message.trim(),
    language,
  });
  if (error) {
    console.error('Could not create SulavS service request:', error.message);
    return NextResponse.json({ error: 'Could not save the request. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
