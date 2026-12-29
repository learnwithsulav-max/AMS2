'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { MarketplaceBrand } from './MarketplaceBrand';

type Category = { id: string; name_en: string; name_np: string; status: string };
type Area = { id: string; area_name: string; zone: string; is_active: boolean };
type Vendor = { user_id: string; full_name: string; phone: string | null; kyc_status: string; wallet_balance: number; is_online: boolean };
type Booking = { id: string; booking_code: string; status: string; customer_name: string; service: string; created_at: string };
type Topup = { id: string; vendor_id: string; full_name: string; amount: number; payment_method: string | null; status: string; created_at: string };

export function AdminWorkspace({ categories, areas, vendors, bookings, topups }: {
  categories: Category[];
  areas: Area[];
  vendors: Vendor[];
  bookings: Booking[];
  topups: Topup[];
}) {
  const router = useRouter();
  const client = createClient();
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  async function mutate(key: string, operation: () => PromiseLike<{ error: { message: string } | null }>, success: string) {
    setBusy(key);
    setMessage('');
    const result = await operation();
    setBusy('');
    setFailed(Boolean(result.error));
    setMessage(result.error ? 'Change could not be saved. Check access and try again.' : success);
    if (!result.error) router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#F4F7FA] px-4 py-8 text-[#113459]">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><MarketplaceBrand size="compact" /><h1 className="mt-1 text-3xl font-extrabold">Marketplace admin</h1></div>
          <Link href="/" className="text-sm font-bold text-[#1B538D] underline">Marketplace home</Link>
        </header>
        {message && <p role={failed ? 'alert' : 'status'} className={`mt-4 rounded-xl p-3 text-sm font-semibold ${failed ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-[#113459]'}`}>{message}</p>}

        <section className="mt-7"><h2 className="text-xl font-extrabold">Service categories</h2><div className="mt-3 grid gap-3 md:grid-cols-2">
          {categories.map((category) => <article key={category.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#113459]/10 bg-white p-4">
            <div><p className="font-bold">{category.name_en}</p><p className="text-sm text-[#113459]/70">{category.name_np}</p></div>
            <label className="grid gap-1 text-xs font-bold">Availability<select disabled={busy !== ''} value={category.status} onChange={(event) => mutate(`category-${category.id}`, () => client.from('service_categories').update({ status: event.target.value }).eq('id', category.id), 'Category availability saved.')} className="rounded-lg border border-[#113459]/20 bg-white px-2 py-2 text-sm"><option>ACTIVE</option><option>COMING_SOON</option><option>DISABLED</option></select></label>
          </article>)}
        </div></section>

        <section className="mt-8"><h2 className="text-xl font-extrabold">Service areas</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((area) => <label key={area.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#113459]/10 bg-white p-4"><span><strong className="block">{area.area_name}</strong><span className="text-xs text-[#113459]/65">{area.zone}</span></span><input aria-label={`Enable ${area.area_name}`} type="checkbox" checked={area.is_active} disabled={busy !== ''} onChange={(event) => mutate(`area-${area.id}`, () => client.from('service_areas').update({ is_active: event.target.checked }).eq('id', area.id), 'Service area saved.')} className="h-5 w-5 accent-[#1B538D]" /></label>)}
        </div></section>

        <section className="mt-8"><h2 className="text-xl font-extrabold">Vendor KYC review</h2>{vendors.length ? <div className="mt-3 grid gap-3 md:grid-cols-2">
          {vendors.map((vendor) => <article key={vendor.user_id} className="rounded-xl border border-[#113459]/10 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{vendor.full_name || 'Vendor'}</p><p className="text-sm text-[#113459]/70">{vendor.phone || 'No phone on profile'}</p></div><span className="rounded-full bg-[#F4F7FA] px-3 py-1 text-xs font-bold">{vendor.kyc_status}</span></div>
            <p className="mt-2 text-xs text-[#113459]/65">Wallet Rs. {Number(vendor.wallet_balance).toLocaleString('en-IN')} · {vendor.is_online ? 'Online' : 'Offline'}</p>
            <label className="mt-3 grid gap-1 text-xs font-bold">KYC decision<select disabled={busy !== ''} value={vendor.kyc_status} onChange={(event) => mutate(`vendor-${vendor.user_id}`, () => client.from('vendor_profiles').update({ kyc_status: event.target.value }).eq('user_id', vendor.user_id), 'Vendor verification saved.')} className="rounded-lg border border-[#113459]/20 bg-white px-2 py-2 text-sm"><option>PENDING</option><option>APPROVED</option><option>REJECTED</option></select></label>
          </article>)}
        </div> : <p className="mt-3 text-sm text-[#113459]/65">No vendor accounts yet.</p>}</section>

        <section className="mt-8"><h2 className="text-xl font-extrabold">Booking review</h2>{bookings.length ? <div className="mt-3 grid gap-3">
          {bookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#113459]/10 bg-white p-4">
            <div><p className="text-xs font-bold uppercase text-[#1B538D]">{booking.booking_code}</p><p className="mt-1 font-bold">{booking.service}</p><p className="text-xs text-[#113459]/65">Customer: {booking.customer_name || 'Marketplace customer'} · {new Date(booking.created_at).toLocaleDateString('en-NP')}</p></div>
            <label className="grid gap-1 text-xs font-bold">Status<select disabled={busy !== ''} value={booking.status} onChange={(event) => mutate(`booking-${booking.id}`, () => client.from('bookings').update({ status: event.target.value }).eq('id', booking.id), 'Booking status saved.')} className="rounded-lg border border-[#113459]/20 bg-white px-2 py-2 text-sm"><option>PENDING</option><option>ASSIGNED</option><option>IN_PROGRESS</option><option>COMPLETED</option><option>CANCELLED</option></select></label>
          </article>)}
        </div> : <p className="mt-3 text-sm text-[#113459]/65">No marketplace bookings yet.</p>}</section>

        <section className="mt-8"><h2 className="text-xl font-extrabold">Wallet top-up review</h2><p className="mt-1 text-xs leading-5 text-[#113459]/65">Review and mark submitted payment records. This schema has no atomic top-up credit RPC, so a verified status does not automatically add wallet funds.</p>{topups.length ? <div className="mt-3 grid gap-3">
          {topups.map((topup) => <article key={topup.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#113459]/10 bg-white p-4">
            <div><p className="font-bold">{topup.full_name || 'Vendor'} · Rs. {Number(topup.amount).toLocaleString('en-IN')}</p><p className="text-xs text-[#113459]/65">{topup.payment_method || 'Payment method unavailable'} · {new Date(topup.created_at).toLocaleDateString('en-NP')}</p></div>
            <label className="grid gap-1 text-xs font-bold">Review<select disabled={busy !== ''} value={topup.status} onChange={(event) => mutate(`topup-${topup.id}`, () => client.from('wallet_transactions').update({ status: event.target.value }).eq('id', topup.id), 'Top-up review status saved.')} className="rounded-lg border border-[#113459]/20 bg-white px-2 py-2 text-sm"><option>PENDING</option><option>VERIFIED</option><option>REJECTED</option></select></label>
          </article>)}
        </div> : <p className="mt-3 text-sm text-[#113459]/65">No wallet top-ups to review.</p>}</section>
      </div>
    </main>
  );
}
