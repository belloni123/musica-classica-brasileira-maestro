-- Hosanna! (F. Braga): coro e orquestra, texto de Jacques d'Avray.
-- Monólogo de Felisberto: trecho de O Contratador dos Diamantes.
create table if not exists catalog_private.backup_20261204_hosanna_monologo as
select * from public.works where slug in ('hosanna-tragipoeme','monologo-de-felisberto');

update public.works
set has_choir = true,
    has_soloist = false,
    soloist_type = null,
    instrumentation_text = 'coro' || E'\n' || instrumentation_text,
    performance_notes = 'Texto de Jacques d''Avray.',
    instrumentation_review = 'Fórmula lida de Ripper: 2 fl, 2 ob, 2 cl, cl-bx, 2 fg, cfg, 4 tpa, 3 tpt, 3 tbn, tbn-bx, tuba, tímp., hp, cordas. Conferir na partitura (Musica Brasilis) o tipo de coro (SATB?) e se cl-bx e cfg são músicos próprios.'
where slug = 'hosanna-tragipoeme' and instrumentation_text not like 'coro%';

update public.works
set display_title = 'Monólogo de Felisberto (de *O Contratador dos Diamantes*)',
    canonical_title = 'Monólogo de Felisberto (de O Contratador dos Diamantes)',
    alternative_titles = array['Monólogo de Felisberto']
where slug = 'monologo-de-felisberto';
