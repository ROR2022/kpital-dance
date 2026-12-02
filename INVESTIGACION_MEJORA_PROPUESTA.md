# Investigación de mejora — K'pital Dance

> Propósito: registrar el proceso de investigación de referencias (webs de otras escuelas de
> baile + identidad visual propia) para enriquecer `IDEA_BASE_PROYECTO.md` antes de decidir el
> diseño final. Este documento es un **work-in-progress**: al final se decidirá qué se incorpora
> a la propuesta definitiva.

---

## 1. Identidad visual de partida (logo oficial)

Archivo: `logoKpital01.jpeg`

- Fondo **negro** con textura de estrellas/partículas (efecto "cielo nocturno" / lujo).
- Monograma **"KD"** en degradado dorado/champagne (de crema claro a dorado intenso), con un
  rayo/destello diagonal cruzando las letras — sugiere energía, movimiento, "chispa" de baile.
- Wordmark "K'PITAL DANCE" en tipografía **serif elegante**, color dorado/champagne, letras
  espaciadas (tracking amplio), tono premium/lujo.
- **Lectura de marca:** nocturno, exclusivo, aspiracional ("capital" = élite/alto nivel),
  energía/movimiento (el rayo), elegancia clásica (serif + dorado).

**Paleta sugerida a partir del logo:**

| Uso | Color aprox. | Hex referencia |
|---|---|---|
| Fondo base | Negro casi puro | `#0a0a0a` / `#000000` |
| Acento dorado (claro) | Champagne/crema | `#e8d5a8` |
| Acento dorado (medio) | Dorado | `#c7a978` |
| Acento dorado (oscuro) | Dorado bronce | `#9c7f4a` |
| Texto sobre negro | Blanco hueso / champagne claro | `#f5f0e6` |

---

## 2. Referencia compartida por el cliente

### The Mambo Guild — https://www.themamboguild.com

- Escuela de salsa **online** (On1/On2), modelo de membresía ($39/mes, 7 días gratis).
- `theme-color` del sitio: **`#0a0a0a`** (negro) con `color-scheme: dark` → confirma la
  preferencia del cliente por un **tema oscuro** como base, coherente con el logo.
- Estructura: hero con propuesta de valor directa ("Stop Guessing! Learn Salsa the right way"),
  testimonios con rating (Trustpilot 5.0), explicación "How it works" (cursos, reproductor de
  video con vista espejo/trasera y velocidad ajustable), "Skill Tree" (ruta de aprendizaje
  gamificada y adaptada al nivel del alumno).
- **A rescatar:** fondo oscuro + acento cálido, prueba social temprana (ratings/testimonios),
  explicar el método de enseñanza de forma visual, progresión por niveles tipo "skill tree".
- **No aplica directo:** es un producto 100% online tipo e-learning; K'pital Dance es una
  academia física (clases presenciales), así que se adapta el concepto de "skill tree" a
  rutas de clases presenciales en vez de video bajo demanda, salvo que se quiera un módulo
  online a futuro.

---

## 3. Otras escuelas de baile investigadas (benchmark de mercado)

| Nombre | URL | Paleta de colores | Estilo | Secciones clave | Feature destacada a imitar |
|---|---|---|---|---|---|
| Fred Astaire Dance Studios | fredastaire.com | Champagne `#c7a978`, blanco, morado `#3d1152`, marino `#141B38` | Clásico-elegante ballroom | Clases, bodas, tipos de baile, competencias, locations, blog, tienda | Dorado champagne + oferta de clase de prueba a precio fijo + tienda online |
| Arthur Murray | arthurmurray.com | Amarillo `#ffbF3b`, `#1a1a1a`, marino `#121047`, grises azulados | Moderno, limpio, amigable | Singles/Couples/Wedding, cómo enseñan, grid de estilos, eventos, historia | Grid de ritmos con foto + testimonios en video |
| Bachata Studio (Lima) | bachatastudio.com | Marino `#11175f`, morado `#7b2cbf`, rosa `#ff4d9a` | Moderno, colorido, orientado a conversión | Clases (salsa/bachata/privadas), reserva con horarios y precios, casos de éxito | Embudo "Quiero empezar / avanzar / entender el método" + WhatsApp fijo |
| Steps on Broadway | stepsnyc.com | Marino `#111c61`, crema `#f5efe1`, azul `#1890d7` | Profesional/editorial (serif Playfair Display) | Schedule, Spotlights, Guests, Faculty, Workshops | Tarjetas de instructor tipo "headshot" con reserva por clase |
| Broadway Dance Center | broadwaydancecenter.com | No determinada (sin verificar) | Editorial, alto contraste | Schedule, Inspire, Workshops, Faculty, BDC Online, Kids | Hero tipo carrusel + taller para principiantes + video bajo demanda/membresía |

