# Entregas para os agentes

## Alertas e espaço de trabalho do admin

O admin ocupa a altura dinâmica da viewport. A área principal rola independentemente do menu, mantendo a ação Sair disponível durante a edição. Em telas estreitas, a navegação permanece acima do conteúdo rolável.

O sistema publica notificações com `cmsAlert(mensagem, tipo)`. Um único `CmsAlertObserver` observa o evento no navegador e renderiza os alertas fixos, com fechamento manual e anúncio acessível. Os tipos disponíveis são `success`, `error` e `info`.

O cliente S3 usa endereçamento por caminho para o bucket do Railway. O aceite inclui upload, prévia e publicação no ambiente local, além de verificar gravação e remoção no bucket real durante a entrega.

## Área administrativa editorial

A rota localizada `/{locale}/admin/` usa um shell independente do cabeçalho e rodapé públicos. A autenticação, a verificação Turnstile e as permissões da API continuam obrigatórias. A rota solicita `noindex` aos mecanismos de busca.

O fluxo organiza a listagem de posts, a edição, a publicação e as configurações em uma área de trabalho própria. A biblioteca reutiliza a API de mídia privada. O editor mantém o conteúdo em Markdown e exige confirmação manual das traduções.

O aceite inclui navegação por teclado, estados de carregamento e erro, preservação de alterações não salvas e uso em telas estreitas. A publicação de uma revisão exige `bun run typecheck`, build estático e verificação visual do login e da edição.

Em **Idiomas**, o editor escolhe o idioma original e o destino para gerar uma proposta pela API. O prompt para um agente solicita os outros oito idiomas em uma única resposta JSON, indexada pelos códigos de idioma. Cada valor contém `title`, `description` e `body`. A API autenticada valida o conjunto completo e as referências de mídia antes da confirmação. O editor pode revisar cada idioma do lote ou descartar o lote. O modo manual permite editar os nove idiomas. A confirmação aplica as traduções ao editor e o salvamento do post persiste os dados.

### Administração local no Windows

Execute `./scripts/dev-admin.ps1` na raiz do repositório e, em `apps/web`, execute `bun run dev --port 3050`. Abra `http://localhost:3050/pt-BR/admin/`. O script instala o PostgreSQL portátil em `.local`, cria credenciais aleatórias em `.local/admin-dev.json`, aplica migrações e inicia a API em `127.0.0.1:8088`. Os arquivos de mídia de desenvolvimento ficam em `.local/editorial-media`.

