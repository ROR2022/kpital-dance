import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function main() {
  const email = process.argv[2]
  const password = process.argv[3]
  if (!email || !password) {
    console.error('Uso: tsx scripts/seed-admin.ts <email> <password>')
    process.exit(1)
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw error

  const { error: profileError } = await supabase
    .from('profiles')
    .insert({ id: data.user.id, role: 'admin', full_name: 'Administrador' })
  if (profileError) throw profileError

  console.log(`Admin creado: ${email}`)
}

main()
