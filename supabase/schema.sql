-- PochoNox · esquema Supabase con RLS estricto (usuarios registrados y anónimos)
create extension if not exists "pgcrypto";

create type media_type as enum ('movie', 'tv');

-- Perfiles (1:1 con auth.users, incluye anónimos)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  preferred_language text not null default 'es-MX'
    check (preferred_language in ('es-MX','es-ES','en-US')),
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);

-- Mi lista
create table public.my_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null check (tmdb_id > 0),
  media_type media_type not null,
  title text not null check (char_length(title) <= 300),
  poster_path text check (char_length(poster_path) <= 200),
  created_at timestamptz not null default now(),
  unique (user_id, tmdb_id, media_type)
);
create index my_list_user_idx on public.my_list (user_id, created_at desc);

-- Continuar viendo / historial (un registro por título y usuario)
create table public.watch_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null check (tmdb_id > 0),
  media_type media_type not null,
  title text not null check (char_length(title) <= 300),
  poster_path text check (char_length(poster_path) <= 200),
  last_season integer check (last_season >= 0),
  last_episode integer check (last_episode >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, tmdb_id, media_type)
);
create index watch_progress_user_idx on public.watch_progress (user_id, updated_at desc);

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger watch_progress_updated
before update on public.watch_progress
for each row execute function public.set_updated_at();

-- Crear perfil automáticamente al registrarse (incluye invitados)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, is_anonymous)
  values (new.id, coalesce(new.is_anonymous, false));
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Sincronizar is_anonymous al convertir invitado en cuenta real
-- (updateUser con email/password conserva el mismo user id → no se pierden datos)
create or replace function public.sync_profile_anonymous()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set is_anonymous = coalesce(new.is_anonymous, false)
  where id = new.id;
  return new;
end $$;

create trigger on_auth_user_updated
after update of is_anonymous on auth.users
for each row execute function public.sync_profile_anonymous();

-- Las funciones de trigger no deben ser invocables vía API
revoke execute on function public.handle_new_user()        from public, anon, authenticated;
revoke execute on function public.sync_profile_anonymous() from public, anon, authenticated;

-- RLS: todas las tablas, solo filas propias (auth.uid() sirve igual para anónimos)
alter table public.profiles       enable row level security;
alter table public.my_list        enable row level security;
alter table public.watch_progress enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "my_list_all_own" on public.my_list
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "watch_progress_all_own" on public.watch_progress
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Menor privilegio a nivel de GRANT (defensa en profundidad)
revoke all on public.profiles, public.my_list, public.watch_progress from anon;
revoke update on public.profiles from authenticated;
grant  update (display_name, preferred_language) on public.profiles to authenticated;
