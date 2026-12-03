-- Los paquetes comparten nombre (Básico / Plata / VIP) pero precio, descripción e "incluye"
-- cambian por categoría (ver lib/mock-data.ts). El esquema original no tenía cómo distinguir
-- "Plata de XV años" de "Plata de bodas", así que se agrega la categoría y los campos que el
-- sitio público necesita para pintar las tarjetas de paquete.

alter table public.packages
  add column category text check (category in ('xv_anos', 'bodas', 'graduaciones')),
  add column description text,
  add column price_note text,                       -- ej. 'por grupo' en graduaciones
  add column highlighted boolean not null default false,
  add column sort_order int not null default 0;

create index packages_category_idx on public.packages (category, sort_order);
