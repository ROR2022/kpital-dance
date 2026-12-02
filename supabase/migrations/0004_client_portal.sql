create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,                        -- 'Básico' | 'Plata' | 'VIP' (catálogo compartido)
  price numeric(10,2),
  includes text[],
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.client_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id),
  title text not null,
  category text not null check (category in ('xv_anos', 'bodas', 'graduaciones')),
  package_id uuid references public.packages(id),
  event_date date,
  hero_photo_url text,
  status text not null default 'en_proceso' check (status in ('en_proceso', 'completado', 'cancelado')),
  total_rehearsals_planned int not null default 0,
  created_at timestamptz not null default now()
);

create table public.rehearsals (
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  instructor_id uuid references public.instructors(id),
  scheduled_at timestamptz not null,
  venue_id uuid references public.venues(id),
  status text not null default 'programado' check (status in ('programado', 'completado', 'cancelado')),
  notes text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  amount numeric(10,2) not null,
  paid_at date not null default current_date,
  method text,
  registered_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

create table public.music_selections (
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  title text not null,
  reference_url text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.rehearsal_videos (
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  rehearsal_id uuid references public.rehearsals(id),
  cloudinary_url text not null,
  title text,
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;
alter table public.client_events enable row level security;
alter table public.rehearsals enable row level security;
alter table public.payments enable row level security;
alter table public.contracts enable row level security;
alter table public.music_selections enable row level security;
alter table public.rehearsal_videos enable row level security;

create policy "admin_full_access_packages" on public.packages for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "public_read_active_packages" on public.packages for select using (is_active);

create policy "admin_full_access_client_events" on public.client_events for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_events" on public.client_events for select using (client_id = auth.uid());

create policy "admin_full_access_rehearsals" on public.rehearsals for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_rehearsals" on public.rehearsals for select using (
  client_event_id in (select id from public.client_events where client_id = auth.uid()));
create policy "instructor_read_own_rehearsals" on public.rehearsals for select using (
  instructor_id in (select id from public.instructors where profile_id = auth.uid()));

create policy "admin_full_access_payments" on public.payments for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_payments" on public.payments for select using (
  client_event_id in (select id from public.client_events where client_id = auth.uid()));

create policy "admin_full_access_contracts" on public.contracts for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_contracts" on public.contracts for select using (
  client_event_id in (select id from public.client_events where client_id = auth.uid()));

create policy "admin_full_access_music" on public.music_selections for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_music" on public.music_selections for select using (
  client_event_id in (select id from public.client_events where client_id = auth.uid()));

create policy "admin_full_access_videos" on public.rehearsal_videos for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "client_read_own_videos" on public.rehearsal_videos for select using (
  client_event_id in (select id from public.client_events where client_id = auth.uid()));
