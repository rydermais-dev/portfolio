import type { Locale } from './index';

// Project headings and image labels, keyed by the existing English text.
const labels: Record<string, string[]> = {
  'Multiplayer karaoke':['Karaoke multiplayer','Mehrspieler-Karaoke','Karaoke multijugador','Karaoké multijoueur','マルチプレイヤーカラオケ','멀티플레이어 노래방','Многопользовательское караоке'],
  'The starting point':['El punto de partida','Der Ausgangspunkt','O ponto de départ','Le point de départ','出発点','출발점','Отправная точка'],
  'One room, two screens':['Una sala, dos pantallas','Ein Raum, zwei Bildschirme','Uma sala, dois ecrãs','Une salle, deux écrans','一つの部屋、二つの画面','하나의 방, 두 개의 화면','Одна комната, два экрана'],
  'Institutional website':['Sitio institucional','Institutionelle Website','Sítio institucional','Site institutionnel','団体ウェブサイト','기관 웹사이트','Сайт организации'],
  'From schedule to visit':['Del horario a la visita','Vom Zeitplan zum Besuch','Do horário à visita','Du calendrier à la visite','予定から訪問まで','일정에서 방문까지','От расписания до посещения'],
  'Project hub':['Centro de proyectos','Projektübersicht','Centro de projetos','Espace de projets','プロジェクト一覧','프로젝트 허브','Центр проектов'],
  'One place to explore':['Un lugar para explorar','Ein Ort zum Erkunden','Um lugar para explorar','Un lieu à explorer','探索の入り口','탐색하는 공간','Место для изучения'],
  'Discord automation':['Automatización de Discord','Discord-Automatisierung','Automatização do Discord','Automatisation Discord','Discordの自動化','Discord 자동화','Автоматизация Discord'],
  'From bot to dashboard':['Del bot al panel','Vom Bot zum Dashboard','Do bot ao painel','Du bot au tableau de bord','ボットからダッシュボードまで','봇에서 대시보드까지','От бота до панели'],
  'Rhythm game':['Juego de ritmo','Rhythmusspiel','Jogo de ritmo','Jeu de rythme','リズムゲーム','리듬 게임','Ритм-игра'],
  'How rhythm appears on screen':['Cómo se muestra el ritmo','Wie Rhythmus sichtbar wird','Como o ritmo surge no ecrã','Le rythme à l’écran','画面に表れるリズム','화면에 나타나는 리듬','Как ритм отображается на экране'],
  'Retro social network':['Red social retro','Retro-Sozialnetzwerk','Rede social retro','Réseau social rétro','レトロなSNS','복고풍 소셜 네트워크','Ретро-социальная сеть'],
  'The first encounter with Orkuty':['El primer encuentro con Orkuty','Die erste Begegnung mit Orkuty','O primeiro contacto com Orkuty','La première rencontre avec Orkuty','Orkutyとの出会い','Orkuty 첫 화면','Первое знакомство с Orkuty'],
  'Phone displaying the Orkuty sign-in form':['Teléfono con el formulario de acceso de Orkuty','Telefon mit Orkuty-Anmeldeformular','Telemóvel com formulário de acesso ao Orkuty','Téléphone affichant le formulaire de connexion Orkuty','Orkutyのログイン画面を表示した電話','Orkuty 로그인 화면을 표시한 휴대전화','Телефон с формой входа Orkuty'],
  'Mobile sign-in mockup':['Prototipo de acceso móvil','Mobiles Anmelde-Mockup','Maquete de acesso móvel','Maquette de connexion mobile','モバイルログインのモックアップ','모바일 로그인 목업','Макет мобильного входа'],
  'From the project archive':['Del archivo del proyecto','Aus dem Projektarchiv','Do arquivo do projeto','Des archives du projet','プロジェクト資料から','프로젝트 기록에서','Из архива проекта'],
  'Orkuty desktop artwork':['Diseño de escritorio de Orkuty','Orkuty-Desktop-Grafik','Arte de desktop do Orkuty','Visuel de bureau Orkuty','Orkutyのデスクトップ画像','Orkuty 데스크톱 이미지','Дизайн Orkuty для компьютера'],
  'Original desktop artwork':['Diseño original de escritorio','Originale Desktop-Grafik','Arte original de desktop','Visuel de bureau original','オリジナルのデスクトップ画像','원본 데스크톱 이미지','Оригинальный дизайн для компьютера'],
  'Banner for the Orkuty closed beta':['Banner de la beta cerrada de Orkuty','Banner zur geschlossenen Orkuty-Beta','Banner da beta fechada do Orkuty','Bannière de la bêta fermée d’Orkuty','Orkutyのクローズドベータバナー','Orkuty 비공개 베타 배너','Баннер закрытой беты Orkuty'],
  'Closed beta announcement':['Anuncio de beta cerrada','Ankündigung der geschlossenen Beta','Anúncio da beta fechada','Annonce de la bêta fermée','クローズドベータの告知','비공개 베타 공지','Объявление закрытой беты'],
  'Minecraft server':['Servidor de Minecraft','Minecraft-Server','Servidor de Minecraft','Serveur Minecraft','Minecraftサーバー','마인크래프트 서버','Сервер Minecraft'],
  'From the lobby to server operations':['Del vestíbulo a la gestión del servidor','Von der Lobby zum Serverbetrieb','Do átrio à gestão do servidor','Du hall à la gestion du serveur','ロビーからサーバー運用まで','로비에서 서버 운영까지','От лобби до управления сервером'],
  'A visit to Deltaverse':['Una visita a Deltaverse','Ein Besuch bei Deltaverse','Uma visita ao Deltaverse','Une visite de Deltaverse','Deltaverseを訪問','Deltaverse 방문','Визит в Deltaverse'],
  'Screenshot of the in-game Deltaverse lobby':['Captura del vestíbulo de Deltaverse en el juego','Screenshot der Deltaverse-Spiellobby','Captura do átrio de Deltaverse no jogo','Capture du hall de Deltaverse dans le jeu','ゲーム内のDeltaverseロビーの画面','게임 내 Deltaverse 로비 화면','Снимок игрового лобби Deltaverse'],
  'In-game lobby':['Vestíbulo del juego','Lobby im Spiel','Átrio do jogo','Hall du jeu','ゲーム内ロビー','게임 내 로비','Игровое лобби'],
  'Screenshot of the original Deltaverse website':['Captura del sitio original de Deltaverse','Screenshot der originalen Deltaverse-Website','Captura do site original do Deltaverse','Capture du site original de Deltaverse','Deltaverseの元サイトの画面','Deltaverse 원본 웹사이트 화면','Снимок исходного сайта Deltaverse'],
  'Original website':['Sitio original','Originalwebsite','Site original','Site original','元のウェブサイト','원본 웹사이트','Исходный сайт'],
  'Organic product showcase':['Muestra de productos orgánicos','Schaufenster für Bioprodukte','Mostra de produtos orgânicos','Vitrine de produits biologiques','オーガニック製品の紹介','유기농 제품 전시','Витрина органических продуктов'],
  'The identity of the showcase':['La identidad de la muestra','Die Identität des Schaufensters','A identidade da mostra','L’identité de la vitrine','ショーケースのアイデンティティ','전시의 정체성','Айдентика витрины'],
  'Real-time lyrics':['Letras en tiempo real','Songtexte in Echtzeit','Letras em tempo real','Paroles en temps réel','リアルタイム歌詞','실시간 가사','Тексты песен в реальном времени'],
  'Synchronizing sound and text':['Sincronizar sonido y texto','Ton und Text synchronisieren','Sincronizar som e texto','Synchroniser son et texte','音とテキストの同期','소리와 텍스트 동기화','Синхронизация звука и текста'],
};
const languages = ['es','de','pt-PT','fr','ja-JP','ko','ru'] as const;
export function projectLabel(value: { 'pt-BR':string } & Partial<Record<Locale,string>>, locale: Locale) {
  if (value[locale]) return { lang:locale, children:value[locale] };
  const index = languages.findIndex(language => language === locale);
  const translated = value.en && labels[value.en]?.[index];
  return translated ? { lang:locale, children:translated } : { lang:value.en ? 'en' : 'pt-BR', children:value.en ?? value['pt-BR'] };
}