Use `./scripts/dev-admin.ps1 -Stop` para encerrar a API e o banco local. Os dados permanecem disponíveis na próxima inicialização. A web em modo de desenvolvimento usa as chaves de teste oficiais do Turnstile. A API valida o token de teste somente no modo local, escuta em loopback e recusa esse modo no Railway. Em produção, as chaves reais, hostname e action continuam obrigatórios. Consulte a [documentação do Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

Cada entrega começa com requisito e contrato escrito, usa uma branch própria e termina com PR revisável, evidências de teste e passagem de contexto. A integração é sequencial após os contratos. Trabalhos independentes podem rodar em paralelo nos diretórios indicados.

| Ordem | Dono da entrega | Depende de | Evidência exigida |
| --- | --- | --- | --- |
| 0 | Coordenação / docs e assets | — | Projeto, recursos, referências e flags verificados. Revisar identidades e escopo de conteúdo com o dono. |
| 1 | Contratos / contracts e docs | 0 | OpenAPI, exemplos, mapa de rotas, fallback de tradução, envelopes de erro e critérios de cache e auth. Fixtures mínimas por kind. |
| 2A | Web / apps/web | 1 | App Router + Bun + Moduix. Shell desktop/mobile, tema/idioma acessíveis e rotas sobre fixtures. Capturas antes/depois da rolagem e do drawer. |
| 2B | API / apps/api | 1 | Axum e SQLx, schema/migrações, consulta indexada, pagination, smoke PG e alguma falha transitória simulada. |
| 3A | Editorial e mídia / apps/api: módulos editoriais | 2B | Upload autenticado, digest, dedupe, limite dimensional, stripping EXIF, variantes e verificação de assets privados. |
| 3B | Importador / apps/api: módulo import | 2B | CSV sintético de cada categoria, preview e conflito preservando edição, lote repetido, evento de auditoria. |
| 4 | Integração / apps/web e apps/api | 2A, 3A, 3B | Trajetória, posts, notícias e certificados atualizam via API; publish/rollback/revalidação e estados vazios cobertos. |
| 5 | Release / Railway e DNS | 4 | Deploy controlado, cold start e smoke, testes de segurança/falha, aceite visual, Go/No-Go e plano de rollback. |

## Sequência de desenvolvimento local

- No painel editorial de projetos, usar o contrato de blocos em [Dados e mídia](03-conteudo.md#estudos-de-caso-dos-projetos). Validar a prévia com o mesmo componente da rota pública e confirmar que reordenar blocos conserva os links internos e que rascunhos ficam fora da saída pública.

- Preparar Docker Compose local, envs de exemplo sem segredos, fixtures versionadas e comandos de diagnóstico no README. Documentar versões exatas de Bun, Next, Moduix e toolchain Rust escolhidas durante o bootstrap de cada app.
- Aplicar migrações e seed local. Rodar format e clippy/test no Rust, typecheck e build de produção na web, e Playwright para rotas, scroll, menu, troca de idioma, links, 404 e limites de mídia. Os testes de contrato precisam usar a mesma OpenAPI e fixtures.
- Antes do release, executar regressão em tema claro/escuro e teclado, simular API/banco indisponíveis, conferir conteúdo rascunho e informações pessoais na saída estática, rever traduções e confirmar que todo link do portfólio leva a uma rota funcional. Metas iniciais para avaliar no preview: LCP ≤2,5 s, CLS ≤0,1 e INP ≤200 ms, observando ambiente e amostra. Medir cold e warm separadamente e registrar resultados.
- No handoff de cada PR, incluir requisitos R01–R05 afetados, arquivos/contratos alterados, checks executados, hipótese ainda pendente e qual entrega pode começar. Mudanças nos contratos entram antes das alterações que os consomem.

### Entrega TIVO — case study e slide da home

- Registro `tivo` no catálogo e nos slides em primeira posição; CTA público `https://tivo.rydermais.com/?utm_source=wellnas_portfolio`.
- Card usa fundo SVG de rede modular, marca TIVO em PNG e foreground desktop/mobile em WebP transparente. A página de detalhes usa dashboard WebP e mockup demonstrativo.
- Copy do TIVO está preenchido para os nove locales. Imagens geradas a partir da referência de interface enviada; números e workspace nelas são dados ilustrativos.
- Verificação: `bun run typecheck`, `bun run build`, conferir rota `/pt-BR/project/tivo`, carousel e assets em desktop/mobile.
- Auditoria restante de textos hard-coded está separada no commit seguinte desta entrega.

### Revisão visual Liquid Glass Fluent

- Tokens e superfícies compartilhados em `apps/web/app/liquid-glass.css`, carregados pelo layout localizado.
- Mantidos o retrato interativo, os cards 3D, o drawer, o seletor de idioma e a timeline com destaque por rolagem.
- Textos de interface complementares em `apps/web/content/editorial.ts` para os nove idiomas.
- Verificação local com `bun run typecheck` e `bun run build` em `apps/web`. A avaliação visual inclui desktop, mobile e ambos os temas. Conteúdo editorial sem tradução mantém a identificação do idioma original.

### Cobertura dos estudos de caso

Os estudos usam os textos originais e as traduções existentes de TIVO. Para os demais, títulos, parágrafos e descrições de imagens são complementados por `content/project-labels.ts` nos nove idiomas. A identificação `lang` acompanha cada trecho. Termos técnicos e nomes próprios permanecem no original.
