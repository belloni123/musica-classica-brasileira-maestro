begin;

-- Plano Daniels (docs/abreviaturas-abm.md): fórmulas aprovadas pelo Thiago na aba
-- "Prévia Daniels (site)" em 03/12. As obras ainda em dúvida mantêm a fórmula antiga
-- e recebem a nota "a revisar", que some quando a obra é salva no painel.

create table catalog_private.backup_20261203_daniels as
select id, slug, display_title, instrumentation_text, instrumentation_review, has_soloist, soloist_type,
  has_choir, performance_notes, now() as saved_at
from public.works
where slug in ('aubade', 'cauchemar', 'chant-d-automne', 'fuga', 'gavota-e-minueto', 'impressoes-da-roca', 'jupyra', 'madrigal-pavana', 'maraba', 'monologo-de-felisberto', 'paysage', 'preludio', 'serenata', 'tango-caprichoso', 'visoes', 'abertura-em-re', 'fuga-jadassohn', 'legenda', 'les-poilus-de-la-republique', 'momento-musical', 'preludio-e-fuga-em-re-menor', 'preludio-e-fuga-em-do-menor', 'serenata-chaves', 'valsa-pavloviana', 'suite-em-si-bemol', 'gavota', 'intermedio-symphonico', 'peca-symphonica', 'poloneza', 'suite-legere', 'coro-para-o-entremez', 'sinfonia-funebre', 'ulissea', 'condor-ato-iii-noturno', 'joana-de-flandres', 'lalalayu', 'chanson-d-une-jeune-fille', 'madrigal', 'madrigal-para-violino', 'scenas-pitorescas-1o-vol', 'scenas-pitorescas-2o-vol', 'reverie-em-sol', 'werther', 'a-despedida', 'andante-expressivo', 'cancao', 'coracao-indeciso', 'dolor-supremus', 'epithalamio', 'nossa-velhice', 'pecas-infantis', 'sempre', 'souvenir', 'suite-antiga-suite-antique', 'turquesa', 'valsas-humoristicas', 'dois-minuetos-em-re', 'en-reve', 'invocacao-a-arte', 'album-op-32', 'abertura-a-estrela-do-brasil', 'berceuse-e-interludio', 'jaty', 'valse-scherzo', 'a-casa-do-coracao', 'alma-minha-gentil', 'suite-no-1', 'insomnia', 'o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros', 'da-lontan', 'sinfonia-em-mi-menor', 'a-descoberta-do-brasil', 'ao-apelo-da-patria', 'ouverture-em-do-menor', 'ouverture-em-re-menor', 'ronde-des-lutins', 'a-noite-do-castelo', 'condor-ato-i-preludio', 'fosca', 'il-guarany', 'maria-tudor', 'salvator-rosa', 'hosanna-tragipoeme', 'ave-libertas', 'parisina', 'prometeu', 'sinfonia-em-si', 'abul', 'le-miracle-de-la-semence', 'o-garatuja', 'scherzo-fur-grosses-orchester', 'serie-brasileira', 'bailado-na-roca', 'comala', 'suite-bresilienne', 'symphonie-em-mi-menor', 'variations-sur-un-theme-populaire-bresilien', 'anoitece', 'ao-amanhecer', 'concerto-para-violino-e-orquestra', 'elegia', 'sinfonia', 'elegia-no-3', 'elegia-no-4');

revoke all on catalog_private.backup_20261203_daniels from public, anon, authenticated;

