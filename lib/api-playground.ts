/**
 * Allow-listed read-only endpoints for the API Playground.
 *
 * The playground is not a proxy. A request can only reach one of the endpoints
 * declared here, with the parameters declared here; the client sends an endpoint
 * id and parameter values, never a URL. Every host is a public, documented API
 * that answers without credentials.
 */

export type PlaygroundParamType = "text" | "number" | "enum";

export type PlaygroundParam = {
  key: string;
  labelPt: string;
  labelEn: string;
  type: PlaygroundParamType;
  required: boolean;
  pattern?: string;
  min?: number;
  max?: number;
  options?: string[];
  example: string;
};

export type PlaygroundEndpoint = {
  id: string;
  apiId: string;
  name: string;
  docsUrl: string;
  descriptionPt: string;
  descriptionEn: string;
  params: PlaygroundParam[];
  /** Builds the upstream URL from already validated values. */
  build: (values: Record<string, string>) => string;
};

export const PLAYGROUND_TIMEOUT_MS = 8_000;
export const PLAYGROUND_MAX_BYTES = 200_000;
export const PLAYGROUND_RATE_LIMIT = 12;

function encode(value: string): string {
  return encodeURIComponent(value);
}

/** Validated values are complete for required params; default guards the type. */
function v(values: Record<string, string>, key: string): string {
  return values[key] ?? "";
}

export const PLAYGROUND_ENDPOINTS: PlaygroundEndpoint[] = [
  {
    id: "open-meteo-forecast",
    apiId: "open-meteo",
    name: "Previsão atual — Open-Meteo",
    docsUrl: "https://open-meteo.com/en/docs",
    descriptionPt: "Temperatura e vento atuais para uma coordenada, sem chave.",
    descriptionEn: "Current temperature and wind for a coordinate, without a key.",
    params: [
      { key: "latitude", labelPt: "Latitude", labelEn: "Latitude", type: "number", required: true, min: -90, max: 90, example: "38.72" },
      { key: "longitude", labelPt: "Longitude", labelEn: "Longitude", type: "number", required: true, min: -180, max: 180, example: "-9.14" },
    ],
    build: (values) =>
      `https://api.open-meteo.com/v1/forecast?latitude=${values.latitude}&longitude=${values.longitude}&current=temperature_2m,wind_speed_10m&timezone=auto`,
  },
  {
    id: "pokeapi-pokemon",
    apiId: "pokeapi",
    name: "Pokémon por nome — PokéAPI",
    docsUrl: "https://pokeapi.co/",
    descriptionPt: "Ficha de um Pokémon pelo nome ou número da Pokédex.",
    descriptionEn: "A Pokémon entry by name or Pokédex number.",
    params: [
      {
        key: "name",
        labelPt: "Nome ou número",
        labelEn: "Name or number",
        type: "text",
        required: true,
        pattern: "^[a-z0-9-]{1,24}$",
        example: "pikachu",
      },
    ],
    build: (values) => `https://pokeapi.co/api/v2/pokemon/${encode(v(values, "name").toLowerCase())}`,
  },
  {
    id: "jsonplaceholder-post",
    apiId: "jsonplaceholder",
    name: "Publicação de exemplo — JSONPlaceholder",
    docsUrl: "https://jsonplaceholder.typicode.com/",
    descriptionPt: "Uma publicação fictícia, útil para testar interfaces.",
    descriptionEn: "A fictional post, useful for testing interfaces.",
    params: [
      { key: "id", labelPt: "Identificador", labelEn: "Identifier", type: "number", required: true, min: 1, max: 100, example: "1" },
    ],
    build: (values) => `https://jsonplaceholder.typicode.com/posts/${values.id}`,
  },
  {
    id: "github-repo",
    apiId: "github",
    name: "Repositório público — GitHub",
    docsUrl: "https://docs.github.com/en/rest/repos/repos",
    descriptionPt: "Metadados públicos de um repositório; sem autenticação, com o limite partilhado do GitHub.",
    descriptionEn: "Public repository metadata; unauthenticated, within GitHub's shared rate limit.",
    params: [
      {
        key: "owner",
        labelPt: "Proprietário",
        labelEn: "Owner",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$",
        example: "vercel",
      },
      {
        key: "repo",
        labelPt: "Repositório",
        labelEn: "Repository",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9._-]{1,100}$",
        example: "next.js",
      },
    ],
    build: (values) => `https://api.github.com/repos/${encode(v(values, "owner"))}/${encode(v(values, "repo"))}`,
  },
  {
    id: "restcountries-name",
    apiId: "restcountries",
    name: "País por nome — REST Countries",
    docsUrl: "https://restcountries.com/",
    descriptionPt: "Capital, população, região e moeda de um país.",
    descriptionEn: "Capital, population, region and currency for a country.",
    params: [
      {
        key: "name",
        labelPt: "Nome do país",
        labelEn: "Country name",
        type: "text",
        required: true,
        pattern: "^[A-Za-z\\u00C0-\\u017F ]{2,40}$",
        example: "Portugal",
      },
    ],
    build: (values) =>
      `https://restcountries.com/v3.1/name/${encode(v(values, "name"))}?fields=name,capital,population,region,currencies`,
  },
  {
    id: "coingecko-price",
    apiId: "coingecko",
    name: "Preço spot — CoinGecko",
    docsUrl: "https://docs.coingecko.com/reference/simple-price",
    descriptionPt: "Preço de uma moeda selecionada numa moeda fiduciária.",
    descriptionEn: "The price of a selected coin in one fiat currency.",
    params: [
      {
        key: "ids",
        labelPt: "Moeda",
        labelEn: "Coin",
        type: "enum",
        required: true,
        options: ["bitcoin", "ethereum", "solana"],
        example: "bitcoin",
      },
      {
        key: "vs",
        labelPt: "Moeda de referência",
        labelEn: "Quote currency",
        type: "enum",
        required: true,
        options: ["eur", "usd"],
        example: "eur",
      },
    ],
    build: (values) =>
      `https://api.coingecko.com/api/v3/simple/price?ids=${values.ids}&vs_currencies=${values.vs}`,
  },
  {
    id: "musicbrainz-artist",
    apiId: "musicbrainz",
    name: "Pesquisa de artistas — MusicBrainz",
    docsUrl: "https://musicbrainz.org/doc/MusicBrainz_API",
    descriptionPt: "Pesquisa artistas por nome; a instância pública pede identificação e 1 pedido por segundo.",
    descriptionEn: "Search artists by name; the public instance asks for identification and 1 request per second.",
    params: [
      {
        key: "query",
        labelPt: "Nome do artista",
        labelEn: "Artist name",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9\\u00C0-\\u017F .&'-]{2,60}$",
        example: "Amália Rodrigues",
      },
    ],
    build: (values) =>
      `https://musicbrainz.org/ws/2/artist?query=${encode(v(values, "query"))}&fmt=json&limit=3`,
  },
];

