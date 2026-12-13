'use client';

import { useState } from 'react';
import {
  ALL_INSURANCE_ENTITIES,
  type InsuranceCompany,
  type InsuranceEntityType,
} from '@/lib/nepali-companies';
import { useI18n } from '@/lib/i18n';
import { cx } from './ui';

type FilterKey = 'all' | InsuranceEntityType;

const CATEGORY_TABS: {
  key: FilterKey;
  label: { en: string; ne: string };
  badge: { en: string; ne: string };
}[] = [
  { key: 'all', label: { en: 'All', ne: 'सबै' }, badge: { en: 'All', ne: 'सबै' } },
  { key: 'regulator', label: { en: 'NIA', ne: 'NIA (नियामक)' }, badge: { en: 'NIA', ne: 'NIA' } },
  { key: 'reinsurance', label: { en: 'RE', ne: 'RE (पुनर्बीमा)' }, badge: { en: 'RE', ne: 'RE' } },
  { key: 'life', label: { en: 'Life', ne: 'जीवन बीमा' }, badge: { en: 'Life', ne: 'जीवन' } },
  { key: 'non-life', label: { en: 'Non-Life', ne: 'निर्जीवन' }, badge: { en: 'Non-Life', ne: 'निर्जीवन' } },
  { key: 'micro', label: { en: 'Micro', ne: 'लघु बीमा' }, badge: { en: 'Micro', ne: 'लघु' } },
];

const BADGE_STYLE: Record<InsuranceEntityType, string> = {
  regulator: 'bg-red-50 text-red-700 ring-red-200',
  reinsurance: 'bg-purple-50 text-purple-700 ring-purple-200',
  life: 'bg-blue-50 text-[#0A4F8A] ring-blue-200',
  'non-life': 'bg-orange-50 text-[#F15A24] ring-orange-200',
  micro: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

const TYPE_SHORT: Record<InsuranceEntityType, { en: string; ne: string }> = {
  regulator: { en: 'Regulator', ne: 'नियामक' },
  reinsurance: { en: 'Reinsurance', ne: 'पुनर्बीमा' },
  life: { en: 'Life', ne: 'जीवन' },
  'non-life': { en: 'Non-Life', ne: 'निर्जीवन' },
  micro: { en: 'Micro', ne: 'लघु' },
};

function CompanyCard({
  company,
  lang,
}: {
  company: InsuranceCompany;
  lang: 'en' | 'ne';
}) {
  return (
    <a
      href={company.website}
      target="_blank"
      rel="noopener noreferrer"
      title={`${company.name} — ${lang === 'ne' ? 'आधिकारिक वेबसाइट खोल्नुहोस्' : 'Visit official website'}`}
      className="group flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:border-[#0A4F8A]/40 hover:bg-white hover:shadow-md"
    >
      <div className="flex h-12 w-24 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-slate-200/80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={company.logo}
          alt={company.shortName}
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-bold text-slate-800 group-hover:text-[#0A4F8A]">
            {company.shortName}
          </span>
          <span
            aria-hidden="true"
            className="text-xs text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#0A4F8A]"
          >
            ↗
          </span>
        </div>
        <span
          className={cx(
            'mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ring-1',
            BADGE_STYLE[company.type]
          )}
        >
          {TYPE_SHORT[company.type][lang]}
        </span>
      </div>
    </a>
  );
}

export function CompanyLogoMarquee() {
  const { lang } = useI18n();
  const [filter, setFilter] = useState<FilterKey>('all');

  const counts: Record<FilterKey, number> = {
    all: ALL_INSURANCE_ENTITIES.length,
    regulator: ALL_INSURANCE_ENTITIES.filter((c) => c.type === 'regulator').length,
    reinsurance: ALL_INSURANCE_ENTITIES.filter((c) => c.type === 'reinsurance').length,
    life: ALL_INSURANCE_ENTITIES.filter((c) => c.type === 'life').length,
    'non-life': ALL_INSURANCE_ENTITIES.filter((c) => c.type === 'non-life').length,
    micro: ALL_INSURANCE_ENTITIES.filter((c) => c.type === 'micro').length,
  };

  const filtered =
    filter === 'all'
      ? ALL_INSURANCE_ENTITIES
      : ALL_INSURANCE_ENTITIES.filter((c) => c.type === filter);

  const track = [...filtered, ...filtered];

  return (
    <section
      aria-label={
        lang === 'ne'
          ? 'नेपाल बीमा प्राधिकरण (NIA) अन्तर्गतका बीमा कम्पनीहरू'
          : 'Supported NIA-Regulated Insurance Companies in Nepal'
      }
      className="border-b border-slate-200 bg-white py-6"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A4F8A]">
              {lang === 'ne'
                ? 'नेपाल बीमा प्राधिकरण (NIA) अन्तर्गतका सबै बीमा क्षेत्रका संस्थाहरू'
                : 'Nepal Insurance Ecosystem · NIA, Reinsurance, Life, Non-Life & Micro'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {lang === 'ne'
                ? 'कुनै पनि कम्पनीको लोगोमा क्लिक गरी सिधै आधिकारिक वेबसाइट खोल्नुहोस्'
                : 'Click any logo to visit its official website directly'}
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Insurance Categories">
            {CATEGORY_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={cx(
                    'rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer',
                    active
                      ? 'bg-[#0A4F8A] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  )}
                >
                  {tab.label[lang]} ({counts[tab.key]})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filter === 'all' ? (
        <div
          className="relative overflow-hidden py-1"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
          }}
        >
          <div className="animate-lws-marquee gap-3.5 px-2">
            {track.map((company, idx) => (
              <CompanyCard key={`${company.id}-${idx}`} company={company} lang={lang} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex gap-3 overflow-x-auto py-1">
            {filtered.map((company) => (
              <CompanyCard key={company.id} company={company} lang={lang} />
            ))}
          </div>
        </div>
      )}
      <p className="mx-auto mt-3 max-w-7xl px-4 text-xs text-slate-500">
        {lang === 'ne'
          ? 'लोगोहरू सन्दर्भका लागि मात्र देखाइएका हुन्। Learn With Sulav यी कम्पनीहरूसँग आबद्ध वा समर्थित छैन।'
          : 'Logos shown for reference only. Learn With Sulav is not affiliated with or endorsed by these companies.'}
      </p>
    </section>
  );
}
