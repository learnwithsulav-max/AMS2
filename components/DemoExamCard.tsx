'use client';

import { useState } from 'react';
import { track } from '@vercel/analytics';
import { useI18n } from '@/lib/i18n';
import { siteUrl } from '@/lib/brand';
import { Badge, Btn, Card, LinkBtn, cx } from '@/components/ui';

export interface DemoQuestion {
  id: number;
  q: string;
  options: { k: string; text: string }[];
  ans: string;
}

export function DemoExamCard({ questions }: { questions: DemoQuestion[] }) {
  const { lang } = useI18n();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [finished, setFinished] = useState(false);

  const sample = questions.slice(0, 5);

  const handleStart = () => {
    track('demo_exam_start', { lang, count: sample.length });
    setStarted(true);
    setIndex(0);
    setAnswers({});
    setFinished(false);
  };

  if (sample.length === 0) {
    return (
      <Card className="border-slate-200 bg-slate-50 p-6 text-center">
        <p className="text-sm font-medium text-slate-600">
          {lang === 'ne'
            ? 'निःशुल्क ५-प्रश्ने नमुना परीक्षा अहिले उपलब्ध छैन। पूर्ण ५०-प्रश्ने अभ्यासका लागि Exam Portal खोल्नुहोस्।'
            : 'Sample demo questions are currently unavailable. Open the Exam Portal for full 50-question practice.'}
        </p>
        <div className="mt-4">
          <LinkBtn href={siteUrl('exam')} variant="primary" className="min-h-[44px]">
            {lang === 'ne' ? 'Exam Portal खोल्नुहोस् →' : 'Open Exam Portal →'}
          </LinkBtn>
        </div>
      </Card>
    );
  }

  if (!started) {
    return (
      <Card className="border-[#0B4F8A]/20 bg-gradient-to-br from-white to-sky-50/60 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <Badge tone="blue">
              {lang === 'ne' ? 'निःशुल्क नमुना परीक्षा · लगइन आवश्यक छैन' : 'FREE DEMO EXAM · NO LOGIN REQUIRED'}
            </Badge>
            <h3 className="mt-2.5 text-xl font-bold text-[#0B4F8A]">
              {lang === 'ne'
                ? 'पहिले ५ नमुना प्रश्न निःशुल्क अभ्यास गर्नुहोस्'
                : 'Try 5 sample licensing questions free right now'}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {lang === 'ne'
                ? 'तुरुन्त स्कोर र सही उत्तर हेर्नुहोस्, अनि तयार भएपछि ५०-प्रश्ने समयबद्ध नमुना परीक्षा अनलक गर्नुहोस्।'
                : 'Check your score and answers immediately, then unlock the full 50-question timed mock exam when ready.'}
            </p>
          </div>
          <div className="shrink-0">
            <Btn
              type="button"
              onClick={handleStart}
              variant="accent"
              className="w-full min-h-[44px] sm:w-auto"
            >
              {lang === 'ne' ? '५ प्रश्न निःशुल्क सुरु गर्नुहोस् →' : 'Start 5-Question Demo →'}
            </Btn>
          </div>
        </div>
      </Card>
    );
  }

  if (finished) {
    const score = sample.reduce((acc, q) => (answers[q.id] === q.ans ? acc + 1 : acc), 0);
    return (
      <Card className="border-[#0B4F8A]/20 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone="green">
            {lang === 'ne' ? 'नमुना परीक्षा पूरा भयो' : 'DEMO COMPLETED'}
          </Badge>
          <span className="text-sm font-bold text-[#0B4F8A]">
            {lang === 'ne' ? `स्कोर: ${score} / ${sample.length}` : `Score: ${score} / ${sample.length}`}
          </span>
        </div>
        <h3 className="mt-3 text-xl font-bold text-slate-900">
          {lang === 'ne'
            ? `तपाईँले ${sample.length} मध्ये ${score} प्रश्न मिलाउनुभयो`
            : `You scored ${score} out of ${sample.length}`}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          {lang === 'ne'
            ? 'पूर्ण ५०-प्रश्ने समयबद्ध परीक्षा, विस्तृत समीक्षा र असीमित सेट अभ्यास गर्न Exam Practice Hub खोल्नुहोस्।'
            : 'Unlock the full 50-question timed exam, detailed answer review, and unlimited practice sets in Exam Practice Hub.'}
        </p>

        <div className="mt-5 space-y-2.5">
          {sample.map((item, i) => {
            const picked = answers[item.id];
            const isCorrect = picked === item.ans;
            return (
              <div
                key={item.id}
                className={cx(
                  'rounded-lg border p-3 text-sm',
                  isCorrect ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/50'
                )}
              >
                <p className="font-semibold text-slate-900">
                  {i + 1}. {item.q}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-700">
                  {lang === 'ne' ? 'सही उत्तर:' : 'Correct answer:'}{' '}
                  <span className="font-bold text-emerald-700">
                    {item.options.find((o) => o.k === item.ans)?.text ?? item.ans}
                  </span>
                  {!isCorrect && picked && (
                    <span className="ml-2 text-rose-700">
                      ({lang === 'ne' ? 'तपाईँको छनोट:' : 'Your pick:'}{' '}
                      {item.options.find((o) => o.k === picked)?.text ?? picked})
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <LinkBtn
            href={siteUrl('exam')}
            variant="accent"
            className="min-h-[44px]"
            onClick={() => track('plan_cta_click', { source: 'demo_exam_unlock', portal: 'exam' })}
          >
            {lang === 'ne' ? 'पूर्ण ५०-प्रश्ने परीक्षा अनलक गर्नुहोस् →' : 'Unlock Full 50-Question Exam →'}
          </LinkBtn>
          <Btn
            type="button"
            onClick={handleStart}
            variant="outline"
            className="min-h-[44px]"
          >
            {lang === 'ne' ? 'फेरि अभ्यास गर्नुहोस्' : 'Try Demo Again'}
          </Btn>
        </div>
      </Card>
    );
  }

  const current = sample[index];
  const selected = answers[current.id];

  return (
    <Card className="border-[#0B4F8A]/20 bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <Badge tone="blue">
          {lang === 'ne'
            ? `नमुना प्रश्न ${index + 1} / ${sample.length}`
            : `Demo Question ${index + 1} of ${sample.length}`}
        </Badge>
        <button
          type="button"
          onClick={() => setStarted(false)}
          className="min-h-[44px] px-2 text-sm font-semibold text-slate-500 hover:text-slate-800"
        >
          {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
        </button>
      </div>

      <h3 className="mt-4 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
        {current.q}
      </h3>

      <div className="mt-4 grid gap-2.5">
        {current.options.map((opt) => {
          const active = selected === opt.k;
          return (
            <button
              key={opt.k}
              type="button"
              onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: opt.k }))}
              className={cx(
                'flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition',
                active
                  ? 'border-[#0B4F8A] bg-[#0B4F8A]/10 text-[#0B4F8A] font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              )}
            >
              <span
                className={cx(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  active ? 'bg-[#0B4F8A] text-white' : 'bg-slate-100 text-slate-700'
                )}
              >
                {opt.k}
              </span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Btn
          type="button"
          variant="outline"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="min-h-[44px]"
        >
          {lang === 'ne' ? '← अघिल्लो' : '← Previous'}
        </Btn>
        {index + 1 < sample.length ? (
          <Btn
            type="button"
            variant="primary"
            disabled={!selected}
            onClick={() => setIndex((i) => i + 1)}
            className="min-h-[44px]"
          >
            {lang === 'ne' ? 'अर्को प्रश्न →' : 'Next Question →'}
          </Btn>
        ) : (
          <Btn
            type="button"
            variant="accent"
            disabled={!selected}
            onClick={() => setFinished(true)}
            className="min-h-[44px]"
          >
            {lang === 'ne' ? 'नतिजा हेर्नुहोस् →' : 'See My Score →'}
          </Btn>
        )}
      </div>
    </Card>
  );
}
