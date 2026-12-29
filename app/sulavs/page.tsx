import type { Metadata } from 'next';
import { SulavSHub } from '@/components/sulavs-hub/SulavSHub';
import { HUB_CATEGORY_SLUGS, type HubServiceStatusMap } from '@/lib/sulavs-hub';
import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'SulavS | Everything You Need, One Digital Hub',
  description: 'Trusted Nepali services for households, professionals, businesses and NRNs.',
};

export default async function SulavSHubPage() {
  let availabilityBySlug: HubServiceStatusMap = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('service_categories')
      .select('slug,status')
      .in('slug', HUB_CATEGORY_SLUGS);

    if (!error && data) {
      availabilityBySlug = Object.fromEntries(data.map(({ slug, status }) => [slug, status]));
    }
  } catch {
    availabilityBySlug = null;
  }

  return <SulavSHub availabilityBySlug={availabilityBySlug} />;
}
