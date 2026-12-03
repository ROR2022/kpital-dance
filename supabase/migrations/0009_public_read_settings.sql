-- El sitio público (footer, botón de WhatsApp, hero) lee de `settings` los datos de contacto
-- que el admin edita en /admin/ajustes. Esta tabla es SOLO para datos públicos: nunca guardar
-- aquí llaves, tokens ni nada sensible.
create policy "public_read_settings" on public.settings for select using (true);
