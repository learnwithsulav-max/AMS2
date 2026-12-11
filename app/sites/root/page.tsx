'use client';

import Image from 'next/image';
import { Shell } from '@/components/Shell';
import { Card, LinkBtn } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { BRAND, siteUrl } from '@/lib/brand';
import { ContactForm } from '@/components/ContactForm';
import { CompanyLogoMarquee } from '@/components/CompanyLogoMarquee';
import { InsuranceUpdatesSection } from '@/components/InsuranceUpdatesSection';
import { NepalFlagIcon } from '@/components/NepalFlagIcon';
import { AGENCY_PACKAGES, EXAM_PACKAGES } from '@/lib/packages';

const benefitCards = [
  {
    icon: '🎯',
    tag: { en: 'Save 5+ hrs/week', ne: 'हप्तामा ५+ घण्टा बचत' },
    title: { en: 'Never miss a renewal or follow-up', ne: 'कुनै पनि नवीकरण वा फलोअप नछुटाउनुहोस्' },
    body: {
      en: 'Track leads on a visual Kanban board, get due-date alerts, and protect your policy persistency & renewal income.',
      ne: 'भिजुअल कानबान बोर्डमा लिड ट्र्याक गर्नुहोस्, ड्यु मिति अलर्ट पाउनुहोस् र आफ्नो नवीकरण आम्दानी सुरक्षित राख्नुहोस्।',
    },
  },
  {
    icon: '🧮',
    tag: { en: 'Close deals faster', ne: 'छिटो पोलिसी क्लोज' },
    title: { en: 'Pitch with TDI, BDI & quote PDFs', ne: 'TDI, BDI र कोटेशन PDF बाट विश्वास जित्नुहोस्' },
    body: {
      en: 'Show clients clear financial protection numbers and commission/incentive projections in seconds instead of manual spreadsheets.',
      ne: 'ग्राहकलाई स्पष्ट बीमाङ्क र वित्तीय सुरक्षा गणना तुरुन्त देखाएर सहजै निर्णय लिन मद्दत गर्नुहोस्।',
    },
  },
  {
    icon: '🌐',
    tag: { en: '24/7 inbound leads', ne: '२४/७ ग्राहक सम्पर्क' },
    title: { en: 'Share your verified advisor profile', ne: 'आफ्नो प्रमाणित एजेन्ट प्रोफाइल साझा गर्नुहोस्' },
    body: {
      en: 'Get one clean public link (`agency.sulavs.com.np/your-name`) for WhatsApp & Facebook so prospects can reach you directly.',
      ne: 'WhatsApp र Facebook मा साझा गर्न मिल्ने आफ्नै प्रोफाइल लिंकबाट सम्भावित ग्राहकका सोधपुछ सिधै पाउनुहोस्।',
    },
  },
  {
    icon: '📝',
    tag: { en: 'Exam confidence', ne: 'परीक्षामा उच्च आत्मविश्वास' },
    title: { en: 'Pass your licensing exam on the first try', ne: 'पहिलो प्रयासमै लाइसेन्स परीक्षा पास गर्नुहोस्' },
    body: {
      en: 'Practice 50-question, 90-minute timed mock exams in English & Nepali with instant scoring and downloadable certificates.',
      ne: 'अंग्रेजी र नेपालीमा ५० प्रश्न र ९० मिनेटको टाइमरसहित अभ्यास गरी तुरुन्त नतिजा र प्रमाणपत्र प्राप्त गर्नुहोस्।',
    },
  },
];

