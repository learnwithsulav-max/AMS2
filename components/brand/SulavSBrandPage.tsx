'use client';

import { useEffect, useState } from 'react';
import { SulavSLogo } from './SulavSLogo';
import { LearnWithSulavIcon } from './SubBrandIcons';
import { CategoryIcon, type CategoryIconName } from './CategoryIcon';

const categories: { id: CategoryIconName; ne: string; en: string }[] = [
  { id: 'insurance', ne: 'विमा तथा वित्त', en: 'Insurance & Finance' },
  { id: 'government', ne: 'सरकारी तथा कानुनी', en: 'Government & Legal' },
  { id: 'real-estate', ne: 'घरजग्गा तथा निर्माण', en: 'Real Estate & Construction' },
  { id: 'household', ne: 'घरायसी मर्मत', en: 'Household & Repair' },
  { id: 'grocery', ne: 'किराना तथा जरूरी सामान', en: 'Grocery & Essentials' },
  { id: 'travel', ne: 'यात्रा तथा इमिग्रेसन', en: 'Travel & Immigration' },
  { id: 'technology', ne: 'प्रविधि तथा IT', en: 'Technology & IT' },
  { id: 'education', ne: 'शिक्षा तथा स्वास्थ्य', en: 'Education & Health' },
  { id: 'automobile', ne: 'सवारी मर्मत', en: 'Vehicle Care' },
  { id: 'agriculture', ne: 'कृषि तथा बगैंचा', en: 'Agriculture & Gardening' },
  { id: 'nri', ne: 'NRN तथा प्रवासी', en: 'NRN & Diaspora' },
  { id: 'b2b', ne: 'B2B तथा कार्यालय', en: 'B2B & Office' },
  { id: 'printing', ne: 'प्रिन्ट तथा ब्रान्डिङ', en: 'Printing & Branding' },
  { id: 'security', ne: 'सुरक्षा तथा आपतकालीन', en: 'Security & Emergency' },
];

const voiceExamples = [
  { context: 'headline', ne: 'आफूले चाहेको सेवा, एउटै ठाउँबाट।', en: 'Find the service you need in one place.' },
  { context: 'button', ne: 'सेवा माग्नुहोस्', en: 'Request a Service' },
  { context: 'error', ne: 'यो नम्बर मान्य देखिँदैन। ९८ वा ९७ बाट सुरु हुने नेपाली मोबाइल नम्बर लेख्नुहोस्।', en: 'This number does not look valid. Enter a Nepali mobile number beginning with 98 or 97.' },
  { context: 'WhatsApp', ne: 'नमस्कार! कुन सेवा वा स्थानका लागि सहयोग चाहिन्छ?', en: 'Namaste! Which service and location do you need help with?' },
  { context: 'confirmation', ne: 'अनुरोध प्राप्त भयो। हामी छिट्टै सम्पर्क गर्नेछौँ।', en: 'Request received. We will contact you soon.' },
  { context: 'apology', ne: 'माफ गर्नुहोस्—यो अनुरोध अहिले प्रक्रियामा आएन। कृपया फेरि प्रयास गर्नुहोस्।', en: 'Sorry—this request could not be processed. Please try again.' },
];

