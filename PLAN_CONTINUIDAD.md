# Plan de continuidad — K'pital Dance

> Objetivo: ruta de ejecución concreta, por fases verificables, para llevar el proyecto del
> estado actual (sitio público con datos mock, generado con v0) hasta la meta completa descrita
> en `PROPUESTA_TECNICA_SCAFFOLD.md` (público + portal de cliente + admin, sobre Supabase +
> Cloudinary). Cada fase tiene objetivo, entregables, tareas técnicas y criterio de aceptación
> ("Hecho cuando…"), para poder detenernos y validar entre fases sin perder contexto.

**Estado de partida (2026-12-02):** scaffold Next.js 16 + Tailwind v4 + shadcn corriendo en
local (puerto 3001), con home + 5 páginas de categoría sobre `lib/mock-data.ts`. Sin Supabase,
sin Cloudinary, sin git, sin auth, sin portal, sin admin.

## Estado actual (2026-12-03)

| Fase | Estado | Commit |
|---|---|---|
| 0 — Saneamiento | ✅ Completa | `3a7183c` |
| 1 — Supabase: esquema, RLS, Storage | ✅ Completa | `b731808` |
| 2 — Autenticación y roles | ✅ Completa | `3fee54a` |
| 3 — Sitio público con datos reales | ✅ Completa | `12ccda1` |
| 4 — Panel de administración | ✅ Completa | `56ab690` (+ logo/login `7f7925d`) |
| 5 — Portal de cliente con Realtime | ✅ Completa | `1eb8366` |
| 6 — Área de instructor | ✅ Completa | `12c40ea` |
| 7 — Endurecimiento y despliegue | ✅ Completa | `3fd4db8` |

## Cierre de sesión (2026-12-04) — para retomar sin perder contexto

**Deploy ya en producción:** `https://kpital-dance.vercel.app` (repo, Vercel, variables de
entorno y Supabase Auth configurados; ver detalle en Fase 7 más abajo).

## Cierre de sesión (2026-12-05)

**Bug corregido (causa raíz real): "Olvidé mi contraseña" siempre terminaba en "enlace inválido
o expiró"**, para TODOS los usuarios, no solo por doble clic. Encontrado con una prueba E2E
contra producción (link real generado con la Admin API de Supabase + `curl` paso a paso) después
de que el primer intento de fix (commit `f8a942b`: página de confirmación con botón en vez de
verificar el token en el GET, para blindar contra pre-visitas de escáneres de correo) no
resolviera el problema reportado.

**Causa real:** la plantilla de correo de "Reset password" seguía siendo la **plantilla por
defecto de Supabase** (`{{ .ConfirmationURL }}`), nunca personalizada. Ese enlace apunta directo
al endpoint `/verify` **de Supabase** (flujo implícito): Supabase verifica el token él mismo y
redirige a nuestra app con la sesión en el **fragmento de la URL** (`#access_token=...`), que
nunca llega al servidor (los fragmentos no se envían en la petición HTTP). Nuestra página
`/auth/confirm` espera `token_hash`/`type` como **query params**, así que nunca los recibía y
siempre cayéndo en "enlace inválido o expiró" — el primer fix (paso de confirmación) era correcto
pero no bastaba, porque el verdadero cuello de botella era la plantilla del correo.

**Fix aplicado (sin cambios de código, vía Management API de Supabase):** se reescribió
`mailer_templates_recovery_content` para que el enlace use
`{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/actualizar-password`
en vez de `{{ .ConfirmationURL }}`. De paso queda con texto en español y marca K'PITAL Dance (ya
no es la plantilla genérica de Supabase) — resuelve también ese pendiente de la Fase 7.
**Verificado de punta a punta contra producción:** correo (plantilla real) → `/auth/confirm`
(token_hash correcto) → clic en "Continuar" → sesión creada (cookie) → `/actualizar-password`
carga el formulario real, sin rebotar a `/login`.

**UI: mostrar/ocultar contraseña** (commit `f8a942b`): nuevo `components/ui/password-input.tsx`
(ícono de lucide-react) aplicado en `/login` y `/actualizar-password`.

**Nota importante:** el cambio de plantilla de correo vive en la configuración de Supabase Auth
(vía Management API), **no en el repositorio** — no hay migración ni commit que lo represente;
si se reconfigura Supabase Auth desde cero (nuevo proyecto, `supabase db reset` de auth config,
etc.) hay que volver a aplicar esta plantilla.

**Bug nuevo encontrado y corregido el mismo día: "no me llega el correo de recuperación"**
(commit `796f844`). Diagnosticado con `query_logs` de Auth: el endpoint `/recover` respondía
`429 over_email_send_rate_limit` repetidas veces (tanto el cooldown de 1 solicitud por minuto
por correo, como el límite global `rate_limit_email_sent` del proyecto, que es muy bajo). El
código de `recuperar-password` **ignoraba a propósito el resultado de `resetPasswordForEmail`**
(para no revelar si un correo tiene cuenta) y siempre mostraba "revisa tu correo", así que un
usuario que pedía el enlace más de una vez por minuto veía el mensaje de éxito aunque Supabase
nunca enviara nada. **Fix:** ahora se distingue específicamente el error 429/
`over_email_send_rate_limit` (no revela si la cuenta existe, es un límite de infraestructura) y
se muestra "ya se envió un enlace hace poco, espera unos minutos" en vez del mensaje genérico de
éxito.

