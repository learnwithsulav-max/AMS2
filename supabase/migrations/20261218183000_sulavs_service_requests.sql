create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null,
  category text not null,
  message text not null check (char_length(message) between 5 and 1500),
  language text not null check (language in ('ne', 'en')),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.service_requests enable row level security;

revoke all on table public.service_requests from anon, authenticated;
grant select, update on table public.service_requests to authenticated;

create policy "admins manage sulavs service requests"
  on public.service_requests
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

comment on table public.service_requests is 'Public SulavS hub service requests; public submissions are handled by a server route using the service role.';
