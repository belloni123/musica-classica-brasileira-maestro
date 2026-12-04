-- Impressões da Roça (Francisco Braga) não tem cordas: não é repertório orquestral.
-- Sai do site (arquivada, não apagada) e fica registrado o motivo.
create table if not exists catalog_private.backup_20261204_impressoes_da_roca as
select * from public.works where slug = 'impressoes-da-roca';

update public.works
set publication_status = 'archived',
    instrumentation_review = 'Retirada do site em 04/12/2026: a obra não tem cordas, portanto não é repertório orquestral (decisão do Thiago).'
where slug = 'impressoes-da-roca';
