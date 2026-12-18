import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const routes = {
  insurance: {
    ne: 'विमा तथा वित्तीय सेवा',
    en: 'Insurance & Financial Services',
    description: { ne: 'विमा, दाबी, वित्तीय सल्लाह तथा कागजातका लागि सेवा अनुरोध गर्नुहोस्।', en: 'Request insurance, claims, financial advisory and document support.' },
  },
  'govt-services': {
    ne: 'सरकारी तथा कानुनी सेवा',
    en: 'Government & Legal Services',
    description: { ne: 'सवारी अनुमति, ब्लुबुक, दर्ता, राहदानी तथा कानुनी कागजातका लागि सहयोग माग्नुहोस्।', en: 'Request assistance for licences, Bluebook, registration, travel documents and legal paperwork.' },
  },
  'real-estate': {
    ne: 'घरजग्गा तथा निर्माण',
    en: 'Real Estate & Construction',
    description: { ne: 'घरजग्गा, भाडा, नक्शा, डिजाइन तथा निर्माण सम्बन्धी सहयोग लिनुहोस्।', en: 'Get help with property, rentals, approvals, design and construction.' },
  },
  'travel-visa': {
    ne: 'यात्रा तथा भिसा',
    en: 'Travel & Visa',
    description: { ne: 'टिकट, होटल, टूर, भिसा तथा दूतावास कागजातका लागि अनुरोध गर्नुहोस्।', en: 'Request flight, hotel, tour, visa and embassy-document support.' },
  },
  'home-care': {
    ne: 'घर मर्मत तथा हेरचाह',
    en: 'Home Care & Maintenance',
    description: { ne: 'विद्युत, प्लम्बिङ, सफाई, मर्मत तथा घर हेरचाहका लागि सहयोग माग्नुहोस्।', en: 'Request electrical, plumbing, cleaning, repair and household-care support.' },
  },
  'nri-services': {
    ne: 'NRN तथा प्रवासी सेवा',
    en: 'NRN & Diaspora Services',
    description: { ne: 'अभिभावक हेरचाह, सम्पत्ति व्यवस्थापन तथा अधिकारपत्रका लागि सहयोग माग्नुहोस्।', en: 'Request parents’ care, property management and power-of-attorney support.' },
  },
  'tech-it': {
    ne: 'प्रविधि तथा IT सेवा',
    en: 'Technology & IT Services',
    description: { ne: 'वेबसाइट, एप, डिजिटल मार्केटिङ, CCTV तथा मर्मतका लागि अनुरोध गर्नुहोस्।', en: 'Request websites, apps, digital marketing, CCTV and repair support.' },
  },
} as const;

type HubSlug = keyof typeof routes;

export function generateStaticParams() {
  return Object.keys(routes).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in routes)) return {};
  const route = routes[slug as HubSlug];
  return {
    title: `${route.en} | SulavS`,
    description: route.description.en,
    alternates: { canonical: `https://www.sulavs.com.np/${slug}` },
  };
}

export default async function HubRoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in routes)) notFound();
  const route = routes[slug as HubSlug];
  return (
    <main className="min-h-screen bg-[#F4F7FA] text-[#113459]">
      <header className="bg-[#113459] text-white"><div className="mx-auto max-w-5xl px-4 py-16"><p className="font-bold text-white/80">SulavS / {route.ne}</p><h1 className="mt-3 text-4xl font-extrabold">{route.ne}</h1><h2 className="mt-2 text-2xl text-white/90">{route.en}</h2><p className="mt-5 max-w-2xl leading-7 text-white/85">{route.description.ne}</p><p className="mt-2 max-w-2xl leading-7 text-white/85">{route.description.en}</p></div></header>
      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl bg-white p-6"><h3 className="font-extrabold">सेवा अनुरोध / Request service</h3><p className="mt-2 text-sm leading-6">कृपया नाम, मोबाइल नम्बर, श्रेणी तथा आवश्यकता विवरणसहित अनुरोध पठाउनुहोस्। Submit a request with your name, mobile number, category and need.</p></article>
          <article className="rounded-2xl bg-white p-6"><h3 className="font-extrabold">फ्लगशिप / Featured</h3><p className="mt-2 text-sm leading-6">Insurance may include the Learn With Sulav platform where relevant.</p></article>
        </div>
        <Link href="/#service-request" className="mt-6 inline-block rounded-xl bg-[#E65124] px-5 py-3 font-bold text-white">सेवा माग्नुहोस् / Request a Service</Link>
      </section>
    </main>
  );
}
