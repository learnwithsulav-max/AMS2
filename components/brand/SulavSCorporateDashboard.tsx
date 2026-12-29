'use client';

import { useMemo, useState } from 'react';
import { SulavSLogo } from '@/components/brand/SulavSBrandComponents';
import { NepalFlagIcon } from '@/components/NepalFlagIcon';

type NavKey =
  | 'analytics'
  | 'orders'
  | 'kyc'
  | 'tasks'
  | 'payouts'
  | 'hr'
  | 'settings';

type PipelineStage = 'new_lead' | 'meeting_done' | 'kyc_collected' | 'live';

interface VendorCard {
  id: string;
  name: string;
  category: string;
  stage: PipelineStage;
  salesRep?: string;
  note?: string;
}

interface PayoutRow {
  id: string;
  vendor: string;
  method: string;
  amount: number;
  status: 'Completed' | 'Pending Approval';
}

const INITIAL_VENDORS: VendorCard[] = [
  { id: 'v1', name: 'Kathmandu Plumbers Association', category: 'Home Repair', stage: 'new_lead' },
  { id: 'v2', name: 'Nirmal Home Cleaning', category: 'Cleaning', stage: 'new_lead' },
  { id: 'v3', name: 'Express Electricians Ktm', category: 'Electrical', stage: 'new_lead' },
  { id: 'v4', name: 'Quick Repair Services', category: 'Home Repair', stage: 'meeting_done', salesRep: 'Pradeep' },
  { id: 'v5', name: 'Lalitpur AC Servicing', category: 'Appliances', stage: 'meeting_done', salesRep: 'Pradeep' },
  { id: 'v6', name: 'Shanti Pest Control', category: 'Pest Control', stage: 'kyc_collected', note: 'Verification Pending' },
  { id: 'v7', name: 'Asha Beauty Home Care', category: 'Beauty & Care', stage: 'kyc_collected', note: 'Verification Pending' },
  { id: 'v8', name: 'Metro Delivery Services', category: 'Logistics', stage: 'live' },
  { id: 'v9', name: 'Eco Clean Nepal', category: 'Cleaning', stage: 'live' },
];

const INITIAL_PAYOUTS: PayoutRow[] = [
  { id: 'p1', vendor: 'Kathmandu Cleaning Services', method: 'eSewa', amount: 42500, status: 'Completed' },
  { id: 'p2', vendor: 'Raj Electricals Lalitpur', method: 'Khalti', amount: 18200, status: 'Completed' },
  { id: 'p3', vendor: 'Apex Pest Control', method: 'Bank Transfer (Nabil)', amount: 68000, status: 'Pending Approval' },
  { id: 'p4', vendor: 'Smart Salon On-Demand', method: 'eSewa', amount: 24150, status: 'Completed' },
];

const TEAM_TASKS = [
  { team: 'Sales Team', sub: '4/5 tasks completed', pct: 82 },
  { team: 'Finance Team', sub: 'eSewa/Khalti settlements reconciled', pct: 90 },
  { team: 'IT & Tech Support', sub: 'Server & backup verified', pct: 75 },
  { team: 'HR & Admin', sub: 'Daily attendance & payroll review', pct: 60 },
];

const NAV_ITEMS: { key: NavKey; label: string; badge?: string }[] = [
  { key: 'analytics', label: 'Executive Analytics' },
  { key: 'orders', label: 'Live Orders & Bookings', badge: '42 Live' },
  { key: 'kyc', label: 'Vendor KYC & CRM' },
  { key: 'tasks', label: 'Staff Tasks & Checklists' },
  { key: 'payouts', label: 'Transactions & Payouts (NPR)' },
  { key: 'hr', label: 'HR & Attendance' },
  { key: 'settings', label: 'System Settings' },
];

const STAGES: { key: PipelineStage; title: string; baseCount: number }[] = [
  { key: 'new_lead', title: 'New Lead', baseCount: 9 },
  { key: 'meeting_done', title: 'Meeting Done', baseCount: 5 },
  { key: 'kyc_collected', title: 'KYC Collected', baseCount: 3 },
  { key: 'live', title: 'Live on Platform', baseCount: 16 },
];

