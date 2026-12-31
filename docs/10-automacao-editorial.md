# Automação editorial com Gemini

Em **Configurações** no admin, cadastre uma chave Gemini. A API armazena a chave criptografada com a chave de criptografia do admin e nunca a devolve ao navegador. Substitua a chave se ela tiver sido compartilhada publicamente.

Configure o identificador do modelo disponível no seu projeto Google, o intervalo mínimo e máximo em horas, os temas e o limite diário de chamadas. A automação começa desativada. Cada execução escolhe um intervalo inteiro aleatório dentro da faixa e registra a próxima data no PostgreSQL. O cron verifica a cada hora em UTC, portanto a execução pode ocorrer até aproximadamente uma hora depois do horário escolhido, além de atrasos da plataforma.

A geração cria um rascunho em português. A opção de tradução solicita os outros idiomas em um lote. A publicação automática exige uma opção explícita e uma geração completa. Se a tradução falhar, o conteúdo original permanece como rascunho. Cada tentativa de chamada automática consome uma unidade do limite diário local, contado em UTC. As cotas e custos do Google continuam sujeitos à conta e ao modelo. Traduções iniciadas manualmente seguem as cotas do provedor.

O botão **Gerar exemplo agora** usa a configuração salva e cria um rascunho para prévia e edição, inclusive quando a automação está desativada. A ação respeita o limite diário e nunca publica automaticamente. A geração manual e a agendada compartilham uma trava para evitar disparos simultâneos.

O prompt solicita parágrafos, títulos, listas e blocos de código em Markdown. O editor e a leitura recuperam a estrutura de textos colados em uma linha quando há pelo menos duas seções numeradas em negrito. Markdown já estruturado e prosa comum são preservados. A recuperação não altera os registros existentes no banco até que o editor salve uma revisão.

O serviço privado `editorial-tick` executa o cron e chama a API pela rede interna. A API exige `EDITORIAL_TICK_SECRET`, compartilhado apenas com o serviço de cron, e impede execuções simultâneas para o mesmo horário. O serviço encerra após a chamada. A configuração de infraestrutura está em `.railway/railway.ts`, com propriedade limitada ao serviço de automação. Instale as dependências com `bun install --cwd .railway` e revise `railway config plan --file .railway/railway.ts` antes de aplicar. Nunca inclua segredos no repositório.

Para desenvolvimento, a API aceita `--editorial-worker` com `DATABASE_URL` e a chave de criptografia do admin configurados. O comando verifica a data e encerra. O teste do provedor exige uma chave válida cadastrada no painel.

Referências oficiais

- [Gemini Interactions](https://ai.google.dev/gemini-api/docs/interactions)
- [Limites da API Gemini](https://ai.google.dev/gemini-api/docs/rate-limits)
- [Cron no Railway](https://docs.railway.com/cron-jobs)