export function SulavSBrandPage() {
  const [lang, setLang] = useState<'ne' | 'en'>('ne');
  useEffect(() => {
    const saved = window.localStorage.getItem('sulavs-lang');
    if (saved === 'ne' || saved === 'en') setLang(saved);
  }, []);
  const toggle = () => {
    const next = lang === 'ne' ? 'en' : 'ne';
    setLang(next);
    window.localStorage.setItem('sulavs-lang', next);
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA] text-[#113459]">
      <header className="border-b border-[#113459]/15 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <SulavSLogo variant="horizontal" className="h-10 w-auto" />
          <button type="button" onClick={toggle} className="rounded-xl border border-[#113459]/20 px-3 py-2 text-sm font-bold">{lang === 'ne' ? 'EN' : 'नेपाली'}</button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <p className="font-bold uppercase tracking-wide text-[#1B538D]">{lang === 'ne' ? 'ब्रान्ड मापदण्ड' : 'Brand standards'}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold">{lang === 'ne' ? 'SulavS दृश्य तथा आवाज प्रणाली' : 'SulavS visual and voice system'}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-[#113459]/80">{lang === 'ne' ? 'विश्वासयोग्य, आधुनिक, उपयोगी, स्थानीय तथा सरल—यही व्यक्तित्वका आधारमा हरेक छाप समन्वय गर्नुहोस्।' : 'Keep every expression trustworthy, modern, helpful, local and simple.'}</p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-12 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-6">
          <h2 className="text-xl font-extrabold">{lang === 'ne' ? 'मास्टर लोगो' : 'Master logo'}</h2>
          <div className="mt-5 grid min-h-44 place-items-center rounded-xl bg-[#F4F7FA]"><SulavSLogo variant="horizontal" className="w-64 max-w-[80%]" /></div>
        </article>
        <article className="rounded-2xl bg-[#113459] p-6 text-white">
          <h2 className="text-xl font-extrabold">{lang === 'ne' ? 'Learn With Sulav चिन्ह' : 'Learn With Sulav icon'}</h2>
          <div className="mt-5 grid min-h-44 place-items-center"><LearnWithSulavIcon className="h-36 w-36" /></div>
        </article>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="text-2xl font-extrabold">{lang === 'ne' ? 'रङ तथा WCAG जोडी' : 'Color and WCAG pairing'}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[['Royal Blue', '#1B538D'], ['Vermilion', '#E65124'], ['Navy', '#113459'], ['Soft', '#F4F7FA'], ['White', '#FFFFFF']].map(([name, hex]) => (
            <div key={hex} className="overflow-hidden rounded-2xl border border-[#113459]/15 bg-white">
              <div className="h-24" style={{ backgroundColor: hex }} />
              <p className="p-3 text-sm font-bold">{name}<br /><span className="font-normal">{hex}</span></p>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-4xl text-sm leading-6 text-[#113459]/75">{lang === 'ne' ? 'हरियो/अवस्थित अवस्था बाहेक सिमेन्टिक रङका लागि उत्पन्न टिन्ट प्रयोग गर्नुहोस्। सुन्तला सेतोमा १६px वा ठूला/बोल्ड पाठ, ठूला अक्षर वा चिह्नका लागि मात्र उपयुक्त छ; सानो शरीर पाठका लागि प्रयोग नगर्नुहोस्।' : 'Use generated brand tints for semantic states. Vermilion on white is not suitable for small body text; use it for bold 16px+ labels, large type or icons.'}</p>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="text-2xl font-extrabold">{lang === 'ne' ? '१४ श्रेणी चिह्न जाल' : '14-category icon grid'}</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {categories.map((category) => (
            <div key={category.id} className="grid min-h-32 place-items-center rounded-2xl border border-[#113459]/15 bg-white p-3 text-center">
              <CategoryIcon name={category.id} className="h-6 w-6 text-[#1B538D]" />
              <p className="mt-2 text-xs font-bold">{category[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="text-2xl font-extrabold">{lang === 'ne' ? 'आवाज तथा ढाँचा' : 'Voice and tone'}</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {voiceExamples.map((example) => (
            <article key={example.context} className="rounded-2xl bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#1B538D]">{example.context}</p>
              <p className="mt-2 leading-7">{example[lang]}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-[#1B538D]/30 bg-white p-5"><h3 className="font-extrabold">Use / प्रयोग गर्नुहोस्</h3><p className="mt-2 text-sm leading-6">clear, honest, useful, local, reassuring · स्पष्ट, इमानदार, उपयोगी, स्थानीय, विश्वस्त</p></div>
          <div className="rounded-2xl border border-[#113459]/30 bg-white p-5"><h3 className="font-extrabold">Avoid / नुनुहोस्</h3><p className="mt-2 text-sm leading-6">urgent fear, jargon, exaggerated promises, robotic formality · डराउने शब्द, जटिल शब्दावली, अतिशयोक्ति, रोबोट-जस्तो औपचारिकता</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <h2 className="text-2xl font-extrabold">{lang === 'ne' ? 'ग्राफिक भाषा तथा फोटोग्राफी' : 'Graphic language and photography'}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl bg-white p-5"><h3 className="font-bold">Hub/node pattern</h3><p className="mt-2 text-sm leading-6">Use thin navy node lines, small white hubs and one vermilion accent; keep 24px icon geometry and 12–16px card radii.</p></article>
          <article className="rounded-2xl bg-white p-5"><h3 className="font-bold">Photography</h3><p className="mt-2 text-sm leading-6">Real Nepali people, homes and offices; warm natural light; candid interaction; no generic stock or cold corporate poses.</p></article>
          <article className="rounded-2xl bg-white p-5">
            <h3 className="font-bold">Downloads</h3>
            <p className="mt-3 flex flex-col gap-2 text-sm">
              {[
                ['Horizontal logo (PNG)', 'sulavs-horizontal-uploaded.png'],
                ['Stacked logo (PNG)', 'sulavs-stacked-uploaded.png'],
                ['App icon (512px PNG)', 'sulavs-app-icon-512.png'],
                ['Favicon (16px PNG)', 'sulavs-icon-16.png'],
                ['Favicon (32px PNG)', 'sulavs-icon-32.png'],
                ['Apple touch icon (180px PNG)', 'sulavs-icon-180.png'],
                ['PWA icon (192px PNG)', 'sulavs-icon-192.png'],
                ['Horizontal logo (blue SVG)', 'sulavs-horizontal-blue.svg'],
                ['Horizontal logo (white SVG)', 'sulavs-horizontal-white.svg'],
                ['Horizontal logo (navy SVG)', 'sulavs-horizontal-navy.svg'],
                ['Horizontal logo (black SVG)', 'sulavs-horizontal-black.svg'],
                ['Stacked logo (blue SVG)', 'sulavs-stacked-blue.svg'],
                ['Stacked logo (white SVG)', 'sulavs-stacked-white.svg'],
                ['Stacked logo (navy SVG)', 'sulavs-stacked-navy.svg'],
                ['Stacked logo (black SVG)', 'sulavs-stacked-black.svg'],
              ].map(([label, file]) => (
                <a key={file} className="font-bold text-[#1B538D] underline" href={`/brand/01_Logo/${file}`} download>{label}</a>
              ))}
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
