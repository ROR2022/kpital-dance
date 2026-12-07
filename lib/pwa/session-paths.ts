// Rutas que dependen de sesión o datos en vivo (formularios, portales por rol). Se usa para
// decidir cuándo una actualización de versión puede recargar en silencio (páginas públicas)
// y cuándo debe avisar sin interrumpir (para no perder una inscripción/cotización en curso).
//
// Debe mantenerse igual a `SESSION_PATH_PREFIXES` en `public/sw.js` (archivo estático, no
// puede importar este módulo TS).
export const SESSION_PATH_PREFIXES = [
  '/admin',
  '/portal',
  '/instructor',
  '/api',
  '/auth',
  '/login',
  '/registro',
  '/perfil',
  '/cuenta-pendiente',
  '/recuperar-password',
  '/actualizar-password',
]

export function isSessionPath(pathname: string): boolean {
  return SESSION_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}
