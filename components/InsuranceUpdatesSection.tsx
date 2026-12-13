'use client';

import { useEffect, useState } from 'react';
import { Card, Badge, cx } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import {
  getRecentDailyPosts,
  type DailyInsurancePost,
  type InsuranceNewsItem,
} from '@/lib/insurance-updates';

function formatNewsDate(raw: string): string {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function InsuranceUpdatesSection({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang } = useI18n();
  const [recentPosts, setRecentPosts] = useState<DailyInsurancePost[]>(() => getRecentDailyPosts(5));
  const [news, setNews] = useState<InsuranceNewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [showArchive, setShowArchive] = useState(false);

  const loadUpdates = async () => {
    setLoadingNews(true);
    try {
      const res = await fetch('/api/insurance-news');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.recentPosts) && data.recentPosts.length > 0) {
        setRecentPosts(data.recentPosts);
      }
      if (Array.isArray(data.news)) {
        setNews(data.news);
      }
    } catch {
      // Keep deterministic daily post even if network fails
    } finally {
      setLoadingNews(false);
    }
  };

  useEffect(() => {
    loadUpdates();
  }, []);

  const todayPost = recentPosts[0];
  const pastPosts = recentPosts.slice(1);
  const thirtyDaysAgo = Date.now() - 30 * 86400000;
  const freshNews = news.filter((item) => {
    if (item.isFallback) return true;
    const ms = new Date(item.publishedAt).getTime();
    return !Number.isFinite(ms) || ms >= thirtyDaysAgo;
  });
  const isLiveRecent = freshNews.some((item) => {
    if (item.isFallback) return false;
    const ms = new Date(item.publishedAt).getTime();
    return Number.isFinite(ms) && Date.now() - ms <= 48 * 3600000;
  });
  const visibleNews = compact ? freshNews.slice(0, 4) : freshNews.slice(0, 6);

  return (
    <section
      aria-label={lang === 'ne' ? 'दैनिक बीमा अपडेट र समाचार' : 'Daily Insurance Updates & News'}
      className={cx(compact ? 'grid gap-4' : 'mx-auto max-w-7xl px-4 py-14 sm:py-16', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#E8590C]">
            {lang === 'ne' ? 'दैनिक बीमा अपडेट र समाचार' : 'Daily Insurance Brief & News'}
          </p>
          <h2 className={cx('mt-1 font-extrabold text-slate-900', compact ? 'text-xl' : 'text-2xl sm:text-3xl')}>
            {lang === 'ne'
              ? 'आजको बीमा अपडेट र ताजा समाचार'
              : "Today's Auto-Posted Update & Insurance News"}
          </h2>
        </div>
        <button
          type="button"
          onClick={loadUpdates}
          disabled={loadingNews}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {loadingNews
            ? lang === 'ne' ? 'अपडेट हुँदैछ...' : 'Refreshing...'
            : lang === 'ne' ? '↻ समाचार ताजा गर्नुहोस्' : '↻ Refresh News'}
        </button>
      </div>

      <div className={cx('grid gap-5', compact ? 'lg:grid-cols-2' : 'mt-6 lg:grid-cols-[1.05fr_.95fr]')}>
        {/* Left: Auto-Posted Daily Insurance Update */}
        <Card className="flex flex-col justify-between border-blue-200 bg-gradient-to-br from-white via-blue-50/40 to-orange-50/40 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">
                  {lang === 'ne' ? '⚡ दैनिक स्वतः पोस्ट' : '⚡ Auto-Posted Today'}
                </Badge>
                <Badge tone="blue">{todayPost.category[lang]}</Badge>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {todayPost.dateBsNe}
              </span>
            </div>

            <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#0B4F8A] sm:text-xl">
              {todayPost.title[lang]}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
              {todayPost.summary[lang]}
            </p>

            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                {lang === 'ne' ? 'आजको कार्य सुझाव (Action Tip)' : "Today's Action Tip"}
              </p>
              <p className="mt-1 text-sm font-medium text-emerald-950">
                {todayPost.actionTip[lang]}
              </p>
            </div>
          </div>

          {pastPosts.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() => setShowArchive((v) => !v)}
                className="text-xs font-bold text-[#0B4F8A] hover:underline"
              >
                {showArchive
                  ? lang === 'ne' ? '▲ अघिल्ला अपडेट लुकाउनुहोस्' : '▲ Hide recent daily updates'
                  : lang === 'ne' ? `▼ अघिल्ला ${pastPosts.length} दिनका अपडेट हेर्नुहोस्` : `▼ View past ${pastPosts.length} daily updates`}
              </button>
              {showArchive && (
                <ul className="mt-2.5 space-y-2">
                  {pastPosts.map((post) => (
                    <li key={post.id} className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                        <span>{post.category[lang]}</span>
                        <span>{post.dateBsNe}</span>
                      </div>
                      <p className="mt-1 font-bold text-slate-800">{post.title[lang]}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>

        {/* Right: Live Nepal Insurance News */}
        <Card className="flex flex-col border-slate-200 p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {lang === 'ne' ? 'नेपाल बीमा समाचार (Live News)' : 'Nepal Insurance News'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'ne'
                  ? 'बीमा प्राधिकरण, जीवन तथा निर्जीवन बीमा र बजार अपडेट'
                  : 'Latest headlines from Nepal insurance & financial portals'}
              </p>
            </div>
            {isLiveRecent && <Badge tone="green">Live</Badge>}
          </div>

          <div className="mt-3 flex-1 divide-y divide-slate-100">
            {loadingNews && news.length === 0 ? (
              <div className="space-y-3 py-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="animate-pulse space-y-1.5 py-1">
                    <div className="h-3.5 w-4/5 rounded bg-slate-200" />
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : (
              visibleNews.map((item) => (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block py-3 transition first:pt-1 last:pb-1"
                >
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-[#0B4F8A] group-hover:underline">
                    {item.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-slate-500">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                      {item.source}
                    </span>
                    {formatNewsDate(item.publishedAt) && (
                      <span>• {formatNewsDate(item.publishedAt)}</span>
                    )}
                    <span className="ml-auto text-[#0B4F8A] opacity-80 group-hover:opacity-100">
                      {lang === 'ne' ? 'पढ्नुहोस् →' : 'Read →'}
                    </span>
                  </div>
                </a>
              ))
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}

