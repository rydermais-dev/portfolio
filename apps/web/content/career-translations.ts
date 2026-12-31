import type { Locale } from './index';

const descriptions = {
  'pt-PT': [
    'Na equipa de inovação tecnológica, desenvolvo interfaces e experiências de front-end, investigo tecnologias para novos negócios e colaboro nas soluções para clientes.',
    'Desenvolvimento de soluções de software em cibersegurança, com trabalho full stack em .NET C# e React.',
    'Desenvolvimento de produtos digitais, gestão de projetos, design de experiência do utilizador, marketing digital, apoio ao cliente, revisão de qualidade e liderança estratégica. Acompanhamento de todo o ciclo de vida de produtos e serviços digitais.',
    'Responsável pelo desenvolvimento e iniciativas tecnológicas na MAG Capitalização, projeto que cresceu como novo negócio rentável para o grupo. Desenvolvimento back-end de APIs, implementação de Microsoft Power Automate e reuniões técnicas com a Microsoft em inglês e português.',
    'Desenvolvimento de navegação e experiência do utilizador no comércio eletrónico da Reserva (VTEX.IO, React). Trabalho com Master Data, APIs, funcionalidades para outras lojas do grupo (BAW Clothing), UI/UX, mobile (React Native) e back-end.',
    'Licenciatura em Engenharia Informática, com foco em desenvolvimento de software, inteligência artificial e ciência de dados.',
    'Trabalho em projetos internos e de terceiros (boutSex, HYLA App, páginas de captação de contactos). Desenvolvimento full stack, mobile, landing pages e integrações.',
    'Trabalho em projetos internos e de terceiros (boutSex, HYLA App, páginas de captação de contactos). Desenvolvimento full stack, mobile, landing pages e integrações.',
    'Desenvolvimento de sites, web design, edição e manipulação de imagens, projetos pessoais e para clientes. Domínio de tecnologias web, mobile e design.'
  ],
  en: [
    'On the technology innovation team, I develop interfaces and front-end experiences, research technologies for new businesses and collaborate on client solutions.',
    'Developed cybersecurity software solutions across the stack using .NET C# and React.',
    'Digital product development, project management, user experience design, digital marketing, customer support, quality review and strategic leadership. Worked across the entire digital product and service lifecycle.',
    'Led development and technology initiatives at MAG Capitalização, a project that grew into a profitable new business for the group. Built and maintained back-end APIs, implemented Microsoft Power Automate and joined technical meetings with Microsoft in English and Portuguese.',
    'Developed navigation and user experience for Reserva’s e-commerce platform (VTEX.IO, React). Worked with Master Data, APIs, features for other group stores (BAW Clothing), UI/UX design, mobile (React Native) and back-end.',
    'Computer Engineering degree focused on software development, artificial intelligence and data science.',
    'Worked on internal and third-party projects (boutSex, HYLA App, lead landing pages). Full-stack and mobile development, landing pages and integrations.',
    'Worked on internal and third-party projects (boutSex, HYLA App, lead landing pages). Full-stack and mobile development, landing pages and integrations.',
    'Website development, web design, image editing and manipulation, and personal and client projects. Broad experience with web, mobile and design technologies.'
  ],
  es: [
    'En el equipo de innovación tecnológica, desarrollo interfaces y experiencias de front-end, investigo tecnologías para nuevos negocios y colaboro en soluciones para clientes.',
    'Desarrollo de soluciones de software de ciberseguridad con .NET C# y React en todo el stack.',
    'Desarrollo de productos digitales, gestión de proyectos, diseño de experiencia de usuario, marketing digital, atención al cliente, revisión de calidad y liderazgo estratégico. Participación en todo el ciclo de vida de productos y servicios digitales.',
    'Responsable del desarrollo y las iniciativas tecnológicas en MAG Capitalização, un proyecto que se convirtió en un nuevo negocio rentable para el grupo. Desarrollo y mantenimiento de API back-end, implementación de Microsoft Power Automate y reuniones técnicas con Microsoft en inglés y portugués.',
    'Desarrollo de navegación y experiencia de usuario para el comercio electrónico de Reserva (VTEX.IO, React). Trabajo con Master Data, API, funciones para otras tiendas del grupo (BAW Clothing), diseño UI/UX, móvil (React Native) y back-end.',
    'Grado en Ingeniería Informática con enfoque en desarrollo de software, inteligencia artificial y ciencia de datos.',
    'Trabajo en proyectos internos y de terceros (boutSex, HYLA App, páginas de captación). Desarrollo full stack, móvil, landing pages e integraciones.',
    'Trabajo en proyectos internos y de terceros (boutSex, HYLA App, páginas de captación). Desarrollo full stack, móvil, landing pages e integraciones.',
    'Desarrollo de sitios web, diseño web, edición y manipulación de imágenes, proyectos personales y para clientes. Amplio dominio de tecnologías web, móviles y de diseño.'
  ],
  de: [
    'Im Team für technologische Innovation entwickle ich Benutzeroberflächen und Front-End-Erlebnisse, recherchiere Technologien für neue Geschäftsfelder und arbeite an Kundenlösungen mit.',
    'Entwicklung von Softwarelösungen für Cybersicherheit mit .NET C# und React im gesamten Stack.',
    'Entwicklung digitaler Produkte, Projektmanagement, UX-Design, digitales Marketing, Kundenbetreuung, Qualitätsprüfung und strategische Führung. Mitarbeit am gesamten Lebenszyklus digitaler Produkte und Dienste.',
    'Verantwortlich für Entwicklung und Technologieinitiativen bei MAG Capitalização, einem Projekt, das zu einem profitablen neuen Geschäft des Konzerns wurde. Entwicklung und Wartung von Back-End-APIs, Einführung von Microsoft Power Automate und technische Besprechungen mit Microsoft auf Englisch und Portugiesisch.',
    'Entwicklung von Navigation und Nutzererfahrung für den Reserva-Onlinehandel (VTEX.IO, React). Arbeit mit Master Data, APIs, Funktionen für weitere Konzernshops (BAW Clothing), UI/UX, Mobile (React Native) und Back-End.',
    'Studium der Computertechnik mit Schwerpunkt Softwareentwicklung, künstliche Intelligenz und Datenwissenschaft.',
    'Arbeit an internen und externen Projekten (boutSex, HYLA App, Landingpages zur Kontaktgewinnung). Full-Stack- und Mobile-Entwicklung, Landingpages und Integrationen.',
    'Arbeit an internen und externen Projekten (boutSex, HYLA App, Landingpages zur Kontaktgewinnung). Full-Stack- und Mobile-Entwicklung, Landingpages und Integrationen.',
    'Website-Entwicklung, Webdesign, Bildbearbeitung sowie eigene und Kundenprojekte. Breite Erfahrung mit Web-, Mobil- und Designtechnologien.'
  ],
  fr: [
    'Au sein de l’équipe d’innovation technologique, je développe des interfaces et expériences front-end, étudie les technologies pour de nouvelles activités et contribue aux solutions clients.',
    'Développement de solutions logicielles de cybersécurité en full stack avec .NET C# et React.',
    'Développement de produits numériques, gestion de projets, design UX, marketing numérique, service client, contrôle qualité et leadership stratégique. Intervention sur tout le cycle de vie des produits et services numériques.',
    'Responsable du développement et des initiatives technologiques chez MAG Capitalização, un projet devenu une nouvelle activité rentable du groupe. Création et maintenance d’API back-end, mise en place de Microsoft Power Automate et réunions techniques avec Microsoft en anglais et portugais.',
    'Développement de la navigation et de l’expérience utilisateur du commerce en ligne Reserva (VTEX.IO, React). Travail avec Master Data, API, fonctionnalités pour les autres boutiques du groupe (BAW Clothing), UI/UX, mobile (React Native) et back-end.',
    'Diplôme en génie informatique axé sur le développement logiciel, l’intelligence artificielle et la science des données.',
    'Projets internes et externes (boutSex, HYLA App, pages de capture de prospects). Développement full stack et mobile, landing pages et intégrations.',
    'Projets internes et externes (boutSex, HYLA App, pages de capture de prospects). Développement full stack et mobile, landing pages et intégrations.',
    'Création de sites, web design, retouche et manipulation d’images, projets personnels et clients. Large maîtrise des technologies web, mobiles et de design.'
  ],
  'ja-JP': [
    '技術革新チームで画面とフロントエンド体験を開発し、新規事業向け技術を調査し、顧客向けソリューションに協力しています。',
    '.NET C# と React を用いたフルスタックでのサイバーセキュリティソフトウェア開発。',
    'デジタル製品開発、プロジェクト管理、UXデザイン、デジタルマーケティング、顧客対応、品質確認、戦略的リーダーシップを担当。製品とサービスの全ライフサイクルに関わりました。',
    'MAG Capitalização の開発と技術施策を担当し、グループの収益性ある新事業への成長に貢献。バックエンドAPIの開発・保守、Microsoft Power Automate の導入、英語とポルトガル語での Microsoft との技術会議を実施。',
    'Reserva のECサイト（VTEX.IO、React）のナビゲーションとUXを開発。Master Data、API、グループ店舗 BAW Clothing 向け機能、UI/UX、React Native モバイル、バックエンドを担当。',
    'ソフトウェア開発、人工知能、データサイエンスを中心としたコンピューター工学の学位。',
    '社内および外部案件（boutSex、HYLA App、顧客獲得ページ）でフルスタック、モバイル、ランディングページ、連携機能を開発。',
    '社内および外部案件（boutSex、HYLA App、顧客獲得ページ）でフルスタック、モバイル、ランディングページ、連携機能を開発。',
    'ウェブサイト開発、ウェブデザイン、画像編集、個人および顧客案件を担当。ウェブ、モバイル、デザイン技術を幅広く経験。'
  ],
  ko: [
    '기술 혁신팀에서 인터페이스와 프런트엔드 경험을 개발하고 신규 사업 기술을 조사하며 고객 솔루션에 협력합니다.',
    '.NET C# 및 React를 활용한 사이버 보안 소프트웨어 풀스택 개발.',
    '디지털 제품 개발, 프로젝트 관리, UX 디자인, 디지털 마케팅, 고객 지원, 품질 검토와 전략적 리더십을 담당했습니다. 제품과 서비스의 전체 수명 주기에 참여했습니다.',
    'MAG Capitalização의 개발과 기술 사업을 담당하여 그룹의 수익성 있는 신규 사업 성장에 기여했습니다. 백엔드 API 개발 및 유지보수, Microsoft Power Automate 도입, 영어와 포르투갈어로 Microsoft 기술 회의에 참여했습니다.',
    'Reserva 전자상거래(VTEX.IO, React)의 탐색 및 사용자 경험을 개발했습니다. Master Data, API, 그룹 매장 BAW Clothing 기능, UI/UX, React Native 모바일과 백엔드를 담당했습니다.',
    '소프트웨어 개발, 인공지능 및 데이터 과학에 중점을 둔 컴퓨터 공학 학위 과정.',
    '내부 및 외부 프로젝트(boutSex, HYLA App, 잠재 고객 유치 페이지)에서 풀스택, 모바일, 랜딩 페이지 및 통합을 개발했습니다.',
    '내부 및 외부 프로젝트(boutSex, HYLA App, 잠재 고객 유치 페이지)에서 풀스택, 모바일, 랜딩 페이지 및 통합을 개발했습니다.',
    '웹사이트 개발, 웹 디자인, 이미지 편집 및 개인·고객 프로젝트를 수행했습니다. 웹, 모바일 및 디자인 기술에 폭넓은 경험이 있습니다.'
  ],
  ru: [
    'В команде технологических инноваций я разрабатываю интерфейсы и фронтенд, изучаю технологии для новых бизнесов и участвую в создании решений для клиентов.',
    'Разработка программных решений для кибербезопасности на .NET C# и React по всему стеку.',
    'Разработка цифровых продуктов, управление проектами, UX-дизайн, цифровой маркетинг, поддержка клиентов, проверка качества и стратегическое руководство. Работа на всех этапах жизненного цикла продуктов и услуг.',
    'Руководство разработкой и технологическими инициативами в MAG Capitalização, проекте, ставшем новым прибыльным бизнесом группы. Создание и поддержка серверных API, внедрение Microsoft Power Automate и технические встречи с Microsoft на английском и португальском.',
    'Разработка навигации и пользовательского опыта интернет-магазина Reserva (VTEX.IO, React). Работа с Master Data, API, функциями для других магазинов группы (BAW Clothing), UI/UX, мобильной частью (React Native) и бэкендом.',
    'Обучение компьютерной инженерии с упором на разработку ПО, искусственный интеллект и анализ данных.',
    'Работа над внутренними и сторонними проектами (boutSex, HYLA App, страницы привлечения клиентов). Full-stack и мобильная разработка, лендинги и интеграции.',
    'Работа над внутренними и сторонними проектами (boutSex, HYLA App, страницы привлечения клиентов). Full-stack и мобильная разработка, лендинги и интеграции.',
    'Разработка сайтов, веб-дизайн, обработка изображений, личные и клиентские проекты. Широкий опыт веб-, мобильных и дизайнерских технологий.'
  ]
} satisfies Partial<Record<Locale, string[]>>;