const testimonials = [
  {
    quote: {
      en: '“Tracking policy renewals and sending quick follow-ups used to take my whole Sunday. Now everything is in one place.”',
      ne: '“पोलिसी नवीकरण र फलोअप मिलाउन पहिले पूरा दिन लाग्थ्यो। अहिले एउटै ड्यासबोर्डबाट सहजै काम हुन्छ।”',
    },
    author: { en: 'Senior Life Insurance Advisor', ne: 'वरिष्ठ जीवन बीमा अभिकर्ता' },
    location: { en: 'Butwal, Rupandehi', ne: 'बुटवल, रूपन्देही' },
  },
  {
    quote: {
      en: '“The 50-question timed mock tests and instant answer review helped me walk into my licensing exam completely confident.”',
      ne: '“५० प्रश्नको टाइमर सहितको अभ्यास र तुरुन्तै उत्तर समीक्षा गर्ने सुविधाले लाइसेन्स परीक्षामा ठूलो मद्दत गर्‍यो।”',
    },
    author: { en: 'Licensed Insurance Agent', ne: 'लाइसेन्स प्राप्त बीमा अभिकर्ता' },
    location: { en: 'Kathmandu', ne: 'काठमाडौँ' },
  },
  {
    quote: {
      en: '“My clients love receiving clean quotation summaries and having my public advisor profile link on WhatsApp.”',
      ne: '“ग्राहकलाई सफा कोटेशन र मेरो सार्वजनिक प्रोफाइल लिंक WhatsApp मा पठाउन पाउँदा काम धेरै व्यावसायिक देखिएको छ।”',
    },
    author: { en: 'Agency Team Leader', ne: 'एजेन्सी टिम लिडर' },
    location: { en: 'Pokhara, Kaski', ne: 'पोखरा, कास्की' },
  },
];

const faq = [
  { q: { en: 'Who is the Agency Portal for?', ne: 'एजेन्सी पोर्टल कसका लागि हो?' }, a: { en: 'It is for insurance agents who want tools for leads, policies, follow-ups and professional profiles. Select Agency Portal to sign in or create an account.', ne: 'लिड, पोलिसी, फलोअप र व्यावसायिक प्रोफाइलका टुल चाहने बीमा अभिकर्ताका लागि हो। साइन इन वा खाता बनाउन एजेन्सी पोर्टल छान्नुहोस्।' } },
  { q: { en: 'How do I start exam practice?', ne: 'परीक्षा अभ्यास कसरी सुरु गर्ने?' }, a: { en: 'Open Exam Practice, create or sign in to your candidate account, then choose a pass. Pay through eSewa or Khalti for automatic activation, or use QR payment and submit the voucher for review.', ne: 'Exam Practice खोल्नुहोस्, उम्मेदवार खाता बनाउनुहोस् वा साइन इन गर्नुहोस्, अनि पास छान्नुहोस्। eSewa वा Khalti बाट भुक्तानी गर्दा पहुँच स्वतः खुल्छ; QR बाट तिरेमा भौचर जाँचपछि पहुँच खुल्छ।' } },
  { q: { en: 'Can I use the same email for both Agency and Exam portals?', ne: 'के एउटै इमेलबाट Agency र Exam दुवै पोर्टल प्रयोग गर्न मिल्छ?' }, a: { en: 'Yes! You can register with the same email and password on both portals, while duplicate accounts on the same portal are prevented.', ne: 'मिल्छ! तपाईंले एउटै इमेल र पासवर्ड प्रयोग गरी Agency र Exam दुवै पोर्टलमा खाता सक्रिय गर्न सक्नुहुन्छ।' } },
  { q: { en: 'Is Learn With Sulav affiliated with the Nepal Insurance Authority?', ne: 'Learn With Sulav नेपाल बीमा प्राधिकरणसँग आबद्ध छ?' }, a: { en: 'No. Learn With Sulav is an independent learning and software platform. It is not affiliated with or endorsed by the Nepal Insurance Authority (NIA).', ne: 'होइन। Learn With Sulav स्वतन्त्र सिकाइ तथा सफ्टवेयर प्लेटफर्म हो। यो नेपाल बीमा प्राधिकरण (NIA) सँग आबद्ध वा समर्थित छैन।' } },
];

