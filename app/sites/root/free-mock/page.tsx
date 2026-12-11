import type { Metadata } from 'next';
import { Shell } from '@/components/Shell';
import { FreeMock } from '@/components/exam/FreeMock';

export const metadata: Metadata = {
  title: 'Free Insurance Agent Mock Test Nepal | 10 Questions',
  description: 'Take a free 10-question Nepal insurance agent mock test with a timer, instant score, topic analysis and answer explanations.',
  alternates: { canonical: '/free-mock' },
  keywords: ['NIA agent exam', 'insurance agent mock test Nepal', 'free insurance exam practice', 'बीमा अभिकर्ता परीक्षा'],
};

export default function FreeMockPage() {
  return (
    <Shell site="root">
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 py-10 sm:py-14">
        <FreeMock />
      </section>
    </Shell>
  );
}
