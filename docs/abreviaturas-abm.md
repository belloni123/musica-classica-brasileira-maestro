# Abreviaturas de referência (tabela enviada pelo Thiago em 03/12/2026)

Fonte: lista "Abreviaturas", p. 8 do catálogo em PDF hospedado em promus.musica.ufrj.br, indicada pelo Thiago como a tabela da ABM a seguir nas fórmulas de instrumentação.

| Abrev. | Significado | Abrev. | Significado |
| --- | --- | --- | --- |
| A. | Alto (naipe) | mto. | Maestro |
| ad.lib. | ad libitum | narr. | Narrador |
| afx. | Afoxê | ob. | Oboé |
| ago. | Agogô | op. | Opus |
| atb. | Atabaque | orq. | Orquestra |
| B. | Baixo (naipe) | pand. | Pandeiro |
| btn. | Barítono (solo) | perc. | Percussão |
| bl.mad. | Bloco de madeira | picc. | Piccolo |
| bmb. | Bombo | pno. | Piano |
| bng. | Bongô | pto. | Prato |
| Br. | Barítono (naipe) | qxd. | Queixada |
| brb. | Berimbau | rag. | Raganela |
| bx. | Baixo (solo) | r.r. | Reco-reco |
| cast. | Castanhola | reg. | Regente |
| cbx. | Contrabaixo | req. | Requinta |
| cfg. | Contrafagote | S. | Soprano (naipe) |
| coco | Coco | sax. | Saxofone |
| cl. | Clarineta | sax.alto | Saxofone alto em Mi♭ |
| cl.bx. | Clarineta baixo (clarone) | sax.btn. | Saxofone barítono em Mi♭ |
| cont. | Contralto (solo) | sax.ten. | Saxofone tenor em Si♭ |
| coro fem. | Coro feminino | s.d. | sem data |
| coro inf. | Coro infantil | s.i. | sem informação |
| crot. | Crotales | sin. | Sino |
| cx.cl. | Caixa clara | s.n. | Sem número |
| cxi. | Caxixi | sop. | Soprano solo |
| f.fnd. | Folha de Flandres | sxh. | Saxhorn |
| fg. | Fagote | T. | Tenor (naipe) |
| fl. | Flauta | tamb. | Tambor |
| fl. in G | Flauta em Sol | ten. | Tenor solo |
| fru. | Frusta | tb. | Tuba |
| gza. | Ganzá | tb.cbx. | Tuba contrabaixo em Mi♭ |
| gzo. | Guizo | tbn. | Trombone |
| glock. | Glockenspiel | trg. | Triângulo |
| hp. | Harpa | timp. | Tímpanos |
| M. | Mezzo soprano (naipe) | tpa. | Trompa |
| m.sop. | Mezzo soprano (solo) | tpt. | Trompete |
| t.tam | Tam-tam | vla. | Viola |
| t.tom | Tom-tom | vlc. | Violoncelo |
| vib. | Vibrafone | vln. | Violino |
| xil. | Xilofone | | |

## Como usar nas fórmulas (decidido pelo Thiago em 03/12/2026)

- Na fórmula, as abreviaturas vão **sem o ponto final e em minúsculas**, como no Daniels (ex.: Daniels `2 3[1.2.Eh] 2 2 — 4 2 3 1 — tmp+1 — hp — str`). Abreviaturas compostas usam hífen no lugar do ponto interno: `cl-bx`, `tbn-bx` (ex.: `4[1.2.cl-bx.cl-bx]`). Tímpanos é `timp` e as cordas são `cordas`, tudo em minúsculas.
- **Percussão:** na linha `perc:` os instrumentos vão **pelo nome, sem abreviatura**, porque alguns instrumentos brasileiros seriam difíceis de entender abreviados. Ex.: `perc: bombo, prato/triângulo`.
- **Oficleide e cimbasso:** a parte é tocada pela tuba. Na fórmula, a tuba leva `*` (ex.: `4 2 3 1*`), e as Observações da obra explicam: "*originalmente, parte de oficleide" (ou "de cimbasso").

- **Divisão dos naipes sempre com colchetes `[ ]`, nunca com parênteses.** Ex.: `3[1.2/picc]`, `2[1.picc]`, `4[1.2.cnt.cnt]`. Parênteses das fórmulas antigas são convertidos.
- **Cornetas:** ficam na coluna dos trompetes, dentro dos colchetes: `4[1.2.cnt.cnt]` (2 trompetes e 2 cornetas). Na busca, só os números contam como trompetes.
- **Solistas e coro, como no Daniels:** linhas próprias acima da fórmula, nesta ordem: solistas, coro, orquestra. O solista vai por extenso, **instrumento primeiro e depois "solo"**: `violino solo`, `piano solo`; o coro, como `coro SATB`. A obra também recebe a marca "tem solista" ou "tem coro". Ex.:
  ```
  piano solo
  2[1.picc] 2 2 2 — 2 2 0 0 — timp — cordas
  ```
- **Divisão das cordas**, quando importa, vai nas Observações, com as abreviaturas da ABM sem ponto: `cordas = vln 1.2.3, vla, vlc 1.2, cbx`.

## De-para das fórmulas atuais

| Hoje | Nova |
| --- | --- |
| pic | picc |
| timp, tmp, tp | timp |
| str, Cordas | cordas |
| clb, cln | cl-bx |
| cfg | cfg |
| ci | ci |
| cornet | cnt |
| tbn bx | tbn-bx |
| ofc, cimbasso | tuba com `*` + observação |
| cel | cel |
| org | org |
| harmonium | harm |
| pf, pno | pno |
| bomb, bmb, gran cassa | bombo (por extenso, na linha perc) |
| prat, prats | prato |
| trg, trgl | triângulo |
| cx, cx cl | caixa clara |
| tamb | tambor |
| tbr | tamborim |
