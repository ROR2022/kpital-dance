import { RecoverPasswordForm } from './recover-password-form'

export default async function RecuperarPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return (
    <RecoverPasswordForm
      siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''}
      initialError={error === 'enlace_invalido' ? 'El enlace ya no es válido o expiró. Pide uno nuevo.' : undefined}
    />
  )
}
