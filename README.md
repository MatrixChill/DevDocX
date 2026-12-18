# DevDocX

![DevDocX — plataforma open source para descobrir, aprender e criar software](docs/readme/banner.png)

**Plataforma open source para descobrir, aprender e criar software.**

[Português](README.md) · [English](README.en.md)

**Versão 0.70.0 — beta pública** · **Licença do código:** MIT · **Idiomas:** Português (PT-PT) / English · **Stack:** Next.js 16 · React 19 · TypeScript 5.9

> **Website (beta pública):** https://devdocx-web.vercel.app

---

### CodeNexus

O DevDocX nasceu da motivação proporcionada pela comunidade CodeNexus e pela sua competição de desenvolvimento. O projeto foi criado com o objetivo de ajudar programadores, desde iniciantes a profissionais, a descobrir ferramentas, aprender, experimentar e transformar ideias em projetos reais.

Comunidade: https://discord.gg/ePtEsMMUd

> O DevDocX é um projeto independente e open source. A CodeNexus é a motivação e a comunidade de origem; não existe parceria oficial, patrocínio ou endosso.

---

## Beta pública

O DevDocX está disponível como **beta pública** em https://devdocx-web.vercel.app. Qualquer pessoa pode usar sem conta nem início de sessão.

**Estado das funcionalidades nesta beta:**

- Assistente de IA generativa: **ativo** em `/assistant`, sem conta, com limites gratuitos. Proteção anti-bot e limite de 8 pedidos/minuto por IP na Vercel; 4/10 min e 12/dia por IP, 2 respostas/minuto e 75/dia no total na aplicação (6 000 tokens/min e 160 000 tokens/dia), contador partilhado em Upstash; 2 respostas em simultâneo; 600 tokens por resposta. Quando um limite é atingido, a resposta é 429 com mensagem clara e o assistente continua com a pesquisa determinística do catálogo. Sem chave ou com `AI_DISABLED=1`, responde 503 e usa o modo local. A chave Groq está apenas numa variável secreta de Production da Vercel.
- Análise de imagem de referência: **100% local** em `/design/reference`. A imagem é descodificada e medida no browser; o ficheiro e os píxeus nunca são enviados para nenhum servidor.
- Playground de rede: **desativado** (`PLAYGROUND_NETWORK=off`); `POST /api/playground` responde `503 {"error":"network-disabled"}`. O código mantém allow-list, validação de IP resolvido, ligação fixa (sem segundo DNS), sem redirecionamentos e limite de bytes para uso futuro controlado.
- Não existe telemetria, analytics, contas ou publicidade.

**Percursos sugeridos para testadores:**

1. `/` e pesquisa global (`Ctrl/⌘ K`) — pesquisar "react", "tailwind", "ai".
2. `/resources/react` e `/resources/tailwind-css` — ficha, licença, preço e plataformas.
3. `/library` — componentes, efeitos, vídeo, inspiração e 3D; estados de preview pendente.
4. `/mixer` — compor uma receita e exportar HTML.
5. `/favorites` → criar Creative Board → exportar JSON/CSS/Markdown.
6. `/vision` — transformar uma ideia num plano e enviar para `/workspace`.
7. `/effects` e `/security` — demonstrações e laboratórios locais.
8. `/brands` — 445 marcas locais de conjuntos abertos.
9. `/settings` — versão, build e temas.
10. `/assistant` — perguntar em PT/EN sobre principiantes, programação, design, cibersegurança defensiva, APIs, skills e MCPs; confirmar as referências ao catálogo e o fallback local ao atingir o limite.
11. `/design/platforms` — 20 galerias por plataforma com 60 experiências originais; abrir um item, mudar cor/velocidade/densidade, guardar, compor no Creative Mixer e exportar prompt/tokens.
12. `/design/reference` — carregar uma imagem local e ver a paleta medida, a estimativa de estilo e os componentes reais sugeridos; enviar para o Creative Mixer sem sair do browser.
13. `/ia` e `/security/ai` — AI Hub com demonstrações locais sem rede e laboratório defensivo de prompt injection com dados fictícios.

**Reportar problemas ou sugestões:** use as Issues do GitHub (templates em `.github/ISSUE_TEMPLATE/`), em português ou inglês. Inclua URL, navegador, passos e captura de ecrã se possível. Não inclua dados pessoais.

