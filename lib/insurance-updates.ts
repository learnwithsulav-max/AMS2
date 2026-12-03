import { adToBs } from './nepali-date';

export interface BilingualText {
  en: string;
  ne: string;
}

export interface DailyInsurancePost {
  id: string;
  dateAd: string;
  dateBsNe: string;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  actionTip: BilingualText;
  autoPosted: boolean;
}

export interface InsuranceNewsItem {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  isFallback?: boolean;
}

const DAILY_TOPICS: Omit<DailyInsurancePost, 'id' | 'dateAd' | 'dateBsNe' | 'autoPosted'>[] = [
  {
    category: { en: 'Policy Renewal & Persistency', ne: 'पोलिसी नवीकरण र निरन्तरता' },
    title: {
      en: 'Follow Up 15 Days Before Grace Period Ends to Protect Client Coverage',
      ne: 'ग्रेस पिरियड सकिनु १५ दिनअघि नै फलोअप गरी ग्राहकको बीमा सुरक्षा जोगाउनुहोस्',
    },
    summary: {
      en: 'Timely renewal reminders prevent policy lapse, preserve accrued bonuses, and keep your agency persistency ratio strong under Nepal Insurance Authority standards.',
      ne: 'समयमै नवीकरण सम्झाउँदा पोलिसी ल्याप्स हुनबाट जोगिन्छ, संचित बोनस सुरक्षित रहन्छ र तपाईंको एजेन्सी पर्सिस्टेन्सी अनुपात बलियो हुन्छ।',
    },
    actionTip: {
      en: 'Review your due policies list today and send a polite WhatsApp reminder with payment options.',
      ne: 'आजै आफ्नो ड्यु पोलिसी सूची हेर्नुहोस् र भुक्तानी विकल्पसहित ग्राहकलाई विनम्र सन्देश पठाउनुहोस्।',
    },
  },
  {
    category: { en: 'Needs-Based Advisory (TDI & BDI)', ne: 'आवश्यकता-आधारित परामर्श (TDI & BDI)' },
    title: {
      en: 'Calculate Human Life Value Before Recommending Sum Assured',
      ne: 'बीमाङ्क (Sum Assured) सिफारिस गर्नुअघि ग्राहकको आर्थिक मूल्य गणना गर्नुहोस्',
    },
    summary: {
      en: 'Under-insuring leaves families vulnerable, while over-insuring causes early surrender. Use income replacement (10–15x annual income) plus liabilities as your baseline.',
      ne: 'कम बीमाङ्कले परिवारलाई जोखिममा पार्छ भने अत्यधिक बीमाङ्कले पोलिसी बीचमै टुट्न सक्छ। वार्षिक आम्दानीको १०–१५ गुणा र ऋण दायित्व जोडेर सल्लाह दिनुहोस्।',
    },
    actionTip: {
      en: 'Use the TDI & BDI Calculator in the Agency Portal during your next client meeting.',
      ne: 'अर्को ग्राहक भेटमा Agency Portal को TDI & BDI Calculator प्रयोग गरेर स्पष्ट योजना देखाउनुहोस्।',
    },
  },
  {
    category: { en: 'Regulatory & Licensing (NIA)', ne: 'नियामक र इजाजतपत्र (NIA)' },
    title: {
      en: 'Accurate KYC & Proposal Disclosure Prevents Future Claim Delays',
      ne: 'सही KYC र प्रस्ताव फारममा पूर्ण विवरणले भविष्यको दाबी भुक्तानी छिटो बनाउँछ',
    },
    summary: {
      en: 'Material non-disclosure of health history, occupation, or income is the #1 reason for claim investigation. Always verify citizenship, nominee details, and medical declarations.',
      ne: 'स्वास्थ्य अवस्था, पेशा वा आम्दानी लुकाउँदा दाबी भुक्तानीमा ढिलाइ वा अस्वीकृत हुन सक्छ। सधैँ नागरिकता, इच्छाइएको व्यक्ति र स्वास्थ्य विवरण यकिन गर्नुहोस्।',
    },
    actionTip: {
      en: 'Double-check nominee relationship and contact numbers on every new proposal submitted this week.',
      ne: 'यस हप्ता पेश हुने हरेक नयाँ प्रस्तावमा इच्छाइएको व्यक्तिको नाता र फोन नम्बर दोहोर्‍याएर जाँच गर्नुहोस्।',
    },
  },
  {
    category: { en: 'Tax & Financial Planning', ne: 'कर र वित्तीय योजना' },
    title: {
      en: 'Highlight Life Insurance Income Tax Deduction Benefits for Salaried Clients',
      ne: 'तलबभोगी ग्राहकलाई जीवन बीमा प्रिमियममा पाइने आयकर छुटको फाइदा बुझाउनुहोस्',
    },
    summary: {
      en: 'Under Nepal tax rules, annual life insurance premium payments qualify for taxable income deduction up to the statutory limit, lowering effective insurance cost.',
      ne: 'नेपालको आयकर नियमअनुसार जीवन बीमामा तिरेको वार्षिक प्रिमियममा तोकिएको सीमासम्म कर योग्य आयबाट कट्टी सुविधा पाइन्छ, जसले बीमाको वास्तविक खर्च घटाउँछ।',
    },
    actionTip: {
      en: 'Prepare a quick tax-saving illustration for corporate and salaried prospects.',
      ne: 'जागिरदार तथा व्यावसायिक ग्राहकका लागि कर बचतसहितको बीमा फाइदा उदाहरण तयार पार्नुहोस्।',
    },
  },
  {
    category: { en: 'Claim Readiness', ne: 'दाबी भुक्तानी तयारी' },
    title: {
      en: 'Educate Policyholders on Keeping Digital Copies of Policy Bond & Receipts',
      ne: 'पोलिसी बन्ड र प्रिमियम रसिदको डिजिटल प्रति सुरक्षित राख्न ग्राहकलाई सिकाउनुहोस्',
    },
    summary: {
      en: 'When families know where the policy bond, nominee ID, and payment receipts are stored, maturity and death claims move smoothly without unnecessary stress.',
      ne: 'पोलिसी बन्ड, रसिद र इच्छाइएको व्यक्तिको कागजात कहाँ छ भन्ने परिवारलाई थाहा हुँदा परिपक्वता वा मृत्यु दाबी प्रक्रिया सहज हुन्छ।',
    },
    actionTip: {
      en: 'Remind clients you delivered policies to this month to inform their nominee about policy details.',
      ne: 'यस महिना पोलिसी दिनुभएका ग्राहकलाई आफ्नो परिवार/इच्छाइएको व्यक्तिलाई पोलिसीबारे जानकारी दिन अनुरोध गर्नुहोस्।',
    },
  },
  {
    category: { en: 'Rider & Protection Coverage', ne: 'राइडर र अतिरिक्त सुरक्षा' },
    title: {
      en: 'Pair Endowment Plans with ADB, PTD & Critical Illness Riders',
      ne: 'सावधिक बीमासँगै दुर्घटना मृत्यु (ADB), असक्तता (PTD) र घातक रोग राइडर जोड्नुहोस्',
    },
    summary: {
      en: 'A small additional rider premium provides critical protection against accidental disability or major illnesses while keeping the core savings goal intact.',
      ne: 'थोरै अतिरिक्त शुल्कमा जोडिने राइडरले दुर्घटना, अपाङ्गता वा घातक रोगको समयमा ठूलो आर्थिक सुरक्षा दिन्छ र मूल बचत लक्ष्य सुरक्षित राख्छ।',
    },
    actionTip: {
      en: 'Explain at least two relevant riders whenever presenting a standard life insurance quote.',
      ne: 'सामान्य जीवन बीमा प्रस्ताव राख्दा कम्तीमा दुई उपयुक्त राइडरको महत्व स्पष्ट पार्नुहोस्।',
    },
  },
  {
    category: { en: 'Exam & Knowledge Edge', ne: 'परीक्षा र ज्ञान अभिवृद्धि' },
    title: {
      en: 'Master Insurance Principles: Utmost Good Faith, Insurable Interest & Indemnity',
      ne: 'बीमाका मूल सिद्धान्त: परम सद्भाव, बीमायोग्य हित र क्षतिपूर्ति राम्रोसँग बुझ्नुहोस्',
    },
    summary: {
      en: 'Strong command of foundational principles helps candidates score higher in the NIA licensing exam and builds lasting trust during client conversations.',
      ne: 'बीमाका आधारभूत सिद्धान्तमा स्पष्ट पकड हुँदा NIA इजाजतपत्र परीक्षामा उच्च अङ्क ल्याउन र ग्राहकको विश्वास जित्न मद्दत पुग्छ।',
    },
    actionTip: {
      en: 'Take one 50-question mock test in the Exam Portal or review 10 key terms today.',
      ne: 'आज Exam Portal मा ५० प्रश्नको अभ्यास परीक्षा दिनुहोस् वा १० मुख्य बीमा शब्द दोहोर्‍याउनुहोस्।',
    },
  },
];

