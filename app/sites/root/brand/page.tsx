'use client';

import { useState } from 'react';
import {
  BrandBadge,
  BrandButton,
  ServiceCard,
  SulavSLogo,
  type LogoColorway,
  type LogoVariant,
} from '@/components/brand/SulavSBrandComponents';

const PALETTE = [
  { name: 'Primary Royal Blue', token: '--sulavs-primary', hex: '#1B538D', cmyk: '81 / 41 / 0 / 45', pantone: 'Pantone 7685 C', role: 'Headers, navigation, primary brand surfaces (25%)' },
  { name: 'Vermilion Orange', token: '--sulavs-accent', hex: '#E65124', cmyk: '0 / 65 / 84 / 10', pantone: 'Pantone 1665 C', role: 'Single primary CTA & hub node (5% max; >=16px bold/large)' },
  { name: 'Navy', token: '--sulavs-navy', hex: '#113459', cmyk: '81 / 42 / 0 / 65', pantone: 'Pantone 295 C', role: 'Body text, dark mode surfaces, headings' },
  { name: 'Soft Background', token: '--sulavs-soft', hex: '#F4F7FA', cmyk: '2 / 1 / 0 / 2', pantone: 'Cool Gray 1 C (tint)', role: 'Page canvas, subtle panels (60% with White)' },
  { name: 'Pure White', token: '--sulavs-white', hex: '#FFFFFF', cmyk: '0 / 0 / 0 / 0', pantone: 'White', role: 'Cards, clean breathing space' },
];

