# Plan de implementación detallado — K'pital Dance

> Desglose técnico, archivo por archivo y comando por comando, de `PLAN_CONTINUIDAD.md`. Este
> documento es el **backlog de ingeniería**: cada fase se divide en tareas atómicas con rutas de
> archivo exactas, SQL completo, y comandos listos para ejecutar. Úsalo como checklist de
> trabajo real; `PLAN_CONTINUIDAD.md` sigue siendo la vista de alto nivel para validar fases con
> el cliente.

Convenciones usadas en este documento:
- Rutas relativas a la raíz del repo `kpital-dance/`.
- Bloques ` ```sql ` son migraciones a copiar tal cual en `supabase/migrations/<timestamp>_<nombre>.sql`.
- Bloques ` ```powershell ` son comandos a ejecutar en la terminal del proyecto.
- `[ ]` = pendiente, márcalo `[x]` conforme se complete.

---

## Fase 0 — Saneamiento del scaffold actual

### 0.1 Control de versiones

```powershell
cd D:\rorProjects\kpital-dance
git init
git add -A
git commit -m "chore: scaffold inicial generado con v0 (home + 5 categorias, mock data)"
```

- [ ] Confirmar que `.gitignore` excluye `node_modules/`, `.next/`, `.env*.local`,
      `tsconfig.tsbuildinfo`.
- [ ] Crear repo remoto (GitHub) cuando el cliente lo indique; por ahora puede quedar solo local.

### 0.2 Unificar catálogo de paquetes (`lib/mock-data.ts`)

Reemplazar los `id`/`name` de cada `ServicePackage` por el catálogo compartido, conservando
precio e `includes` propios de cada categoría:

| Categoría | Antes (`id` → `name`) | Después (`id` → `name`) |
|---|---|---|
| XV años | `esencial`→"Esencial", `radiante`→"Radiante", `majestuoso`→"Majestuoso" | `basico`→"Básico", `plata`→"Plata", `vip`→"VIP" |
| Bodas | `primer-baile`→"Primer baile", `romantico`→"Romántico", `inolvidable`→"Inolvidable" | `basico`→"Básico", `plata`→"Plata", `vip`→"VIP" |
| Graduaciones | `basico`→"Básico", `plata`→"Plata", `oro`→"Oro" | `basico`→"Básico", `plata`→"Plata", `vip`→"VIP" |

- [ ] En `lib/mock-data.ts`, renombrar los 3 arrays de `packages` dentro de `categories` para
      usar exactamente `{ id: 'basico', name: 'Básico' }`, `{ id: 'plata', name: 'Plata' }`,
      `{ id: 'vip', name: 'VIP' }` en las 3 categorías de cotización (XV años, Bodas,
      Graduaciones). El `price` y `features` de cada uno se mantienen como están (son correctos
      y están bien diferenciados por categoría).
- [ ] Revisar `UNDECIDED_PACKAGE_ID` y el `<select>` de `quote-request-form.tsx` — no requieren
      cambio, ya iteran sobre `packages` dinámicamente.

### 0.3 Completar formulario de graduaciones (`components/category/quote-request-form.tsx`)

- [ ] En el schema Zod (`buildQuoteSchema`), agregar dentro del objeto base:
  ```ts
  schoolLevel: z.string().trim(),
  groupName: z.string().trim(),
  ```
- [ ] En `superRefine`, agregar validación cuando `isGroupQuote`:
  ```ts
  if (!['preescolar', 'primaria', 'secundaria'].includes(values.schoolLevel)) {
    context.addIssue({ code: 'custom', path: ['schoolLevel'], message: 'Selecciona un nivel.' })
  }
  if (values.groupName.trim().length < 1) {
    context.addIssue({ code: 'custom', path: ['groupName'], message: 'Indica el grupo o grado.' })
  }
  ```
