/**
 * DevDocX 0.37 service expansion.
 *
 * Free plans are described only as documented by the vendor. A free plan is not
 * a trial, and `cardRequired` stays `unknown` when the vendor does not state it.
 */
import type { FreeTier, ServiceCategory, ServiceEntry } from "./services";

const VERIFIED = "2026-12-10";
const CHECK_PT = "Confirma os limites e o preço na página oficial: não foram medidos aqui.";
const CHECK_EN = "Check the limits and price on the official page: they were not measured here.";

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
];

const ROWS: Row[] = [
  ["koyeb", "Koyeb", "hosting", "Plataforma para serviços, funções e bases de dados com deploy global.", "Platform for services, functions and databases with global deploys.", "https://www.koyeb.com/", "https://www.koyeb.com/pricing", "https://www.koyeb.com/docs", "limited", "unknown", false, false, ["railway", "render"]],
  ["hetzner", "Hetzner Cloud", "cloud", "Servidores virtuais, volumes, redes e balanceadores na Europa e nos EUA.", "Virtual servers, volumes, networks and load balancers in Europe and the US.", "https://www.hetzner.com/cloud/", "https://www.hetzner.com/cloud/#pricing", "https://docs.hetzner.com/cloud/", "no", "unknown", false, false, ["digitalocean"]],
  ["digitalocean", "DigitalOcean", "cloud", "Droplets, Kubernetes, bases de dados geridas e object storage.", "Droplets, Kubernetes, managed databases and object storage.", "https://www.digitalocean.com/", "https://www.digitalocean.com/pricing", "https://docs.digitalocean.com/", "no", "unknown", false, false, ["hetzner"]],
  ["cockroachdb", "CockroachDB Cloud", "database", "Base de dados SQL distribuída com compatibilidade PostgreSQL.", "Distributed SQL database with PostgreSQL compatibility.", "https://www.cockroachlabs.com/", "https://www.cockroachlabs.com/pricing/", "https://www.cockroachlabs.com/docs/", "limited", "unknown", true, true, ["neon", "planetscale"]],
  ["planetscale", "PlanetScale", "database", "MySQL gerido com branching de esquema e ligações compatíveis.", "Managed MySQL with schema branching and compatible connections.", "https://planetscale.com/", "https://planetscale.com/pricing", "https://planetscale.com/docs", "limited", "unknown", false, false, ["neon", "cockroachdb"]],
  ["timescale", "Timescale Cloud", "database", "PostgreSQL para séries temporais, com extensões e compressão.", "PostgreSQL for time series, with extensions and compression.", "https://www.timescale.com/", "https://www.timescale.com/pricing", "https://docs.timescale.com/", "limited", "unknown", true, true, ["neon", "clickhouse-cloud"]],
  ["clickhouse-cloud", "ClickHouse Cloud", "database", "ClickHouse gerido para análise colunar de grandes volumes.", "Managed ClickHouse for columnar analysis of large datasets.", "https://clickhouse.com/", "https://clickhouse.com/pricing", "https://clickhouse.com/docs", "limited", "unknown", true, true, ["timescale", "cockroachdb"]],
  ["qdrant-cloud", "Qdrant Cloud", "database", "Base de dados vetorial gerida para pesquisa semântica.", "Managed vector database for semantic search.", "https://qdrant.tech/", "https://qdrant.tech/pricing/", "https://qdrant.tech/documentation/", "limited", "unknown", true, true, ["weaviate-cloud", "chroma-cloud"]],
  ["weaviate-cloud", "Weaviate Cloud", "database", "Base de dados vetorial com módulos de embeddings e pesquisa híbrida.", "Vector database with embedding modules and hybrid search.", "https://weaviate.io/", "https://weaviate.io/pricing", "https://weaviate.io/developers/weaviate", "limited", "unknown", true, true, ["qdrant-cloud", "chroma-cloud"]],
  ["pinecone", "Pinecone", "database", "Serviço gerido de índices vetoriais para retrieval.", "Managed vector index service for retrieval.", "https://www.pinecone.io/", "https://www.pinecone.io/pricing/", "https://docs.pinecone.io/", "limited", "unknown", false, false, ["qdrant-cloud", "weaviate-cloud"]],
  ["chroma-cloud", "Chroma Cloud", "database", "Base de dados vetorial com API simples para aplicações de IA.", "Vector database with a simple API for AI applications.", "https://www.trychroma.com/", "https://www.trychroma.com/pricing", "https://docs.trychroma.com/", "limited", "unknown", true, true, ["qdrant-cloud", "weaviate-cloud"]],
  ["meilisearch-cloud", "Meilisearch Cloud", "database", "Pesquisa full-text gerida, com relevância configurável.", "Managed full-text search with configurable relevance.", "https://www.meilisearch.com/", "https://www.meilisearch.com/pricing", "https://www.meilisearch.com/docs", "limited", "unknown", true, true, ["typesense-cloud"]],
  ["typesense-cloud", "Typesense Cloud", "database", "Motor de pesquisa gerido com tolerância a erros e facetas.", "Managed search engine with typo tolerance and facets.", "https://typesense.org/", "https://typesense.org/pricing/", "https://typesense.org/docs/", "limited", "unknown", true, true, ["meilisearch-cloud"]],
  ["postmark", "Postmark", "email", "Email transacional com entregabilidade focada e streams separados.", "Transactional email with focused deliverability and separate streams.", "https://postmarkapp.com/", "https://postmarkapp.com/pricing", "https://postmarkapp.com/developer", "limited", "unknown", false, false, ["resend", "sendgrid"]],
  ["novu", "Novu", "notifications", "Infraestrutura de notificações com canais, workflows e inbox.", "Notification infrastructure with channels, workflows and an inbox.", "https://novu.co/", "https://novu.co/pricing/", "https://docs.novu.co/", "limited", "unknown", true, true, ["postmark", "resend"]],
  ["better-stack", "Better Stack", "monitoring", "Monitorização, logs, incidentes e status pages.", "Monitoring, logs, incidents and status pages.", "https://betterstack.com/", "https://betterstack.com/pricing", "https://betterstack.com/docs/", "limited", "unknown", true, true, ["sentry", "grafana"]],
  ["buildkite", "Buildkite", "ci-cd", "Pipelines CI/CD com agentes executados na infraestrutura do cliente.", "CI/CD pipelines with agents running on the customer's infrastructure.", "https://buildkite.com/", "https://buildkite.com/pricing", "https://buildkite.com/docs", "limited", "unknown", false, true, ["github-actions", "gitlab-ci"]],
  ["vultr", "Vultr", "cloud", "Servidores virtuais, Kubernetes e armazenamento em várias regiões.", "Virtual servers, Kubernetes and storage across regions.", "https://www.vultr.com/", "https://www.vultr.com/pricing/", "https://docs.vultr.com/", "no", "unknown", false, false, ["digitalocean", "hetzner"]],
  ["linode", "Akamai Linode", "cloud", "Computação, Kubernetes e bases de dados geridas pela Akamai.", "Compute, Kubernetes and managed databases from Akamai.", "https://www.linode.com/", "https://www.linode.com/pricing/", "https://techdocs.akamai.com/linode/", "no", "unknown", false, false, ["digitalocean", "vultr"]],
  ["scaleway", "Scaleway", "cloud", "Instâncias, object storage e serviços geridos na Europa.", "Instances, object storage and managed services in Europe.", "https://www.scaleway.com/", "https://www.scaleway.com/en/pricing/", "https://www.scaleway.com/en/docs/", "limited", "unknown", false, false, ["hetzner", "digitalocean"]],
  ["mailgun", "Mailgun", "email", "Email transacional com rotas, templates e validação.", "Transactional email with routes, templates and validation.", "https://www.mailgun.com/", "https://www.mailgun.com/pricing/", "https://documentation.mailgun.com/", "limited", "unknown", false, false, ["postmark", "resend"]],
  ["knock", "Knock", "notifications", "Workflows de notificação com canais e preferências.", "Notification workflows with channels and preferences.", "https://knock.app/", "https://knock.app/pricing", "https://docs.knock.app/", "limited", "unknown", false, false, ["novu", "postmark"]],
  ["axiom", "Axiom", "monitoring", "Logs e eventos com consultas e retenção configurável.", "Logs and events with queries and configurable retention.", "https://axiom.co/", "https://axiom.co/pricing", "https://axiom.co/docs", "limited", "unknown", false, false, ["better-stack", "grafana"]],
  ["circleci", "CircleCI", "ci-cd", "Pipelines CI/CD com orbs, cache e execução paralela.", "CI/CD pipelines with orbs, cache and parallel execution.", "https://circleci.com/", "https://circleci.com/pricing/", "https://circleci.com/docs/", "limited", "unknown", false, false, ["github-actions", "buildkite"]],
  ["modal", "Modal", "serverless", "Execução serverless de funções Python com GPUs opcionais.", "Serverless Python function execution with optional GPUs.", "https://modal.com/", "https://modal.com/pricing", "https://modal.com/docs", "limited", "unknown", false, false, ["cloudflare-workers", "railway"]],
  ["dragonfly-cloud", "Dragonfly Cloud", "cache", "Cache compatível com Redis, gerido e com réplicas.", "Managed Redis-compatible cache with replicas.", "https://www.dragonflydb.io/", "https://www.dragonflydb.io/pricing", "https://www.dragonflydb.io/docs", "limited", "unknown", true, true, ["redis-cloud", "upstash"]],
];

export const SERVICES_037: ServiceEntry[] = ROWS.map(
  ([id, name, category, summaryPt, summaryEn, url, pricingUrl, docsUrl, freeTier, cardRequired, openSource, selfHostable, alternatives]) => ({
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
    notePt: CHECK_PT,
    noteEn: CHECK_EN,
    verifiedAt: VERIFIED,
  }),
);
