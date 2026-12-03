'use client';

import { ALL_INSURANCE_COMPANIES } from '@/lib/nepali-companies';
import { useI18n } from '@/lib/i18n';

export function CompanyLogoMarquee() {
  const { lang } = useI18n();
  const track = [...ALL_INSURANCE_COMPANIES, ...ALL_INSURANCE_COMPANIES];

  return (
    <section
      aria-label={
        lang === 'ne'
          ? 'नेपाल बीमा प्राधिकरण (NIA) अन्तर्गतका बीमा कम्पनीहरू'
          : 'Supported NIA-Regulated Insurance Companies in Nepal'
      }
      className="border-b border-slate-200 bg-white py-5"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {lang === 'ne'
              ? 'नेपाल बीमा प्राधिकरण (NIA) अन्तर्गतका सबै बीमा कम्पनीहरूमा उपयोगी'
              : 'Supports All NIA-Regulated Insurance Companies in Nepal'}
          </p>
          <span className="text-[11px] font-semibold text-slate-400">
            {lang === 'ne'
              ? 'जीवन · निर्जीवन · लघु बीमा'
              : 'Life · Non-Life · Micro Insurance'}
          </span>
        </div>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        }}
      >
        <div className="animate-lws-marquee gap-3 px-2">
          {track.map((company, idx) => (
            <div
              key={`${company.id}-${idx}`}
              title={company.name}
              className="flex shrink-0 items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 opacity-80 transition duration-200 hover:border-[#0A4F8A]/30 hover:bg-white hover:opacity-100 hover:shadow-xs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={company.logo}
                alt={company.shortName}
                className="h-7 w-7 shrink-0 rounded bg-white object-contain p-0.5 ring-1 ring-slate-200/80"
                loading="lazy"
              />
              <span className="whitespace-nowrap text-xs font-semibold text-slate-700">
                {company.shortName}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
