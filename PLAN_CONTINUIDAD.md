# Plan de continuidad — K'pital Dance

> Objetivo: ruta de ejecución concreta, por fases verificables, para llevar el proyecto del
> estado actual (sitio público con datos mock, generado con v0) hasta la meta completa descrita
> en `PROPUESTA_TECNICA_SCAFFOLD.md` (público + portal de cliente + admin, sobre Supabase +
> Cloudinary). Cada fase tiene objetivo, entregables, tareas técnicas y criterio de aceptación
> ("Hecho cuando…"), para poder detenernos y validar entre fases sin perder contexto.

**Estado de partida (2026-12-02):** scaffold Next.js 16 + Tailwind v4 + shadcn corriendo en
local (puerto 3001), con home + 5 páginas de categoría sobre `lib/mock-data.ts`. Sin Supabase,
sin Cloudinary, sin git, sin auth, sin portal, sin admin.

---

## Fase 0 — Saneamiento del scaffold actual

**Objetivo:** cerrar las desviaciones detectadas y dejar el repo en condiciones de crecer
(control de versiones) antes de tocar backend.

- [ ] Inicializar git (`git init`, `.gitignore` ya existe) + primer commit del scaffold de v0
      tal cual, para tener un punto de referencia antes de modificarlo.
- [ ] Unificar catálogo de paquetes: reemplazar los nombres temáticos por categoría (Esencial/
      Radiante/Majestuoso, etc.) por el catálogo compartido **Básico / Plata / VIP** acordado en
      `PROPUESTA_TECNICA_SCAFFOLD.md` (precio e "includes" sí pueden variar por categoría, el
      nombre del tier debe ser consistente).
- [ ] Completar el formulario de cotización de **Graduaciones**: agregar `school_level`
      (select: Preescolar/Primaria/Secundaria) y `group_name` (texto, ej. "6to A"), separados
      del campo actual "Escuela o generación".
- [ ] Revisar que `metaDescription`/SEO y accesibilidad (labels, aria) sigan intactos tras los
      cambios anteriores.

**Hecho cuando:** `pnpm build` pasa sin errores, los 3 paquetes se llaman igual en las 3
categorías de cotización, y el formulario de graduaciones tiene los 4 campos del esquema
(`school_name`, `school_level`, `group_name`, `student_count`).

---

## Fase 1 — Proyecto Supabase y esquema de base de datos

**Objetivo:** tener Supabase real con el esquema completo de `PROPUESTA_TECNICA_SCAFFOLD.md`
sección 3, versionado como migraciones.

- [ ] Crear proyecto en Supabase: nombre `kpital-dance`, región West US (North California).
      Registrar `project_ref` y dar de alta su configuración MCP propia (independiente de
      `estetica-pink`/`orbitdesk`).
- [ ] `supabase init` en el repo + `supabase link --project-ref <ref>`.
- [ ] Escribir migraciones SQL en `supabase/migrations/` para todas las tablas de la sección 3
      (`profiles`, `settings`, `venues`, `disciplines`, `instructors`, `class_schedules`,
      `events`, `publications`, `testimonials`, `quote_requests`, `packages`, `client_events`,
      `rehearsals`, `payments`, `contracts`, `music_selections`, `rehearsal_videos`) + la vista
      `client_event_summary`.
- [ ] Activar RLS y escribir las policies de la sección 4 (admin/público/cliente/instructor).
- [ ] Crear bucket privado `contracts` en Supabase Storage + sus policies.
- [ ] `pnpm add @supabase/supabase-js @supabase/ssr` + `lib/supabase/{client,server}.ts` +
      `middleware.ts` de refresco de sesión.
