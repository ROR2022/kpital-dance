# Propuesta técnica detallada — K'pital Dance (pre-scaffold)

> Objetivo de este documento: ser el **brief técnico de ingeniería** definitivo, con el nivel de
> detalle suficiente para iniciar el primer scaffold del proyecto sin ambigüedades. Consolida
> `IDEA_BASE_PROYECTO.md` + `INVESTIGACION_MEJORA_PROPUESTA.md`, reemplazando MongoDB/Mongoose
> por **Supabase** (Postgres + Auth + Storage + Realtime) y manteniendo **Cloudinary** para medios
> enriquecidos. Decisiones confirmadas con el cliente el 2026-12-02.

---

## 1. Decisiones de arquitectura confirmadas

| Decisión | Elegido | Justificación |
|---|---|---|
| Base de datos | **Supabase Postgres** | Relacional, encaja mejor que Mongo con las relaciones fuertes del dominio (evento↔pagos↔ensayos↔paquete). |
| Autenticación | **Supabase Auth** (email/password) | Evita mantener JWT/bcrypt propios; roles vía tabla `profiles` + RLS. |
| Acceso a datos | **`@supabase/supabase-js` directo** (sin ORM) | Suficiente para el volumen de datos esperado; evita capa adicional (Prisma/Drizzle) que no aporta valor aquí. |
| Storage de medios ricos | **Cloudinary** | Fotos/videos de ensayos, galería pública, flyers de eventos — transformación/optimización de imagen y video. |
| Storage de documentos privados | **Supabase Storage** | Contratos (PDF) y archivos privados del cliente, con control de acceso vía RLS/policies de bucket, igual motor que el resto de la app. |
| Tiempo real | **Supabase Realtime**, sí | Portal de cliente: el % de progreso de ensayos y saldo se actualizan en vivo cuando el admin los edita, sin recargar. |
| Gestor de paquetes | **pnpm** | Preferencia del cliente. |
| Deploy | Vercel (frontend) + Supabase (backend gestionado) | Integración nativa Next.js↔Vercel; Supabase ya gestiona Postgres/Auth/Storage/Realtime. |
| Proyecto Supabase | **Aún no creado** — nombre `kpital-dance`, región **West US (North California)** recomendada (la más cercana geográficamente a la mayoría de México entre las regiones disponibles de Supabase/AWS) | Se crea como parte del paso 0 del scaffold (ver sección 9). Debe quedar completamente independiente de `estetica-pink` y `orbitdesk`, con su propio `project_ref` y su propia entrada de configuración MCP identificada por nombre, siguiendo la convención ya usada para esos proyectos. |
| Eventos por cliente | **Un cliente puede tener varios eventos** (ej. XV años y luego una boda) | El portal muestra un selector de eventos antes del dashboard de detalle. |
| Catálogo de paquetes | **Compartido entre categorías** (ej. Básico/Plata/VIP, mismos nombres/tiers reutilizados) | Un solo catálogo de paquetes (`packages`) sin segmentar por categoría; cada `client_event` elige un paquete de ese catálogo único. |
| Formulario de cotización — Graduaciones | **Campos extra** (escuela, grupo/grado, nivel, número de alumnos) | Se agregan columnas nullable a `quote_requests`, usadas solo cuando `category = 'graduaciones'`. |
| Login de instructor | **Sí, en el MVP** | El instructor tiene cuenta propia (`profiles.role = 'instructor'`) y ve su propia agenda de clases/ensayos en `/instructor`. |

---

## 2. Stack tecnológico definitivo