export function careerDescription(locale: Locale, index: number, original: string | null | undefined) {
  return locale === 'pt-BR' ? original : descriptions[locale][index] ?? original;
}

const roles = {
  'pt-PT': ['Programador web full-stack','Programador Full Stack (Intermédio II)','Programador Full Stack / UX Designer / CEO','Programador Back-end','Programador Front-end','Engenharia Informática','Programador Full Stack','Programador Full Stack — Estagiário','Programador Full Stack / Web Designer / UI/UX / Mobile / SEO / Redator'],
  en: ['Full-stack web developer','Full-stack developer (Mid-level II)','Full-stack developer / UX Designer / CEO','Back-end developer','Front-end developer','Computer Engineering','Full-stack developer','Full-stack developer — Trainee','Full-stack developer / Web Designer / UI/UX / Mobile / SEO / Copywriter'],
  es: ['Desarrollador web full stack','Desarrollador full stack (Intermedio II)','Desarrollador full stack / UX Designer / CEO','Desarrollador back-end','Desarrollador front-end','Ingeniería Informática','Desarrollador full stack','Desarrollador full stack — Trainee','Desarrollador full stack / Diseñador web / UI/UX / Móvil / SEO / Redactor'],
  de: ['Full-Stack-Webentwickler','Full-Stack-Entwickler (Mid-Level II)','Full-Stack-Entwickler / UX Designer / CEO','Back-End-Entwickler','Front-End-Entwickler','Computertechnik','Full-Stack-Entwickler','Full-Stack-Entwickler — Trainee','Full-Stack-Entwickler / Webdesign / UI/UX / Mobile / SEO / Redaktion'],
  fr: ['Développeur web full stack','Développeur full stack (Intermédiaire II)','Développeur full stack / UX Designer / CEO','Développeur back-end','Développeur front-end','Génie informatique','Développeur full stack','Développeur full stack — Stagiaire','Développeur full stack / Web design / UI/UX / Mobile / SEO / Rédaction'],
  'ja-JP': ['フルスタックWeb開発者','フルスタック開発者（中級II）','フルスタック開発者 / UXデザイナー / CEO','バックエンド開発者','フロントエンド開発者','コンピューター工学','フルスタック開発者','フルスタック開発者 — 研修生','フルスタック開発 / Webデザイン / UI/UX / モバイル / SEO / 執筆'],
  ko: ['풀스택 웹 개발자','풀스택 개발자 (중급 II)','풀스택 개발자 / UX 디자이너 / CEO','백엔드 개발자','프런트엔드 개발자','컴퓨터공학','풀스택 개발자','풀스택 개발자 — 연수생','풀스택 개발 / 웹 디자인 / UI/UX / 모바일 / SEO / 글쓰기'],
  ru: ['Веб-разработчик полного стека','Разработчик полного стека (Middle II)','Разработчик полного стека / UX-дизайнер / CEO','Бэкенд-разработчик','Фронтенд-разработчик','Компьютерная инженерия','Разработчик полного стека','Разработчик полного стека — стажёр','Разработка полного стека / веб-дизайн / UI/UX / мобильная разработка / SEO / редактура']
} satisfies Partial<Record<Locale, string[]>>;
export function careerRole(locale: Locale, index: number, original: string | null | undefined) {
  if (locale === 'pt-BR') return original;
  const role = roles[locale][index];
  const technologies: Record<number,string> = { 0:' (Node.js / .NET C# / UX)', 1:' — .NET C# / React', 3:' (Angular / .NET C#)', 4:' (VTEX / React)' };
  return role ? role + (technologies[index] ?? '') : original;
}

