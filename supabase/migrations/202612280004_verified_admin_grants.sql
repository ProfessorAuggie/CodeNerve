-- Keep operator addresses out of the client, repository and exposed schemas.
create schema if not exists codenerve_private;
revoke all on schema codenerve_private from public, anon, authenticated;
create table codenerve_private.admin_grants (
  email text primary key check (email = lower(trim(email)) and email <> '')
);
alter table codenerve_private.admin_grants enable row level security;
revoke all on codenerve_private.admin_grants from public, anon, authenticated;

create function codenerve_private.verified_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join auth.sessions s on s.user_id = u.id
    join codenerve_private.admin_grants a on a.email = lower(u.email)
    where u.id = auth.uid()
      and s.id::text = auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after > now())
      and u.email_confirmed_at is not null
      and u.deleted_at is null and not u.is_anonymous
      and (u.banned_until is null or u.banned_until <= now())
      and lower(auth.jwt()->>'email') = a.email
      and auth.jwt()->>'client_id' is null
  );
$$;
revoke all on function codenerve_private.verified_admin() from public, anon;
grant usage on schema codenerve_private to authenticated;
grant execute on function codenerve_private.verified_admin() to authenticated;

create function public.codenerve_is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
  select codenerve_private.verified_admin();
$$;
revoke all on function public.codenerve_is_admin() from public, anon;
grant execute on function public.codenerve_is_admin() to authenticated;
