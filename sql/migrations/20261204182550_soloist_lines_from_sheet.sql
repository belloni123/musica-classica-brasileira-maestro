-- Linhas de solista e coro acima da fórmula, a partir das colunas H (solista instrumental),
-- I (solista vocal) e J (coro) da planilha. Corrige três canções marcadas como solista instrumental.
create table if not exists catalog_private.backup_20261204_soloist_lines as
select id, slug, instrumentation_text, has_soloist, soloist_type, has_choir from public.works
where slug in ('monologo-de-felisberto','tango-caprichoso','legenda','poloneza','la-sirinetta','o-triunfo-da-america-cpm-228',
  'ulissea','madrigal','a-despedida','anoitece','ao-amanhecer','cancao','coracao-indeciso','dolor-supremus','epithalamio',
  'le-miracle-de-la-semence','nossa-velhice','sempre','turquesa','valsas-humoristicas','concerto-para-violino-e-orquestra');

update public.works w set instrumentation_text = n.lines || E'\n' || w.instrumentation_text,
  has_soloist = true, soloist_type = n.kind
from (values
  ('monologo-de-felisberto', E'soprano solo\ncoro feminino', 'vocal'),
  ('tango-caprichoso', 'violino solo', 'instrumental'),
  ('legenda', 'soprano solo', 'vocal'),
  ('poloneza', 'piano solo', 'instrumental'),
  ('ulissea', E'soprano solo\ncoro misto', 'vocal'),
  ('madrigal', 'violino solo', 'instrumental'),
  ('a-despedida', 'voz média solo', 'vocal'),
  ('anoitece', 'voz grave solo', 'vocal'),
  ('ao-amanhecer', 'voz grave solo', 'vocal'),
  ('cancao', 'voz média solo', 'vocal'),
  ('coracao-indeciso', 'voz média solo', 'vocal'),
  ('dolor-supremus', 'voz média solo', 'vocal'),
  ('epithalamio', 'voz grave solo', 'vocal'),
  ('le-miracle-de-la-semence', 'barítono solo', 'vocal'),
  ('nossa-velhice', 'voz média solo', 'vocal'),
  ('sempre', 'voz média solo', 'vocal'),
  ('turquesa', 'voz média solo', 'vocal'),
  ('valsas-humoristicas', 'piano solo', 'instrumental'),
  ('concerto-para-violino-e-orquestra', 'violino solo', 'instrumental')
) as n(slug, lines, kind)
where w.slug = n.slug and w.instrumentation_text is not null and w.instrumentation_text ~ '^[0-9c]' and w.instrumentation_text !~ '^coro';
-- O Triunfo da América e La sirinetta não têm fórmula: ficaram sem linha (o meio de execução usa "voz solista").
