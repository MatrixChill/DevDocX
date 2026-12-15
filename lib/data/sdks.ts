/**
 * SDK and client library index.
 *
 * Editorial rules:
 * - `official` is true only when the vendor itself publishes the library;
 * - `docsUrl` is the vendor documentation or the library's own repository page,
 *   never a directory or a package mirror;
 * - no version numbers are stored: they change and were not verified here;
 * - `apiId` links to an entry in `lib/data/apis.ts` when the SDK belongs to a
 *   catalogued API. It is absent for SDKs of services outside that dataset.
 */

import { SDKS_037 } from "./ecosystem-037-sdks";

export const SDK_LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "csharp",
  "java",
  "go",
  "rust",
  "php",
  "kotlin",
  "swift",
] as const;

export type SdkLanguage = (typeof SDK_LANGUAGES)[number];

export const SDK_LANGUAGE_LABEL: Record<SdkLanguage, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  csharp: "C#",
  java: "Java",
  go: "Go",
  rust: "Rust",
  php: "PHP",
  kotlin: "Kotlin",
  swift: "Swift",
};

export type SdkEntry = {
  id: string;
  name: string;
  vendor: string;
  apiId?: string;
  languages: SdkLanguage[];
  official: boolean;
  summaryPt: string;
  summaryEn: string;
  docsUrl: string;
  packageName?: string;
  license: string;
  note?: string;
  verifiedAt: string;
};

const VERIFIED = "2026-12-08";

type Row = [
  id: string,
  name: string,
  vendor: string,
  languages: SdkLanguage[],
  official: boolean,
  summaryPt: string,
  summaryEn: string,
  docsUrl: string,
  license: string,
  apiId?: string,
  packageName?: string,
  note?: string,
];

