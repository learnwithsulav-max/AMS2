'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { MarketplaceBrand } from './MarketplaceBrand';

type Category = { id: string; name_en: string; name_np: string; slug: string; description: string | null; status: string };
type Item = { id: string; category_id: string; title: string; base_price: number; price_display: string; warranty_days: number };
type Area = { id: string; area_name: string; zone: string; visit_fee: number };

const money = (value: number) => `Rs. ${Number(value).toLocaleString('en-IN')}`;

export function HomeServicesMarketplace({ categories, items, areas, databaseReady }: {
  categories: Category[];
  items: Item[];
  areas: Area[];
  databaseReady: boolean;
}) {
  const [language, setLanguage] = useState<'en' | 'ne'>('en');
  const [location, setLocation] = useState('');
  const matchingArea = useMemo(() => areas.find((area) => area.area_name.toLowerCase() === location.trim().toLowerCase()), [areas, location]);
  const t = language === 'en'
    ? { title: 'A better fix starts at home.', sub: 'Book trusted local professionals for the jobs that keep your home running.', browse: 'Browse services', area: 'Check your service area', areaHint: 'Enter your neighborhood', covered: 'Great — service is available here.', outside: 'Currently serving the Belahiya to Golpark corridor only. Expanding soon!', empty: 'Marketplace services will appear here once the SulavS marketplace database is connected.' }
    : { title: 'घरको मर्मत, अब सजिलो।', sub: 'घरका आवश्यक कामका लागि भरपर्दा स्थानीय प्राविधिक बुक गर्नुहोस्।', browse: 'सेवाहरू हेर्नुहोस्', area: 'आफ्नो सेवा क्षेत्र जाँच्नुहोस्', areaHint: 'आफ्नो ठाउँ लेख्नुहोस्', covered: 'राम्रो — यो क्षेत्रमा सेवा उपलब्ध छ।', outside: 'हाल बेलहिया–गोलपार्क करिडोरमा मात्र सेवा उपलब्ध छ। चाँडै विस्तार हुँदैछ!', empty: 'SulavS बजारको डाटाबेस जडान भएपछि सेवाहरू यहाँ देखिनेछन्।' };

  return (
    <main className="min-h-screen bg-[#EEF3FA] text-[#0F2547]">
      <header className="border-b border-[#0F2547]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="SulavS home" className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5AA8] focus-visible:ring-offset-2">
            <MarketplaceBrand size="compact" />
            <span className="text-sm font-semibold text-[#1E5AA8]">Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')} aria-label="Change language" className="rounded-lg border border-[#0F2547]/20 px-3 py-2 text-sm font-bold">{language === 'en' ? 'नेपाली' : 'EN'}</button>
            <Link href="/login" className="rounded-lg bg-[#B23612] px-4 py-2 text-sm font-bold text-white hover:bg-[#962F11]">Log in</Link>
          </div>
        </div>
      </header>
      <section className="bg-[#0F2547] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:py-20 md:grid-cols-[1.2fr_.8fr] md:items-center">
          <div>
            <p className="font-bold uppercase tracking-[.18em] text-[#F05A28]">SulavS Home Maintenance</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight sm:text-6xl">{t.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">{t.sub}</p>
            <Link href="#services" className="mt-8 inline-flex rounded-xl bg-[#B23612] px-5 py-3 font-bold text-white hover:bg-[#962F11]">{t.browse} <span aria-hidden="true" className="ml-2">→</span></Link>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-xl backdrop-blur-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-[#F05A28]">Bhairahawa ↔ Butwal corridor</p>
            <h2 className="mt-2 text-2xl font-bold">{t.area}</h2>
            <label htmlFor="marketplace-area" className="sr-only">{t.area}</label>
            <input id="marketplace-area" list="service-area-options" value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t.areaHint} className="mt-5 w-full rounded-xl border border-white/30 bg-white px-4 py-3 text-[#0F2547] outline-none focus:ring-4 focus:ring-[#F05A28]/50" />
            <datalist id="service-area-options">
              {areas.map((area) => <option key={area.id} value={area.area_name} />)}
              <option value="Other Location" />
            </datalist>
            <p className="mt-3 min-h-6 text-sm text-white/90" aria-live="polite">
              {location.trim() ? matchingArea ? t.covered : t.outside : `${areas.length} active neighborhoods`}
            </p>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-wide text-[#1E5AA8]">Book a local pro</p><h2 className="mt-1 text-3xl font-extrabold">Home services</h2></div>
          <p className="text-sm text-[#0F2547]/70">Clear rates · 7-day service warranty</p>
        </div>
        {!databaseReady || categories.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-[#1E5AA8]/30 bg-white p-6 text-[#0F2547]/75">{t.empty}</p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const categoryItems = items.filter((item) => item.category_id === category.id);
              return (
                <article key={category.id} className="flex flex-col rounded-2xl border border-[#0F2547]/10 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="text-xl font-bold">{language === 'en' ? category.name_en : category.name_np}</h3><p className={`mt-1 text-sm ${language === 'ne' ? 'font-devanagari' : ''}`}>{language === 'en' ? category.name_np : category.name_en}</p></div>
                    <span aria-hidden="true" className="rounded-xl bg-[#EEF3FA] px-3 py-2 text-xl">✦</span>
                  </div>
                  {category.description && <p className="mt-4 text-sm leading-6 text-[#0F2547]/70">{category.description}</p>}
                  <ul className="mt-5 grid gap-2">
                    {categoryItems.slice(0, 4).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 border-t border-[#0F2547]/10 pt-2 text-sm">
                        <span>{item.title}</span><strong className="shrink-0">{item.price_display || money(item.base_price)}</strong>
                      </li>
                    ))}
                    {categoryItems.length === 0 && <li className="border-t border-[#0F2547]/10 pt-2 text-sm text-[#0F2547]/65">Rates confirmed after inspection</li>}
                  </ul>
                  <p className="mt-4 text-xs text-[#0F2547]/70">7-day warranty on eligible completed services · visit fee from Rs. {areas[0]?.visit_fee ?? 300}</p>
                  <Link href={`/customer/book/${category.slug}`} className="mt-5 inline-flex justify-center rounded-xl bg-[#1E5AA8] px-4 py-3 font-bold text-white hover:bg-[#0F2547]">Book this service</Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <section className="border-t border-[#0F2547]/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-bold">Need a hand with a home repair?</p><Link href="/login" className="text-sm font-bold text-[#1E5AA8] underline underline-offset-4">Sign in to book or manage your jobs →</Link></div>
          <Link href="/vendor/onboarding" className="text-sm font-bold text-[#1E5AA8] underline underline-offset-4">Join as a technician →</Link>
        </div>
      </section>
    </main>
  );
}
