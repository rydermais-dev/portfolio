# Iluminação do retrato e revisão editorial

O retrato mantém o movimento da moldura e a inclinação leve da figura. A luz usa quatro mapas direcionais derivados do mapa de profundidade, combinados por opacidade. O ponto de luz branco acompanha o ponteiro. Os filtros SVG de iluminação deixam de ser recalculados a cada movimento.

O observador compartilhado limita as leituras de geometria a elementos próximos da viewport. A foto usa o mesmo ciclo de atualização das demais interações. A preferência por movimento reduzido desativa o tilt e os mapas direcionais.

Para reconstruir os mapas, executar `bun scripts/build-portrait-light-maps.ts` em `apps/web`. Para medir, iniciar Chromium com CDP na porta 9337 e executar `bun scripts/measure-portrait.ts`. As variáveis opcionais `CDP_URL` e `PORTFOLIO_URL` permitem selecionar o navegador e a página.

## Evidências locais

Em Edge headless com GPU desativada, dois ensaios alternados de 120 movimentos sintéticos em desenvolvimento compararam o commit anterior e a revisão. O tempo médio de tarefas do navegador caiu de 1,66 s para 1,02 s. O percentil 95 dos intervalos entre quadros passou de 33,4 ms para 16,7 ms. A amostra é pequena e não substitui uma medição em dispositivo real com aceleração gráfica.

O designer verificou o botão primário nos dois temas, a iluminação do retrato e a navegação do blog em desktop e celular. As reações exibem estado neutro, todas as opções e foco por teclado. Links textuais incluem título e resumo na área clicável. O código longo quebra no celular.

O texto editorial do resumo de Electron ainda merece revisão no painel de conteúdo. Os dados publicados no banco não foram alterados nesta revisão visual.
