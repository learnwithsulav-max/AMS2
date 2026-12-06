import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';
import { fetchLiveInsuranceNews, getNepalDateKey } from '@/lib/insurance-updates';
import { INSURANCE_DIGEST_FROM, makeInsuranceDigestEmail } from '@/lib/insurance-digest-email';

export const dynamic = 'force-dynamic';

type Recipient = { email: string; name: string };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: 'Insurance digest job is not configured.' }, { status: 503 });
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'Email delivery is not configured.' }, { status: 503 });
  }

  const news = await fetchLiveInsuranceNews();
  const liveNews = news.filter((item) => !item.isFallback);
  if (liveNews.length === 0) {
    return NextResponse.json({ ok: true, skipped: true, reason: 'No fresh live news headlines available today.' });
  }

  // Collect all registered users (both Agency & Exam) who have not opted out
  const recipients = new Map<string, Recipient>();
  let page = 1;
  const perPage = 1000;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) {
      return NextResponse.json({ error: 'Could not load registered email recipients.' }, { status: 500 });
    }
    const users = data?.users || [];
    for (const user of users) {
      if (user.user_metadata?.daily_updates_opt_in === false) continue;
      const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
      if (!email || !email.includes('@') || email.length > 320) continue;
      const name = String(user.user_metadata?.name || user.user_metadata?.full_name || '');
      recipients.set(email, { email, name });
    }
    if (users.length < perPage) break;
    page++;
  }

  const dateKey = getNepalDateKey(new Date());
  const emails = [...recipients.values()];
  let sent = 0;
  let failedBatches = 0;

  for (let offset = 0; offset < emails.length; offset += 100) {
    const batch = emails.slice(offset, offset + 100).map(({ email, name }) => {
      const content = makeInsuranceDigestEmail(dateKey, name, liveNews);
      return { from: INSURANCE_DIGEST_FROM, to: [email], reply_to: 'info@sulavs.com.np', ...content };
    });
    const batchNumber = Math.floor(offset / 100);
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `lws-insurance-digest:${dateKey}:${batchNumber}`,
      },
      body: JSON.stringify(batch),
    });
    if (!response.ok) {
      const providerError = await response.text();
      console.error('Insurance digest email batch failed:', response.status, providerError.slice(0, 800));
      failedBatches++;
      continue;
    }
    sent += batch.length;
  }

  return NextResponse.json(
    { ok: failedBatches === 0, dateKey, headlines: liveNews.length, recipients: emails.length, sent, failedBatches },
    { status: failedBatches ? 502 : 200 }
  );
}
