import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingForm } from '@/components/marketplace/BookingForm';
import { requireMarketplaceProfile } from '@/lib/sulavs-marketplace';
import { createClient } from '@/utils/supabase/server';

export default async function BookServicePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireMarketplaceProfile('CUSTOMER');
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase.from('service_categories').select('id,name_en,name_np,slug').eq('slug', slug).eq('status', 'ACTIVE').maybeSingle();
  if (!category) notFound();

  const [{ data: categories }, { data: items }, { data: areas }] = await Promise.all([
    supabase.from('service_categories').select('id,name_en,name_np').eq('status', 'ACTIVE').order('sort_order'),
    supabase.from('service_items').select('id,category_id,title,price_display,base_price,warranty_days').eq('is_active', true).order('title'),
    supabase.from('service_areas').select('id,area_name,visit_fee').eq('is_active', true).order('sort_order'),
  ]);

  return (
    <main className="min-h-screen bg-[#F4F7FA] px-4 py-8 text-[#113459]">
      <div className="mx-auto max-w-2xl">
        <Link href="/customer" className="text-sm font-bold text-[#1B538D] underline">← My bookings</Link>
        <section className="mt-4 rounded-3xl border border-[#113459]/10 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-bold uppercase tracking-wide text-[#1B538D]">SulavS Home Maintenance</p>
          <h1 className="mt-2 text-3xl font-extrabold">Book {category.name_en}</h1>
          <p className="mt-2 text-sm text-[#113459]/70">Share your address and preferred time. You can follow the request from your dashboard.</p>
          <div className="mt-6"><BookingForm categories={categories || []} items={items || []} areas={areas || []} initialCategoryId={category.id} /></div>
        </section>
      </div>
    </main>
  );
}
