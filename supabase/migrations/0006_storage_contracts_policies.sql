-- Bucket privado para contratos (PDFs), creado vía dashboard/SQL:
-- insert into storage.buckets (id, name, public) values ('contracts', 'contracts', false);
-- Convención de path: contracts/<client_event_id>/<archivo>.pdf

create policy "admin_full_access_contracts_storage" on storage.objects for all using (
  bucket_id = 'contracts' and exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "client_read_own_contract_storage" on storage.objects for select using (
  bucket_id = 'contracts' and
  (storage.foldername(name))[1] in (
    select id::text from public.client_events where client_id = auth.uid()));
