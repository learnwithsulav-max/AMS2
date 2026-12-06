import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDailyMotivation } from '@/lib/daily-motivation';
import { DailyThoughtCardElement } from '@/lib/daily-thought-card';
import { adToBs } from '@/lib/nepali-date';

export const dynamic = 'force-dynamic';

let cachedFonts: { latin: ArrayBuffer; devanagari: ArrayBuffer } | null = null;

async function fetchGoogleFontTtf(familyQuery: string): Promise<ArrayBuffer> {
  const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${familyQuery}`, {
    // Older User-Agent instructs Google Fonts to serve .ttf instead of .woff2 (required by Satori)
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    cache: 'force-cache',
  });
  if (!cssRes.ok) throw new Error(`Font CSS fetch failed: ${cssRes.status}`);
  const css = await cssRes.text();
  const match = css.match(/src:\s*url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)/i);
  if (!match?.[1]) throw new Error('Could not locate font URL in Google Fonts CSS');
  const fontRes = await fetch(match[1], { cache: 'force-cache' });
  if (!fontRes.ok) throw new Error(`Font binary fetch failed: ${fontRes.status}`);
  return fontRes.arrayBuffer();
}

async function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const [latin, devanagari] = await Promise.all([
    fetchGoogleFontTtf('Plus+Jakarta+Sans:wght@700'),
    fetchGoogleFontTtf('Noto+Sans+Devanagari:wght@700'),
  ]);
  cachedFonts = { latin, devanagari };
  return cachedFonts;
}

export async function GET(request: Request) {
  const dateParam = new URL(request.url).searchParams.get('date') || '';
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? dateParam
    : new Date().toISOString().slice(0, 10);

  try {
    const { quote } = getDailyMotivation(dateKey);
    const bs = adToBs(new Date(`${dateKey}T12:00:00.000Z`));
    const [fonts, logoBuf, founderBuf] = await Promise.all([
      loadFonts(),
      readFile(join(process.cwd(), 'public', 'logo.png')),
      readFile(join(process.cwd(), 'public', 'sulav-sapkota-photo.jpeg')),
    ]);

    const logoSrc = `data:image/png;base64,${logoBuf.toString('base64')}`;
    const founderSrc = `data:image/jpeg;base64,${founderBuf.toString('base64')}`;

    return new ImageResponse(
      DailyThoughtCardElement({
        quote,
        bsFormattedNe: bs.formattedBsNe,
        logoSrc,
        founderSrc,
      }),
      {
        width: 1200,
        height: 1200,
        headers: {
          'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
        fonts: [
          {
            name: 'Plus Jakarta Sans',
            data: fonts.latin,
            weight: 700,
            style: 'normal',
          },
          {
            name: 'Noto Sans Devanagari',
            data: fonts.devanagari,
            weight: 700,
            style: 'normal',
          },
        ],
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Could not create Thought of the Day image.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
