-- Aviário Soberano — pets e categorias editáveis pelo painel.
--
-- Como aplicar: Supabase Dashboard → SQL Editor → New query → cole este arquivo
-- inteiro → Run. Pode rodar mais de uma vez: as tabelas são criadas só se
-- faltarem, os pets/categorias padrão só entram se ainda não existirem e as
-- funções são recriadas sem apagar dados.
--
-- O que este script faz:
--   * cria public."Pets"     (nome, foto, palavras-chave e ordem);
--   * cria public."Categorias" (nome, foto e ordem);
--   * acrescenta a coluna "Pets" (lista de ids) na tabela "Produtos";
--   * libera leitura pública das duas tabelas novas;
--   * cria as funções SECURITY DEFINER que gravam com a senha do painel:
--     admin_salvar_pet, admin_excluir_pet, admin_salvar_categoria,
--     admin_excluir_categoria e as versões novas de admin_criar_produto /
--     admin_atualizar_produto, que agora também recebem a lista de pets.

/* ------------------------------ tabelas ------------------------------- */

create table if not exists public."Pets" (
  id         bigserial primary key,
  nome       text not null unique,
  foto       text,
  palavras   text,
  ordem      integer not null default 100,
  criado_em  timestamptz not null default now()
);

create table if not exists public."Categorias" (
  id         bigserial primary key,
  nome       text not null unique,
  foto       text,
  ordem      integer not null default 100,
  criado_em  timestamptz not null default now()
);

-- Ids dos pets de cada produto. Vazio = o site tenta adivinhar pelas palavras.
alter table public."Produtos"
  add column if not exists "Pets" bigint[] not null default '{}'::bigint[];

/* ------------------------------- padrões ------------------------------ */

insert into public."Pets" (nome, foto, palavras, ordem) values
  ('Cães', '/images/pets/cao.png',
   'cão,cães,cao,caes,cachorro,cachorros,dog,dogs,filhote,filhotes,molecão,molecao,pedigree', 10),
  ('Gatos', '/images/pets/gato.png',
   'gato,gatos,gata,gatas,felino,felinos,cat', 20),
  ('Aves', '/images/pets/ave.png',
   'ave,aves,pássaro,pássaros,passaro,passaros,calopsita,calopsitas,coleiro,coleiros,coleira,canário,canario,canários,papagaio,papagaios,arara,araras,periquito,periquitos,agapornis,trinca-ferro,trinca ferro,galinha,pintinho,semente,sementes,alpiste,painço,painco,girassol,quirera', 30),
  ('Roedores', '/images/pets/roedor.png',
   'roedor,roedores,hamster,hamsters,coelho,coelhos,cobaia,cobaias,chinchila,chinchilas,porquinho', 40)
on conflict (nome) do nothing;

insert into public."Categorias" (nome, ordem) values
  ('Rações', 10), ('Misturas', 20), ('Sementes', 30), ('Petisco', 40),
  ('Cosmético', 50), ('Vitamina', 60), ('Veneno', 70), ('Utensílio', 80)
on conflict (nome) do nothing;

/* --------------------------- leitura pública -------------------------- */

alter table public."Pets" enable row level security;
alter table public."Categorias" enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public."Pets", public."Categorias" to anon, authenticated;

drop policy if exists "leitura_publica_pets" on public."Pets";
create policy "leitura_publica_pets"
  on public."Pets" for select
  to anon, authenticated
  using (true);

drop policy if exists "leitura_publica_categorias" on public."Categorias";
create policy "leitura_publica_categorias"
  on public."Categorias" for select
  to anon, authenticated
  using (true);

/* -------------------------- gravar pets ------------------------------- */

create or replace function public.admin_salvar_pet(
  p_senha    text,
  p_id       bigint,
  p_nome     text,
  p_foto     text,
  p_palavras text,
  p_ordem    integer
)
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  novo  bigint;
  limpo text;
  v_foto text;
  v_palavras text;
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;

  limpo      := btrim(coalesce(p_nome, ''));
  v_foto     := nullif(btrim(coalesce(p_foto, '')), '');
  v_palavras := nullif(btrim(coalesce(p_palavras, '')), '');

  if length(limpo) < 2 then
    raise exception 'Informe o nome do pet.' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public."Pets" (nome, foto, palavras, ordem)
    values (limpo, v_foto, v_palavras, coalesce(p_ordem, 100))
    on conflict (nome) do update
      set foto = excluded.foto,
          palavras = excluded.palavras,
          ordem = excluded.ordem
    returning id into novo;
  else
    update public."Pets"
       set nome = limpo,
           foto = v_foto,
           palavras = v_palavras,
           ordem = coalesce(p_ordem, 100)
     where id = p_id
    returning id into novo;
    if novo is null then
      raise exception 'Pet não encontrado.' using errcode = 'P0002';
    end if;
  end if;

  return novo;
end;
$$;

