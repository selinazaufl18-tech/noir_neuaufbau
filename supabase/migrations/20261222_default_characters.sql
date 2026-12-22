-- NOIR AI: zentral bearbeitbare Standardcharaktere
-- In Supabase SQL Editor ausführen.
-- Alle angemeldeten Nutzer dürfen die aktuellen Standardcharaktere lesen.
-- Ausschließlich NOIR-Admins dürfen sie ändern.

create table if not exists public.noir_default_characters (
  id text primary key,
  character_data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.noir_default_characters enable row level security;
grant select, insert, update, delete on public.noir_default_characters to authenticated;

drop policy if exists "NOIR users can read standard characters" on public.noir_default_characters;
create policy "NOIR users can read standard characters"
on public.noir_default_characters
for select to authenticated
using (true);

drop policy if exists "NOIR admins can insert standard characters" on public.noir_default_characters;
create policy "NOIR admins can insert standard characters"
on public.noir_default_characters
for insert to authenticated
with check (public.is_noir_admin());

drop policy if exists "NOIR admins can update standard characters" on public.noir_default_characters;
create policy "NOIR admins can update standard characters"
on public.noir_default_characters
for update to authenticated
using (public.is_noir_admin())
with check (public.is_noir_admin());

drop policy if exists "NOIR admins can delete standard characters" on public.noir_default_characters;
create policy "NOIR admins can delete standard characters"
on public.noir_default_characters
for delete to authenticated
using (public.is_noir_admin());
