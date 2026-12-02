# Idea base — Usar Academia1 como punto de partida para un proyecto nuevo (desde cero)

> Propósito de este documento: servir de **brief técnico resumido** para iniciar un proyecto
> completamente nuevo (repo nuevo, código nuevo) inspirado en la arquitectura y decisiones de
> este boilerplate, sin necesidad de clonar o migrar el repo actual.
>
> Si en cambio quieres reutilizar literalmente este código para otra academia, usa la sección
> "Guía de migración" de `README.md` en lugar de este documento.

---

## 1. Descripción técnica breve

Aplicación web full-stack con **tres frentes: sitio público + portal privado de cliente ("Mi
evento") + panel de administración + API REST**, construida sobre Next.js App Router con un
único código base. Pensada para negocios con contenido dinámico moderado (eventos,
publicaciones/blog, gestión de clientes o alumnos) y necesidad de que la identidad visual/textual
sea 100% configurable sin tocar componentes, incluyendo datos operativos (sedes, disciplinas,
WhatsApp, etc.) editables por el propio admin desde su consola, sin tocar código ni redeploy.

**Patrón clave a replicar:** separar "lo que cambia entre clientes/proyectos" (identidad, colores,
textos, navegación, medios) en un módulo `config/` plano, consumido por componentes genéricos.
Esto permite reusar el mismo código para múltiples negocios cambiando solo esos archivos.

## 2. Stack tecnológico recomendado

| Categoría | Tecnología | Por qué |
|---|---|---|
| Framework | Next.js (App Router) | SSR/SSG, rutas API integradas, un solo deploy |
| Lenguaje | TypeScript | tipado en modelos, API y config |
| Base de datos | MongoDB + Mongoose | esquema flexible para contenido variable |
| Auth | JWT (`jose`) + `bcryptjs` + cookies HttpOnly | sin dependencias de servicios externos de auth |
| Estilos | Tailwind CSS + variables CSS (oklch) + Radix/shadcn | theming dinámico sin recompilar |
| Medios | Cloudinary | upload de imágenes/video/audio sin gestionar storage propio |
| Formularios | React Hook Form + Zod | validación consistente cliente/servidor |
| Fetch cliente | SWR | cache y revalidación simple en el admin |
| Deploy | Vercel | integración nativa con Next.js |

## 3. Funcionalidades mínimas a considerar (features base)

- Sitio público: home + 2-3 secciones de contenido dinámico (ej. eventos, publicaciones) +
  galería de medios + contacto.
- Panel admin protegido con login JWT: CRUD de cada entidad de contenido dinámico.
- API REST propia bajo `app/api/` (no backend separado).
- Entidad de "clientes/usuarios finales" si aplica al dominio (ej. `Student` en este boilerplate),
  con sub-recursos (ej. asistencia, pagos).
- Tema claro/oscuro completo.
- Responsive mobile-first.

### 3.1 Features específicas de K'pital Dance (ver `INVESTIGACION_MEJORA_PROPUESTA.md`)

Resultado del benchmark de 5 escuelas de baile + referencia de marca e insumos directos
compartidos por el cliente. MVP aprobado (2026-12-02):

- **Identidad oscura + dorada como marca, no como "modo oscuro" genérico:** fondo negro por
  defecto con acentos en degradado dorado/champagne (inspirado en el logo oficial, ver
  `logoKpital01.jpeg`), en vez de un theming neutro intercambiable claro/oscuro.
- **Home con 3 secciones fijas + 5 categorías de servicio:**
  1. Hero = imagotipo KD.
  2. Tagline emocional: *"La vida tiene demasiado ritmo como para quedarte sentado."*
  3. Grid de 5 tarjetas de categoría, cada una con descripción corta y CTA a su página de
     detalle + formulario de cotización: **XV años**, **Bodas**, **Graduaciones escolares**,
     **Clases de baile**, **Sociales y eventos especiales** (textos base en
     `INVESTIGACION_MEJORA_PROPUESTA.md` sección 6.1).
- **Formulario de solicitud de cotización por categoría** (lead capture: nombre, contacto, tipo
  de evento, fecha tentativa, paquete de interés) que crea un registro `QuoteRequest` visible y
  gestionable desde el admin.
- **Portal privado de cliente ("Mi evento"), incluido en el MVP:** área protegida
  `app/portal/` con login propio (rol `client`, distinto de admin/instructor) donde cada
  cliente con evento contratado ve: paquete, fecha del evento, progreso de ensayos
  (%, "X de Y ensayos"), pagos realizados/saldo pendiente, próximo ensayo, y accesos a videos de
  ensayo, música elegida, contrato y contacto. Ver mockup `propuesta01.jpeg` y detalle en
  `INVESTIGACION_MEJORA_PROPUESTA.md` sección 6.2.
- **Pagos:** registro **manual** desde el admin (abonos + saldo), sin pasarela de pago en línea
  en esta fase.
- **Panel admin con configuración operativa completa** (no solo contenido): el admin puede
  definir/editar desde su consola, sin tocar código:
  - Número(s) de WhatsApp de contacto (usado en botón flotante y formularios).
  - Sedes (altas/bajas/ediciones).
  - Disciplinas/estilos que se imparten.
  - Eventos (públicos y privados por cliente).
  - Alumnos/clientes, paquetes contratados, ensayos, pagos, contratos y música por evento.
  - Instructores (tarjetas con foto y especialidad).
- **Horarios de clases con CTA por clase** (reservar / contactar), no solo tabla estática.
- **Botón flotante de WhatsApp** como canal de contacto principal (número configurable desde
  admin, ver arriba).
- **Eventos/showcases con flyer**, reutilizando la entidad `Event` ya prevista (uso público,
  distinto del evento privado de cliente en el portal).
- **Testimonios de alumnos** como bloque de contenido configurable.
- *Pospuesto a fase 2 (no entra al MVP):* tienda de ropa/zapatos de baile, membresía de
  contenido grabado, pasarela de pago en línea.

## 4. Arquitectura recomendada (carpetas)

```
app/
  (public)/        # rutas del sitio público (home con 5 categorías, páginas de categoría + cotización)
  portal/          # portal privado de cliente ("Mi evento"): login propio, rol `client`
  admin/           # panel protegido (login + dashboard): contenido + configuración operativa
  api/             # endpoints REST
config/            # TODO lo que cambia por cliente/proyecto: site, theme, navigation, content, media
components/
  public/  portal/  admin/  ui/
models/            # Event (público), ClientEvent, Package, Rehearsal, Payment, Contract,
                   # MusicSelection, RehearsalVideo, QuoteRequest, Publication, Student/User,
                   # Instructor, Venue (sede), Discipline, Settings (ej. WhatsApp)
lib/               # auth.ts, mongodb.ts (conexión cacheada), cloudinary.ts, utils.ts
hooks/
scripts/           # ej. seed-admin.ts para crear el primer usuario
```

> Modelos nuevos respecto al boilerplate base (ver detalle y motivación en
> `INVESTIGACION_MEJORA_PROPUESTA.md` sección 6.2):
> - `Instructor`: tarjetas de instructores (foto + especialidad).
> - `Venue` (sede) y `Discipline` (disciplina/estilo): catálogos editables desde admin.
> - `Settings`: valores operativos configurables desde admin (ej. número de WhatsApp activo).
> - `ClientEvent`: evento privado de un cliente/familia (XV años, boda, graduación) —
>   paquete, fecha, estado — distinto del `Event` público (showcases/sociales).
> - `Package`, `Rehearsal`, `Payment`, `Contract`, `MusicSelection`, `RehearsalVideo`: entidades
>   que alimentan el dashboard "Mi evento" del portal de cliente.
> - `QuoteRequest`: leads generados por los formularios de cotización de cada categoría de home.

## 5. Requisitos previos para arrancar

- Node.js 18+ y gestor de paquetes (pnpm/npm).
- Cuenta MongoDB Atlas (o instancia local) → `MONGODB_URI`.
- Cuenta Cloudinary (plan gratuito) → cloud name, api key/secret, upload preset *unsigned*.
- `JWT_SECRET` generado aleatoriamente (`node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`).
- Cuenta Vercel si se desea el mismo flujo de deploy.

## 6. Pasos para arrancar el proyecto desde cero

1. `npx create-next-app@latest` (App Router + TypeScript + Tailwind).
2. Instalar dependencias clave: `mongoose jose bcryptjs cloudinary zod react-hook-form swr lucide-react`
   + Radix/shadcn según componentes UI necesarios.
3. Definir `config/site.ts`, `config/theme.ts`, `config/navigation.ts`, `config/content.ts`,
   `config/media.ts` como fuente única de identidad/textos/colores (ver estructura de este
   boilerplate como referencia, sin copiar literalmente el contenido de la academia).
4. Crear `lib/mongodb.ts` (conexión cacheada), `lib/auth.ts` (firma/verifica JWT), `lib/cloudinary.ts`.
5. Definir modelos Mongoose del dominio (equivalentes a `Event`, `Publication`, `Student`, `User`).
6. Implementar auth con **roles** (`admin`, `instructor` opcional, `client`): `app/api/auth/{login,logout,session}`
   + cookie HttpOnly + middleware/guard por rol para rutas `/admin/*` (admin) y `/portal/*`
   (solo el cliente dueño del evento, scoping por `clientId`).
7. Implementar CRUD API por entidad + páginas admin que las consumen (SWR + React Hook Form + Zod),
   incluyendo pantallas de configuración operativa (WhatsApp, sedes, disciplinas).
8. Construir páginas públicas consumiendo las mismas entidades vía API o fetch directo a Mongo
   en Server Components, incluyendo home de 5 categorías + formularios de cotización (`QuoteRequest`).
9. Construir el portal de cliente (`app/portal/`): dashboard "Mi evento" con progreso de
   ensayos, pagos (registrados manualmente desde admin, sin pasarela en esta fase), próximo
   ensayo y accesos a videos/música/contrato/contacto.
10. Script `scripts/seed-admin.ts` para crear el primer usuario admin por CLI.
11. Configurar variables de entorno en Vercel y validar `next build` antes de cada deploy.

## 7. Decisiones de diseño a conservar

- **Config centralizada y serializable** (sin componentes React dentro de `config/`, solo datos
  y strings) para que en el futuro pueda migrarse a "editable desde el admin sin redeploy" sin
  reescribir consumidores.
- **Theming vía CSS custom properties generadas desde objeto TS** (no clases Tailwind hardcodeadas
  por color), para poder cambiar paleta completa editando un solo archivo.
- **Un solo repo / un solo deploy** para público + admin + API, evitando CORS y duplicación de
  tipos entre frontend y backend.

### 7.1 Identidad visual de K'pital Dance (aprobada tras investigación)

Ver detalle completo en `INVESTIGACION_MEJORA_PROPUESTA.md`. Resumen a aplicar en
`config/theme.ts`:

| Uso | Hex referencia |
|---|---|
| Fondo base | `#0a0a0a` |
| Acento dorado claro | `#e8d5a8` |
| Acento dorado medio | `#c7a978` |
| Acento dorado oscuro | `#9c7f4a` |
| Texto sobre negro | `#f5f0e6` |

- Tipografía de titulares: serif elegante (ej. Playfair Display o Cormorant Garamond),
  coherente con el wordmark del logo oficial.
- Tipografía de cuerpo: sans-serif limpia (ej. Inter o Lato).
- El negro + dorado es la marca por defecto (no un "modo oscuro" opcional intercambiable con uno
  claro neutro); si se ofrece modo claro, debe mantener el acento dorado como constante.

## 8. Qué NO traer de este boilerplate

- Contenido específico de la academia actual (textos, imágenes, nombres, redes sociales).
- Dependencia de Cloudinary si el nuevo proyecto no maneja medios ricos (puede bastar con
  almacenamiento de URLs simples).
- Entidades de dominio que no apliquen (ej. `Student` con asistencia/pagos solo tiene sentido si
  el nuevo negocio gestiona clientes recurrentes).

## 9. Fuera de alcance del MVP (fase 2)

- Pasarela de pago en línea (Stripe/Conekta): en el MVP los pagos del portal de cliente se
  registran **manualmente** desde el admin.
- Tienda de ropa/zapatos de baile.
- Membresía de contenido grabado tipo e-learning (inspirado en The Mambo Guild).