Esta beta destina-se a recolher feedback antes de qualquer submissão oficial à competição.

---

## O que é o DevDocX

O DevDocX reúne num só lugar o que um programador normalmente procura em dezenas de separadores: um catálogo verificado de ferramentas, uma biblioteca universal de experiências visuais, estúdios criativos, laboratórios interativos, percursos guiados, prompts e um workspace local.

O objetivo é simples: **descobrir → experimentar → aprender → construir**. Cada ficha declara a origem, o preço, a licença e o estado de verificação do link. O que não foi confirmado é apresentado como não confirmado. Não há rankings inventados, contas, telemetria nem publicidade.

A aplicação funciona sem chave de API. Na beta pública, o assistente de IA generativa está ativo com limites gratuitos (Groq) e mantém a pesquisa determinística do catálogo como alternativa; localmente, `AI_DISABLED=1` continua a ser a predefinição segura.

## Principais funcionalidades

| Área | O que faz | Números do catálogo |
| --- | --- | ---: |
| **Catálogo universal** | 1 131 recursos únicos (1 149 linhas curadas, 18 URLs duplicados removidos), com página própria, URL estável, preço, licença, plataformas e estado de verificação | 1 131 recursos · 647 open source · 942 de utilização gratuita |
| **Pesquisa global e exploração** | Pesquisa PT/EN por intenção, sinónimos, filtros por categoria, preço, licença, plataforma e comparação | Command palette `Ctrl/⌘ K` |
| **Biblioteca universal** | Componentes, efeitos, vídeo, inspiração e recursos 3D, com origem, licença e modalidade de pré-visualização | 736 entradas: 466 componentes, 77 efeitos, 30 vídeo, 96 inspiração, 67 3D |
| **Effect Atlas** | 45 efeitos com demonstrações próprias em execução, parâmetros reais, famílias, custo e alternativa para movimento reduzido | 45 efeitos |
| **Creative Mixer** | Composição visual determinística com cenário, paleta, material, tipografia e movimento; exportação HTML autónoma com os valores escolhidos | 8 paletas · 18 materiais · 13 texturas · 12 famílias tipográficas · 24 presets de movimento |
| **Creative Boards** | Transforma coleções de guardados num plano de projeto, com nota, tags, prompt completo, especificação e exportação JSON/CSS/tokens/Markdown | Integrado com Guardados, Design e Workspace |
| **Galerias de plataformas** | 20 plataformas com categorias, pesquisa, personalização (cor, velocidade, densidade), dossiês individuais, exportação de prompt/tokens e composição editável no Mixer | 168 itens · 60 experiências originais · 40 dossiês |
| **Análise de imagem de referência** | Lê uma imagem só no browser, mede a paleta e as métricas e sugere estilo, fontes, materiais, efeitos e componentes reais; nunca envia o ficheiro | 100% local · 8 referências de teste |
| **AI Hub e segurança de IA** | Perfis de plataformas, demonstrações locais sem rede, radar de recursos e simulador defensivo de prompt injection | OWASP Top 10 2026 · 3 cenários · 9 desafios |
| **Assistente de IA** | Responde com base em recursos reais do catálogo; sem fornecedor configurado usa pesquisa local determinística e di-lo claramente | Ativo na beta com limites; chave só no servidor |
| **Laboratórios interativos** | Laboratórios de segurança, estúdios de design, playground de efeitos e experiências com dados fictícios e sem execução de software local | 13 laboratórios de segurança · 20 demonstrações avançadas |
| **Segurança** | Hub com áreas, recursos classificados, percursos, laboratórios, prompts defensivos e casos de investigação sem índice de downloads | 20 áreas · 79 recursos · 13 labs · 14 prompts · 4 casos |
| **Arquiteto de projetos — Build My Vision** | Transforma uma ideia num plano verificável com fontes reais do catálogo, passos, critérios de aceitação e ligação ao Workspace | Determinístico, sem chamadas a modelos |
| **Workspace** | Projetos, ferramentas, notas, tarefas e exportação/importação local em JSON/Markdown | Guardado apenas no browser |
| **Sistemas e compatibilidade** | Vista declarada de sistemas operativos, plataformas e ambientes de execução, sem confundir compatibilidade com teste | 8 alvos declarados |
| **Outros catálogos** | Skills, MCPs, prompts, APIs, SDKs, serviços, comunidades, ideias, pacotes, repositórios, documentação, feed, desafios e carreiras | 289 skills · 47 MCPs · 103 prompts · 105 APIs · 73 SDKs · 60 serviços · 60 comunidades · 29 ideias · 61 pacotes · 30 repositórios · 91 docs |
| **Estilos e recursos** | Estúdios de tipografia, cor, ícones, materiais, texturas e vídeo | 23 estilos · 45 669 ícones indexados (9 conjuntos) · 16 WOFF2 (12 famílias) |
| **Plataforma** | PT-PT/EN, temas Matrix Dark/Light, modos gráficos, movimento reduzido, PWA, navegação mobile e acessibilidade | Sem contas, sem telemetria |

