'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { SulavSLogo } from '@/components/brand/SulavSLogo';
import { LearnWithSulavIcon } from '@/components/brand/SubBrandIcons';
import {
  getHubCategoryAvailability,
  getHubServiceAvailability,
  HUB_CATEGORIES,
  type HubAvailabilityStatus,
  type HubLanguage,
  type HubServiceStatusMap,
} from '@/lib/sulavs-hub';
import { track } from '@vercel/analytics';
import Link from 'next/link';

const copy = {
  ne: {
    navRequest: 'सेवा माग्नुहोस्',
    search: 'सेवा खोज्नुहोस्',
    searchPlaceholder: 'जस्तै: पोलिसी, नक्सा, भिसा...',
    heroEyebrow: 'नेपालका लागि एउटै डिजिटल साथी',
    heroTitle: 'सबै सेवा, एउटै भरपर्दो साथी।',
    heroBody: 'विमा देखि सरकारी सेवा, घरजग्गा देखि प्रविधि—आफूले चाहेको सेवा खोज्नुहोस् वा अनुरोध गर्नुहोस्।',
    request: 'सेवा माग्नुहोस्',
    whatsapp: 'WhatsApp गर्नुहोस्',
    flagship: 'मुख्य प्लेटफर्म',
    learnTitle: 'Learn With Sulav',
    learnBody: 'सिक्नुस्. सुरक्षित हुनुस्. अघि बढ्नुस्.',
    learnCta: 'Learn With Sulav खोल्नुहोस्',
    explore: 'सबै सेवा हेर्नुहोस्',
    filter: '१४+ श्रेणी',
    requestTitle: 'सेवा अनुरोध',
    name: 'तपाईंको नाम',
    phone: 'मोबाइल नम्बर',
    category: 'सेवा श्रेणी',
    message: 'तपाईंलाई कस्तो सहयोग चाहिन्छ?',
    submit: 'अनुरोध पठाउनुहोस्',
    close: 'बन्द गर्नुहोस्',
    coming: 'छिट्टै / अनुरोध',
    live: 'उपलब्ध',
    disabled: 'उपलब्ध छैन',
    partial: 'आंशिक उपलब्ध / अनुरोध',
    unconfirmed: 'उपलब्धता पुष्टि हुन बाँकी / अनुरोध',
    unavailable: 'अवस्था उपलब्ध छैन',
  },
  en: {
    navRequest: 'Request a Service',
    search: 'Search services',
    searchPlaceholder: 'Try: policy, map, visa...',
    heroEyebrow: 'One digital companion for Nepal',
    heroTitle: 'Everything You Need, One Digital Hub.',
    heroBody: 'From insurance and government services to property and technology—find or request what you need.',
    request: 'Request a Service',
    whatsapp: 'WhatsApp Us',
    flagship: 'Featured platform',
    learnTitle: 'Learn With Sulav',
    learnBody: 'Learn. Protect. Grow.',
    learnCta: 'Open Learn With Sulav',
    explore: 'Explore All Services',
    filter: '14+ Categories',
    requestTitle: 'Service Request',
    name: 'Your name',
    phone: 'Mobile number',
    category: 'Service category',
    message: 'How can we help?',
    submit: 'Send Request',
    close: 'Close',
    coming: 'Coming soon / Request',
    live: 'Live',
    disabled: 'Unavailable',
    partial: 'Partially available / Request',
    unconfirmed: 'Availability unconfirmed / Request',
    unavailable: 'Status unavailable',
  },
} as const;

const availabilityLabel = (
  status: HubAvailabilityStatus,
  labels: { live: string; coming: string; disabled: string; partial: string; unconfirmed: string; unavailable: string },
) => {
  switch (status) {
    case 'ACTIVE': return labels.live;
    case 'COMING_SOON': return labels.coming;
    case 'DISABLED': return labels.disabled;
    case 'PARTIAL': return labels.partial;
    case 'UNAVAILABLE': return labels.unavailable;
    default: return labels.unconfirmed;
  }
};

const availabilityClass = (status: HubAvailabilityStatus) => {
  switch (status) {
    case 'ACTIVE': return 'text-[#1B538D]';
    case 'COMING_SOON': return 'text-[#E65124]';
    case 'DISABLED':
    case 'UNAVAILABLE': return 'text-[#113459]/60';
    default: return 'text-[#113459]/70';
  }
};

