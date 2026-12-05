'use client'

import { KeyRound, UserMinus } from 'lucide-react'
import { useActionState } from 'react'
import {
  activateUser,
  changeUserRole,
  resetUserPassword,
  revokeUserAccess,
  type UserAccountState,
} from '@/app/admin/usuarios/actions'
import { CredentialsReveal } from '@/components/admin/credentials-reveal'
import { FormMessage, NativeSelect, SubmitButton } from '@/components/admin/form-controls'
import { StatusBadge } from '@/components/admin/page-header'
import { TempPasswordField } from '@/components/admin/temp-password-field'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ROLE_OPTIONS, type UserRole } from '@/lib/admin/user-roles'

const CONFIRM: Record<string, string> = {
  revoke: '¿Quitar el acceso? Se borra la cuenta de forma permanente.',
}

const ROLE_CONFIRM: Record<UserRole, string> = {
  admin: '¿Cambiar a ADMINISTRADOR? Tendrá acceso total al panel y a todos los datos.',
  instructor: '¿Cambiar a instructor? Se crea una ficha nueva en «Instructores» (sin especialidad/biografía todavía).',
  client: '¿Cambiar a cliente? Si era instructor, su ficha se conserva pero queda sin cuenta vinculada.',
}

const ACCOUNT_STATUS_LABELS: Record<string, string> = {
  activo: 'Activo',
  pendiente: 'Pendiente de activación',
  suspendido: 'Suspendido',
}

const ACCOUNT_STATUS_BADGE: Record<string, 'on' | 'warn' | 'off'> = {
  activo: 'on',
  pendiente: 'warn',
  suspendido: 'off',
}

export function UserAccess({
  userId,
  role,
  phone,
  status,
  isSelf,
  siteUrl,
}: {
  userId: string
  role: UserRole
  phone: string | null
  status: string
  isSelf: boolean
  siteUrl: string
}) {
  const [state, formAction] = useActionState(
    async (prev: UserAccountState, formData: FormData): Promise<UserAccountState> => {
      const intent = formData.get('intent')
      if (intent === 'reset') return resetUserPassword(userId, formData)
      if (intent === 'revoke') return revokeUserAccess(userId)
      if (intent === 'activate') return activateUser(userId)
      return changeUserRole(userId, prev, formData)
    },
    {}
  )

  return (
    <div className="grid gap-4">
      {state.credentials ? <CredentialsReveal credentials={state.credentials} siteUrl={siteUrl} /> : null}
      <FormMessage message={state.message} />

      <dl className="grid gap-1 text-sm">
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Estado de la cuenta:</dt>
          <dd>
            <StatusBadge tone={ACCOUNT_STATUS_BADGE[status] ?? 'off'}>
              {ACCOUNT_STATUS_LABELS[status] ?? status}
            </StatusBadge>
          </dd>
          {status === 'pendiente' && (
            <form action={formAction}>
              <SubmitButton name="intent" value="activate" size="sm" variant="outline" pendingLabel="Activando…">
                Activar cuenta
              </SubmitButton>
            </form>
          )}
        </div>
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Teléfono:</dt>
          <dd>{phone ?? '—'}</dd>
        </div>
      </dl>


      {isSelf ? (
        <p className="text-sm text-muted-foreground">
          Esta es tu propia cuenta: no puedes cambiarle el rol ni quitarte el acceso desde aquí. Pide a otro
          administrador que lo haga.
        </p>
      ) : (
        <form
          action={formAction}
          onSubmit={(event) => {
            const form = event.currentTarget
            const intent = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') ?? ''
            const confirmMessage =
              intent === 'revoke'
                ? CONFIRM.revoke
                : intent !== 'reset'
                  ? ROLE_CONFIRM[new FormData(form).get('role') as UserRole]
                  : undefined
            if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault()
          }}
          className="grid gap-3"
        >
          <div className="grid gap-1.5">
            <Label htmlFor="user-role-select">Rol</Label>
            <NativeSelect id="user-role-select" name="role" defaultValue={role} className="max-w-sm">
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-wrap gap-2">
            <SubmitButton name="intent" value="role" size="sm" className="w-fit" pendingLabel="Guardando…">
              Guardar rol
            </SubmitButton>
            <SubmitButton name="intent" value="reset" variant="outline" size="sm" pendingLabel="Procesando…">
              <KeyRound aria-hidden="true" />
              Nueva contraseña temporal
            </SubmitButton>
            <Button type="submit" name="intent" value="revoke" variant="ghost" size="sm" className="text-destructive">
              <UserMinus aria-hidden="true" />
              Quitar acceso
            </Button>
          </div>
          <TempPasswordField error={state.errors?.password} />
          <p className="text-xs text-muted-foreground">
            La contraseña temporal solo se usa con «Nueva contraseña temporal».
          </p>
        </form>
      )}

      {role === 'instructor' && (
        <p className="text-xs text-muted-foreground">
          La especialidad, biografía y foto se editan en su ficha dentro de «Instructores».
        </p>
      )}
    </div>
  )
}
