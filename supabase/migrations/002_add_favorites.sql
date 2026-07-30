-- 鹏界 AI · 我的收藏
-- 在 Supabase Dashboard → SQL Editor 中运行此脚本（可重复执行，使用 IF NOT EXISTS / DROP POLICY IF EXISTS）

-- ---------------------------------------------------------------------------
-- favorite_messages：用户收藏的聊天消息
-- ---------------------------------------------------------------------------
create table if not exists public.favorite_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  message_id uuid not null references public.chat_messages (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  constraint favorite_messages_user_message_unique unique (user_id, message_id)
);

create index if not exists favorite_messages_user_id_idx
  on public.favorite_messages (user_id, created_at desc);

create index if not exists favorite_messages_session_id_idx
  on public.favorite_messages (session_id);

create index if not exists favorite_messages_message_id_idx
  on public.favorite_messages (message_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.favorite_messages enable row level security;

drop policy if exists "favorite_messages_select_own" on public.favorite_messages;
create policy "favorite_messages_select_own"
  on public.favorite_messages for select
  using (auth.uid() = user_id);

drop policy if exists "favorite_messages_insert_own" on public.favorite_messages;
create policy "favorite_messages_insert_own"
  on public.favorite_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.chat_sessions s
      where s.id = session_id
        and s.user_id = auth.uid()
    )
    and exists (
      select 1
      from public.chat_messages m
      where m.id = message_id
        and m.user_id = auth.uid()
        and m.session_id = session_id
    )
  );

drop policy if exists "favorite_messages_delete_own" on public.favorite_messages;
create policy "favorite_messages_delete_own"
  on public.favorite_messages for delete
  using (auth.uid() = user_id);
