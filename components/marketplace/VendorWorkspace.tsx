'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { MarketplaceBrand } from './MarketplaceBrand';

type Job = {
  id: string;
  booking_code: string;
  status: string;
  area_name: string;
  service_title: string;
  preferred_slot: string | null;
  landmark_address: string;
  estimated_labor_cost: number;
};

type ServiceCategory = { id: string; name_en: string; name_np: string };
type ServiceArea = { id: string; area_name: string; zone: string };

export function VendorWorkspace({ vendor, categories, areas, pendingJobs, assignedJobs }: {
  vendor: { kyc_status: string; is_online: boolean; wallet_balance: number; rating_avg: number; category_ids: string[]; covered_area_ids: string[] } | null;
  categories: ServiceCategory[];
  areas: ServiceArea[];
  pendingJobs: Job[];
  assignedJobs: Job[];
}) {
  const router = useRouter();
  const [online, setOnline] = useState(Boolean(vendor?.is_online));
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [topupAmount, setTopupAmount] = useState('1000');
  const [paymentMethod, setPaymentMethod] = useState<'ESEWA' | 'KHALTI' | 'FONEPAY'>('ESEWA');
  const [categoryIds, setCategoryIds] = useState<string[]>(vendor?.category_ids || []);
  const [areaIds, setAreaIds] = useState<string[]>(vendor?.covered_area_ids || []);
  const approved = vendor?.kyc_status === 'APPROVED';
  const client = createClient();

  function toggleSelection(id: string, selected: string[], update: (next: string[]) => void) {
    update(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  async function saveCoverage() {
    if (!vendor) return;
    setBusy('coverage');
    setMessage('');
    setError(false);
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      setBusy('');
      setError(true);
      setMessage('Sign in again before updating your service coverage.');
      return;
    }
    const { error: saveError } = await client
      .from('vendor_profiles')
      .update({ category_ids: categoryIds, covered_area_ids: areaIds })
      .eq('user_id', user.id);
    setBusy('');
    setError(Boolean(saveError));
    setMessage(saveError ? 'Service coverage could not be saved.' : 'Your service categories and areas were saved.');
    if (!saveError) router.refresh();
  }

  async function toggleOnline() {
    if (!vendor || !approved) return;
    setBusy('online');
    setMessage('');
    const next = !online;
    const { error: updateError } = await client.from('vendor_profiles').update({ is_online: next }).eq('user_id', (await client.auth.getUser()).data.user?.id || '');
    setBusy('');
    if (updateError) {
      setError(true);
      setMessage('Could not update your availability. Please retry.');
      return;
    }
    setError(false);
    setOnline(next);
    setMessage(next ? 'You are online and can receive eligible jobs.' : 'You are offline.');
    router.refresh();
  }

  async function accept(jobId: string) {
    setBusy(jobId);
    setMessage('');
    setError(false);
    const { error: acceptError } = await client.rpc('accept_booking', { p_booking_id: jobId });
    setBusy('');
    if (acceptError) {
      setError(true);
      setMessage(acceptError.message.includes('Insufficient') ? 'Your wallet needs a minimum Rs. 200 balance to accept jobs.' : 'This job is no longer available or your account is not eligible.');
      return;
    }
    setMessage('Job accepted. It is now assigned to you.');
    router.refresh();
  }

  async function requestTopup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(topupAmount);
    if (!Number.isFinite(amount) || amount < 200 || amount > 100000) {
      setError(true);
      setMessage('Enter a top-up amount from Rs. 200 to Rs. 100,000.');
      return;
    }
    setBusy('topup');
    const { data: { user } } = await client.auth.getUser();
    const { error: insertError } = await client.from('wallet_transactions').insert({
      vendor_id: user?.id,
      type: 'CREDIT_TOPUP',
      amount,
      payment_method: paymentMethod,
      status: 'PENDING',
    });
    setBusy('');
    setError(Boolean(insertError));
    setMessage(insertError ? 'Top-up request could not be saved.' : 'Top-up request recorded for administrator review. Payment processing is not connected yet.');
    if (!insertError) router.refresh();
  }

  const renderJob = (job: Job, canAccept: boolean) => <article key={job.id} className="rounded-2xl border border-[#113459]/10 bg-white p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-[#1B538D]">{job.booking_code}</p><h3 className="mt-1 font-bold">{job.service_title}</h3></div><span className="rounded-full bg-[#F4F7FA] px-3 py-1 text-xs font-bold">{job.status}</span></div>
    <p className="mt-3 text-sm text-[#113459]/75">{job.area_name} · {job.preferred_slot ? new Date(job.preferred_slot).toLocaleString('en-NP', { dateStyle: 'medium', timeStyle: 'short' }) : 'Time to be confirmed'}</p>
    <p className="mt-2 text-sm">{job.landmark_address}</p>
    <p className="mt-2 text-sm font-bold">Estimated labor: Rs. {Number(job.estimated_labor_cost).toLocaleString('en-IN')}</p>
    {canAccept && <button type="button" disabled={busy !== '' || !online} onClick={() => accept(job.id)} className="mt-4 rounded-xl bg-[#B23612] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#962F11] disabled:opacity-60">{busy === job.id ? 'Accepting…' : 'Accept job'}</button>}
  </article>;

  return (
    <main className="min-h-screen bg-[#F4F7FA] px-4 py-8 text-[#113459]">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><MarketplaceBrand size="compact" /><h1 className="mt-1 text-3xl font-extrabold">Service pro dashboard</h1></div>
          <LinkHome />
        </header>
        <section className="mt-6 rounded-2xl border border-[#113459]/10 bg-white p-5">
          {!vendor ? <p className="font-semibold">Vendor profile is not available yet. Contact SulavS support to complete onboarding.</p> : <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-wide text-[#1B538D]">Vendor verification</p><h2 className="mt-1 text-xl font-extrabold">{approved ? 'Approved' : vendor.kyc_status === 'REJECTED' ? 'Action needed' : 'Documents under review'}</h2><p className="mt-1 text-sm text-[#113459]/70">{approved ? 'Keep your availability up to date to receive matching jobs.' : 'Job acceptance stays locked until an administrator approves your KYC.'}</p></div>
              <button type="button" disabled={!approved || busy === 'online'} aria-pressed={online} onClick={toggleOnline} className={`rounded-xl px-4 py-3 text-sm font-bold text-white disabled:opacity-50 ${online ? 'bg-[#1B538D]' : 'bg-[#113459]'}`}>{busy === 'online' ? 'Updating…' : online ? 'Online · Go offline' : 'Go online'}</button>
            </div>
            {approved && <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#113459]/10 pt-4 sm:grid-cols-3">
              <div><p className="text-xs text-[#113459]/65">Wallet</p><p className="font-bold">Rs. {Number(vendor.wallet_balance).toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-[#113459]/65">Rating</p><p className="font-bold">{Number(vendor.rating_avg).toFixed(1)} / 5</p></div>
              <div><p className="text-xs text-[#113459]/65">Accept rule</p><p className="text-sm font-bold">Online + Rs. 200 minimum</p></div>
            </div>}
            {approved && <form onSubmit={requestTopup} className="mt-5 grid gap-3 border-t border-[#113459]/10 pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="grid gap-1 text-xs font-bold" htmlFor="topup-amount">Request top-up (Rs. 200–100,000)<input id="topup-amount" type="number" min={200} max={100000} step={1} required value={topupAmount} onChange={(event) => setTopupAmount(event.target.value)} className="rounded-lg border border-[#113459]/20 px-3 py-2 text-sm font-normal" /></label>
              <label className="grid gap-1 text-xs font-bold" htmlFor="topup-method">Payment method<select id="topup-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as typeof paymentMethod)} className="rounded-lg border border-[#113459]/20 bg-white px-3 py-2 text-sm font-normal"><option value="ESEWA">eSewa</option><option value="KHALTI">Khalti</option><option value="FONEPAY">Fonepay</option></select></label>
              <button type="submit" disabled={busy !== ''} className="rounded-lg bg-[#1B538D] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{busy === 'topup' ? 'Sending…' : 'Request top-up'}</button>
              <p className="text-xs text-[#113459]/65 sm:col-span-3">This records a pending request only. Payment provider checkout and automatic wallet credit are not connected.</p>
            </form>}
          </>}
        </section>
        {vendor && <section className="mt-5 rounded-2xl border border-[#113459]/10 bg-white p-5">
          <h2 className="text-xl font-extrabold">Your service coverage</h2>
          <p className="mt-1 text-sm text-[#113459]/70">Choose the work and neighborhoods you can serve. Matching pending jobs appear when you are approved and online.</p>
          <fieldset className="mt-4">
            <legend className="text-sm font-bold">Service categories</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {categories.map((category) => <label key={category.id} className="flex items-start gap-2 rounded-lg border border-[#113459]/10 p-3 text-sm">
                <input type="checkbox" checked={categoryIds.includes(category.id)} onChange={() => toggleSelection(category.id, categoryIds, setCategoryIds)} className="mt-1 accent-[#1B538D]" />
                <span>{category.name_en} <span className="text-xs text-[#113459]/65">{category.name_np}</span></span>
              </label>)}
              {categories.length === 0 && <p className="text-sm text-[#113459]/65">No active categories are available yet.</p>}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="text-sm font-bold">Covered areas</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((area) => <label key={area.id} className="flex items-start gap-2 rounded-lg border border-[#113459]/10 p-3 text-sm">
                <input type="checkbox" checked={areaIds.includes(area.id)} onChange={() => toggleSelection(area.id, areaIds, setAreaIds)} className="mt-1 accent-[#1B538D]" />
                <span>{area.area_name} <span className="text-xs text-[#113459]/65">{area.zone.replace('_', ' ')}</span></span>
              </label>)}
              {areas.length === 0 && <p className="text-sm text-[#113459]/65">No active service areas are available yet.</p>}
            </div>
          </fieldset>
          <button type="button" disabled={busy !== '' || !categories.length || !areas.length} onClick={saveCoverage} className="mt-4 rounded-xl bg-[#1B538D] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{busy === 'coverage' ? 'Saving…' : 'Save service coverage'}</button>
        </section>}
        {message && <p role={error ? 'alert' : 'status'} className={`mt-4 rounded-xl p-3 text-sm font-semibold ${error ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-[#113459]'}`}>{message}</p>}
        <section className="mt-8"><h2 className="text-xl font-extrabold">Assigned jobs</h2>{assignedJobs.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{assignedJobs.map((job) => renderJob(job, false))}</div> : <p className="mt-3 text-sm text-[#113459]/65">No active jobs assigned.</p>}</section>
        <section className="mt-8"><h2 className="text-xl font-extrabold">Available jobs</h2>{!approved ? <p className="mt-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-950">Complete KYC review before accepting customer requests.</p> : !online ? <p className="mt-3 text-sm text-[#113459]/65">Go online to see matching pending jobs in your covered areas.</p> : pendingJobs.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{pendingJobs.map((job) => renderJob(job, true))}</div> : <p className="mt-3 text-sm text-[#113459]/65">There are no matching jobs right now.</p>}</section>
      </div>
    </main>
  );
}

function LinkHome() {
  return <Link href="/" className="text-sm font-bold text-[#1B538D] underline">Marketplace home</Link>;
}
