-- Números da página inicial, calculados a cada visita:
-- obras publicadas, compositores com pelo menos uma obra publicada
-- e gravações dessas obras (com ou sem link).
create or replace function public.catalog_counts()
returns table (works integer, composers integer, recordings integer)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::integer from public.works where publication_status = 'published'),
    (select count(distinct composer_id)::integer from public.works where publication_status = 'published'),
    (select count(*)::integer from public.work_recordings r
       join public.works w on w.id = r.work_id where w.publication_status = 'published')
$$;

revoke all on function public.catalog_counts() from public;
grant execute on function public.catalog_counts() to anon, authenticated;
