/** Ruta del área correspondiente a cada rol, usada tras iniciar sesión o restablecer contraseña. */
export const ROLE_REDIRECT: Record<string, string> = {
  admin: '/admin',
  client: '/portal',
  instructor: '/instructor',
}