| Categoría | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router, TypeScript, Turbopack) |
| Estilos | Tailwind CSS v4 + variables CSS (paleta negro/dorado de la sección 7.1 de `IDEA_BASE_PROYECTO.md`) + Radix/shadcn para primitivos accesibles |
| Base de datos | Supabase Postgres |
| Auth | Supabase Auth (`@supabase/ssr` para cookies en SSR) |
| Storage documentos | Supabase Storage (bucket privado `contracts`) |
| Storage medios | Cloudinary (imágenes/video: galería, ensayos, flyers) |
| Realtime | Supabase Realtime (canal por evento de cliente) |
| Formularios | React Hook Form + Zod (validación client + server) |
| Fetch/cache cliente | SWR o TanStack Query (se decide en implementación; SWR por continuidad con la idea base) |
| Íconos | lucide-react |
| Gestor de paquetes | pnpm |
| Deploy | Vercel |

---

## 3. Modelo de datos (Postgres / Supabase)

Convención: snake_case para tablas/columnas, `uuid` como PK (`gen_random_uuid()`), timestamps
`created_at`/`updated_at` en todas las tablas. RLS **activado en todas las tablas** desde la
primera migración.

### 3.1 Identidad y roles

```sql
-- Extiende auth.users de Supabase con rol y datos de perfil
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'instructor', 'client')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);
```

- `admin`: acceso total al panel `/admin`.
- `instructor`: tiene **cuenta propia** (login) y accede a `/instructor` para ver su agenda de
  clases y ensayos asignados (ver `class_schedules` y `rehearsals.instructor_id` en 3.4).
- `client`: acceso solo a su(s) `client_events` vía `/portal` (puede tener varios eventos, el
  portal muestra selector).

### 3.2 Catálogos configurables desde admin

```sql
create table public.settings (
  key text primary key,          -- ej. 'whatsapp_number', 'site_tagline'
  value text not null,
  updated_at timestamptz not null default now()
);

create table public.venues (                 -- Sedes
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.disciplines (            -- Disciplinas/estilos
  id uuid primary key default gen_random_uuid(),
  name text not null,                        -- ej. "Salsa", "Bachata", "Vals XV años"
  description text,
  category text check (category in ('clases', 'xv_anos', 'bodas', 'graduaciones', 'social')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id), -- vínculo a su cuenta de login (rol 'instructor')
  full_name text not null,
  specialty text,
  photo_url text,                            -- Cloudinary URL
  bio text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.class_schedules (        -- Horarios fijos de clases grupales (no eventos privados)
  id uuid primary key default gen_random_uuid(),
  discipline_id uuid references public.disciplines(id),
  venue_id uuid references public.venues(id),
  instructor_id uuid references public.instructors(id),
  weekday smallint not null check (weekday between 0 and 6), -- 0=domingo
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
-- Agenda del instructor en /instructor = class_schedules + rehearsals donde instructor_id le pertenece
```

### 3.3 Contenido público

```sql
create table public.events (                 -- Eventos públicos: showcases, sociales, workshops
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text check (category in ('social', 'workshop', 'masterclass', 'showcase')),
  venue_id uuid references public.venues(id),
  starts_at timestamptz not null,
  flyer_url text,                            -- Cloudinary URL
  ticket_url text,                           -- link externo de boletos si aplica
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.publications (          -- Blog/noticias (opcional, heredado de idea base)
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
  event_category text,                       -- ej. "XV años", "Clases de baile"
  quote text not null,
  photo_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.quote_requests (         -- Leads de los formularios de cotización por categoría
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('xv_anos', 'bodas', 'graduaciones', 'clases', 'social')),
  full_name text not null,
  phone text not null,
  email text,
  tentative_date date,
  package_of_interest text,
  message text,
  -- Campos extra exclusivos de 'graduaciones' (nullable, se llenan solo en esa categoría)
  school_name text,
  school_level text check (school_level in ('preescolar', 'primaria', 'secundaria')),
  group_name text,                           -- ej. "6to A"
  student_count int,
  status text not null default 'nuevo' check (status in ('nuevo', 'contactado', 'cerrado', 'descartado')),
  created_at timestamptz not null default now()
);
```

### 3.4 Paquetes y portal de cliente ("Mi evento")

