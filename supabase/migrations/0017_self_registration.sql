-- Autorregistro de clientes/instructores con activación manual del admin.
-- Toda cuenta nueva (vía signUp público) entra como role='client', status='pendiente';
-- el admin decide después si activa y/o promueve el rol (changeUserRole ya hace eso).

alter table public.profiles
  add column status text not null default 'pendiente'
    check (status in ('pendiente', 'activo', 'suspendido'));

-- Las cuentas que ya existían fueron dadas de alta por un admin: quedan activas de inmediato.
update public.profiles set status = 'activo';

-- Crea la fila de profiles automáticamente para CUALQUIER alta en auth.users (autorregistro
-- público o `service.auth.admin.createUser` del admin). SECURITY DEFINER: corre con los
-- privilegios del dueño de la función, no con los del usuario recién creado, así que no hace
-- falta (ni se debe dar) un INSERT policy para "authenticated" en profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, status, full_name, phone)
  values (
    new.id,
    'client',
    'pendiente',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
