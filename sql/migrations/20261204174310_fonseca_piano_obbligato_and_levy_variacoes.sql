-- Euclides Fonseca: Intermedio symphonico, Peça symphonica e Suite legère têm piano
-- ("piano e orquestra" na partitura), que funciona como piano obbligato.
-- Alexandre Levy: Variações sobre um tema popular brasileiro, título em português,
-- orquestração de Leopoldo Miguez, 15 min e página das Edições ABM.
create table if not exists catalog_private.backup_20261204_fonseca_levy as
select * from public.works
where slug in ('intermedio-symphonico','peca-symphonica','suite-legere','variations-sur-un-theme-populaire-bresilien');

update public.works
set instrumentation_text = 'piano solo' || E'\n' || instrumentation_text,
    has_soloist = true,
    soloist_type = 'instrumental',
    performance_notes = 'A parte de piano funciona como piano obbligato, por não ter trechos em que o instrumento se destaca da orquestra.'
where slug in ('intermedio-symphonico','peca-symphonica','suite-legere')
  and instrumentation_text not like 'piano solo%';

update public.works
set display_title = 'Variações sobre um tema popular brasileiro',
    canonical_title = 'Variações sobre um tema popular brasileiro',
    original_title = 'Variations sur un thème populaire brésilien',
    alternative_titles = array['Variations sur un thème populaire brésilien'],
    performance_notes = 'Obra escrita originalmente para piano. Orquestração de Leopoldo Miguez.',
    duration_minutes = 15,
    main_source = 'https://abmusica.org.br/edicoes-abm/obra/variacoes-sobre-um-tema-popular-brasileiro/'
where slug = 'variations-sur-un-theme-populaire-bresilien';