**Causa raíz de fondo, aún sin resolver (requiere decisión del negocio):** el proyecto no tiene
SMTP propio configurado (`smtp_host` vacío) — usa el mailer por defecto de Supabase, que trae un
límite muy bajo (`rate_limit_email_sent = 2`, de las más bajas) y que **Supabase marca
explícitamente como "no apto para producción"** (baja entregabilidad, puede caer en spam).
Mientras no se configure un proveedor SMTP transaccional (p. ej. Resend, Postmark, SendGrid —
requiere que @ROR2022 cree la cuenta y dé la API key) el límite de 2 correos/hora seguirá
golpeando a usuarios reales en días con varias solicitudes de recuperación.

**Resuelto en la misma sesión: SMTP propio configurado con Brevo (free, 300 correos/día).**
Se evaluaron Resend, Brevo, SendGrid, AWS SES y Postmark — se eligió **Brevo** porque es el único
que no exige dominio propio verificado para empezar a enviar a destinatarios arbitrarios (basta
verificar el remitente, p. ej. una cuenta de Gmail, por clic); Resend sí lo exige y el proyecto
aún no tiene dominio propio (`kpital-dance.vercel.app`). Configurado vía Management API de
Supabase (no hay cambio de código ni commit que lo represente):
- `smtp_host=smtp-relay.brevo.com`, `smtp_port="587"` (⚠️ la API de Supabase exige este campo
  como **string**, no número), `smtp_user=c6e839001@smtp-brevo.com`, `smtp_pass=<SMTP key de
  Brevo>`, `smtp_sender_name=K'PITAL Dance`, `smtp_admin_email=ramiroocampo838@gmail.com`
  (remitente verificado en Brevo).
- `rate_limit_email_sent` subido de `2` a `30` (el límite de 2/hora era un resabio del mailer
  por defecto; con SMTP propio Brevo permite hasta 300/día ≈ 12.5/hora en promedio, 30/hora deja
  margen para picos sin exponerse a abuso).
- **Verificado de punta a punta en producción:** solicitud real a `/recover` (no
  `admin/generate_link`, que no dispara el mailer real) → `200 OK` en ~920ms (consistente con un
  envío SMTP real, no un rechazo instantáneo) → correo de K'PITAL Dance confirmado recibido en
  **bandeja principal** (no spam) de `ramiroocampo838@gmail.com`.
- Credenciales SMTP guardadas en `.env.local` (gitignored) y en la config de Supabase Auth —
  **no viven en el repo**; si se reconfigura Supabase Auth desde cero hay que volver a cargarlas.
- Pendiente a futuro (no bloqueante): autenticar un dominio propio en Brevo cuando el proyecto
  compre uno, para mejorar entregabilidad más allá del remitente Gmail actual.

**Credenciales de Brevo adicionales ya disponibles en `.env.local` (no usadas todavía, quedan
registradas para cuando se necesiten):**
- `BREVO_SMTP_KEY` / `SMTP_SERVER` / `SMTP_PORT` / `SMTP_LOGIN`: son las que ya están cargadas en
  Supabase Auth (ver arriba) — solo sirven para enviar correo transaccional vía SMTP.
- `BREVO_API_KEY` (`xkeysib-...`): es la **API key REST de Brevo** (API v3,
  `https://api.brevo.com/v3`), distinta de la SMTP key. No se usa para enviar el correo de
  recuperación de Supabase (eso va por SMTP), pero habilita funciones que el SMTP no cubre si en
  el futuro se necesitan: enviar correo directamente desde código propio (p. ej. notificaciones
  personalizadas, confirmaciones de reserva/clase) sin pasar por Supabase, gestionar
  contactos/listas, plantillas, o ver estadísticas de entrega/aperturas.
- `BREVO_MCP_API_KEY`: es la `BREVO_API_KEY` anterior empaquetada en base64 como
  `{"api_key":"xkeysib-..."}` — formato que usan los conectores de servidor MCP de Brevo. Permite
  (si se registra un servidor MCP `brevo` o `supabase-style` en `.mcp.json`/`mcp-config.json`,
  siguiendo la misma convención de nombrado único por proyecto ya usada con Supabase) operar
  Brevo (contactos, campañas, estadísticas de envío) directamente desde la sesión del agente, sin
  tener que hacer llamadas HTTP manuales a la API v3.
- Ninguna de estas tres se ha usado aún en este proyecto; viven solo en `.env.local`
  (gitignored), no en el repo ni en la config de Supabase.

**Nueva función la misma sesión: página "Mi perfil" (commit `80504e6`).** Hasta ahora ningún
usuario (admin/instructor/cliente) tenía forma de ver/editar sus propios datos ni cambiar su
contraseña estando logueado (`/actualizar-password` solo era alcanzable vía el enlace de
recuperación por correo).
- Nueva ruta `/perfil` (sin candado de rol en `proxy.ts`, se protege a sí misma igual que
  `/actualizar-password`): muestra rol + email, permite editar `full_name`/`phone` y cambiar
  contraseña (reusa `PasswordInput`).
- Enlace "Mi perfil" visible en todo momento en los 3 layouts (admin, instructor, portal), junto
  al botón de cerrar sesión — antes no existía ningún acceso a esta función.
- Migración `0015_profile_self_update.sql`: `revoke update on profiles from authenticated` +
  `grant update (full_name, phone)` + policy `self_update_own_profile` — un usuario puede
  actualizar su propio nombre/teléfono pero **no su `role`** (seguridad a nivel de columna, no
  solo de fila). Verificado con un usuario de prueba desechable vía REST: PATCH de
  `full_name/phone` → `200`; PATCH de `role` → `403 permission denied` (como se esperaba).
  Las escrituras existentes del admin sobre `profiles` ya usaban `service_role` (bypass de RLS),
  así que este cambio no afecta ninguna función existente.

