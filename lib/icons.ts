/**
 * Server-side search over the compact icon index.
 *
 * The index holds [set, name, category] for every icon. The data file is read
 * once per server process and filtered per request; no SVG leaves the server
 * until a card is visible.
 */
import raw from "@/data/icons-index.json";
import {
  ICON_CATEGORIES,
  ICON_CATEGORY_BY_ID,
  ICON_SET_BY_ID,
  iconNameLabel,
  isIconCategory,
  isIconSet,
  type IconCategoryId,
  type IconSetId,
} from "@/lib/icon-sets";

type RawIndex = {
  generatedAt: string;
  sets: { id: string; name: string; license: string; icons: number }[];
  icons: [string, string, string][];
};

const data = raw as unknown as RawIndex;

export type IconEntry = {
  set: IconSetId;
  name: string;
  category: IconCategoryId;
  label: string;
};

export type IconSearch = {
  q: string;
  set: IconSetId | "all";
  category: IconCategoryId | "all";
  page: number;
  perPage: number;
};

export type IconSearchResult = {
  items: IconEntry[];
  total: number;
  page: number;
  pages: number;
  perPage: number;
};

/** Portuguese and English intent words mapped to icon-name vocabulary. */
const SYNONYMS: Record<string, string> = {
  casa: "home",
  inicio: "home",
  início: "home",
  menu: "menu",
  utilizador: "user",
  utilizadores: "users",
  pessoa: "user",
  pessoas: "users",
  perfil: "user",
  definicoes: "settings",
  configuracoes: "settings",
  ajustes: "settings",
  pesquisa: "search",
  procurar: "search",
  lupa: "search",
  ficheiro: "file",
  ficheiros: "file",
  pasta: "folder",
  documento: "file",
  correio: "mail",
  email: "mail",
  mensagem: "message",
  mensagens: "message",
  telefone: "phone",
  chamada: "call",
  apagar: "trash",
  eliminar: "trash",
  lixo: "trash",
  guardar: "save",
  gravar: "save",
  descarregar: "download",
  baixar: "download",
  carregar: "upload",
  enviar: "send",
  partilhar: "share",
  ligacao: "link",
  link: "link",
  seguranca: "shield",
  segurança: "shield",
  cadeado: "lock",
  bloqueado: "lock",
  chave: "key",
  ia: "ai",
  inteligencia: "ai",
  inteligência: "ai",
  robo: "robot",
  robô: "robot",
  jogo: "game",
  jogos: "game",
  musica: "music",
  música: "music",
  video: "video",
  vídeo: "video",
  camara: "camera",
  câmara: "camera",
  imagem: "image",
  foto: "photo",
  carrinho: "cart",
  compras: "shopping",
  loja: "store",
  dinheiro: "money",
  pagamento: "credit-card",
  seta: "arrow",
  esquerda: "left",
  direita: "right",
  cima: "up",
  baixo: "down",
  acessibilidade: "accessibility",
  dispositivo: "device",
  telemovel: "phone",
  telemóvel: "phone",
  computador: "computer",
  nuvem: "cloud",
  rede: "network",
  wifi: "wifi",
  relogio: "clock",
  relógio: "clock",
  calendario: "calendar",
  calendário: "calendar",
  estrela: "star",
  coracao: "heart",
  coração: "heart",
  aviso: "warning",
  erro: "error",
  sucesso: "check",
  informacao: "info",
  informação: "info",
  ajuda: "help",
  notificacao: "bell",
  notificação: "bell",
  definicao: "settings",
  modo: "mode",
  escuro: "moon",
  claro: "sun",
  tema: "palette",
  login: "log-in",
  entrar: "log-in",
  sair: "log-out",
  registo: "user-plus",
  conta: "user",
  equipa: "users",
  projeto: "folder",
  codigo: "code",
  código: "code",
  terminal: "terminal",
  base: "database",
  dados: "database",
  servidor: "server",
  api: "api",
  bug: "bug",
  ramo: "git-branch",
  commit: "git-commit",
  implementar: "rocket",
  lancar: "rocket",
  lançar: "rocket",
  estrelas: "sparkles",
  magia: "wand",
  cerebro: "brain",
  cérebro: "brain",
  escudo: "shield",
  olho: "eye",
  ver: "eye",
  esconder: "eye-off",
  fechar: "x",
  abrir: "external-link",
  adicionar: "plus",
  criar: "plus",
  remover: "minus",
  editar: "pencil",
  copiar: "copy",
  colar: "clipboard",
  imprimir: "printer",
  atualizar: "refresh",
  recarregar: "refresh",
  filtrar: "filter",
  ordenar: "sort",
  aumentar: "zoom-in",
  reduzir: "zoom-out",
  expandir: "expand",
  recolher: "collapse",
  arrastar: "move",
  voltar: "arrow-left",
  avancar: "arrow-right",
  avançar: "arrow-right",
  predio: "building",
  prédio: "building",
  mapa: "map",
  localizacao: "map-pin",
  localização: "map-pin",
  idioma: "languages",
  lingua: "languages",
  língua: "languages",
  traduzir: "languages",
  sol: "sun",
  lua: "moon",
  chuva: "cloud-rain",
  trovoada: "cloud-lightning",
  neve: "cloud-snow",
  vento: "wind",
  fogo: "flame",
  agua: "droplet",
  água: "droplet",
  folha: "leaf",
  arvore: "tree",
  árvore: "tree",
  flor: "flower",
  animal: "paw",
  cao: "dog",
  cão: "dog",
  gato: "cat",
  comida: "utensils",
  cafe: "coffee",
  café: "coffee",
  transporte: "car",
  carro: "car",
  aviao: "plane",
  avião: "plane",
  barco: "ship",
  comboio: "train",
  bicicleta: "bike",
  saude: "heart-pulse",
  saúde: "heart-pulse",
  medico: "stethoscope",
  médico: "stethoscope",
  hospital: "hospital",
  medicamento: "pill",
  emprego: "briefcase",
  trabalho: "briefcase",
  escritorio: "building",
  escritório: "building",
  educacao: "graduation-cap",
  educação: "graduation-cap",
  escola: "school",
  livro: "book",
  livros: "book",
  noticia: "newspaper",
  notícia: "newspaper",
  ciencia: "flask",
  ciência: "flask",
  quimica: "flask",
  química: "flask",
  matematica: "calculator",
  matemática: "calculator",
  estatistica: "chart",
  estatística: "chart",
  grafico: "chart",
  gráfico: "chart",
  tabela: "table",
  lista: "list",
  grelha: "grid",
  coluna: "columns",
  linha: "rows",
  pagina: "file",
  página: "file",
  impressora: "printer",
  teclado: "keyboard",
  rato: "mouse",
  auscultadores: "headphones",
  altifalante: "speaker",
  microfone: "microphone",
  filme: "film",
  cinema: "film",
  teatro: "drama",
  desenho: "pen-tool",
  pintura: "brush",
  pincel: "brush",
  cor: "palette",
  cores: "palette",
  tipografia: "type",
  fonte: "type",
  letra: "type",
  forma: "shapes",
  formas: "shapes",
  camada: "layers",
  camadas: "layers",
  recortar: "crop",
  rodar: "rotate",
  redimensionar: "resize",
  bloquear: "lock",
  desbloquear: "unlock",
  verificar: "check",
  confirmar: "check",
  cancelar: "x",
  limpar: "eraser",
  reiniciar: "rotate-ccw",
  suspender: "pause",
  continuar: "play",
  parar: "square",
  ouvir: "headphones",
  falar: "mic",
  escrever: "pencil",
  ler: "book-open",
  estudar: "book-open",
  aprender: "graduation-cap",
  ensinar: "presentation",
  apresentar: "presentation",
  reuniao: "users",
  reunião: "users",
  cliente: "user",
  clientes: "users",
  venda: "shopping-bag",
  vendas: "shopping-bag",
  produto: "package",
  produtos: "package",
  encomenda: "package",
  entrega: "truck",
  fatura: "receipt",
  recibo: "receipt",
  imposto: "receipt",
  banco: "landmark",
  cartao: "credit-card",
  cartão: "credit-card",
  carteira: "wallet",
  moeda: "coins",
  moedas: "coins",
  desconto: "percent",
  etiqueta: "tag",
  presente: "gift",
  cesta: "shopping-basket",
  saco: "shopping-bag",
  privacidade: "shield",
  protecao: "shield",
  proteção: "shield",
  senha: "key",
  password: "key",
  impressao: "fingerprint",
  impressão: "fingerprint",
  digital: "fingerprint",
  rosto: "scan-face",
  facial: "scan-face",
  biometria: "fingerprint",
  vigilancia: "cctv",
  vigilância: "cctv",
  alarme: "alarm",
  sirene: "siren",
  policia: "badge",
  polícia: "badge",
  bombeiro: "flame",
  emergencia: "alert",
  emergência: "alert",
  primeiro: "first-aid",
  socorro: "first-aid",
  farmacia: "pill",
  farmácia: "pill",
  laboratorio: "flask",
  laboratório: "flask",
  experiencia: "flask",
  experiência: "flask",
  investigacao: "search",
  investigação: "search",
  analise: "chart",
  análise: "chart",
  relatorio: "file-text",
  relatório: "file-text",
  contrato: "file-signature",
  assinatura: "signature",
  legal: "scale",
  justica: "scale",
  justiça: "scale",
  tribunal: "gavel",
  governo: "landmark",
  cidade: "building",
  edificio: "building",
  edifício: "building",
  restaurante: "utensils",
  hotel: "bed",
  viagem: "plane",
  ferias: "palmtree",
  férias: "palmtree",
  praia: "beach",
  montanha: "mountain",
  desporto: "dumbbell",
  ginásio: "dumbbell",
  corrida: "footprints",
  natacao: "waves",
  natação: "waves",
  futebol: "soccer",
  basquete: "basketball",
  tenis: "tennis",
  ténis: "tennis",
  ciclismo: "bike",
  meditacao: "meditation",
  meditação: "meditation",
  bem: "smile",
  feliz: "smile",
  triste: "frown",
  surpreso: "surprised",
  amor: "heart",
  gosto: "thumbs-up",
  nao: "thumbs-down",
  não: "thumbs-down",
  partilha: "share",
  seguir: "user-plus",
  deixar: "user-minus",
  silenciar: "volume-x",
  som: "volume-2",
  mudo: "volume-x",
  aleatorio: "shuffle",
  repetir: "repeat",
  proximo: "skip-forward",
  próximo: "skip-forward",
  anterior: "skip-back",
  gravacao: "disc",
  gravação: "disc",
  transmissao: "radio",
  transmissão: "radio",
  podcast: "mic",
  radio: "radio",
  rádio: "radio",
  notificacoes: "bell",
  notificações: "bell",
  campainha: "bell",
  mensageiro: "message-circle",
  conversa: "message-circle",
  chat: "message-circle",
  comentario: "message-square",
  comentário: "message-square",
  resposta: "reply",
  reencaminhar: "forward",
  arquivo: "archive",
  arquivar: "archive",
  backup: "database-backup",
  copia: "copy",
  cópia: "copy",
  duplicar: "copy",
  mover: "move",
  transferir: "arrow-left-right",
  sincronizar: "refresh-cw",
  hospedagem: "server",
  alojamento: "server",
  dominio: "globe",
  domínio: "globe",
  website: "globe",
  site: "globe",
  internet: "globe",
  ligação: "link",
  hiperligacao: "link",
  hiperligação: "link",
  anexo: "paperclip",
  anexar: "paperclip",
  caixa: "inbox",
  entrada: "inbox",
  saida: "send",
  saída: "send",
  rascunho: "file-edit",
  enviado: "send",
  recebido: "inbox",
  spam: "shield-alert",
  pastas: "folder",
  zip: "file-archive",
  pdf: "file-text",
  word: "file-text",
  excel: "file-spreadsheet",
  powerpoint: "presentation",
  csv: "file-spreadsheet",
  json: "file-json",
  audio: "file-audio",
  áudio: "file-audio",
};

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const entries: IconEntry[] = data.icons.map(([set, name, category]) => ({
  set: set as IconSetId,
  name,
  category: (isIconCategory(category) ? category : "actions") as IconCategoryId,
  label: iconNameLabel(name),
}));

