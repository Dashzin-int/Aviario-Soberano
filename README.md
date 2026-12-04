# Aviário Soberano

Vitrine do Aviário Soberano: três destaques, catálogo por categoria (rações,
gaiolas, combos e acessórios), busca e pedido fechado pelo WhatsApp. Produtos e
variações vêm do Supabase (tabelas `Produtos` e `variacoes_de_produtos`), e o
painel `/admin` entra com uma senha. A publishable key é a única credencial no
navegador; a senha é conferida e o CRUD é liberado por funções `security definer`
no banco.

```sh
bun install
bun run dev        # http://localhost:5306
bun run typecheck
bun run build
```

## O que está no site

| Página | Rota |
| --- | --- |
| Home com os 3 destaques, categorias e como comprar | `/` |
| Catálogo com busca, categorias e ordenação | `/shop` |
| Produto com especificações e “Pedir no WhatsApp” | `/product/:slug` |
| Contato, endereço, horário e formulário | `/contact` |
| História da loja | `/about` |

## Loja

| | |
| --- | --- |
| Endereço | Rua Ascendino Pessoa Maciel, 269 — Vila Garcia, Paranaguá/PR |
| Horário | Seg a sex, das 9h às 12h e das 13h30 às 18h |
| Aberta desde | 25 de março de 2026 |
| WhatsApp | (41) 99576-9499 |
| E-mail | contato@aviariosoberano.com.br |
| Instagram | [@aviariosoberano](https://www.instagram.com/aviariosoberano) |
| Facebook | [Aviário Soberano](https://www.facebook.com/share/1ADLM3hc3w/) |

Endereço, horário, data de abertura e redes ficam em `brand`
(`src/content.ts`) e aparecem na home, na página da loja, no contato e no
rodapé. A foto da loja é `public/images/about-aviario.jpg`, apontada por
`PHOTOS.store` — troque o arquivo (ou o caminho) para usar outra imagem. O
logo fica em `public/images/logo-aviario.jpg` (arte completa, usada no rodapé e
como favicon) e `public/images/logo-mark.jpg` (recorte das silhuetas, usado no
cabeçalho), apontados por `PHOTOS.logo` e `PHOTOS.logoMark`.

## Catálogo (Supabase)

O catálogo é lido direto do Supabase a cada abertura, no foco da aba e a cada
10 s. A conexão fica em `src/lib/supabase.ts` (URL + publishable key pública) e
todo o acesso ao banco em `src/lib/supabase-catalog.ts`.

| Tabela | Colunas usadas |
| --- | --- |
| `Produtos` | `id_produto`, `Nome`, `Descrição`, `Preco`, `Imagem`, `Quantidade`, `Categoria` |
| `variacoes_de_produtos` | `id`, `id_produto`, `Peso`, `Preco`, `Quantidade` |

As variações de um produto são as linhas cujo `id_produto` bate com o produto;
cada uma vira um tamanho no site ("Peso 1", "Peso 500"…). Sem variações, o site
usa o `Preco` do produto como "1 unidade". Os três primeiros produtos do banco
(por `id_produto`) ocupam os destaques da home. A descrição também gera o resumo
curto dos cards.

`src/content.ts` continua guardando textos, categorias, contatos e o desenho
padrão de cada categoria (`ProductArt.tsx`), usado quando o produto não tem
`Imagem`.

As fotos de produto são SVGs gerados em `src/components/ProductArt.tsx`
(saco de ração, gaiola, combo, comedouro e brinquedo). Produtos com `Imagem`
mostram a foto; sem ela, entra o SVG da categoria.

## WhatsApp

O número fica em um lugar só: `brand.whatsapp` em `src/content.ts`, em formato
internacional e só dígitos (`55` + DDD + número). Os links são montados em
`src/lib/whatsapp.ts`:

- botão fixo no canto da tela;
- “Pedir no WhatsApp” na página do produto, com nome, tamanho e preço;
- envio da sacola inteira com quantidades e total estimado.

## Banco de dados

O catálogo, as fotos e a sessão do admin ficam no próprio site, sem conta em
serviço nenhum de fora:

| Onde | O que guarda | Binding |
| --- | --- | --- |
| D1 (SQLite) | produtos, preços, tamanhos, destaques e sessões do admin | `DB` |
| R2 | fotos dos produtos enviadas pelo painel | `FILES` |

Tudo passa pelo Worker (`src/worker/index.ts`): a API do catálogo, o envio e a
entrega das fotos, o login e o formulário de contato. Na primeira visita o
banco é criado e recebe os 16 itens de exemplo; a partir daí ele manda.

Como o catálogo vem do banco, **qualquer aparelho mostra a mesma coisa**: a
página relê o catálogo ao abrir, ao voltar o foco e a cada 10 segundos, e o
painel relê na hora depois de cada alteração. Uma mudança feita no celular
aparece no computador sem recarregar a página. Toda escrita do painel é
confirmada pelo servidor: se falhar, o aviso aparece no painel e o catálogo é
relido — o site nunca fica mostrando uma alteração que só existe naquele
navegador.

### Rotas da API

| Rota | Quem pode | O que faz |
| --- | --- | --- |
| `GET /api/catalog` | todos | legado: lista o catálogo do D1 (o site usa o Supabase) |
| `POST /api/catalog` | admin Freebuff | legado: grava no D1 |
| `DELETE /api/catalog/:slug` | admin Freebuff | legado: exclui do D1 |
| `POST /api/photos` | admin Freebuff | legado: envia a foto (WebP, até 5 MB) |
| `GET /api/photos/:key` | todos | entrega a foto |
| `GET /api/auth/me` | todos | legado: sessão Freebuff do Worker |
| `/auth/freebuff/*` | — | legado: login Freebuff do Worker |
| `GET /api/health` | todos | 200 `{ ok: true }` |
| `POST /api/contact` | todos | 201 `{ ticket }` ou 400/422 |

## Área administrativa

O link discreto **Admin** fica no rodapé e leva a `/admin`. A entrada é uma
**senha única**, conferida no próprio banco (função `admin_entrar`). A senha
**inicial é `12345678`** e fica salva em hash bcrypt na tabela privada
`admin_config`; o botão **Trocar senha** grava a nova senha no Supabase e ela
passa a valer em todos os aparelhos. A senha fica só na sessão da aba
(`sessionStorage`): fechou a aba, pede de novo.

O painel lê e grava direto nas duas tabelas: cadastra, edita e exclui produtos
(nome, descrição, preço, imagem por URL, quantidade e categoria) e gerencia as
variações de cada produto (peso, preço e quantidade). A home usa os três
primeiros produtos como destaques.

**Banco:** rode `supabase/admin-senha.sql` uma vez no SQL Editor do Supabase.
Ele cria a tabela da senha, define `12345678`, cria as funções de login, troca
de senha e CRUD (todas `security definer`, com a senha verificada dentro do
banco) e libera a leitura pública do catálogo. Sem esse arquivo o painel avisa
que as funções ainda não existem. A publishable key não dá privilégio nenhum
por si só, e INSERT/UPDATE/DELETE anônimo continua recusado pelo RLS.

O `supabase/rls-policies.sql` só repete a leitura pública (útil para recriar as
políticas) e remove as políticas de escrita do login antigo. Os dois arquivos
podem ser rodados em qualquer ordem, quantas vezes quiser.

## O que este template não tem

Review/avaliações, quiz de rotina e checkout foram removidos de propósito.
O pedido é fechado na conversa do WhatsApp.

## Persistência

| Dado | Onde fica |
| --- | --- |
| Catálogo (produtos e variações) | Supabase `Produtos` + `variacoes_de_produtos`; relido ao abrir, no foco e a cada 10 s |
| Senha do admin | hash bcrypt em `admin_config`; a senha aberta fica só no `sessionStorage` da aba |
| Sacola | `localStorage` `aviario-bag` |

## Deploy

- **Freebuff Sites:** `bun run build` e publique `dist/client` +
  `dist/skincare_shop/index.js`, como o `deploy.json` descreve. O D1 (`DB`) e o
  R2 (`FILES`) são criados no painel do site e ligados no deploy.
- **Netlify / hospedagem só de arquivos estáticos:** não serve para esta
  versão — o catálogo, as fotos e o login dependem do Worker.

## Worker

As rotas `/api/*` estão na tabela de rotas da API, acima. Qualquer outra rota
`/api/*` responde 404 em JSON; o resto é servido pelo app (SPA).

O contato é demonstrativo: nenhum e-mail é enviado.
