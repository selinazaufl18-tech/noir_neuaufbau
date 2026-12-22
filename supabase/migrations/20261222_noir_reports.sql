-- NOIR AI: zentraler, geschützter Meldebereich
-- In Supabase SQL Editor ausführen.
-- Nutzer dürfen eigene Meldungen einreichen; nur NOIR-Admins können alle Meldungen lesen und bearbeiten.

create table if not exists public.noir_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  chat_id text,
  character_id text,
  character_name text,
  report_type text not null default 'Sonstiges',
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

alter table public.noir_reports enable row level security;
grant insert on public.noir_reports to authenticated;
grant select, update on public.noir_reports to authenticated;

drop policy if exists "NOIR users can submit own reports" on public.noir_reports;
create policy "NOIR users can submit own reports"
on public.noir_reports for insert to authenticated
with check (reporter_user_id = auth.uid());

drop policy if exists "NOIR admins can read reports" on public.noir_reports;
create policy "NOIR admins can read reports"
on public.noir_reports for select to authenticated
using (public.is_noir_admin());

drop policy if exists "NOIR admins can update reports" on public.noir_reports;
create policy "NOIR admins can update reports"
on public.noir_reports for update to authenticated
using (public.is_noir_admin())
with check (public.is_noir_admin());
