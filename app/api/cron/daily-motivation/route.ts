import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';
import { getNepalDateKey } from '@/lib/insurance-updates';
import { DAILY_MOTIVATION_FROM, makeDailyEmail } from '@/lib/daily-motivation';

export const dynamic = 'force-dynamic';

type Recipient = { email: string; name: string };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: 'Daily motivation job is not configured.' }, { status: 503 });
  if (request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: 'Email delivery is not configured.' }, { status: 503 });

  const recipients = new Map<string, Recipient>();
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await admin.from('profiles')
      .select('email,name')
      .eq('role', 'agent')
      .eq('portal_type', 'agent')
      .eq('status', 'active')
      .not('email', 'is', null)
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error) {
      console.error('Daily motivation recipient lookup failed:', error.message);
      return NextResponse.json({ error: 'Could not load Agency Portal email recipients.' }, { status: 500 });
    }
    for (const row of data || []) {
      const email = typeof row.email === 'string' ? row.email.trim().toLowerCase() : '';
      if (email.includes('@') && email.length <= 320) recipients.set(email, { email, name: row.name || '' });
    }
    if (!data || data.length < pageSize) break;
  }

  const dateKey = getNepalDateKey(new Date());
  const emails = [...recipients.values()];
  let sent = 0;
  let failedBatches = 0;
  for (let offset = 0; offset < emails.length; offset += 100) {
    const batch = emails.slice(offset, offset + 100).map(({ email, name }) => {
      const content = makeDailyEmail(dateKey, name);
      return { from: DAILY_MOTIVATION_FROM, to: [email], reply_to: 'info@sulavs.com.np', ...content };
    });
    const batchNumber = Math.floor(offset / 100);
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `lws-daily-motivation:${dateKey}:${batchNumber}`,
      },
      body: JSON.stringify(batch),
    });
    if (!response.ok) {
      const providerError = await response.text();
      console.error('Daily motivation email batch failed:', response.status, providerError.slice(0, 800));
      failedBatches++;
      continue;
    }
    sent += batch.length;
  }

  return NextResponse.json({ ok: failedBatches === 0, dateKey, recipients: emails.length, sent, failedBatches }, { status: failedBatches ? 502 : 200 });
}
