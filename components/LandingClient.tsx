'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { track } from '@vercel/analytics';
import { Shell } from '@/components/Shell';
import { CompanyLogoMarquee } from '@/components/CompanyLogoMarquee';
import { InsuranceUpdatesSection } from '@/components/InsuranceUpdatesSection';
import { DemoExamCard, type DemoQuestion } from '@/components/DemoExamCard';
import { Badge, Btn, Card, LinkBtn, cx } from '@/components/ui';
import { BRAND, EXAM, PAYMENT_APPROVAL_ETA, siteUrl } from '@/lib/brand';
import { AGENCY_PACKAGES, EXAM_PACKAGES } from '@/lib/packages';
import { useI18n } from '@/lib/i18n';

export interface LandingStats {
  activeAgents: number | null;
  examAttempts: number | null;
  questionCount: number;
}

interface LandingClientProps {
  insurerCount: number;
  stats: LandingStats;
  demoQuestions: DemoQuestion[];
}

export function LandingClient({ insurerCount, stats, demoQuestions }: LandingClientProps) {
  const { lang } = useI18n();
  const [pricingTab, setPricingTab] = useState<'agent' | 'exam'>('agent');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactState, setContactState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contactMsg, setContactMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portal = params.get('portal');
    if (portal === 'exam') setPricingTab('exam');
    else if (portal === 'agent') setPricingTab('agent');
  }, []);

  const handleTabChange = (tab: 'agent' | 'exam') => {
    setPricingTab(tab);
    track('pricing_tab_change', { tab });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactState('sending');
    setContactMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      setContactState('sent');
      setContactMsg(
        lang === 'ne'
          ? 'तपाईँको सन्देश प्राप्त भयो। छिट्टै सम्पर्क गर्नेछौँ।'
          : 'Message received. We will get back to you soon.'
      );
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setContactState('error');
      setContactMsg(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  const socialItems = [
    stats.activeAgents !== null && stats.activeAgents > 0
      ? {
          label: lang === 'ne' ? 'सक्रिय अभिकर्ता' : 'Active agents',
          value: stats.activeAgents.toLocaleString('en-US'),
        }
      : null,
    stats.examAttempts !== null && stats.examAttempts > 0
      ? {
          label: lang === 'ne' ? 'परीक्षा अभ्यास' : 'Exam attempts',
          value: stats.examAttempts.toLocaleString('en-US'),
        }
      : null,
    stats.questionCount > 0
      ? {
          label: lang === 'ne' ? 'अभ्यास प्रश्नहरू' : 'Practice questions',
          value: stats.questionCount.toLocaleString('en-US'),
        }
      : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  const agencyBenefits = [
    {
      title: lang === 'ne' ? 'पोलिसी र नवीकरण एउटै ठाउँमा' : 'Keep renewals and client records organized',
      desc:
        lang === 'ne'
          ? 'डायरी र स्प्रेडसिटको झन्झट हटाई हरेक पोलिसी, प्रिमियम मिति र फलो-अप समयमै सम्झिनुहोस्।'
          : 'Track every policyholder, due date, and follow-up in one clean workspace instead of scattered notebooks.',
    },
    {
      title: lang === 'ne' ? 'छिटो प्रिमियम र बोनस गणना' : 'Answer client questions faster with calculators',
      desc:
        lang === 'ne'
          ? 'TDI, BDI र पोलिसी योजनाका हिसाब सेकेन्डमै निकालेर ग्राहकलाई स्पष्ट प्रस्ताव दिनुहोस्।'
          : 'Run TDI, BDI, and illustration estimates on your phone during client meetings.',
    },
    {
      title: lang === 'ne' ? 'अनलाइन अभिकर्ता प्रोफाइल' : 'Shareable public advisor profile',
      desc:
        lang === 'ne'
          ? 'आफ्नो सार्वजनिक अभिकर्ता प्रोफाइलमार्फत इच्छुक ग्राहकले जुनसुकै बेला सम्पर्क गर्न सकून्।'
          : 'Let prospects reach you any time through your public advisor profile.',
    },
  ];

  const examBenefits = [
    {
      title: lang === 'ne' ? 'नेपाली र अङ्ग्रेजीमा ५०-प्रश्ने सेट' : 'Timed 50-question bilingual mock tests',
      desc:
        lang === 'ne'
          ? `${EXAM.minutes} मिनेटको टाइमर र ${EXAM.passPercent}% पास अंक लक्ष्यसहित वास्तविक परीक्षा जस्तै अभ्यास गर्नुहोस्।`
          : `Practise with a ${EXAM.minutes}-minute timer and ${EXAM.passPercent}% pass benchmark in English or Nepali.`,
    },
    {
      title: lang === 'ne' ? 'तुरुन्त स्कोर र गल्ती समीक्षा' : 'Instant score breakdown and answer review',
      desc:
        lang === 'ne'
          ? 'कुन विषयमा कमजोरी छ तुरुन्त पहिचान गर्नुहोस् र सही उत्तर स्पष्टीकरणसहित दोहोर्‍याउनुहोस्।'
          : 'Spot weak topics right after each test and review correct answers with clear explanations.',
    },
    {
      title: lang === 'ne' ? 'आत्मविश्वासका साथ परीक्षा तयारी' : 'Prepare with confidence for your licensing exam',
      desc:
        lang === 'ne'
          ? 'बीमा सिद्धान्त, NIA नियम र जीवन/निर्जीवन अवधारणाहरू मोबाइलबाटै सहजै दोहोर्‍याउनुहोस्।'
          : 'Revise core insurance principles, NIA guidelines, and life/non-life concepts on mobile anywhere.',
    },
  ];

  const useCases = [
    {
      tag: lang === 'ne' ? 'नयाँ अभिकर्ता उम्मेदवार' : 'Aspiring Insurance Agents',
      title: lang === 'ne' ? 'लाइसेन्स परीक्षाको व्यवस्थित तयारी' : 'Structured licensing exam preparation',
      desc:
        lang === 'ne'
          ? 'पहिलो पटक बीमा अभिकर्ता परीक्षा दिन लागेका विद्यार्थीहरूका लागि समयबद्ध ५०-प्रश्ने अभ्यास र गल्ती समीक्षा।'
          : 'Designed for candidates preparing for the Nepal Insurance Authority licensing exam with timed 50-question practice.',
    },
    {
      tag: lang === 'ne' ? 'सक्रिय बीमा अभिकर्ता' : 'Active Field Agents',
      title: lang === 'ne' ? 'दैनिक पोलिसी र नवीकरण व्यवस्थापन' : 'Daily policy & renewal follow-ups',
      desc:
        lang === 'ne'
          ? 'ग्राहकको पोलिसी मिति, नवीकरण रिमाइन्डर र लिडहरू मोबाइलबाटै व्यवस्थित गर्न चाहने अभिकर्ताहरूका लागि।'
          : 'Built for agents who want to stop losing renewal dates across paper diaries and spreadsheets.',
    },
    {
      tag: lang === 'ne' ? 'एजेन्सी टिम र मेन्टर' : 'Agency Mentors & Teams',
      title: lang === 'ne' ? 'एउटै प्लेटफर्ममा सिक्ने र काम गर्ने सुविधा' : 'One hub for training and client service',
      desc:
        lang === 'ne'
          ? 'नयाँ सदस्यलाई परीक्षाको तयारी गराउँदै सक्रिय अभिकर्ताका लागि प्रोफेशनल डिजिटल प्रोफाइल र क्याल्कुलेटर उपलब्ध गराउन।'
          : 'Helps mentors guide new candidates through exam prep while giving active agents calculators and a public profile.',
    },
  ];

  const faqs = [
    {
      q: lang === 'ne' ? 'भुक्तानी गरेपछि सेवा सक्रिय हुन कति समय लाग्छ?' : 'How long does payment activation take?',
      a:
        lang === 'ne'
          ? `तपाईँको भुक्तानी प्रमाणित (approve) भएपछि छनोट गरिएको प्याकेज सक्रिय हुन्छ — ${PAYMENT_APPROVAL_ETA.ne}।`
          : `Your selected pass or plan is activated after payment approval — ${PAYMENT_APPROVAL_ETA.en}.`,
    },
    {
      q: lang === 'ne' ? 'कुन-कुन भुक्तानी माध्यमहरू उपलब्ध छन्?' : 'What payment methods are supported?',
      a:
        lang === 'ne'
          ? 'नेपालमा प्रचलित eSewa र Khalti वालेट वा डिजिटल QR भुक्तानीमार्फत सहजै भुक्तानी गर्न सकिन्छ।'
          : 'You can pay easily using eSewa, Khalti, or verified digital QR transfer inside the portal checkout.',
    },
    {
      q: lang === 'ne' ? 'के रकम फिर्ता (Refund) नीति छ?' : 'Is there a refund policy?',
      a:
        lang === 'ne'
          ? 'भुक्तानी भइसकेको प्याकेजको रिफन्ड नीतिबारे स्पष्ट विवरणका लागि कृपया support@sulavs.com.np वा WhatsApp मार्फत सम्पर्क गर्नुहोस् (रिफन्ड सर्तहरू: मालिकद्वारा पुष्टि हुन बाँकी)।'
          : 'Please contact support@sulavs.com.np or WhatsApp for billing assistance; full refund terms are subject to confirmation by Learn With Sulav.',
    },
    {
      q: lang === 'ne' ? 'मेरो पास वा सदस्यता म्याद सकिएपछि के हुन्छ?' : 'What happens when my pass or subscription expires?',
      a:
        lang === 'ne'
          ? 'म्याद सकिएपछि तपाईँको खाता र पुराना रेकर्डहरू सुरक्षित रहन्छन्। प्रिमियम सुविधा वा पूर्ण अभ्यास परीक्षा निरन्तर राख्न कुनै पनि बेला नवीकरण गर्न सक्नुहुन्छ।'
          : 'Your account and saved records stay safe. You can renew any plan or exam pass whenever you want to resume full access.',
    },
    {
      q: lang === 'ne' ? 'के ७-दिने निःशुल्क परीक्षणका लागि कार्ड चाहिन्छ?' : 'Does the free trial need a card?',
      a:
        lang === 'ne'
          ? 'चाहिँदैन। ७-दिने निःशुल्क एजेन्सी परीक्षण सुरु गर्न कुनै क्रेडिट वा डेबिट कार्ड आवश्यक पर्दैन।'
          : 'No. No credit or debit card is required to start your 7-day free Agency Portal trial.',
    },
    {
      q:
        lang === 'ne'
          ? 'के Learn With Sulav नेपाल बीमा प्राधिकरण (NIA) सँग आबद्ध छ?'
          : 'Is Learn With Sulav affiliated with the Nepal Insurance Authority (NIA)?',
      a:
        lang === 'ne'
          ? 'होइन। Learn With Sulav एक स्वतन्त्र शैक्षिक तथा सफ्टवेयर प्लेटफर्म हो र नेपाल बीमा प्राधिकरण (NIA) वा कुनै बीमा कम्पनीसँग प्रत्यक्ष आबद्ध छैन।'
          : 'No. Learn With Sulav is an independent educational and software platform and is not affiliated with or endorsed by the Nepal Insurance Authority (NIA) or any insurer.',
    },
  ];

  type LandingPkg = (typeof AGENCY_PACKAGES)[number] | (typeof EXAM_PACKAGES)[number];
  const activePackages: readonly LandingPkg[] = pricingTab === 'agent' ? AGENCY_PACKAGES : EXAM_PACKAGES;

  const formatRateHint = (pkg: LandingPkg) => {
    if (pkg.amount <= 0) {
      return lang === 'ne' ? 'कुनै कार्ड नचाहिने ७-दिने परीक्षण' : '7-day trial · No card needed';
    }
    if (pricingTab === 'exam') {
      const perDay = Math.round(pkg.amount / pkg.days);
      return lang === 'ne' ? `~रु. ${perDay}/दिन` : `~Rs ${perDay}/day`;
    }
    const perMonth = Math.round(pkg.amount / (pkg.days / 30));
    return lang === 'ne' ? `~रु. ${perMonth}/महिना` : `~Rs ${perMonth}/month`;
  };

  return (
    <Shell site="root">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#073B68] via-[#0B4F8A] to-[#0E63AD] text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:py-20">
          <Badge tone="orange" className="bg-[#E8590C]/20 text-orange-100 ring-1 ring-orange-300/40">
            {lang === 'ne'
              ? 'नेपालका बीमा अभिकर्ता र लाइसेन्स परीक्षार्थीका लागि'
              : 'BUILT FOR NEPAL INSURANCE AGENTS & EXAM CANDIDATES'}
          </Badge>

          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {lang === 'ne'
              ? 'नेपालको बीमा करियर: सजिलो व्यवस्थापन, पक्का परीक्षा तयारी।'
              : "Nepal's insurance career: easier management, solid exam prep."}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-sky-100 sm:text-lg">
            {lang === 'ne'
              ? 'अभिकर्ता हुनुहुन्छ? पोलिसी, नवीकरण र लिडहरू एउटै ठाउँमा व्यवस्थापन गर्नुहोस्। परीक्षार्थी हुनुहुन्छ? नेपाली र अङ्ग्रेजीमा ५०-प्रश्ने समयबद्ध नमुना परीक्षा अभ्यास गर्नुहोस्।'
              : 'Agent? Manage policies, renewals and leads in one place. Candidate? Practise 50-question timed mock tests in Nepali and English.'}
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <LinkBtn
              href={siteUrl('agency')}
              variant="accent"
              className="min-h-[48px] px-6 py-3 text-base shadow-md"
              onClick={() => track('hero_agent_cta_click', { lang })}
            >
              {lang === 'ne' ? 'अभिकर्ता? ७ दिन निःशुल्क चलाउनुहोस् →' : 'Agent? Try free for 7 days →'}
            </LinkBtn>

            <a
              href={siteUrl('exam')}
              onClick={() => track('hero_exam_cta_click', { lang })}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-md transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {lang === 'ne' ? 'परीक्षा अभ्यास गर्नुहोस्, रु. २०१ बाट →' : 'Practise for the exam, from Rs 201 →'}
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-sky-100">
            <span>✓ {lang === 'ne' ? 'क्रेडिट कार्ड नचाहिने' : 'No credit card needed'}</span>
            <span>✓ {lang === 'ne' ? 'eSewa / Khalti उपलब्ध' : 'eSewa / Khalti supported'}</span>
            <span>
              ✓{' '}
              {lang === 'ne'
                ? `${insurerCount} बीमा कम्पनी सूचीबद्ध`
                : `${insurerCount} insurers listed`}
            </span>
          </div>

          <p className="mx-auto mt-6 max-w-2xl text-xs leading-relaxed text-sky-100/90 sm:text-sm">
            {lang === 'ne'
              ? 'सूचना: Learn With Sulav एक स्वतन्त्र शैक्षिक तथा सफ्टवेयर प्लेटफर्म हो र नेपाल बीमा प्राधिकरण (NIA) सँग आबद्ध छैन।'
              : 'Disclaimer: Learn With Sulav is an independent educational and software platform and is not affiliated with the Nepal Insurance Authority (NIA).'}
          </p>
        </div>
      </section>

      {/* 2. INSURER LOGOS (Compact single row + reference disclaimer) */}
      <CompanyLogoMarquee />

      {/* 3. SOCIAL PROOF STRIP (Real data only) */}
      {socialItems.length > 0 && (
        <section className="border-b border-slate-200 bg-white py-5">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-6 px-4 sm:gap-12 sm:px-6">
            {socialItems.map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-xl font-extrabold text-[#0B4F8A] sm:text-2xl">{item.value}</div>
                <div className="text-sm font-medium text-slate-600">{item.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. AGENCY BENEFITS & EXAM BENEFITS */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="p-6 sm:p-8">
            <Badge tone="orange">
              {lang === 'ne' ? 'एजेन्सी पोर्टलका फाइदा' : 'FOR INSURANCE AGENTS'}
            </Badge>
            <h2 className="mt-3 text-2xl font-bold text-[#0B4F8A]">
              {lang === 'ne' ? 'अभिकर्ताको समय बचाउने सरल प्रणाली' : 'Manage your agency without scattered files'}
            </h2>
            <ul className="mt-5 space-y-4">
              {agencyBenefits.map((b) => (
                <li key={b.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8590C]/15 text-sm font-bold text-[#E8590C]">
                    ✓
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{b.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 sm:p-8">
            <Badge tone="green">
              {lang === 'ne' ? 'परीक्षा अभ्यास हबका फाइदा' : 'FOR EXAM CANDIDATES'}
            </Badge>
            <h2 className="mt-3 text-2xl font-bold text-[#0B4F8A]">
              {lang === 'ne' ? 'आत्मविश्वासका साथ लाइसेन्स परीक्षाको तयारी' : 'Practise smart for your licensing exam'}
            </h2>
            <ul className="mt-5 space-y-4">
              {examBenefits.map((b) => (
                <li key={b.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                    ✓
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{b.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* 5. TABBED PRICING + FREE 5-QUESTION DEMO EXAM */}
      <section id="pricing" className="border-y border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-[#0B4F8A] sm:text-3xl">
              {lang === 'ne' ? 'सरल र पारदर्शी शुल्क प्याकेजहरू' : 'Simple, transparent plans'}
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              {lang === 'ne'
                ? `भुक्तानी स्वीकृत भएपछि प्याकेज सक्रिय हुन्छ (${PAYMENT_APPROVAL_ETA.ne})।`
                : `Activated after payment approval (${PAYMENT_APPROVAL_ETA.en}).`}
            </p>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label={lang === 'ne' ? 'पोर्टल छनोट' : 'Choose plan category'}
              className="mt-6 inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={pricingTab === 'agent'}
                onClick={() => handleTabChange('agent')}
                className={cx(
                  'min-h-[44px] rounded-lg px-5 py-2 text-sm font-bold transition',
                  pricingTab === 'agent'
                    ? 'bg-[#0B4F8A] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0B4F8A]'
                )}
              >
                {lang === 'ne' ? 'अभिकर्ताका लागि' : 'For Agents'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pricingTab === 'exam'}
                onClick={() => handleTabChange('exam')}
                className={cx(
                  'min-h-[44px] rounded-lg px-5 py-2 text-sm font-bold transition',
                  pricingTab === 'exam'
                    ? 'bg-[#0B4F8A] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0B4F8A]'
                )}
              >
                {lang === 'ne' ? 'परीक्षार्थीका लागि' : 'For Exam Candidates'}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {activePackages.map((pkg) => {
              const isBestValue = 'featured' in pkg && Boolean(pkg.featured);
              const portalTarget = pricingTab === 'agent' ? 'agency' : 'exam';
              return (
                <Card
                  key={pkg.code}
                  className={cx(
                    'flex flex-col justify-between p-6',
                    isBestValue ? 'border-[#E8590C] ring-2 ring-[#E8590C]/25' : 'border-slate-200'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#0B4F8A]">
                        {pkg.name[lang]}
                      </h3>
                      {isBestValue && (
                        <Badge tone="orange">{lang === 'ne' ? 'उत्कृष्ट छनोट' : 'Best value'}</Badge>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {pkg.amount === 0
                          ? lang === 'ne'
                            ? 'निःशुल्क'
                            : 'Free'
                          : `Rs ${pkg.amount.toLocaleString('en-US')}`}
                      </span>
                      <span className="text-sm font-medium text-slate-600">
                        / {pkg.days} {lang === 'ne' ? 'दिन' : 'days'}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-semibold text-emerald-700">{formatRateHint(pkg)}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {pkg.summary[lang]}
                    </p>

                    <ul className="mt-4 space-y-2 text-sm text-slate-700">
                      {pkg.features.map((f) => (
                        <li key={f.en} className="flex items-start gap-2">
                          <span className="font-bold text-emerald-600">✓</span>
                          <span>{f[lang]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <LinkBtn
                      href={`${siteUrl(portalTarget)}?plan=${pkg.code}`}
                      variant={isBestValue ? 'accent' : 'primary'}
                      className="min-h-[44px] w-full"
                      onClick={() =>
                        track('plan_cta_click', {
                          planId: pkg.code,
                          portal: pricingTab,
                          priceNpr: pkg.amount,
                        })
                      }
                    >
                      {pkg.amount === 0
                        ? lang === 'ne'
                          ? '७ दिन निःशुल्क सुरु गर्नुहोस् →'
                          : 'Start 7-Day Free Trial →'
                        : lang === 'ne'
                          ? 'प्याकेज छनोट गर्नुहोस् →'
                          : 'Select Plan →'}
                    </LinkBtn>
                  </div>
                </Card>
              );
            })}
          </div>

          <p className="mt-6 text-center text-sm font-medium text-slate-600">
            {lang === 'ne'
              ? 'eSewa / Khalti बाट सहज भुक्तानी · प्रचलित नेपाल कर/PAN नियम अनुसार।'
              : 'Pay via eSewa / Khalti · Prices shown in NPR (applicable PAN/VAT rules apply).'}
          </p>

          <div className="mt-10">
            <DemoExamCard questions={demoQuestions} />
          </div>
        </div>
      </section>

      {/* 6. WHAT WE'RE BUILDING FOR (Honest use-cases instead of unverified quotes) */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <Badge tone="blue">{lang === 'ne' ? 'प्रयोगका क्षेत्रहरू' : 'USE CASES'}</Badge>
          <h2 className="mt-2 text-2xl font-extrabold text-[#0B4F8A] sm:text-3xl">
            {lang === 'ne' ? 'हामी कसका लागि बनाउँदैछौँ' : "What we're building for"}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            {lang === 'ne'
              ? 'नेपालको बीमा क्षेत्रका अभिकर्ता, परीक्षार्थी र मेन्टरहरूको वास्तविक दैनिक आवश्यकतालाई ध्यानमा राखेर तयार गरिएको।'
              : 'Built around the everyday workflows of Nepali insurance candidates, active agents, and agency mentors.'}
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {useCases.map((u) => (
            <Card key={u.title} className="p-6">
              <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0B4F8A]">
                {u.tag}
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{u.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{u.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. FAQ */}
      <section id="faq" className="border-y border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-[#0B4F8A] sm:text-3xl">
            {lang === 'ne' ? 'बारम्बार सोधिने प्रश्नहरू' : 'Frequently Asked Questions'}
          </h2>
          <div className="mt-8 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-base font-bold text-slate-900 hover:bg-slate-100/70"
                  >
                    <span>{item.q}</span>
                    <span className="shrink-0 text-lg text-[#0B4F8A]">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200 bg-white px-5 py-4 text-sm leading-relaxed text-slate-700">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. DAILY BRIEF AND NEWS */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <InsuranceUpdatesSection />
        <div className="mt-4 text-right">
          <Link
            href="/blog"
            className="inline-flex min-h-[44px] items-center text-sm font-bold text-[#0B4F8A] hover:underline"
          >
            {lang === 'ne' ? 'सबै दैनिक बीमा ब्लगहरू पढ्नुहोस् →' : 'Read all daily insurance briefs →'}
          </Link>
        </div>
      </section>

      {/* 9. CONTACT & FOUNDER TRUST */}
      <section id="contact" className="border-t border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <Badge tone="blue">{lang === 'ne' ? 'सम्पर्क र सहयोग' : 'CONTACT & SUPPORT'}</Badge>
            <h2 className="mt-3 text-2xl font-extrabold text-[#0B4F8A] sm:text-3xl">
              {lang === 'ne' ? 'कुनै प्रश्न वा सहयोग चाहिन्छ?' : 'Have questions before starting?'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {lang === 'ne'
                ? 'सुलभ सापकोटा (Founder/CEO/Mentor — Learn With Sulav) र टिमसँग सिधै सन्देश पठाउनुहोस् वा WhatsApp समुदायमा जोडिनुहोस्।'
                : 'Reach out directly to Sulav Sapkota (Founder/CEO/Mentor — Learn With Sulav) or join our WhatsApp community.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <LinkBtn href={BRAND.links.whatsapp} variant="accent" className="min-h-[44px]">
                {lang === 'ne' ? 'WhatsApp समुदाय' : 'WhatsApp Community'}
              </LinkBtn>
              <LinkBtn href={`mailto:${BRAND.contact.emails.support}`} variant="outline" className="min-h-[44px]">
                {BRAND.contact.emails.support}
              </LinkBtn>
            </div>
          </div>

          <Card className="p-6">
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label htmlFor="c-name" className="block text-sm font-semibold text-slate-700">
                  {lang === 'ne' ? 'पूरा नाम' : 'Full Name'}
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B4F8A] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-email" className="block text-sm font-semibold text-slate-700">
                    {lang === 'ne' ? 'इमेल' : 'Email'}
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B4F8A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-sm font-semibold text-slate-700">
                    {lang === 'ne' ? 'फोन नम्बर' : 'Phone (Optional)'}
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B4F8A] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-sm font-semibold text-slate-700">
                  {lang === 'ne' ? 'सन्देश' : 'Message'}
                </label>
                <textarea
                  id="c-msg"
                  rows={3}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B4F8A] focus:outline-none"
                />
              </div>
              {contactMsg && (
                <p
                  className={cx(
                    'text-sm font-semibold',
                    contactState === 'error' ? 'text-rose-600' : 'text-emerald-700'
                  )}
                >
                  {contactMsg}
                </p>
              )}
              <Btn
                type="submit"
                variant="primary"
                disabled={contactState === 'sending'}
                className="min-h-[44px] w-full"
              >
                {contactState === 'sending'
                  ? lang === 'ne'
                    ? 'पठाइँदैछ...'
                    : 'Sending...'
                  : lang === 'ne'
                    ? 'सन्देश पठाउनुहोस् →'
                    : 'Send Message →'}
              </Btn>
            </form>
          </Card>
        </div>
      </section>
    </Shell>
  );
}
