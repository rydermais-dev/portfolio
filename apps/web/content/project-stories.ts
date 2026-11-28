import type { Locale } from './index';

export type EditorialText = Readonly<Partial<Record<Locale, string>> & { 'pt-BR': string }>;

type StoryImage = {
  id: string;
  src: string;
  alt: EditorialText;
  caption?: EditorialText;
};

type BlockHeading = { id: string; title: EditorialText };

export type ProjectBlock =
  | (BlockHeading & { type: 'text'; paragraphs: EditorialText[] })
  | (BlockHeading & { type: 'feature'; paragraphs: EditorialText[]; image: StoryImage })
  | (BlockHeading & { type: 'gallery'; images: StoryImage[] });

export type ProjectStory = {
  category: EditorialText;
  summary?: EditorialText;
  coverOverlay?: string;
  accent: `#${string}`;
  focus: string[];
  blocks: ProjectBlock[];
};

const text = (pt: string, en: string): EditorialText => ({ 'pt-BR': pt, en });
const context = (pt: string, en: string): ProjectBlock => ({
  id: 'context', type: 'text', title: text('O ponto de partida', 'The starting point'), paragraphs: [text(pt, en)],
});
const approach = (title: EditorialText, pt: string, en: string): ProjectBlock => ({
  id: 'approach', type: 'text', title, paragraphs: [text(pt, en)],
});
const tivoText = (ptBR: string, ptPT: string, en: string, es: string, de: string, fr: string, ja: string, ko: string, ru: string): EditorialText => ({
  'pt-BR': ptBR, 'pt-PT': ptPT, en, es, de, fr, 'ja-JP': ja, ko, ru,
});

