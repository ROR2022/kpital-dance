export type UserRole = 'admin' | 'instructor' | 'client'

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  instructor: 'Instructor',
  client: 'Cliente',
}

export const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'client', label: ROLE_LABELS.client },
  { value: 'instructor', label: ROLE_LABELS.instructor },
  { value: 'admin', label: ROLE_LABELS.admin },
]

export function isUserRole(value: string): value is UserRole {
  return value === 'admin' || value === 'instructor' || value === 'client'
}