## Capturas autênticas

Capturas da **edição pública** do DevDocX 0.70.0, obtidas da própria aplicação com a IA e o playground de rede desativados. Não incluem capturas de sites de terceiros nem cartões de repositórios; as marcas visíveis são as 445 marcas locais de conjuntos abertos com licença.

| Página inicial (1440 px) | Biblioteca universal (1440 px) |
| --- | --- |
| ![Página inicial do DevDocX](docs/readme/screenshots/home-1440.jpg) | ![Biblioteca universal](docs/readme/screenshots/library-1440.jpg) |

| Assistente de IA — modo local (1440 px) | Creative Mixer (1440 px) |
| --- | --- |
| ![Assistente de IA em modo de pesquisa local](docs/readme/screenshots/assistant-1440.jpg) | ![Creative Mixer](docs/readme/screenshots/mixer-1440.jpg) |

| Creative Board (1440 px) | Effect Atlas (1440 px) |
| --- | --- |
| ![Creative Board com uma coleção guardada](docs/readme/screenshots/creative-board-1440.jpg) | ![Effect Atlas](docs/readme/screenshots/effects-1440.jpg) |

| Workspace (1440 px) | Página inicial mobile (390 px) |
| --- | --- |
| ![Workspace](docs/readme/screenshots/workspace-1440.jpg) | ![Página inicial em telemóvel](docs/readme/screenshots/home-390.jpg) |

| Sistemas e compatibilidade mobile (390 px) | Seleções editoriais (1440 px) |
| --- | --- |
| ![Sistemas e compatibilidade em telemóvel](docs/readme/screenshots/systems-390.jpg) | ![Seleções editoriais](docs/readme/screenshots/collections-1440.jpg) |

## Creative Mixer

O **Creative Mixer** é um estúdio de composição visual local. Escolhe-se um cenário, uma paleta, um fundo, uma textura, um material e uma tipografia; o resultado aparece em tempo real e cada exportação guarda exatamente os valores escolhidos.

- Composição determinística: CSS puro, sem depender de um motor gráfico para o resultado principal.
- Exportação HTML autónoma com os estilos e tokens `--mx-*` usados na composição.
- Movimento reduzido e modo Essencial desligam animações e mantêm a composição legível.
- Receitas guardadas funcionam como itens de Creative Boards e do Workspace.

Mais detalhes: [`docs/CREATIVE-MIXER.md`](docs/CREATIVE-MIXER.md).

## Creative Boards

Um **Creative Board** nasce de uma coleção em **Guardados** (`/favorites`). Reúne recursos, efeitos, paletas, fontes, materiais e receitas, com nota de projeto e tags, e gera:

- um **prompt completo** para desenvolver a ideia;
- uma **especificação** com critérios de aceitação e testes;
- exportações **JSON**, **CSS**, **Tokens JSON** e **Markdown**;
- um caminho direto para o **Build My Vision** e para o **Workspace**.

Tudo fica no `localStorage`; não há sincronização nem envio para servidores.

## Assistente de IA

O assistente foi desenhado para **não inventar**: primeiro recupera recursos reais do catálogo (pesquisa local + intenções) e só depois, se existir um fornecedor configurado no servidor, gera uma resposta apoiada nesses dados. Sem chave — ou com `AI_DISABLED=1` — responde em modo de pesquisa local e explica essa limitação. Na beta pública está ativo com Groq e limites em camadas; ver [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md).

