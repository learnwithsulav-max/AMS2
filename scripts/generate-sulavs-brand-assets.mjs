import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.cwd(), 'brand');

const colors = {
  blue: '#1B538D',
  orange: '#E65124',
  navy: '#113459',
  soft: '#F4F7FA',
  white: '#FFFFFF',
};

const escapeXml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function mark(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M16 15h32v10H26v5l20 4v15H16V39h22v-5l-22-4z" fill="${colors.blue}"/>
    <circle cx="51" cy="13" r="6" fill="${colors.orange}"/>
    <path d="M13 51h38" fill="none" stroke="${colors.navy}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function svgTemplate({ width, height, title, subtitle = '', kind = 'A4' }) {
  const titleSize = width >= 1400 ? 64 : width >= 900 ? 48 : 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(title)}">
  <rect width="${width}" height="${height}" fill="${colors.soft}"/>
  <rect x="32" y="32" width="${width - 64}" height="${height - 64}" rx="${Math.max(12, width * 0.018)}" fill="${colors.white}" stroke="${colors.navy}" stroke-opacity=".18"/>
  <rect x="32" y="32" width="${width - 64}" height="${Math.max(84, height * .11)}" rx="${Math.max(12, width * 0.018)}" fill="${colors.navy}"/>
  ${mark(width >= 900 ? 70 : 48, width >= 900 ? 48 : 38, width >= 900 ? 1.45 : .78)}
  <text x="${width >= 900 ? 175 : 112}" y="${width >= 900 ? 104 : 78}" fill="${colors.white}" font-family="Poppins, Arial, sans-serif" font-size="${titleSize}" font-weight="700">${escapeXml(title)}</text>
  ${subtitle ? `<text x="${width >= 900 ? 175 : 112}" y="${width >= 900 ? 138 : 104}" fill="${colors.white}" font-family="Poppins, Arial, sans-serif" font-size="${Math.max(18, titleSize * .35)}">${escapeXml(subtitle)}</text>` : ''}
  <g fill="${colors.navy}" font-family="Poppins, Arial, sans-serif">
    <rect x="${width * .09}" y="${height * .30}" width="${width * .82}" height="${height * .12}" rx="16" fill="${colors.soft}"/>
    <rect x="${width * .09}" y="${height * .46}" width="${width * .82}" height="${height * .12}" rx="16" fill="${colors.soft}"/>
    <rect x="${width * .09}" y="${height * .62}" width="${width * .82}" height="${height * .12}" rx="16" fill="${colors.soft}"/>
  </g>
  <rect x="${width * .09}" y="${height * .82}" width="${width * .24}" height="${Math.max(48, height * .055)}" rx="16" fill="${colors.orange}"/>
  <text x="${width * .21}" y="${height * .852}" text-anchor="middle" fill="${colors.white}" font-family="Poppins, Arial, sans-serif" font-size="${Math.max(18, titleSize * .38)}" font-weight="700">${escapeXml(kind)}</text>
  <text x="${width - 52}" y="${height - 52}" text-anchor="end" fill="${colors.navy}" opacity=".55" font-family="Poppins, Arial, sans-serif" font-size="16">SulavS · sulavs.com.np</text>
