-- Glauco Velásquez, Suíte nº 1: página do material no Projeto Sinos e gravação (Thiago, 04/12/2026).
create table if not exists catalog_private.backup_20261204_velasquez_suite as
select * from public.works where slug = 'suite-no-1';

update public.works
set main_source = 'https://artedetodagente.com.br/sn-repertorio-sinos/suite-no-1/',
    performance_notes = coalesce(performance_notes, 'Versão de Luciano Gallet: adaptação para orquestra de cordas do original para quarteto.')
where slug = 'suite-no-1';

insert into public.work_recordings (work_id, url, description, sort_order)
select id, 'https://www.youtube.com/watch?v=n4ZrjmP1JFY&t=564', 'Concertos Sinos 4/2021, Cordas da OSUFRJ, regência: Thiago Santos', 1 from public.works w
where slug = 'suite-no-1' and not exists (select 1 from public.work_recordings r where r.work_id = w.id and r.url like '%n4ZrjmP1JFY%');