```sql
create table public.packages (               -- Catálogo único y compartido (ej. "Básico", "Plata", "VIP")
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10,2),
  includes text[],                           -- lista de qué incluye
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.client_events (          -- El evento privado de un cliente (ej. "XV años de Sofía")
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id), -- un cliente puede tener varias filas (varios eventos)
  title text not null,                       -- "XV años de Sofía"
  category text not null check (category in ('xv_anos', 'bodas', 'graduaciones')),
  package_id uuid references public.packages(id),
  event_date date,
  hero_photo_url text,                       -- Cloudinary URL
  status text not null default 'en_proceso' check (status in ('en_proceso', 'completado', 'cancelado')),
  total_rehearsals_planned int not null default 0,
  created_at timestamptz not null default now()
);

create table public.rehearsals (             -- Ensayos
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  instructor_id uuid references public.instructors(id), -- a quién se le asigna el ensayo
  scheduled_at timestamptz not null,
  venue_id uuid references public.venues(id),
  status text not null default 'programado' check (status in ('programado', 'completado', 'cancelado')),
  notes text,
  created_at timestamptz not null default now()
);
-- % de progreso del evento = count(status='completado') / total_rehearsals_planned (calculado o vista)

create table public.payments (                -- Pagos/abonos (registro manual)
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  amount numeric(10,2) not null,
  paid_at date not null default current_date,
  method text,                                -- efectivo, transferencia, etc.
  registered_by uuid references public.profiles(id), -- admin que lo registró
  created_at timestamptz not null default now()
);
-- saldo pendiente = package.price - sum(payments.amount)

create table public.contracts (               -- Contrato del evento (PDF privado)
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  storage_path text not null,                 -- path en Supabase Storage bucket 'contracts'
  uploaded_at timestamptz not null default now()
);

create table public.music_selections (        -- "Mi música"
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  title text not null,
  reference_url text,                         -- link externo (YouTube/Spotify) o Cloudinary audio
  notes text,
  created_at timestamptz not null default now()
);

create table public.rehearsal_videos (        -- "Videos de ensayo"
  id uuid primary key default gen_random_uuid(),
  client_event_id uuid not null references public.client_events(id) on delete cascade,
  rehearsal_id uuid references public.rehearsals(id),
  cloudinary_url text not null,
  title text,
  created_at timestamptz not null default now()
);
```

### 3.5 Vista de resumen para el dashboard "Mi evento"

```sql
create view public.client_event_summary as
select
  ce.id as client_event_id,
  ce.client_id,
  ce.title,
  ce.event_date,
  p.name as package_name,
  p.price as package_price,
  coalesce(sum(pay.amount), 0) as paid_amount,
  p.price - coalesce(sum(pay.amount), 0) as balance_due,
  count(r.id) filter (where r.status = 'completado') as rehearsals_done,
  ce.total_rehearsals_planned,
  (select scheduled_at from public.rehearsals
     where client_event_id = ce.id and status = 'programado'
     order by scheduled_at asc limit 1) as next_rehearsal_at
from public.client_events ce
left join public.packages p on p.id = ce.package_id
left join public.payments pay on pay.client_event_id = ce.id
left join public.rehearsals r on r.client_event_id = ce.id
group by ce.id, p.name, p.price;
```

---

## 4. Seguridad (RLS) — patrón por rol

Regla general: **RLS ON** en todas las tablas; política por defecto "deny all", y accesos
explícitos:

- **Admin:** policy `using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'))`
  en todas las tablas (lectura/escritura total).
- **Público (anon):** `select` permitido solo en tablas de contenido publicado
  (`events where is_published`, `publications where is_published`, `testimonials where is_published`,
  `venues/disciplines/instructors where is_active`) e `insert` permitido en `quote_requests`
  (formulario de cotización, sin necesidad de login).
