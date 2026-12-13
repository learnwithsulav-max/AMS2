'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from './Logo';
import { cx } from './ui';
import { LangToggle, useI18n } from '@/lib/i18n';
import { BRAND, siteUrl, type SiteKey } from '@/lib/brand';
import { adToBs, formatNepaliRealtimeClock, getTodayGreeting, getTodayPanchanga } from '@/lib/nepali-date';
import { getTodayThought } from '@/lib/thought-of-the-day';
import { TodayDetailsModal } from './TodayDetailsModal';
import { ThoughtOfTheDayModal } from './ThoughtOfTheDayModal';
import { NepalFlagIcon } from './NepalFlagIcon';

const TITLES: Record<SiteKey, string> = {
  root: BRAND.name,
  agency: 'Agency Portal',
  exam: 'Exam Portal',
  admin: 'Admin',
};

const NAV: [SiteKey, string][] = [
  ['root', 'nav_home'],
  ['agency', 'nav_agency'],
  ['exam', 'nav_exam'],
];

export function Shell({ site, right, children }: { site: SiteKey; right?: ReactNode; children: ReactNode }) {
  const { lang, t } = useI18n();
  const [showNotification, setShowNotification] = useState(true);
  const [showTodayModal, setShowTodayModal] = useState(false);
  const [showThoughtModal, setShowThoughtModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bsDate, setBsDate] = useState<any>(null);
  const [greeting, setGreeting] = useState<any>(null);
  const [panchanga, setPanchanga] = useState<any>(null);
  const [liveClock, setLiveClock] = useState<string>('');

  useEffect(() => {
    if (site !== 'root') document.title = `${TITLES[site]} | ${BRAND.name}`;
    const now = new Date();
    setBsDate(adToBs(now));
    setGreeting(getTodayGreeting(now));
    setPanchanga(getTodayPanchanga(now));
    setLiveClock(formatNepaliRealtimeClock(now));
    const timer = setInterval(() => {
      setLiveClock(formatNepaliRealtimeClock(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, [site]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (site === 'admin') return;
    try {
      const { dateKey } = getTodayThought();
      const key = `lws:totd:seen:${dateKey}`;
      if (!localStorage.getItem(key)) {
        setShowThoughtModal(true);
        localStorage.setItem(key, '1');
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [site]);

  useEffect(() => {
    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js').catch((error) => console.warn('Offline support could not be enabled:', error));
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Notification Bar / Announcement Strip */}
      {showNotification && bsDate && greeting && (
        <aside
          aria-label="Daily Announcement"
          className={cx(
            'px-4 py-2 text-xs transition border-b flex items-center justify-between gap-3',
            greeting.isSpecialDay
              ? 'bg-[#E8590C] text-white font-medium border-orange-600'
              : 'bg-[#0B4F8A] text-white font-medium border-blue-900'
          )}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center flex-wrap">
            <button
              type="button"
              onClick={() => setShowTodayModal(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded bg-black/25 px-2.5 py-0.5 text-[11px] font-bold transition hover:bg-black/35 cursor-pointer"
              title={lang === 'ne' ? 'आजको पञ्चाङ्ग र विवरण हेर्नुहोस्' : 'View Today Panchanga & Details'}
            >
              <span className="inline-flex items-center gap-1.5">
                <NepalFlagIcon className="inline-block h-3.5 w-3" />
                <span>{bsDate.formattedBsNe}</span>
              </span>
              {panchanga?.tithiNe && <span className="text-orange-200">· {panchanga.tithiNe}</span>}
            </button>
            {liveClock && (
              <span
                className="hidden md:inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
                aria-label="Live Nepal Time"
              >
                🕒 {liveClock}
              </span>
            )}
            {panchanga?.parvaList?.[0] && (
              <span className="hidden md:inline-flex items-center rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                🎉 {panchanga.parvaList[0]}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowTodayModal(true)}
              className="hidden md:inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white transition hover:bg-white/30 cursor-pointer"
            >
              {lang === 'ne' ? 'आजको विवरण ▾' : "Today's Details ▾"}
            </button>
            <button
              type="button"
              onClick={() => setShowThoughtModal(true)}
              className="hidden md:inline-flex rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[11px] font-bold text-amber-100 ring-1 ring-amber-300/40 transition hover:bg-amber-400/35 cursor-pointer"
            >
              {lang === 'ne' ? '✨ आजको विचार' : '✨ Thought of the Day'}
            </button>
            <span className="hidden md:inline text-white/70">|</span>
            <a
              href={BRAND.links.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] md:min-h-0 items-center rounded-full bg-[#E8590C] px-3.5 py-2 md:py-1.5 font-bold text-white shadow-sm transition hover:bg-[#CF4E0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {lang === 'ne' ? 'WhatsApp समुदायमा जोडिनुहोस् →' : 'Join WhatsApp Community →'}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setShowNotification(false)}
            className="inline-flex min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 items-center justify-center rounded px-2 py-1 text-base leading-none text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            title="Dismiss notification"
            aria-label="Dismiss announcement"
          >
            ×
          </button>
        </aside>
      )}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <a href={siteUrl('root')} suppressHydrationWarning aria-label={`${BRAND.name} home`}>
            <Logo />
          </a>
          <nav className="hidden gap-1 md:flex" aria-label="Portals">
            {NAV.map(([k, l]) => (
              <a
                key={k}
                href={siteUrl(k)}
                suppressHydrationWarning
                className={cx(
                  'rounded-md px-3 py-2 text-sm font-medium transition',
                  site === k ? 'bg-paper text-navy ring-1 ring-gold/40' : 'text-slate-600 hover:text-navy'
                )}
              >
                {t(l)}
              </a>
            ))}
            <a
              href={`${siteUrl('root')}/blog`}
              suppressHydrationWarning
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:text-navy"
            >
              {lang === 'ne' ? 'ब्लग' : 'Blog'}
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <LangToggle />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-navy hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy md:hidden"
              aria-label={mobileMenuOpen ? t('menu_close') : t('menu_open')}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-portal-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <span aria-hidden="true" className="text-xl leading-none">{mobileMenuOpen ? '×' : '☰'}</span>
            </button>
            {right}
          </div>
        </div>
        <nav id="mobile-portal-navigation" hidden={!mobileMenuOpen} className="border-t border-slate-200 px-4 py-2 md:hidden" aria-label={t('portals')}>
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {NAV.map(([k, l]) => <a key={k} href={siteUrl(k)} suppressHydrationWarning onClick={() => setMobileMenuOpen(false)} className={cx('rounded-md px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy', site === k ? 'bg-blue-50 text-navy' : 'text-slate-700 hover:bg-slate-50')}>
              {t(l)}
            </a>)}
            <a href={`${siteUrl('root')}/blog`} suppressHydrationWarning onClick={() => setMobileMenuOpen(false)} className="rounded-md px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              {lang === 'ne' ? 'ब्लग' : 'Blog'}
            </a>
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>
      {showTodayModal && <TodayDetailsModal onClose={() => setShowTodayModal(false)} />}
      {showThoughtModal && <ThoughtOfTheDayModal onClose={() => setShowThoughtModal(false)} />}

      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-xs text-slate-600">
        {site === 'root' && <nav aria-label="Legal and contact" className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
          <a className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-navy focus-visible:outline-2" href="/blog">{lang === 'ne' ? 'ब्लग' : 'Blog'}</a>
          <a className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-navy focus-visible:outline-2" href="/privacy">Privacy</a>
          <a className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-navy focus-visible:outline-2" href="/terms">Terms</a>
          <a className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-navy focus-visible:outline-2" href="/#contact">Contact</a>
        </nav>}
        <p className="text-xs text-slate-600">
          {BRAND.trustBadge} · © {new Date().getFullYear()} {BRAND.name}
        </p>
      </footer>
    </div>
  );
}
