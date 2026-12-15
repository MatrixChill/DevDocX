/**
 * Developer services directory.
 *
 * Rules:
 * - every row links to the vendor's own pricing or documentation page;
 * - quotas are described as "check the official page": no number is stored
 *   unless the vendor states it and it was read on the verification date;
 * - `freeTier` describes a permanent free plan, not a trial;
 * - `openSource` and `selfHostable` are separate facts from the hosted price.
 */

import { SERVICES_037 } from "./ecosystem-037-services";

export const SERVICE_CATEGORIES = [
  "hosting",
  "cloud",
  "domains",
  "dns",
  "cdn",
  "database",
  "auth",
  "storage",
  "email",
  "notifications",
  "monitoring",
  "analytics",
  "ci-cd",
  "containers",
  "serverless",
  "backend",
  "queues",
  "cache",
  "backups",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const SERVICE_CATEGORY_LABEL: Record<ServiceCategory, { pt: string; en: string }> = {
  hosting: { pt: "Alojamento", en: "Hosting" },
  cloud: { pt: "Cloud", en: "Cloud" },
  domains: { pt: "Domínios", en: "Domains" },
  dns: { pt: "DNS", en: "DNS" },
  cdn: { pt: "CDN", en: "CDN" },
  database: { pt: "Bases de dados", en: "Databases" },
  auth: { pt: "Autenticação", en: "Authentication" },
  storage: { pt: "Armazenamento", en: "Storage" },
  email: { pt: "Email", en: "Email" },
  notifications: { pt: "Notificações", en: "Notifications" },
  monitoring: { pt: "Monitorização", en: "Monitoring" },
  analytics: { pt: "Analytics", en: "Analytics" },
  "ci-cd": { pt: "CI/CD", en: "CI/CD" },
  containers: { pt: "Contentores", en: "Containers" },
  serverless: { pt: "Serverless", en: "Serverless" },
  backend: { pt: "Backend as a Service", en: "Backend as a Service" },
  queues: { pt: "Filas", en: "Queues" },
  cache: { pt: "Cache", en: "Cache" },
  backups: { pt: "Backups", en: "Backups" },
};

export type FreeTier = "yes" | "limited" | "no" | "unknown";

export type ServiceEntry = {
  id: string;
  name: string;
  category: ServiceCategory;
  summaryPt: string;
  summaryEn: string;
  url: string;
  pricingUrl: string;
  docsUrl: string;
  freeTier: FreeTier;
  cardRequired: FreeTier;
  openSource: boolean;
  selfHostable: boolean;
  alternatives: string[];
  notePt: string;
  noteEn: string;
  verifiedAt: string;
};

const VERIFIED = "2026-12-08";
const CHECK = {
  pt: "Confirma os limites e o preço na página oficial: não foram medidos aqui.",
  en: "Check the limits and price on the official page: they were not measured here.",
};

type Row = [
  id: string,
  name: string,
  category: ServiceCategory,
  summaryPt: string,
  summaryEn: string,
  url: string,
  pricingUrl: string,
  docsUrl: string,
  freeTier: FreeTier,
  cardRequired: FreeTier,
  openSource: boolean,
  selfHostable: boolean,
  alternatives: string[],
  notePt?: string,
  noteEn?: string,
];

const ROWS: Row[] = [
  ["vercel", "Vercel", "hosting", "Alojamento para aplicações Next.js e frontends, com previews por branch.", "Hosting for Next.js applications and frontends, with per-branch previews.", "https://vercel.com/", "https://vercel.com/pricing", "https://vercel.com/docs", "limited", "unknown", false, false, ["netlify", "cloudflare-pages"], "O plano Hobby é para uso pessoal e não comercial; confirma os termos.", "The Hobby plan is for personal, non-commercial use; check the terms."],
  ["netlify", "Netlify", "hosting", "Alojamento estático e funções, com deploys a partir do Git.", "Static hosting and functions with Git-based deploys.", "https://www.netlify.com/", "https://www.netlify.com/pricing/", "https://docs.netlify.com/", "limited", "unknown", false, false, ["vercel", "cloudflare-pages"]],
  ["cloudflare-pages", "Cloudflare Pages", "hosting", "Alojamento de frontends na rede da Cloudflare, com funções de borda.", "Frontend hosting on Cloudflare's network with edge functions.", "https://pages.cloudflare.com/", "https://developers.cloudflare.com/pages/platform/limits/", "https://developers.cloudflare.com/pages/", "limited", "unknown", false, false, ["vercel", "netlify"]],
  ["cloudflare-workers", "Cloudflare Workers", "serverless", "Funções na borda com limites declarados e runtime próprio.", "Edge functions with documented limits and their own runtime.", "https://workers.cloudflare.com/", "https://developers.cloudflare.com/workers/platform/pricing/", "https://developers.cloudflare.com/workers/", "limited", "unknown", false, false, ["deno-deploy", "vercel"]],
  ["supabase", "Supabase", "backend", "Postgres gerido com autenticação, storage, funções e APIs automáticas.", "Managed Postgres with auth, storage, functions and generated APIs.", "https://supabase.com/", "https://supabase.com/pricing", "https://supabase.com/docs", "limited", "unknown", true, true, ["firebase", "appwrite", "pocketbase"], "A base é open source e pode ser auto-alojada; o serviço gerido tem limites próprios.", "The core is open source and can be self-hosted; the managed service has its own limits."],
  ["firebase", "Firebase", "backend", "Base de dados em tempo real, autenticação, funções e hosting da Google.", "Realtime database, authentication, functions and hosting from Google.", "https://firebase.google.com/", "https://firebase.google.com/pricing", "https://firebase.google.com/docs", "limited", "unknown", false, false, ["supabase", "appwrite"]],
  ["neon", "Neon", "database", "Postgres serverless com branching e escala a zero.", "Serverless Postgres with branching and scale to zero.", "https://neon.com/", "https://neon.com/pricing", "https://neon.com/docs", "limited", "unknown", false, false, ["supabase", "turso"]],
  ["railway", "Railway", "hosting", "Deploy de serviços a partir de um repositório, com bases de dados geridas.", "Deploy services from a repository with managed databases.", "https://railway.com/", "https://railway.com/pricing", "https://docs.railway.com/", "unknown", "unknown", false, false, ["render", "fly-io"]],
  ["render", "Render", "hosting", "Web services, cron jobs e bases de dados com deploy automático.", "Web services, cron jobs and databases with automatic deploys.", "https://render.com/", "https://render.com/pricing", "https://render.com/docs", "limited", "unknown", false, false, ["railway", "fly-io"], "Instâncias gratuitas podem suspender por inatividade; confirma a documentação.", "Free instances may sleep when idle; check the documentation."],
  ["fly-io", "Fly.io", "cloud", "Máquinas virtuais leves e redes privadas para aplicações distribuídas.", "Lightweight virtual machines and private networks for distributed apps.", "https://fly.io/", "https://fly.io/docs/about/pricing/", "https://fly.io/docs/", "unknown", "unknown", false, false, ["railway", "render"]],
  ["mongodb-atlas", "MongoDB Atlas", "database", "MongoDB gerido em vários fornecedores de cloud, com nível gratuito partilhado.", "Managed MongoDB across clouds, with a shared free tier.", "https://www.mongodb.com/atlas", "https://www.mongodb.com/pricing", "https://www.mongodb.com/docs/atlas/", "limited", "unknown", false, false, ["supabase", "neon"]],
  ["turso", "Turso", "database", "SQLite distribuído com réplicas de leitura e base open source.", "Distributed SQLite with read replicas and an open-source core.", "https://turso.tech/", "https://turso.tech/pricing", "https://docs.turso.tech/", "limited", "unknown", false, false, ["neon", "supabase"]],
  ["upstash", "Upstash", "cache", "Redis, filas e search serverless com preço por pedido.", "Serverless Redis, queues and search priced per request.", "https://upstash.com/", "https://upstash.com/pricing", "https://upstash.com/docs", "limited", "unknown", false, false, ["redis-cloud"], "Cobre também filas e cache; não é apenas uma base de dados.", "It also covers queues and cache; it is not only a database."],
  ["auth0", "Auth0", "auth", "Autenticação gerida com OAuth, SAML e regras por aplicação.", "Managed authentication with OAuth, SAML and per-application rules.", "https://auth0.com/", "https://auth0.com/pricing", "https://auth0.com/docs", "limited", "unknown", false, false, ["clerk", "supabase"]],
  ["clerk", "Clerk", "auth", "Autenticação e gestão de utilizadores com componentes prontos.", "Authentication and user management with ready-made components.", "https://clerk.com/", "https://clerk.com/pricing", "https://clerk.com/docs", "limited", "unknown", false, false, ["auth0", "supabase"]],
  ["grafana", "Grafana", "monitoring", "Dashboards e alertas sobre métricas, logs e traços, com versão open source.", "Dashboards and alerts over metrics, logs and traces, with an open-source edition.", "https://grafana.com/", "https://grafana.com/pricing/", "https://grafana.com/docs/", "limited", "unknown", true, true, ["sentry"]],
  ["sentry", "Sentry", "monitoring", "Monitorização de erros e desempenho com traços e alertas.", "Error and performance monitoring with traces and alerts.", "https://sentry.io/", "https://sentry.io/pricing/", "https://docs.sentry.io/", "limited", "unknown", false, true, ["grafana", "umami"], "O produto pode ser auto-alojado; o plano gerido tem limites.", "The product can be self-hosted; the managed plan has limits."],
  ["plausible", "Plausible", "analytics", "Analytics sem cookies, com métricas agregadas e exportação.", "Cookie-free analytics with aggregate metrics and export.", "https://plausible.io/", "https://plausible.io/#pricing", "https://plausible.io/docs", "no", "unknown", true, true, ["umami"], "Não existe plano gratuito permanente; o software é open source.", "There is no permanent free plan; the software is open source."],
  ["umami", "Umami", "analytics", "Analytics open source, simples e auto-alojável, sem cookies.", "Simple, cookie-free, self-hostable open-source analytics.", "https://umami.is/", "https://umami.is/pricing", "https://umami.is/docs", "yes", "unknown", true, true, ["plausible"]],
  ["gitlab-ci", "GitLab CI/CD", "ci-cd", "Pipelines definidas em YAML, incluídas no GitLab.com ou numa instância própria.", "YAML pipelines, included on GitLab.com or on a self-managed instance.", "https://about.gitlab.com/topics/ci-cd/", "https://about.gitlab.com/pricing/", "https://docs.gitlab.com/ee/ci/", "limited", "unknown", true, true, ["github-actions"]],
  ["sendgrid", "Twilio SendGrid", "email", "Email transacional e de marketing com entregabilidade gerida.", "Transactional and marketing email with managed deliverability.", "https://sendgrid.com/", "https://sendgrid.com/en-us/pricing", "https://www.twilio.com/docs/sendgrid", "limited", "unknown", false, false, ["resend"]],
  ["resend", "Resend", "email", "Email transacional com API, SDKs e verificação de domínio.", "Transactional email with an API, SDKs and domain verification.", "https://resend.com/", "https://resend.com/pricing", "https://resend.com/docs", "limited", "unknown", false, false, ["sendgrid"]],
  ["github-actions", "GitHub Actions", "ci-cd", "Automação de builds e testes a partir de eventos do repositório.", "Build and test automation driven by repository events.", "https://github.com/features/actions", "https://docs.github.com/en/billing/managing-billing-for-your-products/about-billing-for-github-actions", "https://docs.github.com/en/actions", "limited", "unknown", false, false, ["gitlab-ci"], "Repositórios públicos executam sem custo; repositórios privados consomem minutos incluídos.", "Public repositories run at no cost; private repositories use included minutes."],
  ["docker-hub", "Docker Hub", "containers", "Registo de imagens de contentores com builds e limites de puxada.", "Container image registry with builds and pull limits.", "https://hub.docker.com/", "https://www.docker.com/pricing/", "https://docs.docker.com/docker-hub/", "limited", "unknown", false, false, ["ghcr"]],
  ["appwrite", "Appwrite", "backend", "Backend open source com autenticação, bases de dados, storage e funções.", "Open-source backend with auth, databases, storage and functions.", "https://appwrite.io/", "https://appwrite.io/pricing", "https://appwrite.io/docs", "yes", "unknown", true, true, ["supabase", "firebase"]],
  ["pocketbase", "PocketBase", "backend", "Backend num único executável, com SQLite, auth e realtime.", "Single-binary backend with SQLite, auth and realtime.", "https://pocketbase.io/", "https://pocketbase.io/docs/", "https://pocketbase.io/docs/", "yes", "unknown", true, true, ["supabase", "appwrite"], "Não há serviço gerido oficial; alojas tu o binário.", "There is no official managed service; you host the binary."],
  ["coolify", "Coolify", "hosting", "Plataforma de deploy auto-alojável para servidores próprios.", "Self-hostable deployment platform for your own servers.", "https://coolify.io/", "https://coolify.io/pricing", "https://coolify.io/docs", "yes", "unknown", true, true, ["dokploy", "railway"]],
  ["cloudflare-r2", "Cloudflare R2", "storage", "Armazenamento de objetos compatível com S3, sem custo de saída na rede da Cloudflare.", "S3-compatible object storage with no egress fee on Cloudflare's network.", "https://www.cloudflare.com/developer-platform/r2/", "https://developers.cloudflare.com/r2/pricing/", "https://developers.cloudflare.com/r2/", "limited", "unknown", false, false, ["minio", "backblaze-b2"]],
  ["backblaze-b2", "Backblaze B2", "storage", "Armazenamento de objetos de baixo custo, com API compatível com S3.", "Low-cost object storage with an S3-compatible API.", "https://www.backblaze.com/cloud-storage", "https://www.backblaze.com/cloud-storage/pricing", "https://www.backblaze.com/docs/cloud-storage", "limited", "unknown", false, false, ["cloudflare-r2", "minio"]],
  ["deno-deploy", "Deno Deploy", "serverless", "Funções e aplicações JavaScript na borda, com runtime Deno.", "JavaScript functions and applications at the edge on the Deno runtime.", "https://deno.com/deploy", "https://deno.com/deploy/pricing", "https://docs.deno.com/deploy/", "limited", "unknown", false, false, ["cloudflare-workers"]],
  ["ghcr", "GitHub Container Registry", "containers", "Registo de imagens integrado no GitHub, com permissões por pacote.", "Container registry inside GitHub with per-package permissions.", "https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry", "https://docs.github.com/en/billing/managing-billing-for-your-products/about-billing-for-github-packages", "https://docs.github.com/en/packages", "limited", "unknown", false, false, ["docker-hub"]],
  ["redis-cloud", "Redis Cloud", "cache", "Redis gerido com planos gratuitos e pagos, usado como cache e fila.", "Managed Redis with free and paid plans, used as cache and queue.", "https://redis.io/cloud/", "https://redis.io/pricing/", "https://redis.io/docs/latest/", "limited", "unknown", false, false, ["upstash"]],
  ["dokploy", "Dokploy", "hosting", "Alternativa auto-alojável para deploy de aplicações e bases de dados.", "Self-hostable alternative for deploying applications and databases.", "https://dokploy.com/", "https://dokploy.com/pricing", "https://docs.dokploy.com/", "yes", "unknown", true, true, ["coolify"]],
  ["minio", "MinIO", "storage", "Armazenamento compatível com S3, auto-alojável e com erasure coding.", "S3-compatible, self-hostable storage with erasure coding.", "https://min.io/", "https://min.io/pricing", "https://min.io/docs/minio/linux/index.html", "yes", "unknown", true, true, ["cloudflare-r2", "backblaze-b2"], "A licença mudou em versões recentes; confirma os termos da versão que usares.", "The licence changed in recent releases; check the terms of the version you use."],
];

const BASE_SERVICES: ServiceEntry[] = ROWS.map(
  ([id, name, category, summaryPt, summaryEn, url, pricingUrl, docsUrl, freeTier, cardRequired, openSource, selfHostable, alternatives, notePt, noteEn]) => ({
    id,
    name,
    category,
    summaryPt,
    summaryEn,
    url,
    pricingUrl,
    docsUrl,
    freeTier,
    cardRequired,
    openSource,
    selfHostable,
    alternatives,
    notePt: notePt ?? CHECK.pt,
    noteEn: noteEn ?? CHECK.en,
    verifiedAt: VERIFIED,
  }),
);

export const SERVICES: ServiceEntry[] = [...BASE_SERVICES, ...SERVICES_037];

export const SERVICE_BY_ID = new Map(SERVICES.map((service) => [service.id, service]));

export const SERVICE_STATS = {
  total: SERVICES.length,
  categories: new Set(SERVICES.map((service) => service.category)).size,
  freeTier: SERVICES.filter((service) => service.freeTier === "yes" || service.freeTier === "limited").length,
  openSource: SERVICES.filter((service) => service.openSource).length,
  selfHostable: SERVICES.filter((service) => service.selfHostable).length,
};
