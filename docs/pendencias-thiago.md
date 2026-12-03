# Pendências combinadas com o Thiago (rodada seguinte)

Registradas em 02/12/2026. Ao retomar, leia esta lista, confirme com o Thiago e execute só depois do "terminei".

1. **Busca avançada por compositores.** Se só a seção "Compositor, origem e datas" for usada (nome, estado, região, nascimento, falecimento, gênero), o resultado é uma lista de **compositores**. Se esses campos forem combinados com qualquer campo de obra, o resultado são as **obras** desses compositores.
2. **Página "Editoras e acervos"** vira um índice. Grupos: Editoras (Academia Brasileira de Música, Editora da Osesp…), Portais de partituras (Musica Brasilis, Projeto Sinos/Arte de Toda Gente, Sesc Partituras, IMSLP) e Acervos e bibliotecas. Cada cartão tem logo clicável (nova aba), nome, site por extenso, e-mail e telefone. Sem selos. Contatos e logos vêm do Thiago; não inventar.
3. **Critério "Situação editorial"** na busca avançada, com caixas de marcar: "Material manuscrito", "Material editado (gratuito on-line)" e "Material editado (aluguel ou venda)". Exige um campo novo por obra. As obras atuais podem ser pré-classificadas pela fonte, com conferência do Thiago.
4. **Página "Como ler a instrumentação"** no menu Recursos, substituindo "Abreviaturas". Inclui um exemplo real explicado, os sinais (+, parênteses, intervalos, asterisco) e o glossário das abreviaturas das fórmulas (pic, ci, clb, cfg, tbn bx, cornet, timp, perc, prat, bmb, trg, cx, tamb, hp…). Claude redige; Thiago revisa.
5. **Instrumentação no padrão Daniels** (referência: prints de Mahler, *Das klagende Lied*, e Haydn, *Die Jahreszeiten*):
   - dobramentos claros: `2[1.2/pic]` = o 2º flautista dobra flautim; `3[1.2.pic]` = 3º músico só flautim; "/" = mesmo músico, "." = músicos diferentes;
   - percussão: número de percussionistas no código (`timp+2`) e, abaixo, quais instrumentos (`perc: prat, bmb`);
   - harpa e teclados entre percussão e cordas.
   Algumas fórmulas da planilha ("3(pic)") são ambíguas e precisam de revisão do Thiago.
6. **"Ver instrumentos" na ficha da obra:** não repetir a fórmula na 1ª linha; mostrar em formato abreviado ("2 fl, 2 ob, 2 cl, 2 fg — 4 tpa, 2 tpt, 3 tbn, 1 tba — timp — perc — hp — Cordas"); violino, viola, violoncelo e contrabaixo viram só "Cordas".
7. **Seção "Solista(s) instrumental(is)"** da busca avançada: o Thiago achou a redação estranha (exemplo: piano). Ele vai explicar.
8. **Domínio brasilorquestral.com:** no Supabase (Authentication → URL Configuration), trocar a Site URL para `https://brasilorquestral.com` e incluir `https://brasilorquestral.com/**` nas Redirect URLs. Ativar o OAuth Server para o conector do Claude (caminho `/oauth/autorizar`).

## Acrescentado em 02–03/12/2026

9. **Instrumentação no padrão Daniels: plano combinado com o Thiago** (substitui os itens 5 e 6 acima quanto à ordem de trabalho):
   1. Combinar as regras da nossa versão em português (dobramentos `2[1.2/pic]` × `3[1.2.pic]`, `timp+2` com a linha `perc: …` abaixo, harpa e teclados antes de Cordas).
   2. Converter automaticamente as fórmulas sem ambiguidade, com cópia de segurança.
   3. Marcar as duvidosas (ex.: "3(pic)") como **"a revisar"** e mostrar essa lista no painel.
   4. O Thiago revisa e corrige pelo painel, uma obra por vez. Ao salvar, a marca some.
   5. Fazer os números da busca por instrumentação serem atualizados a partir da fórmula salva, para não corrigir em dois lugares.

   **Situação em 03/12/2026:** os passos 1 a 4 estão no ar. 82 fórmulas da prévia foram gravadas, com cópia em `catalog_private.backup_20261203_daniels`. As outras 22 mantêm a fórmula antiga e aparecem no painel (Obras → "Só fórmulas a revisar") com o motivo: Hosanna (dúvida dos fagotes) e mais 21 em amarelo. O campo "Fórmula de instrumentação" agora está no formulário da obra; ao salvar, a marca some. Também entraram o itálico nos títulos com `*...*` (Fosca, Il Guarany, O Contratador dos Diamantes) e "prato" como padrão. Falta o passo 5.