- A chave (`GROQ_API_KEY` ou um endpoint compatível com OpenAI) existe apenas no servidor e nunca é enviada para o browser.
- Nunca é colocada em variáveis `NEXT_PUBLIC_*`, ficheiros versionados ou logs.
- Não executa comandos, não instala software e não acede a URLs arbitrárias.
- Limites em camadas: Bot Protection e WAF da Vercel (8 pedidos/min por IP), limites atómicos da aplicação por IP e globais (4/10 min, 12/dia por IP; 2/min e 75/dia no total; 6 000 tokens/min e 160 000 tokens/dia; 2 respostas em simultâneo; 600 tokens), contador partilhado em Upstash Redis REST e limites da conta Groq (100 pedidos/dia, 8.000 tokens/min, 200.000 tokens/dia). Pedidos recusados não consomem quota; as janelas diárias alinham com a meia-noite UTC.

## Biblioteca universal

A biblioteca (`/library`) separa claramente **demonstrações interativas** de **referências externas**: componentes, efeitos, vídeo, inspiração e 3D, com origem, licença e estado de pré-visualização.

- **119** demonstrações interativas e **617** referências externas verificadas.
- **736** entradas no total: 466 componentes, 77 efeitos, 30 vídeo, 96 inspiração e 67 recursos 3D.
- Na edição pública, as capturas de sites de terceiros **não são redistribuídas**: os cartões mostram um estado de preview pendente, com ligação oficial, em vez de uma imagem não autorizada. As marcas de produto (445 SVG) vêm de conjuntos abertos com licença e atribuição; ver [Licenças](#licenças).

## Effect Atlas e laboratórios interativos

O **Effect Atlas** (`/effects`) reúne 45 efeitos com demonstração própria, parâmetros reais, técnica, dificuldade, custo e comportamento com movimento reduzido. Inclui ainda:

- **Signature Lab** — 20 demonstrações avançadas (WebGL, Canvas e CSS) e presets.
- **Video Playground** — 24 presets de movimento, com exportação local em PNG/WebM quando suportada.
- **Estúdios de Design** — tipografia, cor, ícones, materiais, texturas, componentes e receitas.
- **Laboratórios de Segurança** — 13 labs locais com dados fictícios, diagramas bilingues e sem ferramentas ofensivas.
- **Prompt Studio** e glossário — 103 prompts originais com variáveis, cópia e exportação.

## Arquiteto de projetos — Build My Vision

O **Build My Vision** (`/vision`) é um compositor determinístico sobre o catálogo real. A partir de uma ideia em linguagem natural, constrói um plano com:

- recursos e fontes reais que sustentam cada decisão;
- passos, tarefas e critérios de aceitação;
- ligação a efeitos, receitas, prompts e percursos;
- envio do plano para o **Workspace**.

Não chama modelos nem inventa URLs: o plano é derivado dos dados da aplicação.

## Workspace

O **Workspace** (`/workspace`) guarda os teus projetos **neste browser**: ferramentas, bibliotecas, skills, prompts, extensões, receitas, efeitos, tutoriais, referências, stacks, notas e tarefas.

- Guardado em `localStorage`, sem conta e sem servidor.
- Exportação para Markdown ou JSON e importação noutro browser.
- Um plano do Build My Vision ou um Creative Board pode ser guardado como projeto.

## Sistemas e compatibilidade

A página `/systems` apresenta a compatibilidade **declarada** de cada ficha com sistemas operativos, plataformas de browser e ambientes de execução. Uma célula marcada significa que a ficha declara esse alvo; não significa que o DevDocX tenha executado a ferramenta nesse sistema.

## Tecnologias

- **Next.js 16** (App Router) e **React 19.3**
- **TypeScript 5.9** em modo estrito (`strict` + `noUncheckedIndexedAccess`)
- **Tailwind CSS 4** com tokens próprios para a identidade Matrix
- **Three.js** para cenas 3D; Canvas 2D, CSS e SVG nas restantes demonstrações
- **Zod** para validação de pedidos; sem base de dados e sem sessões no servidor
- **Vitest 4**, **Playwright 1.65**, **ESLint 9**, **axe-core** e **Lighthouse** na qualidade
- Ícones locais de 9 conjuntos Iconify; 16 WOFF2 de 12 famílias servidos localmente

## Instalação e execução local

Requisitos: **Node.js 20.9+** (testado em Node 24 LTS), **npm 10+** com o `package-lock.json` incluído, e um browser moderno. Não precisa de base de dados, conta ou chave de API.

```bash
git clone https://github.com/MatrixChill/DevDocX.git
cd DevDocX
npm ci
npm run dev          # http://127.0.0.1:3000
```

Build de produção local:

```bash
npm run build
npx next start --hostname 127.0.0.1 --port 3000
```

## Configuração opcional da IA

A configuração é feita apenas no servidor, em `.env.local` (nunca versionado):

```bash
cp .env.example .env.local
```

```dotenv
# Segurança local: IA e playground de rede desativados por omissão
AI_DISABLED=1
PLAYGROUND_NETWORK=off

# Opcional para desenvolvimento local com Groq:
# GROQ_API_KEY=...
# GROQ_MODEL=...
# GROQ_FALLBACK_MODEL=...
# AI_MAX_TOKENS=600
# Alternativa compatível com OpenAI: AI_API_KEY / AI_BASE_URL / AI_MODEL
# Contador partilhado (Upstash Redis REST, plano gratuito sem cartão):
# UPSTASH_REDIS_REST_URL=...
# UPSTASH_REDIS_REST_TOKEN=...
# Na Vercel Marketplace: KV_REST_API_URL / KV_REST_API_TOKEN (nomes equivalentes)
```

- **Sem chave** ou com `AI_DISABLED=1`: o assistente responde com pesquisa determinística do catálogo e indica que não há fornecedor configurado.
- **Com chave local**: a chave é lida apenas no servidor; nunca usar `NEXT_PUBLIC_*`.
- **Na Vercel (beta pública)**: `AI_DISABLED=0` em Production, `GROQ_API_KEY` como variável secreta só no servidor, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1` e `PLAYGROUND_NETWORK=off`. O Firewall da Vercel tem Bot Protection em `Challenge` e uma regra de 8 pedidos/60 s por IP em `POST /api/chat`. O contador partilhado está ativo em Production via Upstash for Redis (Marketplace da Vercel, plano gratuito sem cartão, `KV_REST_API_URL`/`KV_REST_API_TOKEN`); os limites entre instâncias usam esse contador, a Vercel e a conta Groq. Limites e custos: [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md).

## Testes

```bash
npm run typecheck        # TypeScript estrito
npm run lint             # ESLint
npm test                 # Vitest
npm run build            # build de produção
npm run test:e2e         # Playwright (chromium, firefox, webkit)
npm audit --audit-level=high
```

Resultados medidos nesta variante pública:

| Gate | Resultado |
| --- | --- |
| `npx tsc --noEmit` | 0 erros |
| `npx eslint .` | 0 erros / 0 avisos |
| `npx vitest run` | **772/772** (103 ficheiros), 0 falhas (2026-12-18) |
| `npm run build` | exit 0 (2026-12-18) |
| `npm audit --audit-level=high` | 0 vulnerabilidades |
| Playwright (build de produção local 0.70.0) | **Chromium 220/220**; **Firefox 207 + 13 skipped**; **WebKit 207 + 13 skipped**, 0 falhas (2026-12-18) |
| Build 0.69.0 de desenvolvimento | TypeScript, ESLint, Vitest 680/680, Playwright 3 motores, Lighthouse 99/95/91/99 (medianas) — detalhes em `docs/TESTING.md` |

Os testes E2E usam a IA desativada e o playground de rede desligado de forma determinística. Validação real da IA (local, 2026-12-16): 7/7 perguntas PT/EN, 429 com `retry-after`, 502 com fornecedor indisponível e contador Upstash testado; detalhes em [`docs/AI-ASSISTANT.md`](docs/AI-ASSISTANT.md). Validação em produção (2026-12-16, código `9d1dad3`): `GET /api/chat` com `store:"shared"` e limites 75/6000/160000, respostas reais PT/EN 200 com `openai/gpt-oss-120b` sem fuga de chave, 3.º pedido com 429 da aplicação (`retry-after: 54`) e fallback determinístico, contadores confirmados no Upstash e layout mobile 390 px sem overflow; Bot Protection em `Challenge` e WAF de 8/60 s. Resultados, limitações e o que não foi verificado estão em [`docs/TESTING.md`](docs/TESTING.md).

## Segurança e privacidade

- **Sem contas, sem analytics, sem telemetria, sem publicidade.** Preferências, guardados, progresso e Workspace ficam no `localStorage`.
- **Assistente de IA ativo na beta pública com limites em camadas**: Bot Protection da Vercel em `Challenge` e 8 pedidos/minuto por IP em `POST /api/chat`; 4/10 min e 12/dia por IP, 2/min e 75/dia globais, 6 000 tokens/min e 160 000 tokens/dia, 2 respostas simultâneas e 600 tokens por resposta (128–1200); histórico cortado a 3000 caracteres; timeout de 30 s. Contador partilhado Upstash for Redis ativo em Production (plano gratuito, sem cartão); pedidos recusados não gastam quota. Os limites do plano gratuito Groq (100 pedidos/dia, 8.000 tokens/minuto, 200.000 tokens/dia) são o limite final com margem de segurança. `AI_DISABLED=1` desliga a IA e devolve 503 com fallback local.
- **Playground de rede desativado** (`PLAYGROUND_NETWORK=off`): `POST /api/playground` responde `503 {"error":"network-disabled"}`. O código mantém allow-list, validação de IP resolvido, ligação fixa (sem segundo DNS), sem redirecionamentos e limite de bytes para uso futuro controlado.
- **Chaves apenas no servidor**, nunca em `NEXT_PUBLIC_*`, no repositório ou em logs.
- **Cabeçalhos** definidos em `next.config.ts`: CSP, HSTS em produção, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP.
- **Limitações declaradas:** a CSP necessita de `'unsafe-inline'` para o arranque do Next e variáveis CSS em runtime; a regra WAF por IP tem contadores regionais; fora de Production (sem as variáveis Upstash) os contadores são por processo; o contador partilhado Upstash está ativo em Production; não houve auditoria de segurança independente.
- **Conteúdos de terceiros:** as 445 marcas locais vêm de conjuntos abertos com licença (textos em `licenses/brands/`); capturas de sites e cartões de repositórios foram excluídos desta edição pública. Ver [`docs/ASSET-PROVENANCE.md`](docs/ASSET-PROVENANCE.md).

Relato responsável de vulnerabilidades: [`SECURITY.md`](SECURITY.md). Revisão e limites: [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md) e [`docs/SECURITY-DEPLOYMENT.md`](docs/SECURITY-DEPLOYMENT.md).

## Licenças

- **Código próprio do DevDocX:** MIT — ver [`LICENSE`](LICENSE).
- **Metadados do catálogo escritos pelo DevDocX:** CC BY 4.0, com atribuição a “DevDocX contributors”.
- **Fontes:** SIL Open Font License 1.1; textos incluídos em `public/fonts/licenses/`.
- **Ícones:** 9 conjuntos Iconify com licenças ISC/MIT/Apache-2.0/CC0-1.0; textos em `licenses/icons/` e atribuição em [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md).
- **Marcas de produto:** 445 SVG locais de SVG Logos (246, CC0-1.0), Simple Icons (158, CC0-1.0), Devicon (40, MIT) e React Bits (1, MIT + Commons Clause); textos em `licenses/brands/`. As marcas continuam propriedade dos titulares e não são abrangidas pela licença MIT do DevDocX.
- **Conteúdos de terceiros não incluídos:** capturas de sites de terceiros, cartões OpenGraph de repositórios e marcas fora dos conjuntos abertos listados. A licença MIT do DevDocX **não** é aplicada a conteúdos ou marcas de terceiros.
- **Atribuições e dependências:** [`NOTICE.md`](NOTICE.md) e [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md).

## Créditos

- **Comunidade CodeNexus** — motivação original e ponto de partida deste projeto: https://discord.gg/ePtEsMMUd. Sem parceria oficial.
- **Projetos open source e autores das ferramentas listadas** — cada ficha liga ao site oficial e declara a licença conhecida; o DevDocX não redistribui os seus ficheiros sem licença.
- **Iconify e autores dos 9 conjuntos de ícones** — Lucide, Phosphor, Tabler Icons, Iconoir, Heroicons, Material Symbols, Remix Icon, Bootstrap Icons e Simple Icons.
- **SVG Logos, Simple Icons, Devicon e React Bits** — autores dos conjuntos de marcas; licenças em `licenses/brands/`.
- **Google Fonts e autores das famílias tipográficas** — Bungee, Caveat, DM Sans, Fraunces, Instrument Serif, Inter, JetBrains Mono, Newsreader, Orbitron, Oxanium, Roboto Flex e Space Grotesk.
- **Next.js, React, Tailwind CSS, Three.js, Zod, Vitest, Playwright, ESLint e restantes dependências** — ver `docs/THIRD-PARTY-LICENSES.md`.

## Limitações conhecidas

- **Marcas, capturas e cartões:** as 445 marcas locais vêm de conjuntos abertos com licença e continuam marcas dos titulares. As capturas de sites de terceiros e os cartões de repositórios não são redistribuídos: usam-se ligações oficiais e estados de preview pendente. A cópia local de desenvolvimento mantém os restantes recursos para trabalho interno e não faz parte desta exportação.
- **Pré-visualizações da biblioteca** podem aparecer como pendentes quando não existe uma demonstração própria autorizada.
- **IA generativa ativa na beta pública com limites gratuitos**; sem chave ou com `AI_DISABLED=1` usa pesquisa determinística local; estúdios, laboratórios e exportações funcionam sem rede.
- **Sem contas nem sincronização**: os dados locais não passam para outro dispositivo exceto por exportação/importação manual. Os dados guardados pela 0.69.0 (`ddx-saved-v1`, `ddx-favorites`, Workspace e receitas) são lidos sem perda; `ddx-favorites` é migrado para `ddx-saved-v1` mantendo a chave antiga.
- **CSP com `'unsafe-inline'`**; a regra WAF por IP tem contadores regionais. Na Vercel, a IA tem Bot Protection/WAF e o contador partilhado Upstash ativo em Production; em ambientes sem Upstash os contadores são por instância.
- **Cobertura de testes e ambiente**: Playwright cobre Chromium, Firefox e WebKit (WebKit não é Safari); não foram testados Safari real, Edge, iOS, GPU física, telemóvel físico nem leitores de ecrã. O build de referência 0.69.0 foi validado localmente; o ambiente Vercel será validado após o deployment de preview.
- **Verificação de links** confirma alcance HTTP, não substitui uma auditoria jurídica nem garante que um produto continua a fazer o que a descrição diz.

## Estrutura do projeto

```text
app/                 rotas App Router (catálogo, biblioteca, design, efeitos, workspace, APIs)
components/          shell, filtros, estúdios, laboratórios, canvas criativos, UI
lib/                 catálogo, pesquisa, recomendações, segurança, criativos, i18n, estado local
lib/data/            linhas curadas + verification.json gerado
scripts/             verificação de links, catálogo, auditorias e build-info
tests/               testes Vitest
e2e/                 testes Playwright
docs/                arquitetura, catálogo, testes, segurança, privacidade, licenças
public/              fontes, ícones, posters e materiais próprios; licenças incluídas
licenses/            licenças dos conjuntos de ícones
```

## Documentação

- [`docs/INSTALL.md`](docs/INSTALL.md) — instalação limpa, configuração e build
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — arquitetura e fluxo de dados
- [`docs/CATALOG.md`](docs/CATALOG.md) — esquema do catálogo e como adicionar recursos
- [`docs/FEATURES.md`](docs/FEATURES.md) — funcionalidades e estado honesto
- [`docs/TESTING.md`](docs/TESTING.md) — resultados medidos e limitações
- [`docs/RELEASE-0.70.md`](docs/RELEASE-0.70.md) — preparação da 0.70.0, validação, deployment e rollback
- [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md) — revisão de segurança e riscos residuais
- [`docs/SECURITY-DEPLOYMENT.md`](docs/SECURITY-DEPLOYMENT.md) — formas de deployment e controlos
- [`docs/PRIVACY.md`](docs/PRIVACY.md) — dados locais, cookies e pedidos à IA
- [`docs/ASSET-PROVENANCE.md`](docs/ASSET-PROVENANCE.md) — proveniência e decisão sobre recursos visuais
- [`docs/THIRD-PARTY-LICENSES.md`](docs/THIRD-PARTY-LICENSES.md) — licenças de dependências e conteúdos
- [`docs/HOSTING.md`](docs/HOSTING.md) — notas de alojamento e Vercel
- [`docs/GITHUB-DESCRIPTION.md`](docs/GITHUB-DESCRIPTION.md) — descrição, tópicos e homepage do GitHub
- [`CONTRIBUTING.md`](CONTRIBUTING.md) e [`AGENTS.md`](AGENTS.md) — como contribuir
- [`SECURITY.md`](SECURITY.md) — política de segurança

## Licença

Código sob licença MIT (`LICENSE`). Metadados do catálogo sob CC BY 4.0. Conteúdos de terceiros mantêm as suas próprias licenças e não são abrangidos pela licença do DevDocX.
