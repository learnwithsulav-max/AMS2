import type { Metadata } from 'next';
import { SulavSHub } from '@/components/sulavs-hub/SulavSHub';

export const metadata: Metadata = {
  title: 'SulavS | Everything You Need, One Digital Hub',
  description: 'Trusted Nepali services for households, professionals, businesses and NRNs.',
};

export default function SulavSHubPage() {
  return <SulavSHub />;
}