10. **Login e cadastro (período de testes, sem assinatura):**
    - cadastro livre: o "Ainda não tem acesso? Clique aqui." do aviso de login leva a um cadastro simples;
    - quem se cadastra recebe acesso completo durante os testes;
    - sem login, a busca simples mostra só os títulos; ao clicar, aparece o aviso "Faça login para acessar detalhes. Mais detalhes disponíveis para usuários cadastrados. [Entrar] Ainda não tem acesso? Clique aqui.";
    - na busca avançada sem login, a página de resultados mostra o mesmo aviso;
    - o admin pode bloquear ou cancelar o acesso de qualquer usuário;
    - e-mail de boas-vindas no cadastro, com o texto editável pelo Thiago no painel (exige um serviço de envio de e-mails).
11. **"Atividade dos usuários" no painel:** registrar, por usuário, as obras abertas, as buscas (com quais filtros) e os compositores visitados, e mostrar um relatório por pessoa. O aviso de privacidade fica fora do site, porque o Thiago resolve com um termo da UFRJ.
12. **"Fale conosco":** página com Nome, E-mail e Mensagem. No alto, um texto em português inspirado (não copiado) no do Daniels: convite para comentários, ideias, perguntas e sugestões sobre o conteúdo orquestral, pedindo que o canal seja usado para assuntos ligados às obras. Falta definir com o Thiago para onde vão as mensagens (painel, e-mail ou os dois).
13. **Contexto de produto:** MVP gratuito para captação de contatos; meta de 350 obras catalogadas até 2028; cobrança decidida depois. A página `/planos` está guardada e redireciona para a página inicial.
14. **Fotos de compositores:** o Thiago envia pelo painel. Ideia em aberto: um campo de crédito da imagem abaixo da foto.
15. **Itálico nos títulos:** permitir marcar trechos em itálico nos títulos das obras (ex.: "Cantigas e danças dos negros (de *O Contratador dos Diamantes*)"), para obras que são trechos de óperas, suítes, balés etc. O título dessa obra de Francisco Braga já foi corrigido no catálogo em 03/12, sem o itálico (cópia de segurança em `catalog_private.backup_works_title_20261203`). Padronizar também os outros títulos no formato "Trecho (de *Obra maior*)". Regra do Thiago (03/12): o nome da obra grande vai **sempre em itálico**. Já combinados: "Sinfonia (de *Il Guarany*)" e "Sinfonia (de *Fosca*)".

## Regras da fórmula no padrão Daniels (combinadas em 03/12/2026)

- **Dobramentos:** `2[1.2/pic]` = o 2º músico também toca flautim ("/" = mesmo músico); `3[1.2.ci]` = três músicos, o 3º só toca corne-inglês ("." = músicos diferentes). `2+1(ci)` e `3(2ob,ci)` viram `3[1.2.ci]`.
- **Metais:** o trombone-baixo conta com os trombones (`3+1(tbn bx)` → `4[1.2.3.tbn-bx]`); as cornetas ficam com os trompetes dentro dos colchetes (`4[1.2.cnt.cnt]`); na busca, só os números contam como trompetes.
- **Percussão:** o número depois de `timp+` é a quantidade de partes de percussão cavadas na partitura. A linha `perc:` lista todos os instrumentos de percussão pedidos, com a mesma lógica das madeiras: "." separa partes, "/" junta instrumentos tocados pela mesma parte. Ex.: duas partes, uma de bombo e outra de prato e triângulo → `timp+2` e `perc: bombo, prato/triângulo` (instrumentos por extenso, vírgula entre partes, barra para o mesmo músico). Regras de abreviatura em `docs/abreviaturas-abm.md`.
- **Só cordas:** a fórmula fica apenas `cordas` (a ficha já diz "orquestra de cordas"), a menos que haja sopros opcionais.
- **Ordem, como no Daniels:** solistas, coro, orquestra, cada um numa linha (`violino solo`, `coro SATB`, depois a fórmula; sempre o instrumento primeiro e depois "solo"). A obra recebe também a marca "tem solista"/"tem coro".
- **Colchetes:** divisão dos naipes sempre com `[ ]`, nunca `( )`.
- **Ordem da orquestra:** madeiras — metais — timp/perc — harpa e teclados — cordas; separador sempre `—`.
- **Revisão:** as fórmulas duvidosas foram marcadas na planilha "Brasil Orquestral – base de dados (Claude)", aba "Base de Dados", coluna AI ("Revisão da fórmula – padrão Daniels"), com o motivo de cada uma: 101 linhas. A marca amarela some quando o texto da célula é apagado.
- **Prévia:** aba "Prévia Daniels (site)" da mesma planilha, com a fórmula de hoje e a nova de cada obra do site.