- [ ] Actualizar `emptyValues` con `schoolLevel: ''` y `groupName: ''`.
- [ ] En el JSX, dentro del bloque `{isGroupQuote && (...)}`, cambiar el campo único "Escuela o
      generación" por:
      1. `quote-school` → "Nombre de la escuela" (ya existe, mantener).
      2. **Nuevo** `quote-school-level`: `<select>` con opciones Preescolar/Primaria/Secundaria.
      3. **Nuevo** `quote-group`: input de texto "Grupo o grado (ej. 6to A)".
      4. `quote-students` → "Número de alumnos" (ya existe, mantener).
- [ ] Verificar que `FieldError` se muestre para los 2 campos nuevos igual que los existentes.

### 0.4 Validación de cierre de fase

```powershell
pnpm build
```
- [ ] Build sin errores de TypeScript/ESLint.
- [ ] Revisión visual manual en `/graduaciones`: los 4 campos aparecen y validan correctamente.
- [ ] Commit: `fix: unifica catalogo de paquetes y completa formulario de graduaciones`.

---

## Fase 1 — Proyecto Supabase y esquema de base de datos

### 1.1 Crear y vincular el proyecto

```powershell
pnpm dlx supabase login
pnpm dlx supabase projects create kpital-dance --org-id <TU_ORG_ID> --region west-us-1 --db-password <PASSWORD_SEGURO>
pnpm dlx supabase init
pnpm dlx supabase link --project-ref <PROJECT_REF>
```
- [ ] Guardar `PROJECT_REF`, URL y `anon key`/`service_role key` del dashboard
      (Settings → API) de forma segura (no en el repo).
- [ ] Dar de alta la entrada MCP de Supabase para este proyecto con nombre `kpital-dance`,
      totalmente independiente de `estetica-pink`/`orbitdesk`.

### 1.2 Migraciones — identidad y roles

`supabase/migrations/0001_profiles.sql`
```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'instructor', 'client')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "admin_full_access_profiles" on public.profiles
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "self_read_profile" on public.profiles
  for select using (id = auth.uid());
```

### 1.3 Migraciones — catálogos configurables

`supabase/migrations/0002_catalogs.sql`
```sql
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
```

### 1.4 Migraciones — contenido público

`supabase/migrations/0003_public_content.sql`
```sql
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
```

### 1.5 Migraciones — paquetes y portal de cliente

`supabase/migrations/0004_client_portal.sql`
```sql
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
```

### 1.6 Vista de resumen

`supabase/migrations/0005_views.sql`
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

