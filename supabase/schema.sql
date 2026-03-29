-- ============================================================
-- TaskFlow — Full Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ────────────────────────────────────────────────────────────
-- TASKS
-- ────────────────────────────────────────────────────────────
create table if not exists public.tasks (
  id          uuid        primary key default gen_random_uuid(),
  title       text        not null,
  description text,
  status      text        not null default 'todo'
                          check (status in ('todo', 'in_progress', 'in_review', 'done')),
  priority    text        not null default 'normal'
                          check (priority in ('low', 'normal', 'high')),
  due_date    date,
  user_id     uuid        not null references auth.users(id) on delete cascade,
  position    integer     not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Users can manage their own tasks"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index tasks_user_id_status_idx on public.tasks(user_id, status);

-- ────────────────────────────────────────────────────────────
-- LABELS
-- ────────────────────────────────────────────────────────────
create table if not exists public.labels (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  color      text        not null,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.labels enable row level security;

create policy "Users can manage their own labels"
  on public.labels
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- TASK LABELS (junction)
-- ────────────────────────────────────────────────────────────
create table if not exists public.task_labels (
  task_id  uuid not null references public.tasks(id) on delete cascade,
  label_id uuid not null references public.labels(id) on delete cascade,
  primary key (task_id, label_id)
);

alter table public.task_labels enable row level security;

create policy "Users can manage task labels for their tasks"
  on public.task_labels
  for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  );

-- ────────────────────────────────────────────────────────────
-- TEAM MEMBERS
-- ────────────────────────────────────────────────────────────
create table if not exists public.team_members (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  color      text        not null,
  avatar_url text,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.team_members enable row level security;

create policy "Users can manage their own team members"
  on public.team_members
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- TASK ASSIGNEES (junction)
-- ────────────────────────────────────────────────────────────
create table if not exists public.task_assignees (
  task_id   uuid not null references public.tasks(id) on delete cascade,
  member_id uuid not null references public.team_members(id) on delete cascade,
  primary key (task_id, member_id)
);

alter table public.task_assignees enable row level security;

create policy "Users can manage task assignees for their tasks"
  on public.task_assignees
  for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  );

-- ────────────────────────────────────────────────────────────
-- COMMENTS
-- ────────────────────────────────────────────────────────────
create table if not exists public.comments (
  id         uuid        primary key default gen_random_uuid(),
  task_id    uuid        not null references public.tasks(id) on delete cascade,
  content    text        not null,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

create policy "Users can manage comments on their tasks"
  on public.comments
  for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  )
  with check (auth.uid() = user_id);

create index comments_task_id_idx on public.comments(task_id);

-- ────────────────────────────────────────────────────────────
-- ACTIVITY LOG
-- ────────────────────────────────────────────────────────────
create table if not exists public.activity_log (
  id         uuid        primary key default gen_random_uuid(),
  task_id    uuid        not null references public.tasks(id) on delete cascade,
  action     text        not null,
  old_value  text,
  new_value  text,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.activity_log enable row level security;

create policy "Users can view activity for their tasks"
  on public.activity_log
  for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  )
  with check (auth.uid() = user_id);

create index activity_log_task_id_idx on public.activity_log(task_id);
