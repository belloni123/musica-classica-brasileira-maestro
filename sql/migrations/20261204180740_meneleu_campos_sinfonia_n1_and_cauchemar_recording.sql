-- Meneleu Campos, Sinfonia nº 1 em Lá maior: edição Musica Brasilis (fórmula lida da grade).
-- Cauchemar (F. Braga): gravação enviada pelo Thiago.
insert into public.works (composer_id, canonical_title, display_title, slug, formation_type, has_choir, has_soloist,
  public_domain, rights_status, performance_notes, main_source, instrumentation_text, instrumentation_review,
  publication_status, reliability_level, created_by, updated_by)
select 'd1f2cb8e-6c4b-4495-89e0-cf54d5fb0bdf', 'Sinfonia nº 1 em Lá maior', 'Sinfonia nº 1 em Lá maior', 'sinfonia-n-1-em-la-maior',
  'Orquestra sinfônica', false, false, true, 'Domínio público; edição CC BY-SA',
  'Movimentos: I. Allegro; II. Largo; III. Minueto; IV. Finale: Allegro vivace. Edição Musica Brasilis (editoração Rodrigo Ramos, edição Jonas Monteiro Arraes, revisão Victor Vitoriano Dantas) a partir do manuscrito da Biblioteca do Museu da UFPA, Fundo Vicente Salles. Trompetes originais em Lá; a edição sugere trompete em Si♭.',
  'https://musicabrasilis.org.br/pt-br/partituras/meneleu-campos-sinfonia-no-1/',
  '3[1.2.picc] 2 2 2 — 4 2 3 1 — timp — cordas',
  'Fórmula lida da grade da edição Musica Brasilis: flautim em pauta própria (confirmar se é 3º músico ou dobra). A planilha (Barbosa 2012) cita oficleide no lugar da tuba e harpa na versão para grande orquestra; a edição não tem harpa.',
  'published', 'pending', 'f563d24a-0537-4ed7-a153-40eb30c3057e', 'f563d24a-0537-4ed7-a153-40eb30c3057e'
where not exists (select 1 from public.works where slug = 'sinfonia-n-1-em-la-maior');

insert into public.work_instrumentation (work_id, instrument_id, minimum_quantity, maximum_quantity, required, optional, doubling, reliability_level)
select w.id, v.instrument_id::uuid, v.q, v.mx, true, false, false, 'pending'
from public.works w, (values
  ('b76688c3-ec39-40a4-a108-e7077b72f10b', 3, 3), ('495928c7-8eaa-40c7-a135-5a208382c249', 2, 2),
  ('271be5e4-c6bd-4a8d-9ee7-ba6a8599e22e', 2, 2), ('a5493e0a-0185-4b34-84f5-3c62d9edb5fd', 2, 2),
  ('54994d53-de26-4d8a-aeec-acb7e7463014', 4, 4), ('d45b2648-405e-48f4-a543-a3a4c2b9b036', 2, 2),
  ('19080f80-8bfc-40d9-866d-41f44c5f41a0', 3, 3), ('18cbdb0f-2abe-4ced-b58e-e4cd536e3b55', 1, 1),
  ('bb2c7ab1-3f4a-4090-837a-3afb05213029', 1, 1), ('a87fcbe0-fe42-4f22-9295-0e0c52645fde', 1, null),
  ('5e194ea0-6b13-413d-b34a-e5015f0a7ccf', 1, null), ('27d7eb90-74d2-41cb-b71d-bcd48af3e6db', 1, null),
  ('75253d2c-5fd8-4acc-9d54-81f615ffbffd', 1, null)
) as v(instrument_id, q, mx)
where w.slug = 'sinfonia-n-1-em-la-maior'
  and not exists (select 1 from public.work_instrumentation wi where wi.work_id = w.id);

insert into public.work_recordings (work_id, url, sort_order)
select id, 'https://www.youtube.com/watch?v=fM_lhzGOgLk', 1 from public.works w
where slug = 'cauchemar' and not exists (select 1 from public.work_recordings r where r.work_id = w.id and r.url like '%fM_lhzGOgLk%');