const careerTerms = ['Remoto','Híbrido','Tempo integral','Autônomo','Terceirizado','Gestão de Projetos','Prototipação','Integrações de API','Automação de Processos','Inteligência Artificial','Marketing Digital','Atendimento ao Cliente','Qualidade de Software','atual'];
const termCopy = {
  'pt-PT':['Remoto','Híbrido','Tempo inteiro','Trabalhador independente','Subcontratado','Gestão de projetos','Prototipagem','Integrações de API','Automatização de processos','Inteligência artificial','Marketing digital','Apoio ao cliente','Qualidade de software','atual'],
  en:['Remote','Hybrid','Full-time','Self-employed','Contractor','Project management','Prototyping','API integrations','Process automation','Artificial intelligence','Digital marketing','Customer support','Software quality','present'],
  es:['Remoto','Híbrido','Tiempo completo','Autónomo','Contratista','Gestión de proyectos','Prototipado','Integraciones de API','Automatización de procesos','Inteligencia artificial','Marketing digital','Atención al cliente','Calidad de software','actualidad'],
  de:['Remote','Hybrid','Vollzeit','Selbstständig','Auftragnehmer','Projektmanagement','Prototyping','API-Integration','Prozessautomatisierung','Künstliche Intelligenz','Digitales Marketing','Kundenbetreuung','Softwarequalität','heute'],
  fr:['À distance','Hybride','Temps plein','Indépendant','Sous-traitant','Gestion de projet','Prototypage','Intégrations API','Automatisation des processus','Intelligence artificielle','Marketing numérique','Service client','Qualité logicielle','aujourd’hui'],
  'ja-JP':['リモート','ハイブリッド','フルタイム','自営業','業務委託','プロジェクト管理','プロトタイピング','API連携','業務自動化','人工知能','デジタルマーケティング','顧客対応','ソフトウェア品質','現在'],
  ko:['원격','하이브리드','정규 근무','자영업','계약직','프로젝트 관리','프로토타이핑','API 통합','프로세스 자동화','인공지능','디지털 마케팅','고객 지원','소프트웨어 품질','현재'],
  ru:['Удалённо','Гибридно','Полная занятость','Самозанятый','Подрядчик','Управление проектами','Прототипирование','Интеграции API','Автоматизация процессов','Искусственный интеллект','Цифровой маркетинг','Поддержка клиентов','Качество ПО','настоящее время']
} satisfies Partial<Record<Locale,string[]>>;
export function careerTerm(locale: Locale, value: string) {
  if (locale === 'pt-BR') return value;
  const index = careerTerms.indexOf(value);
  return index < 0 ? value : termCopy[locale][index] ?? value;
}
export function careerDate(locale: Locale, value: string) {
  return value.replace('atual', careerTerm(locale, 'atual'));
}
