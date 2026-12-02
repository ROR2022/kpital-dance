# Prompt para v0 — Sitio público de K'pital Dance (Home + 5 categorías)

> Cómo usar este documento: copia el bloque dentro de la sección "PROMPT" tal cual en v0
> (https://v0.dev), y **adjunta `logoKpital01.jpeg`** como imagen de referencia junto con el
> prompt (v0 permite subir imágenes de referencia de marca). Alcance de esta primera iteración:
> **solo el sitio público** (home + las 5 páginas de categoría), con **datos de ejemplo (mock)**
> — sin conectar a Supabase todavía. El portal de cliente y el admin se generan en prompts
> separados más adelante, una vez validado el look & feel aquí.
>
> Fuente de las decisiones: `IDEA_BASE_PROYECTO.md`, `INVESTIGACION_MEJORA_PROPUESTA.md` y
> `PROPUESTA_TECNICA_SCAFFOLD.md`.

---

## PROMPT

```
Construye el sitio público de "K'pital Dance", una academia de baile y proveedor de montajes
coreográficos para eventos (XV años, bodas, graduaciones) en México. Usa Next.js (App Router),
TypeScript y Tailwind CSS, con componentes de shadcn/ui. Diseño 100% responsive, mobile-first.

## Identidad de marca (obligatoria, no uses una paleta genérica)

- Estilo: lujo nocturno, elegante, aspiracional. Tema oscuro SIEMPRE (no es un "modo oscuro"
  opcional, es la identidad de marca).
- Colores (usarlos como variables CSS / tokens de Tailwind, no hardcodeados por componente):
  - Fondo base: #0a0a0a (negro casi puro).
  - Acento dorado claro: #e8d5a8
  - Acento dorado medio: #c7a978
  - Acento dorado oscuro: #9c7f4a
  - Texto principal sobre negro: #f5f0e6
  - Los acentos dorados deben usarse en degradado (gradient) en títulos, bordes y botones
    principales, replicando el estilo del logo adjunto (monograma "KD" en degradado dorado
    sobre fondo negro con textura de partículas/estrellas).
- Tipografía: una serif elegante para titulares (ej. Playfair Display o Cormorant Garamond) y
  una sans-serif limpia para texto de cuerpo (ej. Inter o Lato). Usa tracking amplio en títulos
  grandes, imitando el wordmark "K'PITAL DANCE" del logo.
- Logo: usa la imagen adjunta como imagotipo en el header/hero. Si necesitas una versión solo
  ícono (sin texto) para espacios pequeños (navbar), recórtala o simplifícala manteniendo el
  monograma "KD" con el mismo degradado dorado.
- Fondo con textura sutil de partículas/estrellas en secciones oscuras (como el logo), sin que
  compita con el contenido ni afecte el contraste de lectura.

## Estructura de navegación (navbar fijo)

Logo (ícono) a la izquierda + enlaces: Inicio, XV años, Bodas, Graduaciones, Clases de baile,
Sociales y eventos, Contacto. Incluye un botón flotante de WhatsApp (ícono circular, esquina
inferior derecha, visible en todas las páginas) con un número de ejemplo como placeholder
("+52 55 0000 0000").

## Página 1 — Home (`/`)

1. **Hero:** pantalla completa con el imagotipo de K'pital Dance centrado o en composición
   grande, fondo negro con textura de estrellas, un botón principal "Agenda tu clase de prueba"
   y uno secundario "Solicita tu cotización".
2. **Sección de frase/gancho:** cita grande centrada, tipografía serif, en acento dorado:
   "La vida tiene demasiado ritmo como para quedarte sentado."
3. **Grid de 5 tarjetas de categoría** (misma jerarquía visual, 2-3 columnas en desktop, 1 en
   mobile), cada una con imagen/ilustración placeholder, título, descripción y botón "Ver más":
   - **XV años** — "Paquetes, montaje de vals, baile sorpresa, chambelanes, videos de
     referencia y solicitud de cotización." → enlaza a `/xv-anos`
   - **Bodas** — "Vals de novios, baile sorpresa, coreografías familiares y paquetes." →
     enlaza a `/bodas`
   - **Graduaciones escolares** — "Montajes coreográficos para preescolar, primaria y
     secundaria, cotizaciones por grupo y selección de música." → enlaza a `/graduaciones`
   - **Clases de baile** — "Horarios, sedes, mensualidades, inscripciones y disciplinas." →
     enlaza a `/clases`
   - **Sociales y eventos especiales** — "Próximos sociales, workshops, master class y
     reservación de boletos." → enlaza a `/sociales`
4. **Sección de testimonios:** 3-4 tarjetas con foto placeholder, nombre, categoría del evento
   (ej. "XV años", "Clases de baile") y una cita corta. Usa datos de ejemplo inventados pero
   creíbles.
5. **Footer:** logo, enlaces a redes sociales (TikTok, Instagram, Facebook como íconos
   placeholder), enlaces rápidos a las 5 categorías, datos de contacto de ejemplo.

## Páginas 2-6 — Detalle de categoría

Crea una página para cada categoría con la MISMA estructura base (hero propio + contenido +
formulario), reutilizando un componente de layout compartido:

- `/xv-anos`, `/bodas`, `/graduaciones`, `/clases`, `/sociales`

Cada página incluye:

1. **Hero de categoría:** imagen/ilustración placeholder de fondo, título de la categoría y su
   descripción (la misma del home, puedes extenderla un poco).
2. **Sección "Qué incluye":** lista de bullets específica por categoría usando el texto de la
   sección del home como base (ej. para XV años: paquetes, montaje de vals, baile sorpresa,
   chambelanes, videos de referencia).
3. **Paquetes (solo en XV años, Bodas y Graduaciones):** 3 tarjetas de precio con nombres
   genéricos "Básico", "Plata" y "VIP", cada una con precio de ejemplo y una lista de qué
   incluye (datos mock), y un botón "Solicitar este paquete" que hace scroll al formulario.
4. **Formulario de solicitud de cotización** (solo UI, sin conectar backend todavía — simula el
   envío con un estado de éxito tipo toast/mensaje). Campos:
   - Nombre completo (texto, requerido)
   - Teléfono (texto, requerido)
   - Email (texto, opcional)
   - Fecha tentativa del evento (date picker, opcional)
   - Paquete de interés (select: Básico / Plata / VIP / No estoy seguro)
   - Mensaje (textarea, opcional)
   - **Solo en la página `/graduaciones`, agrega estos campos adicionales:**
     - Nombre de la escuela (texto)
     - Nivel (select: Preescolar / Primaria / Secundaria)
     - Grupo o grado (texto, ej. "6to A")
     - Número de alumnos (número)
5. En `/clases`: en vez de paquetes y formulario de cotización, muestra:
   - Grid de disciplinas/estilos con nombre e imagen placeholder (ej. Salsa, Bachata, Ritmos
     Latinos, Vals — usa nombres de ejemplo razonables para una academia de baile).
   - Tabla u horario semanal de ejemplo (día, hora, disciplina, sede) con 6-8 filas mock.
   - Botón "Inscríbete" que abre un formulario simple (nombre, teléfono, disciplina de interés).
6. En `/sociales`: en vez de paquetes, muestra:
   - Grid de 3-4 próximos eventos (tarjeta tipo flyer: imagen placeholder, nombre del evento,
     fecha, categoría — social / workshop / masterclass — y botón "Más información" o
     "Reservar boleto").

## Datos y estado

- Todo el contenido variable (textos del hero, descripciones, precios de paquetes, horarios,
  testimonios, eventos) debe vivir en un objeto/archivo de datos mock separado (ej.
  `lib/mock-data.ts`), NO hardcodeado directo en el JSX de cada componente, para poder
  reemplazarlo después fácilmente por datos reales de Supabase.
- Los formularios pueden usar React Hook Form + Zod para validación, pero el envío debe ser
  simulado (mock) por ahora — no hay backend conectado en esta iteración.

## Componentes a extraer y reutilizar

- `Navbar`, `Footer`, `WhatsAppFloatingButton`, `CategoryHero`, `PackageCard`,
  `QuoteRequestForm`, `TestimonialCard`, `EventFlyerCard`.
```

---

## Notas post-generación (seguimiento)

- Validar que v0 respete la paleta negro+dorado en todos los componentes generados (shadcn a
  veces aplica su tema por defecto; puede requerir ajustar `tailwind.config` y variables CSS
  manualmente tras la generación).
- Una vez aprobado el look & feel de esta primera iteración, se generan dos prompts adicionales
  (siguiente fase):
  1. **Portal de cliente** ("Mi evento"), basado en el mockup `propuesta01.jpeg` y el esquema de
     `client_event_summary` de `PROPUESTA_TECNICA_SCAFFOLD.md`.
  2. **Panel de administración**, con las pantallas CRUD de todas las entidades (sedes,
     disciplinas, instructores, paquetes, eventos de cliente, ensayos, pagos, contratos, música,
     cotizaciones).
- El código que entregue v0 se usa como punto de partida y se integra al proyecto real
  (reemplazando `lib/mock-data.ts` por llamadas a Supabase, según `PROPUESTA_TECNICA_SCAFFOLD.md`).
