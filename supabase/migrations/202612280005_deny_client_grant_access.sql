-- Even if a client is later granted table privileges, deny direct access.
create policy deny_client_access on codenerve_private.admin_grants
  as restrictive for all to anon, authenticated using (false) with check (false);
