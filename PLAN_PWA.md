# Plan de implementación — PWA instalable (Android + iPhone)

> Objetivo: que K'PITAL Dance se pueda "Agregar a pantalla de inicio" tanto en Android como en
> iPhone, con una experiencia razonable sin conexión para el sitio público. Cada fase tiene su
> criterio de aceptación para poder marcarla y seguir sin perder contexto entre sesiones.

## Estado de partida

Ya existe una base sólida de instalabilidad:
- `app/manifest.ts` con nombre, `start_url`, `display: standalone`, colores e íconos 192/512 y
  maskable (tamaños verificados en píxeles).
- `app/layout.tsx` con `viewport.themeColor` y `appleWebApp` (Next genera automáticamente
  `apple-mobile-web-app-capable`, `apple-touch-icon` 180×180, status bar).
- Todo servido por HTTPS (Vercel).

Lo que falta: Service Worker (offline/app-shell), botón de instalación explícito en
Android/desktop, y aviso de instrucciones en iOS (Safari no dispara `beforeinstallprompt`).

## Progreso

| Fase | Descripción | Estado |
|---|---|---|
| 0 | Preparación (sin código) | ✅ Completa |
| 1 | Manifest y metadata | ✅ Completa |
| 2 | Service Worker mínimo (app-shell + offline) | ✅ Completa |
| 3 | Botón "Instalar app" (Android/desktop Chrome) | ✅ Completa |
| 4 | Banner de instrucciones para iPhone (Safari) | ✅ Completa |
| 5 | Integración y limpieza | ✅ Completa |
| 6 | Verificación E2E | ⬜ Pendiente (requiere dispositivos reales) |
| 7 | Auto-actualización al abrir la app | ✅ Completa |

**Nota de implementación (2026-12-07) — Fase 7, auto-actualización:** `SwRegister` ahora llama
`registration.update()` justo tras registrar el SW (cada apertura de la app), al volver la
pestaña a estar visible, y cada 30 min para sesiones largas. Si un SW nuevo toma control
(`controllerchange`), la página se recarga automáticamente una sola vez (guard contra loops).
Esto cierra la brecha de que el navegador solo revisa el SW ~cada 24h por defecto, asegurando
que el usuario siempre vea el último deploy sin tener que cerrar/reabrir manualmente la app.

**Nota de implementación (2026-12-07):** en vez de editar los 4 headers por rol
(`site-header.tsx`, y los layouts de `/admin`, `/portal`, `/instructor`), `InstallButton` e
`IosInstallHint` se montaron **una sola vez** en `app/layout.tsx` como elementos flotantes
(estilo `WhatsAppButton`), igual que `SwRegister`. Esto cubre las 4 áreas automáticamente sin
duplicar código ni tocar cada header, y centraliza el ajuste de estilos en un solo lugar.

---

## Fase 0 — Preparación (sin código)
- Confirmar que los 3 íconos actuales (`public/brand/icon-192.png`, `icon-512.png`,
  `icon-maskable-512.png`, `app/apple-icon.png` 180×180) ya sirven — **no se necesitan nuevos
  assets**.
- Confirmar alcance: el SW **no** debe cachear `/admin`, `/portal`, `/instructor`, `/api/*`,
  `/auth/*`, `/login`, `/registro`, `/perfil` (todo lo que depende de sesión/datos en vivo). Solo
  cachea app-shell del sitio público + assets estáticos.

## Fase 1 — Manifest y metadata (ajustes menores)
**Archivo:** `app/manifest.ts`
- Agregar `id: '/'` (estabiliza la identidad de la PWA entre actualizaciones).
- Agregar `display_override: ['standalone', 'minimal-ui']`.
- Agregar `orientation: 'portrait-primary'` (opcional, el sitio es mobile-first).
- Agregar `categories: ['lifestyle', 'entertainment']` (opcional, cosmético en algunas tiendas).

**Archivo:** `next.config.mjs`
- Agregar regla de headers específica para `/sw.js`:
  ```js
  { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }, { key: 'Service-Worker-Allowed', value: '/' }] }
  ```
  (antes de la regla general `/:path*`, para que no choque con `securityHeaders`).

**Criterio de aceptación:** `pnpm build` limpio; `/manifest.webmanifest` sigue sirviendo 200 con
los campos nuevos (`curl` + revisar JSON).

## Fase 2 — Service Worker mínimo (app-shell + offline)
**Archivo nuevo:** `public/sw.js` (JS plano, sin Workbox para no añadir dependencia pesada)
- `install`: precachea un set fijo y corto: `/`, `/offline`, `/manifest.webmanifest`, íconos
  clave, CSS/JS del build (sin `self.__WB_MANIFEST`/Workbox; se cachea bajo demanda vía `fetch`,
  ver estrategia abajo).
- `activate`: limpia cachés de versiones anteriores (`CACHE_NAME` versionado, ej.
  `kpital-shell-v1`).
- `fetch`:
  - Si la request es navegación (`request.mode === 'navigate'`) **y** la ruta NO empieza con
    `/admin|/portal|/instructor|/api|/auth|/login|/registro|/perfil|/cuenta-pendiente|
    /recuperar-password|/actualizar-password`: estrategia **network-first con fallback a
    caché, y si falla todo → `/offline`**.
  - Si es asset estático (`/_next/static/*`, `/brand/*`, imágenes): **cache-first** (son
    inmutables por hash de Next).
  - Todo lo demás (APIs, Supabase, Cloudinary, rutas de sesión): **no interceptar**, pasar
    directo a la red (`return` sin `event.respondWith`, o `respondWith(fetch(request))` sin
    caché).

