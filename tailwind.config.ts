import type { Config } from 'tailwindcss';

const royalBlue = '#1B538D';
const vermilion = '#E65124';
const navy = '#113459';
const soft = '#F4F7FA';
const white = '#FFFFFF';

function hexToRgb(hex: string) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16));
}

function rgbToHex(rgb: number[]) {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function mix(hex: string, target: string, weight: number) {
  const sourceRgb = hexToRgb(hex);
  const targetRgb = hexToRgb(target);
  return rgbToHex(sourceRgb.map((channel, index) => channel + (targetRgb[index] - channel) * weight));
}

function scale(base: string) {
  return {
    50: mix(base, white, 0.92),
    100: mix(base, white, 0.82),
    200: mix(base, white, 0.68),
    300: mix(base, white, 0.52),
    400: mix(base, white, 0.28),
    500: base,
    600: mix(base, navy, 0.16),
    700: mix(base, navy, 0.32),
    800: mix(base, navy, 0.52),
    900: mix(base, navy, 0.72),
  };
}

export default {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}', './lib/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        sulavs: { blue: scale(royalBlue), orange: scale(vermilion), navy: scale(navy), soft: scale(soft), white },
        brand: { DEFAULT: royalBlue, orange: vermilion, navy, soft, white },
        semantic: {
          success: scale(royalBlue)[700],
          warning: scale(vermilion)[700],
          error: scale(navy)[900],
          info: scale(royalBlue)[400],
        },
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'var(--font-noto-devanagari)', 'sans-serif'],
        devanagari: ['var(--font-noto-devanagari)', 'sans-serif'],
      },
      borderRadius: { sm: '12px', md: '16px', lg: '20px', xl: '24px' },
      spacing: { 18: '4.5rem', 22: '5.5rem', 30: '7.5rem' },
    },
  },
} satisfies Config;
