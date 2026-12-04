-- Fase 6: área de instructor.
-- Funciones security definer para que las policies del instructor no dependan del RLS de otras
-- tablas (evita recursión rehearsals ↔ client_events y que un instructor inactivo pierda su agenda).

create or replace function public.current_instructor_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.instructors where profile_id = auth.uid()
$$;

create or replace function public.instructor_client_event_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select distinct r.client_event_id
  from public.rehearsals r
  where r.instructor_id in (select id from public.instructors where profile_id = auth.uid())
$$;

revoke all on function public.current_instructor_ids() from public, anon;
revoke all on function public.instructor_client_event_ids() from public, anon;
grant execute on function public.current_instructor_ids() to authenticated;
grant execute on function public.instructor_client_event_ids() to authenticated;

-- Una cuenta de acceso vincula a lo más un instructor.
create unique index if not exists instructors_profile_id_key
  on public.instructors (profile_id) where profile_id is not null;

-- El instructor lee su propia ficha (aunque esté inactiva).
create policy "instructor_read_self" on public.instructors for select using (profile_id = auth.uid());

-- Agenda de clases y ensayos: reescritas sobre la función.
drop policy "instructor_read_own_schedule" on public.class_schedules;
create policy "instructor_read_own_schedule" on public.class_schedules for select using (
  instructor_id in (select public.current_instructor_ids()));

drop policy "instructor_read_own_rehearsals" on public.rehearsals;
create policy "instructor_read_own_rehearsals" on public.rehearsals for select using (
  instructor_id in (select public.current_instructor_ids()));

-- Contexto del ensayo: solo los eventos donde tiene al menos un ensayo asignado.
create policy "instructor_read_assigned_events" on public.client_events for select using (
  id in (select public.instructor_client_event_ids()));

-- Agenda en vivo: los ensayos ya están en la publicación (0011); faltaban los horarios de clase.
alter publication supabase_realtime add table public.class_schedules;
