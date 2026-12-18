'use client';

import { useEffect, useState } from 'react';
import { getTodayThought } from '@/lib/thought-of-the-day';
import { adToBs, getNepalDateKey } from '@/lib/nepali-date';
import { NepalFlagIcon } from './NepalFlagIcon';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  initialSize: number,
  minSize: number,
  fontFamily: string
) {
  let fontSize = initialSize;
  let lines: string[] = [];

  do {
    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    lines = wrapTextLines(ctx, text, maxWidth);
    if (lines.length <= 4) break;
    fontSize -= 2;
  } while (fontSize >= minSize);

  return { fontSize, lines };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}.`));
    image.src = src;
  });
}

function drawNepalFlag(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const scaleX = width / 24;
  const scaleY = height / 30;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.fillStyle = '#003893';
  ctx.beginPath();
  ctx.moveTo(1, 1);
  ctx.lineTo(22, 12);
  ctx.lineTo(9, 12);
  ctx.lineTo(23, 28);
  ctx.lineTo(1, 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#DC143C';
  ctx.beginPath();
  ctx.moveTo(2.6, 3.5);
  ctx.lineTo(18.2, 10.7);
  ctx.lineTo(7.1, 10.7);
  ctx.lineTo(19.6, 26.3);
  ctx.lineTo(2.6, 26.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(7.4, 8.2, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#DC143C';
  ctx.beginPath();
  ctx.arc(7.4, 7.3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(8.2, 19.8, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ThoughtOfTheDayModal({ onClose }: { onClose: () => void }) {
  const { quote } = getTodayThought();
  const bs = adToBs(getNepalDateKey());
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const createThoughtPng = async () => {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not create the banner image.');

    const [logo, founder] = await Promise.all([
      loadImage('/logo.png'),
      loadImage('/sulav-sapkota-photo.jpeg'),
    ]);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Outer deep blue background (locked #0B4F8A -> #083C6A)
      const bgGrad = ctx.createLinearGradient(0, 0, size, size);
      bgGrad.addColorStop(0, '#0B4F8A');
      bgGrad.addColorStop(1, '#083C6A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, size, size);

      // Inner card with light-top to deep-blue-bottom
      const pad = 64;
      const cardW = size - pad * 2;
      const cardH = size - pad * 2;
      const cardGrad = ctx.createLinearGradient(0, pad, 0, pad + cardH);
      cardGrad.addColorStop(0, '#FFFFFF');
      cardGrad.addColorStop(0.46, '#F4F8FC');
      cardGrad.addColorStop(0.62, '#0B4F8A');
      cardGrad.addColorStop(1, '#083C6A');

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, cardW, cardH, 28);
      ctx.fillStyle = cardGrad;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0B4F8A';
      ctx.stroke();
      ctx.restore();

      ctx.drawImage(logo, size / 2 - 195, pad + 32, 74, 74);

      // Brand header text
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0B4F8A';
      ctx.font = '800 38px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('LearnWith', size / 2 - 108, pad + 70);
      const w1 = ctx.measureText('LearnWith').width;
      ctx.fillStyle = '#E8590C';
      ctx.fillText('Sulav', size / 2 - 108 + w1, pad + 70);
      ctx.fillStyle = '#1B2A3A';
      ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('Sulavs.com.np', size / 2 - 70, pad + 102);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#475569';
      ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('info@sulavs.com.np', size / 2, pad + 134);
      ctx.fillText('WhatsApp: +977 9857053594  ·  Call: 9847303594', size / 2, pad + 160);

      // Heading (clear gap below contact lines)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0B4F8A';
      ctx.font = '900 44px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('THOUGHT OF THE DAY', size / 2, pad + 226);

      // Double wavy blue & orange accent lines (matching website modal)
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#0B4F8A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(size / 2 - 205, pad + 252);
      ctx.bezierCurveTo(size / 2 - 90, pad + 236, size / 2 + 10, pad + 268, size / 2 + 100, pad + 250);
      ctx.bezierCurveTo(size / 2 + 145, pad + 240, size / 2 + 180, pad + 246, size / 2 + 205, pad + 252);
      ctx.stroke();

      ctx.strokeStyle = '#E8590C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(size / 2 - 185, pad + 258);
      ctx.bezierCurveTo(size / 2 - 65, pad + 266, size / 2 + 30, pad + 236, size / 2 + 140, pad + 256);
      ctx.bezierCurveTo(size / 2 + 170, pad + 262, size / 2 + 188, pad + 254, size / 2 + 200, pad + 250);
      ctx.stroke();

      // English quote and author
      ctx.fillStyle = '#1B2A3A';
      const enText = `“${quote.en}”`;
      const enFit = fitTextLines(ctx, enText, cardW - 110, 32, 24, 'Georgia, "Times New Roman", serif');
      ctx.font = `700 ${enFit.fontSize}px Georgia, "Times New Roman", serif`;
      let y = pad + 328;
      for (const line of enFit.lines) {
        ctx.fillText(line, size / 2, y);
        y += enFit.fontSize * 1.42;
      }
      ctx.fillStyle = '#475569';
      ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(`— ${quote.enAuthor}`, size / 2, y + 10);

      // Star divider
      const starY = Math.max(pad + 510, y + 58);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad + 70, starY);
      ctx.lineTo(size / 2 - 28, starY);
      ctx.moveTo(size / 2 + 28, starY);
      ctx.lineTo(size - pad - 70, starY);
      ctx.stroke();
      ctx.fillStyle = '#0B4F8A';
      ctx.font = '700 28px Arial, sans-serif';
      ctx.fillText('★', size / 2, starY + 10);

      // Nepali quote and author
      ctx.fillStyle = '#FFFFFF';
      const neText = `“${quote.ne}”`;
      const neFit = fitTextLines(ctx, neText, cardW - 110, 34, 26, '"Noto Sans Devanagari", Arial, sans-serif');
      ctx.font = `700 ${neFit.fontSize}px "Noto Sans Devanagari", Arial, sans-serif`;
      let ny = starY + 86;
      for (const line of neFit.lines) {
        ctx.fillText(line, size / 2, ny);
        ny += neFit.fontSize * 1.42;
      }
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 22px "Noto Sans Devanagari", Arial, sans-serif';
      ctx.fillText(`— ${quote.neAuthor}।`, size / 2, ny + 4);

      // Footer date with Nepal flag
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '600 20px "Noto Sans Devanagari", Arial, sans-serif';
      const dateWidth = ctx.measureText(bs.formattedBsNe).width;
      const flagWidth = 26;
      const flagHeight = 32;
      const dateY = pad + cardH - 28;
      drawNepalFlag(ctx, size / 2 - dateWidth / 2 - flagWidth - 10, dateY - 26, flagWidth, flagHeight);
      ctx.fillText(bs.formattedBsNe, size / 2 + 10, dateY);

      // Founder identity (sharp center-cropped circle)
      const avatarR = 40;
      const avatarCx = size / 2 - 122;
      const avatarCy = pad + cardH - 104;
      const srcSide = Math.min(founder.naturalWidth || founder.width, founder.naturalHeight || founder.height);
      const srcX = ((founder.naturalWidth || founder.width) - srcSide) / 2;
      const srcY = ((founder.naturalHeight || founder.height) - srcSide) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(founder, srcX, srcY, srcSide, srcSide, avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
      ctx.restore();
      ctx.strokeStyle = '#E8590C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarR + 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('Sulav Sapkota', avatarCx + avatarR + 16, avatarCy - 2);
      ctx.fillStyle = 'rgba(226,232,240,0.92)';
      ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('Founder, LearnWithSulav', avatarCx + avatarR + 16, avatarCy + 24);

      return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Could not create the banner PNG.'));
        }, 'image/png');
      });
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const blob = await createThoughtPng();
      const link = document.createElement('a');
      link.download = `LearnWithSulav-Thought-${bs.formattedBs}.png`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
    } finally {
      setDownloading(false);
    }
  };

  const handleSharePng = async () => {
    setSharing(true);
    try {
      const blob = await createThoughtPng();
      const file = new File([blob], `LearnWithSulav-Thought-${bs.formattedBs}.png`, {
        type: 'image/png',
      });
      const shareData = {
        files: [file],
        title: 'Thought of the Day · LearnWithSulav',
        text: `“${quote.en}” - ${quote.enAuthor}\n\n“${quote.ne}” - ${quote.neAuthor}\n\nhttps://www.sulavs.com.np`,
      };

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData);
        return;
      }

      const link = document.createElement('a');
      link.download = file.name;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
      window.open(`https://wa.me/?text=${whatsappText}`, '_blank', 'noopener,noreferrer');
    } finally {
      setSharing(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `*THOUGHT OF THE DAY · LearnWithSulav*\n\n“${quote.en}” - ${quote.enAuthor}\n\n“${quote.ne}” - ${quote.neAuthor}\n\nhttps://www.sulavs.com.np`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Thought of the Day"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[520px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Outer deep blue square frame */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B4F8A] to-[#083C6A] p-4 shadow-2xl sm:p-6">
          {/* Soft subtle glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#0B4F8A]/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-[#E8590C]/20 blur-3xl"
          />

          {/* Close button in LearnWithSulav brand orange */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Thought of the Day"
            className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#E8590C] text-xl font-extrabold text-white shadow-md ring-2 ring-white/85 transition hover:bg-[#CF4E0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4F8A] cursor-pointer"
          >
            ×
          </button>

          {/* Brand-bordered inner card */}
          <div
            className="relative overflow-hidden rounded-2xl border-2 border-[#0B4F8A] shadow-inner"
            style={{
              background:
                'linear-gradient(180deg, #FFFFFF 0%, #F4F8FC 45%, #0B4F8A 63%, #083C6A 100%)',
            }}
          >
            {/* Upper Light Section */}
            <div className="px-6 pt-6 pb-5 text-center sm:px-8">
              {/* Brand Header */}
              <div className="flex items-center justify-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="LearnWithSulav logo"
                  className="h-11 w-11 object-contain"
                />
                <div className="text-left leading-tight">
                  <p className="text-xl font-extrabold tracking-tight text-[#0B4F8A]">
                    LearnWith<span className="text-[#E8590C]">Sulav</span>
                  </p>
                  <p className="text-xs font-bold text-[#1B2A3A]">Sulavs.com.np</p>
                  <p className="mt-1 text-[10px] font-semibold text-slate-600">info@sulavs.com.np</p>
                  <p className="text-[10px] font-semibold text-slate-600">
                    WhatsApp: +977 9857053594 <span aria-hidden="true">·</span> Call: 9847303594
                  </p>
                </div>
              </div>

              {/* Heading */}
              <h2 className="mt-4 text-2xl font-black tracking-wide text-[#0B4F8A] sm:text-[1.7rem]">
                THOUGHT OF THE DAY
              </h2>

              {/* Wavy Blue & Orange SVG Divider */}
              <div className="mx-auto mt-1.5 w-60">
                <svg viewBox="0 0 260 22" className="h-5 w-full" aria-hidden="true">
                  <path
                    d="M6 12 C 65 2, 115 22, 175 10 C 205 4, 235 8, 254 12"
                    fill="none"
                    stroke="#0B4F8A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 15 C 85 20, 140 2, 210 14 C 228 17, 242 13, 250 10"
                    fill="none"
                    stroke="#E8590C"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* English Quote */}
              <p className="mt-4 font-serif text-base font-bold leading-relaxed text-[#1B2A3A] sm:text-lg">
                “{quote.en}”
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-700">— {quote.enAuthor}</p>
            </div>

            {/* Middle Star Divider */}
            <div className="relative flex items-center justify-center px-8 py-1">
              <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#0B4F8A]/50 to-[#0B4F8A]/80" />
              <span className="mx-3 text-base font-bold text-[#0B4F8A]" aria-hidden="true">
                ★
              </span>
              <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#0B4F8A]/50 to-[#0B4F8A]/80" />
            </div>

            {/* Lower Rich Deep Blue Section (Nepali Translation) */}
            <div className="px-6 pt-5 pb-6 text-center text-white sm:px-8">
              <p className="text-lg font-bold leading-relaxed tracking-wide text-white drop-shadow-xs sm:text-xl">
                “{quote.ne}”
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-200">— {quote.neAuthor}।</p>

              {/* Founder identity */}
              <div className="mt-5 flex items-center justify-center gap-3 border-t border-white/20 pt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sulav-sapkota-photo.jpeg"
                  alt="Sulav Sapkota"
                  className="h-12 w-12 rounded-full border-2 border-[#E8590C] object-cover"
                />
                <div className="text-left leading-tight">
                  <p className="text-sm font-bold text-white">Sulav Sapkota</p>
                  <p className="text-xs font-medium text-slate-200">Founder, LearnWithSulav</p>
                </div>
              </div>

              <p className="mt-3 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-blue-100">
                <NepalFlagIcon className="inline-block h-3.5 w-3" />
                <span>{bs.formattedBsNe}</span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              className="rounded-lg bg-[#E8590C] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#CF4E0A] disabled:opacity-50 cursor-pointer"
            >
              {downloading ? 'Preparing PNG...' : '⬇ Download Square PNG'}
            </button>
            <button
              type="button"
              onClick={handleSharePng}
              disabled={sharing}
              className="rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              {sharing ? 'Preparing share...' : 'Share on WhatsApp ↗'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
