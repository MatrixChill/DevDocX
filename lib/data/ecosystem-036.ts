/**
 * DevDocX 0.36 discovery datasets.
 *
 * Rules for this file:
 * - a feed item keeps the title, date and link published by an approved source;
 *   its description is written by DevDocX, never copied;
 * - package versions were read from the official registry on the stated date;
 *   no download count or security guarantee is stored;
 * - repository stars are dated GitHub API values, shown as popularity only;
 * - a challenge row is a permanent platform, not a dated event. Expired events
 *   are not used to fill the calendar;
 * - career rows are learning resources or boards, never invented vacancies.
 */

import { PACKAGES_037 } from "./ecosystem-037-packages";
import { REPOSITORIES_037 } from "./ecosystem-037-repos";
import { DOCUMENTATION_037 } from "./ecosystem-037-docs";

export const ECOSYSTEM_CHECKED_AT = "2026-12-10";

export type FeedDomain =
  | "ai"
  | "web"
  | "languages"
  | "frameworks"
  | "creative"
  | "security"
  | "games"
  | "open-source"
  | "devops"
  | "tools";

export type FeedSource = {
  id: string;
  name: string;
  domain: FeedDomain;
  feedUrl: string;
  siteUrl: string;
  summaryPt: string;
  summaryEn: string;
  checkedAt: string;
};

export type FeedItem = {
  id: string;
  sourceId: string;
  title: string;
  url: string;
  published: string;
  domain: FeedDomain;
  summaryPt: string;
  summaryEn: string;
  tags: string[];
};

