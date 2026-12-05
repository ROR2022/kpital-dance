-- Permite que cualquier usuario autenticado edite su propio nombre/teléfono desde /perfil.
-- Column-level grant: aunque la policy permita el UPDATE de la fila, solo full_name/phone son
-- escribibles por el rol "authenticated" — "role" solo se cambia vía service_role (admin).
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy "self_update_own_profile" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());
