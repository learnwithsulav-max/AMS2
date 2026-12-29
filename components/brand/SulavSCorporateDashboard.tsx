'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { NepalFlagIcon } from '@/components/NepalFlagIcon';
import { supabase } from '@/lib/supabase';
import {
  CORPORATE_ROLES,
  INITIAL_CHECKLISTS,
  INITIAL_ORDERS,
  INITIAL_PAYOUTS,
  INITIAL_STAFF,
  INITIAL_VENDORS,
  type CorporateRoleId,
  type LiveOrder,
  type PayoutRow,
  type PipelineStage,
  type StaffMember,
  type TeamChecklist,
  type VendorCard,
} from './sulavs-rbac';

type NavKey =
  | 'analytics'
  | 'orders'
  | 'kyc'
  | 'tasks'
  | 'payouts'
  | 'hr'
  | 'settings';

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

const CITIES = ['All Cities', 'Kathmandu', 'Tilottama', 'Butwal', 'Bhairahawa'] as const;

function NavIcon({ k }: { k: NavKey }) {
  const props = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className: 'h-4 w-4 shrink-0' };
  switch (k) {
    case 'analytics':
      return <svg {...props}><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></svg>;
    case 'orders':
      return <svg {...props}><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>;
    case 'kyc':
      return <svg {...props}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M15 8h2" /><path d="M15 12h2" /><path d="M7 16h10" /></svg>;
    case 'tasks':
      return <svg {...props}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>;
    case 'payouts':
      return <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
    case 'hr':
      return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'settings':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
  }
}

export interface AuthenticatedStaffProfile {
  fullName: string;
  email: string;
  roleId: CorporateRoleId;
  roleLabel: string;
  department: string;
  avatarUrl?: string | null;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'S';
}