**Nota metodológica:** la paleta de cada sitio se obtuvo inspeccionando el HTML/CSS crudo
(`theme-color`, variables `:root`, hex más repetidos), no mediante captura visual. Varios
dominios de escuelas de salsa/bachata premium estaban inactivos o no disponibles al momento de
la búsqueda; el benchmark prioriza estructura y patrones de conversión por sobre un match exacto
de paleta negro+dorado (que ningún competidor usa igual, lo cual es una **oportunidad de
diferenciación** para K'pital Dance).

---

## 4. Patrones comunes detectados (a considerar para K'pital Dance)

1. **Hero claro y directo:** propuesta de valor en una frase + CTA principal visible
   ("Reserva tu clase" / "Empieza gratis").
2. **Prueba social temprana:** testimonios, ratings o cifras (alumnos, años, estudios) cerca del
   hero, no al final.
3. **Grid de ritmos/estilos de baile** con imagen cuadrada por disciplina (salsa, bachata,
   kizomba, etc.) como forma de navegación visual.
4. **Segmentación por audiencia:** principiantes, parejas, bodas/XV años, niños — rutas de
   entrada distintas según el motivo del alumno.
5. **Tarjetas de instructor** con foto, especialidad y logros breves.
6. **Horarios/calendario con CTA por clase** (reservar, inscribirse).
7. **Canal de contacto directo visible siempre** (WhatsApp es el estándar en Latinoamérica).
8. **Eventos/showcases** con flyer y venta de boletos.
9. **Tipografía serif para titulares** + sans-serif limpia para cuerpo, consistente en casi
   todos los referentes "premium".
10. **Tienda o módulo de membresía opcional** (ropa/zapatos de baile, o clases grabadas) como
    posible fuente de ingreso adicional, no indispensable para el MVP.

---

## 5. Ideas a evaluar para incorporar a `IDEA_BASE_PROYECTO.md`

> Revisado y aprobado con el cliente el 2026-12-02. ✅ = incorporado al MVP, 🕒 = pospuesto.

- [x] ✅ Tema **oscuro por defecto** (fondo negro) con acento dorado/champagne degradado como
      identidad primaria (en vez de "tema claro/oscuro neutro genérico" — aquí el oscuro
      *es* la marca).
- [x] ✅ Sección hero con propuesta de valor + CTA de "agenda tu clase de prueba".
- [x] ✅ Grid visual de ritmos/estilos que imparte K'pital Dance (si aplica: salsa, bachata, etc.).
- [x] ✅ Segmentación de rutas de entrada (principiante / parejas / eventos especiales).
- [x] ✅ Tarjetas de instructores con foto y especialidad (reutilizando entidad tipo `Student`/
      `User` ya prevista, agregando un rol "instructor" o modelo `Instructor`).
- [x] ✅ Horarios de clases con botón de reserva/contacto directo por clase.
- [x] ✅ Botón flotante de WhatsApp como canal de contacto principal.
- [x] ✅ Sección de eventos/showcases con flyer (reutiliza la entidad `Event` ya prevista en el
      boilerplate base).
- [x] ✅ Testimonios de alumnos (nuevo bloque de contenido configurable en `config/content.ts`).
- [ ] 🕒 (Pospuesto a fase 2) Tienda simple o membresía de contenido grabado, inspirado en Mambo
      Guild/Fred Astaire — no es parte del MVP inicial.

Todas las ideas quedan integradas en `IDEA_BASE_PROYECTO.md` (ver secciones 3, 4 y 7 de ese
documento, actualizadas tras esta investigación).

---

## 6. Insumos directos del cliente (2026-12-02)

### 6.1 Estructura de home propuesta por el cliente

1. **Sección 1 — Imagotipo:** el logo KD a pantalla completa o como hero principal (usar
   `logoKpital01.jpeg` / versión vectorizada).
2. **Sección 2 — Frase/gancho:** *"La vida tiene demasiado ritmo como para quedarte sentado."*
   Funciona como tagline emocional bajo el hero, coherente con el patrón #1 de la sección 4
   (hero claro y directo) pero con tono inspiracional en vez de oferta comercial directa.
3. **Sección 3 — 5 apartados/categorías de servicio**, cada uno con título + descripción corta:

   | Categoría | Descripción (texto del cliente) |
   |---|---|
   | **XV años** | Paquetes, montaje de vals, baile sorpresa, chambelanes, videos de referencia y solicitud de cotización. |
   | **Bodas** | Vals de novios, baile sorpresa, coreografías familiares y paquetes. |
   | **Graduaciones escolares** | Montajes coreográficos para preescolar, primaria y secundaria, cotizaciones por grupo y selección de música. |
   | **Clases de baile** | Horarios, sedes, mensualidades, inscripciones y disciplinas. |
   | **Sociales y eventos especiales** | Próximos sociales, workshops, master class y reservación de boletos. |

   Esto **reemplaza/especializa** el "grid de ritmos" genérico (salsa/bachata) planteado en el
   checklist anterior: K'pital Dance no es solo una escuela de ritmos sociales, es también un
   proveedor de **montajes/coreografías para eventos** (XV años, bodas, graduaciones). El grid
   de ritmos pasa a ser un sub-contenido dentro de "Clases de baile", no la categoría principal
   de home.

### 6.2 Mockup "Mi evento" (`propuesta01.jpeg`) — Portal del cliente

Captura de un dashboard tipo app para un cliente con evento contratado (ejemplo: "XV años de
Sofía"). Contenido observado:

- Header con marca K'pital Dance + "Mi evento · XV años de Sofía".
- Foto del evento/vestido como hero de la tarjeta.
- **Fecha del evento** y **Paquete contratado** (ej. "VIP").
- **Progreso de ensayos:** barra de porcentaje (60%) + fracción ("6 de 10 ensayos").
- **Pagos realizados** y **Saldo pendiente** (montos).
- **Próximo ensayo:** día y hora.
- Grid de accesos rápidos: *Videos de ensayo · Mi música · Mi contrato · Mis ensayos ·
  Mis pagos · Contacto*.

**Lectura:** esto no es solo un sitio público + admin — es un **tercer tipo de usuario/área**:
un **portal privado por cliente/evento** donde cada familia que contrató un paquete (XV años,
boda, graduación) puede entrar a monitorear su propio evento. Es conceptualmente similar al
"Skill Tree"/progreso gamificado de The Mambo Guild (patrón ya detectado en la sección 2), pero
aplicado a avance de ensayos y pagos en vez de nivel de baile.

**Nuevas entidades de dominio implicadas** (no estaban en el boilerplate base):

- `Package` (paquete contratado: nombre, precio, incluye — ej. "VIP").
- `Rehearsal` / `Ensayo` (sesiones de ensayo: fecha/hora, asistencia, vinculadas a un evento).
- `Payment` (pagos: monto, fecha, método; saldo pendiente se calcula o se guarda).
- `Contract` (documento del contrato, probablemente PDF vía Cloudinary).
- `MusicSelection` ("Mi música": pista(s) elegidas para el montaje).
- `RehearsalVideo` (videos de referencia/ensayo, vía Cloudinary).
- El modelo `Event` ya previsto se extiende: pasa de ser solo "evento público informativo" a
  también representar **el evento privado de un cliente** (requiere `clientId`/`familyId`,
  estado, paquete, etc.) — o se separa en dos entidades (`Event` público vs `ClientEvent`
  privado) para no mezclar responsabilidades.
- Nuevo rol de usuario: **cliente/familia** (login propio, distinto de admin e instructor),
  con acceso solo a su(s) evento(s).

### 6.3 Propuesta de integración

1. **Home (sitio público):** hero = imagotipo + tagline → sección de 5 tarjetas de categoría
   (XV años, Bodas, Graduaciones, Clases de baile, Sociales/eventos) → cada tarjeta enlaza a su
   propia página con detalle + **formulario de solicitud de cotización** (lead capture: nombre,
   contacto, tipo de evento, fecha tentativa, paquete de interés). Este formulario alimenta un
   nuevo modelo `QuoteRequest`/`Lead` revisable desde el admin.
2. **Portal del cliente ("Mi evento"):** nueva área protegida `app/portal/` (o `app/mi-evento/`)
   con login propio (JWT, igual mecanismo que admin pero rol `client`), que muestra el
   dashboard del mockup: datos del evento, progreso de ensayos, pagos, próximo ensayo y accesos
   a videos/música/contrato/contacto.
3. **Admin:** se amplía para gestionar, por cada evento de cliente: paquete asignado, ensayos
   (agendar y marcar asistencia/avance), pagos (registrar abonos y saldo), subir contrato (PDF)
   y subir videos/música — es decir, el admin "alimenta" lo que el cliente ve en su portal.
4. Esto **incrementa el alcance del MVP** respecto a lo descrito en `IDEA_BASE_PROYECTO.md`
   (que hablaba de "sitio público + admin + API"); ahora son **tres frentes**: público + portal
   de cliente + admin. Antes de escribirlo como definitivo en el documento base conviene decidir
   con el cliente si el portal entra en el MVP o en una fase 2 (ver preguntas en el chat).

## 7. Próximos pasos

1. Revisar este documento con el cliente y marcar qué ideas se incorporan.
2. Definir paleta final (hex exactos) y tipografías (serif + sans) basadas en la sección 1.
3. Actualizar `config/theme.ts`/`config/navigation.ts`/`config/content.ts` (según
   `IDEA_BASE_PROYECTO.md`) reflejando las decisiones aprobadas.
4. Consolidar en `IDEA_BASE_PROYECTO.md` (o en una v2) la propuesta final ya enriquecida.
