-- Fase 7 (endurecimiento): los formularios públicos insertan directo con la anon key.
-- Antes la policy aceptaba cualquier fila (with check (true)); ahora un lead público solo puede
-- entrar como «nuevo», con fecha actual y textos de tamaño razonable (el admin sigue sin límites).

drop policy "public_insert_quote_requests" on public.quote_requests;
create policy "public_insert_quote_requests" on public.quote_requests for insert with check (
  status = 'nuevo'
  and created_at > now() - interval '5 minutes'
  and created_at < now() + interval '5 minutes'
  and char_length(full_name) between 2 and 120
  and char_length(phone) between 7 and 30
  and coalesce(char_length(email), 0) <= 200
  and coalesce(char_length(package_of_interest), 0) <= 100
  and coalesce(char_length(message), 0) <= 2000
  and coalesce(char_length(school_name), 0) <= 200
  and coalesce(char_length(school_level), 0) <= 40
  and coalesce(char_length(group_name), 0) <= 100
  and (student_count is null or student_count between 1 and 5000)
);

drop policy "public_insert_class_enrollment_requests" on public.class_enrollment_requests;
create policy "public_insert_class_enrollment_requests" on public.class_enrollment_requests for insert with check (
  status = 'nuevo'
  and created_at > now() - interval '5 minutes'
  and created_at < now() + interval '5 minutes'
  and char_length(full_name) between 2 and 120
  and char_length(phone) between 7 and 30
  and coalesce(char_length(message), 0) <= 2000
);
