'use client';

import Image from 'next/image';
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

  const markSrc = {
    full: '/brand/01_Logo/sulavs-app-icon.svg',
    navy: '/brand/01_Logo/sulavs-mark-navy.svg',
    blue: '/brand/01_Logo/sulavs-mark-blue.svg',
    white: '/brand/01_Logo/sulavs-knockout-mark.svg',
    black: '/brand/01_Logo/sulavs-mark-black.svg',
  }[color];
  const mark = <Image src={markSrc} alt="SulavS" width={64} height={64} className="h-10 w-10 shrink-0" />;

  if (variant === 'icon') {
    return (
      <span className={`inline-flex items-center ${className}`}>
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
      <Image
        src={color === 'full' ? '/brand/01_Logo/sulavs-stacked-uploaded.png' : `/brand/01_Logo/sulavs-stacked-${color}.svg`}
        alt="SulavS"
        width={180}
        height={140}
        className={`h-auto max-w-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={color === 'full' ? '/brand/01_Logo/sulavs-horizontal-uploaded.png' : `/brand/01_Logo/sulavs-horizontal-${color}.svg`}
      alt="SulavS — सबै सेवा, एउटै भरोसायोग्य साथी"
      width={320}
      height={80}
      className={`h-auto max-w-full ${className}`}
    />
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
