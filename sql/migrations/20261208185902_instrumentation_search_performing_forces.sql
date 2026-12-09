-- A busca avançada pede performing_forces (meio de execução completo) em todos
-- os resultados; a visão usada pela busca por instrumentação não tinha essa
-- coluna, e toda pesquisa com instrumentação falhava.
create or replace view public.catalog_instrumentation_search_works
with (security_invoker = true) as
select id, composer_id, display_title, slug, composition_year_start, composition_year_end,
  duration_minutes, formation_type, public_summary, publication_status, search_document,
  has_choir, has_soloist, educational_work, youth_work, performing_forces
from public.works
where publication_status = 'published'::public.publication_status;
