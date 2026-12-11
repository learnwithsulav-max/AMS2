import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GoogleGenAI } from '@google/genai';

const POSTS_DIR = join(process.cwd(), 'content', 'posts');

function getNepalDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

function getRecentHeadlines(limit = 7) {
  if (!existsSync(POSTS_DIR)) return [];
  const files = readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse()
    .slice(0, limit);

  const headlines = [];
  for (const file of files) {
    try {
      const parsed = JSON.parse(readFileSync(join(POSTS_DIR, file), 'utf8'));
      if (parsed?.en?.headline) headlines.push(parsed.en.headline);
    } catch {
      // Ignore unreadable files
    }
  }
  return headlines;
}

function slugify(text) {
  return String(text || 'daily-insurance-brief')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required.');
  }

  mkdirSync(POSTS_DIR, { recursive: true });
  const dateKey = getNepalDateKey(new Date());

  // Avoid creating a second post for the same Nepal date
  const existingToday = readdirSync(POSTS_DIR).find((f) => f.startsWith(`${dateKey}-`) && f.endsWith('.json'));
  if (existingToday) {
    console.log(`Daily post already exists for ${dateKey}: ${existingToday}`);
    return;
  }

  const recentHeadlines = getRecentHeadlines(7);
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are a senior Nepal insurance editor writing for "Learn With Sulav" (sulavs.com.np), an independent platform for insurance agents and licensing exam candidates in Nepal.

Use Google Search to check the latest Nepal Insurance Authority (NIA / Nepal Beema Pradhikaran) circulars, Nepal life/non-life/micro insurance news, agent commission/renewal best practices, or insurance licensing exam topics as of ${dateKey}.

DO NOT repeat or duplicate any of these recent headlines:
${recentHeadlines.length ? recentHeadlines.map((h, i) => `${i + 1}. ${h}`).join('\n') : '(none yet)'}

Synthesize ONE high-value, practical, 100% factual daily blog post in BOTH English and Nepali (Devanagari).
Return ONLY valid JSON (no markdown fences, no commentary) matching this exact schema:
{
  "slugSuffix": "short-kebab-case-topic-slug",
  "nepaliDate": "नेपाली मिति (जस्तै: २०८३ मंसिर २३, बुधबार)",
  "category": "NIA Updates" | "Agent Growth" | "Exam Prep" | "Life & Non-Life",
  "en": {
    "headline": "Catchy English headline (max 90 chars)",
    "excerpt": "2-sentence summary (max 200 chars)",
    "body": ["Paragraph 1 (100-150 words)", "Paragraph 2 (100-150 words)", "Paragraph 3 (100-150 words)", "Paragraph 4 (100-150 words)"],
    "actionTip": "Concrete 1-sentence Today's Action Tip for Nepal insurance agents/candidates.",
    "faqs": [
      { "q": "FAQ 1?", "a": "Clear answer." },
      { "q": "FAQ 2?", "a": "Clear answer." },
      { "q": "FAQ 3?", "a": "Clear answer." },
      { "q": "FAQ 4?", "a": "Clear answer." }
    ]
  },
  "ne": {
    "headline": "आकर्षक नेपाली शीर्षक",
    "excerpt": "२ वाक्यको नेपाली सारांश",
    "body": ["अनुच्छेद १", "अनुच्छेद २", "अनुच्छेद ३", "अनुच्छेद ४"],
    "actionTip": "आजको व्यावहारिक कार्य सुझाव।",
    "faqs": [
      { "q": "प्रश्न १?", "a": "स्पष्ट उत्तर।" },
      { "q": "प्रश्न २?", "a": "स्पष्ट उत्तर।" },
      { "q": "प्रश्न ३?", "a": "स्पष्ट उत्तर।" },
      { "q": "प्रश्न ४?", "a": "स्पष्ट उत्तर।" }
    ]
  }
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.4,
    },
  });

  const rawText = (response.text || '').trim();
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned);
  const allowedCategories = ['NIA Updates', 'Agent Growth', 'Exam Prep', 'Life & Non-Life'];
  const category = allowedCategories.includes(parsed.category) ? parsed.category : 'NIA Updates';
  const slug = `${dateKey}-${slugify(parsed.slugSuffix || parsed.en?.headline)}`;

  const categoryCoverMap = {
    'NIA Updates': '/blog/nia-updates.png',
    'Agent Growth': '/blog/agent-growth.png',
    'Exam Prep': '/blog/exam-prep.png',
    'Life & Non-Life': '/blog/life-nonlife.png',
  };

  const post = {
    slug,
    date: dateKey,
    nepaliDate: parsed.nepaliDate || dateKey,
    category,
    coverImage: categoryCoverMap[category] || '/blog/nia-updates.png',
    en: parsed.en,
    ne: parsed.ne,
  };

  if (!post.en?.headline || !post.ne?.headline || !Array.isArray(post.en?.body) || !Array.isArray(post.ne?.body)) {
    throw new Error('Generated blog JSON is missing required fields.');
  }

  const outFile = join(POSTS_DIR, `${slug}.json`);
  writeFileSync(outFile, JSON.stringify(post, null, 2) + '\n', 'utf8');
  console.log(`Generated daily blog post: ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