export default function BrandGuidelinesPage() {
  const [lang, setLang] = useState<'ne' | 'en'>('ne');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [variant, setVariant] = useState<LogoVariant>('horizontal');
  const [colorway, setColorway] = useState<LogoColorway>('full');

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#113459]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#1B538D]/15 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <SulavSLogo variant="horizontal" color="full" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'ne' ? 'en' : 'ne'))}
              className="min-h-[44px] rounded-xl border border-[#1B538D]/25 bg-[#F4F7FA] px-4 text-sm font-bold text-[#113459] hover:bg-white"
            >
              {lang === 'ne' ? 'नेपाली | EN' : 'EN | नेपाली'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {/* Hero */}
        <section className="rounded-2xl bg-[#113459] p-6 text-white sm:p-10">
          <BrandBadge tone="orange">
            {lang === 'ne' ? 'ब्रान्ड सिस्टम · v1.0' : 'BRAND SYSTEM · v1.0'}
          </BrandBadge>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            {lang === 'ne'
              ? 'SulavS — सबै सेवा, एउटै भरपर्दो साथी।'
              : 'SulavS — Everything You Need, One Digital Hub.'}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#F4F7FA]/90">
            {lang === 'ne'
              ? '“डायरी र कलमभन्दा माथि”: कागजी झन्झट र दैनिक/सरकारी कामलाई एउटै भरपर्दो डिजिटल प्रणालीमा रूपान्तरण गर्ने नेपालको एकीकृत सेवा केन्द्र।'
              : '“Beyond Diary & Pen”: replacing paper workflows and daily/governmental hassles with one trustworthy digital platform for Nepal.'}
          </p>
        </section>

        {/* Interactive Logo System */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-[#113459]">
                {lang === 'ne' ? '१. लोगो प्रणाली (Logo System)' : '1. Logo System'}
              </h2>
              <p className="text-sm text-[#113459]/75">
                {lang === 'ne'
                  ? 'केन्द्रबिन्दु सुन्तला रङको डट (x) स्पष्ट खाली स्थानको एकाइ हो। न्यूनतम: २४px डिजिटल / १०mm प्रिन्ट।'
                  : 'Clear space unit (x) = orange hub node height. Minimum: 24px digital / 10mm print.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['horizontal', 'stacked', 'icon', 'wordmark'] as LogoVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVariant(v)}
                  className={`min-h-[40px] rounded-lg px-3 text-xs font-bold capitalize ${
                    variant === v ? 'bg-[#1B538D] text-white' : 'bg-white text-[#113459] border border-[#1B538D]/20'
                  }`}
                >
                  {v}
                </button>
              ))}
              {(['full', 'navy', 'blue', 'white', 'black'] as LogoColorway[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColorway(c)}
                  className={`min-h-[40px] rounded-lg px-3 text-xs font-bold capitalize ${
                    colorway === c ? 'bg-[#E65124] text-white' : 'bg-white text-[#113459] border border-[#1B538D]/20'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex min-h-[200px] items-center justify-center rounded-2xl border border-[#1B538D]/15 p-8 ${
              colorway === 'white' ? 'bg-[#113459]' : 'bg-white'
            }`}
          >
            <SulavSLogo variant={variant} color={colorway} />
          </div>
        </section>

        {/* Color Palette with Copy Hex */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-[#113459]">
            {lang === 'ne' ? '२. रङ प्रणाली (क्लिक गरेर HEX कपी गर्नुहोस्)' : '2. Locked Color System (Click to Copy HEX)'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PALETTE.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => copyHex(c.hex)}
                className="group overflow-hidden rounded-2xl border border-[#1B538D]/15 bg-white text-left transition hover:border-[#1B538D]"
              >
                <div className="h-24 w-full border-b border-slate-100" style={{ backgroundColor: c.hex }} />
                <div className="p-4">
                  <p className="text-sm font-extrabold text-[#113459]">{c.name}</p>
                  <p className="mt-1 font-mono text-sm font-bold text-[#1B538D]">
                    {copiedHex === c.hex ? 'Copied!' : c.hex}
                  </p>
                  <p className="mt-1 text-xs text-[#113459]/70">CMYK: {c.cmyk}</p>
                  <p className="text-xs text-[#113459]/70">{c.pantone}</p>
                  <p className="mt-2 text-xs leading-snug text-[#113459]/85">{c.role}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Sub-brands & Sample Components */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-[#113459]">
            {lang === 'ne' ? '३. ब्रान्ड संरचना र उप-ब्रान्डहरू' : '3. Brand Architecture & Sub-Brands'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ServiceCard
              title="SulavS | Learn With Sulav"
              nepTitle="learn.sulavs.com.np"
              description={
                lang === 'ne'
                  ? 'बीमा लाइसेन्स परीक्षा तयारी र शैक्षिक हब (ढाल + खुला किताब + सुन्तला शिखर)।'
                  : 'Insurance exam prep & educational hub (Shield + Open Book + Orange Peak).'
              }
              icon={<span className="font-extrabold">L</span>}
            />
            <ServiceCard
              title="SulavS | Agent Hub"
              nepTitle="agent.sulavs.com.np"
              description={
                lang === 'ne'
                  ? 'अभिकर्ताका लागि पोलिसी, नवीकरण र लिड व्यवस्थापन।'
                  : 'Policy, renewal & lead management workspace for agents.'
              }
              icon={<span className="font-extrabold">A</span>}
            />
            <ServiceCard
              title="SulavS | Client Portal"
              nepTitle="portal.sulavs.com.np"
              description={
                lang === 'ne'
                  ? 'ग्राहक, NRN र घरपरिवारका लागि डिजिटल कागजात र सेवा ट्र्याकिङ।'
                  : 'Document vault & service tracking for households and NRNs.'
              }
              icon={<span className="font-extrabold">P</span>}
            />
            <ServiceCard
              title="SulavS | Store"
              nepTitle="store.sulavs.com.np"
              description={
                lang === 'ne'
                  ? 'डिजिटल टुल, टेम्प्लेट र कार्यालय सामग्री पसल।'
                  : 'Digital templates, agent toolkits, and office essentials.'
              }
              icon={<span className="font-extrabold">S</span>}
            />
          </div>
        </section>

        {/* Typography & Voice */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#1B538D]/15 bg-white p-6">
            <h2 className="text-xl font-extrabold text-[#113459]">
              {lang === 'ne' ? '४. टाइपोग्राफी नियम' : '4. Typography Rules'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#113459]/80">
              {lang === 'ne'
                ? 'अङ्ग्रेजी: Plus Jakarta Sans / Poppins · नेपाली: Noto Sans Devanagari (line-height ~1.6, +1–2px आकार)।'
                : 'English: Poppins / Plus Jakarta Sans · Nepali: Noto Sans Devanagari (line-height ~1.6 for clean matra clearance).'}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <BrandButton variant="primary">
                {lang === 'ne' ? 'सेवा सुरु गर्नुहोस् →' : 'Start Service →'}
              </BrandButton>
              <BrandButton variant="secondary">
                {lang === 'ne' ? 'थप जान्नुहोस्' : 'Learn More'}
              </BrandButton>
              <BrandButton variant="ghost">
                {lang === 'ne' ? 'सम्पर्क गर्नुहोस्' : 'Contact'}
              </BrandButton>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1B538D]/15 bg-white p-6">
            <h2 className="text-xl font-extrabold text-[#113459]">
              {lang === 'ne' ? '५. आवाज र आदरार्थी नियम' : '5. Voice, Tone & Honorifics'}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#113459]/85">
              <li>
                • <strong>{lang === 'ne' ? 'सधैँ "तपाईं" प्रयोग:' : 'Always use "तपाईं":'}</strong>{' '}
                {lang === 'ne' ? 'कहिल्यै "तिमी" वा "तँ" प्रयोग नगर्नुहोस्।' : 'Respectful, warm, never corporate-cold or overly casual.'}
              </li>
              <li>
                • <strong>{lang === 'ne' ? 'सरल नेपाली:' : 'Plain Language:'}</strong>{' '}
                {lang === 'ne' ? 'अनावश्यक प्राविधिक शब्दको सट्टा स्पष्ट र उपयोगी वाक्य।' : 'Clear, actionable guidance without jargon.'}
              </li>
              <li>
                • <strong>{lang === 'ne' ? 'त्रुटि सन्देश:' : 'Error Example:'}</strong>{' '}
                {lang === 'ne' ? '“माफ गर्नुहोला, यो विवरण सुरक्षित हुन सकेन। कृपया एकछिनपछि फेरि प्रयास गर्नुहोस्।”' : '“Could not save your details. Please try again in a moment.”'}
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
