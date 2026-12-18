'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Btn, Card, cx } from '../ui';
import { LangToggle, useI18n } from '@/lib/i18n';
import { siteUrl } from '@/lib/brand';

const LETTERS = ['A', 'B', 'C', 'D'];
const TOTAL_SECONDS = 15 * 60;

type Question = {
  id: number;
  category: string;
  q: string;
  options: { k: string; text: string }[];
};

type ReviewItem = {
  id: number;
  category: string;
  q: string;
  chosen: string;
  right: string;
  ok: boolean;
  skipped: boolean;
  explanation: string;
};

type Result = {
  score: number;
  max: number;
  correct: number;
  wrong: number;
  skipped: number;
  passed: boolean;
  review: ReviewItem[];
  topicResults: { category: string; correct: number; total: number }[];
};

export function FreeMock() {
  const { lang } = useI18n();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [seconds, setSeconds] = useState(TOTAL_SECONDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);

  const started = questions.length > 0 && !result;
  const answered = Object.keys(answers).length;
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const remainingSeconds = String(seconds % 60).padStart(2, '0');

  const weakTopics = useMemo(
    () => result?.topicResults.filter((topic) => topic.correct / topic.total < 0.7).map((topic) => topic.category) || [],
    [result],
  );

  async function start(categories?: string[]) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/exam/free/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not start the free mock.');
      setQuestions(data.questions);
      setAnswers({});
      setResult(null);
      setSeconds(TOTAL_SECONDS);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not start the free mock.');
    } finally {
      setBusy(false);
    }
  }

  const submit = useCallback(async () => {
    if (submitting.current || !questions.length) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/exam/free/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds: questions.map((question) => question.id), answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not submit the free mock.');
      setResult(data);
      try {
        const previous = JSON.parse(localStorage.getItem('lsw_free_mock_topics') || '{}');
        const next = { ...previous };
        for (const topic of data.topicResults) {
          const saved = next[topic.category] || { correct: 0, total: 0 };
          next[topic.category] = {
            correct: saved.correct + topic.correct,
            total: saved.total + topic.total,
          };
        }
        localStorage.setItem('lsw_free_mock_topics', JSON.stringify(next));
      } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not submit the free mock.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }, [questions, answers]);

  useEffect(() => {
    if (!started) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started]);

  useEffect(() => {
    if (started && seconds === 0) void submit();
  }, [seconds, started, submit]);

  if (!questions.length && !result) {
    return (
      <Card className="mx-auto max-w-3xl p-6 text-center sm:p-10">
        <Badge tone="green">{lang === 'ne' ? 'निःशुल्क · खाता आवश्यक छैन' : 'Free · No account required'}</Badge>
        <h1 className="mt-4 text-3xl font-extrabold text-navy sm:text-4xl">
          {lang === 'ne' ? '१०-प्रश्न बीमा एजेन्ट अभ्यास परीक्षा' : '10-Question Insurance Agent Practice Mock'}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-600">
          {lang === 'ne'
            ? '१५ मिनेटमा सबै प्रमुख विषयका प्रश्न हल गर्नुहोस्, तुरुन्त नतिजा पाउनुहोस् र कमजोर विषय पहिचान गर्नुहोस्।'
            : 'Try 10 questions across core insurance topics, get instant feedback, and identify the areas that need more practice.'}
        </p>
        <ul className="mx-auto mt-6 grid max-w-xl gap-2 text-left text-sm text-slate-700 sm:grid-cols-2">
          <li>✓ {lang === 'ne' ? '१० अनियमित प्रश्न' : '10 randomized questions'}</li>
          <li>✓ {lang === 'ne' ? '१५ मिनेट टाइमर' : '15-minute timer'}</li>
          <li>✓ {lang === 'ne' ? 'विषयगत विश्लेषण' : 'Topic-level analysis'}</li>
          <li>✓ {lang === 'ne' ? 'उत्तर व्याख्या' : 'Answer explanations'}</li>
        </ul>
        <Btn className="mt-7" variant="orange" disabled={busy} onClick={() => void start()}>
          {busy ? 'Starting...' : lang === 'ne' ? 'निःशुल्क परीक्षा सुरु गर्नुहोस्' : 'Start Free Mock'}
        </Btn>
        {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
      </Card>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className={cx('p-6 text-center', result.passed ? 'border-emerald-300 bg-emerald-50' : 'border-orange-300 bg-orange-50')}>
          <Badge tone={result.passed ? 'green' : 'amber'}>{result.passed ? 'Practice goal reached' : 'Keep practicing'}</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-navy">{result.score}/{result.max}</h1>
          <p className="mt-2 text-slate-700">{result.correct} correct · {result.wrong} wrong · {result.skipped} skipped</p>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-navy">Topic analysis</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.topicResults.map((topic) => (
              <div key={topic.category} className="rounded-lg border border-slate-200 p-3">
                <div className="flex justify-between gap-3 text-sm">
                  <b className="capitalize">{topic.category.replaceAll('_', ' ')}</b>
                  <span>{topic.correct}/{topic.total}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full bg-brand" style={{ width: `${topic.correct / topic.total * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          {weakTopics.length > 0 && (
            <Btn className="mt-5" onClick={() => void start(weakTopics)} disabled={busy}>
              Practice weak topics
            </Btn>
          )}
        </Card>

        <details className="rounded-xl border border-slate-200 bg-white p-6" open>
          <summary className="cursor-pointer text-lg font-bold text-navy">Review answers and explanations</summary>
          <div className="mt-4 grid gap-3">
            {result.review.map((item, index) => (
              <Card key={item.id} className={cx('p-4', item.ok ? 'border-emerald-200' : 'border-red-200')}>
                <p className="font-semibold">{index + 1}. {item.q}</p>
                <p className="mt-2 text-sm">Your answer: <b className={item.ok ? 'text-emerald-700' : 'text-red-700'}>{item.chosen || 'Not answered'}</b></p>
                {!item.ok && <p className="text-sm">Correct answer: <b className="text-emerald-700">{item.right}</b></p>}
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.explanation}</p>
              </Card>
            ))}
          </div>
        </details>

        <div className="flex flex-wrap justify-center gap-3">
          <Btn variant="orange" onClick={() => void start()} disabled={busy}>Try another mock</Btn>
          <a className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-navy" href={siteUrl('exam')}>Explore full exam</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="text-sm font-semibold text-slate-700">{answered}/{questions.length} answered</div>
        <div className={cx('rounded-lg px-3 py-1.5 font-bold tabular-nums', seconds < 180 ? 'bg-red-100 text-red-700' : 'bg-slate-100')}>
          {minutes}:{remainingSeconds}
        </div>
        <Btn variant="dark" disabled={busy} onClick={() => void submit()}>{busy ? 'Submitting...' : 'Submit'}</Btn>
      </div>
      {questions.map((question, index) => (
        <Card key={question.id} className="p-5 sm:p-6">
          <p className="text-lg font-semibold leading-relaxed"><span className="mr-2 text-brand">{index + 1}.</span>{question.q}</p>
          <div className="mt-4 grid gap-3" role="radiogroup" aria-label={`Question ${index + 1}`}>
            {question.options.map((option, optionIndex) => {
              const selected = answers[question.id] === option.k;
              return (
                <button
                  key={option.k}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: option.k }))}
                  className={cx('flex items-start gap-3 rounded-xl border-2 p-4 text-left transition', selected ? 'border-brand bg-blue-50' : 'border-slate-200 hover:border-slate-400')}
                >
                  <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold', selected ? 'bg-brand text-white' : 'bg-slate-100')}>{LETTERS[optionIndex]}</span>
                  <span>{option.text}</span>
                </button>
              );
            })}
          </div>
        </Card>
      ))}
      <div className="flex justify-end"><Btn variant="dark" disabled={busy} onClick={() => void submit()}>{busy ? 'Submitting...' : 'Submit mock'}</Btn></div>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
