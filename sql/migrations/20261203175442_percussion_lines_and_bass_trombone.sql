-- Linha "perc:" nas obras com percussão conhecida pelas fontes da planilha
-- e trombone-baixo da Hosanna no naipe dos trombones (antes da tuba).
create table if not exists catalog_private.backup_20261203_percussion as
select id, slug, instrumentation_text, instrumentation_review from public.works
where slug in ('cauchemar','maraba','paysage','scherzo-fur-grosses-orchester','le-miracle-de-la-semence',
  'o-garatuja','serie-brasileira','hosanna-tragipoeme','comala');

update public.works w set instrumentation_text = n.formula,
  instrumentation_review = n.review
from (values
  ('cauchemar', E'2 2 2 2 — 4 2 3 1 — timp+1 — hp — cordas\nperc: prato', null),
  ('maraba', E'2 3[1.2.ci] 2 2 — 4 2 3 1 — timp+1 — hp — cordas\nperc: prato', null),
  ('paysage', E'2 2 2 2 — 4 2 2 1 — timp+2 — hp — cordas\nperc: bombo, prato', null),
  ('scherzo-fur-grosses-orchester', E'3 2 2 2 — 4 3 3 1 — timp+1 — cordas\nperc: triângulo',
    'Percussão conferida (edição Musica Brasilis e Editora da Osesp: só triângulo). Mas a edição traz 2+picc 2 2 2 — 4 2 3 0 (2 trompetes, sem tuba), diferente de Ripper. Conferir a fórmula inteira.'),
  ('le-miracle-de-la-semence', E'2 2 2 2 — 4 3 3 1 — timp+1 — hp — cel — cordas\nperc: prato',
    'Percussão e celesta lidas da edição Musica Brasilis (tmp, pratos — cel, hp). A edição indica barítono solo, não coro: conferir a linha de voz.'),
  ('o-garatuja', E'3 2 2 2 — 4 3 3 1 — timp+perc — cordas\nperc: tambor, bombo, triângulo, prato',
    'Percussão: instrumentos lidos da edição Musica Brasilis (tamb, bumbo, trg, pratos); falta o número de percussionistas (timp+N). A edição também traz harpa e 2 flautas (Ripper: 3).'),
  ('serie-brasileira', E'3 2 2 2 — 4 3 3 1 — timp+perc — hp — cordas\nperc: prato, bombo, reco-reco, triângulo',
    'Percussão: instrumentos das Edições ABM (pto, bbo, reco-reco, trg); falta o número de percussionistas (timp+N).'),
  ('hosanna-tragipoeme', E'2 2 3[1.2.cl-bx] 3[1.2.cfg] — 4 3 4[1.2.3.tbn-bx] 1 — timp — hp — cordas',
    'Fórmula lida de Ripper: canto, 2 fl, 2 ob, 2 cl, cl-bx, 2 fg, cfg, 4 tpa, 3 tpt, 3 tbn, tbn-bx, tuba, tímp., cordas. Falta a linha da voz solista; conferir na partitura (Musica Brasilis) se cl-bx e cfg são músicos próprios.'),
  ('comala', E'3(pic) 2 2(ci) 2 — 4 2 3 1* — timp — 2hp — Cordas\nperc: prato, bombo',
    '"3(pic)": dobra ou músico próprio?; "2(ci)": dobra ou músico próprio?; linha "perc" sem o número de partes.')
) as n(slug, formula, review)
where w.slug = n.slug;