alter view public.client_event_summary set (security_invoker = true);
```
> `security_invoker = true` es necesario para que la vista respete las policies de RLS de las
> tablas base según el usuario que consulta, en vez de ejecutarse con privilegios del creador.

### 1.7 Storage

- [ ] Dashboard → Storage → crear bucket **`contracts`**, marcado como **privado**.
- [ ] Policies del bucket (Storage → Policies), equivalentes a:
  ```sql
  create policy "admin_full_access_contracts_storage" on storage.objects for all using (
    bucket_id = 'contracts' and exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

  create policy "client_read_own_contract_storage" on storage.objects for select using (
    bucket_id = 'contracts' and
    (storage.foldername(name))[1] in (
      select id::text from public.client_events where client_id = auth.uid()));
  ```
  (Convención de path: `contracts/<client_event_id>/<archivo>.pdf`.)

### 1.8 Aplicar migraciones y verificar

```powershell
pnpm dlx supabase db push
pnpm add @supabase/supabase-js @supabase/ssr
```
- [ ] `supabase db push` aplica las 5 migraciones sin error.
- [ ] Verificar en el dashboard (Table Editor) que las 17 tablas + 1 vista existen y RLS está en
      "Enabled" en todas.

### 1.9 Cliente de Supabase en el repo

`lib/supabase/client.ts`
```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

`lib/supabase/server.ts`
```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

`proxy.ts` (raíz del repo — convención de Next.js 16, reemplaza a `middleware.ts`)
```ts
import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  const guardedPrefixes: Record<string, string> = {
    '/admin': 'admin',
    '/portal': 'client',
    '/instructor': 'instructor',
  }

  const matchedPrefix = Object.keys(guardedPrefixes).find((p) => path.startsWith(p))
  if (matchedPrefix) {
    if (!user) return NextResponse.redirect(new URL('/login', request.url))

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== guardedPrefixes[matchedPrefix]) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/portal/:path*', '/instructor/:path*'],
}
```

`.env.local` (NO versionar — agregar a `.gitignore` si no está ya cubierto por `.env*.local`)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

---

## Fase 2 — Autenticación y roles

### 2.1 Script de seed del primer admin

`scripts/seed-admin.ts`
```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function main() {
  const email = process.argv[2]
  const password = process.argv[3]
  if (!email || !password) {
    console.error('Uso: tsx scripts/seed-admin.ts <email> <password>')
    process.exit(1)
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw error

  const { error: profileError } = await supabase
    .from('profiles')
    .insert({ id: data.user.id, role: 'admin', full_name: 'Administrador' })
  if (profileError) throw profileError

  console.log(`Admin creado: ${email}`)
}

main()
```
```powershell
pnpm add -D tsx
pnpm tsx scripts/seed-admin.ts admin@kpitaldance.mx "<password-seguro>"
```

### 2.2 Página de login

`app/login/page.tsx` — formulario (email, password) con `'use client'`, `createClient()` del
browser, `supabase.auth.signInWithPassword`, y tras éxito: leer `profiles.role` propio
(`select role from profiles where id = auth.uid()`) y `router.push` a `/admin`, `/portal` o
`/instructor` según corresponda.

- [ ] Manejo de error de credenciales inválidas con mensaje visible.
- [ ] Botón "Cerrar sesión" accesible desde `/admin`, `/portal`, `/instructor` (puede vivir en un
      layout compartido `components/layout/dashboard-topbar.tsx`).

### 2.3 Verificación cruzada de seguridad

- [ ] Probar manualmente: loguearse como `client`, intentar `fetch` directo a `/admin` →
      redirige a `/login`.
- [ ] Probar con el cliente de Supabase (consola del navegador) que un `client` no puede leer
      `client_events` de otro `client_id` aunque arme la query a mano (confirma que RLS, no solo
      el middleware, es quien protege).

---

## Fase 3 — Datos reales + Cloudinary

### 3.1 Cloudinary

`lib/cloudinary.ts`
```ts
export function getCloudinaryUploadUrl() {
  return `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`
}

export async function uploadToCloudinaryUnsigned(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!)

  const response = await fetch(getCloudinaryUploadUrl(), { method: 'POST', body: formData })
  if (!response.ok) throw new Error('Error al subir el archivo a Cloudinary')
  return response.json() as Promise<{ secure_url: string }>
}
```
- [ ] Dashboard de Cloudinary → Settings → Upload → crear *upload preset* **unsigned**, carpeta
      `kpital-dance/` como raíz organizativa (subcarpetas por tipo: `eventos`, `testimonios`,
      `instructores`, `ensayos`).

### 3.2 Reemplazo progresivo de `mock-data.ts` por consultas reales

Orden sugerido (de menor a mayor riesgo de romper la UI existente):

1. [ ] `testimonials` (home) → Server Component `page.tsx` hace
       `await supabase.from('testimonials').select('*').eq('is_published', true)`.
2. [ ] `disciplines` + `class_schedules` (`/clases-de-baile`) → mismo patrón, join simple.
3. [ ] `events` → `app/eventos-sociales/page.tsx`.
4. [ ] `venues`/`instructors` donde se usen como referencia (horarios, tarjetas de instructor
       si se agregan a home).
5. [ ] `packages` por categoría: filtrar el catálogo único por `is_active`, pero mantener
       `includes` específico de la categoría en el front (puede seguir viviendo como texto fijo
       en `config/content.ts` ya que es editorial, no transaccional — documentar esta decisión).

> Mantener `lib/mock-data.ts` como *fallback* de desarrollo (ej. Storybook o si Supabase no está
> configurado localmente), pero las páginas en producción ya no deben importar de ahí para
> contenido que vive en la base.

### 3.3 Conectar formularios a inserts reales

- [ ] `quote-request-form.tsx`: reemplazar el `setTimeout` simulado por
      `await supabase.from('quote_requests').insert({...})` (usar el cliente browser, la policy
      `public_insert_quote_requests` ya lo permite sin login).
- [ ] `class-enrollment-form.tsx`: igual, contra `class_enrollment_requests`.
- [ ] Mantener el estado de éxito (`isSent`) y manejar el caso de error de red con un mensaje.

**Hecho cuando (cierre de fase):** el SQL editor de Supabase muestra filas nuevas al enviar los
formularios reales desde el navegador, y editar `testimonials`/`events` en la base se refleja en
la web sin redeploy.

---

## Fase 4 — Panel de administración

### 4.1 Estructura de carpetas

```
app/admin/
  layout.tsx                 # topbar + sidebar + guard visual (middleware ya protege el acceso)
  page.tsx                   # dashboard: conteos rápidos (quote_requests nuevos, próximos ensayos)
  settings/page.tsx
  venues/{page.tsx, [id]/page.tsx, new/page.tsx}
  disciplines/{...}
  instructors/{...}
  class-schedules/{...}
  events/{...}
  publications/{...}
  testimonials/{...}
  packages/{...}
  quote-requests/page.tsx
  class-enrollment-requests/page.tsx
  client-events/
    page.tsx                 # listado
    new/page.tsx
    [id]/
      page.tsx                # resumen del evento
      rehearsals/page.tsx
      payments/page.tsx
      contracts/page.tsx
      music/page.tsx
      videos/page.tsx
