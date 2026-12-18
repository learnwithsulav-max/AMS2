import type { SVGProps } from 'react';

type SubBrandIconProps = SVGProps<SVGSVGElement>;

export function LearnWithSulavIcon(props: SubBrandIconProps) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Learn With Sulav" {...props}>
      <path d="M32 5 55 15v16c0 14-9 23-23 28C18 54 9 45 9 31V15z" fill="#113459" />
      <path d="M32 18c-7-4-13-4-18-2v20c7-2 13 0 18 4 5-4 11-6 18-4V16c-5-2-11-2-18 2z" fill="#FFFFFF" />
      <path d="M32 18v22M14 36c6-1 12 1 18 4M50 36c-6-1-12 1-18 4" fill="none" stroke="#1B538D" strokeWidth="2" />
      <path d="m32 5 5 8h-10z" fill="#E65124" />
    </svg>
  );
}

export function AgentIcon(props: SubBrandIconProps) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Agent" {...props}>
      <circle cx="32" cy="32" r="27" fill="#113459" />
      <circle cx="32" cy="24" r="9" fill="#FFFFFF" />
      <path d="M16 51c2-10 8-15 16-15s14 5 16 15" fill="#FFFFFF" />
      <circle cx="52" cy="12" r="5" fill="#E65124" />
    </svg>
  );
}

export function PortalIcon(props: SubBrandIconProps) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Portal" {...props}>
      <rect x="8" y="8" width="48" height="48" rx="12" fill="#113459" />
      <path d="M20 44V20h24v24M20 20l24 24M44 20 20 44" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      <circle cx="52" cy="12" r="5" fill="#E65124" />
    </svg>
  );
}

export function StoreIcon(props: SubBrandIconProps) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Store" {...props}>
      <path d="M10 27h44l-5-13H15z" fill="#113459" />
      <path d="M14 27v27h36V27M24 54V39h16v15" fill="#1B538D" />
      <circle cx="52" cy="12" r="5" fill="#E65124" />
    </svg>
  );
}
