-- Execute no SQL Editor do Supabase.
-- A autenticação usa auth.users; todas as tabelas de conteúdo pertencem a um usuário.
create extension if not exists pgcrypto;

create table if not exists public.worlds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  genre text,
  description text default '',
  rules text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  role text,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  summary text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.choices (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  consequence text default '',
  position integer not null default 0
);

create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  prompt_length integer not null default 0
);

alter table public.worlds enable row level security;
alter table public.characters enable row level security;
alter table public.locations enable row level security;
alter table public.stories enable row level security;
alter table public.chapters enable row level security;
alter table public.choices enable row level security;
alter table public.ai_generations enable row level security;

-- Policies: o usuário só acessa seus próprios registros.
create policy "worlds_owner_all" on public.worlds for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "characters_owner_all" on public.characters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "locations_owner_all" on public.locations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "stories_owner_all" on public.stories for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "chapters_owner_all" on public.chapters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "choices_owner_all" on public.choices for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai_generations_owner_read" on public.ai_generations for select using (auth.uid() = user_id);
