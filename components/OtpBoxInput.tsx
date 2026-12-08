'use client';

import { useEffect, useRef, useState } from 'react';
import { cx } from './ui';

function extractSixDigits(raw: string): string {
  const exact = raw.match(/\b(\d{6})\b/);
  if (exact?.[1]) return exact[1];
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 6 ? digits.slice(0, 6) : digits;
}

export function OtpBoxInput({
  value,
  onChange,
  label = '6-Digit Verification Code',
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [pasteHint, setPasteHint] = useState('');

  // Android Chrome WebOTP API listener for automatic SMS detection
  useEffect(() => {
    if (disabled || typeof window === 'undefined' || !('OTPCredential' in window)) return;
    const ac = new AbortController();
    (navigator.credentials as any)
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((otp: any) => {
        const extracted = extractSixDigits(String(otp?.code || ''));
        if (extracted.length === 6) {
          onChange(extracted);
          setPasteHint('SMS OTP auto-filled!');
        }
      })
      .catch(() => {
        // Silently ignore abort or unsupported browser error
      });
    return () => ac.abort();
  }, [disabled, onChange]);

  const chars = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const setDigitAt = (index: number, digit: string) => {
    const next = [...chars];
    next[index] = digit;
    onChange(next.join(''));
  };

  const handleChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length > 1) {
      const six = extractSixDigits(digits);
      onChange(six);
      inputsRef.current[Math.min(5, six.length - 1)]?.focus();
      return;
    }
    setDigitAt(index, digits);
    if (digits && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !chars[index] && index > 0) {
      setDigitAt(index - 1, '');
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text');
    const six = extractSixDigits(text);
    if (six.length > 0) {
      onChange(six);
      setPasteHint(six.length === 6 ? '6-digit code pasted!' : '');
      inputsRef.current[Math.min(5, six.length - 1)]?.focus();
    }
  };

  const handleClipboardButton = async () => {
    setPasteHint('');
    try {
      const text = await navigator.clipboard.readText();
      const six = extractSixDigits(text);
      if (six.length === 6) {
        onChange(six);
        setPasteHint('Copied OTP filled!');
        inputsRef.current[5]?.focus();
      } else {
        setPasteHint('No 6-digit OTP found in clipboard.');
      }
    } catch {
      setPasteHint('Please tap the first box and paste directly.');
      inputsRef.current[0]?.focus();
    }
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => void handleClipboardButton()}
          className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#0A4F8A] transition hover:bg-blue-100 cursor-pointer disabled:opacity-50"
        >
          📋 Paste Copied OTP
        </button>
      </div>

      <div className="flex items-center justify-between gap-1.5 sm:gap-2.5">
        {chars.map((char, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`OTP digit ${index + 1}`}
            maxLength={6}
            disabled={disabled}
            value={char}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cx(
              'h-12 w-full max-w-[48px] rounded-xl border-2 bg-white text-center text-lg font-extrabold text-[#0A4F8A] outline-none transition tabular-nums',
              char
                ? 'border-[#F15A24] bg-orange-50/30'
                : 'border-slate-300 focus:border-[#0A4F8A] focus:ring-2 focus:ring-[#0A4F8A]/20'
            )}
          />
        ))}
      </div>

      {pasteHint && (
        <p className="text-xs font-medium text-emerald-700" role="status">
          {pasteHint}
        </p>
      )}
    </div>
  );
}
