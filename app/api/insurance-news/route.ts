import { NextResponse } from 'next/server';
import {
  fetchLiveInsuranceNews,
  getNepalDateKey,
  getRecentDailyPosts,
} from '@/lib/insurance-updates';

export const revalidate = 1800; // 30 minutes ISR cache

export async function GET() {
  const nstDate = getNepalDateKey(new Date());
  const recentPosts = getRecentDailyPosts(5);
  const todayPost = recentPosts[0];
  const news = await fetchLiveInsuranceNews();

  return NextResponse.json({
    nstDate,
    todayPost,
    recentPosts,
    news,
    generatedAt: new Date().toISOString(),
  });
}