const byRef = new Map(entries.map((entry) => [`${entry.set}-${entry.name}`, entry]));

export const ICON_COUNT = entries.length;
export const ICON_INDEX_DATE = data.generatedAt;

export const ICON_COUNTS_BY_SET: Record<string, number> = Object.fromEntries(
  data.sets.map((set) => [set.id, set.icons]),
);

export const ICON_COUNTS_BY_CATEGORY: Record<string, number> = Object.fromEntries(
  ICON_CATEGORIES.map((category) => [
    category.id,
    entries.filter((entry) => entry.category === category.id).length,
  ]),
);

export function lookupIcon(set: string, name: string): IconEntry | undefined {
  return byRef.get(`${set}-${name}`);
}

export function iconSuggestions(entry: IconEntry, limit = 4): IconEntry[] {
  return entries
    .filter((candidate) => candidate.name === entry.name && candidate.set !== entry.set)
    .sort((a, b) => Number(ICON_SET_BY_ID.get(a.set)?.brand) - Number(ICON_SET_BY_ID.get(b.set)?.brand))
    .slice(0, limit);
}

function queryTerms(q: string): string[] {
  return normalize(q)
    .split(/\s+/)
    .map((term) => SYNONYMS[term] ?? term)
    .filter(Boolean)
    .slice(0, 6);
}