</svg>`;
}

const assets = [
  ['02_Guideline', 'brand-guideline-p1', 794, 1123, 'SulavS Brand Guideline', 'Identity & core system'],
  ['02_Guideline', 'brand-guideline-p2', 794, 1123, 'Application Standards', 'Logo, color, type & usage'],

  ['03_Stationery', 'visiting-card-front', 363, 231, 'Visiting Card', 'Front'],
  ['03_Stationery', 'visiting-card-back', 363, 231, 'Contact', 'sulavs.com.np'],
  ['03_Stationery', 'letterhead-a4', 794, 1123, 'Letterhead', 'Official correspondence'],
  ['03_Stationery', 'envelope-a4', 794, 340, 'Envelope', 'A4'],
  ['03_Stationery', 'envelope-dl', 648, 330, 'Envelope', 'DL'],
  ['03_Stationery', 'email-signature', 900, 300, 'Email Signature', 'HTML-ready layout'],
  ['03_Stationery', 'invoice-template', 794, 1123, 'Invoice', 'Document'],
  ['03_Stationery', 'quotation-template', 794, 1123, 'Quotation', 'Document'],
  ['03_Stationery', 'receipt-template', 794, 1123, 'Receipt', 'Document'],
  ['03_Stationery', 'offer-letter', 794, 1123, 'Offer Letter', 'HR document'],
  ['03_Stationery', 'appointment-letter', 794, 1123, 'Appointment Letter', 'HR document'],
  ['03_Stationery', 'experience-letter', 794, 1123, 'Experience Letter', 'HR document'],
  ['03_Stationery', 'notice-template', 794, 1123, 'Notice', 'Office document'],
  ['03_Stationery', 'certificate', 1123, 794, 'Certificate', 'SulavS'],
  ['03_Stationery', 'scorecard', 1123, 794, 'Scorecard', 'Assessment'],
  ['03_Stationery', 'proposal', 794, 1123, 'Proposal', 'Project'],
  ['03_Stationery', 'notepad-a5', 595, 842, 'Notepad', 'A5'],
  ['03_Stationery', 'presentation-folder', 794, 1123, 'Presentation Folder', 'A4'],
  ['03_Stationery', 'file-cover', 794, 1123, 'File Cover', 'A4'],

  ['04_Cards', 'employee-id-front', 324, 204, 'Employee ID', 'Front'],
  ['04_Cards', 'employee-id-back', 324, 204, 'Verification', 'Back'],
  ['04_Cards', 'member-card-front', 324, 204, 'Member Card', 'Front'],
  ['04_Cards', 'member-card-back', 324, 204, 'Member Information', 'Back'],
  ['04_Cards', 'visitor-pass-front', 324, 204, 'Visitor Pass', 'Front'],
  ['04_Cards', 'visitor-pass-back', 324, 204, 'Visitor Information', 'Back'],
  ['04_Cards', 'digital-advisor-id', 1080, 1350, 'Advisor ID', 'Digital'],
  ['04_Cards', 'lanyard-design', 1200, 330, 'Lanyard', 'SulavS'],

  ['05_Digital', 'og-image', 1200, 630, 'SulavS', 'Everything You Need, One Digital Hub'],
  ['05_Digital', 'facebook-cover', 820, 312, 'SulavS', 'Digital Services'],
  ['05_Digital', 'linkedin-cover', 1128, 191, 'SulavS', 'Master digital hub'],
  ['05_Digital', 'youtube-banner', 2560, 1440, 'SulavS', 'YouTube channel'],
  ['05_Digital', 'x-cover', 1500, 500, 'SulavS', 'Social profile'],
  ['05_Digital', 'social-post-square', 1080, 1080, 'Clear Next Step', 'Social post'],
  ['05_Digital', 'social-post-portrait', 1080, 1350, 'One Digital Hub', 'Social post'],
  ['05_Digital', 'story-template', 1080, 1920, 'SulavS', 'Story / reel'],
  ['05_Digital', 'youtube-thumbnail', 1280, 720, 'SulavS', 'Video thumbnail'],
  ['05_Digital', 'newsletter-header', 600, 200, 'SulavS', 'Newsletter'],

  ['06_Presentations', 'title-slide', 1920, 1080, 'SulavS', 'Presentation title'],
  ['06_Presentations', 'agenda-slide', 1920, 1080, 'Agenda', 'Presentation'],
  ['06_Presentations', 'two-column-slide', 1920, 1080, 'Key Information', 'Two-column layout'],
  ['06_Presentations', 'chart-slide', 1920, 1080, 'Results', 'Chart layout'],
  ['06_Presentations', 'timeline-slide', 1920, 1080, 'Roadmap', 'Timeline'],
  ['06_Presentations', 'team-slide', 1920, 1080, 'Team', 'Presentation'],
  ['06_Presentations', 'quote-slide', 1920, 1080, 'Quote', 'Presentation'],
  ['06_Presentations', 'thank-you-slide', 1920, 1080, 'Thank You', 'Presentation'],
  ['06_Presentations', 'zoom-background-light', 1920, 1080, 'SulavS', 'Meeting background'],
  ['06_Presentations', 'zoom-background-office', 1920, 1080, 'SulavS', 'Meeting background'],

  ['07_Greetings', 'dashain', 1080, 1080, 'दशैं शुभकामना', 'SulavS'],
  ['07_Greetings', 'tihar', 1080, 1080, 'तिहार शुभकामना', 'SulavS'],
  ['07_Greetings', 'nawa-barsha', 1080, 1080, 'नव वर्ष शुभकामना', 'SulavS'],
  ['07_Greetings', 'teej', 1080, 1080, 'तीज शुभकामना', 'SulavS'],
  ['07_Greetings', 'chhath', 1080, 1080, 'छठ पर्व शुभकामना', 'SulavS'],
  ['07_Greetings', 'maghe-sankranti', 1080, 1080, 'माघे संक्रान्ति शुभकामना', 'SulavS'],
  ['07_Greetings', 'christmas', 1080, 1080, 'Christmas Greeting', 'SulavS'],
  ['07_Greetings', 'eid', 1080, 1080, 'Eid Greeting', 'SulavS'],
  ['07_Greetings', 'buddha-jayanti', 1080, 1080, 'बुद्ध जयन्ती शुभकामना', 'SulavS'],
  ['07_Greetings', 'birthday', 1080, 1080, 'Happy Birthday', 'SulavS'],
  ['07_Greetings', 'anniversary', 1080, 1080, 'Happy Anniversary', 'SulavS'],
  ['07_Greetings', 'congratulation', 1080, 1080, 'Congratulation', 'SulavS'],
  ['07_Greetings', 'thank-you', 1080, 1080, 'Thank You', 'SulavS'],
  ['07_Greetings', 'renewal-reminder', 1080, 1080, 'Renewal Reminder', 'SulavS'],

  ['08_Print', 'flex-banner-6x3ft', 1800, 900, 'SulavS', '6 × 3 ft flex'],
  ['08_Print', 'flex-banner-8x4ft', 2000, 1000, 'SulavS', '8 × 4 ft flex'],
  ['08_Print', 'rollup-standee', 900, 1800, 'SulavS', 'Roll-up standee'],
  ['08_Print', 'event-backdrop', 2400, 1800, 'SulavS', 'Event backdrop'],
  ['08_Print', 'shop-signboard', 1800, 600, 'SulavS', 'Signboard'],
  ['08_Print', 'flyer-a5', 595, 842, 'Service Flyer', 'A5'],
  ['08_Print', 'brochure-a4-trifold', 2520, 1080, 'SulavS', 'A4 tri-fold'],
  ['08_Print', 'poster-a3', 842, 1191, 'SulavS', 'A3 poster'],
  ['08_Print', 'qr-payment-standee', 900, 1800, 'QR & Service', 'SulavS'],
  ['08_Print', 'tent-card', 600, 400, 'SulavS', 'Table tent'],

  ['09_Merch', 'tshirt', 1080, 1080, 'T-Shirt', 'SulavS'],
  ['09_Merch', 'polo', 1080, 1080, 'Polo', 'SulavS'],
  ['09_Merch', 'cap', 1080, 1080, 'Cap', 'SulavS'],
  ['09_Merch', 'diary', 1080, 1080, 'Diary', 'SulavS'],
  ['09_Merch', 'pen', 1080, 1080, 'Pen', 'SulavS'],
  ['09_Merch', 'mug', 1080, 1080, 'Mug', 'SulavS'],
  ['09_Merch', 'tote-bag', 1080, 1080, 'Tote Bag', 'SulavS'],
  ['09_Merch', 'lanyard', 1080, 1080, 'Lanyard', 'SulavS'],
];

fs.mkdirSync(root, { recursive: true });

for (const [folder, name, width, height, title, subtitle] of assets) {
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });
  const svg = svgTemplate({ width, height, title, subtitle, kind: name.includes('greeting') ? 'Greeting' : 'Template' });
  fs.writeFileSync(path.join(dir, `${name}.svg`), svg);
  await sharp(Buffer.from(svg)).png().toFile(path.join(dir, `${name}.png`));
}

const email = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" role="img" aria-label="SulavS email signature"><rect width="900" height="300" fill="#FFFFFF"/><rect width="900" height="18" fill="#113459"/><text x="80" y="105" fill="#113459" font-family="Arial" font-size="48" font-weight="700">SulavS</text><text x="80" y="150" fill="#113459" font-family="Arial" font-size="22">Name / पद / विभाग</text><text x="80" y="185" fill="#113459" font-family="Arial" font-size="20">email@sulavs.com.np · +977 98XXXXXXXX</text><rect x="80" y="220" width="190" height="52" rx="12" fill="#E65124"/><text x="175" y="253" text-anchor="middle" fill="#FFFFFF" font-family="Arial" font-size="20" font-weight="700">Request a Service</text></svg>`;
fs.writeFileSync(path.join(root, '03_Stationery/email-signature.svg'), email);
await sharp(Buffer.from(email)).png().toFile(path.join(root, '03_Stationery/email-signature.png'));

console.log(`Generated ${assets.length} SulavS brand SVG/PNG pairs plus email signature.`);