update public.works w set instrumentation_text = n.formula, instrumentation_review = null
from (values
  ('aubade', 'cordas'),
  ('cauchemar', '2 2 2 2 — 4 2 3 1 — timp+1 — hp — cordas'),
  ('chant-d-automne', '1 1 2 2 — 2 0 0 0 — cordas'),
  ('fuga', 'cordas'),
  ('gavota-e-minueto', 'cordas'),
  ('impressoes-da-roca', '1 2 2 0 — 0 0 0 0 — cordas'),
  ('jupyra', '2 2 2 1 — 4 2 0 0 — hp — cordas'),
  ('madrigal-pavana', 'cordas'),
  ('maraba', '2 3[1.2.ci] 2 2 — 4 2 3 1 — timp+1 — hp — cordas'),
  ('monologo-de-felisberto', '2 2 1 2 — 4 0 0 0 — hp — cordas'),
  ('paysage', '2 2 2 2 — 4 2 2 1 — timp+2 — hp — cordas'),
  ('preludio', '1 1 2 1 — 2 0 0 0 — cordas'),
  ('serenata', '1 0 0 0 — 0 0 0 0 — cordas'),
  ('tango-caprichoso', '1 1 1 1 — 1 0 0 0 — hp — cordas'),
  ('visoes', 'cordas'),
  ('abertura-em-re', '2 2 0 0 — 2 2 0 0 — timp — cordas'),
  ('fuga-jadassohn', '2 0 2 2 — 0 2 0 0 — cordas'),
  ('legenda', '2 2 2 2 — 2 2 0 0 — timp — hp — cordas'),
  ('les-poilus-de-la-republique', '2 2 2 2 — 0 2 3 0 — timp — cordas'),
  ('momento-musical', '2 0 2 0 — 2 0 0 0 — timp — cordas'),
  ('preludio-e-fuga-em-re-menor', '2 3[1.2.ci] 2 2 — 2 2 3 1 — timp+1 — 2hp — cordas
perc: prato'),
  ('preludio-e-fuga-em-do-menor', '2 2 2 2 — 2 2 3 1 — timp+1 — cordas
perc: prato'),
  ('serenata-chaves', '2 2 2 2 — 2 1 0 0 — timp — cordas'),
  ('valsa-pavloviana', '2 2 2 2 — 2 1 0 0 — timp+1 — cordas
perc: triângulo'),
  ('suite-em-si-bemol', 'cordas'),
  ('gavota', '1 0 1 0 — 0 0 0 0 — cordas'),
  ('intermedio-symphonico', '2 2 2 2 — 2 2 2 0 — timp — cordas'),
  ('peca-symphonica', '2 2 2 2 — 2 2 2 0 — timp — cordas'),
  ('poloneza', '2 2 2 2 — 2 2 2 0 — timp — cordas'),
  ('suite-legere', '1 1 2 1 — 1 2 1 0 — timp+2 — cordas
perc: bombo, prato'),
  ('coro-para-o-entremez', '2 0 0 0 — 2 0 0 0 — cordas'),
  ('sinfonia-funebre', '2 2 0 2 — 2 2 0 0 — cordas'),
  ('ulissea', '2 0 2 0 — 2 2 0 0 — cordas'),
  ('condor-ato-iii-noturno', '0 2 2 2 — 4 0 0 0 — hp — cordas'),
  ('joana-de-flandres', '2 2 2 2 — 4 2 4[1.2.3.tbn-bx] 1 — timp — cordas'),
  ('lalalayu', '1 0 2 0 — 2 1 3 1 — timp+2 — cordas
perc: bombo, prato'),
  ('chanson-d-une-jeune-fille', '1 3[1.2.ci] 2 2 — 2 0 0 0 — cordas'),
  ('madrigal', '2 1 2 2 — 2 0 0 0 — cordas'),
  ('madrigal-para-violino', 'violino solo
2 2 2 2 — 2 0 0 0 — cordas'),
  ('scenas-pitorescas-1o-vol', 'cordas'),
  ('scenas-pitorescas-2o-vol', 'cordas'),
  ('reverie-em-sol', 'cordas'),
  ('werther', '2 2 2 2 — 3 2 3 0 — timp — hp — cordas'),
  ('a-despedida', 'cordas'),
  ('andante-expressivo', 'cordas'),
  ('cancao', '2 2 2 2 — 2 0 0 0 — timp — hp — cordas'),
  ('coracao-indeciso', '1 1 1 1 — 2 0 0 0 — cordas'),
  ('dolor-supremus', '1 1 2 2 — 2 0 0 0 — cordas'),
  ('epithalamio', '2 2 2 2 — 2 0 0 0 — timp — cordas'),
  ('nossa-velhice', '2 2 2 2 — 2 0 0 0 — timp — cordas'),
  ('pecas-infantis', 'cordas'),
  ('sempre', '2 2 2 2 — 2 0 0 0 — timp — cordas'),
  ('souvenir', 'cordas'),
  ('suite-antiga-suite-antique', 'cordas'),
  ('turquesa', '2 2 2 2 — 2 0 0 0 — timp — cordas'),
  ('valsas-humoristicas', '2 2 2 2 — 4 2 0 0 — timp — cordas'),
  ('dois-minuetos-em-re', 'cordas'),
  ('en-reve', '2 1 1 1 — 2 1 0 0 — timp — hp — cordas'),
  ('invocacao-a-arte', '2 2 2 2 — 4 2 3 1 — timp — cordas'),
  ('album-op-32', 'cordas'),
  ('abertura-a-estrela-do-brasil', '2 0 1 1 — 2 2 0 0 — timp — cordas'),
  ('berceuse-e-interludio', '2 1 2 1 — 2 2 1 0 — timp+3 — hp — cordas
perc: prato, triângulo, bombo'),
  ('jaty', '2 2 2 2 — 2 2 2 1 — timp+2 — cordas
perc: prato, bombo'),
  ('valse-scherzo', '2 2 2 2 — 4 2 3 0 — timp — cordas'),
  ('a-casa-do-coracao', 'cordas'),
  ('alma-minha-gentil', '1 1 0 0 — 0 0 0 0 — cordas'),
  ('suite-no-1', 'cordas'),
  ('insomnia', '3[1.2.3/picc] 3[1.2.ci] 3[1.2.cl-bx] 3[1.2.cfg] — 4 3 3 1 — timp+2 — hp — cordas
perc: prato, tam-tam/bombo'),
  ('o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros', 'coro SATB
2[1.picc] 1 2 1 — 2 2 3 0 — timp — cordas'),
  ('da-lontan', '3[1.2.picc] 2 2 2 — 2 2 3 0 — timp+1 — cordas
perc: triângulo'),
  ('sinfonia-em-mi-menor', '2[1.picc] 2 2 2 — 4 2 3 1 — timp+2 — cordas
perc: prato, triângulo'),
  ('a-descoberta-do-brasil', '2[1.picc] 2 2 2 — 2 2 2 0 — timp — cordas'),
  ('ao-apelo-da-patria', '2[1.picc] 2 2 2 — 2 2 2 0 — timp+2 — cordas
perc: caixa clara, prato/bombo'),
  ('ouverture-em-do-menor', '2[1.picc] 2 2 2 — 2 2 3 0 — timp+2 — cordas
perc: prato, bombo'),
  ('ouverture-em-re-menor', '3[1.2.picc] 2 2 2 — 2 2 3 0 — timp+2 — cordas
perc: prato, bombo'),
  ('ronde-des-lutins', 'piano solo
2[1.picc] 2 2 2 — 2 2 0 0 — timp — cordas'),
  ('a-noite-do-castelo', '2[1.picc] 2 2 2 — 2 2 4[1.2.3.tbn-bx] 0 — timp+1 — cordas
perc: bombo'),
  ('condor-ato-i-preludio', '2[1.picc] 3[1.2.ci] 4[1.2.cl-bx.cl-bx] 2 — 4 4[1.2.cnt.cnt] 4[1.2.3.tbn-bx] 0 — timp+2 — 2hp — cordas
perc: bombo, prato'),
  ('fosca', '2[1.2/picc] 2 2 2 — 4 4[1.2.cnt.cnt] 3 1 — timp+2 — cordas
perc: bombo/prato, caixa clara/tambor'),
  ('il-guarany', '3[1.picc.picc] 2 2 2 — 4 4[1.2.cnt.cnt] 3 1 — timp+3 — hp — cordas
perc: caixa clara, prato, bombo'),
  ('maria-tudor', '2[1.picc] 2 3[1.2.cl-bx] 2 — 4 4[1.2.cnt.cnt] 3 1 — timp+2 — hp — cordas
perc: prato/bombo, triângulo/tamburo'),
  ('salvator-rosa', '3[1.2.picc] 2 2 2 — 4 3 3 1 — timp+2 — cordas
perc: tambor, bombo/prato')
) as n(slug, formula)
where w.slug = n.slug;

update public.works w set instrumentation_review = n.note
from (values
  ('hosanna-tragipoeme', 'Confirmar: "2[1.2.cfg]" lista três músicos para 2 fagotes. É 3[1.2.cfg] (3 músicos) ou 2[1.2/cfg] (o 2º dobra)? Prévia: 2 2 3[1.2.cl-bx] 2[1.2.cfg] — 4 3 3 1 — timp — hp — cordas'),
  ('ave-libertas', 'Percussão sem o número de partes (timp+perc).'),
  ('parisina', 'Percussão sem o número de partes (timp+perc).'),
  ('prometeu', 'Percussão sem o número de partes (timp+perc).'),
  ('sinfonia-em-si', 'Percussão sem o número de partes (timp+perc).'),
  ('abul', 'Percussão sem o número de partes (timp+perc).'),
  ('le-miracle-de-la-semence', 'Percussão sem o número de partes (timp+perc).'),
  ('o-garatuja', 'Percussão sem o número de partes (timp+perc).'),
  ('scherzo-fur-grosses-orchester', 'Percussão sem o número de partes (timp+perc).'),
  ('serie-brasileira', 'Percussão sem o número de partes (timp+perc).'),
  ('bailado-na-roca', 'Percussão sem o número de partes (timp+perc).'),
  ('comala', '"3(pic)": dobra ou músico próprio?; "2(ci)": dobra ou músico próprio?; linha "perc" sem o número de partes.'),
  ('suite-bresilienne', '"1(pic)": dobra ou músico próprio?'),
  ('symphonie-em-mi-menor', '"1(pic)": dobra ou músico próprio?'),
  ('variations-sur-un-theme-populaire-bresilien', '"1(pic)": dobra ou músico próprio?; "2(ci)": dobra ou músico próprio?'),
  ('anoitece', '"2(ci)": dobra ou músico próprio?; "2(clb)": dobra ou músico próprio?; "2(cfg)": dobra ou músico próprio?'),
  ('ao-amanhecer', '"2(ci)": dobra ou músico próprio?; "2(clb)": dobra ou músico próprio?; "2(cfg)": dobra ou músico próprio?'),
  ('concerto-para-violino-e-orquestra', '"2(clb)": dobra ou músico próprio?'),
  ('elegia', '"2(clb)": dobra ou músico próprio?; "2(cfg)": dobra ou músico próprio?'),
  ('sinfonia', '"1(pic)": dobra ou músico próprio?; "2(clb)": dobra ou músico próprio?; "2(cfg)": dobra ou músico próprio?; percussão sem o número de partes.'),
  ('elegia-no-3', '"1(ci)": dobra ou músico próprio?'),
  ('elegia-no-4', '"1(cfg)": dobra ou músico próprio?')
) as n(slug, note)
where w.slug = n.slug;

update public.works set has_soloist = true, soloist_type = 'instrumental'
where slug in ('madrigal-para-violino', 'ronde-des-lutins');

update public.works set has_choir = true
where slug = 'o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros';

update public.works set performance_notes = concat_ws(E'\n', nullif(performance_notes, ''), 'cordas = vln 1.2.3, vla, vlc 1.2, cbx')
where slug = 'a-descoberta-do-brasil' and coalesce(performance_notes, '') not like '%vln 1.2.3%';

update public.works set display_title = 'Sinfonia (de *Fosca*)' where slug = 'fosca';
update public.works set display_title = 'Sinfonia (de *Il Guarany*)' where slug = 'il-guarany';
update public.works set display_title = 'Cantigas e danças dos negros (de *O Contratador dos Diamantes*)'
where slug = 'o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros';

-- Padrão "prato" (singular) também nas obras fora da prévia.
update public.works set instrumentation_text = regexp_replace(instrumentation_text, '\mpratos\M', 'prato', 'g')
where instrumentation_text ~ '\mpratos\M';

commit;
