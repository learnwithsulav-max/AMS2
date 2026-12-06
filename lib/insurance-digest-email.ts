import 'server-only';
import { BRAND } from '@/lib/brand';
import {
  generateDailyPostForDate,
  type InsuranceNewsItem,
} from '@/lib/insurance-updates';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const INSURANCE_DIGEST_FROM = `Sulav Sapkota <${BRAND.contact.email}>`;

export function makeInsuranceDigestEmail(
  dateKey: string,
  recipientName: string,
  newsItems: InsuranceNewsItem[]
) {
  const firstName = recipientName.trim().split(/\s+/)[0] || 'Friend';
  const name = escapeHtml(firstName);
  const dailyPost = generateDailyPostForDate(new Date(`${dateKey}T12:00:00.000Z`));
  const headlines = newsItems.slice(0, 4);

  const subject = `Nepal insurance update (${dailyPost.dateBsNe}) — Sulav Sapkota`;

  const textLines = [
    `Namaste ${firstName},`,
    '',
    `Today's Insurance Update (${dailyPost.dateBsNe}):`,
    `${dailyPost.title.en}`,
    `${dailyPost.summary.en}`,
    '',
    `नेपाली सारांश: ${dailyPost.title.ne}`,
    `${dailyPost.summary.ne}`,
    '',
    'Latest Nepal Insurance Headlines:',
    ...headlines.map((h, i) => `${i + 1}. ${h.title} (${h.source}) — ${h.link}`),
    '',
    'Warm regards,',
    'Sulav Sapkota',
    'Learn With Sulav · https://www.sulavs.com.np',
    '',
    'You can turn off daily update emails anytime in your Agency or Exam Portal settings.',
  ];

  const newsHtml = headlines
    .map(
      (h) =>
        `<li style="margin:0 0 10px"><a href="${escapeHtml(h.link)}" style="color:#0A4F8A;font-weight:600;text-decoration:none">${escapeHtml(h.title)}</a> <span style="color:#64748b;font-size:13px">(${escapeHtml(h.source)})</span></li>`
    )
    .join('');

  // Personal-letter HTML layout to land in Gmail Primary / Updates rather than Promotions
  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,'Noto Sans Devanagari',sans-serif;color:#1e293b;font-size:15px;line-height:1.7"><div style="max-width:600px;margin:0 auto"><p style="margin:0 0 14px">Namaste ${name},</p><p style="margin:0 0 14px">Here is today’s Nepal insurance brief (<b>${escapeHtml(dailyPost.dateBsNe)}</b>):</p><div style="margin:0 0 16px;padding:12px 14px;border-left:3px solid #0A4F8A;background:#f8fafc"><p style="margin:0 0 6px;font-weight:700;color:#0A4F8A">${escapeHtml(dailyPost.title.en)}</p><p style="margin:0 0 10px;font-size:14px">${escapeHtml(dailyPost.summary.en)}</p><p lang="ne" style="margin:0 0 4px;font-weight:700;color:#0f294a">${escapeHtml(dailyPost.title.ne)}</p><p lang="ne" style="margin:0;font-size:14px">${escapeHtml(dailyPost.summary.ne)}</p></div><p style="margin:0 0 8px;font-weight:700;color:#0f294a">Latest Nepal Insurance News:</p><ol style="margin:0 0 18px;padding-left:20px">${newsHtml}</ol><p style="margin:0 0 4px">Warm regards,</p><p style="margin:0 0 18px"><b>Sulav Sapkota</b><br><span style="color:#64748b;font-size:13px">Learn With Sulav · <a href="https://www.sulavs.com.np" style="color:#0A4F8A;text-decoration:none">sulavs.com.np</a></span></p><p style="margin:0;padding-top:12px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b">You can turn daily update emails On/Off anytime inside your Agency or Exam Portal settings.</p></div></body></html>`;

  return { subject, text: textLines.join('\n'), html };
}
