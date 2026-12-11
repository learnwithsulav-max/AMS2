import { NextResponse } from 'next/server';
import { QUESTIONS, QUESTION_CATEGORIES } from '@/lib/questions';

export const dynamic = 'force-dynamic';

function shuffle<T>(items: T[]) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const requested = Array.isArray(body.categories)
    ? body.categories.filter((category: unknown) =>
        QUESTION_CATEGORIES.includes(category as (typeof QUESTION_CATEGORIES)[number])
      )
    : [];
  const categories = requested.length
    ? [...new Set(requested)] as (typeof QUESTION_CATEGORIES)[number][]
    : [...QUESTION_CATEGORIES];

  const pool = QUESTIONS.filter((question) => categories.includes(question.category));
  if (pool.length < 10) {
    return NextResponse.json({ error: 'Not enough questions are available for this practice set.' }, { status: 503 });
  }

  const selected = shuffle(pool).slice(0, 10);
  return NextResponse.json({
    questions: selected.map((question) => ({
      id: question.id,
      category: question.category,
      q: question.q,
      options: shuffle(question.options),
    })),
    serverNow: Date.now(),
  });
}
