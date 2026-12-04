-- Correções do Thiago na aba "Revisão" da planilha (04/12/2026): número de percussionistas
-- de Parisina, Abul, O Garatuja, Série Brasileira e Bailado na Roça; Parisina com piccolo e corne-inglês
-- como músicos próprios e uma harpa.
create table if not exists catalog_private.backup_20261204_percussion_counts as
select id, slug, instrumentation_text, instrumentation_review from public.works
where slug in ('parisina','abul','o-garatuja','serie-brasileira','bailado-na-roca');
create table if not exists catalog_private.backup_20261204_percussion_counts_instr as
select wi.* from public.work_instrumentation wi join public.works w on w.id = wi.work_id
where w.slug in ('parisina','abul','o-garatuja','serie-brasileira','bailado-na-roca');

update public.works w set instrumentation_text = n.formula, instrumentation_review = n.review
from (values
  ('parisina', E'4[1.2.3.picc] 3[1.2.ci] 2 2 — 4 2 4 1 — timp+2 — hp — cordas\nperc: bombo, prato', null),
  ('abul', '4 3 3 3 — 4 3 3 1 — timp+2 — hp — cordas', 'Faltam os instrumentos de percussão (linha "perc: …") dos 2 percussionistas.'),
  ('o-garatuja', E'3 2 2 2 — 4 3 3 1 — timp+3 — cordas\nperc: triângulo, prato, bombo', 'A edição Musica Brasilis também traz harpa e 2 flautas (Ripper: 3). Conferir.'),
  ('serie-brasileira', E'3 2 2 2 — 4 3 3 1 — timp+3 — hp — cordas\nperc: prato, bombo, reco-reco, triângulo', null),
  ('bailado-na-roca', '2 2 2 2 — 4 2 0 0 — timp+2 — cordas', 'Faltam os instrumentos de percussão (linha "perc: …") dos 2 percussionistas.')
) as n(slug, formula, review)
where w.slug = n.slug;

update public.work_instrumentation wi set minimum_quantity = n.q, maximum_quantity = n.q
from public.works w, public.instruments i,
  (values ('parisina', 2), ('abul', 2), ('o-garatuja', 3), ('serie-brasileira', 3), ('bailado-na-roca', 2)) as n(slug, q)
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = n.slug and i.name = 'Percussão';

update public.work_instrumentation wi set minimum_quantity = 1, maximum_quantity = 1
from public.works w, public.instruments i
where w.id = wi.work_id and i.id = wi.instrument_id and w.slug = 'parisina' and i.name = 'Harpa';
