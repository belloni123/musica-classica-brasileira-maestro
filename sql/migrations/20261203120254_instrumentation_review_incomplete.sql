-- Marca como "a revisar" cinco obras cuja fórmula parece incompleta
-- (vozes ou solista ausentes, segundo as notas da planilha).
-- Cópia de segurança dos valores anteriores em catalog_private.

create table if not exists catalog_private.backup_20261203_instrumentation_review as
select id, slug, instrumentation_review from public.works
where slug in ('monologo-de-felisberto','invocacao-a-arte','hosanna-tragipoeme','valsas-humoristicas','tango-caprichoso');

update public.works w set instrumentation_review = n.note
from (values
  ('monologo-de-felisberto', 'Fórmula talvez incompleta: segundo Ripper, há soprano e coro feminino. Conferir na partitura.'),
  ('invocacao-a-arte', 'Fórmula talvez incompleta: segundo Ripper, há coro SATB. Conferir na partitura.'),
  ('hosanna-tragipoeme', 'Fórmula talvez incompleta: a planilha diz "grande obra para canto e orquestra, 6 movimentos". Conferir a voz solista. Também: "2[1.2.cfg]" lista três músicos para 2 fagotes. É 3[1.2.cfg] (3 músicos) ou 2[1.2/cfg] (o 2º dobra)?'),
  ('valsas-humoristicas', 'Fórmula talvez incompleta: segundo Ripper, há piano solista. Conferir na partitura.'),
  ('tango-caprichoso', 'Fórmula talvez incompleta: segundo Ripper, a versão orquestral é para violino solo, harpa e cordas. Conferir na partitura.')
) as n(slug, note)
where w.slug = n.slug;
