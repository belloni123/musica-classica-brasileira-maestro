# Ata do projeto e orientação para novos chats

Leia junto com o `CLAUDE.md`. Aqui ficam o mapa do projeto, o que foi decidido com o Thiago e o que ficou pendente. Ao fim de cada conversa longa, acrescente uma seção nova em "Decisões" e atualize "Pendências do Claude".

## Mapa do projeto

| O quê | Onde |
|---|---|
| Site | brasilorquestral.com (Next.js 15, app router). O domínio antigo obras.maestrothiagosantos.com.br continua ativo. |
| Banco | Supabase, projeto `zuurafmoyyjhtshvomey`. RLS e grants por coluna: coluna nova lida pelo site precisa de `grant select (...) to anon, authenticated`. |
| Planilha | `1ppUFSkFjlpehXG3xtXM9dcziFFaI1tRx_CF2c17GS_M`. Abas principais: "Base de Dados" (uma linha por obra, dados a partir da linha 3), "Revisão (planilha × site)", "Compositores" (verbetes, fontes e pendências). |
| Planilha inicial (só consulta) | "Compositores Brasileiros pré-Modernistas" (`1AYs1ihgyi8cgDARrRbuzksxU79vZUNhPDbrPcxC9UYs`): lista de compositores com anos. |
| Deveres de casa do Thiago | Google Doc `1zqmCKavYZUdbYpadKPJ7myL-RSuJZGAmuUUFncU-E5s`. Ler no começo de toda conversa (ver `CLAUDE.md`). |
| Publicação | Coolify, aplicação `y14mhnt5l4w78nflg4uu45i9`. Passo a passo no `CLAUDE.md`. |
| Pendências antigas | `docs/pendencias-thiago.md` (rodadas de 02–03/12). |

## Como trabalhar

- **Fale com o Thiago em português do Brasil, simples.** Ele manda correções em sequência ("calma que tem mais"); aplique cada uma e confirme.
- **Toda correção de dados:** migração em `sql/migrations/<versão>_<nome>.sql` aplicada com `apply_migration`, cópia de segurança antes (`catalog_private.backup_AAAAMMDD_*`), e o arquivo salvo com a **mesma versão** que ficou em `supabase_migrations.schema_migrations`. Depois, a mesma correção na planilha.
- **Publicar só quando o Thiago disser "publique"** (o classificador recusa pedidos vagos como "aplique tudo"). Dados no Supabase entram no ar na hora; mudanças de código só depois da publicação.
- **Merge na main:** os merges são squash, então a branch de trabalho costuma conflitar com a main. Faça merge de `origin/main` e confira se não ficaram marcas de conflito antes de commitar.
- **Rede do ambiente:** já liberados musicabrasilis.org.br, musicabrasilis.com, abmusica.org.br, dicionariompb.com.br (Cravo Albin), artedetodagente.com.br, enciclopedia.itaucultural.org.br e repositórios de teses (USP, Unicamp, Unesp, UFMG, UFRJ, UFPA, UFBA, UFPE, UFRN, UFRGS, UFU, BDTD, SciELO). O segredo do Coolify fica no ambiente Default; não crie outro ambiente.
- **Fontes úteis:** a página https://abmusica.org.br/academicos/ traz as biografias dos patronos e fundadores. Musica Brasilis tem página por compositor em `/pt-br/compositores/<nome-completo-com-hifens>`. Arte de Toda Gente tem API: `/wp-json/wp/v2/autores?per_page=100&page=N`. Para o Cravo Albin, teste `/artista/<slug>/`.

## Convenções de conteúdo

- **Fórmula (padrão Daniels, em português):**
  - vozes e solistas em linhas acima da fórmula ("mezzo-soprano solo", "coro misto (SATB)", "coro feminino (SSCC)");
  - `N[a.b]` = músicos diferentes, `N[a/b]` = mesmo músico dobrando;
  - `timp+N`, com a linha `perc: …` abaixo; o número de partes de percussão indica quantos percussionistas;
  - linhas `fanfarra: …` ou `banda interna: …` também ficam abaixo;
  - instrumentos auxiliares ficam no próprio naipe (`3[1.2.tbn-bx]`, sempre antes da tuba);
  - ordem: hp, depois org/cel, depois cordas.
