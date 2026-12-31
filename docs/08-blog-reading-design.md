# Blog — abertura de artigo e índice editorial

## Decisão de composição

O artigo segue a referência Buffer. O título e o resumo abrem a leitura à esquerda, com a capa nítida à direita. A referência TecMundo orienta a transição da imagem para o fundo na parte inferior. A tela de artigo da Hexa mostra como preservar o espaço entre a mídia e o texto. A tela de índice da Hexa orienta a sequência de apresentação curta, destaque com imagem à esquerda e grade de publicações. Manter Inter, cores, navegação e temas do portfólio.

Hoje ArticleOpening empilha imagem de até 900 px, cabeçalho de até 920 px e prosa de até 760 px. As três margens automáticas criam três alinhamentos diferentes. No índice, JournalFeature e LiveBlog mostram PostBackdrop desfocado sem miniatura nítida. As últimas regras de blog-covers.css forçam uma coluna e reservam espaço vazio acima dos textos. A revisão deve substituir essas regras e atualizar também o conteúdo estático de reserva.

## Grade e medidas

Usar a largura útil de .wrap até 1160 px. Aplicar as margens laterais uma só vez. Em uma tela de 1440 px, o retorno, título, resumo, autor, prosa e reações do artigo começam em x = 140 px.

| Tela | Margem mínima | Artigo com capa | Destaque do índice | Arquivo |
| --- | --- | --- | --- | --- |
| 1024 px ou mais | 32 px | Texto 48%, capa 52%, intervalo 48 px | Capa 48%, texto 52%, intervalo 40 px | 3 colunas, 28 px entre elas |
| 900–1023 px | 24 px | Texto 50%, capa 50%, intervalo 28 px | Capa 46%, texto 54%, intervalo 28 px | 2 colunas, intervalo 24 px |
| 640–899 px | 24 px | Texto seguido da capa | Capa seguida do texto | 2 colunas, intervalo 20 px |
| Até 639 px | 20 px ou 16 px até 360 px | Texto seguido da capa | Capa seguida do texto | 1 coluna, intervalo 28 px |

Calcular proporções sobre a largura restante após o intervalo. Usar colunas flexíveis com mínimo zero. Em 1160 px úteis, o artigo terá aproximadamente 534 px de texto e 578 px de mídia.

## Artigo

- Em .article-opening-inner, reservar a primeira linha para o retorno ao blog, com alvo de 44 px. Após 16 px, alinhar o início das duas colunas. Ordenar o conteúdo de ArticleOpening como retorno, título, resumo, autoria e tempo de leitura, capa. Preservar essa sequência no celular e na leitura assistiva.
- Título alinhado à esquerda, sem limite em caracteres, entrelinha 1,1 e peso 650. Usar 40–50 px no desktop, 34–40 px entre 900 e 1023 px e 30–36 px no celular. Deixar títulos extensos crescerem. Resumo a 16 px do título, 19–20 px com entrelinha 1,55 ou 17–18 px no celular. Metadados de 15 px após 16 px. Evitar duplicar o primeiro parágrafo.
- Mostrar a capa inteira com proporção natural, largura disponível, altura máxima de 440 px e raio de 18 px. Em telas menores que 900 px usar margem superior de 20 px e altura máxima de 38svh. Atualizar sizes para a coluna real de até 578 px no desktop e a largura útil quando empilhada. Preservar srcSet e prioridade da imagem principal.
- Estender .article-opening-wash atrás das duas colunas. Concentrar a cor sob a imagem, com desfoque de 24 px e opacidade máxima de 32% na direita e 6% sob o texto. Usar máscara horizontal suave e gradiente vertical de transparente a --background entre 55% e 100% da altura. No celular, concentrar a cor atrás da capa com desfoque de 16 px. Suavizar as bordas, sem moldura ao redor da abertura. Ocultar a cópia decorativa dos leitores de tela.
- Manter 40 px entre a abertura e a prosa, 24 px no celular. Alinhar .article-prose, .post-reactions e .article-next à mesma margem esquerda do título. Usar até 780 px na prosa, corpo 19 px com entrelinha 1,75 e 22 px entre parágrafos. No celular, 17–18 px com entrelinha 1,7 e 18 px entre parágrafos. Permitir imagens e tabelas de até 1000 px, preservando o início da coluna.
- Sem capa ou em falha de rede, remover a mídia, o fundo e sua coluna. Abrir com título de até 900 px e resumo de até 780 px, sempre alinhados à esquerda.

## Índice

1. Reduzir JournalMasthead a uma apresentação horizontal de até 160 px em desktop para títulos usuais, com título de 40–48 px, descrição de 17–18 px e a ilustração de folhas à direita limitada a 140 px de altura. No celular, título de 32 px e ilustração compacta de 72 px ao lado ou oculta se faltar espaço. Deixar a altura crescer com as traduções.
2. Após 32 px, destacar o primeiro post com capa nítida à esquerda e conteúdo à direita. Usar PostCover em proporção natural, até 380 px de altura, raio de 18 px e sem zoom que corte texto. Alinhar verticalmente o texto ao centro da imagem. Exibir tempo de leitura, título de 32–40 px, resumo de 17 px e link de leitura. No celular, título de 25–30 px e 16 px entre imagem e texto. Retirar o preenchimento superior reservado ao desfoque antigo e evitar caixa de vidro envolvendo todo o destaque.
3. Separar o arquivo por 48 px, ou 32 px no celular. Usar título de seção de 26 px e 20 px antes da grade. Cada item com imagem terá miniatura nítida em área 16:9 com ajuste integral, fundo discreto do tema, raio de 14 px, título de 21–24 px e resumo de 16 px com entrelinha 1,55. Manter 12 px entre miniatura e texto e 36 px entre linhas da grade. Distribuir dois posts em duas colunas quando só houver dois.
4. Sem imagem, exibir somente título clicável e resumo alinhados à esquerda, sem símbolo, espaço reservado, metadados ou contagem. Remover a coluna vazia no destaque. Agrupar itens sem capa em linhas compactas separadas por um traço sutil quando uma grade mista criar lacunas. Preservar a ordem cronológica e não repetir o destaque no arquivo.

## Critérios de aceite

- Conferir 320, 390, 768, 900, 1024 e 1440 px, ambos os temas e ampliação de 200%. Em 1440 × 900, o título e a capa aparecem lado a lado e o primeiro parágrafo de um artigo típico começa na primeira tela. No índice, a miniatura e o título do destaque aparecem antes da dobra.
- Testar as rotas de leitura por slug e por parâmetro, conteúdo estático, capas panorâmicas com texto nas bordas, retratos, ausência de capa e URL quebrada. A mídia principal permanece inteira. O gradiente inferior termina sem corte visível.
- Conferir textos longos e diferentes idiomas. Nenhuma rolagem horizontal na página. Código e tabelas podem rolar localmente. Preservar foco visível e links identificáveis por teclado. Garantir contraste mínimo de 4,5:1 em texto comum e 3:1 em títulos grandes sobre fundos claros e escuros.
