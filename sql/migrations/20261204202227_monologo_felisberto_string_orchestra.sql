-- Monólogo de Felisberto (F. Braga): para orquestra de cordas (Thiago, 04/12/2026), com gravação regida por ele.
create table if not exists catalog_private.backup_20261204_monologo_cordas as
select * from public.works where slug = 'monologo-de-felisberto';
create table if not exists catalog_private.backup_20261204_monologo_cordas_instr as
select wi.* from public.work_instrumentation wi join public.works w on w.id = wi.work_id where w.slug = 'monologo-de-felisberto';

update public.works
set instrumentation_text = 'cordas', formation_type = 'Orquestra de cordas',
    has_choir = false, has_soloist = false, soloist_type = null, instrumentation_review = null
where slug = 'monologo-de-felisberto';

delete from public.work_instrumentation wi using public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'monologo-de-felisberto'
  and i.name not in ('Violino', 'Viola', 'Violoncelo', 'Contrabaixo');

insert into public.work_recordings (work_id, url, description, sort_order)
select id, 'https://www.youtube.com/watch?v=bYOhlX9j7yk&t=1619', 'Regência: Thiago Santos', 1 from public.works w
where slug = 'monologo-de-felisberto' and not exists (select 1 from public.work_recordings r where r.work_id = w.id and r.url like '%bYOhlX9j7yk%');
