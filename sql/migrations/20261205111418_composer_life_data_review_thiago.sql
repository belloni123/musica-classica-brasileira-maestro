-- Revisão do Thiago (05/12) e conferência no Musica Brasilis e no Arte de Toda Gente.
-- Regra: diante de duas datas fundamentadas por fontes importantes, esgotado o desempate, mantêm-se as duas
-- (texto em birth_date_text / death_date_text, que tem prioridade na exibição).
create table if not exists catalog_private.backup_20261205b_composers as table public.composers;

alter table public.composers add column if not exists birth_date_text text;
alter table public.composers add column if not exists death_date_text text;
grant select (birth_date_text, death_date_text) on public.composers to anon, authenticated;

update public.composers set birth_date_text = '8 ou 16 de março de 1794',
  biography_source = 'Musica Brasilis (16/3); Toffolo (tese, NOVA Lisboa, 2021); Castagna (catálogo, UNESP, 2022)',
  notes = 'Datas (05/12/2026): nascimento em 8/3/1794 em algumas fontes e 16/3/1794 em outras (Musica Brasilis, BnF, IMSLP). Mantidas as duas, por decisão do Thiago.'
where slug = 'castro-lobo-joao-de-deus-de';

update public.composers set death_date = date '1924-12-02',
  biography_source = 'ABM (patrono); Arte de Toda Gente; Musica Brasilis',
  notes = 'Datas (05/12/2026): base anterior dava Ribeirão Preto (Cravinhos era distrito de Ribeirão Preto). Morte em 2/12/1924 (Arte de Toda Gente, Musica Brasilis).'
where slug = 'sa-barreto-homero-de';

update public.composers set death_date = date '1921-01-17',
  biography_source = 'ABM (patrono); Musica Brasilis',
  notes = 'Datas (05/12/2026): morte em 17/1/1921 (Thiago; Musica Brasilis).'
where slug = 'gama-malcher-jose-candido-da';

update public.composers set birth_date = date '1834-08-15', death_date = date '1885-07-27', death_city = 'Belém', death_state = 'PA',
  biography_source = 'Musica Brasilis; Arraes (artigo); Páscoa (ANPPOM 2005)',
  notes = 'Datas (05/12/2026): Musica Brasilis dá Belém, 15/8/1834 – Belém, 27/7/1885. Páscoa dá nascimento em 1832.'
where slug = 'eulalio-gurjao-henrique';

update public.composers set death_city = 'Paris', death_state = null,
  biography_source = 'Musica Brasilis (local da morte); IMSLP (data)',
  notes = 'Datas (05/12/2026): Musica Brasilis dá Paris, 1953; IMSLP dá 27/11/1953.'
where slug = 'mesquita-carlos-de';

update public.composers set death_city = 'Cataguases', death_state = 'MG',
  birth_date_text = '25 de novembro de 1845 (ou 1847)', death_date_text = '1 ou 2 de dezembro de 1925',
  biography_source = 'ABM (patrono da cadeira 21); Musica Brasilis',
  notes = 'Datas (05/12/2026): ABM dá Cantagalo, 25/11/1845 – 1/12/1925; Musica Brasilis dá Cantagalo, 1847 – Cataguases, 2/12/1925. Mantidas as duas (regra do Thiago).'
where slug = 'joaquim-de-macedo-manuel';

update public.composers set death_date_text = '30 ou 31 de julho de 1948',
  biography_source = 'ABM (fundador da cadeira 9: 31/7); Musica Brasilis (30/7)',
  notes = 'Datas (05/12/2026): ABM dá morte em 31/7/1948, Musica Brasilis em 30/7/1948. Mantidas as duas (regra do Thiago).'
where slug = 'chaves-paulino';

update public.composers set
  biography_source = 'Arte de Toda Gente; Musica Brasilis; Revista Brasil-Europa',
  notes = 'Datas (05/12/2026): Arte de Toda Gente e Musica Brasilis confirmam Rio de Janeiro, 24/8/1872 – Rio de Janeiro, 28/3/1921.'
where slug = 'delgado-de-carvalho-joaquim-torres';

update public.composers set biography_source = 'Arte de Toda Gente',
  notes = 'Datas (05/12/2026): viveu na Bahia; professor da cadeira pública de música de Salvador de 1818 até a morte, em 1832 (Arte de Toda Gente). Nascimento desconhecido.'
where slug = 'souza-negrao-jose-joaquim-de';
