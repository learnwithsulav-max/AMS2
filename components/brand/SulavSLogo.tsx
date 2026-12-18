import type { SVGProps } from 'react';

export type SulavSLogoVariant = 'horizontal' | 'stacked' | 'icon';
export type SulavSLogoColor = 'full' | 'white';

export function SulavSMark({ color = 'full', ...props }: SVGProps<SVGSVGElement> & { color?: SulavSLogoColor }) {
  const white = color === 'white';
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="SulavS Icon" {...props}>
      {white ? (
        <>
          <path d="M46 18 C46 15.5 40 11 32 11 C23.5 11 17 16.5 17 24 C17 29.5 21 32.5 27 34.2 L29 34.8 C24.5 33 23 30 23 25.5 C23 20.5 27 17 32 17 C36.5 17 40 19 40 21 H46 Z" fill="#FFFFFF" />
          <path d="M18 43 C18 48.5 24 53 32 53 C40.5 53 47 47.5 47 40 C47 34.5 43 31.5 37 29.8 L35 29.2 C39.5 31 41 34 41 38.5 C41 43.5 37 47 32 47 C27.5 47 24 45 24 43 H18 Z" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="6" fill="#E65124" />
        </>
      ) : (
        <>
          <rect width="64" height="64" rx="16" fill="#113459" />
          <path d="M46 21 C46 15.5 40 11 32 11 C23.5 11 17 16.5 17 24 C17 29.5 21 32.5 27 34.2 L29 34.8 C24.5 33 23 30 23 25.5 C23 20.5 27 17 32 17 C36.5 17 40 19 40 21 H46 Z" fill="#FFFFFF" />
          <path d="M18 43 C18 48.5 24 53 32 53 C40.5 53 47 47.5 47 40 C47 34.5 43 31.5 37 29.8 L35 29.2 C39.5 31 41 34 41 38.5 C41 43.5 37 47 32 47 C27.5 47 24 45 24 43 H18 Z" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="6" fill="#E65124" />
        </>
      )}
    </svg>
  );
}

export function SulavSLogo({
  variant = 'horizontal',
  color = 'full',
  className,
  showTagline = true,
}: {
  variant?: SulavSLogoVariant;
  color?: SulavSLogoColor;
  className?: string;
  showTagline?: boolean;
}) {
  const white = color === 'white';
  if (variant === 'icon') return <SulavSMark color={color} className={className} />;
  if (variant === 'stacked') {
    return (
      <svg viewBox="0 0 180 140" role="img" aria-label="SulavS Stacked Logo" className={className}>
        <g transform="translate(58, 10)">
          <path d="M50 18 C50 10.268 42.836 4 32 4 C20.954 4 12 12.059 12 22 C12 28.5 16.5 32.5 23.5 34.8 L28 36.2 C22.5 33.8 20 29.8 20 24.5 C20 17.596 25.373 12 32 12 C38.627 12 42 15.5 42 18 H50 Z" fill={white ? '#FFFFFF' : '#1B538D'} />
          <path d="M14 46 C14 53.732 21.164 60 32 60 C43.046 60 52 51.941 52 42 C52 35.5 47.5 31.5 40.5 29.2 L36 27.8 C41.5 30.2 44 34.2 44 39.5 C44 46.404 38.627 52 32 52 C25.373 52 22 48.5 22 46 H14 Z" fill={white ? '#FFFFFF' : '#113459'} />
          <circle cx="32" cy="32" r="6.5" fill="#E65124" />
        </g>
        <text x="90" y="106" textAnchor="middle" fontFamily="Poppins, Inter, sans-serif" fontSize="34" fontWeight="700" letterSpacing="-0.03em">
          <tspan fill={white ? '#FFFFFF' : '#113459'}>Sulav</tspan><tspan fill="#E65124">S</tspan>
        </text>
        {showTagline && <text x="90" y="126" textAnchor="middle" fontFamily="Noto Sans Devanagari, sans-serif" fontSize="11" fontWeight="500" fill={white ? '#FFFFFF' : '#1B538D'}>सबै सेवा, एउटै भरपर्दो साथी</text>}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 80" role="img" aria-label="SulavS — सबै सेवा, एउटै भरपर्दो साथी" className={className}>
      <g transform="translate(8, 8)">
        <path d="M50 18 C50 10.268 42.836 4 32 4 C20.954 4 12 12.059 12 22 C12 28.5 16.5 32.5 23.5 34.8 L28 36.2 C22.5 33.8 20 29.8 20 24.5 C20 17.596 25.373 12 32 12 C38.627 12 42 15.5 42 18 H50 Z" fill={white ? '#FFFFFF' : '#1B538D'} />
        <path d="M14 46 C14 53.732 21.164 60 32 60 C43.046 60 52 51.941 52 42 C52 35.5 47.5 31.5 40.5 29.2 L36 27.8 C41.5 30.2 44 34.2 44 39.5 C44 46.404 38.627 52 32 52 C25.373 52 22 48.5 22 46 H14 Z" fill={white ? '#FFFFFF' : '#113459'} />
        <circle cx="32" cy="32" r="6.5" fill="#E65124" />
      </g>
      <text x="84" y="47" fontFamily="Poppins, Inter, sans-serif" fontSize="38" fontWeight="700" letterSpacing="-0.03em">
        <tspan fill={white ? '#FFFFFF' : '#113459'}>Sulav</tspan><tspan fill="#E65124">S</tspan>
      </text>
      {showTagline && <text x="85" y="64" fontFamily="Noto Sans Devanagari, sans-serif" fontSize="11.5" fontWeight="500" fill={white ? '#FFFFFF' : '#1B538D'}>सबै सेवा, एउटै भरपर्दो साथी</text>}
    </svg>
  );
}
