# Reels do Thiago: identidade visual

Formato "rosto + imagens em tela cheia". Vale para todos os episódios. O script `render.py` aplica estas regras; os números ficam no dicionário `ESTILO` no começo dele.

## Princípio

A fala conta a história. A tela mostra imagens reais e escreve só o que o público precisa **ler** para reconhecer depois: nomes em italiano (ou outra língua) de pessoas, obras, personagens e árias. Lugar, data e ideia viram imagem, não letreiro.

## O que vai escrito na tela

| Escreve | Não escreve |
|---|---|
| Nomes de compositores e intérpretes (Puccini, Verdi) | Cidades e datas (Lucca, Pisa, 1858): mostrar a foto |
| Títulos de óperas e árias (*Aida*, *La Bohème*, *Che gelida manina*) | Ato, número, tradução |
| Nomes de personagens (Mimì, Rodolfo) | Ideias e frases de efeito ("reis e deuses") |
| No fim: o nome do produto e "link na bio" | Subtítulos e rótulos explicativos |

## Tipografia

- **Nomes:** Playfair Display (Google Fonts, licença OFL), 96 px em tela 1080×1920.
  - Pessoas e personagens: redondo, peso 600.
  - Obras (óperas, árias): itálico, peso 600.
  - Branco, sombra suave, centralizado a 17% da altura. Sob o nome, um filete dourado (#E8C27A) de 140 × 2 px.
  - Entra em 0,35 s subindo 14 px; sai em 0,25 s.
- **Legendas da fala:** Inter Bold, 52 px, branco com contorno preto de 5 px, a 70% da altura, até 22 caracteres por linha.
- As fontes estão em `fontes/`.

## Imagens

- Só imagens reais: domínio público ou Creative Commons (Wikimedia Commons, Art Institute of Chicago, arquivos históricos). Nada gerado por IA.
- **Vertical:** cobre a tela toda.
- **Horizontal:** inteira na largura, sobre a própria imagem desfocada e escurecida.
- Movimento: aproximação lenta de 7% durante o trecho.
- Entrada: dissolve de 4 quadros. A volta para o rosto é corte seco.
- Créditos: anote a licença de cada imagem no arquivo do episódio. As que pedem crédito (CC BY, CC BY-SA) vão na legenda do post.

## Rosto

- Aparece por **pelo menos 2,5 s** ou não aparece. Nada de relance entre duas imagens. O `render.py` recusa trechos de rosto mais curtos.
- Momentos de rosto: a abertura (gancho), a mensagem principal e o convite final.
- Aproximação de 12 a 15% em alguns trechos de rosto, para dar ritmo.

## Som

- Sincronia: confira se o som está adiantado ou atrasado e corrija antes de montar. Em 23/12, os vídeos do aplicativo de câmera vieram com o som 0,36 a 0,4 s adiantado.
- Limpeza leve de ruído e volume no padrão do Instagram (−14 LUFS).

## Como fazer um episódio novo

1. Sincronizar e limpar o áudio do vídeo bruto.
2. Transcrever palavra a palavra (faster-whisper, modelo `medium`, português).
3. Conferir os fatos históricos da fala.
4. Buscar as imagens e anotar as licenças.
5. Escrever `episodios/<nome>.json` com os trechos (`shots`), os nomes e as correções de grafia (`fix`).
6. Rodar `python3 render.py episodios/<nome>.json saida.mp4`.

## Vídeo horizontal de regência

Para usar em Reel um vídeo de concerto gravado na horizontal:

1. `python3 seguir_regente.py video.mp4 track.json`: acha onde está o regente em cada momento, pela cor da pele na faixa de cima da imagem.
2. `python3 recorte_vertical.py video.mp4 track.json vertical.mp4`: recorta em 9:16 acompanhando o regente, com movimento suave.

Planos gerais de trás da orquestra não servem para o recorte: use só os trechos em que o regente aparece de frente.
