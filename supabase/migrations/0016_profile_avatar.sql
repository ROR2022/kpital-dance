-- Foto de perfil: cada usuario puede subir/quitar su propio avatar (vía Cloudinary) desde /perfil.
alter table public.profiles add column avatar_url text;

grant update (avatar_url) on public.profiles to authenticated;
