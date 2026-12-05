-- Verbete do compositor no padrão do orientador:
--   Valle, Francisco Magalhães do (Juiz de Fora, 20 de março de 1869 – Juiz de Fora, 10 de outubro de 1906)
-- Fontes, nesta ordem: ABM (patronos), Dicionário Cravo Albin, teses/artigos acadêmicos.
-- Dúvidas ficam em notes (campo interno).

create table if not exists catalog_private.backup_20261205_composers as table public.composers;
create table if not exists catalog_private.backup_20261205_composer_works as
  select id, composer_id from public.works;

alter table public.composers add column if not exists entry_name text;
grant select (entry_name) on public.composers to anon, authenticated;

-- Duplicados: a obra publicada de Elias Álvares Lobo estava no cadastro arquivado.
update public.works set composer_id = (select id from public.composers where slug = 'alvares-lobo-elias')
where composer_id = (select id from public.composers where slug = 'elias-alvares-lobo-2');
update public.works set composer_id = (select id from public.composers where slug = 'delgado-de-carvalho-joaquim-torres')
where composer_id = (select id from public.composers where slug = 'joaquim-torres-delgado-de-carvalho-2');
update public.works set composer_id = (select id from public.composers where slug = 'miguez-leopoldo')
where composer_id = (select id from public.composers where slug = 'miguez-leopoldo-2');
delete from public.composers where slug in ('elias-alvares-lobo-2', 'joaquim-torres-delgado-de-carvalho-2', 'miguez-leopoldo-2');