Object.assign(labels, {
  'Pick a track, gather the singers, and put the lyrics on a shared screen. SingAlong takes karaoke night from the first song to the final scoreboard.':[
    'Elige una pista, reúne a los cantantes y muestra las letras en una pantalla compartida. SingAlong lleva el karaoke de la primera canción al marcador final.',
    'Wähle einen Titel, versammle die Sänger und zeige den Text auf einem gemeinsamen Bildschirm. SingAlong begleitet den Karaokeabend vom ersten Lied bis zur Ergebnistafel.',
    'Escolha uma faixa, reúna os cantores e mostre as letras num ecrã partilhado. O SingAlong acompanha a noite de karaoke da primeira música à classificação final.',
    'Choisissez un morceau, réunissez les chanteurs et affichez les paroles sur un écran partagé. SingAlong accompagne la soirée karaoké du premier morceau au classement final.',
    '曲を選び、歌い手を集め、共有画面に歌詞を表示します。SingAlongは最初の曲から最後のスコアまでカラオケを支えます。',
    '곡을 고르고 노래할 사람을 모아 공유 화면에 가사를 표시합니다. SingAlong은 첫 곡부터 최종 점수판까지 노래방을 이끕니다.',
    'Выберите трек, соберите певцов и покажите текст на общем экране. SingAlong сопровождает караоке от первой песни до итоговой таблицы.'
  ],
  'A karaoke night has a rhythm of its own: pick a song, sing, and pass the mic. SingAlong! brings that rhythm to the browser.':[
    'Una noche de karaoke tiene su propio ritmo: elegir una canción, cantar y pasar el micrófono. SingAlong! lleva ese ritmo al navegador.',
    'Ein Karaokeabend hat seinen eigenen Rhythmus: Lied wählen, singen und das Mikro weitergeben. SingAlong! bringt ihn in den Browser.',
    'Uma noite de karaoke tem o seu ritmo: escolher uma música, cantar e passar o microfone. O SingAlong! leva esse ritmo ao navegador.',
    'Une soirée karaoké a son rythme : choisir une chanson, chanter et passer le micro. SingAlong! transpose ce rythme dans le navigateur.',
    'カラオケには曲を選び、歌い、マイクを渡す独自のリズムがあります。SingAlong! はそのリズムをブラウザーに持ち込みます。',
    '노래방에는 곡을 고르고 노래하고 마이크를 넘기는 고유한 리듬이 있습니다. SingAlong!은 그 리듬을 브라우저로 가져옵니다.',
    'У караоке свой ритм — выбрать песню, спеть и передать микрофон. SingAlong! переносит этот ритм в браузер.'
  ],
  'The interface offers a QR invitation and a link to open the presentation screen. The room also offers song color settings and shows the singers’ scoreboard at the end.':[
    'La interfaz ofrece una invitación QR y un enlace para abrir la pantalla de presentación. La sala permite ajustar el color de la canción y muestra la puntuación final.',
    'Die Oberfläche bietet eine QR-Einladung und einen Link zum Präsentationsbildschirm. Im Raum lassen sich Liedfarben einstellen und am Ende die Ergebnisse anzeigen.',
    'A interface oferece um convite QR e uma ligação para abrir o ecrã de apresentação. A sala permite definir as cores e mostra a classificação final.',
    'L’interface propose une invitation QR et un lien vers l’écran de présentation. La salle permet de régler les couleurs et affiche le classement final.',
    '画面にはQR招待とプレゼン画面へのリンクがあります。曲の色を設定でき、最後に歌い手のスコアを表示します。',
    '인터페이스는 QR 초대와 발표 화면 링크를 제공합니다. 곡 색상을 설정하고 마지막에 점수판을 볼 수 있습니다.',
    'Интерфейс предлагает QR-приглашение и ссылку на экран презентации. В комнате можно настроить цвета песни и увидеть итоговые баллы.'
  ],
  'The website of Centro Espírita Divino Espírito Santo organizes activities, study groups, and opening times for visitors.':[
    'El sitio de Centro Espírita Divino Espírito Santo organiza actividades, grupos de estudio y horarios para visitantes.',
    'Die Website des Centro Espírita Divino Espírito Santo bündelt Aktivitäten, Lerngruppen und Öffnungszeiten für Besucher.',
    'O site do Centro Espírita Divino Espírito Santo organiza atividades, grupos de estudo e horários de abertura para visitantes.',
    'Le site du Centro Espírita Divino Espírito Santo organise les activités, groupes d’étude et horaires pour les visiteurs.',
    'Centro Espírita Divino Espírito Santoのサイトは活動、学習グループ、開館時間を訪問者向けに整理します。',
    'Centro Espírita Divino Espírito Santo 웹사이트는 방문객을 위한 활동, 스터디 그룹, 운영 시간을 정리합니다.',
    'Сайт Centro Espírita Divino Espírito Santo объединяет мероприятия, учебные группы и часы работы для посетителей.'
  ],
  'First-time visitors need to understand what the institution does and find its activities. The site gives them a single place to look.':[
    'Los nuevos visitantes necesitan conocer la institución y encontrar sus actividades. El sitio reúne todo en un lugar.',
    'Neue Besucher möchten die Einrichtung kennenlernen und ihre Aktivitäten finden. Die Website bündelt alles an einem Ort.',
    'Os novos visitantes precisam de conhecer a instituição e encontrar as suas atividades. O site reúne tudo num só lugar.',
    'Les nouveaux visiteurs veulent comprendre l’institution et trouver ses activités. Le site rassemble ces informations.',
    '初めての訪問者は団体の活動を知り、参加できる行事を探します。サイトは情報を一か所にまとめます。',
    '처음 방문한 사람은 기관의 활동을 이해하고 일정을 찾습니다. 사이트는 정보를 한곳에 모읍니다.',
    'Новым посетителям важно понять работу организации и найти мероприятия. Сайт собирает сведения в одном месте.'
  ],
  'The weekly schedule helps visitors decide when to go. The activity listing explains what happens at each gathering, from study groups to community support.':[
    'El horario semanal ayuda a decidir cuándo ir. La lista explica cada encuentro, desde grupos de estudio hasta apoyo comunitario.',
    'Der Wochenplan hilft bei der Besuchsplanung. Die Übersicht erklärt die Treffen von Lerngruppen bis zur Gemeinschaftshilfe.',
    'O horário semanal ajuda a decidir quando visitar. A lista explica cada encontro, dos grupos de estudo ao apoio comunitário.',
    'Le programme hebdomadaire aide à choisir quand venir. La liste décrit chaque rencontre, des groupes d’étude au soutien communautaire.',
    '週間予定で訪問日時を選べます。活動一覧は学習会から地域支援まで各集会の内容を説明します。',
    '주간 일정으로 방문 시간을 정할 수 있습니다. 활동 목록은 스터디부터 지역사회 지원까지 모임을 설명합니다.',
    'Недельное расписание помогает выбрать время визита. Список описывает встречи от учебных групп до помощи сообществу.'
  ],
  'Games, tools, and experiments share the RyderMais name. The hub gathers work that would otherwise live at separate addresses.':[
    'Juegos, herramientas y experimentos comparten el nombre RyderMais. El centro reúne trabajos que estarían en direcciones distintas.',
    'Spiele, Werkzeuge und Experimente tragen den Namen RyderMais. Die Übersicht bündelt Projekte von sonst getrennten Adressen.',
    'Jogos, ferramentas e experiências partilham o nome RyderMais. O centro reúne trabalhos que estariam em endereços separados.',
    'Jeux, outils et expériences portent le nom RyderMais. Le site réunit des projets qui auraient des adresses distinctes.',
    'ゲーム、ツール、実験はRyderMaisの名前を共有しています。個別のアドレスにある作品をまとめます。',
    '게임, 도구, 실험은 RyderMais 이름을 공유합니다. 허브는 각기 다른 주소에 있을 작업을 모읍니다.',
    'Игры, инструменты и эксперименты объединены именем RyderMais. Центр собирает работы с отдельных адресов.'
  ],
  'The hub is the entry point to each product. Visitors can follow whichever project sparks their curiosity.':[
    'El centro es la entrada a cada producto. Los visitantes pueden seguir el proyecto que les interese.',
    'Die Übersicht ist der Einstieg zu jedem Produkt. Besucher können dem Projekt folgen, das sie interessiert.',
    'O centro é a entrada para cada produto. Os visitantes podem seguir o projeto que lhes despertar interesse.',
    'Le site est le point d’entrée de chaque produit. Les visiteurs peuvent suivre le projet qui les intéresse.',
    'ここから各製品にアクセスできます。訪問者は気になるプロジェクトを選べます。',
    '허브는 각 제품의 입구입니다. 방문객은 관심 있는 프로젝트를 살펴볼 수 있습니다.',
    'Центр служит входом к каждому продукту. Посетители могут выбрать интересующий проект.'
  ],
  'A Discord bot lives where the community talks and where many recurring actions happen. RYAN complements that space with a dashboard and APIs.':[
    'Un bot de Discord vive donde conversa la comunidad y ocurren acciones recurrentes. RYAN añade un panel y API.',
    'Ein Discord-Bot arbeitet dort, wo die Community spricht und wiederkehrende Aktionen stattfinden. RYAN ergänzt ein Dashboard und APIs.',
    'Um bot Discord vive onde a comunidade conversa e realiza ações recorrentes. O RYAN acrescenta um painel e APIs.',
    'Un bot Discord vit là où la communauté échange et réalise des actions récurrentes. RYAN ajoute un tableau de bord et des API.',
    'Discordボットは交流や繰り返しの操作が行われる場所で動きます。RYANはダッシュボードとAPIを補います。',
    'Discord 봇은 커뮤니티 대화와 반복 작업이 일어나는 곳에 있습니다. RYAN은 대시보드와 API를 더합니다.',
    'Бот Discord работает там, где общается сообщество и происходят повторяющиеся действия. RYAN дополняет его панелью и API.'
  ],
  'The bot is the point of contact inside the server. The dashboard handles configuration and the APIs give integrations their own interface.':[
    'El bot es el punto de contacto dentro del servidor. El panel gestiona la configuración y las API facilitan las integraciones.',
    'Der Bot ist die Anlaufstelle im Server. Das Dashboard verwaltet Einstellungen und die APIs bieten Schnittstellen für Integrationen.',
    'O bot é o ponto de contacto no servidor. O painel trata da configuração e as APIs fornecem interfaces para integrações.',
    'Le bot est le point de contact du serveur. Le tableau de bord gère la configuration et les API servent aux intégrations.',
    'ボットはサーバー内の窓口です。ダッシュボードで設定し、APIで連携します。',
    '봇은 서버 안의 접점입니다. 대시보드는 설정을 관리하고 API는 연동 인터페이스를 제공합니다.',
    'Бот служит точкой контакта на сервере. Панель управляет настройками, а API предоставляют интерфейсы интеграциям.'
  ],
  'In BeatUP, music sets the pace of play. The player reads cues on screen and responds at the right moment.':[
    'En BeatUP, la música marca el ritmo. El jugador lee las señales en pantalla y responde en el momento adecuado.',
    'In BeatUP gibt Musik den Spieltakt vor. Der Spieler liest Hinweise auf dem Bildschirm und reagiert im richtigen Moment.',
    'No BeatUP, a música marca o ritmo do jogo. O jogador lê os sinais no ecrã e responde no momento certo.',
    'Dans BeatUP, la musique donne le rythme. Le joueur lit les signaux à l’écran et réagit au bon moment.',
    'BeatUPでは音楽がプレイのテンポを決めます。画面の合図を読み、適切なタイミングで反応します。',
    'BeatUP에서는 음악이 플레이 속도를 정합니다. 플레이어는 화면 신호를 읽고 제때 반응합니다.',
    'В BeatUP музыка задаёт темп игры. Игрок читает подсказки на экране и вовремя реагирует.'
  ],
  'The visual language draws on dance floors and arcades. Arrows, lights, and contrast guide the eye.':[
    'El lenguaje visual se inspira en pistas de baile y salones recreativos. Flechas, luces y contraste guían la mirada.',
    'Die Bildsprache orientiert sich an Tanzflächen und Spielhallen. Pfeile, Licht und Kontrast führen den Blick.',
    'A linguagem visual inspira-se nas pistas de dança e salas de jogos. Setas, luzes e contraste orientam o olhar.',
    'Le langage visuel s’inspire des pistes de danse et salles d’arcade. Flèches, lumières et contraste guident le regard.',
    'ダンスフロアやアーケードを参考に、矢印、光、コントラストで視線を導きます。',
    '댄스 플로어와 오락실에서 시각적 영감을 얻었습니다. 화살표, 조명, 대비가 시선을 이끕니다.',
    'Визуальный язык вдохновлён танцполами и аркадами. Стрелки, свет и контраст направляют взгляд.'
  ],
  'Profiles, messages, and communities have a home again. The current Orkuty starts with the wall and spaces built around shared interests.':[
    'Los perfiles, mensajes y comunidades vuelven a tener un hogar. Orkuty comienza con el muro y espacios de intereses compartidos.',
    'Profile, Nachrichten und Communities haben wieder einen Platz. Orkuty beginnt mit der Pinnwand und gemeinsamen Interessen.',
    'Perfis, mensagens e comunidades voltam a ter um espaço. O Orkuty começa com o mural e espaços de interesses comuns.',
    'Profils, messages et communautés retrouvent un espace. Orkuty commence par le mur et les centres d’intérêt communs.',
    'プロフィール、メッセージ、コミュニティが再び集まります。Orkutyはウォールと共通の趣味の場から始まります。',
    '프로필, 메시지, 커뮤니티가 다시 모입니다. Orkuty는 담벼락과 공통 관심사 공간에서 시작합니다.',
    'Профили, сообщения и сообщества вновь обретают дом. Orkuty начинается со стены и общих интересов.'
  ],
  'Orkuty draws on a web built around profiles, scraps, and communities. It aims to recover the feeling of entering a place where your friends already are.':[
    'Orkuty se inspira en una web de perfiles, mensajes y comunidades. Busca recuperar la sensación de entrar donde ya están tus amigos.',
    'Orkuty greift ein Web aus Profilen, Nachrichten und Communities auf. Es möchte das Gefühl zurückbringen, an einen Ort mit Freunden zu kommen.',
    'O Orkuty inspira-se numa web de perfis, recados e comunidades. Procura recuperar a sensação de chegar a um lugar onde os amigos já estão.',
    'Orkuty s’inspire du web des profils, messages et communautés. Il retrouve le sentiment d’arriver là où ses amis sont déjà.',
    'Orkutyはプロフィール、伝言、コミュニティ中心のウェブを参考に、友達が待つ場所に入る感覚を取り戻します。',
    'Orkuty는 프로필, 쪽지, 커뮤니티 중심의 웹에서 영감을 받았습니다. 친구들이 있는 곳에 들어가는 느낌을 되살립니다.',
    'Orkuty опирается на интернет профилей, записок и сообществ. Он возвращает ощущение места, где уже собрались друзья.'
  ],
  'The sign-in screen opens with pink, blue, and a prominent wordmark. The current mockup brings the composition to a phone, with two fields and one button.':[
    'La pantalla de acceso combina rosa, azul y un logotipo destacado. El prototipo móvil incluye dos campos y un botón.',
    'Der Anmeldebildschirm nutzt Rosa, Blau und eine markante Wortmarke. Das Smartphone-Mockup zeigt zwei Felder und eine Schaltfläche.',
    'O ecrã de acesso combina rosa, azul e uma marca de texto destacada. A maquete móvel mostra dois campos e um botão.',
    'L’écran de connexion associe rose, bleu et un nom bien visible. La maquette mobile présente deux champs et un bouton.',
    'ログイン画面はピンクと青、目立つロゴを使います。モバイル版には二つの入力欄と一つのボタンがあります。',
    '로그인 화면은 분홍색, 파란색과 눈에 띄는 워드마크를 사용합니다. 모바일 목업에는 입력란 두 개와 버튼 하나가 있습니다.',
    'Экран входа сочетает розовый, синий и заметный логотип. Мобильный макет содержит два поля и одну кнопку.'
  ],
  'The Deltaverse community moves between Minecraft and Discord. The project explores how to connect those spaces and provide tools for managing the server.':[
    'La comunidad Deltaverse se mueve entre Minecraft y Discord. El proyecto explora cómo conectar esos espacios y ofrecer herramientas de gestión.',
    'Die Deltaverse-Community bewegt sich zwischen Minecraft und Discord. Das Projekt untersucht ihre Verbindung und Werkzeuge zur Serververwaltung.',
    'A comunidade Deltaverse alterna entre Minecraft e Discord. O projeto explora a ligação desses espaços e ferramentas de gestão do servidor.',
    'La communauté Deltaverse évolue entre Minecraft et Discord. Le projet explore leur connexion et les outils de gestion du serveur.',
    'DeltaverseのコミュニティはMinecraftとDiscordを行き来します。両者の接続とサーバー管理ツールを探ります。',
    'Deltaverse 커뮤니티는 Minecraft와 Discord를 오갑니다. 프로젝트는 두 공간의 연결과 서버 관리 도구를 탐구합니다.',
    'Сообщество Deltaverse перемещается между Minecraft и Discord. Проект изучает их связь и инструменты управления сервером.'
  ],
  'The game world, website, and dashboard serve different moments: playing, discovering the server, and managing it.':[
    'El mundo del juego, el sitio y el panel sirven para jugar, descubrir el servidor y gestionarlo.',
    'Spielwelt, Website und Dashboard dienen dem Spielen, Entdecken und Verwalten des Servers.',
    'O mundo do jogo, o site e o painel servem para jogar, descobrir o servidor e geri-lo.',
    'Le monde du jeu, le site et le tableau de bord servent à jouer, découvrir et gérer le serveur.',
    'ゲーム世界、サイト、ダッシュボードはそれぞれプレイ、サーバー発見、管理を支えます。',
    '게임 세계, 웹사이트, 대시보드는 각각 플레이, 서버 탐색, 관리를 담당합니다.',
    'Игровой мир, сайт и панель служат для игры, знакомства с сервером и управления им.'
  ],
  'Mangut began as a group project for Recode PRO. It set out to give organic products from Indigenous communities visibility through an online showcase.':[
    'Mangut nació como proyecto grupal de Recode PRO. Su objetivo era dar visibilidad a productos orgánicos de comunidades indígenas mediante una vitrina en línea.',
    'Mangut begann als Gruppenprojekt für Recode PRO. Ein Online-Schaufenster sollte Bioprodukte indigener Gemeinschaften sichtbarer machen.',
    'O Mangut começou como projeto de grupo para o Recode PRO. Queria dar visibilidade aos produtos orgânicos de comunidades indígenas numa mostra online.',
    'Mangut est né d’un projet collectif pour Recode PRO. Une vitrine en ligne devait rendre visibles les produits biologiques de communautés autochtones.',
    'MangutはRecode PROのグループプロジェクトとして始まりました。先住民コミュニティのオーガニック製品をオンラインで紹介することが目的でした。',
    'Mangut은 Recode PRO의 그룹 프로젝트로 시작했습니다. 온라인 전시를 통해 원주민 공동체의 유기농 제품을 알리고자 했습니다.',
    'Mangut начался как групповой проект Recode PRO. Онлайн-витрина должна была показать органические продукты коренных сообществ.'
  ],
  'The experience invites people to browse the products and learn about the showcase. The orange cart in the logo connects that idea to the familiar act of shopping.':[
    'La experiencia invita a explorar los productos y conocer la muestra. El carrito naranja del logo conecta la idea con las compras.',
    'Die Oberfläche lädt zum Stöbern und zum Kennenlernen ein. Der orange Warenkorb im Logo verbindet die Idee mit dem Einkaufen.',
    'A experiência convida a explorar os produtos e conhecer a mostra. O carrinho laranja no logótipo liga a ideia ao ato de comprar.',
    'L’expérience invite à parcourir les produits et découvrir la vitrine. Le chariot orange du logo évoque les achats.',
    '製品を見ながら展示について学べます。ロゴのオレンジ色のカートは買い物のイメージにつながります。',
    '제품을 둘러보고 전시를 알아볼 수 있습니다. 로고의 주황색 카트는 쇼핑이라는 친숙한 행동과 연결됩니다.',
    'Интерфейс приглашает изучить продукты и витрину. Оранжевая тележка в логотипе связывает идею с покупками.'
  ],
  'Lyrics become a guide when they follow the music. karaoTrack.js is an experiment in tracking and displaying that text in real time.':[
    'Las letras guían cuando siguen la música. karaoTrack.js experimenta con seguir y mostrar el texto en tiempo real.',
    'Songtexte werden zur Orientierung, wenn sie der Musik folgen. karaoTrack.js erprobt die Verfolgung und Anzeige in Echtzeit.',
    'As letras orientam quando acompanham a música. O karaoTrack.js experimenta acompanhar e apresentar o texto em tempo real.',
    'Les paroles guident lorsqu’elles suivent la musique. karaoTrack.js expérimente leur suivi et affichage en temps réel.',
    '歌詞が音楽に合わせて進むと案内になります。karaoTrack.jsはテキストをリアルタイムで追跡、表示する実験です。',
    '가사가 음악을 따라가면 길잡이가 됩니다. karaoTrack.js는 텍스트를 실시간으로 추적하고 표시하는 실험입니다.',
    'Текст помогает, когда следует за музыкой. karaoTrack.js — эксперимент по отслеживанию и показу текста в реальном времени.'
  ],
  'The challenge is to turn the current position in the song into a visual cue people can follow during playback.':[
    'El reto es convertir la posición actual de la canción en una señal visual que se pueda seguir durante la reproducción.',
    'Die Aufgabe ist, die aktuelle Liedposition in einen visuellen Hinweis umzusetzen, dem man beim Abspielen folgen kann.',
    'O desafio é transformar a posição atual da música num sinal visual que se possa acompanhar durante a reprodução.',
    'Le défi consiste à transformer la position dans le morceau en repère visuel à suivre pendant la lecture.',
    '課題は曲の現在位置を再生中に追える視覚的な合図にすることです。',
    '과제는 곡의 현재 위치를 재생 중 따라갈 수 있는 시각적 신호로 바꾸는 것입니다.',
    'Задача — превратить текущую позицию песни в визуальную подсказку, за которой можно следить при воспроизведении.'
  ]
});

const focusLabels: Record<string, string[]> = {
  Multiempresa:['Multi-company','Multiempresa','Multiunternehmen','Multi-entreprises','マルチ企業','다중 기업','Несколько компаний','Multiempresa'],
  'Conteúdo':['Content','Contenido','Inhalt','Contenu','コンテンツ','콘텐츠','Контент','Conteúdo'],
  Multiplayer:['Multiplayer','Multijugador','Mehrspieler','Multijoueur','マルチプレイヤー','멀티플레이어','Мультиплеер','Multijogador'],
  Multiplatform:['Multiplatform','Multiplataforma','Plattformübergreifend','Multiplateforme','マルチプラットフォーム','멀티플랫폼','Кроссплатформенный','Multiplataforma'],
  Audio:['Audio','Audio','Audio','Audio','音声','오디오','Аудио','Áudio']
};
const focusLocales = ['en','es','de','fr','ja-JP','ko','ru','pt-PT'] as const;
export function projectFocus(value: string, locale: Locale) {
  const index = focusLocales.findIndex(item => item === locale);
  return index < 0 ? value : focusLabels[value]?.[index] ?? value;
}
