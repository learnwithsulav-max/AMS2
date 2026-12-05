import { NextResponse } from 'next/server';
import { renderDailyThoughtPng } from '@/lib/daily-motivation';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const dateKey = new URL(request.url).searchParams.get('date') || '';
  try {
    const image = await renderDailyThoughtPng(dateKey);
    return new NextResponse(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Could not create this Thought of the Day image.' }, { status: 400 });
  }
}
