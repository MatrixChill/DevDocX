/**
 * Developer communities directory.
 *
 * Editorial rules:
 * - only public, official destinations are linked; a Discord invite is never
 *   guessed, so rows link the community's own page instead of a raw invite;
 * - no member counts, activity metrics or popularity claims: those numbers
 *   change and were not measured here;
 * - `language` describes the main language of the community, not the UI.
 */

import { COMMUNITIES_037 } from "./ecosystem-037-communities";

export const COMMUNITY_AREAS = ["frontend", "backend", "fullstack", "ai", "design", "creative", "games", "desktop", "mobile", "security", "open-source", "career", "beginners"] as const;
export type CommunityArea = (typeof COMMUNITY_AREAS)[number];

export const COMMUNITY_AREA_LABEL: Record<CommunityArea, { pt: string; en: string }> = {
  frontend: { pt: "Frontend", en: "Frontend" },
  backend: { pt: "Backend", en: "Backend" },
  fullstack: { pt: "Full-stack", en: "Full-stack" },
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  design: { pt: "Design", en: "Design" },
  creative: { pt: "Creative coding", en: "Creative coding" },
  games: { pt: "Jogos", en: "Games" },
  desktop: { pt: "Desktop", en: "Desktop" },
  mobile: { pt: "Mobile", en: "Mobile" },
  security: { pt: "Cibersegurança", en: "Cybersecurity" },
  "open-source": { pt: "Open source", en: "Open source" },
  career: { pt: "Carreira", en: "Career" },
  beginners: { pt: "Iniciantes", en: "Beginners" },
};

export type CommunityPlatform = "forum" | "discord" | "reddit" | "github" | "website" | "news";
export type CommunityAvailability = "open" | "check";

export type CommunityEntry = {
  id: string;
  name: string;
  area: CommunityArea;
  platform: CommunityPlatform;
  language: string;
  audiencePt: string;
  audienceEn: string;
  purposePt: string;
  purposeEn: string;
  url: string;
  rulesUrl?: string;
  availability: CommunityAvailability;
  note?: string;
  verifiedAt: string;
};

const VERIFIED = "2026-12-08";

type Row = [
  id: string, name: string, area: CommunityArea, platform: CommunityPlatform, language: string,
  audiencePt: string, audienceEn: string, purposePt: string, purposeEn: string,
  url: string, rulesUrl?: string, availability?: CommunityAvailability, note?: string,
];

