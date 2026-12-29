import { VendorWorkspace } from '@/components/marketplace/VendorWorkspace';
import { requireMarketplaceProfile } from '@/lib/sulavs-marketplace';

export default async function VendorDashboardPage() {
  const { supabase, profile } = await requireMarketplaceProfile('VENDOR');
  const { data: vendor } = await supabase.from('vendor_profiles')
    .select('kyc_status,is_online,wallet_balance,rating_avg,category_ids,covered_area_ids')
    .eq('user_id', profile.id)
    .maybeSingle();
  const [{ data: pending }, { data: assigned }] = await Promise.all([
    vendor?.kyc_status === 'APPROVED' && vendor.is_online
      ? supabase.from('bookings').select('*').eq('status', 'PENDING').order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase.from('bookings').select('*').eq('vendor_id', profile.id).in('status', ['ASSIGNED', 'IN_PROGRESS']).order('created_at', { ascending: false }),
  ]);
  const [{ data: serviceCategories }, { data: serviceAreas }] = await Promise.all([
    supabase.from('service_categories').select('id,name_en,name_np').eq('status', 'ACTIVE').order('sort_order'),
    supabase.from('service_areas').select('id,area_name,zone').eq('is_active', true).order('sort_order'),
  ]);
  const jobs = [...(pending || []), ...(assigned || [])];
  const categoryIds = [...new Set(jobs.map((job) => job.category_id))];
  const itemIds = [...new Set(jobs.map((job) => job.service_item_id))];
  const areaIds = [...new Set(jobs.map((job) => job.area_id))];
  const [{ data: categories }, { data: items }, { data: areas }] = await Promise.all([
    categoryIds.length ? supabase.from('service_categories').select('id,name_en').in('id', categoryIds) : Promise.resolve({ data: [] }),
    itemIds.length ? supabase.from('service_items').select('id,title').in('id', itemIds) : Promise.resolve({ data: [] }),
    areaIds.length ? supabase.from('service_areas').select('id,area_name').in('id', areaIds) : Promise.resolve({ data: [] }),
  ]);
  const categoryNames = new Map((categories || []).map((entry) => [entry.id, entry.name_en]));
  const itemNames = new Map((items || []).map((entry) => [entry.id, entry.title]));
  const areaNames = new Map((areas || []).map((entry) => [entry.id, entry.area_name]));
  const normalizeJob = (job: (typeof jobs)[number]) => ({
    id: job.id,
    booking_code: job.booking_code,
    status: job.status,
    area_name: areaNames.get(job.area_id) || 'Service area',
    service_title: itemNames.get(job.service_item_id) || categoryNames.get(job.category_id) || 'Home service',
    preferred_slot: job.preferred_slot,
    landmark_address: job.landmark_address,
    estimated_labor_cost: job.estimated_labor_cost,
  });

  return (
    <VendorWorkspace
      vendor={vendor}
      categories={serviceCategories || []}
      areas={serviceAreas || []}
      pendingJobs={(pending || []).map(normalizeJob)}
      assignedJobs={(assigned || []).map(normalizeJob)}
    />
  );
}
