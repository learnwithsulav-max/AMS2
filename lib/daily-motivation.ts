import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { BRAND } from '@/lib/brand';
import { adToBs } from '@/lib/nepali-date';
import { getTodayThought } from '@/lib/thought-of-the-day';

const TOPICS = ['Resilience', 'Small steps', 'Consistency', 'Purpose', 'Taking action', 'Persistence', 'Sharing knowledge', 'Getting started', 'Client value', 'Continuous learning'];

const SPEECHES = [
  {
    en: 'A difficult conversation or a missed opportunity does not define your ability. Learn from it, make one thoughtful follow-up today, and keep serving people with patience. Consistent courage builds lasting trust.',
    ne: 'एउटा कठिन कुराकानी वा छुटेको अवसरले तपाईंको क्षमता निर्धारण गर्दैन। त्यसबाट सिक्नुहोस्, आज एउटा राम्रो follow-up गर्नुहोस् र धैर्यका साथ सेवा जारी राख्नुहोस्। निरन्तर साहसले दीर्घकालीन विश्वास बनाउँछ।',
  },
  {
    en: 'You do not need a perfect day to make progress. One helpful call, one honest answer, and one promise kept can move a client closer to financial protection. Small actions, repeated with care, become a strong career.',
    ne: 'प्रगति गर्न दिन नै उत्तम हुनुपर्दैन। एउटा उपयोगी फोन, एउटा इमानदार जवाफ र पूरा गरिएको एउटा वाचाले ग्राहकलाई आर्थिक सुरक्षातर्फ नजिक लैजान सक्छ। साना कामलाई ध्यान दिएर दोहोर्‍याउँदा बलियो करियर बन्छ।',
  },
  {
    en: 'Talent may open a door, but dependable habits earn trust. Set aside time for follow-ups, learning, and listening to clients. A steady effort today can create a result that one burst of effort cannot.',
    ne: 'प्रतिभाले ढोका खोल्न सक्छ, तर भरोसायोग्य बानीले विश्वास जित्छ। follow-up, सिकाइ र ग्राहकका कुरा सुन्ने समय छुट्याउनुहोस्। आजको स्थिर मेहनतले एकैपटकको हतारले नदिने परिणाम दिन सक्छ।',
  },
  {
    en: 'Let your long-term purpose guide today’s choices. Understand a family’s needs before recommending a plan, then explain each option clearly. Purposeful service turns ambition into meaningful protection for real people.',
    ne: 'आजका निर्णयलाई तपाईंको दीर्घकालीन उद्देश्यले दिशा दिनुहोस्। योजना सुझाउनुअघि परिवारको आवश्यकता बुझ्नुहोस् र हरेक विकल्प स्पष्टसँग बताउनुहोस्। उद्देश्यपूर्ण सेवाले महत्वाकांक्षालाई वास्तविक मानिसको सुरक्षामा बदल्छ।',
  },
  {
    en: 'The future is shaped by what you practice now. Learn one product detail, reconnect with one client, and make your next conversation more useful. You create opportunity by taking responsible action today.',
    ne: 'भविष्य आज तपाईंले अभ्यास गर्ने कामबाट बन्छ। एउटा उत्पादनको विवरण सिक्नुहोस्, एकजना ग्राहकसँग फेरि सम्पर्क गर्नुहोस् र अर्को कुराकानीलाई अझ उपयोगी बनाउनुहोस्। जिम्मेवार कदमले आजै अवसर सिर्जना गर्छ।',
  },
  {
    en: 'Big goals can feel out of reach until you divide them into clear next steps. Choose one task, finish it well, and build momentum. Progress becomes possible when you keep moving with discipline.',
    ne: 'ठूला लक्ष्यलाई स्पष्ट साना कदममा बाँड्दा ती सम्भव देखिन थाल्छन्। एउटा काम छान्नुहोस्, राम्रोसँग पूरा गर्नुहोस् र गति बनाउनुहोस्। अनुशासनका साथ अघि बढिरहँदा प्रगति सम्भव हुन्छ।',
  },
  {
    en: 'Your experience becomes more valuable when you share it generously. Help a teammate understand a product or prepare for a client meeting. A stronger team creates better guidance and greater confidence for every customer.',
    ne: 'आफ्नो अनुभव उदारताका साथ बाँड्दा त्यसको महत्व अझ बढ्छ। सहकर्मीलाई उत्पादन बुझ्न वा ग्राहक भेटको तयारी गर्न सहयोग गर्नुहोस्। बलियो टोलीले हरेक ग्राहकलाई राम्रो मार्गदर्शन र आत्मविश्वास दिन्छ।',
  },
  {
    en: 'Do not wait until every answer feels perfect. Prepare carefully, begin the conversation, and improve as you learn. A sincere first step can become a valuable relationship and a new opportunity.',
    ne: 'हरेक उत्तर पूर्ण लाग्ने समय नपर्खनुहोस्। तयारी गर्नुहोस्, कुराकानी सुरु गर्नुहोस् र सिक्दै सुधार गर्नुहोस्। इमानदार पहिलो कदम उपयोगी सम्बन्ध र नयाँ अवसर बन्न सक्छ।',
  },
  {
    en: 'A recommendation matters when it solves a real need. Ask thoughtful questions, explain costs and benefits honestly, and let the client decide with confidence. Long-term value grows from trust, not pressure.',
    ne: 'वास्तविक आवश्यकता पूरा गर्दा मात्र सल्लाहको महत्व हुन्छ। सोचेर प्रश्न सोध्नुहोस्, खर्च र फाइदा इमानदारीपूर्वक बुझाउनुहोस् र ग्राहकलाई ढुक्क भएर निर्णय गर्न दिनुहोस्। दीर्घकालीन मूल्य दबाबबाट होइन, विश्वासबाट बढ्छ।',
  },
  {
    en: 'Every skilled professional keeps learning. Treat today’s questions as a chance to grow, ask for guidance when needed, and keep your promises to clients. Your willingness to improve is a strength.',
    ne: 'हरेक दक्ष पेशाकर्मीले सिकिरहन्छ। आजका प्रश्नलाई बढ्ने अवसर मान्नुहोस्, आवश्यक पर्दा सुझाव माग्नुहोस् र ग्राहकसँग गरेका वाचा पूरा गर्नुहोस्। सुधार गर्न तयार हुनु तपाईंको शक्ति हो।',
  },
];

