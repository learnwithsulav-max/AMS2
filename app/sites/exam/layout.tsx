import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NIA Insurance Agent Exam Practice | Free Mock & Full Test',
  description: 'Try a free 10-question Nepal insurance agent mock, then prepare with timed 50-question licensing exam practice and certificates.',
  alternates: { canonical: '/exam' },
  keywords: ['NIA agent exam', 'insurance agent mock test Nepal', 'बीमा अभिकर्ता परीक्षा', 'insurance licensing exam Nepal'],
  openGraph: {
    title: 'NIA Insurance Agent Exam Practice | Learn With Sulav',
    description: 'Start with a free mock or take a timed 50-question Nepal insurance licensing exam practice.',
    images: [{ url: '/logo.png', alt: 'Learn With Sulav logo' }],
  },
};

export default function ExamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
