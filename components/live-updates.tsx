'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type Status = 'connecting' | 'live' | 'offline'

/** Un cambio a escuchar. Las tablas deben estar en la publicación `supabase_realtime`. */
export interface LiveSubscription {
  table: string
  event?: '*' | 'INSERT' | 'UPDATE' | 'DELETE'
  /** Filtro de Realtime, ej. `client_event_id=eq.<uuid>`. RLS aplica de todos modos. */
  filter?: string
}

/**
 * Mantiene la página al día sin recargar: escucha los cambios de Supabase Realtime indicados
 * y pide a Next que vuelva a renderizar la página (router.refresh), así todos los datos —barra de
 * progreso, saldo, listas— salen de la misma consulta del servidor. También se refresca al volver
 * a la pestaña, que cubre lo que Realtime no emite filtrado (los DELETE, reasignaciones).
 */
export function LiveUpdates({ channel: channelName, subscriptions }: { channel: string; subscriptions: LiveSubscription[] }) {
  const router = useRouter()
  const [status, setStatus] = useState<Status>('connecting')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Clave estable: el arreglo llega nuevo en cada render del servidor.
  const key = JSON.stringify(subscriptions)

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false
    // Varios cambios seguidos (ej. el admin guarda 3 ensayos) → un solo refresh.
    const refresh = () => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => router.refresh(), 300)
    }

    let channel: ReturnType<typeof supabase.channel> | null = null
    ;(async () => {
      // Realtime aplica RLS con el token del usuario: hay que dárselo antes de suscribirse,
      // si no se conecta como anónimo y no recibe nada.
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (cancelled) return
      if (session) await supabase.realtime.setAuth(session.access_token)

      // Nombre único por montaje: si el anterior aún se está cerrando (StrictMode, navegación),
      // reusar el mismo topic hace que su cierre se lleve también la suscripción nueva.
      channel = supabase.channel(`${channelName}-${crypto.randomUUID().slice(0, 8)}`)
      for (const { table, event = '*', filter } of JSON.parse(key) as LiveSubscription[]) {
        channel.on('postgres_changes', { event, schema: 'public', table, ...(filter ? { filter } : {}) }, refresh)
      }
      channel.subscribe((state) => {
        if (cancelled) return
        setStatus(state === 'SUBSCRIBED' ? 'live' : state === 'CHANNEL_ERROR' || state === 'TIMED_OUT' ? 'offline' : 'connecting')
      })
    })()

    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      if (timer.current) clearTimeout(timer.current)
      if (channel) supabase.removeChannel(channel)
    }
  }, [channelName, key, router])

  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground"
      title={status === 'live' ? 'Los cambios aparecen aquí al momento' : undefined}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-2 rounded-full',
          status === 'live' && 'bg-primary motion-safe:animate-pulse',
          status === 'connecting' && 'bg-muted-foreground/50',
          status === 'offline' && 'bg-destructive'
        )}
      />
      {status === 'live' ? 'En vivo' : status === 'connecting' ? 'Conectando…' : 'Sin conexión en vivo'}
    </span>
  )
}
