import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { SETTING_FIELDS } from '@/lib/site-settings'
import { SettingsForm } from './settings-form'

export default async function SettingsPage() {
  const { supabase } = await requireAdmin()
  const { data } = await supabase.from('settings').select('key, value')
  const stored = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]))

  // Si una clave aún no se ha guardado, se precarga el valor que el sitio muestra hoy.
  const initialValues = Object.fromEntries(
    SETTING_FIELDS.map((field) => [field.key, stored[field.key] ?? field.fallback])
  )

  return (
    <>
      <PageHeader
        title="Ajustes del sitio"
        description="Datos de contacto y redes que aparecen en el pie de página, el botón de WhatsApp y las páginas públicas."
      />
      <Panel>
        <SettingsForm
          fields={SETTING_FIELDS.map(({ key, label, help, fallback }) => ({ key, label, help, placeholder: fallback }))}
          initialValues={initialValues}
        />
      </Panel>
    </>
  )
}