```

### 4.2 Patrón de datos: Server Actions

Por entidad, un archivo `actions.ts` junto al `page.tsx` con funciones `'use server'`:
`create<Entidad>`, `update<Entidad>`, `delete<Entidad>`, cada una:
1. valida con Zod,
2. llama `createClient()` (server) y hace el `insert`/`update`/`delete`,
3. `revalidatePath(...)` de la ruta afectada.

Ejemplo (`app/admin/venues/actions.ts`):
```ts
'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const venueSchema = z.object({
  name: z.string().min(2),
  address: z.string().optional(),
  is_active: z.boolean().default(true),
})

export async function createVenue(formData: FormData) {
  const parsed = venueSchema.parse({
    name: formData.get('name'),
    address: formData.get('address') ?? undefined,
    is_active: formData.get('is_active') === 'on',
  })
  const supabase = await createClient()
  const { error } = await supabase.from('venues').insert(parsed)
  if (error) throw error
  revalidatePath('/admin/venues')
}
```

- [ ] Replicar este patrón para cada entidad listada en 4.1 (10 entidades de catálogo/contenido
      + el flujo completo de `client_events`).
- [ ] Componente genérico `components/admin/data-table.tsx` (tabla con acciones editar/eliminar)
      reutilizado en todas las páginas de listado.
- [ ] Componente genérico `components/admin/entity-form.tsx` o un formulario por entidad si los
      campos difieren demasiado (decidir en implementación según complejidad real).

### 4.3 Flujo de `client_events` (el más complejo)

1. [ ] `client-events/new`: formulario que primero invita/crea el `profile` del cliente
       (Supabase Admin API, requiere una Route Handler server-side porque usa
       `service_role_key`, no se puede hacer desde Server Action pública sin cuidado — aislar en
       `app/api/admin/invite-client/route.ts` protegido por verificación de rol admin).
2. [ ] Tras crear el cliente, crear el `client_event` (título, categoría, paquete, fecha,
       `total_rehearsals_planned`).
3. [ ] Dentro del detalle del evento: subpáginas para `rehearsals` (crear/editar/marcar
       completado + asignar `instructor_id`), `payments` (registrar abono), `contracts` (subir
       PDF a Storage bucket `contracts/<client_event_id>/...`), `music_selections` (link o
       referencia), `rehearsal_videos` (subir a Cloudinary, guardar URL).

**Hecho cuando:** un admin completa el flujo de 4.3 de principio a fin sin usar el SQL editor ni
el dashboard de Supabase directamente.

---

## Fase 5 — Portal de cliente con Realtime

### 5.1 Páginas

```
app/portal/
  layout.tsx                 # topbar simple + logout
  page.tsx                   # si >1 client_event del usuario: grid de selección; si 1: redirect directo
  [clientEventId]/page.tsx   # dashboard "Mi evento"
