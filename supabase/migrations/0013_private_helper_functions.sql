-- Fase 7 (endurecimiento): las funciones security definer de las policies no deben poder llamarse
-- por la API (/rest/v1/rpc/...). PostgREST solo expone `public`, así que se mueven a `private`.
-- Las policies guardan la función por OID: siguen funcionando sin recrearlas.

create schema if not exists private;
-- anon/authenticated evalúan las policies que llaman a estas funciones.
grant usage on schema private to anon, authenticated;

alter function public.is_admin() set schema private;
alter function public.current_instructor_ids() set schema private;
alter function public.instructor_client_event_ids() set schema private;

-- Función del event trigger `ensure_rls` de Supabase: solo la invoca el sistema.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
