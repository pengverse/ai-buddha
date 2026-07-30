-- 鹏界 AI · 用户个人资料
-- 在 Supabase Dashboard → SQL Editor 中运行此脚本（可重复执行，使用 IF NOT EXISTS / DROP POLICY IF EXISTS）

-- ---------------------------------------------------------------------------
-- user_profiles：用户个人资料
-- ---------------------------------------------------------------------------
create table if not exists public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname varchar(255) not null default '同修',
  avatar_url text,
  bio text,
  extended_labels jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists user_profiles_updated_at_idx
  on public.user_profiles (updated_at desc);

-- ---------------------------------------------------------------------------
-- updated_at 自动维护
-- ---------------------------------------------------------------------------
create or replace function public.set_user_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_profiles_set_updated_at on public.user_profiles;
create trigger user_profiles_set_updated_at
  before update on public.user_profiles
  for each row
  execute function public.set_user_profiles_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.user_profiles enable row level security;

drop policy if exists "user_profiles_select_own" on public.user_profiles;
create policy "user_profiles_select_own"
  on public.user_profiles for select
  using (auth.uid() = id);

drop policy if exists "user_profiles_insert_own" on public.user_profiles;
create policy "user_profiles_insert_own"
  on public.user_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "user_profiles_update_own" on public.user_profiles;
create policy "user_profiles_update_own"
  on public.user_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- 新用户注册时自动创建初始资料
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  email_prefix text;
begin
  email_prefix := split_part(coalesce(new.email, ''), '@', 1);

  insert into public.user_profiles (id, nickname)
  values (
    new.id,
    case
      when email_prefix <> '' then email_prefix
      else '同修'
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row
  execute function public.handle_new_user_profile();

-- ---------------------------------------------------------------------------
-- 可选：为已有用户补建资料（仅插入缺失记录，可安全重复执行）
-- ---------------------------------------------------------------------------
insert into public.user_profiles (id, nickname)
select
  u.id,
  case
    when split_part(coalesce(u.email, ''), '@', 1) <> ''
      then split_part(u.email, '@', 1)
    else '同修'
  end
from auth.users u
where not exists (
  select 1
  from public.user_profiles p
  where p.id = u.id
);