- **Cordas:** nunca oferecer "com cordas / sem cordas". Obra sem cordas sai da plataforma (`publication_status = 'archived'`).
- **Meio de execução:** a coluna `works.performing_forces` (gatilho) mostra o conjunto completo ("Coro e orquestra sinfônica", "Piano e orquestra sinfônica"). O filtro da busca avançada oferece só os tipos de orquestra (cordas, câmara, sinfônica).
- **Verbete do compositor:** "Sobrenome, Nomes (cidade, data – cidade, data)", pelo último sobrenome, em `composers.entry_name`. Nos cartões das obras continua o nome curto (`display_name`).
- **Duas datas em conflito:** mantêm-se as duas (`birth_date_text` / `death_date_text`). Ordem de consulta: ABM, Cravo Albin, teses (EMB quando citada); conferir no Musica Brasilis e no Arte de Toda Gente. Quando três fontes concordam contra uma, fica a maioria.
- **Texto de compartilhamento do site:** "Brasil Orquestral: um guia de referência para performance de repertório brasileiro para orquestra".

## Decisões

### 03–05/12/2026

- Trombone-baixo antes da tuba; linhas `perc:` sempre abaixo da fórmula. "Usar minha orquestra" aceita "3222-4231-timp+1-str".
- Retiradas da plataforma: *Impressões da Roça* (Braga, sem cordas) e *Elegia nº 4* (Sá Barreto, instrumentação incomum).
- Euclides Fonseca, *Intermedio symphonico*, *Peça symphonica* e *Suite legère*: piano solo, com a observação de que o piano funciona como obbligato.
- Levy, *Variações sobre um tema popular brasileiro*: título em português, orquestração de Miguez, 15 min, link para a página da ABM.
- Entraram: *Sinfonia nº 1* de Meneleu Campos (Musica Brasilis); gravações de *Cauchemar*, da *Sinfonia op. 6* e do *Prometeu* de Miguez, da *Suíte nº 1* de Velásquez e do *Monólogo de Felisberto* (regido pelo Thiago).
- Instrumentação da *Sinfonia op. 6* e do *Prometeu* de Miguez revista pelos prints das partes, com fanfarra na Sinfonia.
- *Hosanna*: coro e orquestra, texto de Jacques d'Avray. *Monólogo de Felisberto*: faz parte de *O Contratador dos Diamantes*, para orquestra de cordas. *Invocação à arte*: coro feminino (SSCC).
- Verbetes dos 27 compositores revistos nas fontes acima; removidos os cadastros duplicados de Miguez, Elias Álvares Lobo e Delgado de Carvalho. A obra publicada de Álvares Lobo estava no cadastro duplicado e foi transferida antes.
- Resolvidos pelo Thiago: Carlos Gomes nasceu em 11/7/1836; Braga morreu em 14/3/1945; Sá Barreto morreu em 2/12/1924; Gama Malcher morreu em 17/1/1921; Castro Lobo nasceu em "8 ou 16 de março de 1794".

### 07–08/12/2026

- Links externos (gravações, material, sites) em azul, sublinhados e com ↗; endereços nas Observações viram links (sugestão de um usuário).
- Corrigida a busca por instrumentação: a visão `catalog_instrumentation_search_works` não tinha `performing_forces`, e toda busca com instrumentação falhava desde 04/12. **Coluna nova pedida pela busca avançada precisa entrar também nessa visão.**
- Busca avançada ganhou o filtro "Com gravação / Sem gravação" (função `works_with_recordings()`; gravação só em CD, sem link, também conta). Campos calculados do PostgREST não servem em `works`, que tem permissão por coluna. A primeira versão pôs o filtro na busca de compositores (substituição de texto no primeiro `await request`); o Felipe corrigiu no #19 e acrescentou `tests/recording-search.test.mjs`. Ao editar `busca-avancada/page.tsx`, confira em qual função a mudança entrou.
- Página inicial: faixa com o número exato de obras publicadas, compositores com obra publicada e gravações (`catalog_counts()`), logo abaixo do vídeo, lida a cada visita.
- Iara (Gama Malcher): link da montagem completa da ópera na coluna X da planilha (obra ainda fora da plataforma).
- **Correções feitas pelo Thiago no painel:** ficam em `revision_history` (campo, valor anterior, valor novo, data). A cada publicação, passar para a planilha o que mudou desde a última conferência.