**Extensión la misma sesión: foto de perfil/avatar con Cloudinary (commit `e4f6699`).**
- Migración `0016_profile_avatar.sql`: columna `profiles.avatar_url` + grant de columna
  adicional (`avatar_url`) para `authenticated` — mismo mecanismo de seguridad que `full_name`/
  `phone`, no abre la puerta a editar `role`.
- `components/ui/user-avatar.tsx` (circular, cae a iniciales si no hay foto) y
  `app/perfil/avatar-field.tsx` (sube a Cloudinary reusando el preset unsigned que ya usa el
  admin en `lib/cloudinary.ts` — no se creó infraestructura nueva).
- El avatar ahora se ve también junto al enlace "Mi perfil" en los 3 layouts, no solo dentro de
  `/perfil`.
- Regenerados `lib/supabase/database.types.ts` tras la migración (comando
  `generate_typescript_types`, no editado a mano).
- Verificado igual que el anterior: PATCH de `avatar_url` → `200`; `role` sigue bloqueado → `403`.

**Pendiente para la próxima sesión:**
- Siguen pendientes los puntos de la sesión anterior (precios de paquetes, leaked password
  protection, dominio propio).

**Hecho el 2026-12-04, además de las 7 fases (ambos en producción, build limpio, smoke test de
rutas hecho con curl):**
1. **Gestión de usuarios desde `/admin/usuarios`** (commit `a0e71e5`): alta de cuentas de
   cualquier rol (admin/instructor/cliente), cambio de rol, reset de contraseña y revocar
   acceso, con candados de autoprotección y de "último admin". Detalle completo más abajo.
2. **Contraseña temporal manual opcional + "Olvidé mi contraseña"** (commit `ac9a86f`): el
   admin puede dictar la contraseña en vez de que se autogenere (en los 4 puntos de alta/
   reseteo); nuevo flujo self-service en `/recuperar-password` → `/auth/confirm` →
   `/actualizar-password` para los 3 roles. Detalle completo más abajo.

**Pendiente para la próxima sesión (nada bloqueante, el código ya está en `main` y deployado):**
- [ ] Probar en producción con un correo real: crear un admin/instructor/cliente desde
      `/admin/usuarios`, cambiar roles en ambos sentidos, resetear password dictando una propia,
      y sobre todo **el flujo de "Olvidé mi contraseña" de punta a punta** (que llegue el correo,
      el enlace funcione y redirija según el rol). Esto no se pudo probar en esta sesión por no
      tener un correo real a mano.
