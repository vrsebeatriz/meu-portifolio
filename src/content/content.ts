// Todo o texto do site, em PT e EN. Edite aqui — os componentes só leem.

export type Lang = "pt" | "en";

export type Category = "fullstack" | "ai-security" | "design";

export type Project = {
  slug: string;
  title: string;
  year: string;
  categories: Category[];
  image: string;
  link?: string;
  github?: string;
  // Documento para leitura, um PDF por idioma (em /public).
  paper?: Record<Lang, string>;
  role: Record<Lang, string>;
  // Frase curta; o trecho entre ** ** aparece em negrito.
  summary: Record<Lang, string>;
  stack: string[];
};

export const links = {
  email: "anabaraujo009@gmail.com",
  github: "https://github.com/vrsebeatriz",
  linkedin: "https://www.linkedin.com/in/ana-beatriz-araujo-silva",
};

export const projects: Project[] = [
  {
    slug: "robonorte",
    title: "RoboNorte",
    year: "2026",
    categories: ["fullstack"],
    image: "/images/robonorte.png",
    link: "https://www.robonorte.com.br/",
    role: { pt: "Freelancer · full stack", en: "Freelance · full stack" },
    summary: {
      pt: "Loja virtual de robótica desenvolvida e publicada para o cliente: vitrine em React, API em Express sobre Supabase e **pagamentos via Mercado Pago (PIX, boleto e cartão)**.",
      en: "Robotics online store built and launched for the client: React storefront, Express API on Supabase and **Mercado Pago payments (PIX, boleto and cards)**.",
    },
    stack: ["React", "TypeScript", "Express", "Supabase", "Mercado Pago"],
  },
  {
    slug: "cypherguard",
    title: "CypherGuard AI",
    year: "2026",
    categories: ["ai-security"],
    image: "/images/cypherguard.jpg",
    github: "https://github.com/vrsebeatriz/CypherGuard-IA",
    paper: { pt: "/cypherguard-tcc.pdf", en: "/cypherguard-thesis-en.pdf" },
    role: { pt: "Projeto autoral · open source", en: "Personal project · open source" },
    summary: {
      pt: "Análise estática de segurança para JavaScript/Node.js: combina regras do Semgrep, taint tracking em AST, cálculo de entropia e auditoria de dependências (OSV.dev), com saída em SARIF 2.1.0. **Um LLM local faz a triagem dos achados e propõe correções, sem enviar código a terceiros.**",
      en: "Static security analysis for JavaScript/Node.js: combines Semgrep rules, AST-based taint tracking, entropy scoring and dependency auditing (OSV.dev), with SARIF 2.1.0 output. **A local LLM triages findings and proposes fixes, without sending code to third parties.**",
    },
    stack: ["TypeScript", "Node.js", "Semgrep", "Ollama", "SARIF"],
  },
  {
    slug: "jarlyne",
    title: "Jarlyne Martins Studio",
    year: "2026",
    categories: ["fullstack", "design"],
    image: "/images/jarlyne.png",
    link: "https://jarlynemartins.space/",
    role: { pt: "Freelancer · full stack", en: "Freelance · full stack" },
    summary: {
      pt: "Aplicação web mobile-first para uma profissional de estética, que **confirma e lembra os horários automaticamente pela API do WhatsApp**.",
      en: "Mobile-first web app for a beauty professional that **confirms and reminds appointments automatically through the WhatsApp API**.",
    },
    stack: ["React", "Tailwind CSS", "WhatsApp API"],
  },
  {
    slug: "taskflow",
    title: "TaskFlow Pro",
    year: "2025",
    categories: ["fullstack", "ai-security"],
    image: "/images/taskflow.jpg",
    github: "https://github.com/vrsebeatriz/TaskFlow",
    role: { pt: "Projeto pessoal", en: "Personal project" },
    summary: {
      pt: "Aplicativo de organização pessoal que reúne tarefas, hábitos, treino, dieta e finanças, com **análise financeira via Google Gemini**. Monorepo com API em Express e front-end React como PWA.",
      en: "Personal organization app that brings together tasks, habits, workouts, diet and finances, with **financial insights from Google Gemini**. Monorepo with an Express API and a React PWA front end.",
    },
    stack: ["React", "Node.js", "Gemini API", "PWA"],
  },
];

export type TimelineItem = {
  period: Record<Lang, string>;
  title: Record<Lang, string>;
  org: string;
  note: Record<Lang, string>;
};

