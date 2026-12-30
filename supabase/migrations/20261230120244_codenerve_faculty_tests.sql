-- Private faculty library. Learner snapshots never grant faculty access.
create table public.codenerve_faculty_tests (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (id ~ '^test-[A-Za-z0-9-]{1,64}$'),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and octet_length(payload::text) <= 65536
    and payload ? 'title' and jsonb_typeof(payload->'title') = 'string'
    and payload ? 'problemIds' and jsonb_typeof(payload->'problemIds') = 'array'
  ),
  created_at timestamptz not null default now(),
  primary key (owner_id, id)
);
alter table public.codenerve_faculty_tests enable row level security;
revoke all on public.codenerve_faculty_tests from anon, authenticated, public;
grant select, insert(id, payload), delete on public.codenerve_faculty_tests to authenticated;
create policy manage_own_faculty_tests on public.codenerve_faculty_tests
  for all to authenticated
  using (owner_id = (select auth.uid()) and (select codenerve_private.verified_admin()))
  with check (owner_id = (select auth.uid()) and (select codenerve_private.verified_admin()));