export const projectStories: Partial<Record<string, ProjectStory>> = {
  tivo: {
    summary: tivoText(
      'O Tivo reúne compras, vendas e comunicação de equipe em uma central de operações. Este estudo explora como a identidade Moduix pode dar forma a uma interface modular, consistente e pronta para crescer junto com o trabalho.',
      'O Tivo reúne compras, vendas e comunicação de equipa numa central de operações. Este estudo explora como a identidade Moduix pode dar forma a uma interface modular, consistente e preparada para acompanhar o crescimento do trabalho.',
      'Tivo brings purchasing, sales, and team communication into one operations workspace. This study explores how the Moduix identity can shape a modular, consistent interface that grows with the work.',
      'Tivo reúne compras, ventas y comunicación de equipo en un espacio operativo. Este estudio explora cómo la identidad Moduix puede dar forma a una interfaz modular y coherente, preparada para crecer junto con el trabajo.',
      'Tivo bündelt Einkauf, Vertrieb und Teamkommunikation in einem Arbeitsbereich. Diese Studie zeigt, wie die Moduix-Identität eine modulare, konsistente Oberfläche prägen kann, die mit den Arbeitsabläufen wächst.',
      'Tivo réunit achats, ventes et communication d’équipe dans un même espace opérationnel. Cette étude explore comment l’identité Moduix peut donner forme à une interface modulaire et cohérente, pensée pour évoluer avec les usages.',
      'Tivoは購買、営業、チーム内のコミュニケーションを一つの業務スペースにまとめます。この事例では、Moduixのアイデンティティを生かし、業務の成長に合わせて拡張できる一貫したモジュラー型インターフェースを探ります。',
      'Tivo는 구매, 영업, 팀 커뮤니케이션을 하나의 운영 공간에 모읍니다. 이 사례에서는 Moduix 아이덴티티를 바탕으로 업무와 함께 확장할 수 있는 일관된 모듈형 인터페이스를 살펴봅니다.',
      'Tivo объединяет закупки, продажи и общение команды в одном рабочем пространстве. В этом проекте исследуется, как айдентика Moduix помогает создать модульный и целостный интерфейс, который развивается вместе с рабочими процессами.',
    ),
    accent: '#4DB7AC',
    category: tivoText('Interface de produto · Moduix', 'Interface de produto · Moduix', 'Product interface · Moduix', 'Interfaz de producto · Moduix', 'Produktinterface · Moduix', 'Interface produit · Moduix', 'プロダクトインターフェース · Moduix', '제품 인터페이스 · Moduix', 'Интерфейс продукта · Moduix'),
    focus: ['Moduix', 'Design system', 'Multiempresa'],
    blocks: [
      {
        id: 'workspace', type: 'feature',
        title: tivoText('Um espaço para acompanhar o trabalho', 'Um espaço para acompanhar o trabalho', 'One place to follow the work', 'Un espacio para seguir el trabajo', 'Ein Ort für den Überblick über die Arbeit', 'Un espace pour suivre le travail', '業務の流れを見渡せるワークスペース', '업무 흐름을 한눈에 보는 공간', 'Пространство, где виден ход работы'),
        paragraphs: [tivoText(
          'O painel demonstrativo organiza solicitações de compra, oportunidades de venda e atualizações da equipe em módulos próximos. A leitura começa pelo que está em andamento e mantém o contexto acessível sem transformar tudo em uma única lista.',
          'O painel demonstrativo organiza pedidos de compra, oportunidades de venda e atualizações da equipa em módulos próximos. A leitura começa pelo que está em curso e mantém o contexto acessível sem transformar tudo numa única lista.',
          'The illustrative dashboard brings purchase requests, sales opportunities, and team updates into nearby modules. It starts with work in progress and keeps context close without turning everything into one long list.',
          'El panel ilustrativo reúne solicitudes de compra, oportunidades de venta y novedades del equipo en módulos cercanos. Prioriza el trabajo en curso y mantiene el contexto a mano sin convertirlo todo en una sola lista.',
          'Das illustrative Dashboard ordnet Einkaufsanfragen, Verkaufschancen und Team-Updates in benachbarten Modulen. Laufende Aufgaben stehen im Vordergrund, während ihr Kontext erhalten bleibt.',
          'Le tableau de bord illustratif rassemble demandes d’achat, opportunités commerciales et actualités de l’équipe dans des modules voisins. Il met en avant le travail en cours tout en gardant son contexte visible.',
          'このダッシュボードのコンセプトでは、購買依頼、営業機会、チームの更新情報を近接するモジュールに整理します。進行中の仕事を起点に、情報を単一の長いリストへ押し込まず、文脈も保ちます。',
          '이 대시보드 콘셉트는 구매 요청, 영업 기회, 팀 업데이트를 가까운 모듈로 구성합니다. 진행 중인 업무를 중심에 두고 모든 정보를 긴 목록 하나로 합치지 않으면서 맥락을 유지합니다.',
          'В демонстрационной панели заявки на закупку, возможности продаж и обновления команды собраны в соседних модулях. В центре внимания — текущая работа и её контекст, а не единый длинный список.',
        )],
        image: {
          id: 'tivo-workspace', src: '/images/project-covers/tivo-dashboard.webp',
          alt: tivoText('Painel conceitual do Tivo com solicitações de compra, oportunidades de venda e atividade da equipe.', 'Painel conceptual do Tivo com pedidos de compra, oportunidades de venda e atividade da equipa.', 'Tivo concept dashboard with purchase requests, sales opportunities, and team activity.', 'Panel conceptual de Tivo con solicitudes de compra, oportunidades de venta y actividad del equipo.', 'Konzeptionelles Tivo-Dashboard mit Einkaufsanfragen, Verkaufschancen und Teamaktivität.', 'Tableau de bord conceptuel de Tivo avec demandes d’achat, opportunités commerciales et activité de l’équipe.', '購買依頼、営業機会、チームの活動を表示するTivoのダッシュボードコンセプト。', '구매 요청, 영업 기회, 팀 활동을 보여 주는 Tivo 대시보드 콘셉트.', 'Концепция панели Tivo с заявками на закупку, возможностями продаж и активностью команды.'),
          caption: tivoText('Conceito de interface para o espaço de operações.', 'Conceito de interface para o espaço de operações.', 'Interface concept for the operations workspace.', 'Concepto de interfaz para el espacio operativo.', 'Interfacekonzept für den Arbeitsbereich.', 'Concept d’interface pour l’espace opérationnel.', '業務スペースのインターフェースコンセプト。', '운영 공간을 위한 인터페이스 콘셉트.', 'Концепция интерфейса рабочего пространства.'),
        },
      },
      {
        id: 'mobile', type: 'feature',
        title: tivoText('A mesma clareza em telas menores', 'A mesma clareza em ecrãs mais pequenos', 'The same clarity on smaller screens', 'La misma claridad en pantallas pequeñas', 'Dieselbe Klarheit auf kleineren Bildschirmen', 'La même clarté sur les petits écrans', '小さな画面でも変わらない分かりやすさ', '작은 화면에서도 유지되는 명확함', 'Та же ясность на небольшом экране'),
        paragraphs: [tivoText(
          'A composição mobile mantém à vista o seletor de espaço, os pedidos recentes e as atualizações da equipe. Os cartões condensam o necessário para uma consulta rápida sem reduzir os alvos de toque.',
          'A composição mobile mantém visíveis o seletor de espaço, os pedidos recentes e as atualizações da equipa. Os cartões condensam o essencial para uma consulta rápida sem reduzir as áreas de toque.',
          'The mobile layout keeps the workspace selector, recent requests, and team updates within reach. Cards condense the essentials for a quick check while preserving comfortable touch targets.',
          'La composición móvil mantiene a mano el selector de espacio, las solicitudes recientes y las novedades del equipo. Las tarjetas condensan lo esencial para una consulta rápida y conservan áreas cómodas para tocar.',
          'Das mobile Layout hält Arbeitsbereich, aktuelle Anfragen und Team-Updates griffbereit. Karten verdichten die wichtigsten Informationen und bewahren gut bedienbare Touch-Flächen.',
          'La mise en page mobile garde à portée de main l’espace de travail, les demandes récentes et les actualités de l’équipe. Les cartes condensent l’essentiel tout en préservant des zones tactiles confortables.',
          'モバイル表示では、ワークスペースの切り替え、最近の依頼、チームの更新情報にすぐアクセスできます。カードは要点を簡潔にまとめつつ、操作しやすいタッチ領域を保ちます。',
          '모바일 레이아웃에서는 워크스페이스 선택, 최근 요청, 팀 업데이트를 쉽게 확인할 수 있습니다. 카드는 빠른 확인에 필요한 정보를 담으면서 터치하기 좋은 영역을 유지합니다.',
          'В мобильной версии легко доступны выбор рабочего пространства, последние заявки и обновления команды. Карточки сокращают информацию до главного и сохраняют удобные области для касания.',
        )],
        image: {
          id: 'tivo-mobile', src: '/images/project-foregrounds/tivo-devices.webp',
          alt: tivoText('Conceito mobile do Tivo para consultar solicitações e atividade da equipe.', 'Conceito mobile do Tivo para consultar pedidos e atividade da equipa.', 'Tivo mobile concept for checking requests and team activity.', 'Concepto móvil de Tivo para consultar solicitudes y actividad del equipo.', 'Mobiles Tivo-Konzept zum Prüfen von Anfragen und Teamaktivitäten.', 'Concept mobile de Tivo pour consulter les demandes et l’activité de l’équipe.', '依頼とチームの活動を確認するTivoのモバイルコンセプト。', '요청과 팀 활동을 확인하는 Tivo 모바일 콘셉트.', 'Мобильная концепция Tivo для просмотра заявок и активности команды.'),
          caption: tivoText('Exploração responsiva do mesmo sistema visual.', 'Exploração responsiva do mesmo sistema visual.', 'Responsive exploration of the same visual system.', 'Exploración adaptable del mismo sistema visual.', 'Responsive Umsetzung desselben visuellen Systems.', 'Déclinaison adaptative du même système visuel.', '同じビジュアルシステムのレスポンシブ展開。', '동일한 비주얼 시스템의 반응형 구성.', 'Адаптивная версия той же визуальной системы.'),
        },
      },
      {
        id: 'system', type: 'text',
        title: tivoText('Uma linguagem para diferentes módulos', 'Uma linguagem para diferentes módulos', 'One language across modules', 'Un lenguaje para distintos módulos', 'Eine gemeinsame Sprache für verschiedene Module', 'Un langage commun à plusieurs modules', '異なるモジュールをつなぐデザイン言語', '여러 모듈을 잇는 디자인 언어', 'Единый язык для разных модулей'),
        paragraphs: [tivoText(
          'A referência combina a base navy e teal do Tivo com componentes reutilizáveis do Moduix. Hierarquia tipográfica, estados claros e superfícies consistentes ajudam áreas diferentes a parecer parte do mesmo produto. As telas deste case são mockups conceituais com dados de demonstração, não capturas da aplicação publicada.',
          'A referência combina a base navy e teal do Tivo com componentes reutilizáveis do Moduix. Hierarquia tipográfica, estados claros e superfícies consistentes ajudam áreas diferentes a parecer parte do mesmo produto. Os ecrãs deste case são mockups conceptuais com dados de demonstração, não capturas da aplicação publicada.',
          'The reference pairs Tivo’s navy and teal identity with reusable Moduix components. Clear type hierarchy, readable states, and consistent surfaces help different areas feel like one product. These screens are conceptual mockups with demo data, not captures of the published application.',
          'La referencia combina la identidad navy y teal de Tivo con componentes reutilizables de Moduix. La jerarquía tipográfica, los estados claros y las superficies coherentes ayudan a que distintas áreas se sientan parte del mismo producto. Estas pantallas son mockups conceptuales con datos de demostración, no capturas de la aplicación publicada.',
          'Die Referenz verbindet Tivos Navy- und Teal-Identität mit wiederverwendbaren Moduix-Komponenten. Typografische Hierarchie, klare Zustände und konsistente Flächen lassen unterschiedliche Bereiche als ein Produkt wirken. Diese Ansichten sind konzeptionelle Mockups mit Demodaten, keine Aufnahmen der veröffentlichten Anwendung.',
          'La référence associe l’identité navy et teal de Tivo aux composants réutilisables de Moduix. Une hiérarchie typographique claire, des états lisibles et des surfaces cohérentes unifient les différents espaces. Ces écrans sont des maquettes conceptuelles avec des données de démonstration, et non des captures de l’application publiée.',
          'この方向性は、Tivoのネイビーとティールのアイデンティティを、再利用可能なModuixコンポーネントと組み合わせています。明確な文字階層、読みやすい状態表示、一貫したサーフェスにより、異なる領域を一つの製品としてまとめます。掲載画面はデモデータを使ったコンセプトモックアップであり、公開アプリの実画面ではありません。',
          '이 방향은 Tivo의 네이비와 틸 아이덴티티를 재사용 가능한 Moduix 컴포넌트와 결합합니다. 명확한 타이포그래피 계층, 읽기 쉬운 상태, 일관된 표면으로 서로 다른 영역을 하나의 제품처럼 보이게 합니다. 이 화면은 데모 데이터가 포함된 콘셉트 목업이며 공개된 애플리케이션의 실제 캡처가 아닙니다.',
          'Визуальное направление сочетает фирменные оттенки navy и teal Tivo с повторно используемыми компонентами Moduix. Типографическая иерархия, понятные состояния и единообразные поверхности объединяют разные разделы в один продукт. Это концептуальные макеты с демонстрационными данными, а не снимки опубликованного приложения.',
        )],
      },
    ],
  },
  singalong: {
    summary: text('Escolha uma faixa, reúna os cantores e leve a letra para uma tela compartilhada. O SingAlong organiza a noite de karaokê da primeira música ao placar final.', 'Pick a track, gather the singers, and put the lyrics on a shared screen. SingAlong takes karaoke night from the first song to the final scoreboard.'),
    accent: '#f17e61',
    category: text('Karaokê multiplayer', 'Multiplayer karaoke'), focus: ['PWA', 'Multiplayer'],
    blocks: [
      context('Uma noite de karaokê tem seu próprio ritmo: escolher uma música, cantar e passar a vez. O SingAlong! leva essa dinâmica para o navegador.', 'A karaoke night has a rhythm of its own: pick a song, sing, and pass the mic. SingAlong! brings that rhythm to the browser.'),
      { id: 'room', type: 'text', title: text('Uma sala, duas telas', 'One room, two screens'), paragraphs: [text('A interface oferece um convite por QR code e um link para abrir a tela de apresentação. A sala também tem ajuste de cores da música e, no fim da sessão, mostra o placar dos cantores.', 'The interface offers a QR invitation and a link to open the presentation screen. The room also offers song color settings and shows the singers’ scoreboard at the end.')] },
    ],
  },
  cedes: {
    summary: text('O site do Centro Espírita Divino Espírito Santo organiza atividades, estudos e horários para quem quer conhecer a instituição ou planejar uma visita.', 'The website of Centro Espírita Divino Espírito Santo organizes activities, study groups, and opening times for visitors.'),
    accent: '#e8ae64',
    category: text('Site institucional', 'Institutional website'), focus: ['Web', 'Conteúdo'],
    blocks: [
      context('Quem procura a instituição pela primeira vez precisa entender o que ela faz e encontrar suas atividades. O site reúne essas informações em um endereço de referência.', 'First-time visitors need to understand what the institution does and find its activities. The site gives them a single place to look.'),
      { id: 'visit', type: 'text', title: text('Da programação à visita', 'From schedule to visit'), paragraphs: [text('A programação semanal ajuda a decidir quando ir. O catálogo de atividades explica o que acontece em cada encontro, dos grupos de estudo ao atendimento fraterno e às ações sociais.', 'The weekly schedule helps visitors decide when to go. The activity listing explains what happens at each gathering, from study groups to community support.')] },
    ],
  },
  rydermais: {
    accent: '#a69af7',
    category: text('Central de projetos', 'Project hub'), focus: ['Web', 'Hub'],
    blocks: [
      context('Jogos, ferramentas e experimentos convivem sob a marca RyderMais. A central reúne trabalhos que, de outra forma, seriam encontrados em endereços diferentes.', 'Games, tools, and experiments share the RyderMais name. The hub gathers work that would otherwise live at separate addresses.'),
      approach(text('Um endereço para explorar', 'One place to explore'), 'A central funciona como porta de entrada para cada produto. A partir dali, a pessoa segue para a experiência que despertou sua curiosidade.', 'The hub is the entry point to each product. Visitors can follow whichever project sparks their curiosity.'),
    ],
  },
  ryan: {
    accent: '#a491f6',
    category: text('Automação para Discord', 'Discord automation'), focus: ['Discord', 'API'],
    blocks: [
      context('Em um servidor de Discord, o bot está onde a comunidade conversa e onde muitas ações recorrentes acontecem. O RYAN complementa esse espaço com um painel e APIs.', 'A Discord bot lives where the community talks and where many recurring actions happen. RYAN complements that space with a dashboard and APIs.'),
      approach(text('Do bot ao painel', 'From bot to dashboard'), 'O bot é o ponto de contato no servidor. O painel fica com a configuração, enquanto as APIs dão às integrações uma interface própria.', 'The bot is the point of contact inside the server. The dashboard handles configuration and the APIs give integrations their own interface.'),
    ],
  },
  beatup: {
    accent: '#fc7d94',
    category: text('Jogo de ritmo', 'Rhythm game'), focus: ['Game UX', 'Multiplatform'],
    blocks: [
      context('No BeatUP, a música marca o tempo da partida. O desafio para quem joga é ler os sinais na tela e responder no momento certo.', 'In BeatUP, music sets the pace of play. The player reads cues on screen and responds at the right moment.'),
      approach(text('Como o ritmo aparece na tela', 'How rhythm appears on screen'), 'A linguagem visual remete às pistas de dança e aos arcades. Setas, luzes e contraste ajudam a dar direção ao olhar.', 'The visual language draws on dance floors and arcades. Arrows, lights, and contrast guide the eye.'),
    ],
  },
  orkuty: {
    coverOverlay: '/images/project-foregrounds/orkuty-login.webp',
    summary: text('Perfis, recados e comunidades voltam a ter endereço. A versão atual do Orkuty recomeça pelo mural e pelos espaços de interesse em comum.', 'Profiles, messages, and communities have a home again. The current Orkuty starts with the wall and spaces built around shared interests.'),
    accent: '#f284b9',
    category: text('Rede social retrô', 'Retro social network'), focus: ['Web', 'UI/UX'],
    blocks: [
      context('O Orkuty parte da memória de uma web feita de perfis, recados e comunidades. A proposta é recuperar a sensação de entrar em um lugar onde os amigos já estão.', 'Orkuty draws on a web built around profiles, scraps, and communities. It aims to recover the feeling of entering a place where your friends already are.'),
      {
        id: 'login', type: 'feature', title: text('O primeiro encontro com o Orkuty', 'The first encounter with Orkuty'),
        paragraphs: [text('A tela de acesso abre com rosa, azul e o logotipo em destaque. O mock atual traz essa composição para o celular e apresenta o caminho de entrada em dois campos e um botão.', 'The sign-in screen opens with pink, blue, and a prominent wordmark. The current mockup brings the composition to a phone, with two fields and one button.')],
        image: { id: 'mobile-login', src: '/images/project-foregrounds/orkuty-login.webp', alt: text('Celular exibindo o formulário de login do Orkuty', 'Phone displaying the Orkuty sign-in form'), caption: text('Mock do login para celular', 'Mobile sign-in mockup') },
      },
      {
        id: 'archive', type: 'gallery', title: text('Do arquivo do projeto', 'From the project archive'),
        images: [
          { id: 'desktop', src: '/assets/images/projects/orkuty/desk-default.jpg', alt: text('Material do Orkuty para desktop', 'Orkuty desktop artwork'), caption: text('Arte original para desktop', 'Original desktop artwork') },
          { id: 'beta', src: '/assets/images/projects/orkuty/banner-closed-beta.png', alt: text('Banner da fase beta fechada do Orkuty', 'Banner for the Orkuty closed beta'), caption: text('Divulgação da beta fechada', 'Closed beta announcement') },
        ],
      },
    ],
  },
  deltaverse: {
    accent: '#efc462',
    category: text('Servidor Minecraft', 'Minecraft server'), focus: ['Minecraft', 'Discord', 'API'],
    blocks: [
      context('A comunidade do Deltaverse circula entre o mundo do Minecraft e o Discord. O projeto explora como conectar esses espaços e oferecer ferramentas para administrar o servidor.', 'The Deltaverse community moves between Minecraft and Discord. The project explores how to connect those spaces and provide tools for managing the server.'),
      approach(text('Do lobby à operação do servidor', 'From the lobby to server operations'), 'O mundo do jogo, o site e o painel atendem a momentos diferentes: jogar, descobrir o servidor e cuidar da operação.', 'The game world, website, and dashboard serve different moments: playing, discovering the server, and managing it.'),
      {
        id: 'archive', type: 'gallery', title: text('Uma visita ao Deltaverse', 'A visit to Deltaverse'),
        images: [
          { id: 'lobby', src: '/assets/images/projects/deltaverse/inGameLobby.png', alt: text('Captura do lobby dentro do servidor Deltaverse', 'Screenshot of the in-game Deltaverse lobby'), caption: text('Lobby dentro do jogo', 'In-game lobby') },
          { id: 'website', src: '/assets/images/projects/deltaverse/website.jpg', alt: text('Captura do site original do Deltaverse', 'Screenshot of the original Deltaverse website'), caption: text('Site original', 'Original website') },
        ],
      },
    ],
  },
  mangut: {
    accent: '#a4d86b',
    category: text('Vitrine de produtos orgânicos', 'Organic product showcase'), focus: ['Recode PRO', 'Web'],
    blocks: [
      context('O Mangut nasceu como trabalho em grupo na Recode PRO. A proposta era dar visibilidade a produtos orgânicos de povos originários por meio de uma vitrine virtual.', 'Mangut began as a group project for Recode PRO. It set out to give organic products from Indigenous communities visibility through an online showcase.'),
      approach(text('A identidade da vitrine', 'The identity of the showcase'), 'A experiência convida a explorar os produtos e conhecer a proposta da vitrine. O carrinho laranja da marca liga essa ideia ao gesto familiar de fazer compras.', 'The experience invites people to browse the products and learn about the showcase. The orange cart in the logo connects that idea to the familiar act of shopping.'),
    ],
  },
  karaotrack: {
    accent: '#c094ff',
    category: text('Letras em tempo real', 'Real-time lyrics'), focus: ['JavaScript', 'Audio'],
    blocks: [
      context('Uma letra vira guia quando acompanha o que está tocando. O karaoTrack.js é um experimento para monitorar e exibir esse texto em tempo real.', 'Lyrics become a guide when they follow the music. karaoTrack.js is an experiment in tracking and displaying that text in real time.'),
      approach(text('Sincronizar som e texto', 'Synchronizing sound and text'), 'O desafio é transformar a posição na música em uma indicação visual que possa ser acompanhada durante a reprodução.', 'The challenge is to turn the current position in the song into a visual cue people can follow during playback.'),
    ],
  },
};
