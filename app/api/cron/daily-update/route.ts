import { NextResponse } from 'next/server';
import {
  fetchLiveInsuranceNews,
  generateDailyPostForDate,
  getNepalDateKey,
} from '@/lib/insurance-updates';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Cron worker is not configured.' }, { status: 503 });
  }
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const nstDate = getNepalDateKey(now);
  const todayPost = generateDailyPostForDate(now);
  const news = await fetchLiveInsuranceNews();

  return NextResponse.json({
    ok: true,
    nstDate,
    postId: todayPost.id,
    newsCount: news.length,
    ranAt: now.toISOString(),
  });
}

