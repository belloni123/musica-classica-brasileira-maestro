-- Elegia nº 4 (Homero de Sá Barreto): instrumentação incomum para orquestra (contrafagote e cordas).
-- Sai do site (arquivada, não apagada), por decisão do Thiago.
create table if not exists catalog_private.backup_20261204_elegia_n4 as
select * from public.works where slug = 'elegia-no-4';

update public.works
set publication_status = 'archived',
    instrumentation_review = 'Retirada do site em 04/12/2026: instrumentação incomum para orquestra (decisão do Thiago).'
where slug = 'elegia-no-4';
