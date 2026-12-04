-- Invocação à arte (H. Oswald): coro feminino SSCC (Thiago, 04/12/2026), na linha acima da fórmula.
create table if not exists catalog_private.backup_20261204_invocacao as
select * from public.works where slug = 'invocacao-a-arte';

update public.works
set instrumentation_text = E'coro feminino (SSCC)\n' || instrumentation_text,
    has_choir = true, instrumentation_review = null
where slug = 'invocacao-a-arte' and instrumentation_text not like 'coro%';