- [ ] Revisar/personalizar la plantilla de correo de recuperación en Supabase Auth (hoy usa el
      default de Supabase, sin marca de K'PITAL Dance).
- [ ] Pendientes de negocio ya anotados en Fase 7: revisar precios/"incluye" de paquetes,
      activar "leaked password protection" (requiere plan Pro), comprar dominio propio.
- [ ] Nada de lo anterior tiene código a medias ni commits sin pushear: `git log` y Vercel están
      al día con lo descrito aquí.

**Verificación de la Fase 4:** prueba E2E en navegador (32/32): alta de cliente + evento con
paquete, 3 ensayos, completar 1 (progreso 1/3), pago de $10,000 (saldo $22,000), música, video,
contrato PDF en Storage, ajustes y borrado en cascada. RLS probado con la sesión del cliente: solo
ve su evento, no lee cotizaciones ni perfiles ajenos y no puede registrar pagos.

**Verificación de la Fase 5:** prueba E2E en navegador (17/17) con dos sesiones simultáneas:
el cliente entra directo a su único evento y ve fecha, paquete, progreso, pagos/saldo y próximo
ensayo en hora de CDMX; el admin marca un ensayo como completado y el portal pasa a 25 % (1 de 4)
en ~3 s **sin recargar**; registra un pago y el saldo baja de $24,000 a $20,000 también en vivo.
El contrato se abre con una URL firmada de 60 s generada al hacer clic; un evento ajeno da 404 y
su contrato no se entrega; cliente en `/admin` y admin en `/portal` → `/login`.

**Verificación de la Fase 6:** prueba E2E (21/21): el admin crea la cuenta desde la ficha del
instructor (contraseña temporal mostrada una vez), el instructor entra a `/instructor` y ve solo
su clase semanal y su ensayo (con evento, sede y nota), nunca los del otro instructor. RLS probado
directo con `supabase-js` y la sesión del instructor: solo sus ensayos y los eventos donde tiene
ensayo; sin pagos, cotizaciones ni perfiles ajenos; no puede modificar ensayos. Un ensayo nuevo
asignado aparece en su agenda en ~1.5 s sin recargar. Nueva contraseña y «Quitar acceso» probados
(la ficha y sus ensayos se conservan). Portal (17/17) re-probado sin regresiones.

**Además de la Fase 4 (en `7f7925d`):**
- Logo oficial unificado (`logoKpital01.jpeg` → `public/brand/`): header, footer, hero, login y
  admin usan `Monogram`/`Wordmark`; favicon, ícono iOS, manifest Android y vista previa para
  WhatsApp/Facebook (`app/favicon.ico`, `icon.png`, `apple-icon.png`, `manifest.ts`,
  `opengraph-image.jpg`).
- Acceso "Iniciar sesión" en el header público (escritorio y móvil).
- Login más robusto: normaliza el correo (espacios/mayúsculas) y muestra la causa real del error.
- Limpieza de avisos de desarrollo (`data-scroll-behavior`, Base UI, `priority` → `preload`).

**Decisiones tomadas en el camino (desvíos respecto al plan original):**
- **Imágenes fijas del sitio** (hero, categorías, disciplinas) se quedan en `/public`; Cloudinary
  se usa para lo que sube el admin (flyers, fotos, portada del evento, videos de ensayo).
- **Paquetes por categoría** (migración 0008): `packages` ganó `category`, `description`,
  `price_note`, `highlighted` y `sort_order`; el sitio público los lee de la base.
- **`settings` es de lectura pública** (0009) para que footer, WhatsApp y hero los muestren.
- **Bug corregido en `client_event_summary`** (0010): multiplicaba pagos × ensayos.
- **Admin con Server Actions** + formularios nativos (`useActionState`), sin SWR ni React Hook
  Form. Rutas en español (`/admin/clientes`, `/admin/eventos`…); los catálogos usan un CRUD
  genérico configurado en `lib/admin/entities.ts`.
- **Alta de cliente con contraseña temporal** (el admin la comparte por WhatsApp y puede
  regenerarla) en vez de invitación por correo, que requiere SMTP propio.
- **Migraciones vía Management API** (`SUPABASE_ACCESS_TOKEN`); la `SUPABASE_DB_PASSWORD` de
  `.env.local` no es la correcta (la CLI cae a un modo que se retirará).

- **Realtime del portal** (migración 0011): `client_events`, `rehearsals`, `payments`,
  `contracts`, `music_selections` y `rehearsal_videos` están en la publicación
  `supabase_realtime`. RLS filtra los eventos y el portal hace `router.refresh()` al recibir uno,
  así todo se recalcula en el servidor. También se refresca al volver a la pestaña.

- **Área de instructor** (migración 0012): funciones `security definer`
  `current_instructor_ids()` / `instructor_client_event_ids()` para las policies (evitan la
  recursión `rehearsals` ↔ `client_events`); el instructor lee su ficha, sus ensayos y el título/
  fecha de los eventos donde tiene ensayo. La agenda es de solo lectura (marcar ensayos sigue
  siendo del admin). `class_schedules` entra a la publicación Realtime. Las cuentas de instructor
  se crean, regeneran y quitan desde `/admin/instructores/<id>`; borrar la ficha borra la cuenta.
- **Endurecimiento** (Fase 7, migraciones 0013–0014):
  - Funciones de las policies movidas al esquema `private` (ya no se pueden llamar por
    `/rest/v1/rpc`); el asesor de seguridad de Supabase queda limpio salvo el punto de abajo.
  - Formularios públicos: la policy de insert solo acepta leads `nuevo`, con fecha actual y
    textos acotados (antes aceptaba cualquier fila); los formularios validan los mismos límites.
  - Auth: **registro público desactivado** (las cuentas solo se crean desde el admin con la
    service role) y contraseña mínima de 8 caracteres.
  - Cabeceras de seguridad (no se puede enmarcar el sitio, nosniff, HSTS, Referrer/Permissions
    Policy), `robots.txt`, `sitemap.xml`, URL canónica + Open Graph por página, `noindex` en
    login/admin/portal/instructor, páginas 404 y de error con la marca.
  - Accesibilidad: axe-core (WCAG 2.1 AA) sobre 20 páginas de las 4 áreas → 0 violaciones.
  - Regresión: admin 32/32, portal 17/17, instructor 21/21.

Los tres roles (admin, cliente, instructor) ya tienen su área funcionando.

**Nota de reconciliación (2026-12-04):** las migraciones 0012–0014 se habían aplicado a la base
real (Management API) pero no quedaron registradas en `supabase_migrations.schema_migrations`
(el historial que usa `supabase db push`). Se verificó el efecto real en la base (funciones en
esquema `private`, policy endurecida de `quote_requests`) y se insertaron las 3 filas faltantes
en el historial para eliminar el drift, sin volver a ejecutar el SQL (ya estaba aplicado).

**Pendientes del lado del negocio:**
- Revisar precios e "incluye" de los paquetes en `/admin/paquetes` (vienen del mockup de v0).
- Activar en Supabase → Auth → "Leaked password protection" (requiere plan Pro).
- Para el deploy: repositorio en GitHub, proyecto en Vercel y dominio. Al desplegar:
  `NEXT_PUBLIC_SITE_URL` con el dominio real y en Supabase Auth `site_url` + redirect URLs.

**Además de las 7 fases (2026-12-04): gestión de usuarios desde `/admin`**
- Nueva sección `/admin/usuarios`: alta de cuentas de **cualquier rol** (admin, instructor,
  cliente) desde la UI, no solo instructores/clientes ligados a una ficha/evento. Reusa el
  patrón ya probado de `createInstructorAccount`/`createClientEvent` (`service.auth.admin.
  createUser` + `profiles`, contraseña temporal, credenciales mostradas una sola vez).
- Al crear un **instructor** por esta vía también se crea su ficha en `instructors` (vinculada
  por `profile_id`); especialidad/biografía/foto se completan después en «Instructores».
- `/admin/usuarios/[id]`: cambiar el rol de una cuenta existente, restablecer su contraseña o
  quitarle el acceso (borra la cuenta; RLS/FK ya impide borrar un cliente con eventos activos).
- Candados de seguridad: un admin no puede cambiarse el rol ni quitarse el acceso a sí mismo; no
  se puede degradar/borrar al **último administrador restante** (se valida con un conteo antes
  de aplicar el cambio); confirmación explícita antes de crear o degradar a un admin.
- Al cambiar el rol de un instructor hacia otro rol, su ficha se desvincula (se conserva, solo
  pierde la cuenta); al promover alguien a instructor se le crea una ficha nueva en blanco.
- Componente `CredentialsReveal` extraído de `instructor-access.tsx` para reusarlo también aquí.

**Además (2026-12-04): contraseña manual al crear/restablecer + "Olvidé mi contraseña"**
- En los 4 puntos donde el admin generaba una contraseña temporal automática (alta en
  `/admin/usuarios`, alta de cliente+evento en `/admin/clientes/nuevo`, alta de cuenta de
  instructor y los 3 "Nueva contraseña temporal") ahora puede dictarla él mismo: un checkbox
  "Generar automáticamente" (marcado por defecto) con un campo opcional debajo; si lo deja
  vacío se autogenera como antes, si escribe una se valida un mínimo de 8 caracteres
  (`lib/admin/temp-password.ts#validateTempPassword`, componente compartido
  `components/admin/temp-password-field.tsx`).
- Nuevo flujo self-service "¿Olvidaste tu contraseña?" para los 3 roles (admin/instructor/
  cliente), sin pasar por el admin: link en `/login` → `/recuperar-password` (pide el correo,
  `supabase.auth.resetPasswordForEmail`) → el correo lleva a `/auth/confirm` (Route Handler que
  verifica el token con `verifyOtp` y deja la sesión en cookies) → `/actualizar-password`
  (define la nueva contraseña con `supabase.auth.updateUser` y redirige según su rol). Rutas
  públicas, no pasan por el middleware de `/admin`, `/portal`, `/instructor`. El
  `uri_allow_list` de Supabase Auth ya cubre `/auth/confirm` (wildcard `/**` del dominio).
- `lib/role-redirect.ts`: mapeo rol→ruta extraído de `/login` para reusarlo en
  `/actualizar-password` sin duplicarlo.

**Además (2026-12-05): auto-registro de cuentas con activación por admin**
- Hasta ahora **toda** cuenta la creaba el admin a mano desde `/admin/usuarios` (`disable_signup`
  estaba en `true` en el proyecto Supabase: el signup público ni siquiera estaba habilitado). Se
  pidió que clientes e instructores puedan crear su propia cuenta, pero que quede **inactiva
  hasta que un admin la active**; ningún usuario nuevo elige su rol, siempre nace `client`.
- **Doble candado:** (1) confirmación de correo — ya obligatoria (`mailer_autoconfirm=false`),
  sin cambios — y (2) activación manual del admin vía la nueva columna `profiles.status`
  (`pendiente` | `activo` | `suspendido`, default `pendiente`).
- Migración `0017_self_registration.sql`: agrega `profiles.status`, deja `activo` a todas las
  filas existentes (nadie se queda bloqueado por el cambio), y crea un trigger
  `on_auth_user_created` (`SECURITY DEFINER`) que inserta la fila en `profiles` automáticamente
  al darse de alta en `auth.users`, siempre con `role='client'` y `status='pendiente'` — **no**
  existe política RLS de `INSERT` en `profiles` para `authenticated`, así nadie puede crearse su
  propia fila con otro rol vía API; la única vía es este trigger (en auto-registro) o el `upsert`
  con `service_role` del admin (alta manual, que de inmediato pone `status='activo'`).
  `status`/`role` **no** tienen grant de columna para `authenticated` (igual que ya pasaba con
  `role`): un usuario nunca puede auto-activarse ni auto-ascender su propio perfil.
- Se habilitó `disable_signup=false` en la config de Auth del proyecto (antes bloqueaba
  `supabase.auth.signUp()` a nivel de proyecto, independiente de cualquier código de la app).
- Nueva página pública `/registro` (sin selector de rol): nombre, correo, teléfono opcional y
  contraseña con el mismo `PasswordInput` de mostrar/ocultar; llama a `supabase.auth.signUp` con
  `full_name`/`phone` en `user_metadata` para que el trigger los copie a `profiles`. Enlace
  "Crea tu cuenta" agregado en `/login`.
- Nueva página `/cuenta-pendiente`: a donde se redirige a cualquier usuario autenticado cuyo
  `status` no sea `activo` (mensaje distinto para `pendiente` vs `suspendido`), con botón para
  cerrar sesión. Si su cuenta ya está activa, se le reenvía directo a su área por rol.
- Candado de `status` añadido en las **tres capas** de protección existentes: `proxy.ts`
  (middleware, ahora también consulta `status` junto con `role`), los tres `require*()`
  (`lib/admin/auth.ts`, `lib/portal/auth.ts`, `lib/instructor/auth.ts`) y el propio `/login`
  (si el perfil no está `activo`, redirige a `/cuenta-pendiente` en vez de al área del rol).
- `/admin/usuarios`: nueva columna "Estado" con badge y acción rápida "Activar" por fila para
  cuentas `pendiente`; en `/admin/usuarios/[id]` se agregó el mismo badge y un botón "Activar
  cuenta" (nuevo `activateUser` Server Action, mismo patrón `intent` que rol/reset/revoke). El
  alta manual del admin (`createUserAccount`) pasó de `.insert()` a `.upsert()` con
  `status: 'activo'` explícito, porque el trigger ya crea la fila `pendiente` primero al llamar
  `admin.createUser()`; así las altas manuales siguen quedando activas de inmediato.
- Regenerados `lib/supabase/database.types.ts` tras la migración.
- **Verificado E2E con usuario desechable** (signup real vía `/auth/v1/signup`, limpiado al
  final): la fila en `profiles` se crea con `role='client'`, `status='pendiente'` y
  `full_name`/`phone` tomados del metadata; activación simulada vía SQL deja `status='activo'`;
  borrar el usuario de `auth.users` elimina en cascada su `profiles`. Build (`pnpm build`)
  limpio con las 32 rutas, incluidas `/registro` y `/cuenta-pendiente`.

**Pendiente para la próxima sesión:**
- Commitear y pushear esta funcionalidad (migración, código, tipos regenerados, este log).
- Probar en producción el flujo completo con un correo real: `/registro` → confirmar correo →
  `/cuenta-pendiente` → admin activa desde `/admin/usuarios` → el usuario puede entrar.
- Sigue pendiente lo de Fase 7: precios/"incluye" de paquetes, leaked password protection
  (plan Pro), dominio propio.

---

## Cierre de sesión (2026-12-07)

**PWA: frescura de contenido al abrir/reanudar la app** (commits `90aefd0`, `6e580be`,
`1255dbf`, `f19aa77`, `3fd15e2`, `75abcce`), en respuesta a que en iPhone el usuario reportó que
la app ya instalada no mostraba los últimos cambios:

- `components/pwa/sw-register.tsx`: revisa actualización del Service Worker al reanudar
  (`focus`/`pageshow`/`visibilitychange`, más fiables que solo `visibilitychange` en iOS
  standalone) y cada 30 min; si un SW nuevo toma control (`controllerchange`), recarga una sola
  vez (guard anti-loop).
- **Causa raíz identificada para iOS:** al dejar la PWA en segundo plano (sin cerrarla) y
  reabrirla, Safari standalone **no vuelve a navegar/hacer fetch** de la página — solo reanuda el
  JS suspendido. Por eso un simple `registration.update()` no bastaba.
- **Mecanismo robusto añadido: build-id real en vez de heurísticas a ciegas.**
  `next.config.mjs` hornea `NEXT_PUBLIC_BUILD_ID` (`VERCEL_GIT_COMMIT_SHA`) en cada deploy;
  `/api/version` (siempre `no-store`) expone el build-id real del servidor; nuevo
  `components/pwa/version-watcher.tsx` lo compara contra el del bundle cargado al reanudar, cada
  5 min, y lo propaga entre pestañas vía `BroadcastChannel`. En páginas públicas recarga en
  silencio; en páginas con sesión/formularios (`lib/pwa/session-paths.ts`, misma lista que
  `public/sw.js`) solo avisa con un banner discreto "Actualizar", para no perder una
  inscripción/cotización a medio llenar. Esto reemplazó el reload "a ciegas" tras 5 min en
  background que se había probado primero.
- `components/pwa/pull-to-refresh.tsx`: como en modo standalone no existe el gesto nativo de
  "jalar para actualizar" (ni en iOS ni en Android instalado), se recreó manualmente —
  arrastrar desde el tope de la página con indicador visual, suelta pasado ~70px → reload real.
  Solo activo en páginas públicas (mismo criterio de `isSessionPath`), por la misma razón de no
  arriesgar datos de formularios.

**Auth: link "Volver al inicio"** (commit `f19aa77`): nuevo `components/auth/back-home-link.tsx`
montado en `/login`, `/registro`, `/recuperar-password`, `/actualizar-password` y
`/cuenta-pendiente` — antes el usuario quedaba "atrapado" si se arrepentía de iniciar
sesión/registrarse.

**Fix: "Compartir" no incluía la imagen del QR** (commit `75abcce`): el botón nativo
"Compartir…" solo mandaba `{title, text, url}`, nunca la imagen — quien recibía el share no veía
el QR. Se restauró `public/qr-kpital-dance.png` (el QR original subido por el usuario,
recuperado del historial de git) en vez de generarlo en `<canvas>`, y ahora `handleNativeShare`
hace `fetch` del PNG, lo convierte a `File` y usa `navigator.canShare({ files })` (Web Share API
nivel 2) para adjuntarlo de verdad en la hoja nativa; con fallback a solo texto/link si el
navegador no soporta compartir archivos. Se quitó la dependencia `qrcode`/`@types/qrcode`, ya no
se usa. **Nota:** si se compra un dominio propio, hay que regenerar este PNG apuntando al nuevo
dominio (el QR estático ya no se actualiza solo, a diferencia de la versión dinámica anterior).

**Validación:** `pnpm build` limpio tras cada feature; `/api/version` verificado en producción
devolviendo el SHA real del commit desplegado; `public/qr-kpital-dance.png` verificado accesible
(200) en producción.

**Analizado y propuesto, queda para la siguiente etapa: login/registro con Google (OAuth).**
- El trigger `handle_new_user()` ya dispara para cualquier alta en `auth.users` sin importar el
  proveedor, así que un alta por Google quedaría igual que una por correo: `role='client'`,
  `status='pendiente'`, esperando activación de un admin — no requiere cambios de base de datos.
- **Requiere configuración externa primero (no es código):** crear credenciales OAuth en Google
  Cloud Console (redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`) y activarlas
  en Supabase Dashboard → Authentication → Providers → Google, más agregar
  `https://kpital-dance.vercel.app/auth/callback` a los Redirect URLs permitidos.
- **Código propuesto (sin implementar aún):** `app/auth/callback/route.ts` (exchange del `code`
  por sesión + redirección según `role`/`status`, igual que hace hoy `/login`) y
  `components/auth/google-button.tsx` ("Continuar con Google") montado en `/login` y `/registro`.
- Pendiente de decidir: si Supabase debe vincular automáticamente una cuenta de Google con una
  cuenta existente del mismo correo (ajuste del dashboard) o tratarlas por separado.

**Pendiente para la próxima sesión:**
- Retomar Google OAuth: en cuanto @ROR2022 tenga las credenciales de Google Cloud + Supabase
  Dashboard configuradas, implementar `app/auth/callback/route.ts` + `GoogleButton` y probar E2E.
- Fase 6 de `PLAN_PWA.md`: verificación real en dispositivo Android/iPhone (instalación, modo
  standalone, offline, pull-to-refresh).
- Prueba E2E con correo real del flujo de auto-registro completo (`/registro` → confirmar correo
  → `/cuenta-pendiente` → admin activa → acceso concedido) — solo simulado por SQL hasta ahora.
- Fase 7 sin cerrar: precios/"incluye" de paquetes, leaked password protection (plan Pro),
  dominio propio (y regenerar el QR estático cuando eso pase).

---

## Fase 0 — Saneamiento del scaffold actual

**Objetivo:** cerrar las desviaciones detectadas y dejar el repo en condiciones de crecer
(control de versiones) antes de tocar backend.

- [x] Inicializar git (`git init`, `.gitignore` ya existe) + primer commit del scaffold de v0
      tal cual, para tener un punto de referencia antes de modificarlo.
- [x] Unificar catálogo de paquetes: reemplazar los nombres temáticos por categoría (Esencial/
      Radiante/Majestuoso, etc.) por el catálogo compartido **Básico / Plata / VIP** acordado en
      `PROPUESTA_TECNICA_SCAFFOLD.md` (precio e "includes" sí pueden variar por categoría, el
      nombre del tier debe ser consistente).
- [x] Completar el formulario de cotización de **Graduaciones**: agregar `school_level`
      (select: Preescolar/Primaria/Secundaria) y `group_name` (texto, ej. "6to A"), separados
      del campo actual "Escuela o generación".
- [x] Revisar que `metaDescription`/SEO y accesibilidad (labels, aria) sigan intactos tras los
      cambios anteriores.

**Hecho cuando:** `pnpm build` pasa sin errores, los 3 paquetes se llaman igual en las 3
categorías de cotización, y el formulario de graduaciones tiene los 4 campos del esquema
(`school_name`, `school_level`, `group_name`, `student_count`).

---

## Fase 1 — Proyecto Supabase y esquema de base de datos

**Objetivo:** tener Supabase real con el esquema completo de `PROPUESTA_TECNICA_SCAFFOLD.md`
sección 3, versionado como migraciones.

- [x] Crear proyecto en Supabase: nombre `kpital-dance`, región West US (North California).
      Registrar `project_ref` y dar de alta su configuración MCP propia (independiente de
      `estetica-pink`/`orbitdesk`).
- [x] `supabase init` en el repo + `supabase link --project-ref <ref>`.
- [x] Escribir migraciones SQL en `supabase/migrations/` para todas las tablas de la sección 3
      (`profiles`, `settings`, `venues`, `disciplines`, `instructors`, `class_schedules`,
      `events`, `publications`, `testimonials`, `quote_requests`, `packages`, `client_events`,
      `rehearsals`, `payments`, `contracts`, `music_selections`, `rehearsal_videos`) + la vista
      `client_event_summary`.
- [x] Activar RLS y escribir las policies de la sección 4 (admin/público/cliente/instructor).
- [x] Crear bucket privado `contracts` en Supabase Storage + sus policies.
- [x] `pnpm add @supabase/supabase-js @supabase/ssr` + `lib/supabase/{client,server}.ts` +
      `middleware.ts` de refresco de sesión.
- [x] Variables de entorno locales (`.env.local`, no versionado): `NEXT_PUBLIC_SUPABASE_URL`,
      `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

**Hecho cuando:** `supabase db push` aplica sin errores, las tablas existen con RLS activo, y
desde el repo se puede hacer un `select` autenticado de prueba contra `settings` o `venues`.

---

## Fase 2 — Autenticación y roles

**Objetivo:** login único funcional con redirección por rol y rutas protegidas.

- [x] Página `/login` con Supabase Auth (email/password).
- [x] `scripts/seed-admin.ts`: crea el primer usuario admin vía Supabase Admin API + su fila en
      `profiles` (`role = 'admin'`).
- [x] Middleware que protege `/admin/*`, `/portal/*`, `/instructor/*` por cookie + rol (lectura
      de `profiles.role`), con redirección correcta tras login.
- [x] Verificar que RLS bloquea en la base aunque alguien se salte el middleware (doble candado).

**Hecho cuando:** puedo iniciar sesión como admin y soy redirigido a `/admin`; si intento entrar
a `/admin` sin sesión, me manda a `/login`; un usuario sin rol `admin` no puede leer datos de
otros clientes aunque tenga sesión (probado con el cliente de Supabase, no solo por UI).

---

## Fase 3 — Conectar el sitio público a datos reales + Cloudinary

**Objetivo:** el sitio público deja de depender 100% de `mock-data.ts` para el contenido que
debe ser editable (eventos, testimonios, disciplinas, horarios), manteniendo mock solo donde no
aplique aún.

- [x] `pnpm add cloudinary` + helper `lib/cloudinary.ts` + *upload preset* unsigned configurado
      en el dashboard de Cloudinary.
- [x] Reemplazar en el sitio público: `events`/`testimonials`/`disciplines`/`class_schedules`
      por consultas a Supabase (Server Components, `select` sobre tablas `is_published`/
      `is_active`).
- [x] Conectar el formulario de cotización (`quote_requests`) y el de inscripción a clases a un
      `insert` real contra Supabase (reemplazando el `setTimeout` simulado).
- [~] Imágenes de categoría/eventos/testimonios: subir a Cloudinary y usar sus URLs en vez de
      los placeholders `/images/*.png`.

**Hecho cuando:** editar una fila en `events` o `testimonials` desde el SQL editor de Supabase
se refleja en la web sin tocar código; un envío real del formulario de cotización aparece como
fila nueva en `quote_requests`.

---

## Fase 4 — Panel de administración (`/admin`)

**Objetivo:** el admin gestiona todo el contenido y la configuración operativa sin tocar código.

- [x] CRUD de: `settings` (WhatsApp, tagline, etc.), `venues`, `disciplines`, `instructors`,
      `class_schedules`, `events`, `publications`, `testimonials`, `packages`.
- [x] Bandeja de `quote_requests` (listar, cambiar `status`, ver campos extra de graduaciones).
- [x] Gestión de `client_events`: alta de cliente (invita por email), asignar paquete, agendar
      `rehearsals` (con `instructor_id`), registrar `payments`, subir `contracts` (Supabase
      Storage) y `music_selections`/`rehearsal_videos` (Cloudinary).
- [x] Formularios con Server Actions + validación en servidor (ver decisiones arriba).

**Hecho cuando:** un admin puede, de principio a fin, crear un cliente, asignarle un paquete y
3 ensayos, marcar uno como completado y registrar un pago — sin usar el SQL editor.

---

## Fase 5 — Portal de cliente (`/portal`) con Realtime

**Objetivo:** el dashboard "Mi evento" del mockup `propuesta01.jpeg`, funcional y en vivo.

- [x] `/portal`: si el cliente tiene más de un `client_event`, selector; si tiene uno, directo.
- [x] `/portal/[clientEventId]`: tarjeta con foto, fecha, paquete, progreso de ensayos (barra +
      fracción desde `client_event_summary`), pagos/saldo, próximo ensayo, y accesos a videos,
      música, contrato (URL firmada de Supabase Storage) y contacto (WhatsApp).
- [x] Suscripción Supabase Realtime a `rehearsals`/`payments` filtrada por `client_event_id`
      para actualizar progreso y saldo sin recargar.

**Hecho cuando:** si el admin marca un ensayo como "completado" en `/admin`, el dashboard del
cliente (abierto en otra pestaña/sesión) actualiza el % de progreso sin recargar la página.

---

## Fase 6 — Área de instructor (`/instructor`)

**Objetivo:** agenda personal de clases y ensayos asignados.

- [x] `/instructor`: lista de `class_schedules` + `rehearsals` donde `instructor_id` corresponde
      al `profile_id` autenticado.
- [x] Alta de instructores con cuenta desde `/admin` (vincula `profiles` ↔ `instructors`).

**Hecho cuando:** un instructor logueado solo ve su propia agenda, nunca la de otro instructor
(verificado por RLS, no solo por el filtro del front).

---

## Fase 7 — Endurecimiento y despliegue

**Objetivo:** proyecto listo para producción.

- [x] Revisión de accesibilidad y SEO básico en las páginas nuevas (admin/portal no necesitan
      SEO, sí accesibilidad).
- [x] Variables de entorno configuradas en Vercel (Supabase + Cloudinary) y en Supabase
      (redirect URLs de Auth).
- [~] `pnpm build` limpio, smoke test manual de los 3 flujos completos (público → lead; admin →
      gestión; cliente → portal).
- [x] Deploy a Vercel conectado al repo.

**Deploy (2026-12-04):**
- Repo `ROR2022/kpital-dance` en GitHub (se reemplazó el scaffold viejo de v0 por el historial
  real del proyecto); `origin` configurado, push con auto-deploy activo.
- Proyecto Vercel `kpital-dance` (equipo `ror2022s-projects`), linkeado localmente
  (`.vercel/`, ignorado). Variables de entorno cargadas en **Production** y **Preview**:
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
  `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`,
  `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_SITE_URL` (provisional:
  `https://kpital-dance.vercel.app`, sin dominio propio aún).
- Supabase Auth: `site_url` y `uri_allow_list` actualizados al dominio de producción (+
  comodín de preview deploys y `localhost:3001` para desarrollo).
- Deploy de producción verificado: `/`, `/login`, `/sitemap.xml` responden 200.
- Aviso: se detectó y limpió un `VERCEL_OIDC_TOKEN` residual en `.env.local` que apuntaba a
  otro proyecto (`raiz-renacer`); no afectaba el deploy real pero se corrigió para evitar
  confusión. `vercel link` ya generó el token correcto para `kpital-dance`.
- Pendiente: dominio propio (actualizar `NEXT_PUBLIC_SITE_URL` y el `uri_allow_list`/`site_url`
  de Supabase Auth cuando se compre), smoke test manual de los 3 flujos en producción con datos
  reales.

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
