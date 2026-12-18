import type { SVGProps } from 'react';

export type CategoryIconName =
  | 'insurance' | 'government' | 'real-estate' | 'household' | 'grocery'
  | 'travel' | 'technology' | 'education' | 'automobile' | 'agriculture'
  | 'nri' | 'b2b' | 'printing' | 'security';

const iconPaths: Record<CategoryIconName, string[]> = {
  insurance: ['M12 3 20 6v5c0 5.5-3.2 8.8-8 10-4.8-1.2-8-4.5-8-10V6z', 'M8 12h8M12 8v8'],
  government: ['M3 21h18M5 9h14M12 3l9 6H3z', 'M6 9v8M12 9v8M18 9v8'],
  'real-estate': ['M3 11 12 4l9 7', 'M5 10v11h14V10M9 21v-7h6v7'],
  household: ['M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5z', 'M18 3l3 3-3 3-3-3z'],
  grocery: ['M3 9h18l-2 12H5z', 'M8 9c0-4 8-4 8 0'],
  travel: ['M21 16v-2l-8-5V4.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V17l-2 1.5V20l3.5-1 3.5 1v-1.5L13 17v-3.5z'],
  technology: ['M6 6h12v12H6z', 'M9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4'],
  education: ['M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2z', 'M12 7v13'],
  automobile: ['M5 16l2-6h10l2 6', 'M3 16h18v4H3zM7 20v2M17 20v2M7 13h10'],
  agriculture: ['M12 21V8', 'M12 8C8 8 5 5 5 2c4 0 7 2 7 6zM12 12c4 0 7-3 7-6-4 0-7 2-7 6z'],
  nri: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  b2b: ['M3 7h18v13H3z', 'M9 7V4h6v3M3 12h18M12 10v4'],
  printing: ['M6 9V3h12v6', 'M6 18H3v-7h18v7h-3M6 14h12v7H6z'],
  security: ['M12 3 20 6v5c0 5.5-3.2 8.8-8 10-4.8-1.2-8-4.5-8-10V6z', 'M12 8v5M12 16h.01'],
};

export function CategoryIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: CategoryIconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {iconPaths[name].map((path, index) => <path d={path} key={index} />)}
    </svg>
  );
}
