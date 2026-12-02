create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text check (category in ('social', 'workshop', 'masterclass', 'showcase')),
  venue_id uuid references public.venues(id),
  starts_at timestamptz not null,
  flyer_url text,
  ticket_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  body text,
  cover_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  event_category text,
  quote text not null,
  photo_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('xv_anos', 'bodas', 'graduaciones', 'clases', 'social')),
  full_name text not null,
  phone text not null,
  email text,
  tentative_date date,
  package_of_interest text,
  message text,
  school_name text,
  school_level text check (school_level in ('preescolar', 'primaria', 'secundaria')),
  group_name text,
  student_count int,
  status text not null default 'nuevo' check (status in ('nuevo', 'contactado', 'cerrado', 'descartado')),
  created_at timestamptz not null default now()
);

-- Nueva, detectada al implementar el front: leads de inscripción a clases grupales
-- (el botón "Inscríbete" de /clases-de-baile necesita un destino; no estaba en el esquema original)
create table public.class_enrollment_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  discipline_id uuid references public.disciplines(id),
  message text,
  status text not null default 'nuevo' check (status in ('nuevo', 'contactado', 'inscrito', 'descartado')),
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;
alter table public.publications enable row level security;
alter table public.testimonials enable row level security;
alter table public.quote_requests enable row level security;
alter table public.class_enrollment_requests enable row level security;

create policy "admin_full_access_events" on public.events for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_publications" on public.publications for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_testimonials" on public.testimonials for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_quote_requests" on public.quote_requests for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_class_enrollment_requests" on public.class_enrollment_requests for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "public_read_published_events" on public.events for select using (is_published);
create policy "public_read_published_publications" on public.publications for select using (is_published);
create policy "public_read_published_testimonials" on public.testimonials for select using (is_published);

-- Formularios públicos: cualquiera (incluso anónimo) puede insertar un lead, no leer los demás
create policy "public_insert_quote_requests" on public.quote_requests for insert with check (true);
create policy "public_insert_class_enrollment_requests" on public.class_enrollment_requests for insert with check (true);
