import Image from 'next/image';

export type SulavSLogoVariant = 'horizontal' | 'stacked' | 'icon';
export type SulavSLogoColor = 'full' | 'white';

export function SulavSMark({ color = 'full', className }: { color?: SulavSLogoColor; className?: string }) {
  return (
    <Image
      src={color === 'white' ? '/brand/01_Logo/sulavs-knockout-mark.svg' : '/brand/01_Logo/sulavs-app-icon.svg'}
      alt="SulavS icon"
      width={64}
      height={64}
      className={className}
    />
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
  if (color === 'full' && showTagline) {
    const horizontal = variant === 'horizontal';
    return (
      <Image
        src={horizontal ? '/brand/01_Logo/sulavs-horizontal-uploaded.png' : '/brand/01_Logo/sulavs-stacked-uploaded.png'}
        alt={horizontal ? 'SulavS — सबै सेवा, एउटै भरपर्दो साथी' : 'SulavS'}
        width={horizontal ? 320 : 180}
        height={horizontal ? 80 : 140}
        className={`h-auto max-w-full ${className ?? ''}`}
      />
    );
  }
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
