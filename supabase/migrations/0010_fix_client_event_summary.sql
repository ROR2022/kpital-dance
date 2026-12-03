-- Corrige client_event_summary (0005): unía payments y rehearsals en el mismo nivel, así que
-- cada pago se repetía por cada ensayo (y viceversa). Con 3 ensayos, un pago de $10,000 sumaba
-- $30,000 y el saldo salía mal; los ensayos completados también se multiplicaban por el número
-- de pagos. Ahora cada agregado se calcula en su propia subconsulta.

create or replace view public.client_event_summary as
select
  ce.id as client_event_id,
  ce.client_id,
  ce.title,
  ce.event_date,
  p.name as package_name,
  p.price as package_price,
  coalesce(pay.paid_amount, 0) as paid_amount,
  p.price - coalesce(pay.paid_amount, 0) as balance_due,
  coalesce(reh.rehearsals_done, 0) as rehearsals_done,
  ce.total_rehearsals_planned,
  reh.next_rehearsal_at
from public.client_events ce
left join public.packages p on p.id = ce.package_id
left join lateral (
  select sum(amount) as paid_amount
  from public.payments
  where client_event_id = ce.id
) pay on true
left join lateral (
  select
    count(*) filter (where status = 'completado') as rehearsals_done,
    min(scheduled_at) filter (where status = 'programado' and scheduled_at >= now()) as next_rehearsal_at
  from public.rehearsals
  where client_event_id = ce.id
) reh on true;

alter view public.client_event_summary set (security_invoker = true);