export default function Landing() {
  const { lang, t } = useI18n();
  const text = (value: { en: string; ne: string }) => value[lang];

  return (
    <Shell site="root">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((item) => ({
              '@type': 'Question',
              name: item.q.en,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.a.en,
              },
            })),
          }),
        }}
      />
      {/* 1. High-Clarity Hero Section */}
      <section className="overflow-hidden bg-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-orange-200 sm:text-sm">
              <NepalFlagIcon className="inline-block h-4 w-3.5" />
              <span>
                {lang === 'en'
                  ? 'Built for Nepal Insurance Agents & Exam Candidates'
                  : 'नेपालका बीमा अभिकर्ता र परीक्षा तयारीका विद्यार्थीका लागि निर्मित'}
              </span>
            </p>
            <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3.35rem]">
              {lang === 'en'
                ? 'Grow your insurance business. Pass your licensing exam.'
                : 'आफ्नो बीमा व्यवसाय बढाउनुहोस्। लाइसेन्स परीक्षा सजिलै पास गर्नुहोस्।'}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {lang === 'en'
                ? 'Save hours every week with a smart lead, policy & renewal workspace—or prepare with 50-question timed mock tests in English and Nepali.'
                : 'स्मार्ट लिड, पोलिसी र नवीकरण कार्यक्षेत्रबाट हरेक हप्ता समय बचाउनुहोस्—वा अंग्रेजी र नेपालीमा ५० प्रश्नको अभ्यास परीक्षाबाट तयारी गर्नुहोस्।'}
            </p>

            {/* Primary Dual CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <LinkBtn
                href={siteUrl('agency')}
                variant="cta"
                className="min-h-12 bg-[#F15A24] px-6 py-3 text-base font-extrabold text-white shadow-lg hover:bg-[#d94d1a]"
              >
                {lang === 'en' ? 'Start 7-Day Free Trial →' : '७-दिने निःशुल्क परीक्षण सुरु गर्नुहोस् →'}
              </LinkBtn>
              <LinkBtn
                href="/free-mock"
                variant="ghost"
                className="min-h-12 px-6 py-3 text-base font-bold"
              >
                {lang === 'en' ? 'Try a Free 10-Question Mock' : 'निःशुल्क १०-प्रश्न Mock प्रयास गर्नुहोस्'}
              </LinkBtn>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-blue-100 sm:text-sm">
              <span>✓ {lang === 'en' ? '7-day free trial (up to 5 policies)' : '७-दिने निःशुल्क परीक्षण (५ पोलिसीसम्म)'}</span>
              <span>✓ {lang === 'en' ? 'Instant eSewa & Khalti activation' : 'eSewa र Khalti बाट तुरुन्त सक्रिय'}</span>
              <span>✓ {lang === 'en' ? '34+ Nepal insurers supported' : '३४+ बीमा कम्पनीमा उपयोगी'}</span>
            </div>
          </div>

          {/* Right: Quick Action Portal Selector Card */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-8 rounded-full bg-[#F15A24]/20 blur-3xl" aria-hidden="true" />
            <Card className="relative overflow-hidden border-white/30 bg-white p-5 text-navy shadow-2xl sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <Image src="/logo.png" alt="Learn With Sulav" width={48} height={48} className="h-11 w-11 object-contain" priority />
                  <div>
                    <p className="font-extrabold text-slate-900">
                      {lang === 'en' ? 'Choose Your Portal' : 'आफ्नो पोर्टल छान्नुहोस्'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {lang === 'en' ? 'One email works across both portals' : 'एउटै इमेल दुवै पोर्टलमा चल्छ'}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  Live
                </span>
              </div>

              <div className="mt-4 grid gap-3">
                <a
                  href={siteUrl('agency')}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-[#0A4F8A] hover:bg-blue-50/40"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0A4F8A]">
                      💼 {lang === 'en' ? 'Agency Portal (For Agents)' : 'एजेन्सी पोर्टल (अभिकर्ताका लागि)'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {lang === 'en'
                        ? 'Leads, policy renewals, TDI/BDI calculator, Nepali calendar & public profile.'
                        : 'लिड, पोलिसी नवीकरण, TDI/BDI क्याल्कुलेटर, नेपाली पात्रो र सार्वजनिक प्रोफाइल।'}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-[#0A4F8A] group-hover:translate-x-0.5 transition">→</span>
                </a>

                <a
                  href={siteUrl('exam')}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 transition hover:border-[#F15A24] hover:bg-orange-50"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#F15A24]">
                      🎓 {lang === 'en' ? 'Exam Practice Hub (For Candidates)' : 'परीक्षा अभ्यास पोर्टल (विद्यार्थीका लागि)'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {lang === 'en'
                        ? 'Start with a free 10-question mock, then unlock 50-question timed exams from Rs 201.'
                        : 'पहिले निःशुल्क १०-प्रश्न Mock दिनुहोस्, अनि रु २०१ बाट ५०-प्रश्न परीक्षा अनलक गर्नुहोस्।'}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-[#F15A24] group-hover:translate-x-0.5 transition">→</span>
                </a>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Clean Compact Insurance Company Logos Marquee */}
      <CompanyLogoMarquee />

      {/* 3. Daily Insurance Brief & Live News (Preserved) */}
      <InsuranceUpdatesSection />

      {/* 4. Merged Benefits-Over-Features Section */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
              {lang === 'en' ? 'Why agents & candidates choose us' : 'अभिकर्ता र विद्यार्थीको रोजाइ'}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              {lang === 'en'
                ? 'Less manual tracking. More closed policies & exam success.'
                : 'कम झन्झट। बढी पोलिसी क्लोज र परीक्षा सफलता।'}
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              {lang === 'en'
                ? 'Everything is built around real Nepal insurance workflows so you spend time with clients instead of fighting spreadsheets.'
                : 'नेपालको बीमा कार्यशैलीअनुसार बनाइएका व्यावहारिक टुलहरू—ताकि तपाईंको समय ग्राहक र तयारीमा खर्च होस्।'}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefitCards.map((item) => (
              <Card key={item.title.en} className="flex h-full flex-col justify-between border-slate-200 p-6 transition hover:border-[#0A4F8A]/40 hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-[#F15A24]">
                      {text(item.tag)}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">{text(item.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{text(item.body)}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing & Instant eSewa / Khalti Payment Section */}
      <section id="packages" className="bg-[#F4F8FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A4F8A]">
                {lang === 'en' ? 'Transparent NPR Pricing' : 'स्पष्ट नेपाली रुपैयाँ (NPR) मूल्य'}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {lang === 'en' ? 'Choose the package that fits your goals.' : 'तपाईंको लक्ष्यअनुसार प्याकेज छान्नुहोस्।'}
              </h2>
              <p className="mt-2 leading-relaxed text-slate-600">
                {lang === 'en'
                  ? 'Start free or unlock full access in seconds with Nepal’s trusted digital wallets.'
                  : 'निःशुल्क परीक्षणबाट सुरु गर्नुहोस् वा नेपालका भरपर्दा डिजिटल वालेटबाट तुरुन्त पहुँच खोल्नुहोस्।'}
              </p>
            </div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-900 shadow-xs">
              <span>⚡ {lang === 'en' ? 'Instant Activation:' : 'तुरुन्त सक्रिय:'}</span>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">eSewa</span>
              <span className="rounded bg-purple-100 px-2 py-0.5 text-purple-800">Khalti</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">QR Voucher</span>
            </div>
          </div>

          <h3 className="mt-10 text-xl font-extrabold text-navy">{lang === 'en' ? 'Agency Portal' : 'एजेन्सी पोर्टल'}</h3>
          <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {AGENCY_PACKAGES.map((plan) => (
              <Card key={plan.code} className={`relative flex h-full flex-col border p-6 ${plan.featured ? 'border-[#F15A24] shadow-lg ring-1 ring-[#F15A24]' : 'border-slate-200'}`}>
                {plan.featured && <span className="absolute right-4 top-4 rounded-full bg-[#F15A24] px-3 py-1 text-xs font-bold text-white">{lang === 'en' ? 'Best value' : 'उत्तम मूल्य'}</span>}
                <h4 className="pr-20 text-xl font-extrabold text-[#0A4F8A]">{text(plan.name)}</h4>
                <p className="mt-2 text-3xl font-black text-slate-900">{plan.amount ? `Rs ${plan.amount}` : (lang === 'en' ? 'Free' : 'निःशुल्क')}<span className="ml-2 text-sm font-medium text-slate-500">/ {plan.days} {lang === 'en' ? 'days' : 'दिन'}</span></p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text(plan.summary)}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                  {plan.features.map((feature) => <li key={feature.en} className="flex gap-2"><span className="font-bold text-emerald-700" aria-hidden="true">✓</span><span>{text(feature)}</span></li>)}
                </ul>
                <a href={plan.code === 'agency_trial' ? siteUrl('agency') : `${siteUrl('agency')}/billing?package=${plan.code}`} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A4F8A] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#083d6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A4F8A]">
                  {plan.code === 'agency_trial' ? (lang === 'en' ? 'Start free trial' : 'निःशुल्क परीक्षण सुरु गर्नुहोस्') : (lang === 'en' ? `Choose ${text(plan.name)}` : `${text(plan.name)} छान्नुहोस्`)}
                </a>
              </Card>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <h3 className="text-xl font-extrabold text-navy">{lang === 'en' ? 'Exam Practice' : 'परीक्षा अभ्यास'}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{lang === 'en' ? 'Each attempt has 50 questions and a 90-minute time limit. Approved payment activates the selected pass.' : 'हरेक प्रयासमा ५० प्रश्न र ९० मिनेटको समय हुन्छ। भुक्तानी स्वीकृत भएपछि छानिएको पास सक्रिय हुन्छ।'}</p>
            </div>
            <LinkBtn href={siteUrl('exam')} variant="cta" className="min-h-11">{lang === 'en' ? 'Open Exam Practice' : 'परीक्षा अभ्यास खोल्नुहोस्'}</LinkBtn>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {EXAM_PACKAGES.map((plan) => (
              <Card key={plan.code} className={`relative flex h-full flex-col border p-6 ${plan.featured ? 'border-[#F15A24] shadow-lg ring-1 ring-[#F15A24]' : 'border-slate-200'}`}>
                {plan.featured && <span className="absolute right-4 top-4 rounded-full bg-[#F15A24] px-3 py-1 text-xs font-bold text-white">{lang === 'en' ? 'Best value' : 'उत्तम मूल्य'}</span>}
                <h4 className="pr-20 text-xl font-extrabold text-[#0A4F8A]">{text(plan.name)}</h4>
                <p className="mt-2 text-3xl font-black text-slate-900">Rs {plan.amount}<span className="ml-2 text-sm font-medium text-slate-500">/ {plan.days} {lang === 'en' ? 'days' : 'दिन'}</span></p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text(plan.summary)}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                  {plan.features.map((feature) => <li key={feature.en} className="flex gap-2"><span className="font-bold text-emerald-700" aria-hidden="true">✓</span><span>{text(feature)}</span></li>)}
                </ul>
                <a href={`${siteUrl('exam')}?package=${plan.code}`} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A4F8A] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#083d6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A4F8A]">
                  {lang === 'en' ? 'Choose this pass' : 'यो पास छान्नुहोस्'}
                </a>
              </Card>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            {lang === 'en'
              ? 'Prices are in Nepalese rupees (NPR, Rs). VAT is not charged because the seller is PAN-registered, not VAT-registered.'
              : 'मूल्य नेपाली रुपैयाँ (NPR, रु) मा हुन्। बिक्रेता PAN दर्ता भएको तर VAT दर्ता नभएकाले VAT लिइँदैन।'}
          </p>
        </div>
      </section>

      {/* 6. Social Proof, Testimonials & Founder Trust Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
              {lang === 'en' ? 'Built on real agent feedback' : 'अभिकर्ता र विद्यार्थीको अनुभव'}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              {lang === 'en' ? 'Trusted across Nepal’s insurance community' : 'नेपालभरका बीमा पेशाकर्मीको विश्वास'}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <Card key={item.author.en} className="flex flex-col justify-between border-slate-200 bg-slate-50/70 p-6">
                <p className="text-sm leading-relaxed text-slate-700">{text(item.quote)}</p>
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <p className="text-sm font-bold text-[#0A4F8A]">{text(item.author)}</p>
                  <p className="text-xs text-slate-500">{text(item.location)}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* Founder Card + Small-Print NIA Disclaimer */}
          <Card className="mt-12 border-slate-200 bg-[#F7FAFC] p-6 sm:p-8">
            <div className="grid items-center gap-6 md:grid-cols-[160px_1fr]">
              <Image
                src="/sulav-sapkota-photo.jpeg"
                alt="Sulav Sapkota"
                width={160}
                height={160}
                className="h-36 w-36 rounded-2xl border-2 border-[#0A4F8A]/20 object-cover object-center shadow-sm"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0A4F8A]">
                  {lang === 'en' ? 'About the founder' : 'संस्थापकको बारेमा'}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-900">Sulav Sapkota</h3>
                <p className="text-sm font-semibold text-[#F15A24]">
                  {lang === 'en'
                    ? 'Financial Advisor, Insurance Mentor & Computer Engineering Graduate'
                    : 'वित्तीय सल्लाहकार, बीमा मेन्टर तथा कम्प्युटर इन्जिनियरिङ स्नातक'}
                </p>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
                  {lang === 'en'
                    ? 'Learn With Sulav brings together practical agency software and licensing exam preparation built specifically for Nepal’s insurance professionals and students.'
                    : 'Learn With Sulav ले नेपालका बीमा अभिकर्ता र विद्यार्थीका लागि व्यावहारिक एजेन्सी सफ्टवेयर र परीक्षा तयारी स्रोतहरू एउटै स्थानमा उपलब्ध गराउँछ।'}
                </p>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  {t('exam_disclaimer')}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="text-3xl font-extrabold">{lang === 'en' ? 'Common questions' : 'सामान्य प्रश्नहरू'}</h2>
        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {faq.map((item) => (
            <details key={item.q.en} className="group py-5">
              <summary className="cursor-pointer list-none pr-8 font-bold text-slate-900 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4">
                <span className="flex items-center justify-between gap-4">
                  {text(item.q)}
                  <span aria-hidden="true" className="text-xl text-[#0A4F8A] group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">{text(item.a)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 8. Contact Section */}
      <section className="bg-navy py-16 text-white" id="contact">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-200">{lang === 'en' ? 'Get in touch' : 'सम्पर्क गर्नुहोस्'}</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{lang === 'en' ? 'Let’s make your next step clearer.' : 'तपाईंको अर्को कदम स्पष्ट बनाऔँ।'}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-blue-100">{lang === 'en' ? 'Have a question about a portal, exam practice, or your account? Send a note and we’ll get back to you.' : 'पोर्टल, परीक्षा अभ्यास वा खाताबारे प्रश्न छ? सन्देश पठाउनुहोस्, हामी जवाफ दिनेछौँ।'}</p>
            <a className="mt-5 inline-block font-semibold text-white underline underline-offset-4" href={`mailto:${BRAND.contact.email}`}>{BRAND.contact.email}</a>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkBtn href={BRAND.links.whatsapp} variant="ghost" target="_blank" rel="noopener noreferrer">{lang === 'en' ? 'WhatsApp Community' : 'WhatsApp समुदाय'}</LinkBtn>
              <LinkBtn href={BRAND.links.facebook} variant="ghost" target="_blank" rel="noopener noreferrer">Facebook</LinkBtn>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </Shell>
  );
}
