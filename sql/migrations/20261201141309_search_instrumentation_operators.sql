begin;

-- Advanced search, instrumentation path.
-- * Each instrument (8 winds + Tímpanos + Percussão) is filtered with
--   "menor" (<), "igual" (=) or "maior" (>) and an integer from 0 to 1000.
--   A work matches only when its registered quantity certainly satisfies the
--   condition: ranges must lie entirely inside it and an open quantity ("1+")
--   never satisfies "menor" or "igual". An instrument absent from a work that
--   has structured instrumentation counts as 0; unquantified rows never match.
-- * Composer filters run here, inside the function. PostgREST cannot filter an
--   embedded resource of an RPC result ("column pgrst_call.birth_state does not
--   exist"), which broke combined searches such as state + timpani.

create function catalog_private.search_catalog_works(
  instruments jsonb, solo_query text, voice_query text,
  composer_pattern text, nationality text, birth_states text[], region text, gender text,
  birth_from integer, birth_to integer, death_from integer, death_to integer
)
returns setof public.catalog_instrumentation_search_works
language plpgsql stable security definer set search_path = ''
as $$
#variable_conflict use_variable
declare
  text_matches uuid[];
  filters_composer boolean;
begin
  if auth.uid() is null or not public.has_catalog_access() then
    raise insufficient_privilege using message = 'Acesso ao catálogo necessário';
  end if;

  instruments := coalesce(instruments, '[]'::jsonb);
  if jsonb_typeof(instruments) is distinct from 'array' or jsonb_array_length(instruments) > 10 or exists (
    select 1 from jsonb_array_elements(instruments) e
    where jsonb_typeof(e) is distinct from 'object'
      or coalesce(catalog_private.instrument_name_key(e->>'instrument'), '') <> all (array[
        'flauta','oboe','clarinete','fagote','trompa','trompete','trombone','tuba','timpanos','percussao'])
      or coalesce(e->>'operator', '') <> all (array['menor','igual','maior'])
      or coalesce(e->>'quantity', '') !~ '^(1000|[0-9]{1,3})$'
  ) then
    raise invalid_parameter_value using message = 'Critérios de instrumentação inválidos';
  end if;
  if length(composer_pattern) > 210 or length(nationality) > 100 or length(region) > 100
    or length(gender) > 100 or cardinality(birth_states) > 4 then
    raise invalid_parameter_value using message = 'Filtros inválidos';
  end if;

  if coalesce(solo_query, '') <> '' or coalesce(voice_query, '') <> '' then
    text_matches := catalog_private.find_work_ids('', coalesce(solo_query, ''), coalesce(voice_query, ''));
  end if;

  filters_composer := coalesce(composer_pattern, '') <> '' or coalesce(nationality, '') <> ''
    or coalesce(cardinality(birth_states), 0) > 0 or coalesce(region, '') <> '' or coalesce(gender, '') <> ''
    or birth_from is not null or birth_to is not null or death_from is not null or death_to is not null;

  return query
  with requested as materialized (
    select case catalog_private.instrument_name_key(e->>'instrument')
        when 'timpanos' then array['timpanos','timpano','timpani']
        else array[catalog_private.instrument_name_key(e->>'instrument')] end as names,
      e->>'operator' as op, (e->>'quantity')::integer as qty
    from jsonb_array_elements(instruments) e
  )
  select w.* from public.catalog_instrumentation_search_works w
  where (text_matches is null or w.id = any(text_matches))
    and (not filters_composer or exists (
      select 1 from public.composers c
      where c.id = w.composer_id
        and (coalesce(composer_pattern, '') = '' or c.search_document ilike composer_pattern)
        and (coalesce(nationality, '') = '' or c.nationality ilike '%' || nationality || '%'
          or c.ethnicity_identity ilike '%' || nationality || '%')
        and (coalesce(cardinality(birth_states), 0) = 0 or c.birth_state = any(birth_states))
        and (coalesce(region, '') = '' or c.brazil_region = region)
        and (coalesce(gender, '') = '' or c.gender ilike '%' || gender || '%')
        and (birth_from is null or c.birth_year >= birth_from)
        and (birth_to is null or c.birth_year <= birth_to)
        and (death_from is null or c.death_year >= death_from)
        and (death_to is null or c.death_year <= death_to)
    ))
    and (jsonb_array_length(instruments) = 0 or (
      exists (select 1 from public.work_instrumentation wi where wi.work_id = w.id)
      and not exists (
        select 1 from requested r
        cross join lateral (
          select bool_or(x.lo is null or x.hi is null) as unknown,
            coalesce(sum(x.lo), 0) as lo, coalesce(sum(x.hi), 0) as hi
          from public.work_instrumentation wi
          join public.instruments i on i.id = wi.instrument_id
          cross join lateral (
            select case when wi.minimum_quantity is null and wi.maximum_quantity is null then
              regexp_match(translate(coalesce(wi.quantity_text, ''), U&'\00A0\202F\FEFF', '   '),
                '^[[:space:]]*([0-9]+)(?:[[:space:]]*[-–][[:space:]]*([0-9]+))?[[:space:]]*$') end as p
          ) m
          cross join lateral (
            select
              case when wi.minimum_quantity is not null or wi.maximum_quantity is not null
                then coalesce(wi.minimum_quantity, 0)
                else catalog_private.catalog_search_bound(m.p[1]) end as lo,
              case when wi.maximum_quantity is not null then wi.maximum_quantity
                when wi.minimum_quantity is not null then 1001
                else catalog_private.catalog_search_bound(coalesce(m.p[2], m.p[1])) end as hi
          ) x
          where wi.work_id = w.id and catalog_private.instrument_name_key(i.name) = any(r.names)
        ) a
        where a.unknown is true or not case r.op
          when 'menor' then a.hi < r.qty
          when 'maior' then a.lo > r.qty
          else a.lo = r.qty and a.hi = r.qty end
      )
    ));
end;
$$;

create function public.search_catalog_works(
  instruments jsonb default '[]', solo_query text default '', voice_query text default '',
  composer_pattern text default '', nationality text default '', birth_states text[] default '{}',
  region text default '', gender text default '',
  birth_from integer default null, birth_to integer default null,
  death_from integer default null, death_to integer default null
)
returns setof public.catalog_instrumentation_search_works
language sql stable security invoker set search_path = ''
as $$
  select * from catalog_private.search_catalog_works(
    instruments, solo_query, voice_query, composer_pattern, nationality, birth_states,
    region, gender, birth_from, birth_to, death_from, death_to
  )
$$;

revoke all on function
  catalog_private.search_catalog_works(jsonb, text, text, text, text, text[], text, text, integer, integer, integer, integer),
  public.search_catalog_works(jsonb, text, text, text, text, text[], text, text, integer, integer, integer, integer)
  from public, anon;
grant execute on function
  catalog_private.search_catalog_works(jsonb, text, text, text, text, text[], text, text, integer, integer, integer, integer),
  public.search_catalog_works(jsonb, text, text, text, text, text[], text, text, integer, integer, integer, integer)
  to authenticated;

-- The composer pages select photo_path; the column is public but was never granted,
-- so signed-in visitors got "permission denied for table composers".
grant select (photo_path) on public.composers to anon, authenticated;

notify pgrst, 'reload schema';

commit;
