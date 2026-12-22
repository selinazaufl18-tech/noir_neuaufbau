-- NOIR AI: versionierte Bestätigung der Datenschutzhinweise
-- Im Supabase SQL Editor ausführen.
-- Die Bestätigung ist eine Kenntnisnahme der Datenschutzhinweise, keine pauschale DSGVO-Einwilligung.

create table if not exists public.noir_privacy_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  policy_version text not null,
  acknowledged_at timestamptz not null default now(),
  unique (user_id, policy_version)
);

alter table public.noir_privacy_acceptances enable row level security;
revoke all on public.noir_privacy_acceptances from anon;
grant select, insert on public.noir_privacy_acceptances to authenticated;

drop policy if exists "Users can read own privacy acknowledgements" on public.noir_privacy_acceptances;
create policy "Users can read own privacy acknowledgements"
on public.noir_privacy_acceptances for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can record own privacy acknowledgement" on public.noir_privacy_acceptances;
create policy "Users can record own privacy acknowledgement"
on public.noir_privacy_acceptances for insert to authenticated
with check (user_id = auth.uid());

