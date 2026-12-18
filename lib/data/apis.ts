/**
 * API Hub dataset.
 *
 * Curation rules for this file:
 * - every row links to the vendor's own documentation, never to a directory;
 * - `freeTier`, `cardRequired`, `cors` and `commercial` are `unknown` unless the
 *   vendor documents them. Numeric limits appear only where the vendor states
 *   them, with the verification date, because quotas change;
 * - no API key is stored here and no write endpoint is advertised as safe;
 * - `playground` is true only for a read-only endpoint implemented in
 *   lib/api-playground.ts, which validates parameters on the server.
 */

import { APIS_037 } from "./ecosystem-037-apis";

export const API_CATEGORIES = [
  "ai",
  "llm",
  "images",
  "video",
  "audio",
  "weather",
  "games",
  "film",
  "music",
  "maps",
  "news",
  "finance",
  "science",
  "public-data",
  "auth",
  "payments",
  "email",
  "notifications",
  "security",
  "automation",
  "social",
  "translation",
  "development",
  "testing",
  "analytics",
] as const;

export type ApiCategory = (typeof API_CATEGORIES)[number];

export const API_CATEGORY_LABEL: Record<ApiCategory, { pt: string; en: string }> = {
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  llm: { pt: "Modelos de linguagem", en: "Language models" },
  images: { pt: "Geração de imagens", en: "Image generation" },
  video: { pt: "Geração de vídeo", en: "Video generation" },
  audio: { pt: "Áudio e voz", en: "Audio and voice" },
  weather: { pt: "Meteorologia", en: "Weather" },
  games: { pt: "Jogos", en: "Games" },
  film: { pt: "Filmes e séries", en: "Film and TV" },
  music: { pt: "Música", en: "Music" },
  maps: { pt: "Mapas e geolocalização", en: "Maps and geolocation" },
  news: { pt: "Notícias", en: "News" },
  finance: { pt: "Finanças", en: "Finance" },
  science: { pt: "Ciência", en: "Science" },
  "public-data": { pt: "Dados públicos", en: "Public data" },
  auth: { pt: "Autenticação", en: "Authentication" },
  payments: { pt: "Pagamentos", en: "Payments" },
  email: { pt: "Emails", en: "Email" },
  notifications: { pt: "Notificações", en: "Notifications" },
  security: { pt: "Cibersegurança", en: "Cybersecurity" },
  automation: { pt: "Automação", en: "Automation" },
  social: { pt: "Redes sociais", en: "Social" },
  translation: { pt: "Tradução", en: "Translation" },
  development: { pt: "Desenvolvimento", en: "Development" },
  testing: { pt: "Testes", en: "Testing" },
  analytics: { pt: "Análise de dados", en: "Analytics" },
};

export type ApiAuth = "none" | "key" | "oauth";
export type ApiPricing = "free" | "freemium" | "paid" | "unknown";
export type ApiFreeTier = "yes" | "limited" | "no" | "unknown";
export type ApiProtocol = "REST" | "GraphQL" | "WebSocket";
export type ApiCommercial = "yes" | "no" | "check" | "unknown";

export type ApiEntry = {
  id: string;
  name: string;
  category: ApiCategory;
  summaryPt: string;
  summaryEn: string;
  docsUrl: string;
  baseUrl: string;
  auth: ApiAuth;
  pricing: ApiPricing;
  freeTier: ApiFreeTier;
  cardRequired: ApiFreeTier;
  cors: ApiFreeTier;
  protocols: ApiProtocol[];
  formats: string[];
  sdk: string[];
  dataLicense: string;
  commercial: ApiCommercial;
  freeNote?: string;
  playground: boolean;
  verifiedAt: string;
  alternatives: string[];
};

const VERIFIED = "2026-12-08";

