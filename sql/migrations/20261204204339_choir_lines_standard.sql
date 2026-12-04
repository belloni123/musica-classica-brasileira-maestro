-- Linha do coro no formato combinado: tipo de coro e, entre parênteses, a classificação das vozes.
create table if not exists catalog_private.backup_20261204_choir_lines as
select id, slug, instrumentation_text from public.works
where slug in ('o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros','sinfonia-em-si','coro-para-o-entremez');

update public.works set instrumentation_text = regexp_replace(instrumentation_text, '^coro SATB\n', E'coro misto (SATB)\n')
where slug = 'o-contratador-dos-diamantes-cantigas-e-dancas-dos-negros';

update public.works set instrumentation_text = replace(instrumentation_text, E'\ncoro SSAATTBB\n', E'\ncoro misto a 8 vozes (SSAATTBB)\n')
where slug = 'sinfonia-em-si';

update public.works set instrumentation_text = E'coro (SAT)\n' || instrumentation_text
where slug = 'coro-para-o-entremez' and instrumentation_text !~ '^coro';