export const experience: TimelineItem[] = [
  {
    period: { pt: "set 2026 — hoje", en: "Sep 2026 — now" },
    title: { pt: "Desenvolvedora Full Stack", en: "Full Stack Developer" },
    org: "EBIA Hub",
    note: {
      pt: "Back-end e modelagem de dados em Supabase/PostgreSQL, com controle de acesso por Row Level Security e testes de banco em CI (de 116 para 433). Atua no VISI, app desktop de segurança industrial com IA, e lançou o portal de apuração das eleições de 2026.",
      en: "Back end and data modeling on Supabase/PostgreSQL, with Row Level Security access control and database tests in CI (from 116 to 433). Works on VISI, an AI-powered industrial safety desktop app, and launched the 2026 election results portal.",
    },
  },
  {
    period: { pt: "set 2025 — dez 2026", en: "Sep 2025 — Dec 2026" },
    title: { pt: "Pesquisadora de Iniciação Científica (PIBIC)", en: "Undergraduate Research Fellow (PIBIC)" },
    org: "UERN",
    note: {
      pt: "IA aplicada ao apoio diagnóstico do Transtorno do Espectro Autista. Detalhes na seção de pesquisa.",
      en: "AI to support the diagnosis of Autism Spectrum Disorder. Details in the research section.",
    },
  },
  {
    period: { pt: "mar — ago 2026", en: "Mar — Aug 2026" },
    title: { pt: "Desenvolvedora Full Stack Freelancer", en: "Freelance Full Stack Developer" },
    org: "Areia Branca, RN",
    note: {
      pt: "Projetos para clientes, do levantamento de requisitos à publicação: loja virtual da RoboNorte e app de agendamentos da Jarlyne Martins.",
      en: "Client projects from requirements to launch: the RoboNorte online store and Jarlyne Martins' booking app.",
    },
  },
  {
    period: { pt: "2023 — 2026", en: "2023 — 2026" },
    title: { pt: "Bacharelado em Ciência da Computação", en: "B.Sc. in Computer Science" },
    org: "UERN",
    note: { pt: "Graduação concluída. Participação no CSBC.", en: "Completed. Attended CSBC." },
  },
  {
    period: { pt: "jun 2026", en: "Jun 2026" },
    title: { pt: "Automate Cybersecurity Tasks with Python", en: "Automate Cybersecurity Tasks with Python" },
    org: "Google · Coursera",
    note: { pt: "Certificação em automação de tarefas de segurança com Python.", en: "Certificate in automating security tasks with Python." },
  },
  {
    period: { pt: "2019 — 2022", en: "2019 — 2022" },
    title: { pt: "Técnico em Eletrotécnica", en: "Technical Diploma in Electrotechnics" },
    org: "IFRN",
    note: { pt: "Curso técnico integrado ao ensino médio.", en: "Technical program integrated with high school." },
  },
];

export const skills: { area: Record<Lang, string>; items: string }[] = [
  { area: { pt: "Linguagens", en: "Languages" }, items: "TypeScript, JavaScript, Python, SQL" },
  { area: { pt: "Front-end", en: "Front end" }, items: "React, Tailwind CSS, Tauri" },
  { area: { pt: "Back-end e dados", en: "Back end & data" }, items: "Node.js (Express), Django REST Framework, Supabase, PostgreSQL" },
  { area: { pt: "Segurança", en: "Security" }, items: "OWASP Top 10, SAST (Semgrep), SARIF, Row Level Security, JWT" },
  { area: { pt: "IA", en: "AI" }, items: "Integração com LLMs (Claude, Gemini, Ollama)" },
  { area: { pt: "Testes e DevOps", en: "Testing & DevOps" }, items: "Vitest, pgTAP, GitHub Actions, Docker, Git, Linux" },
];

