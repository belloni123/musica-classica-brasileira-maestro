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

## Pendências do Claude

As dúvidas musicais do Thiago ficam no Google Doc. Aqui ficam só as tarefas técnicas:

1. **Números da busca a partir da fórmula** (passo 5 do plano Daniels, `docs/pendencias-thiago.md` item 9): a tabela `work_instrumentation` ainda é mantida à parte da fórmula.
2. *O Triunfo da América* e *La sirinetta* têm fórmula na planilha, mas não no banco.
3. Compositores sem obra publicada (em 05/12): Damião Barbosa de Araújo, João Gomes de Araújo, Gurjão, Macedo, Carlos de Mesquita, Henrique Alves de Mesquita, Elpídio Pereira e Araújo Vianna. Eles aparecem na lista; confirmar com o Thiago se ficam.
4. Quando o conector Google Docs estiver ativo, passar a editar o doc de deveres de casa direto (hoje só leitura).

## Editor de Reels (09/12)

- Ferramenta à parte do site: `ferramentas/editor-de-video/index.html`, publicada como página do Claude (https://claude.ai/artifact/P1Q2PEdHAV5BGy6QizefnD, slug `b2373d4e-0b5f-4f87-9be7-4c8f4c2dcece`). Para mudar: edite o arquivo e republique com `publish_files` nesse slug.
- Roda no aparelho do Thiago (WebCodecs + biblioteca mediabunny 1.66.3 do jsdelivr): o vídeo não é enviado, então não há limite de tamanho. Faz gancho no começo, corte de início/fim e de trechos, enquadramento 9:16, 4:5, 1:1 ou original, frase na tela e exportação em MP4 H.264 a 30 fps.
- Próxima etapa combinada: legendas automáticas e sugestão de ganchos pela fala. Precisa de um modelo de transcrição; o huggingface.co está bloqueado na rede do ambiente.
