-- Substitui 20261209133344: o campo calculado exigia acesso a todas as colunas de works.
-- A busca avançada pede a lista de obras publicadas com gravação e filtra por id.
-- Uma gravação sem link (ex.: CD da Naxos) também conta.
drop function if exists public.has_recording(public.works);
drop function if exists public.has_recording(public.catalog_instrumentation_search_works);

create or replace function public.works_with_recordings() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select distinct r.work_id from public.work_recordings r
  join public.works w on w.id = r.work_id
  where w.publication_status = 'published'
$$;

revoke all on function public.works_with_recordings() from public;
grant execute on function public.works_with_recordings() to anon, authenticated;
