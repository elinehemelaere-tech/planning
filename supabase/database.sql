-- Mijn Planning: database instellen in Supabase
-- Plak dit in Supabase > SQL Editor > New query, en klik op "Run".

-- Eén rij per account met de volledige planning.
create table if not exists public.planning (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Beveiliging: iemand die inlogt, ziet en wijzigt alleen zijn eigen planning.
alter table public.planning enable row level security;
grant select, insert, update on public.planning to authenticated;

drop policy if exists "eigen planning lezen" on public.planning;
create policy "eigen planning lezen" on public.planning
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "eigen planning toevoegen" on public.planning;
create policy "eigen planning toevoegen" on public.planning
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "eigen planning wijzigen" on public.planning;
create policy "eigen planning wijzigen" on public.planning
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Wijzigingen meteen doorgeven aan andere toestellen (bv. de gsm van een ouder).
do $$
begin
  alter publication supabase_realtime add table public.planning;
exception when duplicate_object then null;
end $$;