export function getNepalDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

export function generateDailyPostForDate(date: Date): DailyInsurancePost {
  const dateAd = getNepalDateKey(date);
  const bs = adToBs(date);
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const topic = DAILY_TOPICS[Math.abs(dayNumber) % DAILY_TOPICS.length];

  return {
    id: `auto-${dateAd}`,
    dateAd,
    dateBsNe: bs.formattedBsNe,
    category: topic.category,
    title: topic.title,
    summary: topic.summary,
    actionTip: topic.actionTip,
    autoPosted: true,
  };
}

export function getRecentDailyPosts(days = 5): DailyInsurancePost[] {
  const now = new Date();
  const posts: DailyInsurancePost[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getTime() - i * 86400000);
    posts.push(generateDailyPostForDate(d));
  }
  return posts;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseRssItems(xml: string, defaultSource: string): InsuranceNewsItem[] {
  const items: InsuranceNewsItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(xml)) !== null && items.length < 8) {
    const block = match[1];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const pubMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

    const rawTitle = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    if (!rawTitle || !link) continue;

    // Google News titles often end with " - Source Name"
    let title = rawTitle;
    let source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : defaultSource;
    const dashIdx = rawTitle.lastIndexOf(' - ');
    if (dashIdx > 15) {
      title = rawTitle.slice(0, dashIdx).trim();
      if (!sourceMatch) source = rawTitle.slice(dashIdx + 3).trim();
    }

    const publishedAt = pubMatch ? decodeXmlEntities(pubMatch[1]) : new Date().toUTCString();
    items.push({
      id: `${source}-${items.length}-${link.slice(-16)}`,
      title,
      link,
      source,
      publishedAt,
    });
  }
  return items;
}

