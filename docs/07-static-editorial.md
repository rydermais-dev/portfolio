# Website estático e gestão editorial

## Capas e reações

O editor aceita capas por upload, área de transferência ou seleção de imagens da biblioteca e do próprio post. Os cards usam capas 3:2 e ilustrações vetoriais decorativas quando a capa está ausente ou indisponível. A abertura do artigo usa uma cópia desfocada da capa real como fundo. A API valida a referência da mídia e mantém o vínculo com o post para preservar arquivos publicados.

Cada navegador recebe um identificador aleatório persistido no armazenamento local. O banco mantém uma reação por identificador e notícia. O leitor pode trocar sua reação na página do artigo. Todos os cards mostram até três ícones das reações mais frequentes e o total, inclusive zero. A bandeja se ancora no centro do botão e se ajusta nas bordas da viewport. O controle no artigo não tem caixa externa. Limpar o armazenamento ou usar outro navegador gera uma nova identificação.

A bandeja de reações abre ao passar o mouse, clicar ou tocar. O toque prolongado permite deslizar até uma reação e soltar para selecionar. A interface oferece Gostei, Amei, Genial, Útil, Inspirador, Empolgante, Divertido, Surpreendente e Curioso. A abertura e o fechamento usam escala e opacidade, respeitando a preferência por movimento reduzido. Em telas estreitas, a bandeja distribui as opções em linhas com alvos de toque de 44 px. Reações anteriores continuam preservadas no banco. Aplicar a migração 0008 e atualizar a API antes de publicar o novo frontend.

O resumo agrupa até três ícones coloridos e exibe o total ao lado do botão. A legenda da opção ativa aparece acima da bandeja. Em zoom elevado, a grade redistribui as opções em mais linhas para preservar os alvos de toque. A revisão visual cobre os temas claro e escuro, teclado, toque e larguras estreitas. As gravações de teste devem ser simuladas para preservar as reações publicadas.

As ilustrações ficam em `apps/web/public/images/reactions`, com `viewBox` quadrado de 32 unidades e fundo transparente. A bandeja e o resumo reutilizam os mesmos SVGs. As sete expressões usam rostos dourados com detalhes próprios. Like e Love mantêm seus símbolos sobre círculos coloridos pelo CSS. O navegador pré-carrega as ilustrações ao abrir um artigo.

O voto exige validação do Turnstile no servidor com a ação `post_reaction`, além de limites por endereço e globais. Configure um widget Cloudflare no modo Managed para permitir interação quando solicitada. O build usa `NEXT_PUBLIC_REACTIONS_TURNSTILE_SITE_KEY`, com alternativa para a chave pública do login. A API usa `REACTIONS_TURNSTILE_SECRET_KEY`, com alternativa para `TURNSTILE_SECRET_KEY`, e valida `TURNSTILE_HOSTNAME`. As chaves pública e secreta devem pertencer ao mesmo widget.

O frontend usa `output: 'export'` e gera `out/` com páginas por idioma. O Railway Website detecta a exportação Next e publica os arquivos na borda. A página inicial escolhe o idioma pelo cookie ou pelas preferências do navegador. Regras de `_redirects` encaminham caminhos sem idioma à página de seleção. Rotas desconhecidas recebem 404.

O serviço Rust mantém os posts no Postgres. A API pública entrega somente posts publicados e um snapshot JSON de notícias. O snapshot é atualizado sob demanda a cada 15 minutos e conserva a última resposta válida quando possível. O frontend usa cache local de posts por cinco minutos e o JSON exportado como alternativa para notícias. O build pode atualizar o snapshot com `NEWS_SNAPSHOT_URL`.

O nome do footer abre o acesso editorial após três cliques rápidos em “do”, exclusivamente na página de blog. A rota editorial exige autenticação na API. Sessões têm duração de uma hora e são armazenadas como hashes. Credenciais são configuradas em `ADMIN_USERNAME` e `ADMIN_PASSWORD` no serviço da API. `ADMIN_ENCRYPTION_KEY` contém uma chave hexadecimal de 32 bytes para criptografar o token DeepSeek no banco. Preserve a chave em backup seguro para recuperar tokens após restauração.

O login usa Cloudflare Turnstile no domínio `portfolio.rydermais.com`. A API valida cada token no Siteverify, incluindo hostname e ação. Falhas de configuração ou comunicação impedem o login. O limite é de 10 tentativas por IP e 300 no total por janela de 10 minutos. O IP vem de `X-Real-IP` fornecido pela borda do Railway e é armazenado como hash com chave. Configure `TURNSTILE_SECRET_KEY` e `TURNSTILE_HOSTNAME` na API e `NEXT_PUBLIC_TURNSTILE_SITE_KEY` no build do Website. A chave secreta nunca deve entrar no frontend.

O destaque do blog compartilha o mesmo componente visual para conteúdo estático e posts da API. Os itens do arquivo usam uma coluna própria quando não há data.

O painel permite criar rascunhos, editar e publicar posts e revisar traduções. A tradução envia o conteúdo à DeepSeek apenas após a ação do editor. O resultado pode ser editado e exige confirmação antes de salvar. O token nunca é retornado ao navegador.

`NEXT_PUBLIC_CONTENT_API` aponta para o endereço HTTPS da API durante o build estático. Mudanças de configuração exigem novo build. A API precisa de `DATABASE_URL` e aplica as migrações na inicialização. A importação inicial dos artigos existentes não sobrescreve edições posteriores.

O domínio personalizado precisa ser associado ao Website e ter seu DNS atualizado quando houver acesso à zona. Preserve o serviço anterior até confirmar o certificado e o retorno das rotas públicas.
