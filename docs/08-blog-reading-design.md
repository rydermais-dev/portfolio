# Leitura do blog

## Diagnóstico e direção

Em LiveArticle, a capa aparece depois do cabeçalho. O limite de 68ch em .journal-article também restringe a capa e o título, que ainda recebe max-width de 24ch. A divisão entre cabeçalho e imagem afasta o texto da abertura. Separar as larguras da abertura, da mídia e da prosa libera espaço sem criar linhas longas.

Da referência TecMundo, usar a transição gradual da imagem para a área de texto. Das duas telas Hexa, aproveitar a mídia ampla e os intervalos entre blocos. Da Buffer, manter título, resumo e metadados em ordem de leitura. Preservar Inter e a paleta do portfólio. A ilustração de folhas pertence ao índice do blog.

## Abertura do artigo

- Usar a largura disponível de .wrap até 1160 px. Manter o link de retorno ao blog acessível, com alvo de 44 px e distância mínima de 24 px da navegação. Remover a linha inferior do cabeçalho.
- Quando houver cover_url, posicionar uma cópia decorativa da própria capa no topo da abertura, atrás da composição. Preencher a faixa com object-fit cover, desfoque de 24 px no desktop ou 16 px no celular e extensão de 40 px além das bordas para evitar halos. Recortar apenas essa camada, ignorada pelo leitor de tela.
- Sobre o desfoque, aplicar gradiente vertical com a cor de --background. Começar com 15% de opacidade no alto, chegar a 45% em 45% da faixa, 92% em 75% e 100% no rodapé. O título começa na região de alta opacidade. Manter o gradiente visível nas laterais e abaixo da capa. Permitir que títulos longos cresçam sobre o fundo sólido.
- Exibir a imagem principal nítida, centralizada na parte superior, em proporção natural, com object-fit contain. Preservar todas as bordas de imagens com tipografia. Reutilizar o arquivo responsivo de PostCover para o fundo e a imagem, com prioridade de carregamento para a capa. Evitar uma segunda imagem após o título.
- Abaixo da imagem, alinhar à esquerda título, resumo quando disponível, autor e tempo de leitura. Separar título e resumo por 16 px e metadados e corpo por 32 px. Omitir resumo duplicado no primeiro parágrafo.
- Sem capa ou em falha de carregamento, retirar a faixa, o espaço reservado e o desfoque. Exibir o título 20 px após o retorno ao blog. Preservar o mesmo alinhamento do texto, sem ícone genérico.

## Medidas propostas

| Elemento | Desktop a partir de 1024 px | Celular até 700 px |
| --- | --- | --- |
| Margens laterais | 32 px no mínimo até centralizar | 16 px até 360 px, depois 20 px |
| Capa nítida | Até 900 px de largura e 440 px de altura | Toda a largura útil, até 32svh de altura |
| Faixa desfocada | Altura da imagem mais 144 px | Altura da imagem mais 96 px |
| Título | Até 920 px, 44–56 px, entrelinha 1,12 | 30–36 px, entrelinha 1,16 |
| Resumo | Até 760 px, 21 px, entrelinha 1,55 | 18 px, entrelinha 1,55 |
| Corpo | Até 760 px, 19 px, entrelinha 1,75 | Toda a largura útil, 17–18 px, entrelinha 1,7 |
| Parágrafos | 22 px entre blocos | 18 px entre blocos |
| Subtítulos | 30 px, 44 px acima, 16 px abaixo | 24 px, 32 px acima, 12 px abaixo |

Entre 701 e 1023 px, usar margens de 24 px, corpo de 18 px e título fluido de 36 a 44 px. Contar a margem de .wrap uma única vez. Aplicar os limites ao conteúdo interno e deixar a altura crescer com o texto. Manter reações e recomendações alinhadas à prosa.

## Legibilidade e validação

- Usar --ink para títulos e corpo, --muted para metadados e --accent nos links sublinhados. O gradiente termina no fundo do tema ativo. Verificar contraste de pelo menos 4,5:1 para texto normal e 3:1 para títulos grandes nos dois temas, inclusive com capas muito claras ou escuras.
- Preservar listas, citações, tabelas e blocos de código do Markdown. Se a prosa ganhar um contêiner, atualizar os seletores de filhos diretos de .journal-article. Permitir rolagem horizontal somente em tabelas e código. Manter imagens do corpo proporcionais e seus textos alternativos.
- Verificar a rota de leitura por parâmetro e o artigo por slug, incluindo o conteúdo estático de reserva. Testar 320, 390, 768, 1024 e 1440 px, ampliação de 200%, título longo em português e tradução extensa. Conferir capas panorâmicas com letras nas bordas, retratos, ausência de imagem e erro de rede.
- Aceitar quando a capa permanecer inteira, o desfoque for visível no topo, a transição inferior desaparecer no fundo sem linha de corte, o título couber sem truncamento e a página ficar livre de rolagem horizontal.
