begin;

-- Formula abbreviations used by the platform: "timp" for timpani (never "tmp", "tp" or "Timp")
-- and "perc" for percussion. Keep a copy of every changed value first.
-- New values are normalized by lib/catalog/options.ts (portugueseInstrumentationText).
create table catalog_private.backup_20261201_instrumentation_text_timp as
select id, instrumentation_text, now() as saved_at
from public.works
where instrumentation_text ~* '\m(tmp|tp|timp)\M' or instrumentation_text ~ 'perc: percussão';

revoke all on catalog_private.backup_20261201_instrumentation_text_timp from public, anon, authenticated;

update public.works
set instrumentation_text = replace(
  regexp_replace(instrumentation_text, '\m(tmp|tp|timp)\M', 'timp', 'gi'),
  'perc: percussão', 'perc')
where instrumentation_text ~* '\m(tmp|tp|timp)\M' or instrumentation_text ~ 'perc: percussão';

commit;
