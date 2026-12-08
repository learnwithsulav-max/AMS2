'use client';

import { useState } from 'react';
import { Shell } from '@/components/Shell';
import { Badge, Card, LinkBtn, cx } from '@/components/ui';
import { LangToggle, useI18n } from '@/lib/i18n';
import { siteUrl } from '@/lib/brand';
import type { BlogCategory, BlogPost } from '@/lib/blog';

const CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'NIA Updates',
  'Agent Growth',
  'Exam Prep',
  'Life & Non-Life',
];

const CATEGORY_NE: Record<'All' | BlogCategory, string> = {
  All: 'सबै',
  'NIA Updates': 'NIA अपडेट',
  'Agent Growth': 'एजेन्ट प्रगति',
  'Exam Prep': 'परीक्षा तयारी',
  'Life & Non-Life': 'जीवन र निर्जीवन',
};

export function BlogIndexClient({ posts }: { posts: BlogPost[] }) {
  const { lang, t } = useI18n();
  const [category, setCategory] = useState<'All' | BlogCategory>('All');

  const filtered =
    category === 'All' ? posts : posts.filter((p) => p.category === category);
  const featured = filtered[0] || posts[0];
  const rest = filtered.slice(featured && filtered[0]?.slug === featured.slug ? 1 : 0);

  return (
    <Shell site="root">
      {/* Blog Header Banner */}
      <section className="border-b border-slate-200 bg-[#0A4F8A] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Learn With Sulav"
              className="h-12 w-12 shrink-0 rounded-xl bg-white p-1 object-contain"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-200">
                {lang === 'ne' ? 'दैनिक बीमा ज्ञान र अपडेट' : 'Learn With Sulav · Daily Insurance Journal'}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                {lang === 'ne' ? 'बीमा ब्लग र दैनिक विश्लेषण' : 'Nepal Insurance Blog & Daily Brief'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <span className="text-xs font-semibold text-blue-100">
              {lang === 'ne' ? 'भाषा:' : 'Language:'}
            </span>
            <LangToggle />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 space-y-10">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Blog Categories">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={cx(
                  'rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer',
                  active
                    ? 'bg-[#0A4F8A] text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-[#2D3748] hover:border-[#0A4F8A]/40'
                )}
              >
                {lang === 'ne' ? CATEGORY_NE[cat] : cat}
              </button>
            );
          })}
        </div>

        {/* Featured Today's Insurance Brief Hero Card */}
        {featured && (
          <Card className="overflow-hidden border-[#0A4F8A]/25 bg-gradient-to-br from-white via-blue-50/40 to-orange-50/40 p-0">
            <div className="grid items-stretch lg:grid-cols-[1.15fr_.85fr]">
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="amber">
                        {lang === 'ne' ? "⚡ आजको बीमा सारांश" : "⚡ Today's Insurance Brief"}
                      </Badge>
                      <Badge tone="blue">
                        {lang === 'ne' ? CATEGORY_NE[featured.category] : featured.category}
                      </Badge>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                      {featured.nepaliDate} · {featured.date}
                    </span>
                  </div>

                  <h2 className="mt-4 text-2xl font-extrabold leading-snug text-[#0A4F8A] sm:text-3xl">
                    <a href={`/blog/${featured.slug}`} className="hover:underline">
                      {featured[lang].headline}
                    </a>
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#2D3748]">
                    {featured[lang].excerpt}
                  </p>

                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      {lang === 'ne' ? "आजको कार्य सुझाव (Action Tip)" : "Today's Action Tip"}
                    </p>
                    <p className="mt-1 text-sm font-medium text-emerald-950">
                      {featured[lang].actionTip}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <LinkBtn href={`/blog/${featured.slug}`} variant="cta" className="bg-[#F15A24] hover:bg-[#d94d1a]">
                    {lang === 'ne' ? 'पूरा लेख र पोस्टर हेर्नुहोस् →' : 'Read Article & Poster →'}
                  </LinkBtn>
                  <a
                    href={`/api/blog-poster?slug=${encodeURIComponent(featured.slug)}&lang=${lang}`}
                    download={`${featured.slug}-${lang}-poster.png`}
                    className="rounded-lg border border-[#0A4F8A] bg-white px-4 py-2.5 text-sm font-bold text-[#0A4F8A] transition hover:bg-blue-50"
                  >
                    ⬇ {lang === 'ne' ? 'पोस्टर डाउनलोड' : 'Download Poster'}
                  </a>
                </div>
              </div>

              {featured.coverImage && (
                <a href={`/blog/${featured.slug}`} className="block min-h-[240px] bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featured.coverImage}
                    alt={featured[lang].headline}
                    className="h-full w-full object-cover"
                  />
                </a>
              )}
            </div>
          </Card>
        )}

        {/* Remaining Posts Grid */}
        {rest.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <Card key={post.slug} className="flex h-full flex-col justify-between overflow-hidden border-slate-200 p-0 transition hover:border-[#0A4F8A]/40 hover:shadow-md">
                <div>
                  {post.coverImage && (
                    <a href={`/blog/${post.slug}`} className="block aspect-video w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.coverImage}
                        alt={post[lang].headline}
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        loading="lazy"
                      />
                    </a>
                  )}
                  <div className="p-6 pb-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Badge tone="blue">
                        {lang === 'ne' ? CATEGORY_NE[post.category] : post.category}
                      </Badge>
                      <span className="font-medium text-slate-500">{post.date}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#0A4F8A]">
                      <a href={`/blog/${post.slug}`} className="hover:underline">
                        {post[lang].headline}
                      </a>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#2D3748]">
                      {post[lang].excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5">
                  <a
                    href={`/blog/${post.slug}`}
                    className="text-sm font-bold text-[#F15A24] hover:underline"
                  >
                    {lang === 'ne' ? 'थप पढ्नुहोस् →' : 'Read article →'}
                  </a>
                  <a
                    href={`/api/blog-poster?slug=${encodeURIComponent(post.slug)}&lang=${lang}`}
                    download={`${post.slug}-${lang}-poster.png`}
                    className="text-xs font-bold text-[#0A4F8A] hover:underline"
                  >
                    ⬇ {lang === 'ne' ? 'पोस्टर' : 'Poster'}
                  </a>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Conversion Banners to Portals */}
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="border-blue-200 bg-[#0A4F8A] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-200">
              {lang === 'ne' ? 'बीमा अभिकर्ताका लागि' : 'For Insurance Agents'}
            </p>
            <h3 className="mt-1 text-xl font-extrabold">
              {lang === 'ne' ? 'एजेन्सी पोर्टलमा काम व्यवस्थित गर्नुहोस्' : 'Manage Leads & Renewals in One Workspace'}
            </h3>
            <p className="mt-2 text-sm text-blue-100">
              {lang === 'ne'
                ? 'पोलिसी रेकर्ड, फलोअप रिमाइन्डर र TDI/BDI क्याल्कुलेटर ७ दिन निःशुल्क प्रयोग गर्नुहोस्।'
                : 'Track policy renewals, client follow-ups, and TDI/BDI quotes with a 7-day free trial.'}
            </p>
            <LinkBtn href={siteUrl('agency')} variant="cta" className="mt-4 bg-[#F15A24] hover:bg-[#d94d1a]">
              {lang === 'ne' ? '७-दिने निःशुल्क परीक्षण →' : 'Start 7-Day Free Trial →'}
            </LinkBtn>
          </Card>

          <Card className="border-orange-200 bg-orange-50/70 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
              {lang === 'ne' ? 'परीक्षा तयारीका लागि' : 'For Licensing Candidates'}
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-[#0A4F8A]">
              {lang === 'ne' ? '५० प्रश्नको अभ्यास परीक्षा सुरु गर्नुहोस्' : 'Practice 50-Question Timed Mock Exams'}
            </h3>
            <p className="mt-2 text-sm text-[#2D3748]">
              {lang === 'ne'
                ? 'अंग्रेजी र नेपालीमा ९० मिनेटको टाइमर, तुरुन्त नतिजा र प्रमाणपत्रसहित तयारी गर्नुहोस्।'
                : 'Prepare with 90-minute timed tests, instant answer review, and practice certificates.'}
            </p>
            <LinkBtn href={siteUrl('exam')} variant="primary" className="mt-4">
              {lang === 'ne' ? 'परीक्षा अभ्यास खोल्नुहोस् →' : 'Open Exam Practice →'}
            </LinkBtn>
          </Card>
        </div>

        {/* Independent NIA Disclaimer */}
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
          {t('exam_disclaimer')}
        </p>
      </div>
    </Shell>
  );
}