const FALLBACK_NEPAL_INSURANCE_RESOURCES: InsuranceNewsItem[] = [
  {
    id: 'fallback-nia',
    title: 'Nepal Insurance Authority (नेपाल बीमा प्राधिकरण) — Official Notices & Circulars',
    link: 'https://nia.gov.np',
    source: 'NIA Nepal',
    publishedAt: new Date().toUTCString(),
    isFallback: true,
  },
  {
    id: 'fallback-insurancekhabar',
    title: 'Insurance Khabar — नेपालको बीमा क्षेत्रका ताजा समाचार तथा विश्लेषण',
    link: 'https://insurancekhabar.com',
    source: 'Insurance Khabar',
    publishedAt: new Date().toUTCString(),
    isFallback: true,
  },
  {
    id: 'fallback-sharesansar',
    title: 'ShareSansar Insurance Sector — Life & Non-Life Company Updates',
    link: 'https://www.sharesansar.com/category/insurance',
    source: 'ShareSansar',
    publishedAt: new Date().toUTCString(),
    isFallback: true,
  },
  {
    id: 'fallback-merolagani',
    title: 'MeroLagani Insurance News — Market, Dividend & Bonus Updates',
    link: 'https://merolagani.com/NewsList.aspx',
    source: 'MeroLagani',
    publishedAt: new Date().toUTCString(),
    isFallback: true,
  },
];

export async function fetchLiveInsuranceNews(): Promise<InsuranceNewsItem[]> {
  const feeds = [
    {
      url: 'https://news.google.com/rss/search?q=Nepal+insurance+OR+%22Nepal+Insurance+Authority%22&hl=en-NP&gl=NP&ceid=NP:en',
      source: 'Nepal Insurance News',
    },
    {
      url: 'https://news.google.com/rss/search?q=%E0%A4%AC%E0%A5%80%E0%A4%AE%E0%A4%BE+%E0%A4%A8%E0%A5%87%E0%A4%AA%E0%A4%BE%E0%A4%B2&hl=ne&gl=NP&ceid=NP:ne',
      source: 'नेपाली बीमा समाचार',
    },
  ];

  const results: InsuranceNewsItem[] = [];
  await Promise.all(
    feeds.map(async (feed) => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4500);
        const res = await fetch(feed.url, {
          signal: controller.signal,
          next: { revalidate: 1800 },
          headers: { 'User-Agent': 'LearnWithSulav/1.0 (+https://www.sulavs.com.np)' },
        });
        clearTimeout(timeout);
        if (!res.ok) return;
        const xml = await res.text();
        results.push(...parseRssItems(xml, feed.source));
      } catch {
        // Ignore individual feed timeouts/network errors
      }
    })
  );

  // Deduplicate by title and sort newest first
  const seen = new Set<string>();
  const unique = results.filter((item) => {
    const key = item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  if (unique.length === 0) {
    return FALLBACK_NEPAL_INSURANCE_RESOURCES;
  }

  return unique.slice(0, 8);
}