create or replace function public.admin_excluir_pet(p_senha text, p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  apagou boolean;
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;

  -- tira o pet dos produtos antes de apagar o cadastro
  update public."Produtos"
     set "Pets" = array_remove("Pets", p_id)
   where p_id = any("Pets");

  delete from public."Pets" where id = p_id;
  apagou := found;
  return apagou;
end;
$$;

/* ------------------------ gravar categorias --------------------------- */

create or replace function public.admin_salvar_categoria(
  p_senha text,
  p_id    bigint,
  p_nome  text,
  p_foto  text,
  p_ordem integer
)
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  novo  bigint;
  limpo text;
  velho text;
  v_foto text;
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;

  limpo  := btrim(coalesce(p_nome, ''));
  v_foto := nullif(btrim(coalesce(p_foto, '')), '');

  if length(limpo) < 2 then
    raise exception 'Informe o nome da categoria.' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public."Categorias" (nome, foto, ordem)
    values (limpo, v_foto, coalesce(p_ordem, 100))
    on conflict (nome) do update
      set foto = excluded.foto,
          ordem = excluded.ordem
    returning id into novo;
  else
    select nome into velho from public."Categorias" where id = p_id;
    if velho is null then
      raise exception 'Categoria não encontrada.' using errcode = 'P0002';
    end if;

    update public."Categorias"
       set nome = limpo,
           foto = v_foto,
           ordem = coalesce(p_ordem, 100)
     where id = p_id
    returning id into novo;

    -- renomear a categoria renomeia nos produtos também
    if velho <> limpo then
      update public."Produtos"
         set "Categoria" = limpo
       where btrim(coalesce("Categoria", '')) = btrim(velho);
    end if;
  end if;

  return novo;
end;
$$;

create or replace function public.admin_excluir_categoria(p_senha text, p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  apagou boolean;
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;
  delete from public."Categorias" where id = p_id;
  apagou := found;
  return apagou;
end;
$$;

/* ------------------ produtos com a lista de pets ---------------------- */

create or replace function public.admin_criar_produto(
  p_senha      text,
  p_nome       text,
  p_descricao  text,
  p_preco      numeric,
  p_imagem     text,
  p_quantidade bigint,
  p_categoria  text,
  p_pets       bigint[]
)
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  novo bigint;
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;
  if length(coalesce(p_nome, '')) < 2 then
    raise exception 'Informe o nome do produto.' using errcode = '22023';
  end if;

  begin
    insert into public."Produtos" ("Nome", "Descrição", "Preco", "Imagem", "Quantidade", "Categoria", "Pets")
    values (p_nome, coalesce(p_descricao, ''), coalesce(p_preco, 0), coalesce(p_imagem, ''),
            coalesce(p_quantidade, 0), coalesce(p_categoria, ''), coalesce(p_pets, '{}'::bigint[]))
    returning id_produto into novo;
  exception when unique_violation or not_null_violation then
    select coalesce(max(id_produto), 0) + 1 into novo from public."Produtos";
    insert into public."Produtos" (id_produto, "Nome", "Descrição", "Preco", "Imagem", "Quantidade", "Categoria", "Pets")
    values (novo, p_nome, coalesce(p_descricao, ''), coalesce(p_preco, 0), coalesce(p_imagem, ''),
            coalesce(p_quantidade, 0), coalesce(p_categoria, ''), coalesce(p_pets, '{}'::bigint[]));
  end;

  return novo;
end;
$$;

create or replace function public.admin_atualizar_produto(
  p_senha      text,
  p_id         bigint,
  p_nome       text,
  p_descricao  text,
  p_preco      numeric,
  p_imagem     text,
  p_quantidade bigint,
  p_categoria  text,
  p_pets       bigint[]
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.admin_senha_ok(p_senha) then
    raise exception 'Senha incorreta.' using errcode = '28000';
  end if;
  update public."Produtos"
     set "Nome" = p_nome,
         "Descrição" = coalesce(p_descricao, ''),
         "Preco" = coalesce(p_preco, 0),
         "Imagem" = coalesce(p_imagem, ''),
         "Quantidade" = coalesce(p_quantidade, 0),
         "Categoria" = coalesce(p_categoria, ''),
         "Pets" = coalesce(p_pets, '{}'::bigint[])
   where id_produto = p_id;
  return found;
end;
$$;

grant execute on function public.admin_salvar_pet(text, bigint, text, text, text, integer) to anon, authenticated;
grant execute on function public.admin_excluir_pet(text, bigint) to anon, authenticated;
grant execute on function public.admin_salvar_categoria(text, bigint, text, text, integer) to anon, authenticated;
grant execute on function public.admin_excluir_categoria(text, bigint) to anon, authenticated;
grant execute on function public.admin_criar_produto(text, text, text, numeric, text, bigint, text, bigint[]) to anon, authenticated;
grant execute on function public.admin_atualizar_produto(text, bigint, text, text, numeric, text, bigint, text, bigint[]) to anon, authenticated;