```

### 5.2 Dashboard — datos iniciales (Server Component)

```ts
const supabase = await createClient()
const { data: summary } = await supabase
  .from('client_event_summary')
  .select('*')
  .eq('client_event_id', clientEventId)
  .single()
```

### 5.3 Hook de Realtime (Client Component)

`hooks/use-client-event-realtime.ts`
```ts
'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useClientEventRealtime(clientEventId: string, initialSummary: any) {
  const [summary, setSummary] = useState(initialSummary)

  useEffect(() => {
    const supabase = createClient()
    const refresh = async () => {
      const { data } = await supabase
        .from('client_event_summary')
        .select('*')
        .eq('client_event_id', clientEventId)
        .single()
      if (data) setSummary(data)
    }

    const channel = supabase
      .channel(`client-event-${clientEventId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rehearsals',
        filter: `client_event_id=eq.${clientEventId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments',
        filter: `client_event_id=eq.${clientEventId}` }, refresh)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [clientEventId])

  return summary
}
```
- [ ] Habilitar Realtime para las tablas `rehearsals` y `payments` en el dashboard de Supabase
      (Database → Replication) si no está activado por defecto.

### 5.4 Componentes del dashboard

- [ ] `RehearsalProgressBar` (usa `rehearsals_done`/`total_rehearsals_planned`).
- [ ] `PaymentSummary` (`paid_amount`/`balance_due`).
- [ ] `NextRehearsalCard` (`next_rehearsal_at`).
- [ ] `QuickActionsGrid`: Videos de ensayo, Mi música, Mi contrato (genera URL firmada vía
      `supabase.storage.from('contracts').createSignedUrl(path, 60)`), Mis ensayos, Mis pagos,
      Contacto (WhatsApp).

**Hecho cuando:** marcar un ensayo como completado desde `/admin` actualiza en vivo la barra de
progreso en `/portal/[clientEventId]` abierto en otra pestaña, sin recargar.

---

## Fase 6 — Área de instructor

```
app/instructor/
  layout.tsx
  page.tsx   # class_schedules + rehearsals donde instructor_id -> profile_id = auth.uid()
```
- [ ] Vista simple de agenda semanal + lista de próximos ensayos de eventos de cliente
      asignados.
- [ ] Alta de instructor con cuenta desde `/admin/instructors` (reutiliza el mismo patrón de
      invitación de 4.3.1, pero con `role = 'instructor'`).

---

## Fase 7 — Endurecimiento y despliegue

- [ ] Variables de entorno en Vercel (mismas de `.env.local`, sección 1.9).
- [ ] Supabase Auth → URL Configuration: agregar la URL de producción de Vercel a *Site URL* y
      *Redirect URLs*.
- [ ] `pnpm build` local limpio antes de cada deploy.
- [ ] Smoke test manual de los 3 flujos (público→lead, admin→gestión completa,
      cliente→portal con Realtime) contra el deploy de producción, no solo local.
- [ ] Conectar el repo de GitHub a Vercel (deploy automático por push a `main`).

---

## Checklist global de archivos nuevos (referencia rápida)

```
proxy.ts
lib/supabase/client.ts
lib/supabase/server.ts
lib/cloudinary.ts
scripts/seed-admin.ts
app/login/page.tsx
app/admin/**                     (≈25 archivos, ver 4.1)
app/portal/**                    (3-4 archivos, ver 5.1)
app/instructor/**                (2 archivos, ver 6)
app/api/admin/invite-client/route.ts
hooks/use-client-event-realtime.ts
components/admin/data-table.tsx
components/admin/entity-form.tsx
components/portal/* (progress-bar, payment-summary, next-rehearsal-card, quick-actions-grid)
supabase/migrations/0001_profiles.sql … 0005_views.sql
```
