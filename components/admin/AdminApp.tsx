'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { adminGet, adminPost } from '@/lib/admin-api';
import { useAuth } from '@/lib/auth';
import { PLANS, calcIncentive, companyRulesToRateMap, layersOf, monthEnd, monthStart, npr, planName, today, weightPct, weighted } from '@/lib/rules';
import { STAGES } from '../agency/Kanban';
import { schemeTone } from '../agency/Schemes';
import { AuthCard } from '../AuthCard';
import { MfaGate } from '../MfaGate';
import { Shell } from '../Shell';
import { Badge, Btn, Card, Field } from '../ui';
import { DataPager, DataTable } from './DataTable';
import { QuestionImporter } from './QuestionImporter';
import { MaskedPhone, maskPhone } from '@/components/MaskedPhone';
import { CompanyBadge } from '@/components/CompanyBadge';
import { PortalSidebar, type PortalNavGroup } from '@/components/PortalSidebar';
import { DonutChart, TrendChart } from '@/components/DashboardCharts';
import { BRAND } from '@/lib/brand';
import { HUB_CATEGORIES, getHubCategoryAvailability } from '@/lib/sulavs-hub';
import { CategoryIcon, type CategoryIconName } from '@/components/brand/CategoryIcon';
import { AgentIcon, LearnWithSulavIcon, PortalIcon, StoreIcon } from '@/components/brand/SubBrandIcons';

const TABLES = ['profiles', 'exam_attempts', 'exam_pass_settings', 'exam_pass_orders', 'billing_orders', 'question_reports', 'agency_feedback', 'leads', 'policies', 'schemes', 'scheme_status', 'activity_log', 'agency_subscriptions', 'company_rules', 'coupons', 'portfolio_leads', 'portfolio_reviews'];
const PAGE_SIZE = 100;
const CATEGORY_ICONS: Record<string, CategoryIconName> = {
  insurance: 'insurance', government: 'government', 'real-estate': 'real-estate', household: 'household',
  grocery: 'grocery', travel: 'travel', technology: 'technology', education: 'education',
  automobile: 'automobile', agriculture: 'agriculture', nri: 'nri', b2b: 'b2b', printing: 'printing', security: 'security',
};
const DASHBOARD_SUBBRANDS = [
  {
    id: 'brand-learn-with-sulav',
    name: 'Learn With Sulav',
    icon: LearnWithSulavIcon,
    coverage: 'Policies, exam attempts and billing are shared platform records, not isolated by sub-brand.',
    rows: [['Policies', 'policies'], ['Exam attempts', 'exam_attempts'], ['Billing orders', 'billing_orders']],
  },
  {
    id: 'brand-agent-hub',
    name: 'Agent Hub',
    icon: AgentIcon,
    coverage: 'Agent profiles, leads and subscriptions are available; records are not tagged to a separate brand tenant.',
    rows: [['Agent profiles', 'profiles'], ['Agent leads', 'leads'], ['Subscriptions', 'agency_subscriptions']],
  },
  {
    id: 'brand-client-portal',
    name: 'Client Portal',
    icon: PortalIcon,
    coverage: 'Shared policy and billing rows are visible; there is no client-portal-specific data partition.',
    rows: [['Policies', 'policies'], ['Billing orders', 'billing_orders']],
  },
  {
    id: 'brand-store',
    name: 'SulavS Store',
    icon: StoreIcon,
    coverage: 'Billing and coupon rows are shared; a store-specific catalog and order attribution are not mapped.',
    rows: [['Billing orders', 'billing_orders'], ['Coupons', 'coupons']],
  },
] as const;
type MarketplaceOverview = {
  sources: Record<string, { count: number | null; available: boolean }>;
  categories: { slug: string; name_en: string; status: string; bookings: number | null }[] | null;
  areas: { area_name: string; zone: string; is_active: boolean; bookings: number | null }[] | null;
};
const ADMIN_MENU: PortalNavGroup[] = [
  { label: 'Workspace', items: [{ id: 'Overview', label: 'Dashboard' }, { id: 'System health', label: 'System health' }] },
  { label: 'People & sales', items: [{ id: 'Agents', label: 'Agents' }, { id: 'Subscriptions', label: 'Subscriptions' }, { id: 'Leads', label: 'Agent leads' }, { id: 'Public leads', label: 'Public leads' }, { id: 'Reviews', label: 'Reviews' }] },
  { label: 'Exams', items: [{ id: 'Exams', label: 'Exam results' }, { id: 'Exam passes', label: 'Exam passes' }, { id: 'Question bank', label: 'Question bank' }, { id: 'Question reports', label: 'Question reports' }] },
  { label: 'Operations', items: [{ id: 'Billing queue', label: 'Billing queue' }, { id: 'Broadcast', label: 'Broadcast' }, { id: 'Feedback inbox', label: 'Feedback inbox' }, { id: 'Agent feedback', label: 'Agent feedback' }] },
  { label: 'Finance & system', items: [{ id: 'Finance', label: 'Finance' }, { id: 'Schemes', label: 'Schemes' }, { id: 'Configuration', label: 'Configuration' }, { id: 'Logs', label: 'Activity logs' }] },
];

export default function AdminApp() {
  const { session, profile, loading, signOut } = useAuth();
  const logout = async () => {
    if (session?.access_token) await fetch('/api/admin/session', { method: 'DELETE', headers: { Authorization: `Bearer ${session.access_token}` } }).catch(() => undefined);
    await signOut();
  };
  const out = <Btn variant="ghost" onClick={logout}>Log out</Btn>;
  if (loading) return <Shell site="admin"><p className="p-10 text-center text-slate-500">Loading...</p></Shell>;
  if (!session) return <Shell site="admin"><AuthCard title="Master admin" allowRegister={false} /><p className="mx-auto -mt-4 mb-8 max-w-xl px-4 text-center text-sm text-slate-600">Administrator access help: <a className="font-semibold text-[#0B4F8A] underline" href={`mailto:${BRAND.contact.emails.admin}`}>{BRAND.contact.emails.admin}</a>.</p></Shell>;
  if (profile?.role !== 'admin') return <Shell site="admin" right={out}><Card className="mx-auto my-16 max-w-md p-8 text-center"><h1 className="text-xl font-bold">Access restricted</h1><p className="mt-2 text-slate-600">This portal is for the master admin only.</p><p className="mt-3 text-sm text-slate-600">Contact <a className="font-semibold text-[#0B4F8A] underline" href={`mailto:${BRAND.contact.emails.admin}`}>{BRAND.contact.emails.admin}</a> if you need help.</p></Card></Shell>;
  return <Shell site="admin" right={out}><MfaGate><Dashboard profile={profile} email={session.user.email} /></MfaGate></Shell>;
}

