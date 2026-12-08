import QRCode from 'qrcode';

// Draws the learner's details onto the supplied certificate template.
// Coordinates are in pixels of the 1754 x 1241 template (150 dpi A4 landscape).
const W = 1754;
const NAVY = '#0A4F8A';
const ORANGE = '#F15A24';
const GOLD = '#D4B64C';
const PAPER = '#F7FAFC';
const INK_MUTED = '#526273';
const BORDER_LIGHT = '#D9E2EC';

function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
  });
}

export type CertInfo = { name: string; score: number; max: number; certId: string; date: string; passed: boolean };

export async function renderCertificate(info: CertInfo) {
  const [img, logo, qrData] = await Promise.all([
    load('/certificate-template.jpg'),
    load('/logo.png'),
    QRCode.toDataURL('https://sulavs.com.np', { width: 320, margin: 1, errorCorrectionLevel: 'H' }),
  ]);
  const qr = await load(qrData);
  try { await (document as any).fonts?.ready; } catch {}
  const c = document.createElement('canvas');
  c.width = W; c.height = 1241;
  const g = c.getContext('2d')!;
  const k = c.width / W;
  // New, independent Learn With Sulav design. Do not reuse the old template's
  // NIA-style seal or official-licensing claims.
  g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height);

  // Outer white certificate card with top navy & orange branding accent bars
  g.save();
  g.beginPath(); g.roundRect(34 * k, 34 * k, 1686 * k, 1173 * k, 24 * k);
  g.fillStyle = '#FFFFFF'; g.fill();
  g.clip();
  g.fillStyle = NAVY; g.fillRect(34 * k, 34 * k, 1686 * k, 18 * k);
  g.fillStyle = ORANGE; g.fillRect(34 * k, 52 * k, 1686 * k, 4 * k);
  g.restore();

  // Outer navy border & inner gold frame
  g.strokeStyle = NAVY; g.lineWidth = 6 * k; g.strokeRect(48 * k, 68 * k, 1658 * k, 1125 * k);
  g.strokeStyle = GOLD; g.lineWidth = 2 * k; g.strokeRect(60 * k, 80 * k, 1634 * k, 1101 * k);

  // Crisp gold corner L-flourishes
  const corner = (x: number, y: number, dx: number, dy: number) => {
    g.strokeStyle = GOLD; g.lineWidth = 4 * k;
    g.beginPath();
    g.moveTo(x + dx * 38 * k, y); g.lineTo(x, y); g.lineTo(x, y + dy * 38 * k);
    g.stroke();
    g.fillStyle = GOLD;
    g.fillRect(x + dx * 8 * k - 3 * k, y + dy * 8 * k - 3 * k, 6 * k, 6 * k);
  };
  corner(72 * k, 92 * k, 1, 1);
  corner(1682 * k, 92 * k, -1, 1);
  corner(72 * k, 1169 * k, 1, -1);
  corner(1682 * k, 1169 * k, -1, -1);

  // Subtle centered logo watermark
  g.save(); g.globalAlpha = 0.06; g.drawImage(logo, 657 * k, 445 * k, 440 * k, 440 * k); g.restore();

  // Header brand lockup
  g.drawImage(logo, 787 * k, 92 * k, 180 * k, 143 * k);
  g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `700 ${26 * k}px Arial, sans-serif`; g.fillText('LEARN WITH SULAV', 877 * k, 258 * k);
  g.fillStyle = ORANGE; g.font = `700 ${15 * k}px Arial, sans-serif`; g.fillText('INDEPENDENT INSURANCE PRACTICE', 877 * k, 284 * k);
  g.strokeStyle = GOLD; g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(390 * k, 304 * k); g.lineTo(1364 * k, 304 * k); g.stroke();

  // Certificate title & recipient hierarchy
  g.fillStyle = NAVY; g.font = `700 ${44 * k}px Georgia, serif`; g.fillText('PRACTICE EXAM RESULT CERTIFICATE', 877 * k, 366 * k);
  g.fillStyle = INK_MUTED; g.font = `italic 400 ${20 * k}px Georgia, serif`; g.fillText('Presented to', 877 * k, 414 * k);
  let size = 51;
  do { g.font = `700 ${size * k}px Georgia, "Noto Sans Devanagari", serif`; size -= 2; } while (g.measureText(info.name).width > 1050 * k && size > 22);
  g.fillStyle = ORANGE; g.fillText(info.name, 877 * k, 485 * k);
  g.strokeStyle = ORANGE; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(490 * k, 506 * k); g.lineTo(1264 * k, 506 * k); g.stroke();
  g.fillStyle = INK_MUTED; g.font = `400 ${18 * k}px Arial, sans-serif`; g.fillText('for completing a Learn With Sulav mixed insurance practice assessment', 877 * k, 542 * k);

  // Score, Certificate ID, Date stats panel
  const percentage = info.max > 0 ? Math.round((info.score / info.max) * 100) : 0;
  g.fillStyle = PAPER; g.beginPath(); g.roundRect(190 * k, 588 * k, 1374 * k, 188 * k, 18 * k); g.fill();
  g.strokeStyle = NAVY; g.lineWidth = 2 * k; g.stroke();
  g.strokeStyle = BORDER_LIGHT; g.lineWidth = 1.5 * k;
  g.beginPath(); g.moveTo(640 * k, 612 * k); g.lineTo(640 * k, 704 * k); g.moveTo(1114 * k, 612 * k); g.lineTo(1114 * k, 704 * k); g.stroke();
  const stat = (x: number, label: string, value: string, width: number) => {
    g.textAlign = 'center'; g.fillStyle = NAVY; g.font = `700 ${15 * k}px Arial, sans-serif`; g.fillText(label, x * k, 636 * k);
    g.fillStyle = ORANGE; g.font = `700 ${25 * k}px Arial, sans-serif`;
    let fontSize = 25; while (g.measureText(value).width > width * k && fontSize > 15) { fontSize--; g.font = `700 ${fontSize * k}px Arial, sans-serif`; }
    g.fillText(value, x * k, 681 * k);
  };
  stat(415, 'SCORE', `${info.score} / ${info.max}  ·  ${percentage}%`, 330);
  stat(877, 'CERTIFICATE ID', info.certId, 440);
  stat(1339, 'DATE ISSUED', info.date, 330);
  g.fillStyle = ORANGE; g.beginPath(); g.roundRect(758 * k, 714 * k, 238 * k, 46 * k, 12 * k); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = `700 ${23 * k}px Arial, sans-serif`; g.textAlign = 'center'; g.fillText(info.passed ? 'PASS' : 'FAIL', 877 * k, 745 * k);

  // QR code card
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(150 * k, 826 * k, 282 * k, 282 * k, 16 * k); g.fill();
  g.strokeStyle = BORDER_LIGHT; g.lineWidth = 2 * k; g.stroke();
  g.drawImage(qr, 178 * k, 847 * k, 226 * k, 226 * k);
  g.fillStyle = NAVY; g.font = `700 ${14 * k}px Arial, sans-serif`; g.fillText('SCAN TO VISIT SULAVS.COM.NP', 291 * k, 1091 * k);

  // The signature is Sulav Sapkota's brand signature, never an NIA seal.
  g.drawImage(img, 1288 * k, 925 * k, 330 * k, 100 * k, 1288 * k, 925 * k, 330 * k, 100 * k);
  g.strokeStyle = NAVY; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(1270 * k, 1046 * k); g.lineTo(1590 * k, 1046 * k); g.stroke();
  g.fillStyle = NAVY; g.font = `700 ${18 * k}px Arial, sans-serif`; g.fillText('Sulav Sapkota', 1430 * k, 1075 * k);
  g.fillStyle = INK_MUTED; g.font = `600 ${14 * k}px Arial, sans-serif`; g.fillText('Founder / CEO / Mentor', 1430 * k, 1096 * k);
  g.fillStyle = NAVY; g.font = `700 ${13 * k}px Arial, sans-serif`; g.fillText('Learn With Sulav', 1430 * k, 1116 * k);

  // Independent NIA disclaimer
  g.strokeStyle = BORDER_LIGHT; g.lineWidth = 1 * k; g.beginPath(); g.moveTo(510 * k, 1130 * k); g.lineTo(1244 * k, 1130 * k); g.stroke();
  g.fillStyle = INK_MUTED; g.font = `400 ${12 * k}px Arial, sans-serif`;
  g.fillText('This is a practice result issued by Learn With Sulav, an independent educational platform.', 877 * k, 1150 * k);
  g.fillText('It is not an NIA licence, official examination result, or endorsement by the Nepal Insurance Authority.', 877 * k, 1168 * k);
  return c;
}

export function downloadPng(c: HTMLCanvasElement, name: string) {
  c.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${name}.png`; a.click();
    URL.revokeObjectURL(a.href);
  });
}

export async function downloadPdf(c: HTMLCanvasElement, name: string) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [c.width, c.height] });
  pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, c.width, c.height);
  pdf.save(`${name}.pdf`);
}