const ROWS: Row[] = [
  ["stackoverflow", "Stack Overflow", "fullstack", "forum", "English", "Programadores de todos os níveis", "Developers of all levels", "Perguntas técnicas com respostas votadas e revisão da comunidade.", "Technical questions with voted answers and community review.", "https://stackoverflow.com/", "https://stackoverflow.com/conduct"],
  ["devto", "DEV Community", "fullstack", "website", "English", "Autores e leitores técnicos", "Technical writers and readers", "Artigos de programação com comentários e séries.", "Programming articles with comments and series.", "https://dev.to/", "https://dev.to/code-of-conduct"],
  ["github-discussions", "GitHub Discussions", "open-source", "github", "English", "Mantenedores e contribuidores", "Maintainers and contributors", "Fóruns por repositório, integrados com issues e releases.", "Per-repository forums integrated with issues and releases.", "https://docs.github.com/en/discussions", "https://docs.github.com/en/site-policy/github-terms/github-community-guidelines"],
  ["hacker-news", "Hacker News", "fullstack", "news", "English", "Comunidade técnica e empreendedores", "Technical and startup community", "Discussão de notícias e projetos, com foco em tecnologia.", "News and project discussion with a technology focus.", "https://news.ycombinator.com/", "https://news.ycombinator.com/newsguidelines.html"],
  ["freecodecamp", "freeCodeCamp Forum", "beginners", "forum", "English", "Quem está a aprender a programar", "People learning to code", "Ajuda em exercícios e percursos gratuitos de aprendizagem.", "Help with exercises and free learning paths.", "https://forum.freecodecamp.org/", "https://www.freecodecamp.org/news/code-of-conduct/"],
  ["hashnode", "Hashnode", "fullstack", "website", "English", "Escritores técnicos", "Technical writers", "Blogs técnicos próprios com comunidade de leitura.", "Personal technical blogs with a reading community.", "https://hashnode.com/", "https://hashnode.com/code-of-conduct"],
  ["indie-hackers", "Indie Hackers", "career", "website", "English", "Fundadores e produtos independentes", "Founders and independent products", "Conversas sobre produtos, receita e construção em pequena escala.", "Conversations about products, revenue and small-scale building.", "https://www.indiehackers.com/", "https://www.indiehackers.com/guidelines"],
  ["codepen", "CodePen", "frontend", "website", "English", "Frontend e creative coding", "Frontend and creative coding", "Demos editáveis de HTML, CSS e JavaScript.", "Editable HTML, CSS and JavaScript demos.", "https://codepen.io/"],
  ["frontend-mentor", "Frontend Mentor", "frontend", "website", "English", "Quem pratica frontend", "People practising frontend", "Desafios de interface com revisão da comunidade.", "Interface challenges with community feedback.", "https://www.frontendmentor.io/"],
  ["reactiflux", "Reactiflux", "frontend", "discord", "English", "React e ecossistema JavaScript", "React and the JavaScript ecosystem", "Comunidade de React com canais por tema; entrada pela página oficial.", "A React community with topic channels; entry via the official page.", "https://www.reactiflux.com/", undefined, "open", "O convite é publicado no site oficial; não é reproduzido aqui."],
  ["python-discord", "Python Discord", "backend", "discord", "English", "Python de todos os níveis", "Python at all levels", "Ajuda, projetos e eventos numa comunidade Python.", "Help, projects and events in a Python community.", "https://pythondiscord.com/", "https://pythondiscord.com/pages/code-of-conduct/", "open", "Entrada pelo site oficial."],
  ["threejs-forum", "three.js forum", "creative", "forum", "English", "WebGL e 3D na web", "WebGL and 3D on the web", "Discussão técnica sobre cenas, shaders e desempenho.", "Technical discussion of scenes, shaders and performance.", "https://discourse.threejs.org/", "https://discourse.threejs.org/faq"],
  ["godot-forum", "Godot Forum", "games", "forum", "English", "Desenvolvimento de jogos", "Game development", "Ajuda e discussão sobre a engine Godot.", "Help and discussion around the Godot engine.", "https://forum.godotengine.org/", "https://godotengine.org/code-of-conduct"],
  ["unity-discussions", "Unity Discussions", "games", "forum", "English", "Desenvolvimento de jogos", "Game development", "Fórum oficial da Unity para engine, ferramentas e publicação.", "Unity's official forum for the engine, tools and publishing.", "https://discussions.unity.com/"],
  ["blender-artists", "Blender Artists", "creative", "forum", "English", "3D, arte e animação", "3D, art and animation", "Comunidade de arte 3D em torno do Blender.", "A 3D art community around Blender.", "https://blenderartists.org/", "https://blenderartists.org/faq"],
  ["figma-community", "Figma Community", "design", "website", "English", "Designers de produto", "Product designers", "Ficheiros, plugins e recursos publicados pela comunidade.", "Files, plugins and resources published by the community.", "https://www.figma.com/community", "https://www.figma.com/community/guidelines"],
  ["dribbble", "Dribbble", "design", "website", "English", "Designers visuais", "Visual designers", "Portfólios e shots de design com comentários.", "Design portfolios and shots with comments.", "https://dribbble.com/", "https://dribbble.com/terms"],
  ["owasp-community", "OWASP Community", "security", "website", "English", "Segurança defensiva e AppSec", "Defensive security and AppSec", "Projetos, capítulos locais e materiais abertos de segurança.", "Projects, local chapters and open security material.", "https://owasp.org/", "https://owasp.org/www-policy/operational/code-of-conduct"],
  ["security-stackexchange", "Information Security Stack Exchange", "security", "forum", "English", "Profissionais e estudantes de segurança", "Security professionals and students", "Perguntas de segurança com respostas revistas.", "Security questions with reviewed answers.", "https://security.stackexchange.com/", "https://security.stackexchange.com/help/be-nice"],
  ["opensource-guides", "Open Source Guides", "open-source", "website", "English", "Quem quer contribuir", "People who want to contribute", "Guias práticos para contribuir e manter projetos.", "Practical guides to contributing and maintaining projects.", "https://opensource.guide/", "https://opensource.guide/code-of-conduct/"],
  ["exercism", "Exercism", "beginners", "website", "English", "Quem pratica exercícios", "People practising exercises", "Exercícios com mentoria humana em várias linguagens.", "Exercises with human mentoring across languages.", "https://exercism.org/", "https://exercism.org/code-of-conduct"],
  ["tabnews", "TabNews", "fullstack", "website", "Português", "Comunidade técnica lusófona", "Portuguese-speaking technical community", "Discussão de tecnologia em português, com conteúdo original.", "Technology discussion in Portuguese with original content.", "https://www.tabnews.com.br/"],
  ["python-portugal", "Python Portugal", "backend", "website", "Português", "Comunidade Python em Portugal", "Python community in Portugal", "Encontros e comunidade Python em Portugal.", "Meetups and the Python community in Portugal.", "https://python.pt/", undefined, "check", "Confirma o canal de entrada na página oficial."],
  ["php-portugal", "PHP Portugal", "backend", "website", "Português", "Comunidade PHP em Portugal", "PHP community in Portugal", "Comunidade e encontros de PHP em Portugal.", "The PHP community and meetups in Portugal.", "https://php.pt/", undefined, "check", "Confirma a ligação oficial antes de participar."],
  ["flutter-community", "Flutter Community", "mobile", "website", "English", "Mobile com Flutter", "Mobile with Flutter", "Recursos e canais mantidos pela comunidade Flutter.", "Resources and channels maintained by the Flutter community.", "https://flutter.dev/community", "https://flutter.dev/community"],
  ["dotnet-community", ".NET Community", "desktop", "website", "English", "Desktop e backend .NET", ".NET desktop and backend", "Canais oficiais da comunidade .NET.", "Official .NET community channels.", "https://dotnet.microsoft.com/platform/community", "https://dotnet.microsoft.com/platform/community"],
  ["learnprogramming", "r/learnprogramming", "beginners", "reddit", "English", "Quem está a começar", "People starting out", "Perguntas de aprendizagem com respostas e recursos para iniciantes.", "Learning questions with answers and beginner resources.", "https://www.reddit.com/r/learnprogramming/"],
  ["webdev", "r/webdev", "frontend", "reddit", "English", "Frontend e web em geral", "Frontend and the web in general", "Discussão de carreira, ferramentas e problemas reais de web.", "Career, tooling and real web problems.", "https://www.reddit.com/r/webdev/"],
  ["vue-land", "Vue Land", "frontend", "discord", "English", "Vue e o seu ecossistema", "Vue and its ecosystem", "Comunidade de Vue com canais de ajuda; entrada pela página oficial.", "A Vue community with help channels; entry via the official page.", "https://vue-land.github.io/", "https://vue-land.github.io/faq", "open", "O convite é publicado na página oficial; não é copiado aqui."],
  ["svelte-discord", "Svelte Discord", "frontend", "discord", "English", "Svelte e SvelteKit", "Svelte and SvelteKit", "Canais oficiais da comunidade Svelte.", "Official Svelte community channels.", "https://svelte.dev/chat"],
  ["astro-discord", "Astro Discord", "frontend", "discord", "English", "Astro e sites de conteúdo", "Astro and content sites", "Comunidade oficial do Astro, com ajuda e anúncios.", "Official Astro community with help and announcements.", "https://astro.build/chat"],
  ["kaggle", "Kaggle Discussions", "ai", "website", "English", "Dados e machine learning", "Data and machine learning", "Discussões, notebooks e competições de ciência de dados.", "Data-science discussions, notebooks and competitions.", "https://www.kaggle.com/discussions"],
  ["huggingface-forum", "Hugging Face Forum", "ai", "forum", "English", "Modelos abertos e inferência", "Open models and inference", "Fórum oficial sobre modelos, datasets e bibliotecas.", "Official forum for models, datasets and libraries.", "https://discuss.huggingface.co/"],
  ["gamedev-net", "GameDev.net", "games", "forum", "English", "Programação e arte de jogos", "Game programming and art", "Fórum de longa data sobre desenvolvimento de jogos.", "A long-running game development forum.", "https://gamedev.net/forums/"],
  ["portugal-a-programar", "Portugal-a-Programar", "fullstack", "forum", "Português", "Programadores em Portugal", "Developers in Portugal", "Fórum português com ajuda técnica e projetos.", "Portuguese forum with technical help and projects.", "https://www.portugal-a-programar.pt/"],
  ["pyladies", "PyLadies", "beginners", "website", "English", "Mulheres na comunidade Python", "Women in the Python community", "Rede global de grupos locais com mentoria e encontros.", "Global network of local groups with mentoring and meetups.", "https://pyladies.com/"],
];

const BASE_COMMUNITIES: CommunityEntry[] = ROWS.map((row) => {
  const [id, name, area, platform, language, audiencePt, audienceEn, purposePt, purposeEn, url, rulesUrl, availability = "open", note] = row;
  return { id, name, area, platform, language, audiencePt, audienceEn, purposePt, purposeEn, url, rulesUrl, availability, note, verifiedAt: VERIFIED };
});

export const COMMUNITIES: CommunityEntry[] = [...BASE_COMMUNITIES, ...COMMUNITIES_037];

export const COMMUNITY_STATS = {
  total: COMMUNITIES.length,
  languages: new Set(COMMUNITIES.map((entry) => entry.language)).size,
  areas: new Set(COMMUNITIES.map((entry) => entry.area)).size,
  check: COMMUNITIES.filter((entry) => entry.availability === "check").length,
};