function Dashboard({ profile, email }: { profile: any; email?: string }) {
  const [tab, setTab] = useState('Overview');
  const [d, setD] = useState<Record<string, any[]>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [pages, setPages] = useState<Record<string, number>>({});
  const [searches, setSearches] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(monthEnd());
  const [marketplace, setMarketplace] = useState<MarketplaceOverview | null>(null);
  const [marketplaceError, setMarketplaceError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedModule, setSelectedModule] = useState('executive');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [realtimeState, setRealtimeState] = useState<'connecting' | 'connected' | 'unavailable'>('connecting');

  const loadPage = useCallback(async (table: string, page = 1, search = '') => {
    const params = new URLSearchParams({ table, page: String(page), pageSize: String(PAGE_SIZE) });
    if (search) params.set('search', search);
    if (table === 'profiles') params.set('role', 'agent');
    const result = await adminGet<{ data: any[]; count: number; page: number }>(`/api/admin/data?${params}`);
    setD((current) => ({ ...current, [table]: result.data }));
    setCounts((current) => ({ ...current, [table]: result.count }));
    setPages((current) => ({ ...current, [table]: result.page }));
    setSearches((current) => ({ ...current, [table]: search }));
  }, []);

  const refreshMarketplace = useCallback(async () => {
    try {
      const result = await adminGet<MarketplaceOverview>('/api/admin/overview');
      setMarketplace(result);
      setMarketplaceError('');
      setLastUpdated(new Date());
    } catch (err) {
      setMarketplace(null);
      setMarketplaceError(err instanceof Error ? err.message : 'Marketplace metrics are unavailable.');
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([Promise.all(TABLES.map((table) => loadPage(table, 1))), refreshMarketplace()]);
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [loadPage, refreshMarketplace]);

  const changePage = useCallback((table: string, page: number, search = searches[table] || '') => {
    loadPage(table, page, search).catch((err) => setError(err instanceof Error ? err.message : 'Could not load this page.'));
  }, [loadPage, searches]);

  const searchTable = useCallback((table: string, search: string) => {
    changePage(table, 1, search);
  }, [changePage]);

  const mutate = useCallback(async (payload: Record<string, unknown>) => {
    setError('');
    try {
      await adminPost('/api/admin/mutations', payload);
      await load();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this change.');
      return false;
    }
  }, [load]);

  // Real-time: any change in these tables refreshes the dashboard.
  useEffect(() => {
    load();
    setRealtimeState('connecting');
    const ch = supabase.channel('admin-live');
    TABLES.forEach((t) => ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => load()));
    ch.subscribe((status) => {
      if (status === 'SUBSCRIBED') setRealtimeState('connected');
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setRealtimeState('unavailable');
      else setRealtimeState('connecting');
    });
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  useEffect(() => {
    const interval = window.setInterval(() => { void refreshMarketplace(); }, 60_000);
    return () => window.clearInterval(interval);
  }, [refreshMarketplace]);

  const P = useMemo(() => d.profiles || [], [d.profiles]);
  const A = d.exam_attempts || [], L = d.leads || [];
  const POL = useMemo(() => d.policies || [], [d.policies]);
  const name = useMemo(() => Object.fromEntries(P.map((p) => [p.id, p.name || p.email])), [P]);
  const done = A.filter((a) => a.submitted_at);
  const inRange = POL.filter((p) => p.issue_date >= from && p.issue_date <= to);
  const partialTables = TABLES.filter((table) => (counts[table] || 0) > (d[table] || []).length);
  const pendingApprovals = (d.billing_orders || []).filter((order) => order.status === 'pending' && order.product !== 'exam_pass');
  const dueLeads = L.filter((lead) => lead.follow_up_date && lead.follow_up_date <= today() && !String(lead.stage || '').startsWith('Closed'));
  const inactiveAgents = P.filter((agent) => agent.status && agent.status !== 'active');
  const leaderboard = P.map((agent) => ({ ...agent, policyCount: POL.filter((policy) => policy.agent_id === agent.id).length, premium: POL.filter((policy) => policy.agent_id === agent.id).reduce((sum, policy) => sum + Number(policy.premium || 0), 0) })).sort((a, b) => b.premium - a.premium).slice(0, 5);
  const monthlyPolicies = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
      const rows = POL.filter((policy) => String(policy.issue_date || '').slice(0, 7) === key);
      return {
        label: month.toLocaleString('en', { month: 'short' }),
        value: rows.reduce((sum, policy) => sum + Number(policy.premium || 0), 0),
      };
    });
  }, [POL]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
      <PortalSidebar
        name={profile.name}
        email={email}
        photo={profile.avatar_url}
        role="Administrator"
        groups={ADMIN_MENU}
        active={tab}
        onSelect={setTab}
      />
      <div className="min-w-0 flex-1">
      {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
      {partialTables.length > 0 && <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Detailed lists and chart previews show up to the first {PAGE_SIZE} records. Count cards use exact server-side row counts; use search and pagination for full records.
      </p>}
      {loading && !Object.keys(d).length && <p role="status" className="mb-4 text-sm text-slate-500">Loading admin data...</p>}
      {tab === 'Overview' && (
        <div className="grid gap-6">
          <HubOverview
            counts={counts}
            marketplace={marketplace}
            marketplaceError={marketplaceError}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            lastUpdated={lastUpdated}
            realtimeState={realtimeState}
            refreshing={loading}
            onRefresh={() => { void load(); }}
          />
          <AdminModuleOverview
            counts={counts}
            marketplace={marketplace}
            selectedModule={selectedModule}
            onSelectModule={setSelectedModule}
            onOpenTab={setTab}
          />
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D39A26]">Operations overview</p><h1 className="text-2xl font-extrabold text-[#0B4F8A]">Master admin workspace</h1><p className="mt-1 text-sm text-slate-600">Exact record counts from connected admin sources. Detailed charts and queues below are loaded-page previews.</p></div><Badge tone="blue">{from} → {to}</Badge></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ['Agents', counts.profiles ?? '—', 'Exact record count'], ['Policies', counts.policies ?? '—', 'Exact record count'], ['Exam attempts', counts.exam_attempts ?? '—', 'Exact record count'], ['Billing orders', counts.billing_orders ?? '—', 'Exact record count'],
            ].map(([k, v, hint]) => <Card key={String(k)} className="p-4"><p className="text-sm text-slate-500">{k}</p><p className="mt-1 text-2xl font-extrabold">{v}</p><p className="mt-1 text-xs text-slate-500">{hint}</p></Card>)}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <Card className="p-5"><div className="flex items-center justify-between"><div><h2 className="font-bold">Agent performance preview</h2><p className="text-sm text-slate-500">Ranked from the loaded policy page only.</p></div><Badge tone="gold">Preview</Badge></div><div className="mt-4 grid gap-3">{leaderboard.map((agent, index) => <div key={agent.id} className="grid grid-cols-[24px_1fr_auto] items-center gap-3 text-sm"><span className="font-bold text-slate-400">0{index + 1}</span><div><div className="flex justify-between gap-2"><b>{agent.name || agent.email}</b><span>{npr(agent.premium)}</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#0B4F8A]" style={{ width: `${leaderboard[0]?.premium ? Math.max(8, Math.round((agent.premium / leaderboard[0].premium) * 100)) : 0}%` }} /></div><p className="mt-1 text-xs text-slate-500">{agent.policyCount} loaded policies</p></div></div>)}{!leaderboard.length && <p className="text-sm text-slate-500">Agent performance will appear as policy records are added.</p>}</div></Card>
              <Card className="p-5"><div className="flex items-center justify-between"><div><h2 className="font-bold">Insight queue preview</h2><p className="text-xs text-slate-500">Counts below use currently loaded rows.</p></div><Badge tone={pendingApprovals.length + dueLeads.length ? 'amber' : 'green'}>{pendingApprovals.length + dueLeads.length}</Badge></div><div className="mt-3 grid gap-2 text-sm"><button className="flex justify-between rounded-lg bg-amber-50 p-3 text-left" onClick={() => setTab('Billing queue')}><span>Pending approvals</span><b>{pendingApprovals.length}</b></button><button className="flex justify-between rounded-lg bg-amber-50 p-3 text-left" onClick={() => setTab('Leads')}><span>Follow-ups due</span><b>{dueLeads.length}</b></button><button className="flex justify-between rounded-lg bg-slate-50 p-3 text-left" onClick={() => setTab('Agents')}><span>Inactive agents</span><b>{inactiveAgents.length}</b></button><div className="rounded-lg bg-emerald-50 p-3 text-emerald-800">{partialTables.length ? `${partialTables.length} large tables need review in their detailed tabs.` : 'All overview datasets are within the loaded page window.'}</div></div></Card>
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <TrendChart title="Premium by month (loaded preview)" description="Policy premiums by issue month within the loaded policy page." points={monthlyPolicies} formatValue={npr} />
            <DonutChart title="Exam outcomes (loaded preview)" description="Loaded exam attempts grouped by result; not a full-table rate." slices={[
              { label: 'Passed', value: done.filter((attempt) => attempt.passed).length, color: '#16a34a' },
              { label: 'Not passed', value: done.filter((attempt) => !attempt.passed).length, color: '#E8590C' },
              { label: 'In progress', value: A.length - done.length, color: '#0B4F8A' },
            ]} />
          </div>
          <WorkflowBoard
            policies={POL}
            approvals={(d.billing_orders || []).filter((order) => order.status === 'pending' && order.product !== 'exam_pass')}
            leads={L}
            vouchers={(d.billing_orders || []).filter((order) => order.status === 'pending' && order.product === 'exam_pass')}
            examPassOrders={(d.exam_pass_orders || []).filter((order) => order.status === 'pending')}
            tasks={(d.agency_feedback || []).filter((task) => !['completed', 'closed'].includes(task.status || ''))}
            agents={name}
            onOpen={setTab}
          />
          <div>
            <h2 className="mb-1 font-bold">Latest exam results preview</h2><p className="mb-3 text-xs text-slate-500">From the currently loaded exam page.</p>
            <DataTable name="latest-exams" rows={A.slice(0, 8)} cols={examCols} />
          </div>
        </div>
      )}

      {tab === 'Agents' && (
        <DataTable name="agents" rows={P} page={pages.profiles || 1} total={counts.profiles || 0} pageSize={PAGE_SIZE}
          onPageChange={(page) => changePage('profiles', page)} onSearch={(search) => searchTable('profiles', search)} cols={[
          { k: 'name', h: 'Name' }, { k: 'phone', h: 'Phone', render: (r) => <MaskedPhone value={r.phone} />, csv: (r) => maskPhone(r.phone) },
          { k: 'pan_number', h: 'PAN No.', render: (r) => <span className="font-mono text-xs font-semibold text-slate-800">{r.pan_number || r.pan || '—'}</span>, csv: (r) => r.pan_number || r.pan || '' },
          { k: 'company', h: 'Company', render: (r) => <CompanyBadge company={r.company} />, csv: (r) => r.company || '' },
          { k: 'license_no', h: 'License' }, { k: 'branch', h: 'Branch' },
          { k: 'referral_code', h: 'Referral code' }, { k: 'upline', h: 'Upline', render: (r) => name[r.upline_id] || '-', csv: (r) => name[r.upline_id] || '' },
          { k: 'membership', h: 'Access tier', render: (r) => <Sel v={r.membership} opts={[{ value: 'free', label: 'Free access' }, { value: 'premium', label: 'Premium access' }]} on={(v) => mutate({ action: 'update_agent', id: r.id, membership: v })} /> },
          { k: 'status', h: 'Status', render: (r) => <Sel v={r.status} opts={['active', 'suspended']} on={(v) => mutate({ action: 'update_agent', id: r.id, status: v })} /> },
          { k: 'created_at', h: 'Joined', render: (r) => r.created_at?.slice(0, 10) },
        ]} />
      )}

      {tab === 'Exam passes' && <ExamPassAdmin settings={(d.exam_pass_settings || [])[0]} orders={d.exam_pass_orders || []} mutate={mutate} onRefresh={load} />}
      {tab === 'Billing queue' && <BillingQueue orders={d.billing_orders || []} mutate={mutate} />}
      {tab === 'Feedback inbox' && <FeedbackInbox reports={d.question_reports||[]} feedback={d.agency_feedback||[]} leads={d.portfolio_leads||[]} reviews={d.portfolio_reviews||[]} mutate={mutate} />}
      {tab === 'Broadcast' && <BroadcastCenter />}
      {tab === 'System health' && <HealthPanel />}
      {tab === 'Question reports' && <DataTable name="question-reports" rows={d.question_reports || []} page={pages.question_reports || 1} total={counts.question_reports || 0} pageSize={PAGE_SIZE} onPageChange={(page)=>changePage('question_reports',page)} cols={[
        {k:'question_id',h:'Question ID'},{k:'report_type',h:'Issue'},{k:'details',h:'Details'},{k:'attempt_id',h:'Attempt'},{k:'created_at',h:'Reported',render:(r)=>r.created_at?.slice(0,16).replace('T',' ')},
      ]} />}
      {tab === 'Agent feedback' && <DataTable name="agent-feedback" rows={d.agency_feedback || []} page={pages.agency_feedback || 1} total={counts.agency_feedback || 0} pageSize={PAGE_SIZE} onPageChange={(page)=>changePage('agency_feedback',page)} onSearch={(search)=>searchTable('agency_feedback',search)} cols={[
        {k:'title',h:'Title'},{k:'kind',h:'Type'},{k:'category',h:'Category'},{k:'details',h:'Details'},{k:'status',h:'Status',render:(r)=><Sel v={r.status} opts={['new','reviewing','planned','completed','closed']} on={(v)=>mutate({action:'update_agency_feedback',id:r.id,status:v})}/>},{k:'created_at',h:'Submitted',render:(r)=>r.created_at?.slice(0,10)},
      ]} />}

      {tab === 'Subscriptions' && <DataTable name="agency-subscriptions" rows={d.agency_subscriptions || []} page={pages.agency_subscriptions || 1} total={counts.agency_subscriptions || 0} pageSize={PAGE_SIZE}
        onPageChange={(page) => changePage('agency_subscriptions', page)} cols={[
          { k: 'agent_id', h: 'Agent', render: (r) => name[r.agent_id] || r.agent_id, csv: (r) => name[r.agent_id] || r.agent_id },
          { k: 'trial_ends_at', h: 'Trial ends', render: (r) => r.trial_ends_at?.slice(0, 10) || '-' },
          { k: 'plan', h: 'Agency plan', render: (r) => <Sel v={r.plan} opts={[{ value: 'trial', label: '7-Day Trial' }, { value: 'basic', label: 'Agent Basic' }, { value: 'pro', label: 'Agent Pro' }]} on={(v) => mutate({ action: 'update_subscription', id: r.id, plan: v, status: v === 'trial' ? 'trial' : 'active' })} /> },
          { k: 'status', h: 'Subscription status', render: (r) => <Sel v={r.status} opts={[{ value: 'trial', label: 'Trial' }, { value: 'active', label: 'Active' }, { value: 'expired', label: 'Expired' }, { value: 'cancelled', label: 'Cancelled' }]} on={(v) => mutate({ action: 'update_subscription', id: r.id, plan: r.plan, status: v })} /> },
          { k: 'period_ends_at', h: 'Paid through', render: (r) => r.period_ends_at?.slice(0, 10) || '-' },
        ]} />}

      {tab === 'Configuration' && <Configuration companies={d.company_rules || []} coupons={d.coupons || []} mutate={mutate} />}

      {tab === 'Exams' && <DataTable name="exam-results" rows={A} page={pages.exam_attempts || 1} total={counts.exam_attempts || 0} pageSize={PAGE_SIZE}
        onPageChange={(page) => changePage('exam_attempts', page)} onSearch={(search) => searchTable('exam_attempts', search)} cols={examCols} />}

      {tab === 'Question bank' && <QuestionImporter />}

      {tab === 'Leads' && (
        <div className="grid gap-3">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); searchTable('leads', new FormData(e.currentTarget).get('search')?.toString() || ''); }}>
            <input name="search" defaultValue={searches.leads || ''} aria-label="Search leads" placeholder="Search leads..." className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <Btn type="submit" variant="ghost">Search</Btn>
          </form>
          <div className="grid auto-cols-[260px] grid-flow-col gap-4 overflow-x-auto pb-4">
            {STAGES.map((s) => {
              const col = L.filter((l) => l.stage === s);
              return (
                <section key={s} className="rounded-xl bg-slate-100 p-3">
                  <h3 className="mb-1 flex items-center justify-between text-sm font-bold">{s}<Badge tone="blue">{col.length}</Badge></h3>
                  <p className="mb-3 text-xs text-slate-500">{npr(col.reduce((t, l) => t + Number(l.est_premium || 0), 0))}</p>
                  <div className="grid gap-2">
                    {col.slice(0, 40).map((l) => (
                      <Card key={l.id} className="p-3 text-sm"><p className="font-semibold">{l.name}</p><p className="text-slate-500">{name[l.agent_id]}</p>
                        {l.follow_up_date && <p className="text-xs text-slate-500">Follow-up {l.follow_up_date}</p>}</Card>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
          <DataPager page={pages.leads || 1} total={counts.leads || 0} pageSize={PAGE_SIZE} onPageChange={(page) => changePage('leads', page)} />
        </div>
      )}

      {tab === 'Public leads' && <DataTable name="portfolio-leads" rows={d.portfolio_leads || []} page={pages.portfolio_leads || 1} total={counts.portfolio_leads || 0} pageSize={PAGE_SIZE}
        onPageChange={(page) => changePage('portfolio_leads', page)} onSearch={(search) => searchTable('portfolio_leads', search)} cols={[
          { k: 'name', h: 'Name' }, { k: 'phone', h: 'Phone', render: (r) => <MaskedPhone value={r.phone} />, csv: (r) => maskPhone(r.phone) }, { k: 'email', h: 'Email' }, { k: 'message', h: 'Request' }, { k: 'agent_id', h: 'Agent', render: (r) => name[r.agent_id] || r.agent_id }, { k: 'created_at', h: 'Received', render: (r) => new Date(r.created_at).toLocaleString() },
        ]} />}

      {tab === 'Reviews' && <DataTable name="portfolio-reviews" rows={d.portfolio_reviews || []} page={pages.portfolio_reviews || 1} total={counts.portfolio_reviews || 0} pageSize={PAGE_SIZE}
        onPageChange={(page) => changePage('portfolio_reviews', page)} cols={[
          { k: 'reviewer_name', h: 'Reviewer' }, { k: 'rating', h: 'Rating' }, { k: 'review', h: 'Review' }, { k: 'agent_id', h: 'Agent', render: (r) => name[r.agent_id] || r.agent_id },
          { k: 'approved', h: 'Status', render: (r) => r.approved ? <Btn variant="ghost" onClick={() => mutate({ action: 'moderate_review', id: r.id, approved: false })}>Published · hide</Btn> : <Btn onClick={() => mutate({ action: 'moderate_review', id: r.id, approved: true })}>Approve</Btn> },
        ]} />}

      {tab === 'Finance' && <Finance P={P} POL={POL} inRange={inRange} name={name} companies={d.company_rules || []} from={from} to={to} setFrom={setFrom} setTo={setTo} reload={load} mutate={mutate} />}
      {tab === 'Schemes' && <Schemes P={P} schemes={d.schemes || []} status={d.scheme_status || []} mutate={mutate} />}
      {tab === 'Logs' && <DataTable name="activity-log" rows={d.activity_log || []} page={pages.activity_log || 1} total={counts.activity_log || 0} pageSize={PAGE_SIZE}
        onPageChange={(page) => changePage('activity_log', page)} onSearch={(search) => searchTable('activity_log', search)} cols={[
        { k: 'created_at', h: 'Time', render: (r) => new Date(r.created_at).toLocaleString() }, { k: 'actor', h: 'Who' }, { k: 'actor_id', h: 'Admin ID' }, { k: 'action', h: 'Action' },
        { k: 'meta', h: 'Details', render: (r) => JSON.stringify(r.meta || {}) },
      ]} />}
      </div>
      </div>
    </div>
  );
}

function HubOverview({
  counts,
  marketplace,
  marketplaceError,
  selectedCategory,
  onSelectCategory,
  lastUpdated,
  realtimeState,
  refreshing,
  onRefresh,
}: {
  counts: Record<string, number>;
  marketplace: MarketplaceOverview | null;
  marketplaceError: string;
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  lastUpdated: Date | null;
  realtimeState: 'connecting' | 'connected' | 'unavailable';
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const topic = HUB_CATEGORIES.find((category) => category.id === selectedCategory);
  const subbrand = DASHBOARD_SUBBRANDS.find((brand) => brand.id === selectedCategory);
  const FilterIcon = subbrand?.icon;
  const statusMap = marketplace?.categories
    ? Object.fromEntries(marketplace.categories.map((category) => [category.slug, category.status]))
    : null;
  const availability = topic ? getHubCategoryAvailability(topic, statusMap) : 'PARTIAL';
  const linkedSlugs = topic?.services.flatMap((service) => service.statusSlugs || []) || [];
  const linkedCategories = marketplace?.categories?.filter((category) => linkedSlugs.includes(category.slug)) || [];
  const coreSources: Record<string, [string, string][]> = {
    all: [
      ['Agents', 'profiles'], ['Policies', 'policies'], ['Exam attempts', 'exam_attempts'],
      ['Billing orders', 'billing_orders'], ['Agent leads', 'leads'], ['Agent feedback', 'agency_feedback'],
    ],
    insurance: [['Agents', 'profiles'], ['Policies', 'policies'], ['Agent leads', 'leads'], ['Subscriptions', 'agency_subscriptions']],
    education: [['Exam attempts', 'exam_attempts'], ['Exam pass requests', 'exam_pass_orders'], ['Billing orders', 'billing_orders']],
  };
  const coreMetrics = coreSources[selectedCategory] || [];
  const marketMetrics: [string, string][] = selectedCategory === 'all' || selectedCategory === 'household'
    ? [
      ['Marketplace-wide categories', 'service_categories'], ['Marketplace-wide listings', 'service_items'],
      ['Marketplace-wide vendors', 'vendor_profiles'], ['Marketplace-wide bookings', 'bookings'], ['Marketplace-wide pending top-ups', 'pending_topups'],
    ]
    : [];
  const marketplaceSources = marketplace?.sources || {};
  const catalogAvailable = Boolean(marketplaceSources.service_categories?.available && marketplace?.categories);
  const bookingCountsAvailable = Boolean(marketplaceSources.bookings?.available);
  const catalogMetrics: { label: string; value: number | null; hint: string }[] = selectedCategory !== 'all' && linkedSlugs.length
    ? [
      {
        label: 'Mapped catalog categories',
        value: catalogAvailable ? linkedCategories.length : null,
        hint: catalogAvailable ? 'Exact matching rows in marketplace catalog' : 'Catalog source unavailable or not confirmed',
      },
      {
        label: 'Bookings in mapped categories',
        value: catalogAvailable && bookingCountsAvailable && linkedCategories.every((category) => category.bookings !== null)
          ? linkedCategories.reduce((total, category) => total + (category.bookings || 0), 0)
          : null,
        hint: catalogAvailable && bookingCountsAvailable ? 'Exact category-linked booking count' : 'Booking source unavailable or not confirmed',
      },
    ]
    : [];
  const subbrandMetrics = subbrand?.rows.map(([label, key]) => ({
    label,
    value: counts[key] ?? null,
    hint: counts[key] === undefined
      ? 'Count not loaded'
      : 'Exact shared-table count; not attributed to this sub-brand',
  })) || [];
  const metrics = subbrand ? subbrandMetrics : [
    ...coreMetrics.map(([label, key]) => ({
      label,
      value: counts[key] ?? null,
      hint: counts[key] === undefined ? 'Count not loaded' : 'Exact server-side row count',
    })),
    ...marketMetrics.map(([label, key]) => {
      const source = key === 'pending_topups'
        ? marketplaceSources.pending_topups
        : marketplaceSources[key];
      return {
        label,
        value: source?.available ? source.count : null,
        hint: source?.available ? 'Exact marketplace row count' : 'Source unavailable or not confirmed',
      };
    }),
    ...catalogMetrics,
  ];
  const adminSourcesConnected = selectedCategory === 'insurance'
    ? counts.profiles !== undefined && counts.policies !== undefined
    : selectedCategory === 'education'
      ? counts.exam_attempts !== undefined
      : false;
  const statusLabel = subbrand
    ? 'Shared data only'
    : selectedCategory === 'all'
    ? 'Partial coverage'
    : selectedCategory === 'insurance' || selectedCategory === 'education'
      ? adminSourcesConnected ? 'Admin sources connected' : 'Admin source unavailable'
      : ({
        ACTIVE: 'Active catalog source',
        COMING_SOON: 'Coming soon',
        DISABLED: 'Disabled',
        PARTIAL: 'Partial catalog coverage',
        UNCONFIRMED: 'Not confirmed',
        UNAVAILABLE: 'Catalog unavailable',
      } as const)[availability];
  const statusTone = Boolean(subbrand) || selectedCategory === 'all' || availability === 'UNCONFIRMED' || availability === 'UNAVAILABLE' || ((selectedCategory === 'insurance' || selectedCategory === 'education') && !adminSourcesConnected)
    ? 'amber'
    : selectedCategory === 'insurance' || selectedCategory === 'education' || availability === 'ACTIVE'
      ? 'green'
      : 'blue';

  return (
    <section aria-labelledby="hub-overview-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-[#102B49] px-5 py-5 text-white md:px-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E5B54A]">SulavS · Master operations</p>
            <h1 id="hub-overview-title" className="mt-1 text-2xl font-extrabold">Portfolio command center</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-200">A source-backed view of the SulavS hub. Unintegrated topics stay unconfirmed instead of showing invented zeroes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-3 py-1.5 font-semibold ${realtimeState === 'connected' ? 'bg-emerald-400/15 text-emerald-100' : realtimeState === 'unavailable' ? 'bg-amber-300/15 text-amber-100' : 'bg-white/10 text-slate-100'}`}>
              <span aria-hidden="true" className="mr-1.5">●</span>
              Admin channel {realtimeState === 'connected' ? 'connected' : realtimeState === 'unavailable' ? 'unavailable' : 'connecting'}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-slate-100">
              Data refreshed {lastUpdated ? lastUpdated.toLocaleTimeString() : '—'}
            </span>
            <button type="button" disabled={refreshing} onClick={onRefresh} className="rounded-full border border-white/25 px-3 py-1.5 font-semibold text-white hover:bg-white/10 disabled:opacity-60">
              {refreshing ? 'Refreshing…' : 'Refresh data'}
            </button>
          </div>
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <label htmlFor="hub-topic-filter" className="text-xs font-semibold uppercase tracking-wide text-slate-300">Filter by topic</label>
          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white px-3 text-[#102B49] sm:min-w-[340px]">
            {FilterIcon ? <FilterIcon className="h-5 w-5 shrink-0 text-[#0B4F8A]" /> : topic ? <CategoryIcon name={CATEGORY_ICONS[topic.id]} className="h-5 w-5 shrink-0 text-[#0B4F8A]" /> : <span aria-hidden="true" className="text-lg">◈</span>}
            <select
              id="hub-topic-filter"
              value={selectedCategory}
              onChange={(event) => onSelectCategory(event.target.value)}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm font-semibold outline-none"
            >
              <option value="all">All SulavS topics</option>
              {HUB_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name.en}</option>)}
              <optgroup label="SulavS sub-brands">
                {DASHBOARD_SUBBRANDS.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
              </optgroup>
            </select>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-300">Topic selection filters this portfolio coverage panel. The operating-area cards below summarize their whole module.</p>
      </div>

      <div className="grid gap-5 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900">{topic?.name.en || subbrand?.name || 'Portfolio data coverage'}</h2>
            <p className="mt-1 text-xs text-slate-600">
              Admin-table changes refresh through Supabase Realtime when published. Marketplace aggregates auto-refresh every 60 seconds; they are not on the Realtime channel.
            </p>
          </div>
          <Badge tone={statusTone}>{statusLabel}</Badge>
        </div>

        {marketplaceError && (selectedCategory === 'all' || selectedCategory === 'household' || linkedSlugs.length > 0) && (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Marketplace summary is unavailable for this refresh. Its metrics are shown as unavailable, not zero. {marketplaceError}
          </p>
        )}

        {metrics.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <article key={metric.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">{metric.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-[#102B49]">{metric.value === null ? '—' : metric.value.toLocaleString()}</p>
                <p className="mt-1 text-xs text-slate-500">{metric.hint}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5">
            <p className="text-sm font-semibold text-slate-800">No operational source is mapped to this topic in the master-admin dashboard.</p>
            <p className="mt-1 text-sm text-slate-600">This means the data is unconfirmed here—not that the service is inactive or has zero activity.</p>
          </div>
        )}
        {subbrand && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {subbrand.coverage} Counts above are shared source totals, not sub-brand-specific performance.
          </p>
        )}

        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {HUB_CATEGORIES.map((category) => {
            const categoryStatus = getHubCategoryAvailability(category, statusMap);
            const isSelected = selectedCategory === category.id;
            return (
              <button
                type="button"
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                aria-pressed={isSelected}
                className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition hover:border-[#0B4F8A] ${isSelected ? 'border-[#0B4F8A] bg-blue-50 ring-1 ring-[#0B4F8A]/20' : 'border-slate-200 bg-white'}`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-[#0B4F8A]">
                  <CategoryIcon name={CATEGORY_ICONS[category.id]} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-slate-800">{category.name.en}</span>
                  <span className="mt-1 block text-[11px] text-slate-500">
                    {categoryStatus === 'UNCONFIRMED' ? 'Not confirmed' : categoryStatus.replaceAll('_', ' ').toLowerCase()}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {DASHBOARD_SUBBRANDS.map((brand) => {
            const BrandIcon = brand.icon;
            const isSelected = selectedCategory === brand.id;
            return (
              <button
                type="button"
                key={brand.id}
                onClick={() => onSelectCategory(brand.id)}
                aria-pressed={isSelected}
                className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition hover:border-[#0B4F8A] ${isSelected ? 'border-[#0B4F8A] bg-blue-50 ring-1 ring-[#0B4F8A]/20' : 'border-slate-200 bg-white'}`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-[#0B4F8A]">
                  <BrandIcon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-slate-800">{brand.name}</span>
                  <span className="mt-1 block text-[11px] text-slate-500">Shared source coverage</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">The hub lists 14 topics plus 4 approved sub-brands. Sub-brand-specific reporting requires records tagged to a sub-brand; shared totals are labeled and are not presented as brand performance.</p>
      </div>
    </section>
  );
}

function AdminModuleOverview({
  counts,
  marketplace,
  selectedModule,
  onSelectModule,
  onOpenTab,
}: {
  counts: Record<string, number>;
  marketplace: MarketplaceOverview | null;
  selectedModule: string;
  onSelectModule: (id: string) => void;
  onOpenTab: (tab: string) => void;
}) {
  const modules = [
    { id: 'executive', label: 'CEO analytics', icon: '▥' },
    { id: 'dispatch', label: 'Live dispatch', icon: '⇄' },
    { id: 'vendors', label: 'Vendor operations', icon: '♙' },
    { id: 'sales', label: 'Sales CRM', icon: '◎' },
    { id: 'finance', label: 'Finance', icon: '◉' },
    { id: 'people', label: 'HR & operations', icon: '♧' },
    { id: 'security', label: 'Security & platform', icon: '⬡' },
  ];
  const market = marketplace?.sources || {};
  const fromAdmin = (label: string, key: string) => ({
    label,
    value: counts[key] ?? null,
    hint: counts[key] === undefined ? 'Admin count not loaded' : 'Exact server-side row count',
  });
  const fromMarket = (label: string, key: string) => ({
    label,
    value: market[key]?.available ? market[key].count : null,
    hint: market[key]?.available ? 'Exact marketplace row count' : 'Unavailable / not confirmed',
  });
  const moduleContent: Record<string, {
    summary: string;
    metrics: { label: string; value: number | null; hint: string }[];
    supported: string[];
    unavailable: string[];
    tab?: string;
  }> = {
    executive: {
      summary: 'Exact counts from connected admin tables and the read-only marketplace overview.',
      metrics: [
        fromAdmin('Agents', 'profiles'), fromAdmin('Policies', 'policies'), fromAdmin('Exam attempts', 'exam_attempts'),
        fromAdmin('Billing orders', 'billing_orders'), fromMarket('Completed bookings', 'completed_bookings'),
        fromMarket('Online vendors', 'online_vendors'),
      ],
      supported: ['Exact row counts for existing master-admin datasets and marketplace booking/vendor tables where the source is available.'],
      unavailable: ['GMV and net commission are unconfirmed until accounting definitions (including reversals/adjustments) are approved; “active vendor” is not defined by the current source (online count is shown instead); export files.'],
    },
    dispatch: {
      summary: 'Marketplace booking status counts only; no dispatch mutations are introduced.',
      metrics: [
        fromMarket('Pending bookings', 'pending_bookings'), fromMarket('Assigned bookings', 'assigned_bookings'),
        fromMarket('In-progress bookings', 'in_progress_bookings'), fromMarket('Completed bookings', 'completed_bookings'),
      ],
      supported: ['Read-only booking counts by the status values defined in the existing marketplace schema.'],
      unavailable: ['Booking detail board, manual vendor reassignment, SLA timers/escalations, and dispute intake/resolution.'],
    },
    vendors: {
      summary: 'Catalog and basic vendor state counts from existing marketplace tables.',
      metrics: [
        fromMarket('Vendors', 'vendor_profiles'), fromMarket('Online vendors', 'online_vendors'),
        fromMarket('Pending KYC', 'pending_kyc'), fromMarket('Service categories', 'service_categories'),
        fromMarket('Service listings', 'service_items'), fromMarket('Pending top-ups', 'pending_topups'),
      ],
      supported: ['Catalog status and exact vendor, online, pending-KYC, listing, and pending top-up counts when those tables are available.'],
      unavailable: ['KYC review actions, vendor profile editing, rating history/moderation, and wallet credit/debit controls.'],
    },
    sales: {
      summary: 'Existing agent lead records are available in the master-admin CRM area.',
      metrics: [fromAdmin('Agent leads', 'leads'), fromAdmin('Agent subscriptions', 'agency_subscriptions')],
      supported: ['Lead records and subscription rows; the existing Agent leads tab is available for the loaded/paginated list.'],
      unavailable: ['Visit logging, target-setting/reporting, B2B AMC pipeline, and complete stage analytics.'],
      tab: 'Leads',
    },
    finance: {
      summary: 'Operational payment-request counts, not a financial ledger or reconciliation report.',
      metrics: [
        fromAdmin('Billing orders', 'billing_orders'), fromAdmin('Exam pass requests', 'exam_pass_orders'),
        fromMarket('Wallet transactions', 'wallet_transactions'), fromMarket('Pending top-ups', 'pending_topups'),
      ],
      supported: ['Existing master-admin billing and exam-pass review screens; marketplace wallet top-up count is read-only here.'],
      unavailable: ['Gateway reconciliation, maker-checker payouts, TDS deductions/remittance, promo settlement, invoices, and net revenue.'],
      tab: 'Billing queue',
    },
    people: {
      summary: 'The current admin portal has feedback queues, but no workforce-management source.',
      metrics: [fromAdmin('Agency feedback', 'agency_feedback'), fromAdmin('Question reports', 'question_reports')],
      supported: ['Existing feedback and exam-question issue records in the admin inbox.'],
      unavailable: ['Employee directory, HR task management, attendance, leave, payroll, HR helpdesk, and visitor logs. Feedback counts are not HR records.'],
      tab: 'Feedback inbox',
    },
    security: {
      summary: 'Existing admin protections and system tooling, without implying a full security operations suite.',
      metrics: [fromAdmin('Activity log records', 'activity_log'), fromAdmin('Registered profiles', 'profiles')],
      supported: ['Admin routes enforce the current admin role and MFA checks; activity-log records are countable; the existing System health and Broadcast screens remain available.'],
      unavailable: ['Granular RBAC management, notification controls beyond the existing Broadcast screen, delivery/audience analytics, backup inventory/restore status, and a full security-event console.'],
      tab: 'System health',
    },
  };
  const content = moduleContent[selectedModule] || moduleContent.executive;
  const currentLabel = modules.find((module) => module.id === selectedModule)?.label || 'CEO analytics';

  return (
    <section aria-labelledby="admin-modules-title" className="grid gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D39A26]">Operating areas</p>
        <h2 id="admin-modules-title" className="mt-1 text-xl font-extrabold text-[#102B49]">Admin module coverage</h2>
        <p className="mt-1 text-sm text-slate-600">Choose an area to see what the current data sources support and what still needs an approved product/data design.</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((module) => (
          <button
            type="button"
            key={module.id}
            onClick={() => onSelectModule(module.id)}
            aria-pressed={selectedModule === module.id}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition hover:border-[#0B4F8A] ${selectedModule === module.id ? 'border-[#0B4F8A] bg-blue-50 ring-1 ring-[#0B4F8A]/20' : 'border-slate-200 bg-white'}`}
          >
            <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg font-bold ${selectedModule === module.id ? 'bg-[#0B4F8A] text-white' : 'bg-slate-100 text-[#0B4F8A]'}`}>{module.icon}</span>
            <span className="text-sm font-bold text-slate-800">{module.label}</span>
          </button>
        ))}
      </div>
      <Card className="grid gap-4 p-4 md:p-5">
        <div>
          <h3 className="font-bold text-slate-900">{currentLabel}</h3>
          <p className="mt-1 text-sm text-slate-600">{content.summary}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {content.metrics.map((metric) => (
            <div key={metric.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{metric.label}</p>
              <p className="mt-1 text-xl font-extrabold text-[#102B49]">{metric.value === null ? '—' : metric.value.toLocaleString()}</p>
              <p className="mt-1 text-[11px] text-slate-500">{metric.hint}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl bg-emerald-50 p-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-900">Available now</h4>
            <ul className="mt-2 grid gap-1 text-sm text-emerald-950">{content.supported.map((item) => <li key={item}>• {item}</li>)}</ul>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900">Not connected / not implemented</h4>
            <ul className="mt-2 grid gap-1 text-sm text-amber-950">{content.unavailable.map((item) => <li key={item}>• {item}</li>)}</ul>
          </div>
        </div>
        {content.tab && (
          <div>
            <Btn variant="ghost" onClick={() => onOpenTab(content.tab!)}>Open existing {content.tab} screen</Btn>
          </div>
        )}
        {!marketplace && ['executive', 'dispatch', 'vendors', 'finance'].includes(selectedModule) && (
          <p role="status" className="text-xs text-amber-800">Marketplace sources did not return data for this refresh; unavailable values are not interpreted as zero.</p>
        )}
        {selectedModule === 'executive' && <SourceCoverage marketplace={marketplace} />}
      </Card>
    </section>
  );
}

function SourceCoverage({ marketplace }: { marketplace: MarketplaceOverview | null }) {
  if (!marketplace) {
    return <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">Category and area coverage is unavailable for this refresh.</p>;
  }
  const categories = marketplace.categories;
  const areas = marketplace.areas;
  return (
    <section aria-labelledby="marketplace-coverage-title" className="grid gap-3 border-t border-slate-200 pt-4">
      <div>
        <h4 id="marketplace-coverage-title" className="font-bold text-slate-900">Marketplace coverage by category and service area</h4>
        <p className="mt-1 text-xs text-slate-600">Counts are exact booking rows grouped by the category/area IDs on the booking table; this is coverage, not GMV or commission reporting.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <CoverageBars
          title="Categories"
          rows={categories?.map((row) => ({ label: row.name_en, count: row.bookings, detail: row.status })) || null}
          unavailable={!marketplace.sources.service_categories?.available || !marketplace.sources.bookings?.available}
        />
        <CoverageBars
          title="Service areas"
          rows={areas?.map((row) => ({ label: row.area_name, count: row.bookings, detail: `${row.zone} · ${row.is_active ? 'Active' : 'Inactive'}` })) || null}
          unavailable={!marketplace.sources.service_areas?.available || !marketplace.sources.bookings?.available}
        />
      </div>
    </section>
  );
}

function CoverageBars({
  title,
  rows,
  unavailable,
}: {
  title: string;
  rows: { label: string; count: number | null; detail: string }[] | null;
  unavailable: boolean;
}) {
  const ranked = [...(rows || [])].sort((a, b) => (b.count ?? -1) - (a.count ?? -1)).slice(0, 8);
  const max = Math.max(...ranked.map((row) => row.count ?? 0), 0);
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <h5 className="text-sm font-bold text-slate-800">{title}</h5>
      {unavailable || !rows ? (
        <p className="mt-3 text-sm text-slate-500">Source unavailable or not confirmed.</p>
      ) : !ranked.length ? (
        <p className="mt-3 text-sm text-slate-500">No catalog rows are currently present in this source.</p>
      ) : (
        <div className="mt-3 grid gap-2">
          {ranked.map((row) => (
            <div key={row.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <span className="truncate text-xs font-medium text-slate-700" title={row.label}>{row.label}</span>
              <span className="text-xs font-bold text-slate-800">{row.count === null ? '—' : row.count.toLocaleString()}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#0B4F8A]" style={{ width: `${row.count === null || !max ? 0 : Math.max(2, (row.count / max) * 100)}%` }} />
              </div>
              <span className="text-[10px] text-slate-500">{row.detail}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WorkflowBoard({ policies, approvals, leads, vouchers, examPassOrders, tasks, agents, onOpen }: {
  policies: any[]; approvals: any[]; leads: any[]; vouchers: any[]; examPassOrders: any[];
  tasks: any[]; agents: Record<string, string>; onOpen: (tab: string) => void;
}) {
  const dueLeads = leads.filter((lead) => lead.follow_up_date && lead.follow_up_date <= today() && !String(lead.stage || '').startsWith('Closed'));
  const voucherCount = vouchers.length + examPassOrders.length;
  const columns = [
    { title: 'Active Policies / Pending Approvals', count: policies.length + approvals.length, tab: 'Billing queue', rows: [
      ...policies.slice(0, 3).map((policy) => ({ id: `policy-${policy.id}`, title: policy.client_name || 'Policy', detail: `${agents[policy.agent_id] || 'Agent'} · ${npr(policy.premium)}` })),
      ...approvals.slice(0, 3).map((order) => ({ id: `approval-${order.id}`, title: order.package_code || order.product, detail: `${order.metadata?.name || 'Customer'} · NPR ${Number(order.amount || 0).toLocaleString()}` })),
    ] },
    { title: 'Follow-up Leads', count: dueLeads.length, tab: 'Leads', rows: dueLeads.slice(0, 6).map((lead) => ({ id: `lead-${lead.id}`, title: lead.name, detail: `${agents[lead.agent_id] || 'Agent'} · ${lead.follow_up_date}` })) },
    { title: 'Exam Vouchers Queue', count: voucherCount, tab: 'Billing queue', rows: [
      ...vouchers.slice(0, 4).map((order) => ({ id: `voucher-${order.id}`, title: order.metadata?.name || 'Candidate', detail: `${order.package_code} · NPR ${Number(order.amount || 0).toLocaleString()}` })),
      ...examPassOrders.slice(0, 4).map((order) => ({ id: `legacy-${order.id}`, title: order.name || 'Candidate', detail: `${order.payment_method} · NPR ${Number(order.amount || 0).toLocaleString()}` })),
    ] },
    { title: 'Task Progress', count: tasks.length, tab: 'Feedback inbox', rows: tasks.slice(0, 6).map((task) => ({ id: `task-${task.id}`, title: task.title || 'Agency request', detail: `${agents[task.agent_id] || 'Agent'} · ${task.status || 'new'}` })) },
  ];

  return <section aria-label="Admin workflow board" className="grid gap-3">
    <div><h2 className="text-lg font-bold">Workflow board preview</h2><p className="text-sm text-slate-600">Loaded-page preview of approvals, follow-ups and candidate vouchers; large-table totals can be incomplete.</p></div>
    <div className="grid gap-4 xl:grid-cols-4">
      {columns.map((column) => <Card key={column.title} className="grid content-start gap-3 bg-slate-50 p-4">
        <button type="button" className="flex items-center justify-between text-left" onClick={() => onOpen(column.tab)}><h3 className="font-bold">{column.title}</h3><Badge tone={column.count ? 'amber' : 'slate'}>{column.count}</Badge></button>
        {column.rows.map((row) => <button type="button" key={row.id} onClick={() => onOpen(column.tab)} className="rounded-lg border border-slate-200 bg-white p-3 text-left text-sm hover:border-[#0B4F8A]"><b className="block truncate">{row.title}</b><span className="mt-1 block truncate text-xs text-slate-500">{row.detail}</span></button>)}
        {!column.rows.length && <p className="text-sm text-slate-500">Nothing is waiting in this column.</p>}
      </Card>)}
    </div>
  </section>;
}

function BillingQueue({orders,mutate}:{orders:any[];mutate:(payload:Record<string,unknown>)=>Promise<boolean>}) {
  const [error,setError]=useState('');
  async function openVoucher(id:string){try{const r=await adminGet<{url:string}>(`/api/admin/billing/${id}/voucher`);window.open(r.url,'_blank','noopener,noreferrer');}catch(e){setError(e instanceof Error?e.message:'Could not open voucher.');}}
  return <div className="grid gap-3"><h2 className="text-lg font-bold">Manual QR payment reviews</h2>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{orders.length===0&&<Card className="p-5 text-sm">No payments submitted.</Card>}{orders.map(o=><Card key={o.id} className="grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto]"><div><b>{o.package_code||o.product}</b><p className="text-sm text-slate-600">Rs {Number(o.amount).toLocaleString('en-NP')} (NPR) · {o.provider}</p><p className="text-xs text-slate-500">{o.metadata?.name||o.user_id||'Student'} · {o.metadata?.phone?<MaskedPhone value={o.metadata.phone}/>:''}</p></div><div><p className="text-sm">{o.status} · {new Date(o.created_at).toLocaleString()}</p><Btn variant="ghost" className="mt-2" onClick={()=>openVoucher(o.id)}>View watermarked voucher</Btn></div>{o.status==='pending'?<div className="flex items-center gap-2"><Btn onClick={()=>mutate({action:'review_billing_order',id:o.id,decision:'approve'})}>Approve</Btn><Btn variant="ghost" onClick={()=>mutate({action:'review_billing_order',id:o.id,decision:'reject'})}>Reject</Btn></div>:<span className="text-sm text-slate-500">Reviewed {o.reviewed_at?.slice(0,10)||''}</span>}</Card>)}</div>;
}

function FeedbackInbox({reports,feedback,leads,reviews,mutate}:{reports:any[];feedback:any[];leads:any[];reviews:any[];mutate:(payload:Record<string,unknown>)=>Promise<boolean>}){
  const rows=[...feedback.map(r=>({...r,source:'Agent portal'})),...reports.map(r=>({...r,source:'Exam question report',title:r.report_type,details:r.details||'',status:r.status||'pending'})),...leads.map(r=>({...r,source:'Public portfolio inquiry',title:r.name,details:r.message||'',status:'new'})),...reviews.map(r=>({...r,source:'Portfolio review',title:`${r.reviewer_name} · ${r.rating}/5`,details:r.review||'',status:r.approved?'published':'awaiting review'}))].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  return <div className="grid gap-3"><header><h2 className="text-xl font-bold">Multi-portal feedback inbox</h2><p className="text-sm text-slate-600">Agent requests, exam question reports, portfolio inquiries, and reviews. Personal contact data is omitted here.</p></header>{rows.slice(0,300).map((r,i)=><Card key={`${r.source}-${r.id||i}`} className="grid gap-2 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><span className="mr-2 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-[#0B4F8A]">{r.source}</span><b>{r.title||'Submission'}</b></div><div className="flex items-center gap-2 text-xs text-slate-500">{r.created_at?.slice(0,16).replace('T',' ')}{r.source==='Agent portal'?<Sel v={r.status} opts={['new','reviewing','planned','completed','closed']} on={v=>mutate({action:'update_agency_feedback',id:r.id,status:v})}/>:r.source==='Exam question report'?<Sel v={r.status} opts={['pending','in_progress','resolved']} on={v=>mutate({action:'update_question_report',id:r.id,status:v})}/>:<span>{r.status}</span>}</div></div><p className="whitespace-pre-wrap text-sm text-slate-700">{r.details||'No message provided.'}</p></Card>)}{!rows.length&&<Card className="p-5 text-sm text-slate-600">No feedback or inquiries yet.</Card>}</div>;
}

function BroadcastCenter(){
  const [audience,setAudience]=useState('all_registered');const [subject,setSubject]=useState('');const [message,setMessage]=useState('');const [confirm,setConfirm]=useState(false);const [busy,setBusy]=useState(false);const [result,setResult]=useState('');
  async function send(e:React.FormEvent){e.preventDefault();if(!confirm)return;setBusy(true);setResult('');try{const r=await adminPost<{queued:number}>('/api/admin/broadcast',{audience,subject,message});setResult(`Announcement queued for ${r.queued} email recipient(s). Delivery will follow configured notification providers.`);setSubject('');setMessage('');setConfirm(false);}catch(e){setResult(e instanceof Error?e.message:'Could not queue announcement.');}finally{setBusy(false);}}
  return <Card className="mx-auto grid max-w-3xl gap-4 p-5"><div><h2 className="text-xl font-bold">Email announcement</h2><p className="mt-1 text-sm text-slate-600">Queues one email per account with an available email address through the existing notification worker. Use this for important service updates. WhatsApp broadcast requires an approved WhatsApp Business provider configuration.</p></div><form onSubmit={send} className="grid gap-3"><Field label="Audience" as="select" value={audience} onChange={(e:any)=>setAudience(e.target.value)}><option value="all_registered">All registered portal users</option><option value="agents">Agency agents</option></Field><Field label="Subject" required maxLength={120} value={subject} onChange={(e:any)=>setSubject(e.target.value)}/><label className="grid gap-1 text-sm font-medium">Message<textarea required minLength={5} maxLength={3000} rows={7} value={message} onChange={e=>setMessage(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-normal"/></label><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>I reviewed this announcement and want to queue it for the selected audience.</label><Btn type="submit" disabled={busy||!confirm}>{busy?'Queueing…':'Queue announcement'}</Btn></form>{result&&<p role="status" className="text-sm text-slate-700">{result}</p>}</Card>
}

function HealthPanel(){
  const [stats,setStats]=useState<Record<string,number>|null>(null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const load=useCallback(async()=>{setBusy(true);try{const result=await adminGet<{stats:Record<string,number>}>('/api/admin/health');setStats(result.stats);setError('');}catch(e){setError(e instanceof Error?e.message:'Could not load system health.');}finally{setBusy(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const values:Record<string,string>={agents:'Registered agents',active_tenants:'Active agency subscriptions',pending_vouchers:'Pending payment reviews',storage_objects:'Stored objects',storage_bytes:'Storage used',sessions_started_today:'Sessions started today',admin_sessions_active:'Admin sessions active'};
  return <div className="grid gap-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-bold">Database health</h2><p className="text-sm text-slate-600">Live aggregate counts from Supabase. No client records or file names are exposed here.</p></div><Btn variant="ghost" disabled={busy} onClick={()=>void load()}>{busy?'Refreshing…':'Refresh'}</Btn></div>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(values).map(([key,label])=><Card key={key} className="p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold">{stats?key==='storage_bytes'?`${(stats[key]/1024/1024).toFixed(2)} MB`:(stats[key]||0).toLocaleString():'—'}</p>{key==='storage_bytes'&&stats&&<p className="text-xs text-slate-500">{(stats[key]||0).toLocaleString()} bytes</p>}</Card>)}</div><p className="text-xs text-slate-500">Sessions started today counts Supabase Auth sessions created since midnight UTC; it is an activity indicator and may include expired tokens.</p></div>
}

function ExamPassAdmin({ settings, orders, mutate, onRefresh }: { settings: any; orders: any[]; mutate: (payload: Record<string, unknown>) => Promise<boolean>; onRefresh: () => Promise<void> }) {
  const [price, setPrice] = useState(settings?.price ?? 0);
  const [instructions, setInstructions] = useState(settings?.payment_instructions || '');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setPrice(settings?.price ?? 0); setInstructions(settings?.payment_instructions || ''); }, [settings?.price, settings?.payment_instructions]);
  async function save(e: any) {
    e.preventDefault(); setSaving(true);
    await mutate({ action: 'update_exam_pass_settings', price: Number(price), payment_instructions: instructions });
    setSaving(false);
  }
  return <div className="grid gap-6">
    <form onSubmit={save} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <div><h2 className="font-bold">Exam pass settings</h2><p className="mt-1 text-sm text-slate-600">Set a price in NPR to enable paid passes. Candidates must sign in and have an active, approved pass before starting an exam.</p></div>
      <Field label="Price per attempt (NPR)" required type="number" min="0" max="1000000" step="0.01" value={price} onChange={(e: any) => setPrice(e.target.value)} />
      <label className="grid gap-1 text-sm font-medium">Payment instructions for customers<textarea maxLength={2000} rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-normal" placeholder="Wallet ID, bank details, or contact instructions" /></label>
      <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save pass settings'}</Btn>
    </form>
    <section><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Receipt requests</h2><Btn variant="ghost" onClick={onRefresh}>Refresh receipts</Btn></div>
      {!orders.length ? <Card className="p-5 text-sm text-slate-600">No receipt requests yet.</Card> : <div className="grid gap-3">{orders.map((order) => <Card key={order.id} className="grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto] md:items-center">
        <div><p className="font-semibold">{order.name} · <MaskedPhone value={order.phone} /></p><p className="text-sm text-slate-600">{order.currency} {Number(order.amount).toLocaleString()} · {order.payment_method}</p></div>
        <div><p className="text-sm">Reference: <span className="font-mono">{order.receipt_reference}</span></p><p className="text-xs capitalize text-slate-500">{order.status} · {new Date(order.created_at).toLocaleString()}</p></div>
        {order.status === 'pending' ? <div className="flex gap-2"><Btn onClick={() => mutate({ action: 'review_exam_pass', id: order.id, decision: 'approve' })}>Approve</Btn><Btn variant="ghost" onClick={() => mutate({ action: 'review_exam_pass', id: order.id, decision: 'reject' })}>Reject</Btn></div> : <span className="text-sm text-slate-500">{order.status === 'approved' ? 'Pass issued' : order.status === 'redeemed' ? 'Pass used' : 'Reviewed'}</span>}
      </Card>)}</div>}
    </section>
  </div>;
}

function Configuration({ companies, coupons, mutate }: { companies: any[]; coupons: any[]; mutate: (payload: Record<string, unknown>) => Promise<boolean> }) {
  const [company, setCompany] = useState(''); const [tds, setTds] = useState('20');
  const [tdi, setTdi] = useState('{"A":100,"B":4,"C":2,"D":1}'); const [bdi, setBdi] = useState('{"A":100,"B":4,"C":2,"D":1}');
  const [editingId, setEditingId] = useState('');
  const [code, setCode] = useState(''); const [discount, setDiscount] = useState(''); const [from, setFrom] = useState(''); const [until, setUntil] = useState(''); const [maxUses,setMaxUses]=useState('');
  const [error, setError] = useState('');
  const clearCompanyForm = () => {
    setEditingId('');
    setCompany('');
    setTds('20');
    setTdi('{"A":100,"B":4,"C":2,"D":1}');
    setBdi('{"A":100,"B":4,"C":2,"D":1}');
    setError('');
  };
  return <div className="grid gap-6 lg:grid-cols-2">
    <Card className="grid content-start gap-4 p-5"><div><h2 className="font-bold">Company tax and incentive rules</h2><p className="mt-1 text-sm text-slate-600">TDS is applied to gross commission. TDI and BDI layer rates can be configured independently for each company.</p></div>
      <form className="grid gap-3" onSubmit={async (e) => { e.preventDefault(); setError(''); try { const tdiRules = JSON.parse(tdi); const bdiRules = JSON.parse(bdi); if (await mutate({ action: 'save_company_rule', ...(editingId ? { id: editingId } : {}), company, tds_rate: Number(tds), tdi_rules: tdiRules, bdi_rules: bdiRules })) clearCompanyForm(); } catch { setError('Enter valid JSON for the TDI and BDI layer percentages.'); } }}>
        <Field label="Insurance company" required value={company} onChange={(e: any) => setCompany(e.target.value)} />
        <Field label="TDS rate (%)" type="number" min="0" max="100" step="0.01" required value={tds} onChange={(e: any) => setTds(e.target.value)} />
        <label className="grid gap-1 text-sm font-medium">TDI layer rates (%)<textarea rows={2} value={tdi} onChange={(e) => setTdi(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-normal" /></label>
        <label className="grid gap-1 text-sm font-medium">BDI layer rates (%)<textarea rows={2} value={bdi} onChange={(e) => setBdi(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-normal" /></label>
        <p className="text-xs text-slate-500">Enter independent A/B/C/D percentages, for example {'{"A":100,"B":4,"C":2,"D":1}'}.</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Btn type="submit">{editingId ? 'Update company rules' : 'Save company rule'}</Btn>
          {editingId && <Btn type="button" variant="ghost" onClick={clearCompanyForm}>Cancel edit</Btn>}
        </div>
      </form>
      <DataTable name="company-rules" rows={companies} cols={[
        { k: 'company', h: 'Company' },
        { k: 'tds_rate', h: 'TDS %' },
        { k: 'tdi_rules', h: 'TDI layer %', render: (r) => JSON.stringify(r.tdi_rules || {}) },
        { k: 'bdi_rules', h: 'BDI layer %', render: (r) => JSON.stringify(r.bdi_rules || {}) },
        { k: 'updated_at', h: 'Updated', render: (r) => r.updated_at?.slice(0, 10) },
        { k: 'actions', h: 'Actions', render: (r) => <div className="flex gap-2">
          <button type="button" className="text-xs font-semibold text-[#0B4F8A] underline" onClick={() => {
            setEditingId(r.id);
            setCompany(r.company || '');
            setTds(String(r.tds_rate ?? 20));
            setTdi(JSON.stringify(r.tdi_rules || {}));
            setBdi(JSON.stringify(r.bdi_rules || {}));
            setError('');
          }}>Edit</button>
          <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => {
            if (window.confirm(`Delete incentive and TDS rules for ${r.company}? Calculations will fall back to the system default.`)) {
              void mutate({ action: 'delete_company_rule', id: r.id });
              if (editingId === r.id) clearCompanyForm();
            }
          }}>Delete</button>
        </div> },
      ]} />
    </Card>
    <Card className="grid content-start gap-4 p-5"><div><h2 className="font-bold">Coupon codes</h2><p className="mt-1 text-sm text-slate-600">Coupons are stored for subscription and checkout validation.</p></div>
      <form className="grid gap-3" onSubmit={async (e) => { e.preventDefault(); if (await mutate({ action: 'create_coupon', code, discount_percent: Number(discount), valid_from: from || null, valid_until: until || null, max_redemptions:maxUses||null })) { setCode(''); setDiscount(''); setFrom(''); setUntil(''); setMaxUses(''); } }}>
        <Field label="Code" required value={code} onChange={(e: any) => setCode(e.target.value.toUpperCase())} />
        <Field label="Discount (%)" type="number" min="0.01" max="99.99" step="0.01" required value={discount} onChange={(e: any) => setDiscount(e.target.value)} />
        <Field label="Starts (optional)" type="date" value={from} onChange={(e: any) => setFrom(e.target.value)} />
        <Field label="Expires (optional)" type="date" value={until} onChange={(e: any) => setUntil(e.target.value)} />
        <Field label="Maximum redemptions (optional)" type="number" min="1" step="1" value={maxUses} onChange={(e:any)=>setMaxUses(e.target.value)} />
        <Btn type="submit">Create coupon</Btn>
      </form>
      <DataTable name="coupons" rows={coupons} cols={[{ k: 'code', h: 'Code' }, { k: 'discount_percent', h: 'Discount %' }, { k: 'redemption_count', h: 'Used', render:(r)=>`${r.redemption_count}${r.max_redemptions?` / ${r.max_redemptions}`:''}` }, { k: 'valid_from', h:'Starts',render:(r)=>r.valid_from?.slice(0,10)}, { k: 'valid_until', h: 'Expires', render: (r) => r.valid_until?.slice(0, 10) || 'Never' },{k:'active',h:'Status',render:(r)=><Sel v={r.active?'active':'inactive'} opts={['active','inactive']} on={v=>mutate({action:'update_coupon',id:r.id,active:v==='active'})}/>}]} />
    </Card>
  </div>;
}

const examCols = [
  { k: 'name', h: 'Name' }, { k: 'phone', h: 'Phone', render: (r: any) => <MaskedPhone value={r.phone} />, csv: (r: any) => maskPhone(r.phone) },
  { k: 'score', h: 'Marks', render: (r: any) => (r.submitted_at ? `${r.score}/${r.max_marks}` : 'In progress'), csv: (r: any) => (r.submitted_at ? r.score : '') },
  { k: 'passed', h: 'Result', render: (r: any) => (r.submitted_at ? <Badge tone={r.passed ? 'green' : 'red'}>{r.passed ? 'Pass' : 'Fail'}</Badge> : '-'), csv: (r: any) => (r.submitted_at ? (r.passed ? 'Pass' : 'Fail') : '') },
  { k: 'cert_id', h: 'Certificate' }, { k: 'created_at', h: 'Started', render: (r: any) => new Date(r.created_at).toLocaleString() },
];

type SelectOption = string | { value: string; label: string };

function Sel({ v, opts, on }: { v: string; opts: SelectOption[]; on: (v: string) => void }) {
  return <select value={v} onChange={(e) => on(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm">{opts.map((option) => {
    const value = typeof option === 'string' ? option : option.value;
    const label = typeof option === 'string' ? option : option.label;
    return <option key={value} value={value}>{label}</option>;
  })}</select>;
}

function Finance({ P, POL, inRange, name, companies, from, to, setFrom, setTo, mutate }: any) {
  const companyRates = companyRulesToRateMap(companies);
  const [f, setF] = useState<any>({ plan_type: 'endowment', premium_mode: 'regular', term_years: 15, issue_date: today() });
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const agents = P.filter((p: any) => p.role === 'agent');

  const rows = agents.map((a: any) => {
    const L = layersOf(a.id, P);
    const prod = (['A', 'B', 'C', 'D'] as const).flatMap((l) => inRange.filter((p: any) => L[l].includes(p.agent_id)).map((p: any) => ({ ...p, layer: l })));
    const tdi = calcIncentive(prod, 'TDI', companyRates), bdi = calcIncentive(prod, 'BDI', companyRates);
    const self = inRange.filter((p: any) => p.agent_id === a.id);
    return { id: a.id, name: a.name, count: self.length, premium: self.reduce((s: number, p: any) => s + Number(p.premium), 0), weighted: self.reduce((s: number, p: any) => s + weighted(p), 0), tdi: tdi.totalCredit, bdi: bdi.totalCredit };
  });

  async function add(e: any) {
    e.preventDefault();
    const saved = await mutate({ action: 'create_policy', ...f });
    if (saved) setF({ ...f, client_name: '', premium: '' });
  }

  return (
    <div className="grid gap-8">
      <Card className="no-print flex flex-wrap items-end gap-3 p-4">
        <Field label="From" type="date" value={from} onChange={(e: any) => setFrom(e.target.value)} />
        <Field label="To" type="date" value={to} onChange={(e: any) => setTo(e.target.value)} />
      </Card>
      <div>
        <h2 className="mb-3 font-bold">Agent performance and incentive credit</h2>
        <DataTable name="agent-performance" rows={rows} cols={[
          { k: 'name', h: 'Agent' }, { k: 'count', h: 'Policies' },
          { k: 'premium', h: 'Premium', render: (r: any) => npr(r.premium), csv: (r: any) => r.premium },
          { k: 'weighted', h: 'Weighted', render: (r: any) => npr(r.weighted), csv: (r: any) => r.weighted },
          { k: 'tdi', h: 'TDI credit', render: (r: any) => npr(r.tdi), csv: (r: any) => r.tdi },
          { k: 'bdi', h: 'BDI credit', render: (r: any) => npr(r.bdi), csv: (r: any) => r.bdi },
        ]} />
      </div>
      <form onSubmit={add} className="no-print grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <h2 className="font-bold sm:col-span-4">Record a policy for an agent</h2>
        <Field label="Agent" as="select" required value={f.agent_id || ''} onChange={set('agent_id')}><option value="">Choose</option>{agents.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}</Field>
        <Field label="Client" required value={f.client_name || ''} onChange={set('client_name')} />
        <Field label="Plan" as="select" value={f.plan_type} onChange={set('plan_type')}>{PLANS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Field>
        <Field label="Mode" as="select" value={f.premium_mode} onChange={set('premium_mode')}><option value="regular">Regular</option><option value="single">Single</option></Field>
        <Field label="Term (years)" type="number" min="1" value={f.term_years} onChange={set('term_years')} />
        <Field label="Premium (NPR)" type="number" required value={f.premium || ''} onChange={set('premium')} />
        <Field label="Issue date" type="date" required value={f.issue_date} onChange={set('issue_date')} />
        <Btn type="submit" className="self-end">Add policy</Btn>
      </form>
      <div>
        <h2 className="mb-3 font-bold">Policy ledger</h2>
        <DataTable name="policies" rows={inRange} cols={[
          { k: 'issue_date', h: 'Issued' }, { k: 'agent', h: 'Agent', render: (r: any) => name[r.agent_id], csv: (r: any) => name[r.agent_id] },
          { k: 'client_name', h: 'Client' },
          { k: 'client_phone', h: 'Phone', render: (r: any) => r.client_phone || '—', csv: (r: any) => r.client_phone || '' },
          { k: 'company', h: 'Company', render: (r: any) => <CompanyBadge company={r.company} />, csv: (r: any) => r.company || '' },
          { k: 'plan', h: 'Plan', render: (r: any) => planName(r.plan_type), csv: (r: any) => planName(r.plan_type) },
          { k: 'premium_mode', h: 'Mode' }, { k: 'term_years', h: 'Term' },
          { k: 'premium', h: 'Premium', render: (r: any) => npr(r.premium), csv: (r: any) => r.premium },
          { k: 'count', h: 'Counts', render: (r: any) => `${weightPct(r.premium_mode, r.term_years) * 100}%`, csv: (r: any) => weightPct(r.premium_mode, r.term_years) * 100 },
        ]} />
      </div>
    </div>
  );
}

function Schemes({ P, schemes, status, mutate }: any) {
  const [n, setN] = useState<any>({});
  const [sel, setSel] = useState('');
  const [edits, setEdits] = useState<Record<string, any>>({});
  const cur = schemes.find((s: any) => s.id === sel);
  const statusOf = (aid: string) => ({ ...(status.find((x: any) => x.scheme_id === sel && x.agent_id === aid) || { achieved: 0, status: 'pending', note: '' }), ...(edits[aid] || {}) });

  async function create(e: any) {
    e.preventDefault();
    const saved = await mutate({ action: 'create_scheme', ...n });
    if (saved) setN({});
  }
  async function saveRow(aid: string) {
    const s = statusOf(aid);
    const saved = await mutate({ action: 'save_scheme_status', scheme_id: sel, agent_id: aid, achieved: Number(s.achieved || 0), status: s.status, note: s.note || null });
    if (saved) setEdits({ ...edits, [aid]: undefined });
  }
  const upd = (aid: string, k: string, v: any) => setEdits({ ...edits, [aid]: { ...(edits[aid] || {}), [k]: v } });

  return (
    <div className="grid gap-6">
      <form onSubmit={create} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <h2 className="font-bold sm:col-span-4">New monthly scheme</h2>
        <Field label="Title" required value={n.title || ''} onChange={(e: any) => setN({ ...n, title: e.target.value })} />
        <Field label="Month" placeholder="Kartik 2083" value={n.month_label || ''} onChange={(e: any) => setN({ ...n, month_label: e.target.value })} />
        <Field label="Target (NPR)" type="number" value={n.target || ''} onChange={(e: any) => setN({ ...n, target: e.target.value })} />
        <Field label="Criteria" value={n.criteria || ''} onChange={(e: any) => setN({ ...n, criteria: e.target.value })} />
        <Btn type="submit">Create scheme</Btn>
      </form>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Update qualification for" as="select" value={sel} onChange={(e: any) => { setSel(e.target.value); setEdits({}); }}>
          <option value="">Choose a scheme</option>{schemes.map((s: any) => <option key={s.id} value={s.id}>{s.title} ({s.month_label})</option>)}
        </Field>
        {cur && <Btn variant="ghost" onClick={() => mutate({ action: 'update_scheme', id: cur.id, active: !cur.active })}>{cur.active ? 'Hide from agents' : 'Show to agents'}</Btn>}
      </div>
      {cur && (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr><th className="px-3 py-2">Agent</th><th>Achieved (NPR)</th><th>Status</th><th>Note</th><th /></tr></thead>
            <tbody>
              {P.map((a: any) => { const s = statusOf(a.id); return (
                <tr key={a.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{a.name}</td>
                  <td><input type="number" value={s.achieved} onChange={(e) => upd(a.id, 'achieved', e.target.value)} className="w-32 rounded-md border border-slate-300 px-2 py-1" /></td>
                  <td><Sel v={s.status} opts={['pending', 'qualified', 'not_qualified']} on={(v) => upd(a.id, 'status', v)} /> <Badge tone={schemeTone[s.status]}>{s.status.replace('_', ' ')}</Badge></td>
                  <td><input value={s.note || ''} onChange={(e) => upd(a.id, 'note', e.target.value)} className="w-56 rounded-md border border-slate-300 px-2 py-1" /></td>
                  <td className="px-3"><Btn variant="dark" onClick={() => saveRow(a.id)}>Save</Btn></td>
                </tr>); })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
