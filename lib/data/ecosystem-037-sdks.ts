/**
 * DevDocX 0.37 SDK expansion.
 *
 * `official` is true only when the API vendor publishes the library. Community
 * clients are labelled as such. No version is stored here.
 */
import type { SdkEntry, SdkLanguage } from "./sdks";

const VERIFIED = "2026-12-10";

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
  apiId: string,
  packageName?: string,
];

const ROWS: Row[] = [
  ["mistral-ts", "Mistral TypeScript SDK", "Mistral AI", ["javascript", "typescript"], true, "Cliente oficial para chat, embeddings e modelos Mistral.", "Official client for Mistral chat, embeddings and models.", "https://github.com/mistralai/client-ts", "Apache-2.0", "mistral", "@mistralai/mistralai"],
  ["mistral-python", "Mistral Python SDK", "Mistral AI", ["python"], true, "Cliente oficial com respostas tipadas e streaming.", "Official client with typed responses and streaming.", "https://github.com/mistralai/client-python", "Apache-2.0", "mistral", "mistralai"],
  ["cohere-python", "Cohere Python SDK", "Cohere", ["python"], true, "SDK oficial para geração, embeddings e reranking.", "Official SDK for generation, embeddings and reranking.", "https://github.com/cohere-ai/cohere-python", "MIT", "cohere", "cohere"],
  ["cohere-ts", "Cohere TypeScript SDK", "Cohere", ["javascript", "typescript"], true, "SDK oficial para aplicações Node e browser.", "Official SDK for Node and browser applications.", "https://github.com/cohere-ai/cohere-typescript", "MIT", "cohere", "cohere-ai"],
  ["deepgram-js", "Deepgram JavaScript SDK", "Deepgram", ["javascript", "typescript"], true, "Transcrição, diarização e voz em tempo real.", "Transcription, diarisation and real-time voice.", "https://github.com/deepgram/deepgram-js-sdk", "MIT", "deepgram", "@deepgram/sdk"],
  ["deepgram-python", "Deepgram Python SDK", "Deepgram", ["python"], true, "Cliente oficial para transcrição e análise de áudio.", "Official client for audio transcription and analysis.", "https://github.com/deepgram/deepgram-python-sdk", "MIT", "deepgram", "deepgram-sdk"],
  ["assemblyai-js", "AssemblyAI JavaScript SDK", "AssemblyAI", ["javascript", "typescript"], true, "Transcrição, resumos e análise de áudio.", "Transcription, summaries and audio analysis.", "https://github.com/AssemblyAI/assemblyai-node-sdk", "MIT", "assemblyai", "assemblyai"],
  ["assemblyai-python", "AssemblyAI Python SDK", "AssemblyAI", ["python"], true, "Cliente oficial para transcrição e modelos de fala.", "Official client for transcription and speech models.", "https://github.com/AssemblyAI/assemblyai-python-sdk", "MIT", "assemblyai", "assemblyai"],
  ["stability-python", "Stability AI Python SDK", "Stability AI", ["python"], true, "Geração e edição de imagens com modelos Stability.", "Image generation and editing with Stability models.", "https://github.com/Stability-AI/stability-sdk", "MIT", "stability", "stability-sdk"],
  ["replicate-js", "Replicate JavaScript", "Replicate", ["javascript", "typescript"], true, "Executa modelos alojados e acompanha predições.", "Runs hosted models and tracks predictions.", "https://github.com/replicate/replicate-javascript", "Apache-2.0", "replicate", "replicate"],
  ["replicate-python", "Replicate Python", "Replicate", ["python"], true, "Cliente oficial para modelos e predições.", "Official client for models and predictions.", "https://github.com/replicate/replicate-python", "Apache-2.0", "replicate", "replicate"],
  ["fal-js", "fal JavaScript", "fal.ai", ["javascript", "typescript"], true, "Cliente oficial para modelos de imagem, vídeo e áudio.", "Official client for image, video and audio models.", "https://github.com/fal-ai/fal-js", "MIT", "fal", "@fal-ai/client"],
  ["fal-python", "fal Python", "fal.ai", ["python"], true, "Cliente oficial para filas e modelos fal.", "Official client for fal queues and models.", "https://github.com/fal-ai/fal", "MIT", "fal", "fal-client"],
  ["elevenlabs-js", "ElevenLabs JavaScript", "ElevenLabs", ["javascript", "typescript"], true, "Síntese de voz, clonagem e streaming.", "Speech synthesis, cloning and streaming.", "https://github.com/elevenlabs/elevenlabs-js", "MIT", "elevenlabs", "@elevenlabs/elevenlabs-js"],
  ["elevenlabs-python", "ElevenLabs Python", "ElevenLabs", ["python"], true, "Cliente oficial para voz e áudio.", "Official client for voice and audio.", "https://github.com/elevenlabs/elevenlabs-python", "MIT", "elevenlabs", "elevenlabs"],
  ["tekore", "Tekore", "Community", ["python"], false, "Cliente Python para a Web API da Spotify, com OAuth.", "Python client for the Spotify Web API with OAuth.", "https://github.com/felix-hilden/tekore", "MIT", "spotify", "tekore"],
  ["pylast", "pylast", "Community", ["python"], false, "Cliente Python para a API do Last.fm.", "Python client for the Last.fm API.", "https://github.com/pylast/pylast", "Apache-2.0", "lastfm", "pylast"],
  ["tmdb-python", "TMDB Python", "Community", ["python"], false, "Cliente Python para filmes, séries e pessoas no TMDB.", "Python client for TMDB movies, TV shows and people.", "https://github.com/celiao/tmdbsimple", "MIT", "tmdb", "tmdbsimple"],
  ["riotwatcher", "RiotWatcher", "Community", ["python"], false, "Cliente Python para as APIs da Riot Games.", "Python client for the Riot Games APIs.", "https://github.com/pseudonym117/Riot-Watcher", "MIT", "riot-games", "riotwatcher"],
  ["guardianapi", "guardianapi", "Community", ["python"], false, "Cliente Python para o Guardian Open Platform.", "Python client for the Guardian Open Platform.", "https://github.com/evanodell/guardianapi", "MIT", "guardian", "guardianapi"],
  ["newsapi-python", "NewsAPI Python", "Community", ["python"], false, "Cliente Python para pesquisa de notícias.", "Python client for news search.", "https://github.com/mattlisiv/newsapi-python", "MIT", "newsapi", "newsapi-python"],
  ["wbdata", "wbdata", "Community", ["python"], false, "Cliente Python para indicadores do World Bank.", "Python client for World Bank indicators.", "https://github.com/OliverSherouse/wbdata", "MIT", "worldbank", "wbdata"],
  ["sendgrid-python", "SendGrid Python", "Twilio SendGrid", ["python"], true, "Cliente oficial para envio de email transacional.", "Official client for transactional email.", "https://github.com/sendgrid/sendgrid-python", "MIT", "sendgrid", "sendgrid"],
  ["shodan-python", "Shodan Python", "Shodan", ["python"], true, "Cliente oficial para pesquisa de dispositivos expostos.", "Official client for searching exposed devices.", "https://github.com/achillean/shodan-python", "MIT", "shodan", "shodan"],
  ["deepl-python", "DeepL Python", "DeepL", ["python"], true, "Cliente oficial para tradução e gestão de glossários.", "Official client for translation and glossary management.", "https://github.com/DeepLcom/deepl-python", "MIT", "deepl", "deepl"],
  ["posthog-js", "PostHog JavaScript", "PostHog", ["javascript", "typescript"], true, "SDK oficial de analytics e feature flags no browser.", "Official analytics and feature flag SDK for the browser.", "https://github.com/PostHog/posthog-js", "MIT", "posthog", "posthog-js"],
  ["wikipedia-python", "Wikipedia Python", "Community", ["python"], false, "Cliente Python para a API MediaWiki da Wikipedia.", "Python client for the Wikipedia MediaWiki API.", "https://github.com/goldsmith/Wikipedia", "MIT", "wikipedia", "wikipedia"],
  ["pyalex", "PyAlex", "Community", ["python"], false, "Cliente Python para a API aberta do OpenAlex.", "Python client for the OpenAlex open API.", "https://github.com/J535D165/pyalex", "MIT", "openalex", "pyalex"],
  ["habanero", "Habanero", "Community", ["python"], false, "Cliente Python para a API Crossref.", "Python client for the Crossref API.", "https://github.com/sckott/habanero", "MIT", "crossref", "habanero"],
  ["arxiv-python", "arxiv", "Community", ["python"], false, "Cliente Python para pesquisar e descarregar artigos arXiv.", "Python client for searching and downloading arXiv papers.", "https://github.com/lukasschwab/arxiv.py", "MIT", "arxiv", "arxiv"],
  ["docker-py", "Docker SDK for Python", "Docker", ["python"], true, "SDK oficial para a API do Docker Engine.", "Official SDK for the Docker Engine API.", "https://github.com/docker/docker-py", "Apache-2.0", "docker-hub", "docker"],
  ["unsplash-js", "Unsplash JavaScript", "Unsplash", ["javascript", "typescript"], true, "Cliente oficial para pesquisa e coleções Unsplash.", "Official client for Unsplash search and collections.", "https://github.com/unsplash/unsplash-js", "MIT", "unsplash", "unsplash-js"],
  ["giphy-js", "GIPHY JavaScript", "GIPHY", ["javascript", "typescript"], true, "SDK oficial de pesquisa e trending de GIFs.", "Official SDK for GIF search and trending.", "https://github.com/Giphy/giphy-js", "MIT", "giphy", "@giphy/js-fetch-api"],
  ["ipinfo-python", "IPinfo Python", "IPinfo", ["python"], true, "Cliente oficial para geolocalização e dados de rede.", "Official client for geolocation and network data.", "https://github.com/ipinfo/python", "Apache-2.0", "ipinfo", "ipinfo"],
  ["biopython", "Biopython", "Community", ["python"], false, "Ferramentas Python para dados biológicos e Entrez.", "Python tools for biological data and Entrez.", "https://github.com/biopython/biopython", "BSD-3-Clause", "pubmed", "biopython"],
  ["openfoodfacts-python", "Open Food Facts Python", "Community", ["python"], false, "Cliente Python para produtos e dados nutricionais.", "Python client for products and nutrition data.", "https://github.com/openfoodfacts/openfoodfacts-python", "Apache-2.0", "openfoodfacts", "openfoodfacts"],
];

export const SDKS_037: SdkEntry[] = ROWS.map(
  ([id, name, vendor, languages, official, summaryPt, summaryEn, docsUrl, license, apiId, packageName]) => ({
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
    verifiedAt: VERIFIED,
  }),
);
