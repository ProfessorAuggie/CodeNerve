-- Keep approval and role changes server-side on installations with profiles.
do $$
begin
  if to_regclass('public.profiles') is not null then
    revoke insert, update on public.profiles from public, anon, authenticated;
    grant update(name, avatar, university, semester, registration_number, batch, track)
      on public.profiles to authenticated;
  end if;
end;
$$;
