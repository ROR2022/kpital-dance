import { NextResponse } from 'next/server'

// Endpoint liviano para que el cliente compare su build-id contra el que realmente está
// corriendo el servidor, y así detectar si hay un deploy más nuevo sin depender de que el
// Service Worker o el navegador decidan revisar por su cuenta. Siempre dinámico/no-cacheable:
// si se cacheara, nunca reflejaría un deploy nuevo.
export const dynamic = 'force-dynamic'

export async function GET() {
  const buildId = process.env.NEXT_PUBLIC_BUILD_ID || null
  return NextResponse.json(
    { buildId },
    { headers: { 'Cache-Control': 'no-store, must-revalidate' } }
  )
}
