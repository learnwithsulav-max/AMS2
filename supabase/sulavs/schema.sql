-- SulavS marketplace schema
-- Run in Supabase SQL Editor against the target project.
-- Safe alongside the existing LearnWithSulav profiles and auth trigger.

begin;
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  role text not null default 'CUSTOMER'
    check (role in ('agent', 'admin', 'CUSTOMER', 'VENDOR', 'ADMIN')),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists role text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();

do $$
declare
  constraint_record record;
begin
  for constraint_record in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.profiles drop constraint %I', constraint_record.conname);
  end loop;
  alter table public.profiles
    add constraint profiles_role_check
    check (role in ('agent', 'admin', 'CUSTOMER', 'VENDOR', 'ADMIN'));
end $$;

-- Legacy records may share a phone; enforce uniqueness for marketplace accounts only.
create unique index if not exists profiles_marketplace_phone_unique
  on public.profiles(phone)
  where phone is not null and role in ('CUSTOMER', 'VENDOR', 'ADMIN');

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_np text not null,
  slug text not null unique,
  description text,
  icon_name text,
  status text not null default 'COMING_SOON'
    check (status in ('ACTIVE', 'COMING_SOON', 'DISABLED')),
  commission_percent numeric(5,2) not null default 15.00,
  sort_order integer not null default 0
);

create table if not exists public.service_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.service_categories(id) on delete cascade,
  title text not null,
  base_price numeric(12,2) not null check (base_price >= 0),
  price_display text not null,
  warranty_days integer not null default 7 check (warranty_days >= 0),
  is_active boolean not null default true
);

