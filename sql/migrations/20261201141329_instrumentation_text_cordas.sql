begin;

-- The platform does not use the English abbreviation "str" in instrumentation formulas.
-- Keep a copy of every changed value before replacing it with "Cordas".
-- New values are normalized by lib/catalog/options.ts (portugueseInstrumentationText)
-- in the spreadsheet import and in the editorial work form.
create table catalog_private.backup_20261201_instrumentation_text as
select id, instrumentation_text, now() as saved_at
from public.works
where instrumentation_text ~* '\mstr\M';

revoke all on catalog_private.backup_20261201_instrumentation_text from public, anon, authenticated;

update public.works
set instrumentation_text = regexp_replace(instrumentation_text, '\mstr\M', 'Cordas', 'gi')
where instrumentation_text ~* '\mstr\M';

commit;
