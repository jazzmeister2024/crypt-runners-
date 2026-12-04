-- Crypt Runners: online accounts. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Each account's saved heroes are one row; row-level security lets an account read and change only its own row.
create table if not exists public.hero_saves (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  heroes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.hero_saves enable row level security;
drop policy if exists "read own heroes" on public.hero_saves;
drop policy if exists "add own heroes" on public.hero_saves;
drop policy if exists "change own heroes" on public.hero_saves;
create policy "read own heroes" on public.hero_saves for select to authenticated using (auth.uid() = user_id);
create policy "add own heroes" on public.hero_saves for insert to authenticated with check (auth.uid() = user_id);
create policy "change own heroes" on public.hero_saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
