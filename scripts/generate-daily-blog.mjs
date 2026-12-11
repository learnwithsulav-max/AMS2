import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const POSTS_DIR = join(process.cwd(), 'content', 'posts');
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-20b';

const faqSchema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      q: { type: 'string' },
      a: { type: 'string' },
    },
    required: ['q', 'a'],
    additionalProperties: false,
  },
};

const localizedPostSchema = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    excerpt: { type: 'string' },
    body: { type: 'array', items: { type: 'string' } },
    actionTip: { type: 'string' },
    faqs: faqSchema,
  },
  required: ['headline', 'excerpt', 'body', 'actionTip', 'faqs'],
  additionalProperties: false,
};

const dailyPostSchema = {
  type: 'object',
  properties: {
    slugSuffix: { type: 'string' },
    nepaliDate: { type: 'string' },
    category: {
      type: 'string',
      enum: ['NIA Updates', 'Agent Growth', 'Exam Prep', 'Life & Non-Life'],
    },
    en: localizedPostSchema,
    ne: localizedPostSchema,
  },
  required: ['slugSuffix', 'nepaliDate', 'category', 'en', 'ne'],
  additionalProperties: false,
};

async function groqCompletion(apiKey, payload) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120000),
  });
  const responseText = await response.text();

  if (!response.ok) {
    let detail = responseText;
    try {
      detail = JSON.parse(responseText).error?.message || responseText;
    } catch {
      // Preserve the body for diagnostics when it is not JSON.
    }
    throw new Error(`Groq API request failed (${response.status}): ${detail}`);
  }

  let result;
  try {
    result = JSON.parse(responseText);
  } catch (error) {
    throw new Error(`Groq returned invalid JSON: ${error.message}`);
  }

  const choice = result.choices?.[0];
  const message = choice?.message;
  const content = message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    const shape = {
      finish_reason: choice?.finish_reason,
      message_keys: Object.keys(message || {}),
      tool_call_types: message?.tool_calls?.map((call) => call.type) || [],
      content_type: typeof content,
    };
    throw new Error(`Groq returned no text: ${JSON.stringify(shape)}`);
  }
  return content.trim();
}
const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120000),
  });
  const responseText = await response.text();

  if (!response.ok) {
    let detail = responseText;
    try {
      detail = JSON.parse(responseText).error?.message || responseText;
    } catch {
      // Preserve the response body for diagnostics when it is not JSON.
    }
    throw new Error(`Groq API request failed (${response.status}): ${detail}`);
  }

  try {
    const result = JSON.parse(responseText);
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error(`Groq API response did not contain text (finish reason: ${result.choices?.[0]?.finish_reason || 'unknown'}).`);
    }
    return content.trim();
  } catch (error) {
    throw new Error(`Unable to read Groq API response: ${error.message}`);
  }
}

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
      // Ignore unreadable files.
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
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is required.');

  mkdirSync(POSTS_DIR, { recursive: true });
  const dateKey = getNepalDateKey(new Date());
  const existingToday = readdirSync(POSTS_DIR).find((f) => f.startsWith(`${dateKey}-`) && f.endsWith('.json'));
  if (existingToday) {
    console.log(`Daily post already exists for ${dateKey}: ${existingToday}`);
    return;
  }

  const recentHeadlines = getRecentHeadlines(7);
  const research = await groqCompletion(apiKey, {
    model: GROQ_MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are a careful Nepal insurance research assistant. Search the web and report verifiable facts with source references.',
      },
      {
        role: 'user',
        content: `Search current information as of ${dateKey} about Nepal Insurance Authority (NIA / Nepal Beema Pradhikaran) circulars, Nepal life/non-life/micro insurance news, insurance agent practices, or licensing exam topics. Prioritize official NIA and reputable Nepal insurance sources. Return concise factual notes with source titles, URLs, and publication dates where available. Do not invent dates, circular numbers, rules, or statistics. If no reliable current update is available, recommend an evergreen exam-preparation or agent-practice topic.`,
      },
    ],
        tools: [{ type: 'browser_search' }],
    tool_choice: 'required',
    stream: false,
    top_p: 1,
    reasoning_effort: 'low',
    temperature: 1,
    max_completion_tokens: 4096,
  });

  const prompt = `You are a senior Nepal insurance editor writing for Learn With Sulav (sulavs.com.np).

Use the research notes as the factual basis. Do not add unsupported current claims, circular numbers, dates, rules, or statistics. If no reliable current update is present, choose an evergreen exam-preparation or agent-practice topic.

RESEARCH NOTES:
${research}

Do not repeat these recent headlines:
${recentHeadlines.length ? recentHeadlines.map((h, i) => `${i + 1}. ${h}`).join('\n') : '(none yet)'}

Write one practical daily blog in English and Nepali (Devanagari). Include exactly four body paragraphs and four FAQs in each language. English headline: at most 90 characters. English excerpt: two sentences, at most 200 characters.`;

  const rawText = await groqCompletion(apiKey, {
    model: GROQ_MODEL,
    messages: [
      {
        role: 'system',
        content: 'Generate the requested bilingual insurance blog. Follow the supplied research notes and return only the requested schema.',
      },
      { role: 'user', content: prompt },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'daily_bilingual_insurance_blog',
        strict: true,
        schema: dailyPostSchema,
      },
    },
    temperature: 0.4,
    max_completion_tokens: 8192,
  });

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new Error(`Groq returned invalid blog JSON: ${error.message}`);
  }

  const allowedCategories = ['NIA Updates', 'Agent Growth', 'Exam Prep', 'Life & Non-Life'];
  if (!allowedCategories.includes(parsed.category)) {
    throw new Error(`Generated blog has an invalid category: ${parsed.category}`);
  }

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
    category: parsed.category,
    coverImage: categoryCoverMap[parsed.category],
    en: parsed.en,
    ne: parsed.ne,
  };

  if (
    !post.en?.headline || !post.en?.excerpt || !post.en?.actionTip
    || !Array.isArray(post.en?.body) || post.en.body.length !== 4
    || !Array.isArray(post.en?.faqs) || post.en.faqs.length !== 4
    || !post.ne?.headline || !post.ne?.excerpt || !post.ne?.actionTip
    || !Array.isArray(post.ne?.body) || post.ne.body.length !== 4
    || !Array.isArray(post.ne?.faqs) || post.ne.faqs.length !== 4
  ) {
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
