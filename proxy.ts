import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  const guardedPrefixes: Record<string, string> = {
    '/admin': 'admin',
    '/portal': 'client',
    '/instructor': 'instructor',
  }

  const matchedPrefix = Object.keys(guardedPrefixes).find((p) => path.startsWith(p))
  if (matchedPrefix) {
    if (!user) return NextResponse.redirect(new URL('/login', request.url))

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', user.id)
      .single()

    if (profile?.role !== guardedPrefixes[matchedPrefix]) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (profile.status !== 'activo') {
      return NextResponse.redirect(new URL('/cuenta-pendiente', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/portal/:path*', '/instructor/:path*'],
}
