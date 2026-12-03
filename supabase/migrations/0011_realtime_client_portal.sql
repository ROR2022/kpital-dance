-- Fase 5: el portal del cliente se actualiza en vivo cuando el admin registra ensayos, pagos,
-- videos, música o contratos. Realtime respeta RLS: cada cliente solo recibe los cambios de
-- filas que puede leer (las de sus propios client_events).
-- Nota: Realtime no aplica filtros ni RLS a los DELETE; el portal no depende de ellos (se
-- refresca también al volver a la pestaña).
alter publication supabase_realtime add table
  public.client_events,
  public.rehearsals,
  public.payments,
  public.contracts,
  public.music_selections,
  public.rehearsal_videos;
