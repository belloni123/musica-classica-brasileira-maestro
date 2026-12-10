-- A apresentação da página inicial (cerca de 1.700 caracteres) passa a ser editada no painel.
alter table public.site_texts drop constraint if exists site_texts_body_check;
alter table public.site_texts add constraint site_texts_body_check check (char_length(body) <= 5000);
