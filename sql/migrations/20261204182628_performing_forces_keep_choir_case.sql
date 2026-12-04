-- Meio de execução: "Piano e orquestra sinfônica", "Soprano, coro misto e orquestra sinfônica".
-- Mantém siglas como "SATB".
create or replace function catalog_private.performing_forces(
  formation text, choir boolean, soloist boolean, soloist_kind text, formula text
) returns text language plpgsql immutable set search_path = '' as $$
declare
  line text;
  parts text[] := '{}';
  has_choir_line boolean := false;
  label text;
begin
  foreach line in array coalesce(regexp_split_to_array(coalesce(formula, ''), E'\n'), '{}') loop
    line := btrim(line);
    exit when line ~ ' — ' or lower(line) = 'cordas' or line ~ '^[0-9]';
    continue when line = '';
    line := lower(left(line, 1)) || substr(line, 2);
    if line ~* '^coro' then
      has_choir_line := true;
      parts := parts || line;
    else
      parts := parts || regexp_replace(line, '\s+(solo|solista|solistas)$', '', 'i');
    end if;
  end loop;
  if soloist and not exists (select 1 from unnest(parts) p where p !~* '^coro') then
    parts := array[case when soloist_kind = 'vocal' then 'voz solista' else 'solista' end] || parts;
  end if;
  if choir and not has_choir_line then parts := parts || 'coro'::text; end if;
  parts := parts || lower(coalesce(formation, 'orquestra'));
  if cardinality(parts) = 1 then label := parts[1];
  else label := array_to_string(parts[1:cardinality(parts) - 1], ', ') || ' e ' || parts[cardinality(parts)];
  end if;
  return upper(left(label, 1)) || substr(label, 2);
end $$;

update public.works set performing_forces = catalog_private.performing_forces(formation_type, has_choir, has_soloist, soloist_type, instrumentation_text);
