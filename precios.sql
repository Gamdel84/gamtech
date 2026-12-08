-- Reemplazar el UID de ejemplo por el de Authentication > Users antes de ejecutar.
-- Ejecutar todo junto. No modifica reviews ni appointments.
begin;
do $$ begin
  if not exists (select 1 from auth.users where id = 'aed06420-8c2d-40a0-a13f-48b672396beb'::uuid) then
    raise exception 'Reemplazá todas las apariciones del UID de ejemplo por tu User UID real';
  end if;
end $$;
create table if not exists public.tasks (
  id text primary key default gen_random_uuid()::text,
  name text not null check (length(btrim(name)) between 1 and 150),
  category text not null check (length(btrim(category)) between 1 and 80),
  description text not null default '' check (length(description) <= 500),
  price numeric(12,2) not null check (price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
revoke all on public.tasks from anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
drop policy if exists gam_tasks_admin on public.tasks;
create policy gam_tasks_admin on public.tasks for all to authenticated
using (auth.uid() = 'aed06420-8c2d-40a0-a13f-48b672396beb'::uuid)
with check (auth.uid() = 'aed06420-8c2d-40a0-a13f-48b672396beb'::uuid);
create or replace function public.gam_task_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end;
$$;
drop trigger if exists gam_task_updated_at on public.tasks;
create trigger gam_task_updated_at before update on public.tasks
for each row execute function public.gam_task_updated_at();
-- Una sola transacción: si un precio cambió desde la vista previa, no se actualiza ninguno.
create or replace function public.gam_update_task_prices(changes jsonb) returns integer
language plpgsql security invoker set search_path = '' as $$
declare item jsonb; affected integer; total integer := 0;
begin
  if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) = 0 then
    raise exception 'No hay cambios válidos';
  end if;
  for item in select value from jsonb_array_elements(changes) order by value->>'id' loop
    update public.tasks set price = (item->>'price')::numeric
    where id = item->>'id' and updated_at = (item->>'updated_at')::timestamptz and active and price > 0;
    get diagnostics affected = row_count;
    if affected <> 1 then raise exception 'El catálogo cambió o no tenés permisos. Actualizá la lista.'; end if;
    total := total + affected;
  end loop;
  return total;
end;
$$;
revoke all on function public.gam_update_task_prices(jsonb) from public, anon;
grant execute on function public.gam_update_task_prices(jsonb) to authenticated;
-- Catálogo inicial: 24 tareas de predefinedTasks.js de la versión recibida.
insert into public.tasks (id,name,category,price) values
  ('diagnostico', 'Diagnóstico técnico', 'Climatización', 50000),
  ('reparacion-fugas', 'Reparación de fugas', 'Climatización', 78000),
  ('presurizacion', 'Presurización', 'Climatización', 20000),
  ('hidrolavado', 'Hidrolavado', 'Climatización', 120000),
  ('limpieza-evaporadora', 'Limpieza de evaporadora', 'Climatización', 65000),
  ('limpieza-condensadora', 'Limpieza de condensadora', 'Climatización', 55000),
  ('desobstruccion-desague', 'Desobstrucción de desagüe', 'Climatización', 18000),
  ('vacio', 'Vacío', 'Climatización', 50000),
  ('r22', 'Recarga R22', 'Climatización', 75000),
  ('r410a', 'Recarga R410A', 'Climatización', 75000),
  ('r32', 'Recarga R32', 'Climatización', 75000),
  ('recuperacion-refrigerante', 'Recuperación de refrigerante', 'Climatización', 0),
  ('robinetes', 'Cambio de robinetes', 'Climatización', 350000),
  ('soldadura', 'Soldadura', 'Climatización', 15000),
  ('aislacion', 'Aislación', 'Climatización', 15000),
  ('desague', 'Desagüe', 'Climatización', 20000),
  ('cambio-capacitor', 'Cambio de capacitor', 'Climatización', 20000),
  ('cambio-valvula-inversora', 'Cambio de válvula inversora', 'Climatización', 450000),
  ('cambio-motor-evaporadora', 'Cambio de motor de evaporadora', 'Climatización', 105000),
  ('cambio-motor-condensadora', 'Cambio de motor de condensadora', 'Climatización', 130000),
  ('cambio-tarjeta', 'Cambio de tarjeta', 'Climatización', 160000),
  ('cambio-compresor', 'Cambio de compresor', 'Climatización', 155000),
  ('instalacion', 'Instalación de equipo', 'Climatización', 250000),
  ('desinstalacion', 'Desinstalación de equipo', 'Climatización', 120000)
on conflict (id) do nothing;
commit;
