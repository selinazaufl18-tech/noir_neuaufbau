-- NOIR AI: Character relationship levels and milestone rewards
create table if not exists public.noir_character_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null,
  message_count integer not null default 0 check (message_count between 0 and 2000),
  rewards jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, character_id)
);
alter table public.noir_character_progress enable row level security;
grant select, insert, update on public.noir_character_progress to authenticated;
drop policy if exists "Users read own character progress" on public.noir_character_progress;
create policy "Users read own character progress"
on public.noir_character_progress for select to authenticated
using (user_id = auth.uid());
drop policy if exists "Users insert own character progress" on public.noir_character_progress;
create policy "Users insert own character progress"
on public.noir_character_progress for insert to authenticated
with check (user_id = auth.uid());
drop policy if exists "Users update own character progress" on public.noir_character_progress;
create policy "Users update own character progress"
on public.noir_character_progress for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
