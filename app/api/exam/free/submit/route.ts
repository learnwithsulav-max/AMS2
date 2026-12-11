import { NextResponse } from 'next/server';
import { QUESTIONS } from '@/lib/questions';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const ids = Array.isArray(body.questionIds)
    ? body.questionIds.filter((id: unknown) => typeof id === 'number')
    : [];
  const answers = body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers)
    ? body.answers as Record<string, unknown>
    : {};

  if (ids.length !== 10 || new Set(ids).size !== 10) {
    return NextResponse.json({ error: 'A complete 10-question practice set is required.' }, { status: 400 });
  }

  const byId = new Map(QUESTIONS.map((question) => [question.id, question]));
  const selected = ids.map((id) => byId.get(id)).filter((question) => question !== undefined);
  if (selected.length !== 10) {
    return NextResponse.json({ error: 'One or more practice questions are invalid.' }, { status: 400 });
  }

  let correct = 0;
  let skipped = 0;
  const review = selected.map((question) => {
    const answer = answers[String(question.id)];
    const chosen = typeof answer === 'string' && ['A', 'B', 'C', 'D'].includes(answer) ? answer : undefined;
    const isCorrect = chosen === question.ans;
    if (!chosen) skipped += 1;
    else if (isCorrect) correct += 1;
    const optionText = (key?: string) => question.options.find((option) => option.k === key)?.text || '';
    return {
      id: question.id,
      category: question.category,
      q: question.q,
      chosen: optionText(chosen),
      right: optionText(question.ans),
      ok: isCorrect,
      skipped: !chosen,
      explanation: `${optionText(question.ans)} is the correct answer. Review this topic and compare it with the other options before retrying.`,
    };
  });

  const topicMap: Record<string, { category: string; correct: number; total: number }> = {};
  for (const item of review) {
    const topic = topicMap[item.category] || { category: item.category, correct: 0, total: 0 };
    topic.correct += item.ok ? 1 : 0;
    topic.total += 1;
    topicMap[item.category] = topic;
  }
  const topicResults = Object.values(topicMap);

  return NextResponse.json({
    score: correct,
    max: 10,
    correct,
    wrong: 10 - correct - skipped,
    skipped,
    passed: correct >= 5,
    review,
    topicResults,
  });
}
