import type { Metadata } from 'next';
import { AdminWorkspace } from '@/components/marketplace/AdminWorkspace';
import { requireMarketplaceProfile } from '@/lib/sulavs-marketplace';

export const metadata: Metadata = {
  title: 'Marketplace Admin | SulavS',
  description: 'Manage SulavS home-service categories, service areas, vendors and bookings.',
};

export default async function MarketplaceAdminPage() {
  const { supabase } = await requireMarketplaceProfile('ADMIN');
  const [
    { data: categories },
    { data: areas },
    { data: vendorRows },
    { data: bookingRows },
    { data: topupRows },
  ] = await Promise.all([
    supabase.from('service_categories').select('id,name_en,name_np,status').order('sort_order'),
    supabase.from('service_areas').select('id,area_name,zone,is_active').order('sort_order'),
    supabase.from('vendor_profiles').select('user_id,kyc_status,wallet_balance,is_online').order('user_id'),
    supabase.from('bookings').select('id,booking_code,status,customer_id,service_item_id,created_at').order('created_at', { ascending: false }).limit(100),
    supabase.from('wallet_transactions').select('id,vendor_id,amount,payment_method,status,created_at').eq('type', 'CREDIT_TOPUP').eq('status', 'PENDING').order('created_at', { ascending: false }).limit(100),
  ]);
  const rows = bookingRows || [];
  const itemIds = [...new Set(rows.map((row) => row.service_item_id))];
  const peopleIds = [...new Set([
    ...(vendorRows || []).map((row) => row.user_id),
    ...rows.map((row) => row.customer_id),
    ...(topupRows || []).map((row) => row.vendor_id),
  ])];
  const [{ data: people }, { data: items }] = await Promise.all([
    peopleIds.length ? supabase.from('profiles').select('id,full_name,phone').in('id', peopleIds) : Promise.resolve({ data: [] }),
    itemIds.length ? supabase.from('service_items').select('id,title').in('id', itemIds) : Promise.resolve({ data: [] }),
  ]);
  const peopleById = new Map((people || []).map((person) => [person.id, person]));
  const itemNames = new Map((items || []).map((item) => [item.id, item.title]));
  const vendors = (vendorRows || []).map((vendor) => {
    const person = peopleById.get(vendor.user_id);
    return {
      user_id: vendor.user_id,
      full_name: person?.full_name || '',
      phone: person?.phone || null,
      kyc_status: vendor.kyc_status,
      wallet_balance: vendor.wallet_balance,
      is_online: vendor.is_online,
    };
  });
  const bookings = rows.map((booking) => ({
    id: booking.id,
    booking_code: booking.booking_code,
    status: booking.status,
    customer_name: peopleById.get(booking.customer_id)?.full_name || '',
    service: itemNames.get(booking.service_item_id) || 'Home service',
    created_at: booking.created_at,
  }));
  const topups = (topupRows || []).map((topup) => ({
    ...topup,
    full_name: peopleById.get(topup.vendor_id)?.full_name || '',
  }));

  return <AdminWorkspace categories={categories || []} areas={areas || []} vendors={vendors} bookings={bookings} topups={topups} />;
}