export function SulavSCorporateDashboard({
  authenticatedUser,
  onSignOut,
}: {
  authenticatedUser?: AuthenticatedStaffProfile;
  onSignOut?: () => void;
} = {}) {
  const actualRoleId: CorporateRoleId = authenticatedUser?.roleId || 'ops_manager';
  const canPreviewRoles = actualRoleId === 'ceo' || actualRoleId === 'it_admin';
  const [roleId, setRoleId] = useState<CorporateRoleId>(actualRoleId);
  const [activeNav, setActiveNav] = useState<NavKey>('kyc');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [cityFilter, setCityFilter] = useState<string>('All Cities');
  const [vendors, setVendors] = useState<VendorCard[]>(INITIAL_VENDORS);
  const [draggedVendorId, setDraggedVendorId] = useState<string | null>(null);
  const [payouts, setPayouts] = useState<PayoutRow[]>(INITIAL_PAYOUTS);
  const [orders, setOrders] = useState<LiveOrder[]>(INITIAL_ORDERS);
  const [checklists, setChecklists] = useState<TeamChecklist[]>(INITIAL_CHECKLISTS);
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [dbMode, setDbMode] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [showAddModal, setShowAddModal] = useState<PipelineStage | null>(null);
  const [receiptModal, setReceiptModal] = useState<PayoutRow | null>(null);
  const [toast, setToast] = useState<string>('');
  const [tdsAmount, setTdsAmount] = useState('50000');
  const [tdsType, setTdsType] = useState<'VAT_1_5' | 'PAN_15'>('VAT_1_5');

  const [newVendor, setNewVendor] = useState({
    name: '',
    category: 'Plumbing',
    city: 'Tilottama' as VendorCard['city'],
    panVat: '',
    bankDetails: '',
  });

  const loadSupabaseData = useCallback(async () => {
    try {
      const [staffRes, vendorRes, taskRes, payoutRes, orderRes] = await Promise.all([
        supabase.from('staff_members').select('*').order('id'),
        supabase.from('vendors').select('*').order('created_at', { ascending: false }),
        supabase.from('staff_tasks').select('*').order('id'),
        supabase.from('vendor_payouts').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
      ]);

      const anyErr = staffRes.error || vendorRes.error || taskRes.error || payoutRes.error || orderRes.error;
      if (anyErr) {
        setDbMode('fallback');
        return;
      }

      if (staffRes.data?.length) {
        setStaff(
          staffRes.data.map((r: any) => ({
            id: r.id,
            name: r.name,
            role: r.role_label,
            department: r.department,
            hasLogin: Boolean(r.has_login),
            basicSalary: Number(r.basic_salary || 0),
            attendance: r.attendance || 'Present',
            city: r.city || 'Tilottama',
          }))
        );
      }

      if (vendorRes.data?.length) {
        setVendors(
          vendorRes.data.map((v: any) => ({
            id: v.id,
            name: v.name,
            category: v.category,
            city: v.city || 'Tilottama',
            stage: v.pipeline_stage,
            salesRep: v.sales_rep || undefined,
            panVat: v.pan_vat || undefined,
            bankDetails: v.bank_details || undefined,
            note: v.note || undefined,
          }))
        );
      }

      if (taskRes.data?.length) {
        const grouped = new Map<string, TeamChecklist>();
        for (const t of taskRes.data as any[]) {
          const cur = grouped.get(t.team_id) || {
            id: t.team_id,
            team: t.team_name,
            subtitle: '',
            items: [],
          };
          cur.items.push({
            id: t.id,
            label: t.label,
            done: Boolean(t.is_completed),
            updatedAt: t.updated_at_label || 'Pending',
          });
          grouped.set(t.team_id, cur);
        }
        const list = Array.from(grouped.values()).map((team) => {
          const doneCount = team.items.filter((i) => i.done).length;
          return { ...team, subtitle: `${doneCount}/${team.items.length} tasks completed` };
        });
        if (list.length) setChecklists(list);
      }

      if (payoutRes.data?.length) {
        setPayouts(
          payoutRes.data.map((p: any) => ({
            id: p.id,
            vendor: p.vendor_name,
            method: p.payment_method,
            amount: Number(p.amount_npr || 0),
            taxType: p.tax_type || 'VAT (1.5%)',
            status: p.status,
            initiatedBy: p.initiated_by || 'Sita Poudel',
            approvedBy: p.approved_by || undefined,
            receiptNo: p.receipt_no || undefined,
          }))
        );
      }

      if (orderRes.data?.length) {
        setOrders(
          orderRes.data.map((o: any) => ({
            id: o.order_code || o.id,
            customer: o.customer_name,
            service: o.service_title,
            city: o.city || 'Kathmandu',
            vendor: o.vendor_name,
            amount: Number(o.amount_npr || 0),
            status: o.status || 'In Progress',
            eta: o.eta || '30 min',
          }))
        );
      }

      setDbMode('live');
    } catch {
      setDbMode('fallback');
    }
  }, []);

  useEffect(() => {
    void loadSupabaseData();
    const channel = supabase
      .channel('sulavs-corp-admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendors' }, () => void loadSupabaseData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'staff_tasks' }, () => void loadSupabaseData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendor_payouts' }, () => void loadSupabaseData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void loadSupabaseData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'staff_members' }, () => void loadSupabaseData())
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadSupabaseData]);

  const currentRole = useMemo(
    () => CORPORATE_ROLES.find((r) => r.id === roleId) || CORPORATE_ROLES[1],
    [roleId]
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3500);
  };

  const categories = useMemo(
    () => ['All Categories', ...Array.from(new Set(vendors.map((v) => v.category)))],
    [vendors]
  );

  const filteredVendors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      if (roleId === 'sales_exec' && v.salesRep !== 'Pradeep') return false;
      const matchCat = categoryFilter === 'All Categories' || v.category === categoryFilter;
      const matchCity = cityFilter === 'All Cities' || v.city === cityFilter;
      const matchSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q);
      return matchCat && matchCity && matchSearch;
    });
  }, [vendors, categoryFilter, cityFilter, search, roleId]);

  const filteredPayouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payouts.filter(
      (p) => !q || p.vendor.toLowerCase().includes(q) || p.method.toLowerCase().includes(q)
    );
  }, [payouts, search]);

  const moveVendorToStage = async (id: string, targetStage: PipelineStage) => {
    if (targetStage === 'live' && !currentRole.canApproveLiveVendor) {
      notify('RBAC: Only CEO, Operations Manager, or IT Admin can set a vendor LIVE.');
      return;
    }
    const cur = vendors.find((v) => v.id === id);
    const nextRep = targetStage === 'meeting_done' ? cur?.salesRep || 'Pradeep' : cur?.salesRep;
    const nextNote = targetStage === 'kyc_collected' ? 'Verification Pending' : null;
    setVendors((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, stage: targetStage, salesRep: nextRep, note: nextNote || undefined } : v
      )
    );
    if (dbMode === 'live') {
      await supabase
        .from('vendors')
        .update({ pipeline_stage: targetStage, sales_rep: nextRep || null, note: nextNote })
        .eq('id', id);
    }
    notify(`Moved vendor to ${STAGES.find((s) => s.key === targetStage)?.title}.`);
  };

  const advanceStage = (id: string) => {
    const vendor = vendors.find((v) => v.id === id);
    if (!vendor) return;
    const order: PipelineStage[] = ['new_lead', 'meeting_done', 'kyc_collected', 'live'];
    const idx = order.indexOf(vendor.stage);
    const nextStage = order[Math.min(order.length - 1, idx + 1)];
    moveVendorToStage(id, nextStage);
  };

  const handlePayoutAction = async (row: PayoutRow) => {
    const isHighValue = row.amount > 50000;
    if (row.status === 'Pending Approval' && currentRole.canInitiatePayout && !currentRole.canApproveHighValuePayout && isHighValue) {
      setPayouts((prev) =>
        prev.map((p) => (p.id === row.id ? { ...p, status: 'Maker Initiated' } : p))
      );
      if (dbMode === 'live') {
        await supabase.from('vendor_payouts').update({ status: 'Maker Initiated' }).eq('id', row.id);
      }
      notify(`Maker check passed for ${row.vendor}. Awaiting CEO/MD dual approval (> NPR 50,000).`);
      return;
    }
    if (isHighValue && !currentRole.canApproveHighValuePayout) {
      notify('Maker-Checker Guard: Payouts > NPR 50,000 require CEO / MD final approval.');
      return;
    }
    if (!currentRole.canViewPayouts) {
      notify('RBAC: Financial approval is restricted for this role.');
      return;
    }
    const receiptNo = row.receiptNo || `SV-PAY-${Math.floor(8830 + Math.random() * 90)}`;
    setPayouts((prev) =>
      prev.map((p) =>
        p.id === row.id
          ? { ...p, status: 'Completed', approvedBy: currentRole.userName, receiptNo }
          : p
      )
    );
    if (dbMode === 'live') {
      await supabase
        .from('vendor_payouts')
        .update({ status: 'Completed', approved_by: currentRole.userName, receipt_no: receiptNo })
        .eq('id', row.id);
    }
    notify(`Payout approved for ${row.vendor} (NPR ${row.amount.toLocaleString('en-IN')}).`);
  };

  const toggleChecklistItem = async (teamId: string, itemId: string) => {
    const stamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const team = checklists.find((t) => t.id === teamId);
    const targetItem = team?.items.find((i) => i.id === itemId);
    const nextDone = targetItem ? !targetItem.done : true;
    const nextStamp = nextDone ? stamp : 'Pending';
    setChecklists((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const nextItems = t.items.map((it) =>
          it.id === itemId ? { ...it, done: nextDone, updatedAt: nextStamp } : it
        );
        const doneCount = nextItems.filter((i) => i.done).length;
        return {
          ...t,
          subtitle: `${doneCount}/${nextItems.length} tasks completed`,
          items: nextItems,
        };
      })
    );
    if (dbMode === 'live') {
      await supabase
        .from('staff_tasks')
        .update({ is_completed: nextDone, updated_at_label: nextStamp })
        .eq('id', itemId);
    }
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.name.trim() || !showAddModal) return;
    const id = `v-${Date.now()}`;
    const created: VendorCard = {
      id,
      name: newVendor.name.trim(),
      category: newVendor.category,
      city: newVendor.city,
      stage: showAddModal,
      salesRep: currentRole.userName.split(' ')[0],
      panVat: newVendor.panVat.trim() || 'Pending',
      bankDetails: newVendor.bankDetails.trim() || 'Pending',
      note: showAddModal === 'kyc_collected' ? 'Verification Pending' : undefined,
    };
    setVendors((prev) => [created, ...prev]);
    if (dbMode === 'live') {
      await supabase.from('vendors').insert({
        id: created.id,
        name: created.name,
        category: created.category,
        city: created.city,
        pipeline_stage: created.stage,
        sales_rep: created.salesRep || null,
        pan_vat: created.panVat || null,
        bank_details: created.bankDetails || null,
        note: created.note || null,
      });
    }
    setNewVendor({ name: '', category: 'Plumbing', city: 'Tilottama', panVat: '', bankDetails: '' });
    setShowAddModal(null);
    notify('New vendor added to pipeline.');
  };

  const pendingKycCount = vendors.filter((v) => v.stage === 'kyc_collected').length + 6;
  const activeVendorsCount = vendors.filter((v) => v.stage === 'live').length + 340;
  const numericTdsGross = Number(tdsAmount) || 0;
  const tdsRate = tdsType === 'VAT_1_5' ? 0.015 : 0.15;
  const tdsDeducted = Math.round(numericTdsGross * tdsRate);
  const tdsNet = numericTdsGross - tdsDeducted;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#113358] text-white">
      <div>
        {/* Brand Header with uploaded SulavS logo */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sulavs-logo.png"
              alt="SulavS Logo"
              className="h-10 w-10 shrink-0 rounded-xl object-contain"
            />
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight text-white">
                Sulav<span className="text-[#E85022]">S</span>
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
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-[#215387] text-white font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <NavIcon k={item.key} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="shrink-0 rounded-full bg-[#E85022] px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Role Switcher (CEO / IT Admin only) */}
      <div className="border-t border-white/10 p-4 space-y-2.5">
        {(() => {
          const isPreviewingOtherRole = canPreviewRoles && roleId !== actualRoleId;
          const displayName = isPreviewingOtherRole
            ? currentRole.userName
            : authenticatedUser?.fullName || currentRole.userName;
          const displayRole = isPreviewingOtherRole
            ? `${currentRole.label} (Preview)`
            : authenticatedUser?.roleLabel || currentRole.label;
          const isSulav = displayName.toLowerCase().includes('sulav');
          const avatarSrc = isPreviewingOtherRole
            ? (isSulav ? '/sulav-sapkota-photo.jpeg' : null)
            : (authenticatedUser?.avatarUrl || (isSulav ? '/sulav-sapkota-photo.jpeg' : null));
          return (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
              {avatarSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="h-9 w-9 shrink-0 rounded-full border border-[#E85022] object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E85022]/80 bg-[#215387] text-xs font-extrabold text-white">
                  {getInitials(displayName)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{displayName}</p>
                <p className="truncate text-[11px] text-slate-300">{displayRole}</p>
              </div>
            </div>
          );
        })()}
        {canPreviewRoles && (
          <div>
            <label htmlFor="rbac-role-select" className="block text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Preview Role (CEO / IT Admin Only)
            </label>
            <select
              id="rbac-role-select"
              value={roleId}
              onChange={(e) => {
                setRoleId(e.target.value as CorporateRoleId);
                notify(`Switched preview role to ${CORPORATE_ROLES.find((r) => r.id === e.target.value)?.label}`);
              }}
              className="mt-1 w-full rounded-lg border border-white/20 bg-[#215387] px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
            >
              {CORPORATE_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} ({r.headcount})
                </option>
              ))}
            </select>
          </div>
        )}
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="w-full rounded-lg border border-white/20 bg-white/10 py-1.5 text-xs font-bold text-white hover:bg-white/20"
          >
            Log out
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#113358]">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw]">{sidebarContent}</div>
          <div className="flex-1 bg-slate-950/50" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#113358] lg:hidden"
                aria-label="Open menu"
              >
                ☰
              </button>
              <div>
                <h1 className="text-lg font-extrabold text-[#113358] sm:text-xl">
                  Dashboard <span className="font-normal text-slate-400">›</span>
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  {NAV_ITEMS.find((n) => n.key === activeNav)?.label} · Role: {currentRole.label}
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-3">
              <div className="hidden max-w-sm flex-1 md:block">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vendors, orders, or tasks..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#113358] placeholder:text-slate-400 focus:border-[#215387] focus:bg-white focus:outline-none"
                />
              </div>

              <span className="inline-flex items-center" title="सबै सेवा, एउटै भरपर्दो साथी">
                <NepalFlagIcon className="h-5 w-4" />
              </span>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#113358] hover:bg-[#F5F7FA]"
                  aria-label="Notifications"
                  aria-expanded={notificationsOpen}
                >
                  <span>🔔</span>
                  {!notificationsRead && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#E85022] text-[10px] font-bold text-white">
                      4
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 top-12 z-40 w-80 max-w-[90vw] rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 px-1">
                      <span className="text-xs font-extrabold text-[#113358]">Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotificationsRead(true)}
                        className="text-[11px] font-bold text-[#215387] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {[
                        { title: `${pendingKycCount} Vendors awaiting KYC verification`, sub: 'Tap to review in Sales CRM', nav: 'kyc' as NavKey },
                        { title: '2 High-value payouts (> NPR 50,000)', sub: 'Maker-Checker CEO approval required', nav: 'payouts' as NavKey },
                        { title: 'Order #ORD-4093 dispute escalated', sub: 'Quick Repair Services · Butwal', nav: 'orders' as NavKey },
                        { title: 'EOD Staff Checklists pending', sub: 'Sales, Finance, IT & HR items open', nav: 'tasks' as NavKey },
                      ].map((n) => (
                        <li key={n.title}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveNav(n.nav);
                              setNotificationsOpen(false);
                              setNotificationsRead(true);
                            }}
                            className={`w-full rounded-xl p-2.5 text-left transition hover:bg-[#F5F7FA] ${
                              notificationsRead ? 'opacity-70' : 'bg-[#F5F7FA]/70'
                            }`}
                          >
                            <p className="font-bold text-[#113358]">{n.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{n.sub}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal('new_lead')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E85022] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#cf4218]"
              >
                + New Vendor
              </button>

              <div className="hidden text-right xl:block">
                <p className="flex items-center justify-end gap-1.5 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> All Systems Operational
                </p>
                <p className="text-[11px] text-slate-500">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
          {toast && (
            <div className="mt-2 rounded-xl border border-[#215387]/20 bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#113358]">
              {toast}
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6">
          {/* Always-visible 4 KPI Summary Cards on Vendor KYC & CRM or Analytics */}
          {(activeNav === 'kyc' || activeNav === 'analytics') && (
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Total GMV</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#113358]">NPR 14,52,000</p>
                    <p className="mt-1 text-xs font-semibold text-emerald-600">+12.4% vs last week</p>
                  </div>
                  <svg viewBox="0 0 48 24" className="h-8 w-12 text-emerald-600">
                    <polyline points="2,20 14,14 24,16 36,6 46,8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Active Vendors</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#113358]">{activeVendorsCount}</p>
                    <p className="mt-1 text-xs font-semibold text-emerald-600">+18 this week</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#215387]/10 text-[#215387] font-bold">
                    👥
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Order Fulfillment</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#113358]">96.4%</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">Target: &gt;95%</p>
                  </div>
                  <svg viewBox="0 0 36 36" className="h-11 w-11 -rotate-90">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#E85022" strokeWidth="4" strokeDasharray="85 100" strokeLinecap="round" />
                  </svg>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Pending KYC Approvals</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#113358]">{pendingKycCount}</p>
                    <p className="mt-1 text-xs font-semibold text-amber-700">⚠ Requires Verification</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 font-bold">
                    ⚠
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 1: VENDOR KYC & CRM (Default Operations Overview) */}
          {activeNav === 'kyc' && (
            <>
              <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#113358] sm:text-lg">
                      Vendor Onboarding Pipeline (Sales CRM)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Drag cards across columns or click Move Next. {roleId === 'sales_exec' ? 'Filtered to your own assigned leads.' : 'Showing all Nepal regions.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#113358]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#113358]"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat} · Nepal</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {STAGES.map((stage) => {
                    const items = filteredVendors.filter((v) => v.stage === stage.key);
                    return (
                      <div
                        key={stage.key}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (draggedVendorId) moveVendorToStage(draggedVendorId, stage.key);
                          setDraggedVendorId(null);
                        }}
                        className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-3.5"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="text-sm font-bold text-[#113358]">
                            {stage.title} ({items.length + stage.baseCount})
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowAddModal(stage.key)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#215387]"
                            title={`Add to ${stage.title}`}
                          >
                            +
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {items.map((vendor) => (
                            <div
                              key={vendor.id}
                              draggable
                              onDragStart={() => setDraggedVendorId(vendor.id)}
                              className="cursor-grab rounded-xl border border-[#E2E8F0] bg-white p-3 transition hover:border-[#215387]/50"
                            >
                              <p className="text-sm font-semibold text-[#113358]">{vendor.name}</p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {vendor.city} · PAN: {vendor.panVat || 'Pending'}
                              </p>
                              {vendor.salesRep && stage.key === 'meeting_done' && (
                                <p className="mt-1 text-xs font-medium text-slate-600">Sales: {vendor.salesRep}</p>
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
                                    className="text-[11px] font-bold text-[#215387] hover:underline"
                                  >
                                    Move Next →
                                  </button>
                                )}
                                <span className="text-[10px] font-medium text-slate-400">{vendor.category}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-12">
                {/* Expandable Daily Staff Task & Checklist */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#113358] sm:text-lg">
                      Daily Staff Task &amp; Checklist
                    </h2>
                    <span className="text-xs font-semibold text-slate-500">Click team to expand</span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {checklists.map((team) => {
                      const pct = Math.round((team.items.filter((i) => i.done).length / team.items.length) * 100);
                      const open = expandedTeam === team.id;
                      return (
                        <div key={team.id} className="rounded-xl border border-[#E2E8F0] p-3">
                          <button
                            type="button"
                            onClick={() => setExpandedTeam(open ? null : team.id)}
                            className="flex w-full items-baseline justify-between gap-2 text-left"
                          >
                            <div>
                              <p className="text-sm font-bold text-[#113358]">{team.team}</p>
                              <p className="text-xs text-slate-500">{team.subtitle}</p>
                            </div>
                            <span className="text-sm font-extrabold text-[#113358]">{pct}%</span>
                          </button>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                            <div className="h-full rounded-full bg-[#E85022] transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          {open && (
                            <ul className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                              {team.items.map((item) => (
                                <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={item.done}
                                      onChange={() => toggleChecklistItem(team.id, item.id)}
                                      className="accent-[#E85022]"
                                    />
                                    <span className={item.done ? 'line-through text-slate-400' : 'text-[#113358] font-medium'}>
                                      {item.label}
                                    </span>
                                  </label>
                                  <span className="shrink-0 text-[10px] text-slate-400">{item.updatedAt}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Payouts & Settlements (RBAC gated) */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[#113358] sm:text-lg">
                      Recent Payouts &amp; Settlements
                    </h2>
                    <span className="rounded-lg bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-bold text-[#215387]">
                      Maker-Checker (&gt; NPR 50,000)
                    </span>
                  </div>

                  {!currentRole.canViewPayouts ? (
                    <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-[#F5F7FA] p-6 text-center text-sm text-slate-600">
                      Financial payouts are hidden for <strong>{currentRole.label}</strong>. Switch to CEO / MD, Operations Manager, or Accountant to review settlements.
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] text-xs font-bold text-slate-500">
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
                              <td className="py-3 font-semibold text-[#113358]">{row.vendor}</td>
                              <td className="py-3 text-slate-600">{row.method}</td>
                              <td className="py-3 font-bold text-[#113358]">
                                NPR {row.amount.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                    row.status === 'Completed'
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : row.status === 'Maker Initiated'
                                        ? 'bg-blue-100 text-[#215387]'
                                        : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                {row.status === 'Completed' ? (
                                  <button
                                    type="button"
                                    onClick={() => setReceiptModal(row)}
                                    className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-bold text-[#215387] hover:bg-[#F5F7FA]"
                                  >
                                    Receipt
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handlePayoutAction(row)}
                                    className="rounded-lg bg-[#215387] px-3 py-1 text-xs font-bold text-white hover:bg-[#113358]"
                                  >
                                    {row.amount > 50000 && !currentRole.canApproveHighValuePayout
                                      ? row.status === 'Maker Initiated'
                                        ? 'Needs CEO'
                                        : 'Initiate'
                                      : 'Approve'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* VIEW 2: EXECUTIVE ANALYTICS */}
          {activeNav === 'analytics' && (
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <h2 className="text-lg font-extrabold text-[#113358]">City-Wise Marketplace GMV (Nepal)</h2>
                <div className="mt-4 space-y-4">
                  {[
                    { city: 'Kathmandu Valley', gmv: 'NPR 8,24,000', share: 57 },
                    { city: 'Butwal', gmv: 'NPR 2,95,000', share: 20 },
                    { city: 'Tilottama', gmv: 'NPR 2,18,000', share: 15 },
                    { city: 'Bhairahawa', gmv: 'NPR 1,15,000', share: 8 },
                  ].map((c) => (
                    <div key={c.city}>
                      <div className="flex justify-between text-sm font-bold">
                        <span>{c.city}</span>
                        <span>{c.gmv} ({c.share}%)</span>
                      </div>
                      <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#215387]" style={{ width: `${c.share}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <h2 className="text-lg font-extrabold text-[#113358]">Executive P&amp;L Snapshot</h2>
                {!currentRole.canViewPnl ? (
                  <p className="mt-4 text-sm text-slate-500">Restricted to CEO, Operations Manager, and Finance Officer.</p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#F5F7FA] p-4">
                      <p className="text-xs text-slate-500">Platform Commission (12%)</p>
                      <p className="mt-1 text-xl font-extrabold text-[#113358]">NPR 1,74,240</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F7FA] p-4">
                      <p className="text-xs text-slate-500">Net Operating Margin</p>
                      <p className="mt-1 text-xl font-extrabold text-emerald-700">28.4%</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F7FA] p-4">
                      <p className="text-xs text-slate-500">Avg. Ticket Size</p>
                      <p className="mt-1 text-xl font-extrabold text-[#113358]">NPR 2,480</p>
                    </div>
                    <div className="rounded-xl bg-[#F5F7FA] p-4">
                      <p className="text-xs text-slate-500">Repeat Customer Rate</p>
                      <p className="mt-1 text-xl font-extrabold text-[#E85022]">64.2%</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* VIEW 3: LIVE ORDERS & BOOKINGS */}
          {activeNav === 'orders' && (
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#113358]">Live Orders &amp; Bookings (42 Live)</h2>
                <span className="rounded-full bg-[#E85022] px-3 py-1 text-xs font-bold text-white">Real-Time Dispatch</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-bold text-slate-500">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Customer &amp; City</th>
                      <th className="pb-3">Service</th>
                      <th className="pb-3">Assigned Vendor</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-mono text-xs font-bold text-[#215387]">{o.id}</td>
                        <td className="py-3">
                          <p className="font-semibold">{o.customer}</p>
                          <p className="text-xs text-slate-500">{o.city}</p>
                        </td>
                        <td className="py-3">{o.service}</td>
                        <td className="py-3">
                          <select
                            disabled={!currentRole.canManageOrders}
                            value={o.vendor}
                            onChange={(e) => {
                              setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, vendor: e.target.value } : x)));
                              notify(`Reassigned ${o.id} to ${e.target.value}`);
                            }}
                            className="rounded-lg border border-[#E2E8F0] px-2 py-1 text-xs font-semibold"
                          >
                            {vendors.map((v) => (
                              <option key={v.id} value={v.name}>{v.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 font-bold">NPR {o.amount.toLocaleString('en-IN')}</td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              o.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : o.status === 'Dispute'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-blue-100 text-[#215387]'
                            }`}
                          >
                            {o.status} ({o.eta})
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* VIEW 4: STAFF TASKS & CHECKLISTS */}
          {activeNav === 'tasks' && (
            <section className="grid gap-6 md:grid-cols-2">
              {checklists.map((team) => {
                const pct = Math.round((team.items.filter((i) => i.done).length / team.items.length) * 100);
                return (
                  <div key={team.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-extrabold text-[#113358]">{team.team}</h2>
                        <p className="text-xs text-slate-500">{team.subtitle}</p>
                      </div>
                      <span className="text-lg font-extrabold text-[#E85022]">{pct}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#E85022]" style={{ width: `${pct}%` }} />
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {team.items.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                          <label className="flex items-center gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={() => toggleChecklistItem(team.id, item.id)}
                              className="h-4 w-4 accent-[#E85022]"
                            />
                            <span className={item.done ? 'line-through text-slate-400' : 'font-medium'}>{item.label}</span>
                          </label>
                          <span className="text-xs text-slate-400">{item.updatedAt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </section>
          )}

          {/* VIEW 5: TRANSACTIONS & PAYOUTS (NPR) + TDS CALCULATOR */}
          {activeNav === 'payouts' && (
            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
                <h2 className="text-lg font-extrabold text-[#113358]">Vendor Payouts &amp; Dual-Approval Queue</h2>
                {!currentRole.canViewPayouts ? (
                  <p className="mt-4 text-sm text-slate-500">Access restricted for {currentRole.label}.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {payouts.map((row) => (
                      <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] p-4">
                        <div>
                          <p className="font-bold text-[#113358]">{row.vendor}</p>
                          <p className="text-xs text-slate-500">
                            {row.method} · {row.taxType} · Initiated by {row.initiatedBy}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold">NPR {row.amount.toLocaleString('en-IN')}</span>
                          {row.status === 'Completed' ? (
                            <button type="button" onClick={() => setReceiptModal(row)} className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-[#215387]">
                              Receipt
                            </button>
                          ) : (
                            <button type="button" onClick={() => handlePayoutAction(row)} className="rounded-lg bg-[#E85022] px-3 py-1.5 text-xs font-bold text-white">
                              {row.amount > 50000 && !currentRole.canApproveHighValuePayout ? 'Maker Verify' : 'Approve Payout'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <h2 className="text-base font-extrabold text-[#113358]">Nepal TDS Calculator</h2>
                <p className="mt-1 text-xs text-slate-500">1.5% VAT-registered vs 15% PAN service vendor</p>
                <div className="mt-4 space-y-3">
                  <input
                    type="number"
                    value={tdsAmount}
                    onChange={(e) => setTdsAmount(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm font-bold"
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setTdsType('VAT_1_5')} className={`flex-1 rounded-xl py-2 text-xs font-bold ${tdsType === 'VAT_1_5' ? 'bg-[#215387] text-white' : 'bg-[#F5F7FA]'}`}>
                      VAT (1.5%)
                    </button>
                    <button type="button" onClick={() => setTdsType('PAN_15')} className={`flex-1 rounded-xl py-2 text-xs font-bold ${tdsType === 'PAN_15' ? 'bg-[#215387] text-white' : 'bg-[#F5F7FA]'}`}>
                      PAN (15%)
                    </button>
                  </div>
                  <div className="rounded-xl bg-[#F5F7FA] p-4 text-sm space-y-1">
                    <div className="flex justify-between"><span>TDS Withheld:</span><strong>NPR {tdsDeducted.toLocaleString('en-IN')}</strong></div>
                    <div className="flex justify-between text-[#113358]"><span>Net Payable:</span><strong>NPR {tdsNet.toLocaleString('en-IN')}</strong></div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 6: HR & ATTENDANCE (12-Member Roster + SSF 31%) */}
          {activeNav === 'hr' && (
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#113358]">12-Member Corporate HRIS &amp; SSF (31%) Payroll</h2>
                  <p className="text-xs text-slate-500">Nepal Labor Act &amp; Social Security Fund (11% Employee + 20% Employer) · Office Assistant tracked without login</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-bold text-slate-500">
                      <th className="pb-3">Staff Member</th>
                      <th className="pb-3">Role &amp; City</th>
                      <th className="pb-3">Login</th>
                      <th className="pb-3">Basic Salary</th>
                      <th className="pb-3">SSF (31% Total)</th>
                      <th className="pb-3">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {staff.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 font-bold text-[#113358]">{m.name}</td>
                        <td className="py-3">
                          <p className="font-medium">{m.role}</p>
                          <p className="text-xs text-slate-500">{m.department} · {m.city}</p>
                        </td>
                        <td className="py-3 text-xs font-semibold">{m.hasLogin ? 'Dashboard Access' : 'Attendance Only'}</td>
                        <td className="py-3 font-semibold">NPR {m.basicSalary.toLocaleString('en-IN')}</td>
                        <td className="py-3 text-xs font-semibold text-[#215387]">
                          NPR {Math.round(m.basicSalary * 0.31).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3">
                          <select
                            disabled={!currentRole.canManageHr}
                            value={m.attendance}
                            onChange={(e) => setStaff((prev) => prev.map((x) => (x.id === m.id ? { ...x, attendance: e.target.value as StaffMember['attendance'] } : x)))}
                            className="rounded-lg border border-[#E2E8F0] px-2 py-1 text-xs font-bold"
                          >
                            <option value="Present">Present</option>
                            <option value="Late">Late</option>
                            <option value="On Leave">On Leave</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* VIEW 7: SYSTEM SETTINGS (RBAC Matrix) */}
          {activeNav === 'settings' && (
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-lg font-extrabold text-[#113358]">Corporate RBAC Permissions Matrix</h2>
              <p className="mt-1 text-xs text-slate-500">Live role rules enforced across SulavS Corporate Admin (Tagline: सबै सेवा, एउटै भरपर्दो साथी)</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {CORPORATE_ROLES.map((r) => (
                  <div key={r.id} className={`rounded-xl border p-4 ${r.id === roleId ? 'border-[#E85022] bg-[#F5F7FA]' : 'border-[#E2E8F0]'}`}>
                    <div className="flex items-center justify-between">
                      <p className="font-extrabold text-[#113358]">{r.label}</p>
                      <span className="rounded-full bg-[#215387] px-2 py-0.5 text-[10px] font-bold text-white">{r.headcount} staff</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{r.summary}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Add Vendor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setShowAddModal(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-extrabold text-[#113358]">Add Vendor to Pipeline</h3>
            <form onSubmit={handleAddVendor} className="mt-4 space-y-3">
              <input type="text" required placeholder="Vendor / Business Name" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={newVendor.category} onChange={(e) => setNewVendor({ ...newVendor, category: e.target.value })} className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm">
                  <option>Plumbing</option><option>Home Cleaning</option><option>AC Servicing</option><option>Pest Control</option><option>Salon &amp; Care</option><option>Delivery</option>
                </select>
                <select value={newVendor.city} onChange={(e) => setNewVendor({ ...newVendor, city: e.target.value as VendorCard['city'] })} className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm">
                  <option value="Tilottama">Tilottama</option><option value="Butwal">Butwal</option><option value="Bhairahawa">Bhairahawa</option><option value="Kathmandu">Kathmandu</option>
                </select>
              </div>
              <input type="text" placeholder="PAN / VAT Number (9 digits)" value={newVendor.panVat} onChange={(e) => setNewVendor({ ...newVendor, panVat: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm" />
              <input type="text" placeholder="Bank / Wallet (e.g. Nabil Bank or eSewa ID)" value={newVendor.bankDetails} onChange={(e) => setNewVendor({ ...newVendor, bankDetails: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(null)} className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="rounded-xl bg-[#E85022] px-4 py-2 text-sm font-bold text-white">Save Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payout Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setReceiptModal(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs font-bold uppercase text-[#E85022]">SulavS Settlement Receipt</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#113358]">{receiptModal.vendor}</h3>
            <div className="mt-4 space-y-2 rounded-xl bg-[#F5F7FA] p-4 text-sm">
              <div className="flex justify-between"><span>Receipt No:</span><strong>{receiptModal.receiptNo}</strong></div>
              <div className="flex justify-between"><span>Method:</span><strong>{receiptModal.method}</strong></div>
              <div className="flex justify-between"><span>Amount:</span><strong>NPR {receiptModal.amount.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Tax Deduction:</span><strong>{receiptModal.taxType}</strong></div>
              <div className="flex justify-between"><span>Maker:</span><span>{receiptModal.initiatedBy}</span></div>
              <div className="flex justify-between"><span>Checker:</span><span>{receiptModal.approvedBy || 'Rohan Shrestha'}</span></div>
            </div>
            <button type="button" onClick={() => setReceiptModal(null)} className="mt-4 w-full rounded-xl bg-[#113358] py-2.5 text-sm font-bold text-white">Close Receipt</button>
          </div>
        </div>
      )}
    </div>
  );
}