- **Cliente (`client`):** `select` en `client_events`, `rehearsals`, `payments`, `contracts`,
  `music_selections`, `rehearsal_videos` y `client_event_summary` **solo donde
  `client_id = auth.uid()`** (o join indirecto por `client_event_id`); como un cliente puede
  tener varios `client_events`, el portal primero lista los eventos del usuario y luego filtra
  por el seleccionado. Sin permisos de escritura — todo se alimenta desde el admin.
- **Instructor (`instructor`):** `select` en `class_schedules` y `rehearsals` **solo donde
  `instructor_id` corresponde a la fila de `instructors` cuyo `profile_id = auth.uid()`**.
  Sin permisos de escritura en el MVP (solo consulta de su propia agenda).
- **Storage:** bucket `contracts` privado, policy: el cliente solo puede `select` su propio
  archivo (path prefijado por `client_event_id`); el admin puede `insert`/`select` todo.

---

## 5. Estructura de carpetas (Next.js App Router)

```
app/
  (public)/
    page.tsx                    # Home: hero imagotipo + tagline + 5 categorías
    xv-anos/page.tsx
    bodas/page.tsx
    graduaciones/page.tsx
    clases/page.tsx
    sociales/page.tsx
    eventos/[id]/page.tsx
    cotizacion/page.tsx         # o modal/formulario embebido por categoría
  portal/
    layout.tsx                  # guard de sesión + rol 'client'
    page.tsx                    # selector de eventos (si el cliente tiene más de uno activo)
    [clientEventId]/page.tsx    # dashboard "Mi evento" del evento seleccionado
  instructor/
    layout.tsx                  # guard de sesión + rol 'instructor'
    page.tsx                    # agenda: class_schedules + rehearsals asignados
  admin/
    layout.tsx                  # guard de sesión + rol 'admin'
    page.tsx                    # dashboard general
    settings/                   # whatsapp, tagline, etc.
    venues/
    disciplines/
    instructors/
    events/
    publications/
    testimonials/
    quote-requests/
    packages/
    client-events/
      [id]/
        rehearsals/            # incluye asignación de instructor por ensayo
        payments/
        contracts/
        music/
        videos/
    class-schedules/           # horarios fijos de clases, con instructor asignado
  api/
    quote-requests/route.ts     # endpoint público para el formulario (o Server Action)
    webhooks/ (si aplica a futuro)
  login/page.tsx                 # login único, redirige según rol tras autenticar
config/
  site.ts  theme.ts  navigation.ts  content.ts  media.ts
components/
  public/  portal/  admin/  ui/
lib/
  supabase/
    client.ts                   # browser client
    server.ts                   # server client (cookies, @supabase/ssr)
    middleware.ts                # refresco de sesión
  cloudinary.ts
  utils.ts
hooks/
  use-client-event-realtime.ts  # suscripción Supabase Realtime al client_event del portal
supabase/
  migrations/                   # historial de migraciones SQL versionadas
  config.toml
scripts/
  seed-admin.ts                 # crea el primer usuario admin vía Supabase Admin API
```

---

## 6. Flujo de autenticación

1. Un único `/login` para los 3 roles; tras autenticar con Supabase Auth, se lee `profiles.role`
   y se redirige: `admin` → `/admin`, `client` → `/portal` (lista de eventos si tiene más de
   uno), `instructor` → `/instructor` (su agenda).
2. `middleware.ts` (Next.js) usa `@supabase/ssr` para refrescar la sesión en cada request y
   proteger `/admin/*`, `/portal/*` e `/instructor/*` por cookie + verificación de rol (doble
   candado: middleware + RLS en la base, nunca confiar solo en el cliente).
3. Alta de usuarios `client`/`instructor`: el admin los crea (Supabase Admin API
   `auth.admin.createUser` con email provisional o invita por email), crea su fila en
   `profiles` con el rol correspondiente, y los asocia a su(s) `client_events` o a su fila en
   `instructors` (`profile_id`).
