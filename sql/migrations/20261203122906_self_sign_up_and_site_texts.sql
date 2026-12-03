-- Textos editáveis pelo administrador (cadastro e boas-vindas).
create table public.site_texts (
  key text primary key check (key ~ '^[a-z_]{1,64}$'),
  body text not null check (char_length(body) <= 2000),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_site_texts_updated_at before update on public.site_texts
  for each row execute function public.set_updated_at();

alter table public.site_texts enable row level security;

create policy "Anyone can read site texts" on public.site_texts
  for select to anon, authenticated using (true);
create policy "Admins can insert site texts" on public.site_texts
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update site texts" on public.site_texts
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.site_texts from anon, authenticated;
grant select on public.site_texts to anon, authenticated;
grant insert (key, body, updated_by), update (body, updated_by) on public.site_texts to authenticated;

-- Conta bloqueada perde todos os papéis: catálogo completo, painel e importação.
create or replace function public.current_user_role()
returns public.app_role
language sql
stable security definer
set search_path to 'public'
as $function$
  select role from public.profiles where id = auth.uid() and status = 'active'
$function$;
