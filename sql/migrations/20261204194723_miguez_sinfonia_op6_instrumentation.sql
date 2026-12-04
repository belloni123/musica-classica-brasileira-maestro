-- Leopoldo Miguez, Sinfonia em Si♭ op. 6: instrumentação pela lista de partes da edição ABM
-- (André Schwarz), com mezzo-soprano solo, coro a 8 vozes, órgão e fanfarra; gravação enviada pelo Thiago.
create table if not exists catalog_private.backup_20261204_miguez_sinfonia as
select * from public.works where slug = 'sinfonia-em-si';
create table if not exists catalog_private.backup_20261204_miguez_sinfonia_instr as
select wi.* from public.work_instrumentation wi join public.works w on w.id = wi.work_id where w.slug = 'sinfonia-em-si';

update public.works
set instrumentation_text = E'mezzo-soprano solo\ncoro SSAATTBB\n3[1.2.picc] 2 2 2 — 4 2 3[1.2.tbn-bx] 1 — timp+2 — hp — org — cordas\nperc: bombo, prato\nfanfarra: 2 clarins em Fá, 2 clarins em Mi♭',
    has_choir = true, has_soloist = true, soloist_type = 'vocal', opus = 'Op. 6',
    performance_notes = 'Edição: André Schwarz (Edições ABM). Coro a 8 vozes (sopranos, contraltos, tenores e baixos divididos em 1 e 2). Fanfarra com 2 clarins em Fá e 2 clarins em Mi♭. Violinos I e violoncelos divididos no II movimento.',
    instrumentation_review = null
where slug = 'sinfonia-em-si';

update public.work_instrumentation wi set minimum_quantity = 2, maximum_quantity = 2
from public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'sinfonia-em-si' and i.name = 'Percussão';

insert into public.work_recordings (work_id, url, sort_order)
select id, 'https://www.youtube.com/watch?v=oH_gmj4zJh0', 1 from public.works w
where slug = 'sinfonia-em-si' and not exists (select 1 from public.work_recordings r where r.work_id = w.id and r.url like '%oH_gmj4zJh0%');