export const dict = {
  pt: {
    skip: "Pular para o conteúdo",
    nav: { research: "Pesquisa", work: "Trabalhos", about: "Sobre", contact: "Contato", menu: "Menu", close: "Fechar" },
    toggles: {
      motion: "Animações",
      dark: "Modo escuro",
      lang: "English",
    },
    hero: {
      lines: ["Engenheira", "de software"],
      meta: ["Desenvolvedora full stack · Ciência da Computação, UERN", "Areia Branca, RN · Aberta a trabalho remoto"],
      hint: "Mova o cursor para ler o código. Clique para girar.",
      hintTouch: "Toque para mandar uma onda.",
      scroll: "Rolar",
    },
    statement:
      "Escrevo software pensando em quem vai usá-lo e em quem pode tentar quebrá-lo. Full stack, com foco em segurança e inteligência artificial.",
    research: {
      label: "Pesquisa em destaque",
      kicker: "PIBIC · UERN · set 2025 — dez 2026",
      lines: ["IA no apoio", "ao diagnóstico", "do autismo"],
      intro:
        "Projeto de iniciação científica que investiga como modelos de linguagem podem apoiar o diagnóstico do Transtorno do Espectro Autista (TEA) em crianças, a partir de dados clínicos e de uma ontologia das características do transtorno.",
      steps: [
        { title: "Dados", text: "Análise exploratória, em Python e pandas, de uma base com 116 crianças com TEA." },
        { title: "Ontologia", text: "Construção de uma ontologia que organiza as características do transtorno." },
        { title: "Modelos", text: "Avaliação de LLMs locais (Llama 3 e Mistral, via Ollama) na predição do nível de suporte, comparando acurácia e matrizes de confusão." },
        { title: "Chatbot", text: "Desenvolvimento de um chatbot de apoio ao diagnóstico." },
      ],
      stat: "crianças na base analisada",
      statNote: "Cada caractere representa uma criança.",
      models: "LLMs locais comparados",
    },
    work: {
      label: "Trabalhos selecionados",
      live: "No ar",
      site: "Ver projeto",
      code: "Ver código",
      paper: "Ler o TCC (PDF)",
    },
    marquee: ["Full stack", "Segurança de aplicações", "IA", "React", "TypeScript", "Pesquisa"],
    about: {
      label: "Sobre",
      hi: "Oi, eu sou",
      name: "Ana Beatriz",
      body: [
        "Sou desenvolvedora full stack, bacharela em Ciência da Computação pela UERN. Trabalho principalmente com React, TypeScript, Node.js, Python e PostgreSQL.",
        "Na EBIA Hub, sou desenvolvedora full stack e trabalho com back-end, modelagem de dados e controle de acesso com Row Level Security. Em paralelo, pesquiso IA aplicada ao diagnóstico do autismo (PIBIC) e mantenho o CypherGuard AI, ferramenta open source de análise de segurança.",
      ],
      side: "Uso IA para ganhar velocidade, com revisão criteriosa: código que vai para produção precisa ser compreendido por quem o assina.",
      path: "Trajetória",
      skills: "Competências",
      langs: "Português (nativo) · Inglês (avançado) · Francês (iniciante)",
    },
    contact: {
      lines: ["Vamos", "conversar!"],
      email: "E-mail",
      copy: "Copiar",
      copied: "Copiado",
      open: "Abrir",
      top: "Voltar ao topo",
      place: "Areia Branca, RN",
      drop: "Mais um byte antes de ir?",
    },
  },
  en: {
    skip: "Skip to content",
    nav: { research: "Research", work: "Work", about: "About", contact: "Contact", menu: "Menu", close: "Close" },
    toggles: {
      motion: "Animations",
      dark: "Dark mode",
      lang: "Português",
    },
    hero: {
      lines: ["Software", "engineer"],
      meta: ["Full stack developer · B.Sc. Computer Science, UERN", "Areia Branca, Brazil · Open to remote"],
      hint: "Move the cursor to read the code. Click to spin.",
      hintTouch: "Tap to send a wave.",
      scroll: "Scroll",
    },
    statement:
      "I write software with two people in mind: whoever will use it, and whoever might try to break it. Full stack, with a focus on security and artificial intelligence.",
    research: {
      label: "Featured research",
      kicker: "PIBIC · UERN · Sep 2025 — Dec 2026",
      lines: ["AI to support", "autism", "diagnosis"],
      intro:
        "Undergraduate research project investigating how language models can support the diagnosis of Autism Spectrum Disorder (ASD) in children, based on clinical data and an ontology of the disorder's characteristics.",
      steps: [
        { title: "Data", text: "Exploratory analysis, in Python and pandas, of a dataset of 116 children with ASD." },
        { title: "Ontology", text: "Building an ontology that organizes the characteristics of the disorder." },
        { title: "Models", text: "Evaluating local LLMs (Llama 3 and Mistral, via Ollama) at predicting support level, comparing accuracy and confusion matrices." },
        { title: "Chatbot", text: "Development of a diagnosis-support chatbot." },
      ],
      stat: "children in the analyzed dataset",
      statNote: "Each character stands for one child.",
      models: "local LLMs compared",
    },
    work: {
      label: "Selected work",
      live: "Live",
      site: "View project",
      code: "View code",
      paper: "Read the thesis (PDF)",
    },
    marquee: ["Full stack", "Application security", "AI", "React", "TypeScript", "Research"],
    about: {
      label: "About",
      hi: "Hi, I'm",
      name: "Ana Beatriz",
      body: [
        "I'm a full stack developer with a B.Sc. in Computer Science from UERN. I work mainly with React, TypeScript, Node.js, Python and PostgreSQL.",
        "At EBIA Hub, I'm a full stack developer working across the back end, data modeling and access control with Row Level Security. In parallel, I research AI for autism diagnosis (PIBIC) and maintain CypherGuard AI, an open source security analysis tool.",
      ],
      side: "I use AI to move faster, with careful review: code that ships should be understood by whoever signs off on it.",
      path: "Path",
      skills: "Skills",
      langs: "Portuguese (native) · English (advanced) · French (beginner)",
    },
    contact: {
      lines: ["Let's", "talk!"],
      email: "Email",
      copy: "Copy",
      copied: "Copied",
      open: "Open",
      top: "Back to top",
      place: "Areia Branca, Brazil",
      drop: "One more byte before you go?",
    },
  },
} as const;

export type Dict = (typeof dict)[Lang];