create table if not exists public.service_areas (
  id uuid primary key default gen_random_uuid(),
  area_name text not null unique,
  zone text not null check (zone in ('ZONE_A', 'ZONE_B', 'ZONE_C')),
  visit_fee numeric(12,2) not null default 300,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.vendor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  category_ids uuid[] not null default '{}',
  covered_area_ids uuid[] not null default '{}',
  wallet_balance numeric(12,2) not null default 0 check (wallet_balance >= 0),
  citizenship_number text,
  citizenship_doc_url text,
  kyc_status text not null default 'PENDING'
    check (kyc_status in ('PENDING', 'APPROVED', 'REJECTED')),
  is_online boolean not null default false,
  rating_avg numeric(3,2) not null default 5.00 check (rating_avg between 0 and 5)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  customer_id uuid not null references public.profiles(id),
  vendor_id uuid references public.profiles(id),
  category_id uuid not null references public.service_categories(id),
  service_item_id uuid not null references public.service_items(id),
  area_id uuid not null references public.service_areas(id),
  landmark_address text not null,
  preferred_slot text,
  estimated_labor_cost numeric(12,2) not null check (estimated_labor_cost >= 0),
  final_labor_cost numeric(12,2),
  commission_amount numeric(12,2),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  warranty_expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendor_profiles(user_id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  type text not null check (type in ('CREDIT_TOPUP', 'DEBIT_COMMISSION', 'PROMO_BONUS')),
  amount numeric(12,2) not null check (amount >= 0),
  payment_method text check (payment_method in ('ESEWA', 'KHALTI', 'FONEPAY', 'ADMIN')),
  receipt_url text,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'VERIFIED', 'REJECTED')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists bookings_customer_idx on public.bookings(customer_id);
create index if not exists bookings_vendor_idx on public.bookings(vendor_id);
create index if not exists wallet_vendor_idx on public.wallet_transactions(vendor_id);

-- Add marketplace role handling without replacing the existing AMS auth trigger.
create or replace function public.handle_sulavs_marketplace_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  v_role := upper(coalesce(
    new.raw_user_meta_data->>'marketplace_role',
    new.raw_user_meta_data->>'role',
    ''
  ));

  if v_role not in ('CUSTOMER', 'VENDOR') then
    return new;
  end if;

  update public.profiles
  set full_name = coalesce(
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'name',
        full_name
      ),
      phone = coalesce(new.phone, new.raw_user_meta_data->>'phone', phone),
      email = coalesce(new.email, email),
      role = v_role
  where id = new.id;

  if not found then
    raise exception 'Profile missing for newly created marketplace user %', new.id;
  end if;

  if v_role = 'VENDOR' then
    insert into public.vendor_profiles(user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

revoke execute on function public.handle_sulavs_marketplace_user() from public, anon, authenticated;
grant execute on function public.handle_sulavs_marketplace_user() to supabase_auth_admin;

drop trigger if exists sulavs_marketplace_user_created on auth.users;
create trigger sulavs_marketplace_user_created
  after insert on auth.users
  for each row execute function public.handle_sulavs_marketplace_user();

-- Completion trigger implements the 7-day digital warranty.
create or replace function public.set_booking_warranty()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.status = 'COMPLETED'
     and (
       tg_op = 'INSERT'
       or (tg_op = 'UPDATE'
           and (old.status is distinct from 'COMPLETED'
                or new.warranty_expires_at is null))
     ) then
    new.warranty_expires_at := now() + interval '7 days';
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_warranty_trigger on public.bookings;
create trigger bookings_warranty_trigger
  before update of status on public.bookings
  for each row execute function public.set_booking_warranty();

drop trigger if exists bookings_warranty_insert_trigger on public.bookings;
create trigger bookings_warranty_insert_trigger
  before insert on public.bookings
  for each row execute function public.set_booking_warranty();

-- Atomic vendor booking acceptance.
create or replace function public.accept_booking(p_booking_id uuid)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vendor public.vendor_profiles%rowtype;
  v_booking public.bookings%rowtype;
  v_category public.service_categories%rowtype;
  v_commission numeric(12,2);
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_vendor
  from public.vendor_profiles
  where user_id = auth.uid()
  for update;

  if not found then
    raise exception 'Vendor profile not found';
  end if;

  if (select role from public.profiles where id = auth.uid()) <> 'VENDOR' then
    raise exception 'Vendor access required';
  end if;

  if v_vendor.kyc_status <> 'APPROVED' then
    raise exception 'Vendor KYC approval required';
  end if;

  if not v_vendor.is_online then
    raise exception 'Vendor must be online to accept jobs';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found';
  end if;

  if v_booking.status <> 'PENDING' then
    raise exception 'Booking is no longer available';
  end if;

  select * into v_category
  from public.service_categories
  where id = v_booking.category_id;

  v_commission := greatest(v_booking.estimated_labor_cost * coalesce(v_category.commission_percent, 15) / 100, 45);

  if v_vendor.wallet_balance < v_commission
     or v_vendor.wallet_balance < 200 then
    raise exception 'Insufficient wallet balance (Min Rs. 200 required). Top up via eSewa/Khalti.';
  end if;

  update public.vendor_profiles
  set wallet_balance = wallet_balance - v_commission
  where user_id = auth.uid();

  insert into public.wallet_transactions (
    vendor_id, booking_id, type, amount, payment_method, status
  ) values (
    auth.uid(), p_booking_id, 'DEBIT_COMMISSION', v_commission, 'ADMIN', 'VERIFIED'
  );

  update public.bookings
  set vendor_id = auth.uid(),
      status = 'ASSIGNED',
      commission_amount = v_commission
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

revoke execute on function public.accept_booking(uuid) from public, anon;
grant execute on function public.accept_booking(uuid) to authenticated;

-- Role helpers
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and upper(role) = 'ADMIN'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Prevent clients from elevating their own role. Admin updates remain allowed.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null
     and new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Only administrators may change profiles.role';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger
  before update of role on public.profiles
  for each row execute function public.protect_profile_role();

create or replace function public.protect_vendor_financial_state()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null
     and auth.uid() = old.user_id
     and not public.is_admin()
     and (
       new.wallet_balance is distinct from old.wallet_balance
       or new.kyc_status is distinct from old.kyc_status
       or new.rating_avg is distinct from old.rating_avg
     ) then
    raise exception 'Only administrators may change vendor wallet, KYC status, or rating';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_vendor_financial_state_trigger on public.vendor_profiles;
create trigger protect_vendor_financial_state_trigger
  before update on public.vendor_profiles
  for each row execute function public.protect_vendor_financial_state();

-- RLS
alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.service_items enable row level security;
alter table public.service_areas enable row level security;
alter table public.vendor_profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.wallet_transactions enable row level security;

grant usage on schema public to anon, authenticated;
grant select on
  public.service_categories,
  public.service_items,
  public.service_areas
to anon, authenticated;
grant select, insert, update on
  public.profiles,
  public.vendor_profiles,
  public.bookings,
  public.wallet_transactions
to authenticated;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories public read" on public.service_categories;
create policy "categories public read" on public.service_categories
  for select using (true);

drop policy if exists "categories admin write" on public.service_categories;
create policy "categories admin write" on public.service_categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "items public read" on public.service_items;
create policy "items public read" on public.service_items
  for select using (true);

drop policy if exists "items admin write" on public.service_items;
create policy "items admin write" on public.service_items
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "areas public read" on public.service_areas;
create policy "areas public read" on public.service_areas
  for select using (true);

drop policy if exists "areas admin write" on public.service_areas;
create policy "areas admin write" on public.service_areas
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "vendors read own or admin" on public.vendor_profiles;
create policy "vendors read own or admin" on public.vendor_profiles
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "vendors update own" on public.vendor_profiles;
create policy "vendors update own" on public.vendor_profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "vendors insert own" on public.vendor_profiles;
create policy "vendors insert own" on public.vendor_profiles
  for insert with check (user_id = auth.uid());

drop policy if exists "vendors admin write" on public.vendor_profiles;
create policy "vendors admin write" on public.vendor_profiles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "bookings customer read" on public.bookings;
create policy "bookings customer read" on public.bookings
  for select using (customer_id = auth.uid() or vendor_id = auth.uid() or public.is_admin());

drop policy if exists "vendors read eligible pending bookings" on public.bookings;
create policy "vendors read eligible pending bookings" on public.bookings
  for select using (
    status = 'PENDING'
    and exists (
      select 1
      from public.vendor_profiles vp
      join public.profiles p on p.id = vp.user_id
      where vp.user_id = auth.uid()
        and upper(p.role) = 'VENDOR'
        and vp.kyc_status = 'APPROVED'
        and vp.is_online
        and vp.category_ids @> array[bookings.category_id]
        and vp.covered_area_ids @> array[bookings.area_id]
    )
  );

drop policy if exists "bookings customer create" on public.bookings;
create policy "bookings customer create" on public.bookings
  for insert with check (
    customer_id = auth.uid()
    and status = 'PENDING'
    and vendor_id is null
    and final_labor_cost is null
    and commission_amount is null
    and warranty_expires_at is null
  );

drop policy if exists "bookings customer update" on public.bookings;
create policy "bookings customer update" on public.bookings
  for update using (customer_id = auth.uid() or vendor_id = auth.uid() or public.is_admin())
  with check (customer_id = auth.uid() or vendor_id = auth.uid() or public.is_admin());

drop policy if exists "wallet own or admin read" on public.wallet_transactions;
create policy "wallet own or admin read" on public.wallet_transactions
  for select using (vendor_id = auth.uid() or public.is_admin());

drop policy if exists "wallet own insert" on public.wallet_transactions;
create policy "wallet own insert" on public.wallet_transactions
  for insert with check (
    vendor_id = auth.uid()
    and type = 'CREDIT_TOPUP'
    and status = 'PENDING'
    and payment_method in ('ESEWA', 'KHALTI', 'FONEPAY')
  );

drop policy if exists "wallet admin update" on public.wallet_transactions;
create policy "wallet admin update" on public.wallet_transactions
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "wallet admin insert" on public.wallet_transactions;
create policy "wallet admin insert" on public.wallet_transactions
  for insert with check (public.is_admin());

-- Seed categories (idempotent).
insert into public.service_categories
  (name_en, name_np, slug, description, icon_name, status, commission_percent, sort_order)
values
  ('Electrician', 'विद्युत सेवा', 'electrician', 'Electrical inspection, repair and installation.', 'zap', 'ACTIVE', 15, 1),
  ('Plumber', 'प्लम्बिङ सेवा', 'plumber', 'Piping, taps, toilets and water-system repair.', 'droplets', 'ACTIVE', 15, 2),
  ('AC & Home Appliance Repair', 'AC तथा उपकरण मर्मत', 'ac-appliance-repair', 'Air conditioner and home appliance servicing.', 'wrench', 'ACTIVE', 15, 3),
  ('Home Cleaning & Pest Control', 'सरसफाइ सेवा', 'cleaning-pest-control', 'Cleaning and pest-control services.', 'sparkles', 'COMING_SOON', 15, 4),
  ('Insurance & Financial Advisory', 'बिमा तथा वित्त', 'insurance-financial', 'Insurance and financial guidance.', 'shield-check', 'COMING_SOON', 15, 5),
  ('Visa, Travel & Documentation', 'यात्रा तथा कागजात', 'travel-documentation', 'Travel and documentation assistance.', 'plane', 'COMING_SOON', 15, 6),
  ('IT, CCTV & Digital Services', 'प्रविधि तथा IT', 'it-cctv-digital', 'IT, CCTV and digital services.', 'computer', 'COMING_SOON', 15, 7)
on conflict (slug) do update set
  name_en = excluded.name_en,
  name_np = excluded.name_np,
  description = excluded.description,
  icon_name = excluded.icon_name,
  commission_percent = excluded.commission_percent,
  sort_order = excluded.sort_order;

-- Seed 17 corridor areas in geographical south-to-north order.
insert into public.service_areas (area_name, zone, visit_fee, is_active, sort_order)
values
  ('Belahiya', 'ZONE_A', 300, true, 1),
  ('Bhairahawa', 'ZONE_A', 300, true, 2),
  ('Padsari', 'ZONE_A', 300, true, 3),
  ('Thutipipal', 'ZONE_A', 300, true, 4),
  ('Lakhanchowk', 'ZONE_A', 300, true, 5),
  ('Kotihawa', 'ZONE_B', 300, true, 6),
  ('Madhauliya', 'ZONE_B', 300, true, 7),
  ('Bhalwari', 'ZONE_B', 300, true, 8),
  ('Manglapur', 'ZONE_B', 300, true, 9),
  ('Manigram', 'ZONE_B', 300, true, 10),
  ('Drivertole', 'ZONE_B', 300, true, 11),
  ('Sankharnagar', 'ZONE_B', 300, true, 12),
  ('Yogikuti', 'ZONE_C', 300, true, 13),
  ('Kalikanagar', 'ZONE_C', 300, true, 14),
  ('Butwal', 'ZONE_C', 300, true, 15),
  ('Traffic Chowk Butwal', 'ZONE_C', 300, true, 16),
  ('Golpark', 'ZONE_C', 300, true, 17)
on conflict (area_name) do update set
  zone = excluded.zone,
  visit_fee = excluded.visit_fee,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- Seed standardized rate card.
create unique index if not exists service_items_category_title_unique
  on public.service_items(category_id, title);

insert into public.service_items
  (category_id, title, base_price, price_display, warranty_days, is_active)
select c.id, v.title, v.base_price, v.price_display, 7, true
from (values
  ('electrician', 'Minimum Visit/Inspection', 300::numeric, 'Rs. 300'),
  ('electrician', 'Switch/Socket Repair', 250::numeric, 'Rs. 250 - 350'),
  ('electrician', 'Ceiling Fan Installation', 400::numeric, 'Rs. 400 - 500'),
  ('plumber', 'Minimum Visit/Inspection', 300::numeric, 'Rs. 300'),
  ('plumber', 'Tap/Faucet Replacement', 300::numeric, 'Rs. 300 - 400'),
  ('plumber', 'Water Tank Cleaning', 800::numeric, 'Rs. 800 - 1,200'),
  ('ac-appliance-repair', 'Minimum Visit/Inspection', 300::numeric, 'Rs. 300'),
  ('ac-appliance-repair', 'AC General Jet Servicing', 1200::numeric, 'Rs. 1,200 - 1,500'),
  ('ac-appliance-repair', 'AC Gas Refill', 3000::numeric, 'Rs. 3,000 - 4,500')
) as v(category_slug, title, base_price, price_display)
join public.service_categories c on c.slug = v.category_slug
on conflict (category_id, title) do update set
  base_price = excluded.base_price,
  price_display = excluded.price_display,
  warranty_days = excluded.warranty_days,
  is_active = excluded.is_active;

commit;