export function getDailyMotivation(dateKey: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error('Invalid Nepal date.');
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey) throw new Error('Invalid Nepal date.');
  const { quote } = getTodayThought(date);
  return { dateKey, quote, topic: TOPICS[(quote.id - 1) % TOPICS.length], speech: SPEECHES[(quote.id - 1) % SPEECHES.length] };
}

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

function wrap(text: string, width: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderDailyThoughtPng(dateKey: string) {
  const { quote } = getDailyMotivation(dateKey);
  const [logo, founder] = await Promise.all([
    readFile(join(process.cwd(), 'public', 'logo.png')),
    readFile(join(process.cwd(), 'public', 'sulav-sapkota-photo.jpeg')),
  ]);
  const enLines = wrap(quote.en, 48).slice(0, 4);
  const neLines = wrap(quote.ne, 42).slice(0, 4);
  const enSvg = enLines.map((line, index) => `<text x="600" y="${390 + index * 48}" text-anchor="middle" class="en">${xml(line)}</text>`).join('');
  const neStart = 650 + (enLines.length - 1) * 32;
  const neSvg = neLines.map((line, index) => `<text x="600" y="${neStart + index * 50}" text-anchor="middle" class="ne">${xml(line)}</text>`).join('');
  const svg = `<svg width="1200" height="1200" viewBox="0 0 1200 1200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0B4F8A"/><stop offset="1" stop-color="#083C6A"/></linearGradient>
      <linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".66" stop-color="#F4F8FC"/><stop offset="1" stop-color="#E8F0F8"/></linearGradient>
      <clipPath id="founder"><circle cx="1040" cy="1080" r="62"/></clipPath>
      <style>
        .brand { font: 800 48px Arial, sans-serif; fill: #0B4F8A; }
        .site { font: 600 23px Arial, sans-serif; fill: #64748B; }
        .title { font: 900 42px Arial, sans-serif; fill: #0B4F8A; letter-spacing: 2px; }
        .en { font: 700 30px Georgia, serif; fill: #1B2A3A; }
        .ne { font: 700 30px 'Noto Sans Devanagari', Arial, sans-serif; fill: #1B2A3A; }
        .author { font: 600 22px Arial, sans-serif; fill: #64748B; }
        .date { font: 600 22px 'Noto Sans Devanagari', Arial, sans-serif; fill: #475569; }
      </style>
    </defs>
    <rect width="1200" height="1200" fill="url(#bg)"/>
    <rect x="44" y="44" width="1112" height="1112" rx="38" fill="url(#card)" stroke="#0B4F8A" stroke-width="5"/>
    <image href="data:image/png;base64,${logo.toString('base64')}" x="100" y="82" width="118" height="118" preserveAspectRatio="xMidYMid meet"/>
    <text x="245" y="137" class="brand">LearnWithSulav</text>
    <text x="248" y="174" class="site">sulavs.com.np</text>
    <text x="600" y="270" text-anchor="middle" class="title">THOUGHT OF THE DAY</text>
    <path d="M330 302 Q600 280 870 302" fill="none" stroke="#E8590C" stroke-width="6" stroke-linecap="round"/>
    <text x="600" y="355" text-anchor="middle" class="author">ENGLISH</text>
    ${enSvg}
    <text x="600" y="${neStart - 65}" text-anchor="middle" class="author">नेपाली</text>
    ${neSvg}
    <text x="600" y="${neStart + neLines.length * 50 + 24}" text-anchor="middle" class="author">${xml(quote.enAuthor)} · ${xml(quote.neAuthor)}</text>
    <path d="M235 1015 H965" stroke="#0B4F8A" stroke-width="2"/>
    <text x="600" y="1074" text-anchor="middle" class="date">${xml(dateKey)} · LearnWithSulav</text>
    <image href="data:image/jpeg;base64,${founder.toString('base64')}" x="978" y="1018" width="124" height="124" preserveAspectRatio="xMidYMid slice" clip-path="url(#founder)"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function makeDailyEmail(dateKey: string, recipientName: string) {
  const { quote, topic, speech } = getDailyMotivation(dateKey);
  const dateBsNe = adToBs(dateKey).formattedBsNe;
  const firstName = recipientName.trim().split(/\s+/)[0] || 'Friend';
  const name = escapeHtml(firstName);
  const downloadImageUrl = `https://www.sulavs.com.np/api/daily-thought-image?date=${encodeURIComponent(dateKey)}&download=1`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `*THOUGHT OF THE DAY · LearnWithSulav*\n\n“${quote.en}” - ${quote.enAuthor}\n\n“${quote.ne}” - ${quote.neAuthor}\n\nhttps://www.sulavs.com.np`
  )}`;
  const subject = `Daily note (${dateKey}): ${topic} — Sulav Sapkota`;
  const text = [
    `Namaste ${firstName},`,
    '',
    `Today's thought (${topic}):`,
    `“${quote.en}” — ${quote.enAuthor}`,
    `“${quote.ne}” — ${quote.neAuthor}`,
    '',
    speech.en,
    '',
    speech.ne,
    '',
    `Download Square PNG: ${downloadImageUrl}`,
    `Share on WhatsApp: ${whatsappShareUrl}`,
    '',
    'Warm regards,',
    'Sulav Sapkota',
    'Learn With Sulav · https://www.sulavs.com.np',
    '',
    'Tip: If this email landed in Promotions, drag it to Primary so future updates arrive directly in your inbox.',
  ].join('\n');

  // Unified Thought of the Day card matching the website modal design + native HTML Devanagari + crisp portrait + Download & Share buttons
  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#ffffff;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,'Noto Sans Devanagari',sans-serif;color:#1B2A3A;font-size:15px;line-height:1.7"><div style="max-width:600px;margin:0 auto"><div style="margin:0 0 20px;padding:18px 16px;border-radius:16px;background:linear-gradient(135deg,#0B4F8A 0%,#083C6A 100%)"><div style="border-radius:12px;border:2px solid #0B4F8A;overflow:hidden;background:#ffffff"><div style="padding:22px 20px 18px;text-align:center;background:#ffffff"><img src="https://www.sulavs.com.np/logo.png" alt="LearnWithSulav" width="48" height="48" style="display:inline-block;vertical-align:middle;margin-right:10px" /><span style="font-size:21px;font-weight:800;color:#0B4F8A;vertical-align:middle">LearnWith<span style="color:#E8590C">Sulav</span></span><p style="margin:4px 0 2px;font-size:12px;font-weight:700;color:#1B2A3A">Sulavs.com.np · info@sulavs.com.np</p><p style="margin:0 0 14px;font-size:11px;color:#475569">WhatsApp: +977 9857053594 · Call: 9847303594</p><p style="margin:0 0 6px;font-size:22px;font-weight:900;letter-spacing:1px;color:#0B4F8A">THOUGHT OF THE DAY</p><div style="width:180px;margin:0 auto 14px;text-align:center"><div style="height:3px;background:#0B4F8A;border-radius:99px;margin-bottom:3px"></div><div style="width:140px;height:3px;background:#E8590C;border-radius:99px;margin:0 auto"></div></div><p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:700;line-height:1.45;color:#1B2A3A">“${escapeHtml(quote.en)}”</p><p style="margin:0;font-size:13px;font-weight:600;color:#475569">— ${escapeHtml(quote.enAuthor)}</p></div><div style="padding:20px 20px 18px;text-align:center;background:linear-gradient(180deg,#0B4F8A 0%,#083C6A 100%);color:#ffffff"><p lang="ne" style="margin:0 0 6px;font-size:17px;font-weight:700;line-height:1.65;color:#ffffff">“${escapeHtml(quote.ne)}”</p><p lang="ne" style="margin:0 0 14px;font-size:13px;font-weight:600;color:#E2E8F0">— ${escapeHtml(quote.neAuthor)}।</p><div style="padding-top:14px;border-top:1px solid rgba(255,255,255,0.22);text-align:center"><img src="https://www.sulavs.com.np/sulav-sapkota-photo.jpeg" alt="Sulav Sapkota" width="48" height="48" style="display:inline-block;vertical-align:middle;width:48px;height:48px;border-radius:999px;border:2px solid #E8590C;object-fit:cover;margin-right:10px" /><span style="display:inline-block;vertical-align:middle;text-align:left"><span style="display:block;font-size:13px;font-weight:700;color:#FFFFFF">Sulav Sapkota</span><span style="display:block;font-size:11px;color:#E2E8F0">Founder, LearnWithSulav</span></span><p style="margin:10px 0 0;font-size:11px;color:#E2E8F0">🇳🇵 ${escapeHtml(dateBsNe)}</p></div></div></div><div style="margin-top:14px;text-align:center"><a href="${downloadImageUrl}" style="display:inline-block;background:#E8590C;color:#ffffff;font-size:13px;font-weight:800;text-decoration:none;padding:9px 16px;border-radius:8px;margin:4px">⬇ Download Square PNG</a><a href="${whatsappShareUrl}" style="display:inline-block;background:#083C6A;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:9px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);margin:4px">Share on WhatsApp ↗</a></div></div><p style="margin:0 0 14px">Namaste ${name},</p><p style="margin:0 0 14px">Here is a quick note for your day (<b>${escapeHtml(topic)}</b>):</p><p style="margin:0 0 14px;color:#1B2A3A">${escapeHtml(speech.en)}</p><p lang="ne" style="margin:0 0 18px;line-height:1.85;color:#1B2A3A">${escapeHtml(speech.ne)}</p><p style="margin:0 0 4px">Warm regards,</p><p style="margin:0 0 18px"><b>Sulav Sapkota</b><br><span style="color:#64748B;font-size:13px">Learn With Sulav · <a href="https://www.sulavs.com.np" style="color:#0B4F8A;text-decoration:none">sulavs.com.np</a></span></p><p style="margin:0;padding-top:12px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748B">Tip: If this landed in Promotions, move it to Primary so you don’t miss daily updates.</p></div></body></html>`;
  return { subject, text, html };
}

export const DAILY_MOTIVATION_FROM = `Sulav Sapkota <${BRAND.contact.email}>`;
