create table public.settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.disciplines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text check (category in ('clases', 'xv_anos', 'bodas', 'graduaciones', 'social')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id),
  full_name text not null,
  specialty text,
  photo_url text,
  bio text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  discipline_id uuid references public.disciplines(id),
  venue_id uuid references public.venues(id),
  instructor_id uuid references public.instructors(id),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.settings enable row level security;
alter table public.venues enable row level security;
alter table public.disciplines enable row level security;
alter table public.instructors enable row level security;
alter table public.class_schedules enable row level security;

-- Admin: acceso total
create policy "admin_full_access_settings" on public.settings for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_venues" on public.venues for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_disciplines" on public.disciplines for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_instructors" on public.instructors for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin_full_access_class_schedules" on public.class_schedules for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Público: solo lectura de catálogos activos
create policy "public_read_active_venues" on public.venues for select using (is_active);
create policy "public_read_active_disciplines" on public.disciplines for select using (is_active);
create policy "public_read_active_instructors" on public.instructors for select using (is_active);
create policy "public_read_active_class_schedules" on public.class_schedules for select using (is_active);

-- Instructor: lee su propia agenda
create policy "instructor_read_own_schedule" on public.class_schedules for select using (
  instructor_id in (select id from public.instructors where profile_id = auth.uid()));
