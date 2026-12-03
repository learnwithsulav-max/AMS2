'use client';

import type { ReactNode } from 'react';
import { findInsuranceCompany } from '@/lib/nepali-companies';
import { cx } from './ui';

export function CompanyBadge({
  company,
  size = 'sm',
  className,
}: {
  company?: string | null;
  size?: 'sm' | 'md';
  className?: string;
}) {
  if (!company) return <span className="text-slate-400">—</span>;
  const match = findInsuranceCompany(company);
  const imgSize = size === 'md' ? 'h-7 w-7' : 'h-5 w-5';

  return (
    <span className={cx('inline-flex items-center gap-2', className)}>
      {match?.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={match.logo}
          alt={match.shortName}
          className={cx(
            imgSize,
            'shrink-0 rounded bg-white object-contain p-0.5 ring-1 ring-slate-200'
          )}
          loading="lazy"
        />
      )}
      <span className="font-medium text-slate-800">{company}</span>
    </span>
  );
}

export function CompanyLogoPreview({
  company,
  className,
}: {
  company?: string | null;
  className?: string;
}) {
  const match = findInsuranceCompany(company);
  if (!match?.logo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={match.logo}
      alt={match.shortName}
      className={cx(
        'h-8 w-8 shrink-0 rounded-md border border-slate-200 bg-white object-contain p-0.5',
        className
      )}
    />
  );
}

export function CompanySelectRow({
  company,
  children,
}: {
  company?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <CompanyLogoPreview company={company} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