4. `scripts/seed-admin.ts`: crea el primer usuario admin y su fila en `profiles` vía CLI, igual
   rol que tenía `seed-admin.ts` en la idea original pero usando Supabase Admin API en vez de
   bcrypt/Mongoose.

---

## 7. Realtime y Storage

- **Realtime:** el portal se suscribe a cambios en `rehearsals`, `payments` y `client_events`
  filtrados por `client_event_id` (canal `postgres_changes`). Cuando el admin marca un ensayo
  como "completado" o registra un pago, el dashboard del cliente actualiza barra de progreso y
  saldo sin recargar.
- **Cloudinary:** `rehearsal_videos.cloudinary_url`, `client_events.hero_photo_url`,
  `events.flyer_url`, `instructors.photo_url`, `testimonials.photo_url`, galería pública. Subida
  vía *upload preset* unsigned desde el admin (o firmada si se requiere más control).
- **Supabase Storage:** bucket privado `contracts` (un archivo PDF por `client_event_id`),
  acceso por URL firmada de corta duración generada solo para el cliente dueño o el admin.

---

## 8. Variables de entorno

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # solo server-side (seed-admin, operaciones admin)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_SITE_URL=
```

---

## 9. Pasos de scaffold (orden de ejecución)

0. **Crear el proyecto en Supabase** (dashboard, nombre `kpital-dance`, región cercana a
   usuarios finales). Registrar su `project_ref` y dar de alta su propia configuración MCP
   identificada por nombre, totalmente independiente de `estetica-pink` y `orbitdesk`.
1. `pnpm create next-app@latest kpital-dance` (App Router, TypeScript, Tailwind, sin `src/`).
2. `pnpm add @supabase/supabase-js @supabase/ssr cloudinary zod react-hook-form swr lucide-react`.
3. `supabase init` + `supabase link --project-ref <ref>`; escribir migraciones SQL (sección 3) en
   `supabase/migrations/`; `supabase db push` (o aplicarlas vía el MCP de Supabase).
4. Activar RLS y policies (sección 4) en la misma tanda de migraciones.
5. Crear `lib/supabase/{client,server}.ts`, `middleware.ts`, `lib/cloudinary.ts`.
6. Definir `config/site.ts`, `config/theme.ts` (paleta negro/dorado), `config/navigation.ts`,
   `config/content.ts` (textos de las 5 categorías), `config/media.ts`.
7. Construir home pública (hero + tagline + 5 categorías) y páginas de categoría con formulario
   de cotización → `insert` en `quote_requests`.
8. Construir `/admin` (CRUD de todas las entidades de la sección 3) protegido por rol.
9. Construir `/portal` (dashboard "Mi evento" + Realtime) protegido por rol `client`.
10. `scripts/seed-admin.ts` para el primer usuario admin.
11. Configurar variables de entorno en Vercel + Supabase, y validar `pnpm build` antes de cada
    deploy.

---

## 10. Decisiones ya confirmadas (2026-12-02)

| # | Pregunta | Respuesta | Reflejado en |
|---|---|---|---|
| 1 | ¿Un cliente puede tener más de un evento activo? | **Sí, varios** | `client_events.client_id` sin unicidad + `/portal` con selector de eventos |
| 2 | ¿Catálogo de paquetes por categoría o compartido? | **Compartido** (Básico/Plata/VIP) | `packages` sin columna `category` |
| 3 | ¿Campos extra en cotización de graduaciones? | **Sí** (escuela, nivel, grupo, # alumnos) | Columnas nullable en `quote_requests` |
| 4 | ¿Instructor necesita login propio? | **Sí, en el MVP** | Rol `instructor`, `/instructor`, `class_schedules`, `rehearsals.instructor_id` |
| 5 | Nombre y región del proyecto Supabase | **`kpital-dance`**, región **West US (North California)** recomendada | Sección 1 y paso 0 del scaffold |

No quedan preguntas abiertas de arquitectura: con esto el documento está listo para iniciar el
scaffold (sección 9).