type Row = [
  id: string,
  name: string,
  category: ApiCategory,
  summaryPt: string,
  summaryEn: string,
  docsUrl: string,
  baseUrl: string,
  auth: ApiAuth,
  pricing: ApiPricing,
  freeTier: ApiFreeTier,
  card: ApiFreeTier,
  cors: ApiFreeTier,
  protocols: ApiProtocol[],
  formats: string[],
  sdk: string[],
  dataLicense: string,
  commercial: ApiCommercial,
  freeNote?: string,
  playground?: boolean,
  alternatives?: string[],
];

const ROWS: Row[] = [
  ["openai", "OpenAI API", "llm", "Modelos de linguagem, embeddings, imagens e voz através de uma API única.", "Language models, embeddings, images and voice through one API.", "https://platform.openai.com/docs", "https://api.openai.com/v1", "key", "paid", "no", "yes", "no", ["REST"], ["JSON"], ["openai-node", "openai-python", "openai-dotnet", "openai-go"], "Termos do fornecedor; o conteúdo gerado tem condições próprias.", "yes", "Consumo pago por tokens; não existe nível gratuito permanente documentado.", false, ["anthropic", "gemini", "groq"]],
  ["anthropic", "Anthropic API", "llm", "Modelos Claude para texto, ferramentas e análise de documentos.", "Claude models for text, tools and document analysis.", "https://docs.anthropic.com/en/api/getting-started", "https://api.anthropic.com/v1", "key", "paid", "no", "unknown", "no", ["REST"], ["JSON"], ["anthropic-sdk", "anthropic-python"], "Termos do fornecedor.", "yes", "Consumo pago por tokens; confirma preços e limites atuais.", false, ["openai", "gemini"]],
  ["groq", "Groq Cloud", "llm", "Inferência rápida em modelos abertos alojados pela Groq.", "Fast inference on open models hosted by Groq.", "https://console.groq.com/docs", "https://api.groq.com/openai/v1", "key", "freemium", "limited", "unknown", "no", ["REST"], ["JSON"], ["groq-sdk"], "Termos do fornecedor; cada modelo tem a sua licença.", "check", "Nível gratuito com limites variáveis; a documentação é a fonte.", false, ["openrouter", "huggingface"]],
  ["gemini", "Gemini API", "llm", "Modelos Gemini com entrada multimodal e chamadas a funções.", "Gemini models with multimodal input and function calling.", "https://ai.google.dev/gemini-api/docs", "https://generativelanguage.googleapis.com/v1beta", "key", "freemium", "limited", "unknown", "no", ["REST"], ["JSON"], ["google-genai", "google-generativeai"], "Termos Google; dados e limites por projeto.", "check", "Nível gratuito limitado por modelo e região; confirma na documentação.", false, ["openai", "groq"]],
  ["openrouter", "OpenRouter", "llm", "Uma chave para muitos modelos, com encaminhamento por preço e disponibilidade.", "One key for many models, routed by price and availability.", "https://openrouter.ai/docs", "https://openrouter.ai/api/v1", "key", "freemium", "limited", "no", "unknown", ["REST"], ["JSON"], ["openrouter-sdk"], "Termos do fornecedor; cada modelo mantém a licença de origem.", "check", "Plano Free sem cartão: 20 pedidos/minuto e 50/dia (1000/dia após US$ 10 em créditos); modelos pagos por token no Standard (taxa 5,5%) ou Business (8%).", false, ["groq", "openai"]],
  ["huggingface", "Hugging Face Hub", "ai", "Modelos, datasets e inferência alojada, com API para metadados e ficheiros.", "Models, datasets and hosted inference, with an API for metadata and files.", "https://huggingface.co/docs/api-inference", "https://huggingface.co/api", "key", "freemium", "limited", "no", "yes", ["REST"], ["JSON"], ["huggingface-hub", "inference-client"], "Licença por modelo e dataset.", "check", "Conta gratuita sem cartão: Inference Providers sem créditos mensais no plano Free (PRO inclui US$ 2/mês); repositórios públicos e CPU Basic/ZeroGPU com quotas. Licença por modelo e dataset.", false, ["replicate", "fal"]],
  ["replicate", "Replicate", "images", "Executa modelos de imagem, vídeo e áudio publicados pela comunidade.", "Runs community-published image, video and audio models.", "https://replicate.com/docs", "https://api.replicate.com/v1", "key", "paid", "no", "unknown", "yes", ["REST"], ["JSON"], ["replicate-js", "replicate-python"], "Licença por modelo.", "check", "Pagamento por execução; confirma o preço de cada modelo.", false, ["fal", "huggingface"]],
  ["fal", "fal.ai", "images", "Modelos generativos de imagem e vídeo com filas e webhooks.", "Generative image and video models with queues and webhooks.", "https://docs.fal.ai/", "https://queue.fal.run", "key", "paid", "limited", "unknown", "yes", ["REST", "WebSocket"], ["JSON"], ["fal-client"], "Licença por modelo.", "check", "Créditos iniciais e consumo pago; confirma na conta.", false, ["replicate"]],
  ["elevenlabs", "ElevenLabs", "audio", "Síntese de voz, clonagem autorizada e transcrição.", "Speech synthesis, authorised cloning and transcription.", "https://elevenlabs.io/docs", "https://api.elevenlabs.io/v1", "key", "freemium", "limited", "unknown", "unknown", ["REST", "WebSocket"], ["JSON", "audio/mpeg"], ["elevenlabs-js", "elevenlabs-python"], "Termos do fornecedor; a voz é um direito do titular.", "check", "Nível gratuito com créditos mensais; confirma o valor atual.", false, ["openai"]],
  ["spotify", "Spotify Web API", "music", "Catálogo, playlists e reprodução com autorização do utilizador.", "Catalogue, playlists and playback with user authorisation.", "https://developer.spotify.com/documentation/web-api", "https://api.spotify.com/v1", "oauth", "free", "yes", "no", "no", ["REST"], ["JSON"], ["spotipy", "spotify-web-api-node"], "Metadados do catálogo pertencem à Spotify.", "check", "Gratuita para developers, com quotas por aplicação e requisitos de uso.", false, ["musicbrainz", "lastfm"]],
  ["musicbrainz", "MusicBrainz API", "music", "Base aberta de artistas, lançamentos e relações entre gravações.", "An open database of artists, releases and recording relationships.", "https://musicbrainz.org/doc/MusicBrainz_API", "https://musicbrainz.org/ws/2", "none", "free", "yes", "no", "unknown", ["REST"], ["JSON", "XML"], ["musicbrainzws2-javascript", "python-musicbrainzngs"], "Dados sob CC0 e licenças abertas; confirma cada conjunto.", "yes", "Uso público limitado a 1 pedido por segundo com User-Agent identificado.", false, ["lastfm", "openlibrary"]],
  ["lastfm", "Last.fm API", "music", "Histórico de audição, artistas semelhantes e etiquetas da comunidade.", "Listening history, similar artists and community tags.", "https://www.last.fm/api", "https://ws.audioscrobbler.com/2.0", "key", "free", "limited", "no", "unknown", ["REST"], ["JSON", "XML"], ["lastfm-js", "pylast"], "Termos do fornecedor.", "check", "Chave gratuita com limites por minuto; confirma a documentação.", false, ["musicbrainz"]],
  ["open-meteo", "Open-Meteo", "weather", "Previsão horária e histórica sem chave, com modelos abertos.", "Hourly and historical forecasts without a key, on open models.", "https://open-meteo.com/en/docs", "https://api.open-meteo.com/v1", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["openmeteo-requests", "open-meteo-sdk"], "Dados de modelos abertos; atribuição pedida pela documentação.", "check", "Sem chave. O plano gratuito é para uso não comercial; confirma os termos.", true, ["openweather"]],
  ["openweather", "OpenWeather", "weather", "Condições atuais, previsão e mapas meteorológicos com chave.", "Current conditions, forecasts and weather maps with a key.", "https://openweathermap.org/api", "https://api.openweathermap.org/data/2.5", "key", "freemium", "limited", "unknown", "yes", ["REST"], ["JSON"], ["openweathermap-js", "pyowm"], "Termos do fornecedor; atribuição requerida.", "check", "Nível gratuito com limite por minuto e por dia; confirma o plano.", false, ["open-meteo"]],
  ["pokeapi", "PokéAPI", "games", "Dados de Pokémon, movimentos, tipos e cadeias de evolução.", "Pokémon, moves, types and evolution chains.", "https://pokeapi.co/", "https://pokeapi.co/api/v2", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["pokedex-promise-v2"], "Dados comunitários; respeita os termos e a atribuição.", "check", "Sem chave; uso razoável, com cache local recomendado.", true, ["steam"]],
  ["steam", "Steam Web API", "games", "Perfis, bibliotecas públicas e estatísticas de jogos da Steam.", "Steam profiles, public libraries and game statistics.", "https://steamcommunity.com/dev", "https://api.steampowered.com", "key", "free", "yes", "no", "unknown", ["REST"], ["JSON"], ["steam-web-api"], "Termos da Valve.", "check", "Chave gratuita; muitos métodos exigem conta e perfis públicos.", false, ["pokeapi", "rawg"]],
  ["rawg", "RAWG", "games", "Base de videojogos com metadados, etiquetas e imagens.", "A video game database with metadata, tags and images.", "https://rawg.io/apidocs", "https://api.rawg.io/api", "key", "freemium", "limited", "unknown", "unknown", ["REST"], ["JSON"], ["rawg-sdk"], "Metadados e imagens de terceiros; confirma a licença.", "check", "Nível gratuito com limite mensal; confirma o valor atual.", false, ["steam"]],
  ["tmdb", "TMDB API", "film", "Filmes, séries, pessoas e imagens com actualização diária.", "Movies, TV, people and images updated daily.", "https://developer.themoviedb.org/docs", "https://api.themoviedb.org/3", "key", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["tmdb-js", "tmdbv3api"], "Termos da TMDB; atribuição obrigatória.", "check", "Chave gratuita após registo; uso comercial requer acordo.", false, ["omdb"]],
  ["omdb", "OMDb API", "film", "Consulta de filmes e séries por título ou IMDb id.", "Look up films and series by title or IMDb id.", "https://www.omdbapi.com/", "https://www.omdbapi.com", "key", "freemium", "limited", "unknown", "unknown", ["REST"], ["JSON"], [], "Dados IMDb cedidos sob termos próprios.", "check", "Chave gratuita com limite diário; planos pagos para mais pedidos.", false, []],
  ["openstreetmap", "Nominatim (OpenStreetMap)", "maps", "Geocodificação e geocodificação inversa sobre dados do OpenStreetMap.", "Forward and reverse geocoding over OpenStreetMap data.", "https://nominatim.org/release-docs/latest/api/Overview/", "https://nominatim.openstreetmap.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON", "XML"], ["nominatim-js"], "Dados © contribuidores do OpenStreetMap, ODbL.", "check", "Instância pública limitada a 1 pedido por segundo com User-Agent; para produção, aloja ou usa um provedor.", true, ["mapbox"]],
  ["mapbox", "Mapbox", "maps", "Mapas vectoriais, geocodificação e direções com SDKs próprios.", "Vector maps, geocoding and directions with first-party SDKs.", "https://docs.mapbox.com/", "https://api.mapbox.com", "key", "freemium", "limited", "unknown", "yes", ["REST"], ["JSON", "vector tiles"], ["mapbox-gl-js", "mapbox-sdk-js"], "Dados de mapas com atribuição; termos do fornecedor.", "check", "Nível gratuito com limite mensal de pedidos; confirma o plano.", false, ["openstreetmap"]],
  ["newsapi", "NewsAPI", "news", "Titulares e artigos de fontes de notícias indexadas.", "Headlines and articles from indexed news sources.", "https://newsapi.org/docs", "https://newsapi.org/v2", "key", "freemium", "limited", "no", "unknown", ["REST"], ["JSON"], ["newsapi"], "Metadados e excertos; o conteúdo pertence aos editores.", "no", "Plano gratuito para desenvolvimento, sem uso comercial; confirma os termos.", false],
  ["coingecko", "CoinGecko API", "finance", "Preços, capitalização e histórico de criptomoedas.", "Prices, market cap and history for cryptocurrencies.", "https://docs.coingecko.com/", "https://api.coingecko.com/api/v3", "key", "freemium", "limited", "no", "yes", ["REST"], ["JSON"], ["coingecko-api", "pycoingecko"], "Dados do fornecedor; atribuição pedida.", "check", "Plano Demo público com limite mensal; confirma o valor atual.", true, ["frankfurter", "alphavantage"]],
  ["frankfurter", "Frankfurter", "finance", "Taxas de câmbio do Banco Central Europeu, sem chave.", "European Central Bank exchange rates, without a key.", "https://frankfurter.app/docs", "https://api.frankfurter.app", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["frankfurter-js"], "Dados do BCE; confirma os termos de redistribuição.", "check", "Sem chave e sem quotas publicadas; usa cache.", false, ["coingecko"]],
  ["alphavantage", "Alpha Vantage", "finance", "Séries temporais de ações, câmbios e indicadores técnicos.", "Equity, FX and technical-indicator time series.", "https://www.alphavantage.co/documentation/", "https://www.alphavantage.co/query", "key", "freemium", "limited", "no", "unknown", ["REST"], ["JSON", "CSV"], ["alphavantage-js"], "Dados de terceiros; confirma a licença.", "check", "Chave gratuita com limite por minuto e por dia; confirma os valores.", false, ["coingecko"]],
  ["nasa", "NASA Open APIs", "science", "Imagem astronómica do dia, asteroides e dados de missões.", "Astronomy picture of the day, asteroids and mission data.", "https://api.nasa.gov/", "https://api.nasa.gov", "key", "free", "limited", "no", "yes", ["REST"], ["JSON"], ["nasa-api"], "Dados públicos da NASA; confirma a atribuição.", "yes", "Chave gratuita; DEMO_KEY tem limites baixos e partilhados. Sem endpoint no playground nesta fase.", false, ["openlibrary"]],
  ["openlibrary", "Open Library API", "science", "Livros, edições, autores e capas de um catálogo aberto.", "Books, editions, authors and covers from an open catalogue.", "https://openlibrary.org/developers/api", "https://openlibrary.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["openlibrary-js"], "Dados sob licenças abertas; confirma cada edição.", "check", "Sem chave; pedidos identificados e cache recomendados.", true, ["musicbrainz"]],
  ["restcountries", "REST Countries", "public-data", "Países, capitais, moedas, línguas e bandeiras.", "Countries, capitals, currencies, languages and flags.", "https://restcountries.com/", "https://restcountries.com/v3.1", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], ["restcountries-js"], "Dados abertos; confirma a atribuição.", "check", "Sem chave; usa `fields` para limitar a resposta.", true, ["worldbank"]],
  ["worldbank", "World Bank Open Data", "public-data", "Indicadores económicos e sociais por país e ano.", "Economic and social indicators by country and year.", "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392", "https://api.worldbank.org/v2", "none", "free", "yes", "no", "unknown", ["REST"], ["JSON", "XML"], ["worldbank-js"], "Dados abertos com atribuição ao World Bank.", "check", "Sem chave; confirma os termos de reutilização.", false, ["restcountries"]],
  ["github", "GitHub REST API", "development", "Repositórios, issues, pull requests, releases e ações.", "Repositories, issues, pull requests, releases and actions.", "https://docs.github.com/en/rest", "https://api.github.com", "key", "free", "limited", "no", "yes", ["REST", "GraphQL"], ["JSON"], ["octokit"], "Conteúdo dos repositórios mantém a licença de cada projeto.", "yes", "60 pedidos por hora sem autenticação; 5 000 por hora com token.", true, ["gitlab"]],
  ["gitlab", "GitLab API", "development", "Projetos, pipelines e merge requests numa instância GitLab.", "Projects, pipelines and merge requests on a GitLab instance.", "https://docs.gitlab.com/ee/api/rest/", "https://gitlab.com/api/v4", "key", "freemium", "limited", "unknown", "unknown", ["REST", "GraphQL"], ["JSON"], ["gitlab-js", "python-gitlab"], "Termos do fornecedor; instância própria possível.", "check", "gitlab.com tem limites por utilizador; instância própria não tem esses limites.", false, ["github"]],
  ["discord", "Discord API", "social", "Servidores, canais, mensagens e bots com autorização granular.", "Servers, channels, messages and bots with granular authorisation.", "https://discord.com/developers/docs", "https://discord.com/api/v10", "oauth", "free", "yes", "no", "unknown", ["REST", "WebSocket"], ["JSON"], ["discord.js", "discord.py"], "Termos do fornecedor e políticas de conteúdo.", "check", "Gratuita para bots; limites por rota e por bot.", false, []],
  ["stripe", "Stripe API", "payments", "Pagamentos, subscrições, faturas e eventos webhook.", "Payments, subscriptions, invoices and webhook events.", "https://docs.stripe.com/api", "https://api.stripe.com/v1", "key", "paid", "no", "unknown", "no", ["REST"], ["JSON"], ["stripe-node", "stripe-python", "stripe-dotnet", "stripe-go"], "Termos do fornecedor; dados de cartão fora do âmbito.", "yes", "Modo de teste gratuito; pagamentos reais têm comissões.", false, []],
  ["resend", "Resend", "email", "Envio de email transacional com API e SDKs.", "Transactional email delivery with an API and SDKs.", "https://resend.com/docs", "https://api.resend.com", "key", "freemium", "limited", "unknown", "yes", ["REST"], ["JSON"], ["resend-node"], "Termos do fornecedor.", "check", "Nível gratuito com limite diário e domínio próprio necessário.", false, ["sendgrid"]],
  ["sendgrid", "Twilio SendGrid", "email", "Email transacional e de marketing com entregabilidade gerida.", "Transactional and marketing email with managed deliverability.", "https://www.twilio.com/docs/sendgrid/api-reference", "https://api.sendgrid.com/v3", "key", "freemium", "limited", "unknown", "yes", ["REST"], ["JSON"], ["sendgrid-node", "sendgrid-python"], "Termos do fornecedor.", "check", "Nível gratuito com limite diário; confirma o plano.", false, ["resend"]],
  ["virustotal", "VirusTotal", "security", "Reputação de ficheiros, URLs e domínios por múltiplos motores.", "File, URL and domain reputation across multiple engines.", "https://docs.virustotal.com/reference/overview", "https://www.virustotal.com/api/v3", "key", "freemium", "limited", "no", "unknown", ["REST"], ["JSON"], ["virustotal-python"], "Termos do fornecedor; submissões podem ser partilhadas.", "no", "Nível gratuito apenas para uso não comercial, com limites por minuto.", false, ["shodan"]],
  ["shodan", "Shodan API", "security", "Pesquisa de serviços expostos e informação de rede.", "Search exposed services and network information.", "https://developer.shodan.io/api", "https://api.shodan.io", "key", "freemium", "limited", "unknown", "unknown", ["REST"], ["JSON"], ["shodan-python"], "Termos do fornecedor; uso ofensivo não autorizado é proibido.", "no", "Chave gratuita com limites baixos; planos pagos para pesquisa completa.", false, ["virustotal"]],
  ["deepl", "DeepL API", "translation", "Tradução automática com glossários e preservação de formatação.", "Machine translation with glossaries and formatting preservation.", "https://developers.deepl.com/docs", "https://api-free.deepl.com/v2", "key", "freemium", "limited", "unknown", "unknown", ["REST"], ["JSON"], ["deepl-node", "deepl-python"], "Termos do fornecedor; texto enviado para tradução.", "check", "Nível gratuito com limite mensal de caracteres; confirma o valor.", false, ["libretranslate"]],
  ["libretranslate", "LibreTranslate", "translation", "Tradução open source que pode ser alojada por ti.", "Open-source translation you can self-host.", "https://libretranslate.com/docs/", "https://libretranslate.com", "key", "freemium", "limited", "unknown", "yes", ["REST"], ["JSON"], ["libretranslate-js", "libretranslate-python"], "AGPL-3.0 para o motor; confirma os modelos.", "yes", "Instância pública com chave e quotas; auto-alojamento sem essas quotas.", false, ["deepl"]],
  ["jsonplaceholder", "JSONPlaceholder", "testing", "API falsa para protótipos, com posts, comentários e utilizadores.", "A fake API for prototypes with posts, comments and users.", "https://jsonplaceholder.typicode.com/", "https://jsonplaceholder.typicode.com", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Dados fictícios; sem licença de dados reais.", "yes", "Sem chave e sem quotas publicadas; não guardes dados.", true, ["httpbin"]],
  ["httpbin", "httpbin", "testing", "Eco de pedidos HTTP para testar cabeçalhos, códigos e formatos.", "An HTTP request echo for testing headers, codes and formats.", "https://httpbin.org/", "https://httpbin.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Serviço de teste; não envies dados sensíveis.", "check", "Instância pública sem garantias; podes alojar a tua.", false, ["jsonplaceholder"]],
  ["posthog", "PostHog API", "analytics", "Eventos de produto, funis e feature flags.", "Product events, funnels and feature flags.", "https://posthog.com/docs/api", "https://app.posthog.com/api", "key", "freemium", "limited", "unknown", "unknown", ["REST"], ["JSON"], ["posthog-js", "posthog-python"], "Termos do fornecedor; dados pessoais exigem base legal.", "check", "Nível gratuito com limite mensal de eventos; confirma o plano.", false, []],
  ["wikipedia", "Wikipedia REST API", "public-data", "Resumos, conteúdo e media da enciclopédia, por título.", "Summaries, content and media from the encyclopedia, by title.", "https://www.mediawiki.org/wiki/API:REST_API", "https://en.wikipedia.org/api/rest_v1", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Conteúdo sob CC BY-SA 4.0; a atribuição é obrigatória.", "yes", "Sem chave. Identifica o cliente com um User-Agent e usa cache.", true, ["openlibrary", "gutendex"]],
  ["openalex", "OpenAlex", "science", "Grafo aberto de trabalhos, autores, instituições e citações.", "An open graph of works, authors, institutions and citations.", "https://docs.openalex.org/", "https://api.openalex.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Dados sob CC0; confirma os termos do serviço.", "yes", "Sem chave. Um email no parâmetro `mailto` melhora o limite de uso.", false, ["crossref"]],
  ["crossref", "Crossref REST API", "science", "Metadados de artigos, DOIs, editores e referências.", "Metadata for articles, DOIs, publishers and references.", "https://www.crossref.org/documentation/retrieve-metadata/rest-api/", "https://api.crossref.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Metadados dos editores; confirma os termos de cada registo.", "check", "Sem chave; identifica o cliente e usa cache.", false, ["openalex"]],
  ["arxiv", "arXiv API", "science", "Pesquisa de pré-publicações por autor, categoria e termo.", "Search preprints by author, category and term.", "https://info.arxiv.org/help/api/index.html", "https://export.arxiv.org/api", "none", "free", "yes", "no", "unknown", ["REST"], ["XML", "Atom"], [], "Termos do arXiv; respeita o intervalo entre pedidos.", "check", "Sem chave; a documentação pede pausas entre pedidos.", false, ["openalex"]],
  ["npm-registry", "npm Registry", "development", "Metadados de pacotes, versões, dist-tags e dependências.", "Package metadata, versions, dist-tags and dependencies.", "https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md", "https://registry.npmjs.org", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Cada pacote mantém a sua licença.", "check", "Sem chave para leitura pública; usa cache e um User-Agent.", false, ["pypi"]],
  ["pypi", "PyPI JSON API", "development", "Metadados e ficheiros de projetos publicados no PyPI.", "Metadata and files for projects published on PyPI.", "https://docs.pypi.org/api/json/", "https://pypi.org/pypi", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Cada projeto mantém a sua licença.", "check", "Sem chave; a documentação pede cache e identificação do cliente.", false, ["npm-registry"]],
  ["open-trivia-db", "Open Trivia DB", "games", "Perguntas de quiz por categoria, dificuldade e tipo.", "Quiz questions by category, difficulty and type.", "https://opentdb.com/api_config.php", "https://opentdb.com", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Perguntas comunitárias sob CC BY-SA; confirma no site.", "check", "Sem chave; existe um limite de pedidos por IP.", false, ["pokeapi"]],
  ["jikan", "Jikan API", "film", "Dados públicos de anime e manga, sem chave, sobre a MyAnimeList.", "Public anime and manga data, without a key, over MyAnimeList.", "https://docs.api.jikan.moe/", "https://api.jikan.moe/v4", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Dados da MyAnimeList; confirma os termos de uso.", "check", "Sem chave; limites por segundo e por dia documentados. A API não respondeu a partir desta rede em 2026-12-08; confirma o estado antes de a usar.", false, ["tmdb"]],
  ["nager-date", "Nager.Date", "development", "Feriados públicos por país e ano, sem chave.", "Public holidays by country and year, without a key.", "https://date.nager.at/Api", "https://date.nager.at/api/v3", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Dados públicos; confirma a atribuição pedida pelo projeto.", "check", "Sem chave; projeto comunitário sem garantia de disponibilidade.", false, []],
  ["gutendex", "Gutendex", "science", "Catálogo JSON do Project Gutenberg: livros, autores e línguas.", "JSON catalogue of Project Gutenberg: books, authors and languages.", "https://gutendex.com/", "https://gutendex.com", "none", "free", "yes", "no", "yes", ["REST"], ["JSON"], [], "Obras em domínio público variam por país.", "check", "Sem chave; usa cache e identifica o cliente.", false, ["openlibrary"]],
];

const BASE_APIS: ApiEntry[] = ROWS.map((row) => {
  const [
    id, name, category, summaryPt, summaryEn, docsUrl, baseUrl, auth, pricing,
    freeTier, cardRequired, cors, protocols, formats, sdk, dataLicense, commercial,
    freeNote, playground = false, alternatives = [],
  ] = row;
  return {
    id, name, category, summaryPt, summaryEn, docsUrl, baseUrl, auth, pricing,
    freeTier, cardRequired, cors, protocols, formats, sdk, dataLicense, commercial,
    freeNote, playground, alternatives, verifiedAt: VERIFIED,
  };
});

export const APIS: ApiEntry[] = [...BASE_APIS, ...APIS_037];

export const API_BY_ID = new Map(APIS.map((api) => [api.id, api]));

export const API_STATS = {
  total: APIS.length,
  free: APIS.filter((api) => api.pricing === "free").length,
  freemium: APIS.filter((api) => api.pricing === "freemium").length,
  paid: APIS.filter((api) => api.pricing === "paid").length,
  noKey: APIS.filter((api) => api.auth === "none").length,
  playground: APIS.filter((api) => api.playground).length,
  categories: new Set(APIS.map((api) => api.category)).size,
};