with data(slug, entry_name, birth_date, birth_year, birth_city, birth_state, birth_country,
          death_date, death_year, death_city, death_state, source, note) as (values
  ('alvares-lobo-elias', 'Lobo, Elias Álvares', date '1834-08-09', 1834, 'Itu', 'SP', 'Brasil',
   date '1901-12-15', 1901, 'São Paulo', 'SP', 'ABM (patrono da cadeira 14); local da morte: Dicionário Cravo Albin', null),
  ('alves-de-mesquita-henrique', 'Mesquita, Henrique Alves de', date '1830-03-15', 1830, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1906-07-12', 1906, 'Rio de Janeiro', 'RJ', 'ABM (patrono da cadeira 16); Dicionário Cravo Albin', null),
  ('araujo-vianna-jose-de', 'Vianna, José de Araújo', date '1871-02-10', 1871, 'Porto Alegre', 'RS', 'Brasil',
   date '1916-11-02', 1916, 'Rio de Janeiro', 'RJ', 'ABM (patrono)', 'Base anterior dava 14/02/1872; corrigido pela ABM.'),
  ('barbosa-de-araujo-damiao', 'Araújo, Damião Barbosa de', date '1778-09-27', 1778, 'Itaparica', 'BA', 'Brasil',
   date '1856-04-20', 1856, 'Salvador', 'BA', 'BnF; Sotuyo Blanco (ANPPOM 2005)', 'Não consta da ABM nem do Cravo Albin.'),
  ('braga-antonio-francisco', 'Braga, Antônio Francisco', date '1868-04-15', 1868, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1945-03-14', 1945, 'Rio de Janeiro', 'RJ', 'ABM (patrono); Dicionário Cravo Albin', 'Cravo Albin dá a morte em 4/3/1945; ABM e base dão 14/3/1945.'),
  ('castro-lobo-joao-de-deus-de', 'Lobo, João de Deus de Castro', date '1794-03-08', 1794, 'Vila Rica (atual Ouro Preto)', 'MG', 'Brasil',
   date '1832-01-26', 1832, 'Mariana', 'MG', 'Toffolo (tese, NOVA Lisboa, 2021); Castagna (catálogo, UNESP, 2022)', 'Nascimento: 8/3/1794 em algumas fontes, 16/3/1794 em outras (BnF, IMSLP). Conferir na tese de Toffolo.'),
  ('chaves-paulino', 'Chaves, Paulino Lins de Vasconcellos', date '1883-06-26', 1883, 'Natal', 'RN', 'Brasil',
   date '1948-07-31', 1948, 'Rio de Janeiro', 'RJ', 'ABM (fundador da cadeira 9)', null),
  ('delgado-de-carvalho-joaquim-torres', 'Carvalho, Joaquim Torres Delgado de', date '1872-08-24', 1872, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1921-03-28', 1921, 'Rio de Janeiro', 'RJ', 'Revista Brasil-Europa; Arte de Toda Gente', 'Local da morte não confirmado em fonte; uma fonte dá 1922.'),
  ('eulalio-gurjao-henrique', 'Gurjão, Henrique Eulálio', null, 1834, 'Belém', 'PA', 'Brasil',
   null, 1885, null, null, 'Arraes (artigo, Musica Brasilis); Páscoa (ANPPOM 2005)', 'Páscoa dá nascimento em 1832. Dia, mês e local da morte não localizados.'),
  ('fonseca-euclides', 'Fonseca, Euclides de Aquino', date '1854-01-06', 1854, 'Recife', 'PE', 'Brasil',
   date '1929-12-31', 1929, 'Olinda', 'PE', 'ABM (patrono); Dicionário Cravo Albin', 'Base anterior dava 1853.'),
  ('froes-silvio-deolindo', 'Fróes, Sílvio Deolindo', date '1864-10-26', 1864, 'Salvador', 'BA', 'Brasil',
   date '1948-12-03', 1948, 'Salvador', 'BA', 'Musica Brasilis; BnF', 'Não consta da ABM nem do Cravo Albin.'),
  ('gama-malcher-jose-candido-da', 'Malcher, José Cândido da Gama', date '1853-11-02', 1853, 'Belém', 'PA', 'Brasil',
   null, 1921, 'Belém', 'PA', 'ABM (patrono)', 'Dia e mês da morte não localizados.'),
  ('garcia-jose-mauricio-nunes', 'Garcia, José Maurício Nunes', date '1767-09-22', 1767, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1830-04-18', 1830, 'Rio de Janeiro', 'RJ', 'ABM (patrono da cadeira 5)', null),
  ('gomes-de-araujo-joao', 'Araújo, João Gomes de', date '1846-08-05', 1846, 'Pindamonhangaba', 'SP', 'Brasil',
   date '1943-09-08', 1943, 'São Paulo', 'SP', 'ABM (patrono da cadeira 20)', null),
  ('gomes-antonio-carlos', 'Gomes, Antônio Carlos', date '1836-07-11', 1836, 'Campinas', 'SP', 'Brasil',
   date '1896-09-16', 1896, 'Belém', 'PA', 'ABM (patrono da cadeira 15); Dicionário Cravo Albin', 'O texto da ABM diz "11 de junho"; Cravo Albin e demais fontes dão 11 de julho.'),
  ('joaquim-de-macedo-manuel', 'Macedo, Manoel Joaquim de', date '1845-11-25', 1845, 'Cantagalo', 'RJ', 'Brasil',
   date '1925-12-01', 1925, null, null, 'ABM (patrono da cadeira 21)', 'Base anterior dava 1847, morte em 2/12 e local Cataguases (MG), não confirmado.'),
  ('levy-alexandre', 'Levy, Alexandre', date '1864-11-10', 1864, 'São Paulo', 'SP', 'Brasil',
   date '1892-01-17', 1892, 'São Paulo', 'SP', 'ABM (patrono)', null),
  ('meneleu-campos-octavio', 'Campos, Octávio Meneleu', date '1872-07-22', 1872, 'Belém', 'PA', 'Brasil',
   date '1927-03-20', 1927, 'Niterói', 'RJ', 'ABM (patrono); morte: Revista da Tulha (USP, 2021) e IMSLP', 'Base anterior dava nascimento em 22/06.'),
  ('mesquita-carlos-de', 'Mesquita, Carlos de', date '1864-05-23', 1864, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1953-11-27', 1953, null, null, 'IMSLP; DAHR (UCSB)', 'Base anterior dava morte em 1853 e em Paris; local não confirmado.'),
  ('miguez-leopoldo', 'Miguez, Leopoldo Américo', date '1850-09-09', 1850, 'Niterói', 'RJ', 'Brasil',
   date '1902-07-06', 1902, 'Rio de Janeiro', 'RJ', 'ABM (patrono)', 'Base anterior dava morte em 5/6/1902.'),
  ('nepomuceno-alberto', 'Nepomuceno, Alberto', date '1864-07-06', 1864, 'Fortaleza', 'CE', 'Brasil',
   date '1920-10-16', 1920, 'Rio de Janeiro', 'RJ', 'ABM (patrono)', 'Base anterior dava morte em 1921.'),
  ('oswald-henrique', 'Oswald, Henrique José Pedro Maria Carlos Luís', date '1852-04-14', 1852, 'Rio de Janeiro', 'RJ', 'Brasil',
   date '1931-06-09', 1931, 'Rio de Janeiro', 'RJ', 'ABM (patrono); nome completo: IJAHSS (2018)', 'A ABM registra apenas "Henrique Oswald".'),
  ('pereira-elpidio', 'Pereira, Elpídio de Britto', date '1872-10-16', 1872, 'Caxias', 'MA', 'Brasil',
   date '1961-04-13', 1961, 'Rio de Janeiro', 'RJ', 'UFMA (material didático); UEA', 'Data e local da morte não confirmados em fonte.'),
  ('sa-barreto-homero-de', 'Barreto, Homero de Sá', date '1884-03-25', 1884, 'Cravinhos', 'SP', 'Brasil',
   null, 1924, 'Rio de Janeiro', 'RJ', 'ABM (patrono); Volpe, Revista Brasileira de Música', 'Base anterior dava Ribeirão Preto e 2/12/1924. Obituários de 1 e 2/12/1924; dia exato a confirmar no artigo de Volpe.'),
  ('souza-negrao-jose-joaquim-de', 'Negrão, José Joaquim de Souza', null, null, null, null, null,
   null, 1832, null, null, null, 'Nenhuma fonte biográfica localizada além do ano da morte.'),
  ('valle-francisco', 'Valle, Francisco Magalhães do', date '1869-03-20', 1869, 'Juiz de Fora', 'MG', 'Brasil',
   date '1906-10-10', 1906, 'Juiz de Fora', 'MG', 'ABM (patrono da cadeira 33)', 'Nasceu no distrito de Porto das Flores, Juiz de Fora.'),
  ('velasquez-glauco', 'Velásquez, Glauco', date '1884-03-22', 1884, 'Nápoles', null, 'Itália',
   date '1914-06-21', 1914, 'Rio de Janeiro', 'RJ', 'ABM (patrono); Musica Brasilis', 'Base anterior dava nascimento em 22/04.')
)
update public.composers c set
  entry_name = d.entry_name,
  birth_date = d.birth_date, birth_year = d.birth_year,
  birth_city = d.birth_city, birth_state = d.birth_state, birth_country = d.birth_country,
  death_date = d.death_date, death_year = d.death_year,
  death_city = d.death_city, death_state = d.death_state,
  biography_source = coalesce(d.source, c.biography_source),
  notes = nullif(concat_ws(E'\n', c.notes, case when d.note is not null then 'Datas (05/12/2026): ' || d.note end), '')
from data d
where c.slug = d.slug;
