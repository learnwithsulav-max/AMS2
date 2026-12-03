import { getNepalDateKey } from './insurance-updates';

export interface ThoughtQuote {
  id: number;
  en: string;
  enAuthor: string;
  ne: string;
  neAuthor: string;
}

export const THOUGHT_QUOTES: ThoughtQuote[] = [
  {
    id: 1,
    en: 'SUCCESS IS NOT FINAL, FAILURE IS NOT FATAL: IT IS THE COURAGE TO CONTINUE THAT COUNTS.',
    enAuthor: 'Winston Churchill',
    ne: 'सफलता अन्तिम होइन, असफलता घातक होइन: यो निरन्तरता दिने साहस हो जुन मायने राख्छ।',
    neAuthor: 'विन्स्टन चर्चिल',
  },
  {
    id: 2,
    en: 'SMALL STEPS EVERY DAY BUILD THE FUTURE YOU DREAM OF.',
    enAuthor: 'Learn With Sulav',
    ne: 'हरेक दिनका साना कदमहरूले नै तपाईंले सपना देखेको भविष्य निर्माण गर्छ।',
    neAuthor: 'लर्न विथ सुलभ',
  },
  {
    id: 3,
    en: 'CONSISTENCY BEATS TALENT WHEN TALENT DOES NOT WORK HARD.',
    enAuthor: 'Tim Notke',
    ne: 'प्रतिभाले मेहनत गर्दैन भने निरन्तरताले प्रतिभालाई पनि जित्छ।',
    neAuthor: 'टिम नोट्के',
  },
  {
    id: 4,
    en: 'DREAM IS NOT THAT WHICH YOU SEE WHILE SLEEPING, IT IS SOMETHING THAT DOES NOT LET YOU SLEEP.',
    enAuthor: 'A. P. J. Abdul Kalam',
    ne: 'सपना त्यो होइन जुन तपाईं सुतेको बेला देख्नुहुन्छ, सपना त त्यो हो जसले तपाईंलाई सुत्न दिँदैन।',
    neAuthor: 'ए.पी.जे. अब्दुल कलाम',
  },
  {
    id: 5,
    en: 'THE BEST WAY TO PREDICT THE FUTURE IS TO CREATE IT.',
    enAuthor: 'Peter Drucker',
    ne: 'भविष्यको भविष्यवाणी गर्ने सबैभन्दा राम्रो तरिका भनेको यसलाई आफैँ निर्माण गर्नु हो।',
    neAuthor: 'पिटर ड्रकर',
  },
  {
    id: 6,
    en: 'IT ALWAYS SEEMS IMPOSSIBLE UNTIL IT IS DONE.',
    enAuthor: 'Nelson Mandela',
    ne: 'कुनै पनि काम पूरा नहुञ्जेलसम्म त्यो सधैँ असम्भव नै लाग्छ।',
    neAuthor: 'नेल्सन मण्डेला',
  },
  {
    id: 7,
    en: 'KNOWLEDGE SHARED IS KNOWLEDGE MULTIPLIED.',
    enAuthor: 'Robert Boyce',
    ne: 'बाँडिएको ज्ञान नै अझै बढ्दै र फैलिँदै जाने ज्ञान हो।',
    neAuthor: 'रोबर्ट बोइस',
  },
  {
    id: 8,
    en: 'DO NOT WAIT FOR THE PERFECT TIME. START, AND MAKE THE TIME PERFECT.',
    enAuthor: 'Sulav Sapkota',
    ne: 'सही समयको पर्खाइ नगर्नुहोस्। सुरु गर्नुहोस्, अनि समयलाई नै सही बनाउनुहोस्।',
    neAuthor: 'सुलभ सापकोटा',
  },
  {
    id: 9,
    en: 'PRICE IS WHAT YOU PAY. VALUE IS WHAT YOU GET.',
    enAuthor: 'Warren Buffett',
    ne: 'मूल्य त्यो हो जुन तपाईं तिर्नुहुन्छ; वास्तविक महत्व त्यो हो जुन तपाईंले प्राप्त गर्नुहुन्छ।',
    neAuthor: 'वारेन बफेट',
  },
  {
    id: 10,
    en: 'EVERY EXPERT WAS ONCE A BEGINNER WHO REFUSED TO QUIT.',
    enAuthor: 'Helen Hayes',
    ne: 'हरेक विज्ञ कुनै समय हार नमान्ने एक सुरुवातकर्ता नै थिए।',
    neAuthor: 'हेलेन हेज',
  },
];

export function getTodayThought(date: Date = new Date()): { quote: ThoughtQuote; dateKey: string } {
  const dateKey = getNepalDateKey(date);
  const [y, m, d] = dateKey.split('-').map(Number);
  const dayIndex = Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86400000);
  const quote = THOUGHT_QUOTES[Math.abs(dayIndex) % THOUGHT_QUOTES.length];
  return { quote, dateKey };
}
