-- SulavS Corporate Admin Dashboard Schema & Seed Data
-- Run in Supabase SQL Editor for project qsjihcpbobkpaudecbee

create table if not exists public.staff_members (
  id text primary key,
  name text not null,
  role_id text not null,
  role_label text not null,
  department text not null,
  has_login boolean not null default true,
  basic_salary numeric not null default 0,
  attendance text not null default 'Present',
  city text not null default 'Tilottama',
  created_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id text primary key,
  name text not null,
  category text not null,
  city text not null default 'Tilottama',
  pipeline_stage text not null default 'new_lead' check (pipeline_stage in ('new_lead', 'meeting_done', 'kyc_collected', 'live')),
  sales_rep text,
  pan_vat text,
  bank_details text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_tasks (
  id text primary key,
  team_id text not null,
  team_name text not null,
  label text not null,
  is_completed boolean not null default false,
  updated_at_label text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_payouts (
  id text primary key,
  vendor_name text not null,
  payment_method text not null,
  amount_npr numeric not null,
  tax_type text not null default 'VAT (1.5%)',
  status text not null default 'Pending Approval' check (status in ('Completed', 'Maker Initiated', 'Pending Approval')),
  initiated_by text not null,
  approved_by text,
  receipt_no text,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_code text not null,
  customer_name text not null,
  service_title text not null,
  city text not null default 'Kathmandu',
  vendor_name text not null,
  amount_npr numeric not null,
  status text not null default 'In Progress',
  eta text not null default '30 min',
  created_at timestamptz not null default now()
);

alter table public.staff_members enable row level security;
alter table public.vendors enable row level security;
alter table public.staff_tasks enable row level security;
alter table public.vendor_payouts enable row level security;
alter table public.orders enable row level security;

do $$
declare tbl text;
begin
  foreach tbl in array array['staff_members','vendors','staff_tasks','vendor_payouts','orders'] loop
    execute format('drop policy if exists "Admin full access on %I" on public.%I', tbl, tbl);
    execute format(
      'create policy "Admin full access on %I" on public.%I for all to authenticated using (exists (select 1 from public.profiles p where p.id = auth.uid() and lower(p.role) = ''admin'')) with check (exists (select 1 from public.profiles p where p.id = auth.uid() and lower(p.role) = ''admin''))',
      tbl, tbl
    );
  end loop;
end $$;

insert into public.staff_members (id, name, role_id, role_label, department, has_login, basic_salary, attendance, city) values
  ('st1', 'Sulav Sapkota', 'ceo', 'CEO / MD', 'Executive', true, 120000, 'Present', 'Tilottama'),
  ('st2', 'Rohan Shrestha', 'ops_manager', 'Operations Manager', 'Operations', true, 75000, 'Present', 'Kathmandu'),
  ('st3', 'Pradeep Adhikari', 'bd_manager', 'Business Development Manager', 'Sales', true, 60000, 'Present', 'Butwal'),
  ('st4', 'Aarav Acharya', 'sales_exec', 'Sales & Marketing Executive', 'Sales', true, 32000, 'Present', 'Tilottama'),
  ('st5', 'Sujan Neupane', 'sales_exec', 'Sales & Marketing Executive', 'Sales', true, 32000, 'Present', 'Bhairahawa'),
  ('st6', 'Ritu Magar', 'sales_exec', 'Sales & Marketing Executive', 'Sales', true, 32000, 'Late', 'Kathmandu'),
  ('st7', 'Sita Poudel', 'accountant', 'Accountant / Finance Officer', 'Finance', true, 45000, 'Present', 'Butwal'),
  ('st8', 'Asmita Gurung', 'hr_admin', 'HR & Admin Officer', 'HR & Admin', true, 42000, 'Present', 'Tilottama'),
  ('st9', 'Bikash Thapa', 'it_admin', 'IT Support & Systems Admin', 'IT & Tech', true, 48000, 'Present', 'Kathmandu'),
  ('st10', 'Nisha Karki', 'support_exec', 'Customer & Vendor Support', 'Support', true, 30000, 'Present', 'Butwal'),
  ('st11', 'Puja Bhandari', 'receptionist', 'Receptionist / Front Desk', 'Admin', true, 25000, 'Present', 'Tilottama'),
  ('st12', 'Ram Bahadur Thapa', 'office_assistant', 'Office Assistant / Peon', 'Admin', false, 18500, 'Present', 'Tilottama')
on conflict (id) do nothing;

insert into public.vendors (id, name, category, city, pipeline_stage, sales_rep, pan_vat, bank_details, note) values
  ('v1', 'Kathmandu Plumbers Association', 'Plumbing', 'Kathmandu', 'new_lead', 'Pradeep', '604128901', null, null),
  ('v2', 'Nirmal Home Cleaning', 'Home Cleaning', 'Tilottama', 'new_lead', 'Aarav', '609812345', null, null),
  ('v3', 'Express Electricians Ktm', 'Electrical', 'Kathmandu', 'new_lead', 'Pradeep', '601293847', null, null),
  ('v4', 'Quick Repair Services', 'Plumbing', 'Butwal', 'meeting_done', 'Pradeep', '302198475', 'Nabil Bank · 0191001245', null),
  ('v5', 'Lalitpur AC Servicing', 'AC Servicing', 'Kathmandu', 'meeting_done', 'Pradeep', '605432198', 'NIC Asia · 0451009912', null),
  ('v6', 'Shanti Pest Control', 'Pest Control', 'Bhairahawa', 'kyc_collected', 'Pradeep', '608771234', 'Global IME · 210400881', 'Verification Pending'),
  ('v7', 'Asha Beauty Home Care', 'Salon & Care', 'Tilottama', 'kyc_collected', 'Sujan', '607654321', 'eSewa · 9847011223', 'Verification Pending'),
  ('v8', 'Metro Delivery Services', 'Delivery', 'Kathmandu', 'live', 'Pradeep', '600112233', 'Nabil Bank · 0021007788', null),
  ('v9', 'Eco Clean Nepal', 'Home Cleaning', 'Butwal', 'live', 'Aarav', '609900112', 'Khalti · 9857044556', null)
on conflict (id) do nothing;

insert into public.staff_tasks (id, team_id, team_name, label, is_completed, updated_at_label) values
  ('s1', 't-sales', 'Sales Team', 'Call 15 new leads in Butwal & Tilottama', true, '10:30 AM'),
  ('s2', 't-sales', 'Sales Team', 'Collect PAN/VAT docs from 2 pest control vendors', true, '12:15 PM'),
  ('s3', 't-sales', 'Sales Team', 'Update Sales CRM pipeline stages', true, '02:40 PM'),
  ('s4', 't-sales', 'Sales Team', 'Follow up with Bhairahawa salon partners', true, '04:10 PM'),
  ('s5', 't-sales', 'Sales Team', 'Submit EOD B2B corporate pitch summary', false, 'Pending'),
  ('f1', 't-finance', 'Finance Team', 'Reconcile eSewa & Khalti merchant batch', true, '11:00 AM'),
  ('f2', 't-finance', 'Finance Team', 'Compute 1.5% VAT / 15% PAN TDS deductions', true, '01:30 PM'),
  ('f3', 't-finance', 'Finance Team', 'Queue > NPR 50,000 payouts for CEO approval', true, '03:15 PM'),
  ('f4', 't-finance', 'Finance Team', 'Archive ConnectIPS daily ledger PDF', false, 'Pending'),
  ('i1', 't-it', 'IT & Tech Support', 'Verify automated Postgres daily snapshot', true, '09:15 AM'),
  ('i2', 't-it', 'IT & Tech Support', 'Audit RBAC permissions for new sales hires', true, '01:05 PM'),
  ('i3', 't-it', 'IT & Tech Support', 'Activate 2 verified vendor portals', true, '03:50 PM'),
  ('i4', 't-it', 'IT & Tech Support', 'Review API webhook latency logs', false, 'Pending'),
  ('h1', 't-hr', 'HR & Admin', 'Mark 12-member attendance (incl. office assistant)', true, '10:05 AM'),
  ('h2', 't-hr', 'HR & Admin', 'Verify SSF 31% contribution schedule', true, '02:00 PM'),
  ('h3', 't-hr', 'HR & Admin', 'Approve weekly leave & dispatch log', false, 'Pending')
on conflict (id) do nothing;

insert into public.vendor_payouts (id, vendor_name, payment_method, amount_npr, tax_type, status, initiated_by, approved_by, receipt_no) values
  ('p1', 'Kathmandu Cleaning Services', 'eSewa', 42500, 'VAT (1.5%)', 'Completed', 'Sita Poudel', 'Rohan Shrestha', 'SV-PAY-8821'),
  ('p2', 'Raj Electricals Lalitpur', 'Khalti', 18200, 'PAN (15%)', 'Completed', 'Sita Poudel', 'Rohan Shrestha', 'SV-PAY-8822'),
  ('p3', 'Apex Pest Control', 'Bank Transfer (Nabil)', 68000, 'VAT (1.5%)', 'Pending Approval', 'Sita Poudel', null, null),
  ('p4', 'Smart Salon On-Demand', 'eSewa', 24150, 'PAN (15%)', 'Completed', 'Sita Poudel', 'Rohan Shrestha', 'SV-PAY-8824'),
  ('p5', 'Butwal Rapid Logistics', 'ConnectIPS', 84500, 'VAT (1.5%)', 'Maker Initiated', 'Sita Poudel', null, null)
on conflict (id) do nothing;

insert into public.orders (id, order_code, customer_name, service_title, city, vendor_name, amount_npr, status, eta) values
  ('o1', 'ORD-4091', 'Anil Sharma', 'Deep Home Cleaning (3BHK)', 'Tilottama', 'Eco Clean Nepal', 4500, 'In Progress', '35 min'),
  ('o2', 'ORD-4092', 'Manisha KC', 'Split AC Gas Refill', 'Kathmandu', 'Lalitpur AC Servicing', 3200, 'Dispatched', '15 min'),
  ('o3', 'ORD-4093', 'Dipesh Tharu', 'Emergency Pipe Leak Fix', 'Butwal', 'Quick Repair Services', 1400, 'Dispute', 'Escalated'),
  ('o4', 'ORD-4094', 'Sunita Rai', 'Same-Day Parcel Courier', 'Kathmandu', 'Metro Delivery Services', 450, 'Completed', 'Delivered'),
  ('o5', 'ORD-4095', 'Kamal Pandey', 'Termite Pest Treatment', 'Bhairahawa', 'Shanti Pest Control', 6800, 'In Progress', '1 hr')
on conflict (id) do nothing;

alter publication supabase_realtime add table public.staff_members, public.vendors, public.staff_tasks, public.vendor_payouts, public.orders;
