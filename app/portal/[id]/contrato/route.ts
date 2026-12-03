import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /portal/<eventId>/contrato[?c=<contractId>] → redirige a una URL firmada (60 s) del PDF.
 * La URL se genera al momento del clic, así nunca caduca en la página ni queda expuesta en el
 * HTML. RLS de `contracts` y del bucket garantizan que solo el dueño del evento la obtiene.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const back = new URL(`/portal/${id}#contrato`, request.url)
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))

  let query = supabase
    .from('contracts')
    .select('storage_path')
    .eq('client_event_id', id)
    .order('uploaded_at', { ascending: false })
    .limit(1)
  const contractId = request.nextUrl.searchParams.get('c')
  if (contractId) query = query.eq('id', contractId)

  const { data: contract } = await query.maybeSingle()
  if (!contract) return NextResponse.redirect(back)

  const { data: signed } = await supabase.storage.from('contracts').createSignedUrl(contract.storage_path, 60)
  if (!signed?.signedUrl) return NextResponse.redirect(back)

  return NextResponse.redirect(signed.signedUrl)
}