export const FEED_SOURCES: FeedSource[] = [
  { id: "github-blog", name: "GitHub Blog", domain: "open-source", feedUrl: "https://github.blog/feed/", siteUrl: "https://github.blog/", summaryPt: "Engenharia, segurança, open source e produto, publicado pelo GitHub.", summaryEn: "Engineering, security, open source and product, published by GitHub.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "webdev", name: "web.dev", domain: "web", feedUrl: "https://web.dev/feed.xml", siteUrl: "https://web.dev/", summaryPt: "Plataforma web, Baseline, desempenho e acessibilidade, pela equipa Chrome.", summaryEn: "Web platform, Baseline, performance and accessibility, from the Chrome team.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "nextjs", name: "Next.js Blog", domain: "frameworks", feedUrl: "https://nextjs.org/feed.xml", siteUrl: "https://nextjs.org/blog", summaryPt: "Versões, decisões e segurança do framework Next.js.", summaryEn: "Releases, decisions and security for the Next.js framework.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "react", name: "React Blog", domain: "frameworks", feedUrl: "https://react.dev/rss.xml", siteUrl: "https://react.dev/blog", summaryPt: "Anúncios oficiais da equipa React e da React Foundation.", summaryEn: "Official announcements from the React team and the React Foundation.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "rust", name: "Rust Blog", domain: "languages", feedUrl: "https://blog.rust-lang.org/feed.xml", siteUrl: "https://blog.rust-lang.org/", summaryPt: "Versões e trabalho interno da linguagem Rust.", summaryEn: "Rust language releases and internals work.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "go", name: "The Go Blog", domain: "languages", feedUrl: "https://go.dev/blog/feed.atom", siteUrl: "https://go.dev/blog", summaryPt: "Linguagem, biblioteca padrão e ferramentas Go.", summaryEn: "Go language, standard library and tooling.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "node", name: "Node.js Blog", domain: "languages", feedUrl: "https://nodejs.org/en/feed/blog.xml", siteUrl: "https://nodejs.org/en/blog", summaryPt: "Versões LTS, segurança e lançamentos do Node.js.", summaryEn: "Node.js LTS releases, security and announcements.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "deno", name: "Deno Blog", domain: "languages", feedUrl: "https://deno.com/feed", siteUrl: "https://deno.com/blog", summaryPt: "Runtime Deno, ferramentas e mudanças de plataforma.", summaryEn: "The Deno runtime, tooling and platform changes.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "mdn", name: "MDN Blog", domain: "web", feedUrl: "https://developer.mozilla.org/en-US/blog/rss.xml", siteUrl: "https://developer.mozilla.org/en-US/blog/", summaryPt: "Documentação, plataforma web e prática de frontend pela MDN.", summaryEn: "Documentation, web platform and frontend practice from MDN.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "cloudflare", name: "Cloudflare Blog", domain: "devops", feedUrl: "https://blog.cloudflare.com/rss/", siteUrl: "https://blog.cloudflare.com/", summaryPt: "Rede, segurança, desempenho e infraestrutura.", summaryEn: "Network, security, performance and infrastructure.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "godot", name: "Godot Blog", domain: "games", feedUrl: "https://godotengine.org/rss.xml", siteUrl: "https://godotengine.org/blog", summaryPt: "Versões e decisões do motor de jogos Godot.", summaryEn: "Godot game engine releases and decisions.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "three", name: "three.js Releases", domain: "creative", feedUrl: "https://github.com/mrdoob/three.js/releases.atom", siteUrl: "https://github.com/mrdoob/three.js/releases", summaryPt: "Lançamentos oficiais da biblioteca three.js, com guia de migração.", summaryEn: "Official three.js releases, with a migration guide.", checkedAt: ECOSYSTEM_CHECKED_AT },
];

export const FEED_ITEMS: FeedItem[] = [
  {
    id: "github-security-bounty-12-years",
    sourceId: "github-blog",
    title: "12 years of the GitHub Security Bug Bounty program",
    url: "https://github.blog/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/",
    published: "2026-12-09",
    domain: "security",
    summaryPt: "O GitHub revê doze anos do programa de recompensas por vulnerabilidades e explica como os relatórios são triados.",
    summaryEn: "GitHub reviews twelve years of its vulnerability bounty programme and explains how reports are triaged.",
    tags: ["segurança", "bug bounty", "github"],
  },
  {
    id: "github-availability-november-2026",
    sourceId: "github-blog",
    title: "GitHub availability report: November 2026",
    url: "https://github.blog/news-insights/company-news/github-availability-report-november-2026/",
    published: "2026-12-10",
    domain: "devops",
    summaryPt: "Relatório mensal de incidentes e disponibilidade, com causa e duração de cada interrupção.",
    summaryEn: "Monthly incident and availability report, with the cause and duration of each disruption.",
    tags: ["fiabilidade", "incidentes", "github"],
  },
  {
    id: "webdev-platform-september-2026",
    sourceId: "webdev",
    title: "New to the web platform in September",
    url: "https://web.dev/blog/web-platform-09-2026",
    published: "2026-10-02",
    domain: "web",
    summaryPt: "Resumo das funcionalidades que chegaram à plataforma web e do estado de suporte nos browsers.",
    summaryEn: "A summary of features that reached the web platform and their browser support status.",
    tags: ["baseline", "css", "html", "javascript"],
  },
  {
    id: "webdev-baseline-august-2026",
    sourceId: "webdev",
    title: "August 2026 Baseline monthly digest",
    url: "https://web.dev/blog/baseline-digest-aug-2026",
    published: "2026-09-28",
    domain: "web",
    summaryPt: "Boletim Baseline com as APIs que passaram a estar disponíveis nos browsers principais.",
    summaryEn: "Baseline digest with the APIs that became available across major browsers.",
    tags: ["baseline", "compatibilidade", "web"],
  },
  {
    id: "nextjs-native-languages",
    sourceId: "nextjs",
    title: "Native Languages in Next.js",
    url: "https://nextjs.org/blog/native-languages-in-nextjs",
    published: "2026-12-02",
    domain: "frameworks",
    summaryPt: "O Next.js descreve o suporte para textos nativos e a implementação de internacionalização.",
    summaryEn: "Next.js describes native language support and its internationalisation implementation.",
    tags: ["next.js", "i18n", "react"],
  },
  {
    id: "nextjs-16-5",
    sourceId: "nextjs",
    title: "Next.js 16.5",
    url: "https://nextjs.org/blog/next-16-5",
    published: "2026-12-02",
    domain: "frameworks",
    summaryPt: "Notas da versão 16.5, com alterações de compilação, ferramentas e migração.",
    summaryEn: "Version 16.5 notes, with changes to compilation, tooling and migration.",
    tags: ["next.js", "release", "framework"],
  },
  {
    id: "react-19-3",
    sourceId: "react",
    title: "React 19.3",
    url: "https://react.dev/blog/2026/09/09/react-19-3",
    published: "2026-09-09",
    domain: "frameworks",
    summaryPt: "Anúncio da versão estável 19.3 e das mudanças que exigem atenção na atualização.",
    summaryEn: "Stable 19.3 announcement and the changes that need attention when upgrading.",
    tags: ["react", "release", "frontend"],
  },
  {
    id: "react-foundation",
    sourceId: "react",
    title: "The React Foundation: a new home for React",
    url: "https://react.dev/blog/2026/02/24/the-react-foundation",
    published: "2026-02-24",
    domain: "open-source",
    summaryPt: "A governação do React passa para uma fundação alojada pela Linux Foundation.",
    summaryEn: "React governance moves to a foundation hosted by the Linux Foundation.",
    tags: ["react", "governação", "open source"],
  },
  {
    id: "rust-1-100-1",
    sourceId: "rust",
    title: "Announcing Rust 1.100.1",
    url: "https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/",
    published: "2026-11-27",
    domain: "languages",
    summaryPt: "Versão de correção do Rust, com as alterações incluídas e os comandos de atualização.",
    summaryEn: "Rust patch release with the included changes and update commands.",
    tags: ["rust", "release", "compilador"],
  },
  {
    id: "rust-parallel-frontend",
    sourceId: "rust",
    title: "Enabling the parallel frontend on nightly",
    url: "https://blog.rust-lang.org/2026/11/16/enabling-parallel-frontend-on-nightly/",
    published: "2026-11-16",
    domain: "languages",
    summaryPt: "O frontend do compilador passa a poder compilar em paralelo no canal nightly.",
    summaryEn: "The compiler frontend can now run in parallel on the nightly channel.",
    tags: ["rust", "compilador", "desempenho"],
  },
  {
    id: "go-turns-17",
    sourceId: "go",
    title: "Go Turns 17",
    url: "https://go.dev/blog/17years",
    published: "2026-11-10",
    domain: "languages",
    summaryPt: "A equipa Go olha para o último ano da linguagem, das ferramentas e da comunidade.",
    summaryEn: "The Go team looks back at the last year of the language, tools and community.",
    tags: ["go", "comunidade", "linguagem"],
  },
  {
    id: "go-json-v2",
    sourceId: "go",
    title: "A new Go API for JSON",
    url: "https://go.dev/blog/jsonv2",
    published: "2026-11-04",
    domain: "languages",
    summaryPt: "A nova API JSON para Go, com pacotes separados e um caminho de migração.",
    summaryEn: "The new JSON API for Go, with separate packages and a migration path.",
    tags: ["go", "json", "biblioteca padrão"],
  },
  {
    id: "node-26-15-lts",
    sourceId: "node",
    title: "Node.js 26.15.0 (LTS)",
    url: "https://nodejs.org/en/blog/release/v26.15.0",
    published: "2026-12-09",
    domain: "languages",
    summaryPt: "Nova versão LTS do Node.js, com notas de alteração e binários oficiais.",
    summaryEn: "New Node.js LTS release, with change notes and official binaries.",
    tags: ["node.js", "lts", "release"],
  },
  {
    id: "node-24-24-lts",
    sourceId: "node",
    title: "Node.js 24.24.0 (LTS)",
    url: "https://nodejs.org/en/blog/release/v24.24.0",
    published: "2026-12-09",
    domain: "languages",
    summaryPt: "Atualização da linha LTS 24, com correções e notas de alteração.",
    summaryEn: "Update to the LTS 24 line, with fixes and change notes.",
    tags: ["node.js", "lts", "segurança"],
  },
  {
    id: "deno-joining-cloudflare",
    sourceId: "deno",
    title: "Deno is joining Cloudflare",
    url: "https://deno.com/blog/cloudflare",
    published: "2026-10-09",
    domain: "open-source",
    summaryPt: "A Deno Company junta-se à Cloudflare; o anúncio descreve o futuro do runtime e da plataforma.",
    summaryEn: "The Deno Company joins Cloudflare; the announcement describes the runtime's future.",
    tags: ["deno", "cloudflare", "runtime"],
  },
  {
    id: "deno-2-9",
    sourceId: "deno",
    title: "Deno 2.9",
    url: "https://deno.com/blog/v2.9",
    published: "2026-06-25",
    domain: "languages",
    summaryPt: "Notas da versão 2.9 do Deno, com alterações de runtime e ferramentas.",
    summaryEn: "Deno 2.9 release notes, with runtime and tooling changes.",
    tags: ["deno", "release", "typescript"],
  },
  {
    id: "mdn-mcp-server",
    sourceId: "mdn",
    title: "Introducing the MDN MCP server",
    url: "https://developer.mozilla.org/en-US/blog/introducing-mdn-mcp-server/",
    published: "2026-06-15",
    domain: "ai",
    summaryPt: "A MDN publica um servidor MCP para agentes consultarem documentação da plataforma web.",
    summaryEn: "MDN publishes an MCP server so agents can query web platform documentation.",
    tags: ["mcp", "mdn", "agentes", "documentação"],
  },
  {
    id: "mdn-frontend-deep-dive",
    sourceId: "mdn",
    title: "Under the hood of MDN's new frontend",
    url: "https://developer.mozilla.org/en-US/blog/mdn-front-end-deep-dive/",
    published: "2026-04-08",
    domain: "web",
    summaryPt: "Como a MDN reconstruiu o frontend, com decisões sobre rendering, dados e acessibilidade.",
    summaryEn: "How MDN rebuilt its frontend, with decisions on rendering, data and accessibility.",
    tags: ["mdn", "frontend", "arquitetura"],
  },
  {
    id: "cloudflare-security-audit-skill",
    sourceId: "cloudflare",
    title: "Open-sourcing the new security-audit skill",
    url: "https://blog.cloudflare.com/new-security-audit-skill/",
    published: "2026-12-09",
    domain: "security",
    summaryPt: "A Cloudflare abre uma skill de auditoria de segurança e explica os casos que a originaram.",
    summaryEn: "Cloudflare open-sources a security audit skill and explains the cases behind it.",
    tags: ["segurança", "skill", "open source"],
  },
  {
    id: "cloudflare-consent-rum",
    sourceId: "cloudflare",
    title: "Consent-aware real user monitoring in Zaraz",
    url: "https://blog.cloudflare.com/consent-aware-rum-zaraz/",
    published: "2026-12-09",
    domain: "web",
    summaryPt: "Monitorização de utilizadores reais com consentimento explícito no Cloudflare Zaraz.",
    summaryEn: "Real user monitoring with explicit consent in Cloudflare Zaraz.",
    tags: ["privacidade", "rum", "analytics"],
  },
  {
    id: "godot-4-8-rc-3",
    sourceId: "godot",
    title: "Release candidate: Godot 4.8 RC 3",
    url: "https://godotengine.org/article/release-candidate-godot-4-8-rc-3/",
    published: "2026-12-08",
    domain: "games",
    summaryPt: "Terceiro release candidate do Godot 4.8, com correções antes da versão estável.",
    summaryEn: "Third Godot 4.8 release candidate, with fixes before the stable release.",
    tags: ["godot", "jogos", "release candidate"],
  },
  {
    id: "godot-console-porting-donation",
    sourceId: "godot",
    title: "Godot Foundation receives console porting technology",
    url: "https://godotengine.org/article/godot-foundation-receives-donation-of-console-porting-technology-from-w4-games/",
    published: "2026-12-04",
    domain: "games",
    summaryPt: "A W4 Games doa tecnologia de portagem para consolas à Godot Foundation.",
    summaryEn: "W4 Games donates console porting technology to the Godot Foundation.",
    tags: ["godot", "consolas", "open source"],
  },
  {
    id: "three-r187",
    sourceId: "three",
    title: "three.js r187",
    url: "https://github.com/mrdoob/three.js/releases/tag/r187",
    published: "2026-10-30",
    domain: "creative",
    summaryPt: "Lançamento r187, com o guia de migração e a lista de alterações do marco.",
    summaryEn: "r187 release, with the migration guide and milestone change list.",
    tags: ["three.js", "webgl", "release"],
  },
  {
    id: "three-r186",
    sourceId: "three",
    title: "three.js r186",
    url: "https://github.com/mrdoob/three.js/releases/tag/r186",
    published: "2026-10-30",
    domain: "creative",
    summaryPt: "Lançamento r186 e respetivo guia de migração para projetos WebGL.",
    summaryEn: "r186 release and its migration guide for WebGL projects.",
    tags: ["three.js", "webgl", "release"],
  },
];

export type PackageEcosystem =
  | "npm"
  | "pypi"
  | "nuget"
  | "crates"
  | "maven"
  | "packagist"
  | "go"
  | "rubygems"
  | "pub"
  | "swift";

export type PackageEntry = {
  id: string;
  name: string;
  ecosystem: PackageEcosystem;
  language: string;
  purpose: string;
  summaryPt: string;
  summaryEn: string;
  version: string;
  license: string;
  docsUrl: string;
  repoUrl: string;
  install: string;
  compatibility: string[];
  maintenance: "unknown";
  maintenanceNotePt: string;
  maintenanceNoteEn: string;
  alternatives: string[];
  complements: string[];
  tags: string[];
  checkedAt: string;
};

const BASE_PACKAGES: PackageEntry[] = [
  {
    id: "react", name: "React", ecosystem: "npm", language: "TypeScript / JavaScript", purpose: "interface",
    summaryPt: "Biblioteca para construir interfaces com componentes e estado declarativo.",
    summaryEn: "A library for building interfaces with components and declarative state.",
    version: "19.3.1", license: "MIT", docsUrl: "https://react.dev/", repoUrl: "https://github.com/facebook/react",
    install: "npm install react react-dom", compatibility: ["Node.js", "browsers", "React Native"],
    maintenance: "unknown", maintenanceNotePt: "A versão 19.3.1 foi lida no registo npm. A cadência de lançamentos no último ano não foi medida.", maintenanceNoteEn: "Version 19.3.1 was read from the npm registry. Release cadence over the last year was not measured.",
    alternatives: ["preact", "solid"], complements: ["nextjs", "typescript"], tags: ["ui", "components", "frontend"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "zod", name: "Zod", ecosystem: "npm", language: "TypeScript", purpose: "validação",
    summaryPt: "Validação de dados e inferência de tipos TypeScript a partir de um esquema.",
    summaryEn: "Data validation and TypeScript type inference from a schema.",
    version: "4.6.7", license: "MIT", docsUrl: "https://zod.dev/", repoUrl: "https://github.com/colinhacks/zod",
    install: "npm install zod", compatibility: ["TypeScript", "Node.js", "browsers"],
    maintenance: "unknown", maintenanceNotePt: "A versão 4.6.7 foi lida no registo npm em 2026-12-10; não medimos a frequência de correções.", maintenanceNoteEn: "Version 4.6.7 was read from the npm registry on 2026-12-10; fix frequency was not measured.",
    alternatives: ["valibot", "arktype"], complements: ["fastapi"], tags: ["schema", "types", "validation"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "fastapi", name: "FastAPI", ecosystem: "pypi", language: "Python", purpose: "api",
    summaryPt: "Framework HTTP assíncrono com validação por tipos e documentação OpenAPI gerada.",
    summaryEn: "Asynchronous HTTP framework with type validation and generated OpenAPI documentation.",
    version: "0.166.0", license: "MIT", docsUrl: "https://fastapi.tiangolo.com/", repoUrl: "https://github.com/fastapi/fastapi",
    install: "pip install fastapi", compatibility: ["Python 3", "ASGI", "Pydantic"],
    maintenance: "unknown", maintenanceNotePt: "A versão 0.166.0 foi lida no PyPI. O PyPI ainda a marca como Beta; confirma as notas da versão.", maintenanceNoteEn: "Version 0.166.0 was read from PyPI. PyPI still marks it Beta; check the release notes.",
    alternatives: ["flask", "django"], complements: ["pydantic", "uvicorn"], tags: ["api", "python", "openapi"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "requests", name: "Requests", ecosystem: "pypi", language: "Python", purpose: "http",
    summaryPt: "Cliente HTTP síncrono com sessões, timeouts e suporte a proxies.",
    summaryEn: "Synchronous HTTP client with sessions, timeouts and proxy support.",
    version: "2.34.2", license: "Apache-2.0", docsUrl: "https://requests.readthedocs.io/", repoUrl: "https://github.com/psf/requests",
    install: "pip install requests", compatibility: ["Python 3"],
    maintenance: "unknown", maintenanceNotePt: "A versão 2.34.2 foi lida no PyPI; a data de publicação não foi usada como prova de manutenção.", maintenanceNoteEn: "Version 2.34.2 was read from PyPI; the publication date was not used as proof of maintenance.",
    alternatives: ["httpx"], complements: ["pytest"], tags: ["http", "python", "client"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "dapper", name: "Dapper", ecosystem: "nuget", language: "C#", purpose: "dados",
    summaryPt: "Micro-ORM para .NET que mapeia resultados SQL para objetos sem um contexto completo.",
    summaryEn: "A micro-ORM for .NET that maps SQL results to objects without a full context.",
    version: "2.1.100", license: "Apache-2.0", docsUrl: "https://github.com/DapperLib/Dapper", repoUrl: "https://github.com/DapperLib/Dapper",
    install: "dotnet add package Dapper", compatibility: [".NET", "SQL Server", "SQLite", "PostgreSQL"],
    maintenance: "unknown", maintenanceNotePt: "A versão estável 2.1.100 foi lida no feed NuGet; não existe uma métrica de manutenção no catálogo.", maintenanceNoteEn: "Stable version 2.1.100 was read from the NuGet feed; the catalogue stores no maintenance metric.",
    alternatives: ["entity-framework-core"], complements: ["sqlite"], tags: ["orm", "sql", "dotnet"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "serde", name: "Serde", ecosystem: "crates", language: "Rust", purpose: "serialização",
    summaryPt: "Framework de serialização e desserialização para estruturas Rust.",
    summaryEn: "A serialisation and deserialisation framework for Rust data structures.",
    version: "1.0.230", license: "MIT OR Apache-2.0", docsUrl: "https://serde.rs/", repoUrl: "https://github.com/serde-rs/serde",
    install: "cargo add serde --features derive", compatibility: ["Rust", "JSON", "TOML", "YAML"],
    maintenance: "unknown", maintenanceNotePt: "A versão estável 1.0.230 foi lida no crates.io; não medimos a frequência de lançamentos.", maintenanceNoteEn: "Stable version 1.0.230 was read from crates.io; release frequency was not measured.",
    alternatives: ["bincode"], complements: ["tokio"], tags: ["serialization", "rust", "json"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "guava", name: "Guava", ecosystem: "maven", language: "Java", purpose: "utilitários",
    summaryPt: "Coleções, cache, hash e utilitários de concorrência para a JVM.",
    summaryEn: "Collections, cache, hashing and concurrency utilities for the JVM.",
    version: "33.8.0-jre", license: "Apache-2.0", docsUrl: "https://github.com/google/guava/wiki", repoUrl: "https://github.com/google/guava",
    install: "gradle: implementation 'com.google.guava:guava:33.8.0-jre'", compatibility: ["Java 8+", "Android"],
    maintenance: "unknown", maintenanceNotePt: "A versão 33.8.0-jre foi lida no metadado do Maven Central; não foi feita análise de vulnerabilidades.", maintenanceNoteEn: "Version 33.8.0-jre was read from Maven Central metadata; no vulnerability analysis was performed.",
    alternatives: ["apache-commons"], complements: ["junit"], tags: ["java", "collections", "utilities"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "monolog", name: "Monolog", ecosystem: "packagist", language: "PHP", purpose: "logs",
    summaryPt: "Biblioteca de logs para PHP com handlers, canais e níveis PSR-3.",
    summaryEn: "A PHP logging library with handlers, channels and PSR-3 levels.",
    version: "3.13.0", license: "MIT", docsUrl: "https://seldaek.github.io/monolog/", repoUrl: "https://github.com/Seldaek/monolog",
    install: "composer require monolog/monolog", compatibility: ["PHP 8", "PSR-3"],
    maintenance: "unknown", maintenanceNotePt: "A versão 3.13.0 foi lida no Packagist; não medimos a frequência de correções.", maintenanceNoteEn: "Version 3.13.0 was read from Packagist; fix frequency was not measured.",
    alternatives: ["psr-log"], complements: ["symfony"], tags: ["logging", "php", "backend"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "gin", name: "Gin", ecosystem: "go", language: "Go", purpose: "api",
    summaryPt: "Framework HTTP para Go com routing, middleware e bind de JSON.",
    summaryEn: "HTTP framework for Go with routing, middleware and JSON binding.",
    version: "v1.12.0", license: "MIT", docsUrl: "https://gin-gonic.com/docs/", repoUrl: "https://github.com/gin-gonic/gin",
    install: "go get github.com/gin-gonic/gin", compatibility: ["Go modules"],
    maintenance: "unknown", maintenanceNotePt: "A versão v1.12.0 foi lida no proxy oficial de módulos Go; não existe uma pontuação de manutenção.", maintenanceNoteEn: "Version v1.12.0 was read from the official Go module proxy; no maintenance score exists.",
    alternatives: ["echo", "chi"], complements: ["go"], tags: ["http", "go", "api"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "rails", name: "Ruby on Rails", ecosystem: "rubygems", language: "Ruby", purpose: "framework",
    summaryPt: "Framework full-stack com routing, ActiveRecord, migrações e convenções fortes.",
    summaryEn: "Full-stack framework with routing, ActiveRecord, migrations and strong conventions.",
    version: "8.1.4.1", license: "MIT", docsUrl: "https://guides.rubyonrails.org/", repoUrl: "https://github.com/rails/rails",
    install: "gem install rails", compatibility: ["Ruby 3.2+", "PostgreSQL", "SQLite"],
    maintenance: "unknown", maintenanceNotePt: "A versão 8.1.4.1 foi lida no RubyGems; o histórico de suporte de cada linha não foi analisado.", maintenanceNoteEn: "Version 8.1.4.1 was read from RubyGems; each line's support history was not analysed.",
    alternatives: ["sinatra", "hanami"], complements: ["postgresql"], tags: ["ruby", "full-stack", "web"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "http-dart", name: "package:http", ecosystem: "pub", language: "Dart", purpose: "http",
    summaryPt: "Cliente HTTP para Dart e Flutter, com implementações por plataforma.",
    summaryEn: "HTTP client for Dart and Flutter, with per-platform implementations.",
    version: "1.6.0", license: "BSD-3-Clause", docsUrl: "https://pub.dev/packages/http", repoUrl: "https://github.com/dart-lang/http",
    install: "dart pub add http", compatibility: ["Dart", "Flutter", "web", "mobile"],
    maintenance: "unknown", maintenanceNotePt: "A versão 1.6.0 foi lida no pub.dev; as métricas de popularidade não são tratadas como qualidade.", maintenanceNoteEn: "Version 1.6.0 was read from pub.dev; popularity metrics are not treated as quality.",
    alternatives: ["dio"], complements: ["flutter"], tags: ["http", "dart", "flutter"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
  {
    id: "alamofire", name: "Alamofire", ecosystem: "swift", language: "Swift", purpose: "http",
    summaryPt: "Cliente HTTP para Swift com pedidos encadeados, validação e upload.",
    summaryEn: "Swift HTTP client with chained requests, validation and uploads.",
    version: "5.12.2", license: "MIT", docsUrl: "https://github.com/Alamofire/Alamofire", repoUrl: "https://github.com/Alamofire/Alamofire",
    install: "Swift Package Manager: https://github.com/Alamofire/Alamofire.git", compatibility: ["Swift", "iOS", "macOS", "tvOS", "watchOS"],
    maintenance: "unknown", maintenanceNotePt: "A versão 5.12.2 foi lida no último lançamento do GitHub; a manutenção não foi avaliada.", maintenanceNoteEn: "Version 5.12.2 was read from the latest GitHub release; maintenance was not assessed.",
    alternatives: ["urlsession"], complements: ["swift"], tags: ["http", "swift", "ios"], checkedAt: ECOSYSTEM_CHECKED_AT,
  },
];

export const PACKAGES: PackageEntry[] = [...BASE_PACKAGES, ...PACKAGES_037];

export type RepoEntry = {
  id: string;
  name: string;
  repo: string;
  homepage: string;
  summaryPt: string;
  summaryEn: string;
  language: string;
  license: string;
  licenseNote?: string;
  stars: number;
  checkedAt: string;
  difficulty: "iniciante" | "intermédio" | "avançado";
  purposes: string[];
  architecturePt: string;
  architectureEn: string;
  learningPt: string[];
  learningEn: string[];
  preview: string | null;
  contributionUrl: string;
  topics: string[];
};

const BASE_REPOSITORIES: RepoEntry[] = [
  {
    id: "vscode", name: "Visual Studio Code", repo: "microsoft/vscode", homepage: "https://code.visualstudio.com/",
    summaryPt: "Editor de código extensível, com processos separados, servidor de linguagem e API de extensões.",
    summaryEn: "Extensible code editor with separate processes, a language server and an extension API.",
    language: "TypeScript", license: "MIT", stars: 195569, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["aprender", "arquitetura", "contribuir", "ferramentas"],
    architecturePt: "O trabalho pesado corre em processos separados do renderer; extensões comunicam por uma API declarada e o editor mantém um modelo de texto próprio.",
    architectureEn: "Heavy work runs outside the renderer; extensions communicate through a declared API and the editor keeps its own text model.",
    learningPt: ["Limites entre processos", "API de extensões", "Modelo de texto e edição incremental"], learningEn: ["Process boundaries", "Extension API", "Text model and incremental editing"],
    preview: null, contributionUrl: "https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["editor", "typescript", "electron"],
  },
  {
    id: "langchain", name: "LangChain", repo: "langchain-ai/langchain", homepage: "https://python.langchain.com/",
    summaryPt: "Biblioteca para compor aplicações com modelos, ferramentas, retrievers e cadeias.",
    summaryEn: "A library for composing applications with models, tools, retrievers and chains.",
    language: "Python", license: "MIT", stars: 150603, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "intermédio",
    purposes: ["aprender", "ia", "contribuir"],
    architecturePt: "Interfaces pequenas compõem runnables; integrações vivem em pacotes separados do núcleo.",
    architectureEn: "Small interfaces compose runnables; integrations live in packages separate from the core.",
    learningPt: ["Composição de runnables", "Integrações por pacote", "Avaliação de respostas"], learningEn: ["Runnable composition", "Package-based integrations", "Response evaluation"],
    preview: null, contributionUrl: "https://github.com/langchain-ai/langchain/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["ai", "llm", "python"],
  },
  {
    id: "dify", name: "Dify", repo: "langgenius/dify", homepage: "https://dify.ai/",
    summaryPt: "Plataforma para construir fluxos de IA, agentes e aplicações com uma interface visual.",
    summaryEn: "A platform for building AI workflows, agents and applications with a visual interface.",
    language: "TypeScript", license: "Apache-2.0 com condições adicionais", licenseNote: "O GitHub não identifica um SPDX único; lê o ficheiro LICENSE antes de reutilizar.", stars: 162766, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["arquitetura", "ia", "inspiração"],
    architecturePt: "Aplicação web, API e workers partilham filas e armazenamento; os fluxos são dados versionáveis.",
    architectureEn: "Web app, API and workers share queues and storage; workflows are versionable data.",
    learningPt: ["Fluxos como dados", "Filas e workers", "Multi-tenant"], learningEn: ["Workflows as data", "Queues and workers", "Multi-tenancy"],
    preview: null, contributionUrl: "https://github.com/langgenius/dify/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["ai", "agents", "workflow"],
  },
  {
    id: "excalidraw", name: "Excalidraw", repo: "excalidraw/excalidraw", homepage: "https://excalidraw.com/",
    summaryPt: "Quadro de desenho colaborativo com um formato de cena aberto e componentes reutilizáveis.",
    summaryEn: "Collaborative drawing board with an open scene format and reusable components.",
    language: "TypeScript", license: "MIT", stars: 137190, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "intermédio",
    purposes: ["aprender", "design", "inspiração"],
    architecturePt: "Estado da cena e renderização em canvas; colaboração transporta elementos, não píxeis.",
    architectureEn: "Scene state and canvas rendering; collaboration transports elements, not pixels.",
    learningPt: ["Estado de uma cena", "Desenho em canvas", "Colaboração por operações"], learningEn: ["Scene state", "Canvas drawing", "Collaboration through operations"],
    preview: null, contributionUrl: "https://github.com/excalidraw/excalidraw/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["canvas", "design", "collaboration"],
  },
  {
    id: "blender", name: "Blender", repo: "blender/blender", homepage: "https://www.blender.org/",
    summaryPt: "Suite 3D com modelação, animação, render e composição.",
    summaryEn: "3D suite with modelling, animation, rendering and compositing.",
    language: "C++", license: "GPL-2.0-or-later", licenseNote: "O GitHub apresenta NOASSERTION; o projeto descreve a licença GPL na documentação.", stars: 23323, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["estudar", "arquitetura", "creative"],
    architecturePt: "Núcleo em C/C++ com RNA/DNA para refletir tipos, e uma API Python para automação.",
    architectureEn: "C/C++ core with RNA/DNA reflecting types, plus a Python automation API.",
    learningPt: ["Sistema de tipos e reflexão", "Operadores e dependências", "Extensões Python"], learningEn: ["Type system and reflection", "Operators and dependencies", "Python extensions"],
    preview: null, contributionUrl: "https://developer.blender.org/", topics: ["3d", "c++", "creative"],
  },
  {
    id: "godot", name: "Godot", repo: "godotengine/godot", homepage: "https://godotengine.org/",
    summaryPt: "Motor de jogos 2D e 3D com cenas, nós e scripts em várias linguagens.",
    summaryEn: "2D and 3D game engine with scenes, nodes and scripts in several languages.",
    language: "C++", license: "MIT", stars: 121865, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "intermédio",
    purposes: ["jogos", "aprender", "ferramentas"],
    architecturePt: "Árvore de nós compõe cenas; o núcleo em C++ expõe classes a scripts e a GDExtension.",
    architectureEn: "A node tree composes scenes; the C++ core exposes classes to scripts and GDExtension.",
    learningPt: ["Árvore de cenas", "Binding de scripts", "Servidores de render"], learningEn: ["Scene tree", "Script bindings", "Render servers"],
    preview: null, contributionUrl: "https://github.com/godotengine/godot/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["games", "engine", "c++"],
  },
  {
    id: "supabase", name: "Supabase", repo: "supabase/supabase", homepage: "https://supabase.com/",
    summaryPt: "Backend open source sobre PostgreSQL, com auth, storage, Realtime e APIs geradas.",
    summaryEn: "Open-source backend over PostgreSQL, with auth, storage, Realtime and generated APIs.",
    language: "TypeScript", license: "Apache-2.0", stars: 115943, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["arquitetura", "backend", "contribuir"],
    architecturePt: "Serviços separados à volta de PostgreSQL; PostgREST expõe tabelas e RLS aplica autorização.",
    architectureEn: "Separate services around PostgreSQL; PostgREST exposes tables and RLS enforces authorisation.",
    learningPt: ["Row Level Security", "PostgREST", "Serviços auto-alojáveis"], learningEn: ["Row Level Security", "PostgREST", "Self-hosted services"],
    preview: null, contributionUrl: "https://github.com/supabase/supabase/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["postgres", "backend", "auth"],
  },
  {
    id: "ollama", name: "Ollama", repo: "ollama/ollama", homepage: "https://ollama.com/",
    summaryPt: "Executa modelos de linguagem localmente, com uma API HTTP compatível.",
    summaryEn: "Runs language models locally, with a compatible HTTP API.",
    language: "Go", license: "MIT", stars: 189797, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "intermédio",
    purposes: ["ia", "aprender", "ferramentas"],
    architecturePt: "CLI e servidor Go gerem modelos GGUF e um runtime de inferência; a API fala JSON local.",
    architectureEn: "Go CLI and server manage GGUF models and an inference runtime; the API speaks local JSON.",
    learningPt: ["Gestão de modelos", "API local", "Runtime de inferência"], learningEn: ["Model management", "Local API", "Inference runtime"],
    preview: null, contributionUrl: "https://github.com/ollama/ollama/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["ai", "llm", "go"],
  },
  {
    id: "hoppscotch", name: "Hoppscotch", repo: "hoppscotch/hoppscotch", homepage: "https://hoppscotch.io/",
    summaryPt: "Cliente HTTP para testar APIs, com coleções, ambientes e colaboração.",
    summaryEn: "HTTP client for testing APIs, with collections, environments and collaboration.",
    language: "TypeScript", license: "MIT", stars: 81086, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "intermédio",
    purposes: ["ferramentas", "aprender", "contribuir"],
    architecturePt: "Cliente web com estado de pedidos e coleções; a versão alojada usa serviços separados.",
    architectureEn: "Web client with request and collection state; the hosted version uses separate services.",
    learningPt: ["Coleções e ambientes", "Cliente HTTP no browser", "Sincronização"], learningEn: ["Collections and environments", "Browser HTTP client", "Synchronisation"],
    preview: null, contributionUrl: "https://github.com/hoppscotch/hoppscotch/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["api", "http", "vue"],
  },
  {
    id: "penpot", name: "Penpot", repo: "penpot/penpot", homepage: "https://penpot.app/",
    summaryPt: "Ferramenta de design e prototipagem open source, com SVG como formato central.",
    summaryEn: "Open-source design and prototyping tool, with SVG as a central format.",
    language: "Clojure", license: "MPL-2.0", stars: 63354, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["design", "arquitetura", "contribuir"],
    architecturePt: "Frontend e backend em Clojure/ClojureScript; ficheiros e páginas são dados, não imagens planas.",
    architectureEn: "Clojure/ClojureScript frontend and backend; files and pages are data, not flat images.",
    learningPt: ["SVG como modelo", "Colaboração em tempo real", "Backend funcional"], learningEn: ["SVG as a model", "Real-time collaboration", "Functional backend"],
    preview: null, contributionUrl: "https://github.com/penpot/penpot/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["design", "clojure", "svg"],
  },
  {
    id: "appflowy", name: "AppFlowy", repo: "AppFlowy-IO/AppFlowy", homepage: "https://appflowy.io/",
    summaryPt: "Workspace local-first para notas e projetos, com sincronização opcional.",
    summaryEn: "Local-first workspace for notes and projects, with optional synchronisation.",
    language: "Rust / Dart", license: "AGPL-3.0", stars: 80203, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["produtividade", "arquitetura", "contribuir"],
    architecturePt: "Núcleo em Rust, interface Flutter e armazenamento local; a sincronização é um serviço separado.",
    architectureEn: "Rust core, Flutter interface and local storage; synchronisation is a separate service.",
    learningPt: ["Local-first", "FFI Rust/Flutter", "Conflitos de sincronização"], learningEn: ["Local-first", "Rust/Flutter FFI", "Synchronisation conflicts"],
    preview: null, contributionUrl: "https://github.com/AppFlowy-IO/AppFlowy/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["notes", "rust", "flutter"],
  },
  {
    id: "rustdesk", name: "RustDesk", repo: "rustdesk/rustdesk", homepage: "https://rustdesk.com/",
    summaryPt: "Acesso remoto auto-alojável, com cliente nativo e servidor de relay.",
    summaryEn: "Self-hostable remote access, with a native client and relay server.",
    language: "Rust", license: "AGPL-3.0", stars: 134364, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["segurança", "arquitetura", "contribuir"],
    architecturePt: "Cliente Rust com captura/encoding; servidores de sinalização e relay podem ser próprios.",
    architectureEn: "Rust client with capture/encoding; signalling and relay servers can be self-hosted.",
    learningPt: ["Captura e codecs", "Relay e NAT", "Segurança de sessão"], learningEn: ["Capture and codecs", "Relay and NAT", "Session security"],
    preview: null, contributionUrl: "https://github.com/rustdesk/rustdesk/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["remote", "rust", "security"],
  },
  {
    id: "neovim", name: "Neovim", repo: "neovim/neovim", homepage: "https://neovim.io/",
    summaryPt: "Editor de terminal extensível, com API embutida e suporte a Lua.",
    summaryEn: "Extensible terminal editor with an embedded API and Lua support.",
    language: "C", license: "Apache-2.0", stars: 104365, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["estudar", "ferramentas", "contribuir"],
    architecturePt: "Núcleo em C com uma API de mensagens; UIs e plugins ligam-se por RPC.",
    architectureEn: "C core with a message API; UIs and plugins connect over RPC.",
    learningPt: ["Arquitetura de editor", "RPC", "Plugins em Lua"], learningEn: ["Editor architecture", "RPC", "Lua plugins"],
    preview: null, contributionUrl: "https://github.com/neovim/neovim/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["editor", "c", "lua"],
  },
  {
    id: "zed", name: "Zed", repo: "zed-industries/zed", homepage: "https://zed.dev/",
    summaryPt: "Editor colaborativo escrito em Rust, com render próprio e servidor de linguagem.",
    summaryEn: "Collaborative editor written in Rust, with its own renderer and language server.",
    language: "Rust", license: "GPL-3.0 / AGPL-3.0", licenseNote: "O GitHub não identifica um SPDX único; partes do servidor usam AGPL. Confirma LICENSE.", stars: 96642, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["arquitetura", "ferramentas", "contribuir"],
    architecturePt: "GPUI renderiza a interface; buffers e colaboração usam CRDTs e um servidor próprio.",
    architectureEn: "GPUI renders the interface; buffers and collaboration use CRDTs and a dedicated server.",
    learningPt: ["Render imediato", "CRDTs", "RPC entre cliente e servidor"], learningEn: ["Immediate-mode rendering", "CRDTs", "Client-server RPC"],
    preview: null, contributionUrl: "https://github.com/zed-industries/zed/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["editor", "rust", "collaboration"],
  },
  {
    id: "twenty", name: "Twenty", repo: "twentyhq/twenty", homepage: "https://twenty.com/",
    summaryPt: "CRM open source com objetos personalizáveis, GraphQL e automação.",
    summaryEn: "Open-source CRM with custom objects, GraphQL and automation.",
    language: "TypeScript", license: "AGPL-3.0", stars: 62091, checkedAt: ECOSYSTEM_CHECKED_AT, difficulty: "avançado",
    purposes: ["arquitetura", "produtividade", "contribuir"],
    architecturePt: "Monorepo com frontend React, API GraphQL e workers; metadados definem objetos e vistas.",
    architectureEn: "Monorepo with a React frontend, GraphQL API and workers; metadata defines objects and views.",
    learningPt: ["Metadados de objetos", "GraphQL", "Monorepo"], learningEn: ["Object metadata", "GraphQL", "Monorepo"],
    preview: null, contributionUrl: "https://github.com/twentyhq/twenty/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22", topics: ["crm", "graphql", "typescript"],
  },
];

export const REPOSITORIES: RepoEntry[] = [...BASE_REPOSITORIES, ...REPOSITORIES_037];

export type ChallengeKind = "hackathon" | "algorithms" | "frontend" | "ctf" | "game-jam" | "ai";
export type ChallengeEntry = {
  id: string;
  name: string;
  url: string;
  kind: ChallengeKind;
  mode: "permanent" | "events";
  summaryPt: string;
  summaryEn: string;
  languages: string[];
  difficulty: "iniciante" | "intermédio" | "avançado" | "todos";
  pricing: "free" | "freemium";
  availability: "always" | "scheduled";
  notePt: string;
  noteEn: string;
  checkedAt: string;
};

export const CHALLENGES: ChallengeEntry[] = [
  { id: "devpost", name: "Devpost", url: "https://devpost.com/", kind: "hackathon", mode: "events", summaryPt: "Diretório de hackathons com regras, prazos e submissões publicados por cada organizador.", summaryEn: "Hackathon directory with rules, deadlines and submissions published by each organiser.", languages: ["Qualquer"], difficulty: "todos", pricing: "free", availability: "scheduled", notePt: "As datas pertencem a cada evento; esta ficha não lista um evento sem o confirmar.", noteEn: "Dates belong to each event; this record does not list an event before confirming it.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "mlh", name: "Major League Hacking", url: "https://mlh.io/", kind: "hackathon", mode: "events", summaryPt: "Calendário de hackathons estudantis com regras de conduta e organização local.", summaryEn: "Student hackathon calendar with a code of conduct and local organisers.", languages: ["Qualquer"], difficulty: "todos", pricing: "free", availability: "scheduled", notePt: "A inscrição e as datas são de cada evento do calendário.", noteEn: "Registration and dates belong to each event in the calendar.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "hackerrank", name: "HackerRank", url: "https://www.hackerrank.com/", kind: "algorithms", mode: "permanent", summaryPt: "Exercícios de algoritmos, SQL e preparação para entrevistas, com testes automáticos.", summaryEn: "Algorithm, SQL and interview practice with automated tests.", languages: ["Várias"], difficulty: "todos", pricing: "free", availability: "always", notePt: "Existe uma área paga para empresas; os desafios públicos continuam gratuitos.", noteEn: "A paid employer area exists; public challenges remain free.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "leetcode", name: "LeetCode", url: "https://leetcode.com/", kind: "algorithms", mode: "permanent", summaryPt: "Problemas de algoritmos e estruturas de dados, com discussão e submissão por linguagem.", summaryEn: "Algorithm and data-structure problems, with discussion and per-language submission.", languages: ["Várias"], difficulty: "todos", pricing: "freemium", availability: "always", notePt: "O plano gratuito cobre os problemas públicos; o premium acrescenta conteúdo e empresas. Confirma o preço atual.", noteEn: "The free plan covers public problems; premium adds content and company sets. Check the current price.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "codewars", name: "Codewars", url: "https://www.codewars.com/", kind: "algorithms", mode: "permanent", summaryPt: "Katas comunitárias por nível de dificuldade e testes visíveis.", summaryEn: "Community katas by difficulty level with visible tests.", languages: ["Várias"], difficulty: "todos", pricing: "free", availability: "always", notePt: "O conteúdo é comunitário; confirma a licença de uma solução antes de a reutilizar.", noteEn: "Content is community-authored; check a solution's licence before reuse.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "frontend-mentor", name: "Frontend Mentor", url: "https://www.frontendmentor.io/", kind: "frontend", mode: "permanent", summaryPt: "Desafios de interface com designs e requisitos, de componentes a páginas completas.", summaryEn: "Interface challenges with designs and requirements, from components to full pages.", languages: ["HTML", "CSS", "JavaScript", "React"], difficulty: "todos", pricing: "freemium", availability: "always", notePt: "Há desafios gratuitos e um plano pago com soluções e figmas adicionais.", noteEn: "Free challenges exist alongside a paid plan with extra solutions and Figma files.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "exercism", name: "Exercism", url: "https://exercism.org/", kind: "algorithms", mode: "permanent", summaryPt: "Trilhas por linguagem com mentoria humana e exercícios revistos.", summaryEn: "Language tracks with human mentoring and reviewed exercises.", languages: ["70+ linguagens"], difficulty: "todos", pricing: "free", availability: "always", notePt: "A plataforma é gratuita e financiada por donativos; o acesso à mentoria pode ter fila.", noteEn: "The platform is free and donation-funded; mentoring may have a waiting list.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "codeforces", name: "Codeforces", url: "https://codeforces.com/", kind: "algorithms", mode: "permanent", summaryPt: "Concursos regulares de programação competitiva e arquivo de problemas.", summaryEn: "Regular competitive programming contests and a problem archive.", languages: ["C++", "Java", "Python", "Kotlin"], difficulty: "avançado", pricing: "free", availability: "scheduled", notePt: "Os concursos têm horário próprio; o arquivo de problemas fica disponível depois.", noteEn: "Contests have their own schedule; the problem archive remains available afterwards.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "itch-jams", name: "itch.io Game Jams", url: "https://itch.io/jams", kind: "game-jam", mode: "events", summaryPt: "Diretório de game jams com tema, prazo e regras definidos por cada organizador.", summaryEn: "Game jam directory with a theme, deadline and rules set by each organiser.", languages: ["Qualquer"], difficulty: "todos", pricing: "free", availability: "scheduled", notePt: "A itch.io cobra opcionalmente pela loja; participar numa jam pode ser gratuito. Confirma a página do evento.", noteEn: "itch.io optionally charges for its store; joining a jam can be free. Check the event page.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "ctftime", name: "CTFtime", url: "https://ctftime.org/", kind: "ctf", mode: "events", summaryPt: "Calendário e arquivo de Capture The Flag, com resultados e write-ups públicos.", summaryEn: "Capture The Flag calendar and archive, with public results and write-ups.", languages: ["Várias"], difficulty: "avançado", pricing: "free", availability: "scheduled", notePt: "Cada CTF define as regras e o âmbito; não pratiques fora de um alvo autorizado.", noteEn: "Each CTF defines its rules and scope; never practise outside an authorised target.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "ai-crowd", name: "AI Crowd", url: "https://www.aicrowd.com/", kind: "ai", mode: "events", summaryPt: "Competições de aprendizagem automática com conjuntos de dados e métricas publicadas.", summaryEn: "Machine-learning competitions with published datasets and metrics.", languages: ["Python"], difficulty: "avançado", pricing: "free", availability: "scheduled", notePt: "As competições individuais têm regras e prazos; a página principal não garante uma aberta.", noteEn: "Individual competitions have rules and deadlines; the home page does not guarantee an open one.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "drivendata", name: "DrivenData", url: "https://www.drivendata.org/", kind: "ai", mode: "events", summaryPt: "Competições de dados com impacto social, com regras e métricas por desafio.", summaryEn: "Data competitions with social impact, with per-challenge rules and metrics.", languages: ["Python", "R"], difficulty: "intermédio", pricing: "free", availability: "scheduled", notePt: "Verifica o estado de inscrição na página de cada competição antes de planear.", noteEn: "Check registration status on each competition page before planning.", checkedAt: ECOSYSTEM_CHECKED_AT },
];

export type CareerEntry = {
  id: string;
  name: string;
  url: string;
  audience: "iniciante" | "experiente" | "freelance";
  topics: string[];
  pricing: "free" | "freemium" | "paid";
  summaryPt: string;
  summaryEn: string;
  notePt: string;
  noteEn: string;
  checkedAt: string;
};

export const CAREER: CareerEntry[] = [
  { id: "freecodecamp", name: "freeCodeCamp", url: "https://www.freecodecamp.org/learn/", audience: "iniciante", topics: ["fundamentos", "certificações", "projetos"], pricing: "free", summaryPt: "Currículo prático com projetos e certificações, sem custo.", summaryEn: "Hands-on curriculum with projects and certifications, at no cost.", notePt: "As certificações são da plataforma, não uma acreditação estatal.", noteEn: "Certifications belong to the platform, not a state accreditation.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "the-odin-project", name: "The Odin Project", url: "https://www.theodinproject.com/", audience: "iniciante", topics: ["web", "fundamentos", "projetos"], pricing: "free", summaryPt: "Percurso de desenvolvimento web com leitura, exercícios e projetos.", summaryEn: "A web development path with reading, exercises and projects.", notePt: "O currículo é aberto e pode ser seguido sem conta.", noteEn: "The curriculum is open and can be followed without an account.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "cs50", name: "CS50x", url: "https://cs50.harvard.edu/x/", audience: "iniciante", topics: ["ciência de computadores", "algoritmos", "fundamentos"], pricing: "free", summaryPt: "Curso introdutório de ciência de computadores com aulas, problemas e projetos.", summaryEn: "Introductory computer science course with lectures, problems and projects.", notePt: "O curso é gratuito; um certificado verificado da edX pode ser pago.", noteEn: "The course is free; a verified edX certificate may be paid.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "github-skills", name: "GitHub Skills", url: "https://skills.github.com/", audience: "iniciante", topics: ["git", "github", "open source"], pricing: "free", summaryPt: "Exercícios interativos dentro do GitHub para aprender fluxos e automação.", summaryEn: "Interactive exercises inside GitHub for learning workflows and automation.", notePt: "Requer conta GitHub; os exercícios correm em repositórios temporários.", noteEn: "Requires a GitHub account; exercises run in temporary repositories.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "roadmap-sh", name: "roadmap.sh", url: "https://roadmap.sh/", audience: "iniciante", topics: ["carreira", "percursos", "tecnologias"], pricing: "free", summaryPt: "Mapas visuais de competências por função e tecnologia, mantidos pela comunidade.", summaryEn: "Visual skill maps by role and technology, maintained by the community.", notePt: "Um mapa é uma orientação; não prova experiência nem substitui prática.", noteEn: "A map is guidance; it proves neither experience nor practice.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "frontend-mentor-career", name: "Frontend Mentor", url: "https://www.frontendmentor.io/", audience: "iniciante", topics: ["portfólio", "frontend", "projetos"], pricing: "freemium", summaryPt: "Desafios de interface que produzem peças reais para um portfólio.", summaryEn: "Interface challenges that produce real portfolio pieces.", notePt: "Alguns desafios e soluções são pagos; confirma antes de escolher.", noteEn: "Some challenges and solutions are paid; check before choosing.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "exercism-career", name: "Exercism", url: "https://exercism.org/", audience: "iniciante", topics: ["prática", "mentoria", "linguagens"], pricing: "free", summaryPt: "Exercícios por linguagem com revisão de mentores voluntários.", summaryEn: "Per-language exercises with review from volunteer mentors.", notePt: "A disponibilidade de mentoria varia por linguagem e por fila.", noteEn: "Mentoring availability varies by language and queue.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "greatfrontend", name: "GreatFrontEnd", url: "https://www.greatfrontend.com/", audience: "experiente", topics: ["entrevistas", "frontend", "sistema"], pricing: "freemium", summaryPt: "Perguntas de entrevista de frontend, padrões e exercícios de sistema.", summaryEn: "Frontend interview questions, patterns and system exercises.", notePt: "Parte do conteúdo exige uma conta paga; o plano gratuito é limitado.", noteEn: "Part of the content requires a paid account; the free plan is limited.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "interviewing-io", name: "interviewing.io", url: "https://interviewing.io/", audience: "experiente", topics: ["entrevistas", "prática", "feedback"], pricing: "freemium", summaryPt: "Prática de entrevistas técnicas com feedback e sessões anónimas.", summaryEn: "Technical interview practice with feedback and anonymous sessions.", notePt: "Sessões pagas e recursos gratuitos coexistem; o preço é apresentado no site.", noteEn: "Paid sessions and free material coexist; the site shows the price.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "pramp", name: "Pramp", url: "https://www.pramp.com/", audience: "experiente", topics: ["entrevistas", "algoritmos", "feedback"], pricing: "free", summaryPt: "Entrevistas simuladas entre pares, com guião e feedback mútuo.", summaryEn: "Peer mock interviews with a guide and mutual feedback.", notePt: "O serviço depende de contrapartes disponíveis; não garante emparelhamento imediato.", noteEn: "The service depends on available peers; it does not guarantee immediate matching.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "opensource-guides", name: "Open Source Guides", url: "https://opensource.guide/", audience: "iniciante", topics: ["open source", "contribuição", "comunidade"], pricing: "free", summaryPt: "Guias do GitHub para abrir um projeto, contribuir e manter uma comunidade.", summaryEn: "GitHub guides for starting a project, contributing and maintaining a community.", notePt: "Os guias são conselhos editoriais, não regras de um projeto específico.", noteEn: "The guides are editorial advice, not a specific project's rules.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "first-contributions", name: "First Contributions", url: "https://firstcontributions.github.io/", audience: "iniciante", topics: ["open source", "git", "primeiro contributo"], pricing: "free", summaryPt: "Tutorial prático para o primeiro pull request num repositório de treino.", summaryEn: "A hands-on tutorial for a first pull request in a practice repository.", notePt: "É um repositório de treino, não uma contribuição para um projeto de produção.", noteEn: "It is a practice repository, not a contribution to a production project.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "upwork", name: "Upwork", url: "https://www.upwork.com/", audience: "freelance", topics: ["freelance", "clientes", "portfólio"], pricing: "freemium", summaryPt: "Marketplace de trabalho independente com propostas e contratos.", summaryEn: "Freelance marketplace with proposals and contracts.", notePt: "A plataforma cobra comissões e liga candidatos a clientes; não lista aqui ofertas nem tarifas.", noteEn: "The platform charges fees and connects candidates with clients; no offers or rates are listed here.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "contra", name: "Contra", url: "https://contra.com/", audience: "freelance", topics: ["freelance", "portfólio", "clientes"], pricing: "free", summaryPt: "Plataforma de trabalho independente com perfil e propostas.", summaryEn: "Independent work platform with a profile and proposals.", notePt: "As condições e comissões mudam; confirma os termos atuais antes de te registares.", noteEn: "Terms and fees change; confirm current terms before registering.", checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "weworkremotely", name: "We Work Remotely", url: "https://weworkremotely.com/", audience: "experiente", topics: ["emprego remoto", "vagas", "carreira"], pricing: "free", summaryPt: "Quadro público de ofertas de trabalho remoto, por área.", summaryEn: "Public remote job board, organised by area.", notePt: "O DevDocX não copia nem garante ofertas; abre o quadro e confirma cada anúncio.", noteEn: "DevDocX neither copies nor guarantees offers; open the board and verify each listing.", checkedAt: ECOSYSTEM_CHECKED_AT },
];

export type DocumentationEntry = {
  id: string;
  name: string;
  technology: string;
  language: string;
  level: "iniciante" | "intermédio" | "avançado";
  purpose: "linguagem" | "framework" | "dados" | "api" | "cloud" | "seguranca" | "graficos" | "jogos" | "ferramentas";
  url: string;
  summaryPt: string;
  summaryEn: string;
  related: string[];
  checkedAt: string;
};

const BASE_DOCUMENTATION: DocumentationEntry[] = [
  { id: "mdn", name: "MDN Web Docs", technology: "Plataforma web", language: "HTML / CSS / JS", level: "iniciante", purpose: "linguagem", url: "https://developer.mozilla.org/", summaryPt: "Referência da plataforma web, com compatibilidade e exemplos por API.", summaryEn: "Web platform reference with compatibility and examples per API.", related: ["javascript", "css"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "react-docs", name: "React documentation", technology: "React", language: "JavaScript / TypeScript", level: "iniciante", purpose: "framework", url: "https://react.dev/", summaryPt: "Guia oficial de componentes, estado, efeitos e regras do React.", summaryEn: "Official guide to components, state, effects and React rules.", related: ["nextjs", "typescript"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "nextjs-docs", name: "Next.js documentation", technology: "Next.js", language: "TypeScript", level: "intermédio", purpose: "framework", url: "https://nextjs.org/docs", summaryPt: "Rotas, rendering, caching, deploy e migração do Next.js, com a versão atual.", summaryEn: "Next.js routing, rendering, caching, deploy and migration for the current version.", related: ["react-docs", "vercel"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "typescript-docs", name: "TypeScript Handbook", technology: "TypeScript", language: "TypeScript", level: "iniciante", purpose: "linguagem", url: "https://www.typescriptlang.org/docs/handbook/", summaryPt: "Sistema de tipos, narrowing, genéricos e configuração do compilador.", summaryEn: "Type system, narrowing, generics and compiler configuration.", related: ["javascript", "react-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "node-docs", name: "Node.js documentation", technology: "Node.js", language: "JavaScript", level: "intermédio", purpose: "linguagem", url: "https://nodejs.org/docs/latest/api/", summaryPt: "API do runtime, módulos, streams, ficheiros e processos.", summaryEn: "Runtime API, modules, streams, files and processes.", related: ["npm", "typescript-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "python-docs", name: "Python documentation", technology: "Python", language: "Python", level: "iniciante", purpose: "linguagem", url: "https://docs.python.org/3/", summaryPt: "Tutorial, biblioteca padrão e referência da linguagem Python.", summaryEn: "Tutorial, standard library and Python language reference.", related: ["fastapi", "pypi"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "rust-book", name: "The Rust Book", technology: "Rust", language: "Rust", level: "iniciante", purpose: "linguagem", url: "https://doc.rust-lang.org/book/", summaryPt: "Livro oficial de Rust, de ownership a concorrência e testes.", summaryEn: "Official Rust book, from ownership to concurrency and testing.", related: ["rust-std", "cargo"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "rust-std", name: "Rust standard library", technology: "Rust", language: "Rust", level: "intermédio", purpose: "linguagem", url: "https://doc.rust-lang.org/std/", summaryPt: "Referência dos tipos, traits e módulos da biblioteca padrão.", summaryEn: "Reference for standard library types, traits and modules.", related: ["rust-book", "cargo"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "go-docs", name: "Go documentation", technology: "Go", language: "Go", level: "iniciante", purpose: "linguagem", url: "https://go.dev/doc/", summaryPt: "Tutorial, especificação e guias de bibliotecas e ferramentas Go.", summaryEn: "Tutorial, specification and guides for Go libraries and tools.", related: ["go-blog"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "java-docs", name: "Java SE documentation", technology: "Java", language: "Java", level: "intermédio", purpose: "linguagem", url: "https://docs.oracle.com/en/java/javase/", summaryPt: "Documentação da linguagem e da API padrão por versão do Java SE.", summaryEn: "Language and standard API documentation by Java SE version.", related: ["maven"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "dotnet-docs", name: ".NET documentation", technology: ".NET", language: "C#", level: "iniciante", purpose: "linguagem", url: "https://learn.microsoft.com/dotnet/", summaryPt: "Guias de C#, runtime, ASP.NET Core e publicação de aplicações .NET.", summaryEn: "C#, runtime, ASP.NET Core and .NET application publishing guides.", related: ["nuget"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "php-docs", name: "PHP manual", technology: "PHP", language: "PHP", level: "iniciante", purpose: "linguagem", url: "https://www.php.net/manual/en/", summaryPt: "Referência da linguagem, funções e extensões do PHP.", summaryEn: "PHP language, function and extension reference.", related: ["composer"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "ruby-docs", name: "Ruby documentation", technology: "Ruby", language: "Ruby", level: "iniciante", purpose: "linguagem", url: "https://docs.ruby-lang.org/en/", summaryPt: "Documentação da linguagem e da biblioteca padrão do Ruby.", summaryEn: "Ruby language and standard library documentation.", related: ["rails-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "rails-docs", name: "Rails Guides", technology: "Ruby on Rails", language: "Ruby", level: "intermédio", purpose: "framework", url: "https://guides.rubyonrails.org/", summaryPt: "Guias oficiais de ActiveRecord, rotas, controladores e migrações.", summaryEn: "Official guides for ActiveRecord, routing, controllers and migrations.", related: ["ruby-docs", "postgres-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "swift-docs", name: "Swift documentation", technology: "Swift", language: "Swift", level: "iniciante", purpose: "linguagem", url: "https://www.swift.org/documentation/", summaryPt: "Documentação da linguagem, do Package Manager e do servidor Swift.", summaryEn: "Language, Package Manager and Swift server documentation.", related: ["alamofire"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "flutter-docs", name: "Flutter documentation", technology: "Flutter", language: "Dart", level: "iniciante", purpose: "framework", url: "https://docs.flutter.dev/", summaryPt: "Widgets, layout, estado, testes e publicação de apps Flutter.", summaryEn: "Widgets, layout, state, testing and Flutter app publishing.", related: ["dart-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "dart-docs", name: "Dart documentation", technology: "Dart", language: "Dart", level: "iniciante", purpose: "linguagem", url: "https://dart.dev/guides", summaryPt: "Linguagem Dart, bibliotecas centrais e ferramentas de linha de comando.", summaryEn: "Dart language, core libraries and command-line tools.", related: ["flutter-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "three-docs", name: "three.js documentation", technology: "three.js", language: "JavaScript", level: "intermédio", purpose: "graficos", url: "https://threejs.org/docs/", summaryPt: "Classes de cena, materiais, geometrias e renderizadores three.js.", summaryEn: "three.js scene, material, geometry and renderer classes.", related: ["webgl-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "webgl-docs", name: "WebGL specification", technology: "WebGL", language: "JavaScript / GLSL", level: "avançado", purpose: "graficos", url: "https://registry.khronos.org/webgl/", summaryPt: "Especificações do WebGL e do seu contexto gráfico no browser.", summaryEn: "WebGL specifications and its graphics context in the browser.", related: ["three-docs", "mdn"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "postgres-docs", name: "PostgreSQL documentation", technology: "PostgreSQL", language: "SQL", level: "intermédio", purpose: "dados", url: "https://www.postgresql.org/docs/", summaryPt: "SQL, tipos, índices, transações e administração do PostgreSQL.", summaryEn: "PostgreSQL SQL, types, indexes, transactions and administration.", related: ["sqlite-docs", "supabase-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "sqlite-docs", name: "SQLite documentation", technology: "SQLite", language: "SQL", level: "iniciante", purpose: "dados", url: "https://www.sqlite.org/docs.html", summaryPt: "Base de dados embebida, formato de ficheiro e API C.", summaryEn: "Embedded database, file format and C API.", related: ["postgres-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "docker-docs", name: "Docker documentation", technology: "Docker", language: "YAML / Shell", level: "intermédio", purpose: "ferramentas", url: "https://docs.docker.com/", summaryPt: "Imagens, containers, Compose e publicação de artefactos.", summaryEn: "Images, containers, Compose and artefact publishing.", related: ["kubernetes-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "kubernetes-docs", name: "Kubernetes documentation", technology: "Kubernetes", language: "YAML", level: "avançado", purpose: "cloud", url: "https://kubernetes.io/docs/", summaryPt: "Objetos, workloads, rede, armazenamento e operação de clusters.", summaryEn: "Objects, workloads, networking, storage and cluster operations.", related: ["docker-docs", "helm-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
  { id: "github-actions-docs", name: "GitHub Actions documentation", technology: "GitHub Actions", language: "YAML", level: "intermédio", purpose: "ferramentas", url: "https://docs.github.com/en/actions", summaryPt: "Workflows, runners, matrizes, segredos e permissões do Actions.", summaryEn: "Actions workflows, runners, matrices, secrets and permissions.", related: ["docker-docs"], checkedAt: ECOSYSTEM_CHECKED_AT },
];

export const DOCUMENTATION: DocumentationEntry[] = [...BASE_DOCUMENTATION, ...DOCUMENTATION_037];

export const ECOSYSTEM_STATS = {
  feeds: FEED_SOURCES.length,
  feedItems: FEED_ITEMS.length,
  packages: PACKAGES.length,
  ecosystems: new Set(PACKAGES.map((entry) => entry.ecosystem)).size,
  packageEcosystems: new Set(PACKAGES.map((entry) => entry.ecosystem)).size,
  repositories: REPOSITORIES.length,
  challenges: CHALLENGES.length,
  career: CAREER.length,
  docs: DOCUMENTATION.length,
};