**Archivo nuevo:** `app/offline/page.tsx`
- Página estática simple: logo + "Sin conexión. Revisa tu internet e inténtalo de nuevo." +
  botón que hace `location.reload()`.

**Archivo nuevo:** `components/pwa/sw-register.tsx` (`'use client'`)
- `useEffect` que registra `/sw.js` **solo si** `process.env.NODE_ENV === 'production'` y
  `'serviceWorker' in navigator`.
- Montado una vez en `app/layout.tsx` (junto a `<Analytics />`).

**Criterio de aceptación:**
- En producción (Vercel), DevTools → Application → Service Workers muestra el SW activo.
- Poner Chrome en "Offline" y navegar a `/` ya visitada → debe cargar desde caché o mostrar
  `/offline`, nunca el error nativo del navegador.
- Verificar que `/admin`, `/portal`, `/login` **nunca** se sirven desde caché (DevTools →
  Network → confirmar que `(from ServiceWorker)` no aparece en esas rutas).

## Fase 3 — Botón "Instalar app" (Android/desktop Chrome)
**Archivo nuevo:** `hooks/use-install-prompt.ts`
- Escucha `beforeinstallprompt`, hace `event.preventDefault()`, guarda el evento en estado.
- Expone `{ canInstall, promptInstall }`; `promptInstall()` llama `event.prompt()` y limpia el
  estado tras la elección del usuario (`event.userChoice`).
- Escucha también `appinstalled` para ocultar el botón tras instalar.

**Archivo nuevo:** `components/pwa/install-button.tsx` (`'use client'`)
- Usa el hook; si `canInstall` es `false`, no renderiza nada (ya instalado, o navegador sin
  soporte, o iOS).
- Botón discreto, ej. junto al ícono de "Iniciar sesión" en `components/layout/site-header.tsx`
  (desktop y móvil), con ícono `Download` de lucide-react.

**Criterio de aceptación:** en Chrome Android/desktop (no incógnito, tras cumplir criterios de
engagement de Chrome), el botón aparece y dispara el diálogo nativo de instalación; tras
instalar, el botón desaparece.

## Fase 4 — Banner de instrucciones para iPhone (Safari)
**Archivo nuevo:** `hooks/use-ios-install-hint.ts`
- Detecta iOS (`/iphone|ipad|ipod/.test(navigator.userAgent)`) y que **no** esté ya en modo
  standalone (`window.navigator.standalone === false` o
  `matchMedia('(display-mode: standalone)').matches === false`).
- Persiste en `localStorage` si el usuario ya cerró el aviso (para no ser repetitivo).

**Archivo nuevo:** `components/pwa/ios-install-hint.tsx` (`'use client'`)
- Banner discreto (parecido a `WhatsAppButton` en estilo) con texto: "Instala K'PITAL Dance:
  toca **Compartir** ↗ y luego **Agregar a inicio**", ícono de compartir de iOS, y botón de
  cerrar (×).
- Montado junto a `InstallButton` (ambos componentes se auto-excluyen según plataforma, así que
  pueden vivir en el mismo lugar del layout).

**Criterio de aceptación:** probado en Safari iOS real (o simulador): aparece el banner solo si
no está instalada; desaparece tras cerrarlo y no vuelve a aparecer esa sesión/dispositivo.

## Fase 5 — Integración y limpieza
- Montar `<SwRegister />`, `<InstallButton />`, `<IosInstallHint />` en `app/layout.tsx` (los dos
  últimos solo visibles en el layout público — evaluar si también tiene sentido en
  `/portal`/`/instructor` para clientes e instructores que ya iniciaron sesión; probablemente sí,
  ya que son quienes más usarán la app a diario).
- Revisar que ningún componente nuevo rompa el CSP (`Content-Security-Policy:
  frame-ancestors 'none'` ya no bloquea SW ni fetch same-origin, no se requiere cambio ahí).

## Fase 6 — Verificación E2E
1. `pnpm build` limpio.
2. Lighthouse (Chrome DevTools) → categoría "PWA"/"Installable" en producción: confirmar
   manifest válido, SW registrado, instalable.
3. Prueba real en un Android: instalar desde el botón, abrir la app instalada, confirmar que
   abre en modo standalone (sin barra de URL) y en `/` (o en la última ruta pública visitada).
4. Prueba real en un iPhone: ver el banner, seguir instrucciones, confirmar ícono en pantalla de
   inicio con el logo correcto, abrir y confirmar modo standalone.
5. Probar modo avión/offline en ambos: la app ya visitada no debe romperse, debe mostrar
   `/offline` si no hay nada cacheado para esa ruta.
6. Confirmar que `/admin`, `/portal`, `/instructor` **nunca** cargan datos obsoletos desde
   caché (sesión y datos siempre en vivo).

## Archivos nuevos (resumen)
```
public/sw.js
app/offline/page.tsx
components/pwa/sw-register.tsx
components/pwa/install-button.tsx
components/pwa/ios-install-hint.tsx
hooks/use-install-prompt.ts
hooks/use-ios-install-hint.ts
```

## Archivos modificados
```
app/manifest.ts
app/layout.tsx
next.config.mjs
components/layout/site-header.tsx (o donde se decida ubicar los botones)
```
