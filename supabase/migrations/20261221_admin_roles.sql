-- NOIR AI: Admin-Rollen, Charakterverwaltung und private Admin-Nachrichten
-- Vor dem Einsatz in Supabase SQL Editor ausführen.
-- Erwartet die bereits vorhandene Tabelle public.noir_admins(user_id uuid).

create or replace function public.is_noir_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.noir_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_noir_admin() from public;
grant execute on function public.is_noir_admin() to authenticated;

-- Admins dürfen alle Charaktere sehen, bearbeiten, anlegen und löschen.
drop policy if exists "NOIR admins can view all characters" on public.characters;
create policy "NOIR admins can view all characters"
on public.characters for select to authenticated
using (public.is_noir_admin());

drop policy if exists "NOIR admins can insert characters" on public.characters;
create policy "NOIR admins can insert characters"
on public.characters for insert to authenticated
with check (public.is_noir_admin());

drop policy if exists "NOIR admins can update all characters" on public.characters;
create policy "NOIR admins can update all characters"
on public.characters for update to authenticated
using (public.is_noir_admin())
with check (public.is_noir_admin());

drop policy if exists "NOIR admins can delete all characters" on public.characters;
create policy "NOIR admins can delete all characters"
on public.characters for delete to authenticated
using (public.is_noir_admin());

-- Admins dürfen Nutzerprofile lesen, damit sie Nutzer in der Admin-Oberfläche finden.
drop policy if exists "NOIR admins can view profiles" on public.profiles;
create policy "NOIR admins can view profiles"
on public.profiles for select to authenticated
using (public.is_noir_admin());

-- Private Nachrichten vom Admin an einen Nutzer.
create table if not exists public.noir_admin_messages (
  id uuid primary key default gen_random_uuid(),
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now()
);

alter table public.noir_admin_messages enable row level security;
grant select, insert on public.noir_admin_messages to authenticated;

drop policy if exists "NOIR users can read their admin messages" on public.noir_admin_messages;
create policy "NOIR users can read their admin messages"
on public.noir_admin_messages for select to authenticated
using (recipient_user_id = auth.uid() or public.is_noir_admin());

drop policy if exists "Only NOIR admins can send admin messages" on public.noir_admin_messages;
create policy "Only NOIR admins can send admin messages"
on public.noir_admin_messages for insert to authenticated
with check (sender_user_id = auth.uid() and public.is_noir_admin());

-- Admins dürfen auch Charakterbilder in fremden Nutzerordnern verwalten.
drop policy if exists "NOIR admins manage character storage" on storage.objects;
create policy "NOIR admins manage character storage"
on storage.objects for all to authenticated
using (bucket_id = 'noir-characters' and public.is_noir_admin())
with check (bucket_id = 'noir-characters' and public.is_noir_admin());
