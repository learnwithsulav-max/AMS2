import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDailyMotivation } from '@/lib/daily-motivation';
import { DailyThoughtCardElement } from '@/lib/daily-thought-card';
import { adToBs, getNepalDateKey } from '@/lib/nepali-date';

export const dynamic = 'force-dynamic';

let cachedFonts: { latin: ArrayBuffer; devanagari: ArrayBuffer } | null = null;

async function fetchGoogleFontTtf(familyQuery: string, subsetHint?: string): Promise<ArrayBuffer> {
  const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${familyQuery}`, {
    // Classic desktop User-Agent instructs Google Fonts to serve .ttf instead of .woff2 (required by Satori)
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1; WOW64; rv:40.0) Gecko/20100101 Firefox/40.0' },
    cache: 'force-cache',
  });
  if (!cssRes.ok) throw new Error(`Font CSS fetch failed: ${cssRes.status}`);
  const css = await cssRes.text();

  // Google Fonts splits CSS into /* devanagari */, /* latin-ext */, /* latin */ blocks.
  // Pick the specific subset block first so we don't accidentally load only latin for Devanagari!
  if (subsetHint) {
    const blockRegex = new RegExp(`/\\*\\s*${subsetHint}\\s*\\*/[\\s\\S]*?url\\((https://[^)]+\\.(?:ttf|otf|woff))\\)`, 'i');
    const subsetMatch = css.match(blockRegex);
    if (subsetMatch?.[1]) {
      const fontRes = await fetch(subsetMatch[1], { cache: 'force-cache' });
      if (fontRes.ok) return fontRes.arrayBuffer();
    }
  }

  const allUrls = [...css.matchAll(/url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)/gi)].map((m) => m[1]);
  const targetUrl = allUrls[0];
  if (!targetUrl) throw new Error('Could not locate font URL in Google Fonts CSS');
  const fontRes = await fetch(targetUrl, { cache: 'force-cache' });
  if (!fontRes.ok) throw new Error(`Font binary fetch failed: ${fontRes.status}`);
  return fontRes.arrayBuffer();
}

async function fetchDevanagariFont(): Promise<ArrayBuffer> {
  try {
    return await fetchGoogleFontTtf('Noto+Sans+Devanagari:wght@700', 'devanagari');
  } catch {
    // Secondary fallback from jsDelivr @fontsource (WOFF is supported by Satori)
    const res = await fetch(
      'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-devanagari@5.1.1/files/noto-sans-devanagari-devanagari-700-normal.woff',
      { cache: 'force-cache' }
    );
    if (!res.ok) throw new Error('Could not load Devanagari font');
    return res.arrayBuffer();
  }
}

async function fetchLatinFont(): Promise<ArrayBuffer> {
  try {
    return await fetchGoogleFontTtf('Plus+Jakarta+Sans:wght@700', 'latin');
  } catch {
    const res = await fetch(
      'https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans@5.1.0/files/plus-jakarta-sans-latin-700-normal.woff',
      { cache: 'force-cache' }
    );
    if (!res.ok) throw new Error('Could not load Latin font');
    return res.arrayBuffer();
  }
}

async function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const [latin, devanagari] = await Promise.all([fetchLatinFont(), fetchDevanagariFont()]);
  cachedFonts = { latin, devanagari };
  return cachedFonts;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const dateParam = url.searchParams.get('date') || '';
  const isDownload = url.searchParams.get('download') === '1';
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? dateParam
    : getNepalDateKey();

  try {
    const { quote } = getDailyMotivation(dateKey);
    const bs = adToBs(dateKey);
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
          ...(isDownload ? { 'Content-Disposition': `attachment; filename="LearnWithSulav-Thought-${dateKey}.png"` } : {}),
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
