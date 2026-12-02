create view public.client_event_summary as
select
  ce.id as client_event_id,
  ce.client_id,
  ce.title,
  ce.event_date,
  p.name as package_name,
  p.price as package_price,
  coalesce(sum(pay.amount), 0) as paid_amount,
  p.price - coalesce(sum(pay.amount), 0) as balance_due,
  count(r.id) filter (where r.status = 'completado') as rehearsals_done,
  ce.total_rehearsals_planned,
  (select scheduled_at from public.rehearsals
     where client_event_id = ce.id and status = 'programado'
     order by scheduled_at asc limit 1) as next_rehearsal_at
from public.client_events ce
left join public.packages p on p.id = ce.package_id
left join public.payments pay on pay.client_event_id = ce.id
left join public.rehearsals r on r.client_event_id = ce.id
group by ce.id, p.name, p.price;

alter view public.client_event_summary set (security_invoker = true);