- **Gravações: preferir Spotify ou YouTube à Naxos** (a Naxos não toca de graça). Em 10/12 as 13 gravações só "CD Naxos" ganharam link do álbum no Spotify; a da *Sinfonia* de Oswald estava errada (o CD 8.574405 não tem Oswald) e foi trocada pela OSB (2009). A Naxos lançou a op. 43 em 2026 (8.574643, Minas Gerais/Mechetti), sem link no Spotify encontrado.
- Texto de apresentação da página inicial passou a ser editável no painel (Textos do site → "Apresentação da página inicial"; parágrafos separados por linha em branco).
- **Relatório de trabalho** (10/12), documento "Brasil Orquestral – Relatório de trabalho" no Claude Docs (https://claude.ai/artifact/D67KUrHHUAiNWQLq5bG1CX). Parte 1, interna: o que mudou e o que depende do Thiago, com contagens (44 obras sem duração, 19 fórmulas a revisar, 9 sem fórmula). Parte 2, externa, para a tese: o processo descrito como operação, com a parte técnica atribuída ao Felipe, **sem mencionar IA, código ou Git**. Ao atualizar, manter essas duas regras.
- **Site fora dos buscadores (10/12, pedido do Thiago):** fase de testes, acesso só por link. Marca `noindex` no `app/layout.tsx` e cabeçalho `X-Robots-Tag` no `next.config.ts`. Não bloquear no robots.txt (o Google precisa ler a marca para tirar o que já indexou). Retirar as duas marcas quando o Thiago liberar o site.
- *Andante expressivo* (Nepomuceno): 5', composto em 1896 (versão para cordas do 2º mov. do Quarteto n. 2), estreado em fev/1902 em Petrópolis; ano corrigido de 1902 para 1896 no site e na planilha (linha 252).
- **Critério de meio de execução (Thiago, 10/12):** orquestra sinfônica = no mínimo madeiras a 2 (2 fl, 2 ob, 2 cl, 2 fg), 2 trompas, 2 trompetes, 2 trombones (tuba pode ser 0), tímpanos e cordas; o que for maior também é sinfônica. Menor que isso, com sopros e/ou percussão = orquestra de câmara. Só cordas = orquestra de cordas. Aplicado em 10/12 às 112 obras publicadas, pela fórmula: 31 passaram de sinfônica para câmara e *A despedida* passou para cordas (cópia em `catalog_private.backup_20261210_formation_review`; coluna G da planilha atualizada). Ficaram em sinfônica, à espera do Thiago, as três obras com "1(pic)" (Levy, *Suite Brésilienne* e *Symphonie*; Oswald, *Sinfonia*). Aplicar o critério a toda obra nova.
- Fórmulas convertidas da planilha para o site em 10/12 (*Vozes Vespertinas*, *La sirinetta*, *Abertura em Ré* CPM 232, *Zemira*, *O triunfo da América*, *Paisagens Tropicais*, *Sinfonia em Sol menor*), com *Dona Sancha* (fórmula do Thiago) e o *Hosanna* ("2 2 [1.2.ci]" lido como "2 3[1.2.ci]"); números da busca refeitos a partir das fórmulas (cópia em `catalog_private.backup_20261210_formulas_conversion`). *La sirinetta* ficou "a revisar" (o "2+1" da planilha virou flautim e corne-inglês). Os 8 compositores sem obra publicada continuam na lista (Thiago, 10/12).
- **Painel: seção "Gravações"** na edição de cada obra (adicionar, alterar link/descrição/ordem, remover), pedida pelo Thiago em 10/12. A descrição aparece ao lado do link no site; não escrever "intérpretes a confirmar" nem textos provisórios ali. O painel não recalcula os números da busca quando a fórmula muda: conferir `work_instrumentation` a cada sincronização com a planilha.

## Pendências do Claude

As dúvidas musicais do Thiago ficam no Google Doc. Aqui ficam só as tarefas técnicas:

1. **Números da busca a partir da fórmula** (passo 5 do plano Daniels, `docs/pendencias-thiago.md` item 9): a tabela `work_instrumentation` ainda é mantida à parte da fórmula.
2. *O Triunfo da América* e *La sirinetta* têm fórmula na planilha, mas não no banco. Sem instrumentação cadastrada também estão *A louca* (Álvares Lobo) e *Vozes Vespertinas* (Fróes); as quatro ficam fora da busca por instrumentação.
3. Compositores sem obra publicada (em 05/12): Damião Barbosa de Araújo, João Gomes de Araújo, Gurjão, Macedo, Carlos de Mesquita, Henrique Alves de Mesquita, Elpídio Pereira e Araújo Vianna. Eles aparecem na lista; confirmar com o Thiago se ficam.
4. Quando o conector Google Docs estiver ativo, passar a editar o doc de deveres de casa direto (hoje só leitura).
