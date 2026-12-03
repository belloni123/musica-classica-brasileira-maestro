begin;

-- Gravações das obras (planilha "Brasil Orquestral – base de dados", coluna "Gravações Conhecidas").
create table public.work_recordings (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  url text check (url is null or url ~ '^https://'),
  description text,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (url is not null or description is not null)
);
create index idx_work_recordings_work on public.work_recordings(work_id, sort_order);
create trigger set_work_recordings_updated_at before update on public.work_recordings
  for each row execute function public.set_updated_at();
alter table public.work_recordings enable row level security;

create policy "Catalog users can read work recordings"
on public.work_recordings for select
using (
  public.has_catalog_access()
  and exists (
    select 1 from public.works
    where works.id = work_recordings.work_id
      and (works.publication_status = 'published' or public.has_editorial_access())
  )
);

create policy "Editors can manage work recordings"
on public.work_recordings for all
using (public.has_editor_write_access())
with check (public.has_editor_write_access());

revoke all on public.work_recordings from anon;
grant select on public.work_recordings to authenticated;
grant insert, update, delete on public.work_recordings to authenticated;

create trigger record_editorial_change after insert or update or delete on public.work_recordings
  for each row execute function catalog_private.record_editorial_change('work_recording');

insert into public.work_recordings (work_id, url, description, sort_order)
select w.id, r.url, r.description, r.sort_order
from (values
  ('aubade', 'https://www.youtube.com/watch?v=hXgQufXeEkc', NULL, 1),
  ('madrigal-pavana', NULL, 'CD Naxos 8.574405 — English Chamber Orchestra / Neil Thomson (2022)', 1),
  ('serenata', 'https://www.youtube.com/watch?v=JqrmBVs-4m4', 'Concertos Sinos 2/2024 — Carolina Chaves (flauta), cordas da OSUFRJ, Ernani Aguiar (gravação de 28/10/2021)', 1),
  ('gavota-e-minueto', 'https://www.youtube.com/watch?v=s-RD-y5uCVU', 'Concertos Sinos 10/2020 — OSUFRJ', 1),
  ('gavota-e-minueto', 'https://www.youtube.com/watch?v=dCAfJbgUJH4', 'OSUFRJ, 2013', 2),
  ('gavota-e-minueto', 'https://www.youtube.com/watch?v=pcsePdtSL_s', 'Orquestra Acadêmica da UNESP', 3),
  ('suite-em-si-bemol', 'https://www.youtube.com/watch?v=b78fzOyEUOI', 'Concertos Sinos 8/2021 — cordas da OSUFRJ, Silvio Viegas', 1),
  ('paisagens-tropicais-n-4-e-n-7', 'https://www.youtube.com/watch?v=we1b_6W-DaM', 'Concertos Sinos 3/2025 — OS da UFBA, José Maurício Brandão (gravação de 20/09/2024). Transcrição de Mateus Araujo, não do compositor.', 1),
  ('abertura-em-re-cpm-232', 'https://www.youtube.com/watch?v=G6ktBDBPB2Y', 'Orquestra Barroca do 18º Festival Internacional de Música Colonial Brasileira (Juiz de Fora)', 1),
  ('abertura-em-re-cpm-232', 'https://www.youtube.com/watch?v=oJUo0XXw0Q0', 'Vox Brasiliensis / Ricardo Kanji', 2),
  ('abertura-em-re-cpm-232', 'https://www.youtube.com/watch?v=QITOUdM7gtk', 'Partitura reescrita do manuscrito por Marlos Nobre (1965)', 3),
  ('abertura-em-re-cpm-232', 'https://www.youtube.com/watch?v=Dy8Ta4tb45k', 'Concerto de Páscoa pelos 250 anos de José Maurício Nunes Garcia', 4),
  ('sinfonia-funebre', 'https://www.youtube.com/watch?v=SSWoKLWFFTE', 'Edição Ricciardi; CD 200 Years of Music at the Brazilian Court (2007)', 1),
  ('sinfonia-funebre', 'https://www.youtube.com/watch?v=bIemHF2vBuQ', 'Orquestra Sinfônica Nacional', 2),
  ('sinfonia-funebre', 'https://www.youtube.com/watch?v=sXHrOZsAWys', 'Americantiga / Ricardo Bernardes', 3),
  ('sinfonia-funebre', 'https://www.youtube.com/watch?v=7AlA9Epa5Z4', 'DUCE, Durham, 02/12/2022 — regência de Caleb Mock', 4),
  ('abertura-zemira', 'https://www.youtube.com/watch?v=DpqXhjozG1o', 'Vox Brasiliensis / Ricardo Kanji (Musica Brasilis, Escuta Guiada) — parte 1', 1),
  ('abertura-zemira', 'https://www.youtube.com/watch?v=5xokFC8JPiU', 'Vox Brasiliensis / Ricardo Kanji — parte 2', 2),
  ('abertura-zemira', 'https://www.youtube.com/watch?v=FWC9EOYTxv8', 'Vox Brasiliensis / Ricardo Kanji — parte 3', 3),
  ('abertura-zemira', 'https://www.youtube.com/watch?v=-ufllBUXTeI', 'Faixa do CD Música Sacra do Brasil (Naxos/Phaia, 2017)', 4),
  ('abertura-zemira', 'https://www.youtube.com/watch?v=2TQRlWI0R4k', 'LP Música na Corte Brasileira, vol. 2 – Na Corte de D. João VI (1965)', 5),
  ('abertura-em-re', 'https://www.youtube.com/watch?v=d6leWSPnnH0', 'Orquestra do 8º Festival Internacional de Música Colonial Brasileira e Música Antiga (Juiz de Fora)', 1),
  ('abertura-em-re', 'https://www.youtube.com/watch?v=3SmC2fyZccg', 'USP Filarmônica / Rubens Russomanno Ricciardi, edição NAP-CIPEM', 2),
  ('parisina', 'https://www.youtube.com/watch?v=kSalOV9XIuE', NULL, 1),
  ('prometeu', 'https://www.youtube.com/watch?v=krwAlL4BCRY', NULL, 1),
  ('scenas-pitorescas-1o-vol', 'https://www.youtube.com/watch?v=rZopfc_sFtw', 'Concertos Sinos 9/2021 — cordas da OSUFRJ, Felipe Prazeres', 1),
  ('scenas-pitorescas-2o-vol', 'https://www.youtube.com/watch?v=bYOhlX9j7yk', 'Concertos Sinos 1/2025 — cordas da OSUFRJ, Thiago Santos (gravação de 18/10/2024, Salão Leopoldo Miguez)', 1),
  ('abertura-a-estrela-do-brasil', 'https://www.youtube.com/watch?v=8is9CHsPoW4', NULL, 1),
  ('andante-expressivo', 'https://www.youtube.com/watch?v=217K_u-FHH8', 'Solistas de Londrina / Evgueni Ratchev (gravação de out/2001)', 1),
  ('pecas-infantis', 'https://www.youtube.com/watch?v=SrESzFjVgOA', 'Concertos Sinos 3/2020 — Orquestra de Cordas da Grota, Katunga Vidal. Transcrição de Roberto Duarte, não do compositor.', 1),
  ('souvenir', 'https://www.youtube.com/watch?v=en0-KnVPcac', 'Concertos Sinos 4/2024 — Orquestra Acadêmica da UNESP, Lutero Rodrigues (gravação de 16/07/2022, Sala Cecília Meireles)', 1),
  ('souvenir', 'https://www.youtube.com/watch?v=utFHyWx-GiQ', 'Solistas de Londrina / Evgueni Ratchev (CD Música dos Séculos)', 2),
  ('souvenir', 'https://www.youtube.com/watch?v=LgRcunkam54', 'Camerata IASP / Samuel Krähenbühl', 3),
  ('souvenir', 'https://www.youtube.com/watch?v=ppou2xDhUD4', 'Camerata Feminina da Orquestra Sinfônica de Goiânia', 4),
  ('suite-antiga-suite-antique', NULL, 'CD Naxos 8.574405 — English Chamber Orchestra / Neil Thomson (2022)', 1),
  ('suite-antiga-suite-antique', 'https://www.youtube.com/watch?v=G-7qrK28lOI', 'Camerata Presto (nov/2020)', 2),
  ('suite-antiga-suite-antique', 'https://www.youtube.com/watch?v=GEiSZF831hM', 'Orquestra Filarmônica de Goiás / Eliseu Ferreira (abr/2016)', 3),
  ('concerto-para-violino-e-orquestra', 'https://www.youtube.com/watch?v=iqa837LRsaQ', NULL, 1),
  ('elegia', 'https://www.youtube.com/watch?v=Dp2QiG2Keb0', NULL, 1),
  ('en-reve', 'https://www.youtube.com/watch?v=Ch9OfBlnBlc', NULL, 1),
  ('sinfonia', NULL, 'CD Naxos 8.574405 — English Chamber Orchestra / Neil Thomson (2022)', 1),
  ('album-op-32', 'https://www.youtube.com/watch?v=_kK7e_9Clq4', 'Concertos Sinos 6/2021 — cordas da OSUFRJ (16/07/2021, Sala Cecília Meireles; 3 das 4 peças)', 1),
  ('a-casa-do-coracao', 'https://www.youtube.com/watch?v=q5V29DEo08w', 'Camerata Musica Brasilis / Ricardo Kanji, Rosana Lamosa (soprano) — 26/04/2011, Teatro Cultura Artística Itaim', 1),
  ('a-noite-do-castelo', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('condor-ato-i-preludio', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('condor-ato-iii-noturno', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('fosca', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('il-guarany', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('joana-de-flandres', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('maria-tudor', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('salvator-rosa', NULL, 'CD Naxos 8.574409 — Filarmônica de Minas Gerais / Fabio Mechetti (2022)', 1),
  ('o-garatuja', NULL, 'CD Naxos 8.574067 — Filarmônica de Minas Gerais / Fabio Mechetti (2018)', 1),
  ('serie-brasileira', NULL, 'CD Naxos 8.574067 — Filarmônica de Minas Gerais / Fabio Mechetti (2018)', 1),
  ('sinfonia-em-sol-menor', NULL, 'CD Naxos 8.574067 — Filarmônica de Minas Gerais / Fabio Mechetti (2018)', 1)
) as r(slug, url, description, sort_order)
join public.works w on w.slug = r.slug;

-- Observações vindas da planilha: estreia, texto, transcrição, dedicatória.
create table catalog_private.backup_20261203_performance_notes as
select id, slug, performance_notes, now() as saved_at from public.works;
revoke all on catalog_private.backup_20261203_performance_notes from public, anon, authenticated;

update public.works w set performance_notes = concat_ws(E'\n\n', nullif(w.performance_notes, ''), n.note)
from (values
  ('cauchemar', 'Estreia: 01/09/1895, Cassino Fluminense, Rio de Janeiro; regência de V. Cernichiario.'),
  ('insomnia', 'Poema sinfônico sobre texto de Escragnolle Doria. Estreia: 14/07/1909, Theatro Municipal do Rio de Janeiro; regência do autor.'),
  ('paysage', 'Estreia: Teatro Lírico, Rio de Janeiro, 1892; regência de V. Cernichiario.'),
  ('visoes', 'Existe também versão para quarteto de cordas.'),
  ('da-lontan', 'Dedicada aos pais do compositor por ocasião da viagem à Alemanha, 1899.'),
  ('legenda', 'Texto: Sérgio Olindense.'),
  ('les-poilus-de-la-republique', 'Sobre obra de Paul Legris.'),
  ('momento-musical', 'Orquestração da obra de Franz Schubert.'),
  ('preludio-e-fuga-em-do-menor', 'Dedicatória: à memória de Rob. Teichmüller.'),
  ('serenata-chaves', 'Orquestração da obra de Piotr Ilitch Tchaikovski.'),
  ('coro-para-o-entremez', 'Dedicatória: para a senhora Joaquina Lapinha. Texto não sacro (entremez).'),
  ('o-triunfo-da-america-cpm-228', 'Texto: Gastão Fausto da Câmara Coutinho (1772–1852).'),
  ('ulissea', 'Texto: Miguel Antônio de Barros (1772–1827).'),
  ('joana-de-flandres', 'O recitativo vocal (tenor e baixo) é dobrado pelo trombone, e a obra pode ser executada só com a orquestra. A gravação Naxos 8.574409 apresenta a obra sem vozes.'),
  ('symphonie-em-mi-menor', 'Dedicatória: A F. Mendelssohn-Bartholdy in memoriam.'),
  ('variations-sur-un-theme-populaire-bresilien', 'Segundo Ripper, orquestração de Leo Berarqui.'),
  ('chanson-d-une-jeune-fille', 'Título original: Canção de uma jovem. Versão orquestral do original para piano. Estreia: 20/06/1897, Instituto Nacional de Música, Rio de Janeiro; regência do autor.'),
  ('abertura-a-estrela-do-brasil', 'Tímpano reconstruído por Ernani Aguiar (edição SINOS).'),
  ('pecas-infantis', 'cordas = vln 1.2.3, vla, vlc, cbx'),
  ('suite-antiga-suite-antique', 'Segundo o encarte do CD Naxos 8.574405, o próprio Nepomuceno transcreveu para cordas, em 1894, 3 dos 4 movimentos da Suíte Antiga op. 11; essa versão foi estreada pela Filarmônica de Berlim.'),
  ('souvenir', 'Composta em Berlim, 1891. Outros títulos: Erinnerung (Lembrança), título original em alemão, depois Souvenir e, finalmente, Adagio. Estreia: Teatro São Pedro de Alcântara, Rio de Janeiro, 30/04/1892, com o título em francês; regência de Leopoldo Miguez.'),
  ('concerto-para-violino-e-orquestra', 'Escrito em Florença (1899–1900). Estreia: Paris, 1910; regência de Alberto Nepomuceno, solista Francisco Chiaffitelli.'),
  ('en-reve', 'Transcrição de peça para piano.'),
  ('valse-scherzo', 'Dedicatória: a Quintiliano Nery Ribeiro.'),
  ('alma-minha-gentil', 'Texto: Luís Vaz de Camões. Orquestração de Luciano Gallet. A parte de flauta não consta do manuscrito autógrafo (acréscimo do editor).'),
  ('suite-no-1', 'Adaptação de Luciano Gallet, para orquestra de cordas, do original para quarteto.')
) as n(slug, note)
where w.slug = n.slug and coalesce(w.performance_notes, '') not like '%' || n.note || '%';

notify pgrst, 'reload schema';

commit;
