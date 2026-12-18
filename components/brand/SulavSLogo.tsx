import type { SVGProps } from 'react';

export type SulavSLogoVariant = 'horizontal' | 'stacked' | 'icon' | 'wordmark';
export type SulavSLogoColor = 'full' | 'navy' | 'blue' | 'white' | 'black';

const colors = {
  full: { body: '#1B538D', navy: '#113459', orange: '#E65124' },
  navy: { body: '#113459', navy: '#113459', orange: '#113459' },
  blue: { body: '#1B538D', navy: '#1B538D', orange: '#1B538D' },
  white: { body: '#FFFFFF', navy: '#FFFFFF', orange: '#FFFFFF' },
  black: { body: '#111111', navy: '#111111', orange: '#111111' },
};

export function SulavSMark({ color = 'full', ...props }: SVGProps<SVGSVGElement> & { color?: SulavSLogoColor }) {
  const palette = colors[color];
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="SulavS" {...props}>
      <path d="M16 15h32v10H26v5l20 4v15H16V39h22v-5l-22-4z" fill={palette.body} />
      <circle cx="51" cy="13" r="6" fill={palette.orange} />
      <path d="M13 51h38" fill="none" stroke={palette.navy} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SulavSLogo({
  variant = 'horizontal',
  color = 'full',
  className,
}: {
  variant?: SulavSLogoVariant;
  color?: SulavSLogoColor;
  className?: string;
}) {
  const palette = colors[color];
  if (variant === 'icon') return <SulavSMark color={color} className={className} />;
  if (variant === 'stacked') {
    return (
      <svg viewBox="0 0 280 190" role="img" aria-label="SulavS" className={className}>
        <MarkShape palette={palette} x={108} y={12} />
        <text x="140" y="154" textAnchor="middle" fill={palette.navy} fontFamily="Poppins, sans-serif" fontSize="44" fontWeight="700" letterSpacing="-1">SulavS</text>
      </svg>
    );
  }
  if (variant === 'wordmark') {
    return (
      <svg viewBox="0 0 260 72" role="img" aria-label="SulavS" className={className}>
        <text x="8" y="56" fill={palette.navy} fontFamily="Poppins, sans-serif" fontSize="50" fontWeight="700" letterSpacing="-2">SulavS</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 330 72" role="img" aria-label="SulavS" className={className}>
      <MarkShape palette={palette} x={4} y={4} />
      <text x="76" y="56" fill={palette.navy} fontFamily="Poppins, sans-serif" fontSize="50" fontWeight="700" letterSpacing="-2">SulavS</text>
    </svg>
  );
}

function MarkShape({ palette, x, y }: { palette: (typeof colors)[SulavSLogoColor]; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M16 15h32v10H26v5l20 4v15H16V39h22v-5l-22-4z" fill={palette.body} />
      <circle cx="51" cy="13" r="6" fill={palette.orange} />
      <path d="M13 51h38" fill="none" stroke={palette.navy} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
