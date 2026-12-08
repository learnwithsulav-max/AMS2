import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getBlogPostBySlug } from '@/lib/blog';
import { BlogPosterElement } from '@/lib/blog-poster-card';

export const dynamic = 'force-dynamic';

let cachedFonts: { latin: ArrayBuffer; devanagari: ArrayBuffer } | null = null;

async function fetchGoogleFontTtf(familyQuery: string, subsetHint: string): Promise<ArrayBuffer> {
  const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${familyQuery}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1; WOW64; rv:40.0) Gecko/20100101 Firefox/40.0' },
    cache: 'force-cache',
  });
  if (!cssRes.ok) throw new Error(`Font CSS fetch failed: ${cssRes.status}`);
  const css = await cssRes.text();
  const blockRegex = new RegExp(`/\\*\\s*${subsetHint}\\s*\\*/[\\s\\S]*?url\\((https://[^)]+\\.(?:ttf|otf|woff))\\)`, 'i');
  const subsetMatch = css.match(blockRegex);
  const targetUrl = subsetMatch?.[1] || [...css.matchAll(/url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)/gi)][0]?.[1];
  if (!targetUrl) throw new Error('Font URL missing');
  const fontRes = await fetch(targetUrl, { cache: 'force-cache' });
  if (!fontRes.ok) throw new Error(`Font binary fetch failed: ${fontRes.status}`);
  return fontRes.arrayBuffer();
}

async function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const [latin, devanagari] = await Promise.all([
    fetchGoogleFontTtf('Plus+Jakarta+Sans:wght@700', 'latin').catch(async () => {
      const r = await fetch('https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans@5.1.0/files/plus-jakarta-sans-latin-700-normal.woff', { cache: 'force-cache' });
      return r.arrayBuffer();
    }),
    fetchGoogleFontTtf('Noto+Sans+Devanagari:wght@700', 'devanagari').catch(async () => {
      const r = await fetch('https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-devanagari@5.1.1/files/noto-sans-devanagari-devanagari-700-normal.woff', { cache: 'force-cache' });
      return r.arrayBuffer();
    }),
  ]);
  cachedFonts = { latin, devanagari };
  return cachedFonts;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') || '';
  const lang = url.searchParams.get('lang') === 'ne' ? 'ne' : 'en';

  const post = getBlogPostBySlug(slug);
  if (!post) {
    return new Response(JSON.stringify({ error: 'Blog post not found.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const [fonts, logoBuf, founderBuf] = await Promise.all([
      loadFonts(),
      readFile(join(process.cwd(), 'public', 'logo.png')),
      readFile(join(process.cwd(), 'public', 'sulav-sapkota-photo.jpeg')),
    ]);

    return new ImageResponse(
      BlogPosterElement({
        post,
        lang,
        logoSrc: `data:image/png;base64,${logoBuf.toString('base64')}`,
        founderSrc: `data:image/jpeg;base64,${founderBuf.toString('base64')}`,
      }),
      {
        width: 1200,
        height: 900,
        headers: {
          'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
        fonts: [
          { name: 'Plus Jakarta Sans', data: fonts.latin, weight: 700, style: 'normal' },
          { name: 'Noto Sans Devanagari', data: fonts.devanagari, weight: 700, style: 'normal' },
        ],
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Could not render blog poster.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
