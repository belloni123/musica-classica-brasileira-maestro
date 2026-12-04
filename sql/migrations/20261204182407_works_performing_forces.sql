-- Meio de execução completo, para os resultados e a página da obra:
-- "Piano e orquestra sinfônica", "Coro e orquestra sinfônica", "Voz solista, coro e orquestra de câmara".
-- Calculado a partir do tipo de orquestra, coro, solista e das linhas acima da fórmula ("piano solo", "coro SATB").
-- (A função foi refinada em 20261204182628_performing_forces_keep_choir_case.)
alter table public.works add column if not exists performing_forces text;

create or replace function catalog_private.set_performing_forces() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.performing_forces := catalog_private.performing_forces(new.formation_type, new.has_choir, new.has_soloist, new.soloist_type, new.instrumentation_text);
  return new;
end $$;

drop trigger if exists works_performing_forces on public.works;
create trigger works_performing_forces before insert or update of formation_type, has_choir, has_soloist, soloist_type, instrumentation_text
on public.works for each row execute function catalog_private.set_performing_forces();

grant select (performing_forces) on public.works to anon, authenticated;
