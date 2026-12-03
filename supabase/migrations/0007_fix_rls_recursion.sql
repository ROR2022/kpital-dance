-- Corrige "infinite recursion detected in policy for relation profiles" (42P17).
-- Causa: las policies "admin_full_access_*" consultaban directamente `public.profiles`
-- dentro de su propio `using`, lo que dispara de nuevo el RLS de `profiles` (incluida su
-- propia policy de admin) en un ciclo infinito. La solución estándar de Supabase es mover
-- esa verificación a una función `security definer` (se ejecuta sin aplicar RLS internamente).

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated, anon;

-- profiles
drop policy "admin_full_access_profiles" on public.profiles;
create policy "admin_full_access_profiles" on public.profiles for all using (public.is_admin());

-- catálogos (0002)
drop policy "admin_full_access_settings" on public.settings;
create policy "admin_full_access_settings" on public.settings for all using (public.is_admin());

drop policy "admin_full_access_venues" on public.venues;
create policy "admin_full_access_venues" on public.venues for all using (public.is_admin());

drop policy "admin_full_access_disciplines" on public.disciplines;
create policy "admin_full_access_disciplines" on public.disciplines for all using (public.is_admin());

drop policy "admin_full_access_instructors" on public.instructors;
create policy "admin_full_access_instructors" on public.instructors for all using (public.is_admin());

drop policy "admin_full_access_class_schedules" on public.class_schedules;
create policy "admin_full_access_class_schedules" on public.class_schedules for all using (public.is_admin());

-- contenido público (0003)
drop policy "admin_full_access_events" on public.events;
create policy "admin_full_access_events" on public.events for all using (public.is_admin());

drop policy "admin_full_access_publications" on public.publications;
create policy "admin_full_access_publications" on public.publications for all using (public.is_admin());

drop policy "admin_full_access_testimonials" on public.testimonials;
create policy "admin_full_access_testimonials" on public.testimonials for all using (public.is_admin());

drop policy "admin_full_access_quote_requests" on public.quote_requests;
create policy "admin_full_access_quote_requests" on public.quote_requests for all using (public.is_admin());

drop policy "admin_full_access_class_enrollment_requests" on public.class_enrollment_requests;
create policy "admin_full_access_class_enrollment_requests" on public.class_enrollment_requests for all using (public.is_admin());

-- portal de cliente (0004)
drop policy "admin_full_access_packages" on public.packages;
create policy "admin_full_access_packages" on public.packages for all using (public.is_admin());

drop policy "admin_full_access_client_events" on public.client_events;
create policy "admin_full_access_client_events" on public.client_events for all using (public.is_admin());

drop policy "admin_full_access_rehearsals" on public.rehearsals;
create policy "admin_full_access_rehearsals" on public.rehearsals for all using (public.is_admin());

drop policy "admin_full_access_payments" on public.payments;
create policy "admin_full_access_payments" on public.payments for all using (public.is_admin());

drop policy "admin_full_access_contracts" on public.contracts;
create policy "admin_full_access_contracts" on public.contracts for all using (public.is_admin());

drop policy "admin_full_access_music" on public.music_selections;
create policy "admin_full_access_music" on public.music_selections for all using (public.is_admin());

drop policy "admin_full_access_videos" on public.rehearsal_videos;
create policy "admin_full_access_videos" on public.rehearsal_videos for all using (public.is_admin());

-- storage (0006)
drop policy "admin_full_access_contracts_storage" on storage.objects;
create policy "admin_full_access_contracts_storage" on storage.objects for all using (
  bucket_id = 'contracts' and public.is_admin());