- [ ] Variables de entorno locales (`.env.local`, no versionado): `NEXT_PUBLIC_SUPABASE_URL`,
      `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

**Hecho cuando:** `supabase db push` aplica sin errores, las tablas existen con RLS activo, y
desde el repo se puede hacer un `select` autenticado de prueba contra `settings` o `venues`.

---

## Fase 2 — Autenticación y roles

**Objetivo:** login único funcional con redirección por rol y rutas protegidas.

- [ ] Página `/login` con Supabase Auth (email/password).
- [ ] `scripts/seed-admin.ts`: crea el primer usuario admin vía Supabase Admin API + su fila en
      `profiles` (`role = 'admin'`).
- [ ] Middleware que protege `/admin/*`, `/portal/*`, `/instructor/*` por cookie + rol (lectura
      de `profiles.role`), con redirección correcta tras login.
- [ ] Verificar que RLS bloquea en la base aunque alguien se salte el middleware (doble candado).

**Hecho cuando:** puedo iniciar sesión como admin y soy redirigido a `/admin`; si intento entrar
a `/admin` sin sesión, me manda a `/login`; un usuario sin rol `admin` no puede leer datos de
otros clientes aunque tenga sesión (probado con el cliente de Supabase, no solo por UI).

---

## Fase 3 — Conectar el sitio público a datos reales + Cloudinary

**Objetivo:** el sitio público deja de depender 100% de `mock-data.ts` para el contenido que
debe ser editable (eventos, testimonios, disciplinas, horarios), manteniendo mock solo donde no
aplique aún.

- [ ] `pnpm add cloudinary` + helper `lib/cloudinary.ts` + *upload preset* unsigned configurado
      en el dashboard de Cloudinary.
- [ ] Reemplazar en el sitio público: `events`/`testimonials`/`disciplines`/`class_schedules`
      por consultas a Supabase (Server Components, `select` sobre tablas `is_published`/
      `is_active`).
- [ ] Conectar el formulario de cotización (`quote_requests`) y el de inscripción a clases a un
      `insert` real contra Supabase (reemplazando el `setTimeout` simulado).
- [ ] Imágenes de categoría/eventos/testimonios: subir a Cloudinary y usar sus URLs en vez de
      los placeholders `/images/*.png`.

**Hecho cuando:** editar una fila en `events` o `testimonials` desde el SQL editor de Supabase
se refleja en la web sin tocar código; un envío real del formulario de cotización aparece como
fila nueva en `quote_requests`.

---

## Fase 4 — Panel de administración (`/admin`)

**Objetivo:** el admin gestiona todo el contenido y la configuración operativa sin tocar código.

- [ ] CRUD de: `settings` (WhatsApp, tagline, etc.), `venues`, `disciplines`, `instructors`,
      `class_schedules`, `events`, `publications`, `testimonials`, `packages`.
- [ ] Bandeja de `quote_requests` (listar, cambiar `status`, ver campos extra de graduaciones).
- [ ] Gestión de `client_events`: alta de cliente (invita por email), asignar paquete, agendar
      `rehearsals` (con `instructor_id`), registrar `payments`, subir `contracts` (Supabase
      Storage) y `music_selections`/`rehearsal_videos` (Cloudinary).
- [ ] Formularios con React Hook Form + Zod + SWR para listas/mutaciones.

**Hecho cuando:** un admin puede, de principio a fin, crear un cliente, asignarle un paquete y
3 ensayos, marcar uno como completado y registrar un pago — sin usar el SQL editor.

---

## Fase 5 — Portal de cliente (`/portal`) con Realtime

**Objetivo:** el dashboard "Mi evento" del mockup `propuesta01.jpeg`, funcional y en vivo.

- [ ] `/portal`: si el cliente tiene más de un `client_event`, selector; si tiene uno, directo.
- [ ] `/portal/[clientEventId]`: tarjeta con foto, fecha, paquete, progreso de ensayos (barra +
      fracción desde `client_event_summary`), pagos/saldo, próximo ensayo, y accesos a videos,
      música, contrato (URL firmada de Supabase Storage) y contacto (WhatsApp).
- [ ] Suscripción Supabase Realtime a `rehearsals`/`payments` filtrada por `client_event_id`
      para actualizar progreso y saldo sin recargar.

**Hecho cuando:** si el admin marca un ensayo como "completado" en `/admin`, el dashboard del
cliente (abierto en otra pestaña/sesión) actualiza el % de progreso sin recargar la página.

---

## Fase 6 — Área de instructor (`/instructor`)

**Objetivo:** agenda personal de clases y ensayos asignados.

- [ ] `/instructor`: lista de `class_schedules` + `rehearsals` donde `instructor_id` corresponde
      al `profile_id` autenticado.
- [ ] Alta de instructores con cuenta desde `/admin` (vincula `profiles` ↔ `instructors`).

**Hecho cuando:** un instructor logueado solo ve su propia agenda, nunca la de otro instructor
(verificado por RLS, no solo por el filtro del front).

---

## Fase 7 — Endurecimiento y despliegue

**Objetivo:** proyecto listo para producción.

- [ ] Revisión de accesibilidad y SEO básico en las páginas nuevas (admin/portal no necesitan
      SEO, sí accesibilidad).
- [ ] Variables de entorno configuradas en Vercel (Supabase + Cloudinary) y en Supabase
      (redirect URLs de Auth).
- [ ] `pnpm build` limpio, smoke test manual de los 3 flujos completos (público → lead; admin →
      gestión; cliente → portal).
- [ ] Deploy a Vercel conectado al repo.

**Hecho cuando:** la URL pública de producción permite completar los 3 flujos de punta a punta
con datos reales.

---

## Fuera de alcance de este plan (fase 2 del producto, no de este roadmap)

- Pasarela de pago en línea.
- Tienda de ropa/zapatos de baile.
- Membresía de contenido grabado.

(Ver sección 9 de `IDEA_BASE_PROYECTO.md`.)

---

## Cómo lo trabajamos

Cada fase es una unidad de trabajo independiente: la cerramos, la validamos juntos (criterio
"Hecho cuando…") y pasamos a la siguiente, sin saltarnos pasos ni mezclar fases a medias. El
siguiente paso inmediato sugerido es la **Fase 0** (saneamiento), porque es rápida y evita
arrastrar inconsistencias al conectar Supabase.