export function SulavSHub({ availabilityBySlug }: { availabilityBySlug: HubServiceStatusMap }) {
  const [lang, setLang] = useState<HubLanguage>('ne');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestCategory, setRequestCategory] = useState(HUB_CATEGORIES[0].id);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [formMessage, setFormMessage] = useState('');

  useEffect(() => {
    const saved = window.localStorage.getItem('sulavs-lang');
    if (saved === 'ne' || saved === 'en') setLang(saved);
  }, []);

  useEffect(() => {
    const needle = query.trim();
    if (!needle) return;
    const timer = window.setTimeout(() => {
      track('sulavs_hub_search', { query_length: Math.min(needle.length, 80), language: lang });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [query, lang]);

  const chooseLang = (next: HubLanguage) => {
    setLang(next);
    window.localStorage.setItem('sulavs-lang', next);
    track('sulavs_language_toggle', { language: next });
  };

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return HUB_CATEGORIES;
    return HUB_CATEGORIES.filter((category) =>
      `${category.name.ne} ${category.name.en} ${category.services.map((service) => `${service.ne} ${service.en}`).join(' ')}`
        .toLowerCase().includes(needle));
  }, [query]);

  const selectedCategory = HUB_CATEGORIES.find((category) => category.id === selected);
  const t = copy[lang];

  async function submitRequest(event: FormEvent) {
    event.preventDefault();
    setFormState('sending');
    setFormMessage('');
    const phone = form.phone.replace(/[()\s-]/g, '');
    if (!/^(?:\+977)?(?:98|97)\d{8}$/.test(phone)) {
      setFormState('error');
      setFormMessage(lang === 'ne' ? 'कृपया मान्य नेपाली मोबाइल नम्बर लेख्नुहोस्।' : 'Enter a valid Nepali mobile number.');
      return;
    }
    try {
      const response = await fetch('/api/sulavs/service-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, phone, category: requestCategory, message: form.message, language: lang }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not send request.');
      setFormState('sent');
      setFormMessage(lang === 'ne' ? 'अनुरोध प्राप्त भयो। हामी छिट्टै सम्पर्क गर्नेछौँ।' : 'Request received. We will contact you soon.');
      track('sulavs_service_request_submitted', { category: requestCategory, language: lang });
      setForm({ name: '', phone: '', message: '' });
    } catch (error) {
      setFormState('error');
      setFormMessage(error instanceof Error ? error.message : 'Could not send request.');
    }
  }

  const openRequest = (categoryId?: string) => {
    if (categoryId) setRequestCategory(categoryId);
    setRequestOpen(true);
    track('sulavs_request_open', { category: categoryId || 'general', language: lang });
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[#113459]/15 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <SulavSLogo variant="horizontal" className="h-10 w-auto" />
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => chooseLang(lang === 'ne' ? 'en' : 'ne')} className="rounded-xl border px-3 py-2 text-sm font-bold">{lang === 'ne' ? 'EN' : 'नेपाली'}</button>
            <button type="button" onClick={() => openRequest()} className="rounded-xl bg-[#E65124] px-4 py-2 text-sm font-bold text-white">{t.navRequest}</button>
          </div>
        </div>
      </header>

      <section className="bg-[#113459] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <p className="text-sm font-bold text-orange-200">{t.heroEyebrow}</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl">{t.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90">{t.heroBody}</p>
          <div className="mt-8 max-w-2xl">
            <label htmlFor="hub-search" className="sr-only">{t.search}</label>
            <input id="hub-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder} className="w-full rounded-2xl border-0 px-5 py-4 text-base text-[#113459] shadow-lg outline-none ring-2 ring-white/20 focus:ring-[#E65124]" />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => openRequest()} className="rounded-xl bg-[#E65124] px-5 py-3 font-bold text-white">{t.request}</button>
            <a href="https://wa.me/9779857053594" className="rounded-xl border border-white/40 px-5 py-3 font-bold">{t.whatsapp}</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-8">
        <article className="flex flex-col gap-5 rounded-2xl border border-[#1B538D]/20 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#1B538D]">{lang === 'ne' ? 'नयाँ सेवा' : 'New service'}</p>
            <h2 className={`mt-2 text-2xl font-extrabold ${lang === 'ne' ? 'font-devanagari' : ''}`}>{lang === 'ne' ? 'घर मर्मत सेवा, एउटै ठाउँमा।' : 'Home maintenance, all in one place.'}</h2>
            <p className={`mt-2 max-w-2xl text-sm text-[#113459]/75 ${lang === 'ne' ? 'font-devanagari' : ''}`}>{lang === 'ne' ? 'विद्युत, प्लम्बिङ र उपकरण मर्मतका लागि स्थानीय प्राविधिक बुक गर्नुहोस्।' : 'Book local electricians, plumbers and appliance repair professionals across the Bhairahawa–Butwal corridor.'}</p>
          </div>
          <Link href="/home-services" className="shrink-0 rounded-xl bg-[#E65124] px-5 py-3 text-center font-bold text-white">{lang === 'ne' ? 'घर सेवा हेर्नुहोस् →' : 'Explore home services →'}</Link>
        </article>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <article className="grid overflow-hidden rounded-2xl border border-[#113459]/15 bg-white shadow-sm md:grid-cols-[1fr_280px]">
          <div className="p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-wide text-[#1B538D]">{t.flagship}</p>
            <h2 className="mt-2 text-3xl font-extrabold">{t.learnTitle}</h2>
            <p className="mt-2 text-[#113459]/80">{t.learnBody}</p>
            <a href="https://learn.sulavs.com.np" onClick={() => track('sulavs_flagship_click', { language: lang })} className="mt-5 inline-block font-bold text-[#1B538D] underline underline-offset-4">{t.learnCta} →</a>
          </div>
          <div className="flex items-center justify-center bg-[#F4F7FA] p-8"><LearnWithSulavIcon className="h-36 w-36" /></div>
        </article>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{t.explore}</h2>
          <span className="rounded-full bg-[#F4F7FA] px-3 py-1 text-sm font-bold text-[#113459]">{t.filter}</span>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {matches.map((category) => {
            const status = getHubCategoryAvailability(category, availabilityBySlug);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setSelected(category.id);
                  track('sulavs_category_open', { category: category.id, language: lang });
                }}
                className="rounded-2xl border border-[#113459]/15 bg-white p-5 text-left shadow-sm hover:border-[#1B538D]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F7FA] text-xl text-[#1B538D]">✦</span>
                <h3 className="mt-4 font-bold">{category.name[lang]}</h3>
                <p className="mt-2 text-sm text-[#113459]/70">{category.services.slice(0, 2).map((service) => service[lang]).join(' · ')}</p>
                <span className={`mt-3 inline-block text-xs font-bold ${availabilityClass(status)}`}>
                  {availabilityLabel(status, t)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#113459]/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
          <div className="max-h-[85vh] w-full max-w-xl overflow-auto rounded-t-2xl bg-white p-6 sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 id="service-modal-title" className="text-2xl font-extrabold">{selectedCategory.name[lang]}</h2>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border px-3 py-2 text-sm">{t.close}</button>
            </div>
            <ul className="mt-5 grid gap-3">
              {selectedCategory.services.map((service) => (
                <li key={service[lang]} className="flex items-center justify-between gap-3 rounded-xl border border-[#113459]/15 p-3">
                  <span>{service[lang]}</span>
                  {(() => {
                    const status = getHubServiceAvailability(service, availabilityBySlug);
                    return <span className={`text-right text-xs font-bold ${availabilityClass(status)}`}>{availabilityLabel(status, t)}</span>;
                  })()}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => openRequest(selectedCategory.id)} className="mt-5 w-full rounded-xl bg-[#E65124] px-4 py-3 font-bold text-white">{t.request}</button>
          </div>
        </div>
      )}

      {requestOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#113459]/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="request-title">
          <form onSubmit={submitRequest} className="w-full max-w-lg rounded-t-2xl bg-white p-6 sm:rounded-2xl">
            <div className="flex items-center justify-between"><h2 id="request-title" className="text-2xl font-extrabold">{t.requestTitle}</h2><button type="button" onClick={() => setRequestOpen(false)} className="rounded-lg border px-3 py-2 text-sm">{t.close}</button></div>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1 text-sm font-bold">{t.name}<input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="rounded-xl border px-3 py-3 font-normal" /></label>
              <label className="grid gap-1 text-sm font-bold">{t.phone}<input required inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="rounded-xl border px-3 py-3 font-normal" /></label>
              <label className="grid gap-1 text-sm font-bold">{t.category}<select value={requestCategory} onChange={(event) => setRequestCategory(event.target.value)} className="rounded-xl border px-3 py-3 font-normal">{HUB_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name[lang]}</option>)}</select></label>
              <label className="grid gap-1 text-sm font-bold">{t.message}<textarea required maxLength={1500} rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="rounded-xl border px-3 py-3 font-normal" /></label>
              {formMessage && <p role="status" className={formState === 'error' ? 'text-sm font-bold text-[#113459]' : 'text-sm font-bold text-[#1B538D]'}>{formMessage}</p>}
              <button disabled={formState === 'sending'} className="rounded-xl bg-[#E65124] px-4 py-3 font-bold text-white disabled:opacity-60">{formState === 'sending' ? '…' : t.submit}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
