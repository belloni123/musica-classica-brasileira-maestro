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