export function searchIcons(input: Partial<IconSearch>): IconSearchResult {
  const q = (input.q ?? "").trim().slice(0, 80);
  const set = isIconSet(input.set) ? input.set : "all";
  const category = isIconCategory(input.category) ? input.category : "all";
  const perPage = Math.min(120, Math.max(24, input.perPage ?? 72));
  const terms = queryTerms(q);

  const filtered = entries.filter((entry) => {
    if (set !== "all" && entry.set !== set) return false;
    if (category !== "all" && entry.category !== category) return false;
    if (terms.length === 0) return true;
    const haystack = normalize(
      `${entry.name} ${entry.name.replace(/-/g, " ")} ${entry.label} ${entry.set} ${entry.category} ${
        ICON_CATEGORY_BY_ID.get(entry.category)?.pt ?? ""
      } ${ICON_CATEGORY_BY_ID.get(entry.category)?.en ?? ""}`,
    );
    // Every term must appear: "arrow left" cannot return every arrow.
    return terms.every((term) => haystack.includes(term));
  });

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(pages, Math.max(1, Math.trunc(input.page ?? 1)));
  const start = (page - 1) * perPage;

  return {
    items: filtered.slice(start, start + perPage),
    total: filtered.length,
    page,
    pages,
    perPage,
  };
}

export function sameNameMap(items: IconEntry[]): Record<string, IconEntry[]> {
  const map: Record<string, IconEntry[]> = {};
  for (const item of items) {
    const alternatives = entries
      .filter((candidate) => candidate.name === item.name && candidate.set !== item.set)
      .slice(0, 5);
    if (alternatives.length > 0) map[item.name] = alternatives;
  }
  return map;
}
