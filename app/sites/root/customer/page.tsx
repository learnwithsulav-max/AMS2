import Link from 'next/link';
import { requireMarketplaceProfile } from '@/lib/sulavs-marketplace';
import { MarketplaceBrand } from '@/components/marketplace/MarketplaceBrand';

const statusLabel: Record<string, string> = {
  PENDING: 'Waiting for a service pro',
  ASSIGNED: 'Pro assigned',
  IN_PROGRESS: 'Work in progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export default async function CustomerDashboardPage({ searchParams }: {
  searchParams: Promise<{ booked?: string }>;
}) {
  const { supabase, profile } = await requireMarketplaceProfile('CUSTOMER');
  const params = await searchParams;
  const { data: bookings } = await supabase.from('bookings').select('*').eq('customer_id', profile.id).order('created_at', { ascending: false });
  const rows = bookings || [];
  const categoryIds = [...new Set(rows.map((row) => row.category_id))];
  const itemIds = [...new Set(rows.map((row) => row.service_item_id))];
  const areaIds = [...new Set(rows.map((row) => row.area_id))];
  const vendorIds = [...new Set(rows.map((row) => row.vendor_id).filter(Boolean))] as string[];
  const [{ data: categories }, { data: items }, { data: areas }, { data: vendors }] = await Promise.all([
    categoryIds.length ? supabase.from('service_categories').select('id,name_en,name_np').in('id', categoryIds) : Promise.resolve({ data: [] }),
    itemIds.length ? supabase.from('service_items').select('id,title').in('id', itemIds) : Promise.resolve({ data: [] }),
    areaIds.length ? supabase.from('service_areas').select('id,area_name').in('id', areaIds) : Promise.resolve({ data: [] }),
    vendorIds.length ? supabase.from('profiles').select('id,full_name,phone').in('id', vendorIds) : Promise.resolve({ data: [] }),
  ]);
  const categoryById = new Map((categories || []).map((entry) => [entry.id, entry]));
  const itemById = new Map((items || []).map((entry) => [entry.id, entry]));
  const areaById = new Map((areas || []).map((entry) => [entry.id, entry]));
  const vendorById = new Map((vendors || []).map((entry) => [entry.id, entry]));
  const name = profile.full_name || 'there';

  return (
    <main className="min-h-screen bg-[#F4F7FA] px-4 py-8 text-[#113459]">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><Link href="/" aria-label="SulavS home" className="inline-flex rounded-lg"><MarketplaceBrand size="compact" /></Link><h1 className="mt-1 text-3xl font-extrabold">Hi, {name}</h1></div>
          <Link href="/home-services" className="rounded-xl bg-[#E65124] px-4 py-3 text-sm font-bold text-white">Book a service</Link>
        </header>
        {params.booked && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">Booking {params.booked} is in. We’ll show updates here.</p>}
        <section className="mt-7">
          <h2 className="text-xl font-extrabold">Your bookings</h2>
          {rows.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#113459]/20 bg-white p-8 text-center">
              <p className="font-bold">No bookings yet</p><p className="mt-2 text-sm text-[#113459]/70">Browse local home services and book your first visit.</p>
              <Link href="/home-services" className="mt-4 inline-block font-bold text-[#1B538D] underline">See available services →</Link>
            </div>
          ) : <div className="mt-4 grid gap-4">
            {rows.map((booking) => {
              const category = categoryById.get(booking.category_id);
              const item = itemById.get(booking.service_item_id);
              const area = areaById.get(booking.area_id);
              const vendor = booking.vendor_id ? vendorById.get(booking.vendor_id) : null;
              const warrantyActive = booking.warranty_expires_at && new Date(booking.warranty_expires_at) > new Date();
              return <article key={booking.id} className="rounded-2xl border border-[#113459]/10 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs font-bold uppercase tracking-wide text-[#1B538D]">{booking.booking_code}</p><h3 className="mt-1 text-lg font-bold">{item?.title || category?.name_en || 'Home service'}</h3></div>
                  <span className="rounded-full bg-[#F4F7FA] px-3 py-1 text-xs font-bold">{statusLabel[booking.status] || booking.status}</span>
                </div>
                <p className="mt-3 text-sm text-[#113459]/75">{area?.area_name || 'Service area'} · {booking.preferred_slot ? new Date(booking.preferred_slot).toLocaleString('en-NP', { dateStyle: 'medium', timeStyle: 'short' }) : 'Time to be confirmed'}</p>
                <p className="mt-2 text-sm">{booking.landmark_address}</p>
                {vendor && <p className="mt-2 text-sm font-semibold">Service pro: {vendor.full_name || 'Assigned'}{vendor.phone ? ` · ${vendor.phone}` : ''}</p>}
                <p className="mt-3 text-sm font-bold">{booking.final_labor_cost ? `Final labor: Rs. ${Number(booking.final_labor_cost).toLocaleString('en-IN')}` : `Estimated labor: Rs. ${Number(booking.estimated_labor_cost).toLocaleString('en-IN')}`}</p>
                {warrantyActive && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900">7-day warranty active until {new Date(booking.warranty_expires_at).toLocaleDateString('en-NP')}.</p>}
              </article>;
            })}
          </div>}
        </section>
      </div>
    </main>
  );
}
