-- Leopoldo Miguez, Prometeu op. 21: instrumentação pela lista de partes da edição Musica Brasilis
-- (editoração Thiago Rocha, Centro Cultural São Paulo). Uma única parte de percussão (bombo e pratos).
-- Gravação trocada pela enviada pelo Thiago.
create table if not exists catalog_private.backup_20261204_miguez_prometeu as
select * from public.works where slug = 'prometeu';
create table if not exists catalog_private.backup_20261204_miguez_prometeu_instr as
select wi.* from public.work_instrumentation wi join public.works w on w.id = wi.work_id where w.slug = 'prometeu';
create table if not exists catalog_private.backup_20261204_miguez_prometeu_rec as
select r.* from public.work_recordings r join public.works w on w.id = r.work_id where w.slug = 'prometeu';

update public.works
set instrumentation_text = E'3[1.2.picc] 2 2 2 — 4 4[1.2.cnt.cnt] 3[1.2.tbn-bx] 1 — timp+1 — cordas\nperc: bombo, prato',
    opus = 'Op. 21',
    performance_notes = 'Terceiro poema sinfônico. Edição Musica Brasilis (editoração Thiago Rocha) a partir do material do Centro Cultural São Paulo. Trompetes em Mi e cornetas em Lá. Uma só parte de percussão, para bombo e pratos.',
    instrumentation_review = null
where slug = 'prometeu';

update public.work_instrumentation wi set minimum_quantity = 3, maximum_quantity = 3
from public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'prometeu' and i.name = 'Trombone';
update public.work_instrumentation wi set minimum_quantity = 1, maximum_quantity = 1
from public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'prometeu' and i.name = 'Percussão';
delete from public.work_instrumentation wi using public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'prometeu' and i.name = 'Harpa';

update public.work_recordings r set url = 'https://www.youtube.com/watch?v=bmGHQ95rkx8', updated_at = now()
from public.works w where w.id = r.work_id and w.slug = 'prometeu' and r.url like '%krwAlL4BCRY%';
