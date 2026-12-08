'use client';

import { Shell } from '@/components/Shell';
import { Badge, Card, LinkBtn } from '@/components/ui';
import { LangToggle, useI18n } from '@/lib/i18n';
import { siteUrl } from '@/lib/brand';
import type { BlogPost } from '@/lib/blog';

export function BlogPostClient({ post }: { post: BlogPost }) {
  const { lang, t } = useI18n();
  const content = post[lang];

  return (
    <Shell site="root">
      <div className="border-b border-slate-200 bg-[#0A4F8A] text-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-5">
          <a href="/blog" className="text-sm font-bold text-blue-100 hover:text-white hover:underline">
            ← {lang === 'ne' ? 'सबै ब्लग लेखहरू' : 'All Blog Articles'}
          </a>
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-100">{lang === 'ne' ? 'भाषा:' : 'Language:'}</span>
            <LangToggle />
          </div>
        </div>
      </div>

      <article className="mx-auto max-w-4xl px-4 py-10 space-y-8">
        <header>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge tone="blue">{post.category}</Badge>
            <span className="font-semibold text-slate-500">
              {post.nepaliDate} · {post.date}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#0A4F8A] sm:text-4xl">
            {content.headline}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-slate-600">
            {content.excerpt}
          </p>
        </header>

        {post.coverImage && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={content.headline}
              className="aspect-video w-full object-cover"
            />
          </div>
        )}

        <Card className="border-slate-200 bg-white p-6 sm:p-8 space-y-5 text-base leading-relaxed text-[#2D3748]">
          {content.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/80 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {lang === 'ne' ? "आजको कार्य सुझाव (Today's Action Tip)" : "Today's Action Tip"}
          </p>
          <p className="mt-1.5 text-base font-semibold text-emerald-950">
            {content.actionTip}
          </p>
        </Card>

        {/* Shareable Branded Blog Poster */}
        <Card className="border-[#0A4F8A]/25 bg-slate-50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
                {lang === 'ne' ? 'साझा गर्न मिल्ने पोस्टर' : 'Shareable Blog Poster'}
              </p>
              <h2 className="text-lg font-extrabold text-[#0A4F8A]">
                {lang === 'ne' ? 'Facebook / WhatsApp मा सेयर गर्न पोस्टर डाउनलोड गर्नुहोस्' : 'Download Official Learn With Sulav Poster'}
              </h2>
            </div>
            <a
              href={`/api/blog-poster?slug=${encodeURIComponent(post.slug)}&lang=${lang}`}
              download={`${post.slug}-${lang}-poster.png`}
              className="rounded-lg bg-[#F15A24] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#d94d1a]"
            >
              ⬇ {lang === 'ne' ? 'पोस्टर डाउनलोड (PNG)' : 'Download Poster (PNG)'}
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/blog-poster?slug=${encodeURIComponent(post.slug)}&lang=${lang}`}
            alt={`${content.headline} poster`}
            className="w-full rounded-xl border border-slate-200 shadow-sm"
          />
        </Card>

        {content.faqs?.length > 0 && (
          <section aria-label="Frequently Asked Questions">
            <h2 className="text-2xl font-extrabold text-[#0A4F8A]">
              {lang === 'ne' ? 'प्रायः सोधिने प्रश्नहरू (FAQs)' : 'Frequently Asked Questions'}
            </h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5">
              {content.faqs.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="cursor-pointer list-none font-bold text-slate-900 marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {item.q}
                      <span aria-hidden="true" className="text-lg text-[#F15A24] group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-[#2D3748]">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-blue-200 bg-[#0A4F8A] p-5 text-white">
            <p className="font-extrabold">
              {lang === 'ne' ? 'एजेन्सी पोर्टल' : 'Agency Portal'}
            </p>
            <p className="mt-1 text-xs text-blue-100">
              {lang === 'ne' ? 'लिड, पोलिसी र नवीकरण व्यवस्थापन।' : 'Leads, policy tracking & renewal reminders.'}
            </p>
            <LinkBtn href={siteUrl('agency')} variant="cta" className="mt-3 bg-[#F15A24] hover:bg-[#d94d1a]">
              {lang === 'ne' ? '७-दिने निःशुल्क परीक्षण →' : 'Start Free Trial →'}
            </LinkBtn>
          </Card>
          <Card className="border-orange-200 bg-orange-50/70 p-5">
            <p className="font-extrabold text-[#0A4F8A]">
              {lang === 'ne' ? 'परीक्षा अभ्यास पोर्टल' : 'Exam Practice Hub'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {lang === 'ne' ? '५० प्रश्नको ९० मिनेट अभ्यास परीक्षा।' : '50-question timed licensing mock tests.'}
            </p>
            <LinkBtn href={siteUrl('exam')} variant="primary" className="mt-3">
              {lang === 'ne' ? 'अभ्यास सुरु गर्नुहोस् →' : 'Start Exam Practice →'}
            </LinkBtn>
          </Card>
        </div>

        <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
          {t('exam_disclaimer')}
        </p>
      </article>
    </Shell>
  );
}
