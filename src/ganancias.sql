-- Ejecutar una vez en SQL Editor. No cambia las políticas RLS existentes.
begin;
alter table public.appointments
  add column if not exists profit numeric(12,2) not null default 0 check (profit >= 0),
  add column if not exists paid boolean not null default false,
  add column if not exists paid_at timestamptz;

-- La fecha de cobro se fija en el servidor y no cambia al editar otros datos.
create or replace function public.gam_set_paid_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not new.paid then
    new.paid_at := null;
  elsif tg_op = 'INSERT' then
    new.paid_at := now();
  elsif not old.paid or old.paid_at is null then
    new.paid_at := now();
  else
    new.paid_at := old.paid_at;
  end if;
  return new;
end;
$$;
drop trigger if exists gam_appointment_paid_at on public.appointments;
create trigger gam_appointment_paid_at before insert or update on public.appointments
for each row execute function public.gam_set_paid_at();

-- Agregados del lado del servidor: respeta RLS y evita el límite de filas de la API.
create or replace function public.gam_profit_summary(p_month date) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select date_trunc('month', p_month::timestamp)::date as m,
           date_trunc('year', p_month::timestamp)::date as y
  ), jobs as (
    select a.*, (a.paid_at at time zone 'America/Argentina/Buenos_Aires')::date as payment_day
    from public.appointments a where a.owner_id = (select auth.uid())
  )
  select jsonb_build_object(
    'month_paid', coalesce(sum(profit) filter (where paid and payment_day >= m and payment_day < m + interval '1 month'), 0),
    'year_paid', coalesce(sum(profit) filter (where paid and payment_day >= y and payment_day < y + interval '1 year'), 0),
    'pending_all', coalesce(sum(profit) filter (where not paid), 0),
    'pending_month', coalesce(sum(profit) filter (where not paid and day >= m and day < m + interval '1 month'), 0),
    'completed_month', count(*) filter (where completed and day >= m and day < m + interval '1 month'),
    'open_month', count(*) filter (where not completed and day >= m and day < m + interval '1 month')
  ) from jobs cross join bounds;
$$;
revoke all on function public.gam_profit_summary(date) from public, anon;
grant execute on function public.gam_profit_summary(date) to authenticated;
commit;
