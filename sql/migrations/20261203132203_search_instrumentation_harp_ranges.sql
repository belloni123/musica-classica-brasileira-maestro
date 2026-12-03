-- Busca por instrumentação: aceita harpa e até 30 critérios
-- (o formulário novo usa faixas, que viram dois critérios por instrumento).
do $migration$
declare
  definition text;
  updated text;
begin
  definition := pg_get_functiondef(
    'catalog_private.search_catalog_works(jsonb,text,text,text,text,text[],text,text,integer,integer,integer,integer)'::regprocedure);
  updated := replace(definition, 'jsonb_array_length(instruments) > 10', 'jsonb_array_length(instruments) > 30');
  updated := replace(updated, '''timpanos'',''percussao''])', '''timpanos'',''percussao'',''harpa''])');
  if updated = definition or position('''harpa''])' in updated) = 0 or position('> 30' in updated) = 0 then
    raise exception 'search_catalog_works não está na versão esperada';
  end if;
  execute updated;
end
$migration$;