const ROWS: Row[] = [
  ["openai-node", "OpenAI Node", "OpenAI", ["javascript", "typescript"], true, "Cliente oficial para chat, embeddings, imagens e ficheiros em Node e no browser.", "Official client for chat, embeddings, images and files in Node and the browser.", "https://github.com/openai/openai-node", "Apache-2.0", "openai", "openai"],
  ["openai-python", "OpenAI Python", "OpenAI", ["python"], true, "Cliente oficial com respostas tipadas, streaming e ferramentas.", "Official client with typed responses, streaming and tools.", "https://github.com/openai/openai-python", "Apache-2.0", "openai", "openai"],
  ["openai-dotnet", "OpenAI .NET", "OpenAI", ["csharp"], true, "Biblioteca oficial para aplicações .NET, com respostas tipadas.", "Official library for .NET applications with typed responses.", "https://github.com/openai/openai-dotnet", "MIT", "openai", "OpenAI"],
  ["openai-java", "OpenAI Java", "OpenAI", ["java"], true, "Cliente oficial para a JVM, com streaming e ferramentas.", "Official JVM client with streaming and tools.", "https://github.com/openai/openai-java", "Apache-2.0", "openai"],
  ["openai-go", "OpenAI Go", "OpenAI", ["go"], true, "Cliente oficial em Go, gerado a partir da especificação da API.", "Official Go client generated from the API specification.", "https://github.com/openai/openai-go", "Apache-2.0", "openai"],
  ["anthropic-ts", "Anthropic TypeScript SDK", "Anthropic", ["javascript", "typescript"], true, "SDK oficial para mensagens, ferramentas e streaming.", "Official SDK for messages, tools and streaming.", "https://github.com/anthropics/anthropic-sdk-typescript", "MIT", "anthropic", "@anthropic-ai/sdk"],
  ["anthropic-python", "Anthropic Python SDK", "Anthropic", ["python"], true, "SDK oficial com clientes síncrono e assíncrono.", "Official SDK with synchronous and asynchronous clients.", "https://github.com/anthropics/anthropic-sdk-python", "MIT", "anthropic", "anthropic"],
  ["google-genai-ts", "Google Gen AI SDK (JS)", "Google", ["javascript", "typescript"], true, "SDK oficial para Gemini e modelos generativos do Google.", "Official SDK for Gemini and Google generative models.", "https://github.com/googleapis/js-genai", "Apache-2.0", "gemini", "@google/genai"],
  ["google-genai-python", "Google Gen AI SDK (Python)", "Google", ["python"], true, "SDK oficial para Gemini com chamadas de funções e ficheiros.", "Official Gemini SDK with function calling and files.", "https://github.com/googleapis/python-genai", "Apache-2.0", "gemini", "google-genai"],
  ["groq-ts", "Groq TypeScript SDK", "Groq", ["javascript", "typescript"], true, "Cliente oficial compatível com a API de chat da OpenAI.", "Official client compatible with the OpenAI chat API.", "https://github.com/groq/groq-typescript", "Apache-2.0", "groq", "groq-sdk"],
  ["groq-python", "Groq Python SDK", "Groq", ["python"], true, "Cliente oficial para inferência rápida em modelos abertos.", "Official client for fast inference on open models.", "https://github.com/groq/groq-python", "Apache-2.0", "groq", "groq"],
  ["hf-js", "Hugging Face Inference (JS)", "Hugging Face", ["javascript", "typescript"], true, "Cliente oficial para inferência, datasets e ficheiros do Hub.", "Official client for inference, datasets and Hub files.", "https://github.com/huggingface/huggingface.js", "MIT", "huggingface", "@huggingface/inference"],
  ["hf-python", "Hugging Face Hub (Python)", "Hugging Face", ["python"], true, "Biblioteca oficial para modelos, datasets e uploads.", "Official library for models, datasets and uploads.", "https://github.com/huggingface/huggingface_hub", "Apache-2.0", "huggingface", "huggingface_hub"],
  ["octokit-rest", "Octokit REST", "GitHub", ["javascript", "typescript"], true, "Cliente oficial da API REST do GitHub, com tipos por endpoint.", "Official GitHub REST client with per-endpoint types.", "https://github.com/octokit/rest.js", "MIT", "github", "@octokit/rest"],
  ["octokit-net", "Octokit .NET", "GitHub", ["csharp"], true, "Cliente .NET mantido pela comunidade do GitHub.", "Community-maintained .NET client for GitHub.", "https://github.com/octokit/octokit.net", "MIT", "github", "Octokit"],
  ["go-github", "go-github", "Google", ["go"], true, "Cliente Go idempotente para a API do GitHub, mantido pelo Google.", "Idiomatic Go client for the GitHub API, maintained by Google.", "https://github.com/google/go-github", "BSD-3-Clause", "github"],
  ["pygithub", "PyGithub", "Community", ["python"], false, "Cliente Python para a API do GitHub, muito usado em automação.", "Widely used Python client for the GitHub API.", "https://github.com/PyGithub/PyGithub", "LGPL-3.0", "github", "PyGithub"],
  ["stripe-node", "Stripe Node", "Stripe", ["javascript", "typescript"], true, "SDK oficial com tipos gerados e assinatura de webhooks.", "Official SDK with generated types and webhook verification.", "https://github.com/stripe/stripe-node", "MIT", "stripe", "stripe"],
  ["stripe-python", "Stripe Python", "Stripe", ["python"], true, "SDK oficial com clientes síncrono e assíncrono.", "Official SDK with synchronous and asynchronous clients.", "https://github.com/stripe/stripe-python", "MIT", "stripe", "stripe"],
  ["stripe-dotnet", "Stripe .NET", "Stripe", ["csharp"], true, "SDK oficial para pagamentos, subscrições e faturas em .NET.", "Official SDK for payments, subscriptions and invoices in .NET.", "https://github.com/stripe/stripe-dotnet", "Apache-2.0", "stripe", "Stripe.net"],
  ["stripe-java", "Stripe Java", "Stripe", ["java"], true, "SDK oficial para a JVM.", "Official JVM SDK.", "https://github.com/stripe/stripe-java", "MIT", "stripe"],
  ["stripe-go", "Stripe Go", "Stripe", ["go"], true, "SDK oficial em Go.", "Official Go SDK.", "https://github.com/stripe/stripe-go", "MIT", "stripe"],
  ["stripe-php", "Stripe PHP", "Stripe", ["php"], true, "SDK oficial em PHP, com validação de webhooks.", "Official PHP SDK with webhook verification.", "https://github.com/stripe/stripe-php", "MIT", "stripe"],
  ["stripe-ios", "Stripe iOS", "Stripe", ["swift"], true, "SDK oficial para pagamentos em aplicações Apple.", "Official SDK for payments in Apple applications.", "https://github.com/stripe/stripe-ios", "MIT", "stripe"],
  ["async-stripe", "async-stripe", "Community", ["rust"], false, "Cliente Rust assíncrono gerado a partir da especificação da Stripe.", "Asynchronous Rust client generated from the Stripe specification.", "https://github.com/arlyon/async-stripe", "MIT", "stripe", "async-stripe"],
  ["resend-node", "Resend Node", "Resend", ["javascript", "typescript"], true, "SDK oficial para email transacional.", "Official transactional email SDK.", "https://github.com/resend/resend-node", "MIT", "resend", "resend"],
  ["discordjs", "discord.js", "Discord", ["javascript", "typescript"], true, "Biblioteca oficial para bots e aplicações Discord.", "Official library for Discord bots and applications.", "https://github.com/discordjs/discord.js", "Apache-2.0", "discord", "discord.js"],
  ["discordpy", "discord.py", "Community", ["python"], false, "Biblioteca Python para bots, mantida pela comunidade.", "Community-maintained Python library for bots.", "https://github.com/Rapptz/discord.py", "MIT", "discord", "discord.py"],
  ["discord-net", "Discord.Net", "Community", ["csharp"], false, "Biblioteca .NET para bots e comandos.", "Community .NET library for bots and commands.", "https://github.com/discord-net/Discord.Net", "MIT", "discord", "Discord.Net"],
  ["spotipy", "Spotipy", "Community", ["python"], false, "Cliente Python para a Web API da Spotify.", "Python client for the Spotify Web API.", "https://github.com/spotipy-dev/spotipy", "MIT", "spotify", "spotipy"],
  ["spotify-node", "spotify-web-api-node", "Community", ["javascript", "typescript"], false, "Cliente Node para a Web API da Spotify.", "Node client for the Spotify Web API.", "https://github.com/thelinmichael/spotify-web-api-node", "MIT", "spotify", "spotify-web-api-node"],
  ["python-gitlab", "python-gitlab", "Community", ["python"], false, "Cliente Python para a API do GitLab, com objetos por recurso.", "Python client for the GitLab API with per-resource objects.", "https://github.com/python-gitlab/python-gitlab", "LGPL-3.0", "gitlab", "python-gitlab"],
  ["pycoingecko", "pycoingecko", "Community", ["python"], false, "Cliente Python para preços e dados de mercado.", "Python client for prices and market data.", "https://github.com/man-c/pycoingecko", "MIT", "coingecko", "pycoingecko"],
  ["mapbox-gl", "Mapbox GL JS", "Mapbox", ["javascript", "typescript"], true, "Biblioteca oficial de mapas vectoriais e interação.", "Official vector map and interaction library.", "https://github.com/mapbox/mapbox-gl-js", "Mapbox licence (check terms)", "mapbox", "mapbox-gl"],
  ["openai-kotlin", "openai-kotlin", "Community", ["kotlin", "java"], false, "Cliente Kotlin multiplataforma para a API da OpenAI.", "Kotlin multiplatform client for the OpenAI API.", "https://github.com/aallam/openai-kotlin", "MIT", "openai", "com.aallam.openai:openai-client"],
  ["openai-swift", "OpenAI (Swift)", "Community", ["swift"], false, "Cliente Swift para aplicações Apple.", "Swift client for Apple applications.", "https://github.com/MacPaw/OpenAI", "MIT", "openai", "OpenAI"],
  ["openai-php", "openai-php", "Community", ["php"], false, "Cliente PHP para chat, imagens e áudio.", "PHP client for chat, images and audio.", "https://github.com/openai-php/client", "MIT", "openai", "openai-php/client"],
];

const BASE_SDKS: SdkEntry[] = ROWS.map(
  ([id, name, vendor, languages, official, summaryPt, summaryEn, docsUrl, license, apiId, packageName, note]) => ({
    id,
    name,
    vendor,
    languages,
    official,
    summaryPt,
    summaryEn,
    docsUrl,
    license,
    apiId,
    packageName,
    note,
    verifiedAt: VERIFIED,
  }),
);

export const SDKS: SdkEntry[] = [...BASE_SDKS, ...SDKS_037];

export const SDK_BY_ID = new Map(SDKS.map((sdk) => [sdk.id, sdk]));

export const SDK_STATS = {
  total: SDKS.length,
  official: SDKS.filter((sdk) => sdk.official).length,
  community: SDKS.filter((sdk) => !sdk.official).length,
  languages: new Set(SDKS.flatMap((sdk) => sdk.languages)).size,
  vendors: new Set(SDKS.map((sdk) => sdk.vendor)).size,
};

export function sdksForApi(apiId: string): SdkEntry[] {
  return SDKS.filter((sdk) => sdk.apiId === apiId);
}

export function sdksForLanguage(language: SdkLanguage): SdkEntry[] {
  return SDKS.filter((sdk) => sdk.languages.includes(language));
}