/** 0.30 additions: three public, key-free, read-only endpoints. */
PLAYGROUND_ENDPOINTS.push(
  {
    id: "wikipedia-summary",
    apiId: "wikipedia",
    name: "Resumo de artigo — Wikipedia",
    docsUrl: "https://www.mediawiki.org/wiki/API:REST_API",
    descriptionPt: "Resumo público de um artigo em inglês, com ligação à página original.",
    descriptionEn: "Public summary of an English article, with a link to the original page.",
    params: [
      {
        key: "title",
        labelPt: "Título do artigo",
        labelEn: "Article title",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9 ._()-]{1,80}$",
        example: "Liquid glass",
      },
    ],
    build: (values) => `https://en.wikipedia.org/api/rest_v1/page/summary/${encode(v(values, "title").trim().replace(/ /g, "_"))}`,
  },
  {
    id: "openlibrary-search",
    apiId: "openlibrary",
    name: "Pesquisa de livros — Open Library",
    docsUrl: "https://openlibrary.org/developers/api",
    descriptionPt: "Três resultados com título, autores e ano da primeira edição.",
    descriptionEn: "Three results with title, authors and first publication year.",
    params: [
      {
        key: "q",
        labelPt: "Termo de pesquisa",
        labelEn: "Search term",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9 .'-]{2,40}$",
        example: "design systems",
      },
    ],
    build: (values) =>
      `https://openlibrary.org/search.json?q=${encode(v(values, "q"))}&limit=3&fields=title,author_name,first_publish_year,key`,
  },
  {
    id: "nominatim-search",
    apiId: "openstreetmap",
    name: "Geocodificação — Nominatim",
    docsUrl: "https://nominatim.org/release-docs/latest/api/Search/",
    descriptionPt: "Três resultados de geocodificação para uma morada ou local, sobre dados do OpenStreetMap.",
    descriptionEn: "Three geocoding results for a place or address, over OpenStreetMap data.",
    params: [
      {
        key: "q",
        labelPt: "Local ou morada",
        labelEn: "Place or address",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9 .,'-]{2,60}$",
        example: "Lisbon",
      },
    ],
    build: (values) =>
      `https://nominatim.openstreetmap.org/search?q=${encode(v(values, "q"))}&format=jsonv2&limit=3&addressdetails=0`,
  },
);

export const PLAYGROUND_BY_ID = new Map(PLAYGROUND_ENDPOINTS.map((endpoint) => [endpoint.id, endpoint]));

/** Every host the server may call, derived from the allow-listed builders. */
export const PLAYGROUND_HOSTS = new Set(
  PLAYGROUND_ENDPOINTS.map((endpoint) => new URL(endpoint.build(Object.fromEntries(endpoint.params.map((param) => [param.key, param.example])))).host),
);

export type BuildResult = { ok: true; url: string; endpoint: PlaygroundEndpoint } | { ok: false; error: "unknown-endpoint" | "invalid-params"; fields: string[] };

export function buildPlaygroundRequest(endpointId: string, raw: Record<string, unknown>): BuildResult {
  const endpoint = PLAYGROUND_BY_ID.get(endpointId);
  if (!endpoint) return { ok: false, error: "unknown-endpoint", fields: [] };

  const values: Record<string, string> = {};
  const invalid: string[] = [];

  for (const param of endpoint.params) {
    const value = raw[param.key];
    const text = typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";

    if (!text) {
      if (param.required) invalid.push(param.key);
      continue;
    }
    if (text.length > 120) {
      invalid.push(param.key);
      continue;
    }
    if (param.type === "number") {
      const numeric = Number(text);
      if (!Number.isFinite(numeric) || (param.min !== undefined && numeric < param.min) || (param.max !== undefined && numeric > param.max)) {
        invalid.push(param.key);
        continue;
      }
      values[param.key] = String(numeric);
      continue;
    }
    if (param.type === "enum") {
      if (!param.options?.includes(text)) {
        invalid.push(param.key);
        continue;
      }
      values[param.key] = text;
      continue;
    }
    if (param.pattern && !new RegExp(param.pattern).test(text)) {
      invalid.push(param.key);
      continue;
    }
    values[param.key] = text;
  }

  if (invalid.length > 0) return { ok: false, error: "invalid-params", fields: invalid };

  const url = endpoint.build(values);
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, error: "invalid-params", fields: [] };
  }
  if (parsed.protocol !== "https:" || !PLAYGROUND_HOSTS.has(parsed.host)) {
    return { ok: false, error: "invalid-params", fields: [] };
  }
  return { ok: true, url: parsed.toString(), endpoint };
}
