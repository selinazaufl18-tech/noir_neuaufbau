-- NOIR Community Video Feed
create table if not exists public.noir_community_posts (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null,
  character_name text not null,
  character_image text,
  video_path text not null,
  video_url text not null,
  caption text default '',
  creator_username text not null,
  creator_avatar text,
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.noir_community_likes (
  post_id text not null references public.noir_community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(post_id,user_id)
);
create table if not exists public.noir_community_comments (
  id bigint generated always as identity primary key,
  post_id text not null references public.noir_community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
alter table public.noir_community_posts enable row level security;
alter table public.noir_community_likes enable row level security;
alter table public.noir_community_comments enable row level security;
drop policy if exists "Community posts are public" on public.noir_community_posts;
create policy "Community posts are public" on public.noir_community_posts for select using (true);
drop policy if exists "Users create own community posts" on public.noir_community_posts;
create policy "Users create own community posts" on public.noir_community_posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users delete own community posts" on public.noir_community_posts;
create policy "Users delete own community posts" on public.noir_community_posts for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Community likes are public" on public.noir_community_likes;
create policy "Community likes are public" on public.noir_community_likes for select using (true);
drop policy if exists "Users manage own likes" on public.noir_community_likes;
create policy "Users manage own likes" on public.noir_community_likes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Community comments are public" on public.noir_community_comments;
create policy "Community comments are public" on public.noir_community_comments for select using (true);
drop policy if exists "Users add own comments" on public.noir_community_comments;
create policy "Users add own comments" on public.noir_community_comments for insert to authenticated with check (auth.uid() = user_id);
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('noir-community-videos','noir-community-videos',true,52428800,array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=true,file_size_limit=52428800,allowed_mime_types=array['video/mp4','video/webm','video/quicktime'];
drop policy if exists "Public can view NOIR community videos" on storage.objects;
create policy "Public can view NOIR community videos" on storage.objects for select using (bucket_id='noir-community-videos');
drop policy if exists "Users upload own NOIR community videos" on storage.objects;
create policy "Users upload own NOIR community videos" on storage.objects for insert to authenticated with check (bucket_id='noir-community-videos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users delete own NOIR community videos" on storage.objects;
create policy "Users delete own NOIR community videos" on storage.objects for delete to authenticated using (bucket_id='noir-community-videos' and (storage.foldername(name))[1]=auth.uid()::text);

-- Keep the displayed like count synchronized with actual likes.
create or replace function public.noir_update_community_like_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.noir_community_posts
      set like_count = (select count(*) from public.noir_community_likes where post_id = new.post_id)
      where id = new.post_id;
    return new;
  else
    update public.noir_community_posts
      set like_count = (select count(*) from public.noir_community_likes where post_id = old.post_id)
      where id = old.post_id;
    return old;
  end if;
end;
$$;
drop trigger if exists noir_community_like_count_trigger on public.noir_community_likes;
create trigger noir_community_like_count_trigger
after insert or delete on public.noir_community_likes
for each row execute function public.noir_update_community_like_count();


-- SQL table privileges for authenticated NOIR users
grant select, insert, delete on public.noir_community_posts to authenticated;
grant select, insert, delete on public.noir_community_likes to authenticated;
grant select, insert on public.noir_community_comments to authenticated;
grant usage, select on sequence public.noir_community_comments_id_seq to authenticated;
