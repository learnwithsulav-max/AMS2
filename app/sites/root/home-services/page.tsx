import type { Metadata } from 'next';
import { createClient } from '@/utils/supabase/server';
import { HomeServicesMarketplace } from '@/components/marketplace/HomeServicesMarketplace';

export const metadata: Metadata = {
  title: 'Home Maintenance | SulavS',
  description: 'Book trusted electricians, plumbers and appliance repair professionals around Bhairahawa and Butwal.',
};

export default async function HomeServicesPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: items }, { data: areas }] = await Promise.all([
    supabase.from('service_categories').select('id,name_en,name_np,slug,description,status,sort_order').eq('status', 'ACTIVE').order('sort_order'),
    supabase.from('service_items').select('id,category_id,title,base_price,price_display,warranty_days').eq('is_active', true).order('title'),
    supabase.from('service_areas').select('id,area_name,zone,visit_fee,sort_order').eq('is_active', true).order('sort_order'),
  ]);

  return (
    <HomeServicesMarketplace
      categories={categories || []}
      items={items || []}
      areas={areas || []}
      databaseReady={Boolean(categories && items && areas)}
    />
  );
}
