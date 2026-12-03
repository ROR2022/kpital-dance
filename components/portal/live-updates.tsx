'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

// Tablas cuyo cambio debe reflejarse en el portal (ver migración 0011_realtime_client_portal).
const TABLES = ['rehearsals', 'payments', 'rehearsal_videos', 'music_selections', 'contracts'] as const

type Status = 'connecting' | 'live' | 'offline'

/**
 * Mantiene el dashboard al día sin recargar: escucha los cambios de Supabase Realtime del evento
 * y pide a Next que vuelva a renderizar la página (router.refresh), así todos los datos —barra de
 * progreso, saldo, listas— salen de la misma consulta del servidor. También se refresca al volver
 * a la pestaña, que cubre lo que Realtime no emite filtrado (los DELETE).
 */
export function LiveUpdates({ clientEventId }: { clientEventId: string }) {
  const router = useRouter()
  const [status, setStatus] = useState<Status>('connecting')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

      channel = supabase.channel(`client-event-${clientEventId}`)
      for (const table of TABLES) {
        channel.on(
          'postgres_changes',
          { event: '*', schema: 'public', table, filter: `client_event_id=eq.${clientEventId}` },
          refresh
        )
      }
      channel.on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'client_events', filter: `id=eq.${clientEventId}` },
        refresh
      )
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
  }, [clientEventId, router])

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
