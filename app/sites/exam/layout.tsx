import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Exam Practice Portal | Learn With Sulav',
  description: 'Timed 50-question insurance licensing exam practice with instant results and certificates.',
  openGraph: {
    title: 'Exam Practice Portal | Learn With Sulav',
    description: 'Timed 50-question insurance licensing exam practice with instant results and certificates.',
    images: [{ url: '/logo.png', alt: 'Learn With Sulav logo' }],
  },
};

export default function ExamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