export function SulavSCorporateDashboard() {
  const [activeNav, setActiveNav] = useState<NavKey>('kyc');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [vendors, setVendors] = useState<VendorCard[]>(INITIAL_VENDORS);
  const [payouts, setPayouts] = useState<PayoutRow[]>(INITIAL_PAYOUTS);
  const [showAddModal, setShowAddModal] = useState<PipelineStage | null>(null);
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorCategory, setNewVendorCategory] = useState('Home Repair');

  const categories = useMemo(
    () => ['All Categories', ...Array.from(new Set(vendors.map((v) => v.category)))],
    [vendors]
  );

  const filteredVendors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchCat = categoryFilter === 'All Categories' || v.category === categoryFilter;
      const matchSearch = !q || v.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [vendors, categoryFilter, search]);

  const filteredPayouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payouts.filter(
      (p) => !q || p.vendor.toLowerCase().includes(q) || p.method.toLowerCase().includes(q)
    );
  }, [payouts, search]);

  const advanceStage = (id: string) => {
    const order: PipelineStage[] = ['new_lead', 'meeting_done', 'kyc_collected', 'live'];
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const idx = order.indexOf(v.stage);
        const nextStage = order[Math.min(order.length - 1, idx + 1)];
        return {
          ...v,
          stage: nextStage,
          salesRep: nextStage === 'meeting_done' ? v.salesRep || 'Pradeep' : v.salesRep,
          note: nextStage === 'kyc_collected' ? 'Verification Pending' : undefined,
        };
      })
    );
  };

  const approvePayout = (id: string) => {
    setPayouts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Completed' } : p))
    );
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendorName.trim() || !showAddModal) return;
    setVendors((prev) => [
      {
        id: `v-${Date.now()}`,
        name: newVendorName.trim(),
        category: newVendorCategory,
        stage: showAddModal,
        salesRep: showAddModal === 'meeting_done' ? 'Pradeep' : undefined,
        note: showAddModal === 'kyc_collected' ? 'Verification Pending' : undefined,
      },
      ...prev,
    ]);
    setNewVendorName('');
    setShowAddModal(null);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#113459] text-white">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1.5">
              <SulavSLogo variant="icon" color="full" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight text-white">
                Sulav<span className="text-[#E65124]">S</span>
              </p>
              <p className="mt-1 text-[11px] font-medium text-slate-300">Corporate Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Corporate Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveNav(item.key);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-[#1B538D] text-white font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {item.badge && (
                  <span className="ml-2 shrink-0 rounded-full bg-[#E65124] px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sulav-sapkota-photo.jpeg"
              alt="Operations Manager"
              className="h-9 w-9 shrink-0 rounded-full border border-[#E65124] object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">Rohan Shrestha</p>
              <p className="truncate text-[11px] text-slate-300">Operations Manager</p>
            </div>
          </div>
          <span className="text-slate-300 text-sm" title="Session active">↪</span>
        </div>
      </div>
    </div>
  );

  const pendingKycCount = vendors.filter((v) => v.stage === 'kyc_collected').length + 6;
  const activeVendorsCount = vendors.filter((v) => v.stage === 'live').length + 340;

  return (
    <div className="flex min-h-screen bg-[#F4F7FA] text-[#113459]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw]">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#113459] lg:hidden"
                aria-label="Open menu"
              >
                ☰
              </button>
              <div>
                <h1 className="text-lg font-extrabold text-[#113459] sm:text-xl">
                  Dashboard <span className="text-slate-400 font-normal">›</span>
                </h1>
                <p className="text-xs font-medium text-slate-500">Operations Overview</p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-3">
              <div className="hidden max-w-sm flex-1 md:block">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vendors, orders, or tasks..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-3.5 py-2 text-sm text-[#113459] placeholder:text-slate-400 focus:border-[#1B538D] focus:bg-white focus:outline-none"
                />
              </div>

              <span className="inline-flex items-center" title="Nepal Operations">
                <NepalFlagIcon className="h-5 w-4" />
              </span>

              <button
                type="button"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#113459] hover:bg-[#F4F7FA]"
                aria-label="Notifications"
              >
                <span>🔔</span>
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#E65124] text-[10px] font-bold text-white">
                  5
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowAddModal('new_lead')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E65124] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#C94119]"
              >
                <span>+ New Vendor</span>
              </button>

              <div className="hidden text-right xl:block">
                <p className="flex items-center justify-end gap-1.5 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> All Systems Operational
                </p>
                <p className="text-[11px] text-slate-500">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6">
          {/* 4 KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Total GMV</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#113459]">NPR 14,52,000</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-600">+12.4% vs last week</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 font-bold">
                  ↗
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Active Vendors</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#113459]">{activeVendorsCount}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-600">+18 this week</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B538D]/10 text-[#1B538D] font-bold">
                  👥
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Order Fulfillment</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#113459]">96.4%</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">Target: &gt;95%</p>
                </div>
                {/* Ring chart */}
                <svg viewBox="0 0 36 36" className="h-11 w-11 -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#E65124"
                    strokeWidth="4"
                    strokeDasharray="84 100"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Pending KYC Approvals</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#113459]">{pendingKycCount}</p>
                  <p className="mt-1 text-xs font-semibold text-amber-700">⚠ Requires Verification</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 font-bold">
                  ⚠
                </span>
              </div>
            </div>
          </section>

          {/* Vendor Onboarding Pipeline (Sales CRM) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-[#113459] sm:text-lg">
                Vendor Onboarding Pipeline (Sales CRM)
              </h2>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter pipeline by category"
                className="rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 py-2 text-xs font-semibold text-[#113459] focus:border-[#1B538D] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} · Nepal
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {STAGES.map((stage) => {
                const items = filteredVendors.filter((v) => v.stage === stage.key);
                return (
                  <div
                    key={stage.key}
                    className="flex flex-col rounded-xl border border-slate-200 bg-[#F4F7FA] p-3.5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#113459]">
                        {stage.title} ({items.length + stage.baseCount})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddModal(stage.key)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#1B538D]"
                        title={`Add to ${stage.title}`}
                      >
                        +
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {items.map((vendor) => (
                        <div
                          key={vendor.id}
                          className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-[#1B538D]/40"
                        >
                          <p className="text-sm font-semibold text-[#113459]">{vendor.name}</p>
                          {vendor.salesRep && (
                            <p className="mt-1 text-xs text-slate-500">Sales: {vendor.salesRep}</p>
                          )}
                          {vendor.note && (
                            <p className="mt-1 text-xs font-semibold text-amber-700">{vendor.note}</p>
                          )}
                          <div className="mt-2 flex items-center justify-between gap-2">
                            {stage.key === 'live' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                                ● LIVE
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => advanceStage(vendor.id)}
                                className="text-[11px] font-bold text-[#1B538D] hover:underline"
                              >
                                Move Next →
                              </button>
                            )}
                            <span className="text-[10px] font-medium text-slate-400">
                              {vendor.category}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bottom 2-Column Section */}
          <section className="grid gap-6 lg:grid-cols-12">
            {/* Daily Staff Task & Checklist */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
              <h2 className="text-base font-extrabold text-[#113459] sm:text-lg">
                Daily Staff Task &amp; Checklist
              </h2>
              <div className="mt-4 space-y-4">
                {TEAM_TASKS.map((t) => (
                  <div key={t.team}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#113459]">{t.team}</p>
                        <p className="text-xs text-slate-500">{t.sub}</p>
                      </div>
                      <span className="text-sm font-extrabold text-[#113459]">{t.pct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#E65124]"
                        style={{ width: `${t.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Payouts & Settlements */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
              <h2 className="text-base font-extrabold text-[#113459] sm:text-lg">
                Recent Payouts &amp; Settlements
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                      <th className="pb-3">Vendor Name</th>
                      <th className="pb-3">Payment Method</th>
                      <th className="pb-3">Amount (NPR)</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayouts.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3 font-semibold text-[#113459]">{row.vendor}</td>
                        <td className="py-3 text-slate-600">{row.method}</td>
                        <td className="py-3 font-bold text-[#113459]">
                          NPR {row.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              row.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {row.status === 'Pending Approval' ? (
                            <button
                              type="button"
                              onClick={() => approvePayout(row.id)}
                              className="rounded-lg bg-[#1B538D] px-3 py-1 text-xs font-bold text-white hover:bg-[#113459]"
                            >
                              Approve
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Add Vendor Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowAddModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-[#113459]">Add New Vendor</h3>
            <form onSubmit={handleAddVendor} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600">Vendor / Business Name</label>
                <input
                  type="text"
                  required
                  value={newVendorName}
                  onChange={(e) => setNewVendorName(e.target.value)}
                  placeholder="e.g. Pokhara Solar & Plumbing"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#113459] focus:border-[#1B538D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Category</label>
                <select
                  value={newVendorCategory}
                  onChange={(e) => setNewVendorCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#113459] focus:border-[#1B538D] focus:outline-none"
                >
                  <option>Home Repair</option>
                  <option>Cleaning</option>
                  <option>Electrical</option>
                  <option>Appliances</option>
                  <option>Pest Control</option>
                  <option>Logistics</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E65124] px-4 py-2 text-sm font-bold text-white hover:bg-[#C94119]"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
