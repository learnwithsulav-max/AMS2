import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'SulavS Application Templates',
  description: 'Print, social, email and digital application templates for SulavS.',
};

function BusinessCard() {
  return (
    <svg viewBox="0 0 363 231" role="img" aria-label="SulavS 90 by 55 millimetre business card with bleed">
      <rect width="363" height="231" fill="#F4F7FA" />
      <rect x="11" y="11" width="341" height="209" fill="#FFFFFF" stroke="#113459" />
      <circle cx="52" cy="52" r="25" fill="#1B538D" />
      <circle cx="68" cy="36" r="7" fill="#E65124" />
      <text x="92" y="58" fill="#113459" fontFamily="Poppins, sans-serif" fontSize="28" fontWeight="700">SulavS</text>
      <text x="92" y="85" fill="#113459" fontFamily="Poppins, sans-serif" fontSize="12">Sulav Sapkota · Founder</text>
      <text x="92" y="108" fill="#113459" fontFamily="Poppins, sans-serif" fontSize="11">learnwithsulav@gmail.com</text>
      <text x="92" y="128" fill="#113459" fontFamily="Poppins, sans-serif" fontSize="11">sulavs.com.np</text>
      <rect x="286" y="145" width="56" height="56" fill="#FFFFFF" stroke="#113459" />
      <text x="314" y="178" textAnchor="middle" fill="#113459" fontSize="8">QR</text>
    </svg>
  );
}

function Letterhead() {
  return (
    <svg viewBox="0 0 794 1123" role="img" aria-label="SulavS A4 letterhead">
      <rect width="794" height="1123" fill="#FFFFFF" />
      <rect y="0" width="794" height="34" fill="#113459" />
      <circle cx="70" cy="85" r="28" fill="#1B538D" />
      <circle cx="88" cy="67" r="8" fill="#E65124" />
      <text x="112" y="94" fill="#113459" fontFamily="Poppins, sans-serif" fontSize="38" fontWeight="700">SulavS</text>
      <line x1="58" y1="130" x2="736" y2="130" stroke="#113459" strokeOpacity=".2" />
      <rect x="58" y="1025" width="678" height="56" fill="#F4F7FA" />
      <text x="397" y="1054" textAnchor="middle" fill="#113459" fontSize="12">sulavs.com.np · info@sulavs.com.np · support@sulavs.com.np</text>
    </svg>
  );
}

function IdCard() {
  return (
    <svg viewBox="0 0 324 204" role="img" aria-label="SulavS CR80 identification card">
      <rect width="324" height="204" rx="16" fill="#FFFFFF" stroke="#113459" />
      <rect width="324" height="48" rx="16" fill="#113459" />
      <circle cx="48" cy="112" r="34" fill="#F4F7FA" stroke="#1B538D" />
      <text x="48" y="118" textAnchor="middle" fill="#113459" fontSize="10">PHOTO</text>
      <text x="94" y="106" fill="#113459" fontSize="18" fontWeight="700">Team Member</text>
      <text x="94" y="129" fill="#113459" fontSize="11">Role / पद</text>
      <rect x="94" y="149" width="180" height="22" fill="#F4F7FA" />
      <text x="184" y="164" textAnchor="middle" fill="#113459" fontSize="9">ID 000000</text>
    </svg>
  );
}

export default function BrandTemplatesPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA] text-[#113459]">
      <header className="border-b border-[#113459]/15 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/brand" className="font-extrabold">SulavS Brand</Link>
          <Link href="/brand" className="text-sm font-bold text-[#1B538D]">← Guidelines</Link>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <p className="font-bold uppercase tracking-wide text-[#1B538D]">Phase 5–6</p>
        <h1 className="mt-3 text-4xl font-extrabold">Stationery and application templates</h1>
        <p className="mt-4 max-w-3xl leading-7 text-[#113459]/80">Print previews use RGB for screen proofing. Export press artwork with documented CMYK values and nearest Pantone references; keep 3mm bleed and locked brand geometry.</p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">Business card · 90×55mm + 3mm bleed</h2><div className="mt-4"><BusinessCard /></div></article>
        <article className="rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">A4 letterhead · 210×297mm + bleed</h2><div className="mt-4 max-h-[620px] overflow-hidden"><Letterhead /></div></article>
        <article className="rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">CR80 ID card · 85.60×53.98mm</h2><div className="mt-4"><IdCard /></div></article>
        <article className="rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">Invoice / quotation / receipt / service slip</h2><p className="mt-3 text-sm leading-6">Use the A4 letterhead grid, navy document title, 12px key/value labels, service table, 8px footer separator and 3mm bleed. Number, date, customer, category, scope, amount/tax, terms and signature blocks are mandatory. Keep orange only for total/action emphasis.</p></article>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <h2 className="text-2xl font-extrabold">Physical and digital application specifications</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            ['Flex/banner', 'One master wordmark, 1:3 to 1:6 viewing ratio, navy field, single orange action/edge node, minimum 150mm wordmark height.'],
            ['3D signboard', 'Royal-blue illuminated face, navy depth and shadow; use orange only for one node. No neon multi-color or gradients.'],
            ['Bike/vehicle', 'High-contrast wordmark on both sides, service copy 4m viewing distance, 5–10% orange, white/soft negative area.'],
            ['Uniform, lanyard, bag', 'Navy/blue base, white or soft embroidered wordmark, orange node. No full-wrap glossy finish.'],
            ['Sticker/packaging', 'Die-cut mark and wordmark, minimum 24px digital / 10mm print icon clear space, QR only with white quiet zone.'],
            ['Social/email/PDF', 'FB 820×312 cover; LinkedIn 1128×191; YouTube 2560×1440; X 1500×500; OG 1200×630; PDF header/footer at 18mm margins.'],
          ].map(([title, body]) => (
            <article key={title} className="rounded-2xl bg-white p-5"><h3 className="font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#113459]/75">{body}</p></article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <h2 className="text-2xl font-extrabold">Email, WhatsApp and digital states</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl bg-white p-5"><h3 className="font-extrabold">Reusable HTML</h3><p className="mt-2 text-sm leading-6">Confirmation, request, apology and service-update templates should use the <code className="rounded bg-[#F4F7FA] px-1">public/brand/email-template.html</code> structure, navy heading, soft table/summary area and vermilion primary action.</p></article>
          <article className="rounded-2xl bg-white p-5"><h3 className="font-extrabold">WhatsApp profile</h3><p className="mt-2 text-sm leading-6">Profile: “SulavS | Trusted Nepali digital services”. Away reply: “धन्यवाद! तपाईंको अनुरोध प्राप्त भयो। विवरण छानिएको छ—हामी शीघ्र सम्पर्क गर्नेछौँ।” Hours, category menu and support link are mandatory.</p></article>
        </div>
      </section>
    </main>
  );
}
