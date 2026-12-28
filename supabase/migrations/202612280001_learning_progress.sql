-- Each authenticated learner owns one codenerve snapshot.
create table public.codenerve_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb check (
    jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 2097152
  ),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id)
);
alter table public.codenerve_progress enable row level security;
revoke all on public.codenerve_progress from anon, authenticated, public;
grant select, insert(user_id,payload), update(payload) on public.codenerve_progress to authenticated;
create policy read_own_progress on public.codenerve_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy create_own_progress on public.codenerve_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy edit_own_progress on public.codenerve_progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.codenerve_progress_version() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.codenerve_progress_version() from public, anon, authenticated;
create trigger bump_codenerve_progress_revision before update on public.codenerve_progress
  for each row execute function public.codenerve_progress_version();
