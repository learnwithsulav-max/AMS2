'use client';

import React from 'react';

export type LogoVariant = 'horizontal' | 'stacked' | 'icon' | 'wordmark';
export type LogoColorway = 'full' | 'navy' | 'blue' | 'white' | 'black';

export function SulavSLogo({
  variant = 'horizontal',
  color = 'full',
  className = '',
}: {
  variant?: LogoVariant;
  color?: LogoColorway;
  className?: string;
}) {
  const palette = {
    full: { body: '#1B538D', node: '#E65124', text: '#113459', sub: '#1B538D' },
    navy: { body: '#113459', node: '#113459', text: '#113459', sub: '#113459' },
    blue: { body: '#1B538D', node: '#1B538D', text: '#1B538D', sub: '#1B538D' },
    white: { body: '#FFFFFF', node: '#FFFFFF', text: '#FFFFFF', sub: '#F4F7FA' },
    black: { body: '#000000', node: '#000000', text: '#000000', sub: '#000000' },
  }[color];

  const mark = (
    <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0" aria-hidden="true">
      {/* Geometric S-hub / compass paths converging at center */}
      <path
        d="M44 14H24C17.4 14 12 19.4 12 26C12 31.6 16.2 35.8 22.5 36.8L41.5 39.8C45.2 40.4 47.5 42.6 47.5 45.5C47.5 49 44.6 51.5 40.5 51.5H18"
        fill="none"
        stroke={palette.body}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="16" y1="32" x2="24" y2="32" stroke={palette.body} strokeWidth="4" strokeLinecap="round" />
      <line x1="40" y1="32" x2="48" y2="32" stroke={palette.body} strokeWidth="4" strokeLinecap="round" />
      {/* Single Orange Hub Node */}
      <circle cx="32" cy="32" r="5.5" fill={palette.node} />
    </svg>
  );

  if (variant === 'icon') {
    return (
      <span className={`inline-flex items-center ${className}`} aria-label="SulavS">
        {mark}
      </span>
    );
  }

  if (variant === 'wordmark') {
    return (
      <span
        className={`inline-flex items-baseline font-extrabold tracking-tight text-2xl ${className}`}
        style={{ color: palette.text }}
      >
        Sulav<span style={{ color: palette.node }}>S</span>
      </span>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center gap-2 text-center ${className}`}>
        {mark}
        <span className="text-xl font-extrabold tracking-tight" style={{ color: palette.text }}>
          Sulav<span style={{ color: palette.node }}>S</span>
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {mark}
      <div className="leading-none">
        <span className="block text-xl font-extrabold tracking-tight" style={{ color: palette.text }}>
          Sulav<span style={{ color: palette.node }}>S</span>
        </span>
        <span className="mt-0.5 block text-[11px] font-semibold tracking-wide" style={{ color: palette.sub }}>
          sulavs.com.np
        </span>
      </div>
    </div>
  );
}

export function BrandButton({
  variant = 'primary',
  children,
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
}) {
  const styles = {
    primary: 'bg-[#E65124] text-white hover:bg-[#C94119] focus-visible:outline-[#113459]',
    secondary: 'bg-[#1B538D] text-white hover:bg-[#113459] focus-visible:outline-[#E65124]',
    ghost: 'border border-[#1B538D]/30 bg-white text-[#113459] hover:bg-[#F4F7FA] focus-visible:outline-[#1B538D]',
  }[variant];

  return (
    <button
      {...props}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function BrandBadge({
  children,
  tone = 'blue',
}: {
  children: React.ReactNode;
  tone?: 'blue' | 'navy' | 'orange';
}) {
  const cls = {
    blue: 'bg-[#1B538D]/10 text-[#1B538D] border-[#1B538D]/20',
    navy: 'bg-[#113459] text-white border-[#113459]',
    orange: 'bg-[#E65124] text-white border-[#E65124]',
  }[tone];

  return (
    <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${cls}`}>
      {children}
    </span>
  );
}

export function ServiceCard({
  title,
  nepTitle,
  description,
  icon,
}: {
  title: string;
  nepTitle: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#1B538D]/15 bg-white p-5 transition hover:border-[#1B538D]/40">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F7FA] text-[#1B538D]">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold text-[#113459]">{title}</h3>
      <p className="mt-0.5 text-sm font-semibold text-[#1B538D]">{nepTitle}</p>
      <p className="mt-2 text-sm leading-relaxed text-[#113459]/80">{description}</p>
    </div>
  );
}
