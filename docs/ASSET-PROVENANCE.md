# Proveniência de recursos visuais — edição pública 0.69.0

Atualizado: 2026-12-15. Âmbito: tudo o que é servido a partir de `public/` e as imagens de
documentação em `docs/readme/`. A edição pública foi preparada a partir de uma exportação
limpa; a cópia local de desenvolvimento não faz parte desta distribuição.

## Resumo

| Recurso | Ficheiros | Origem | Licença | Incluído na edição pública? |
| --- | ---: | --- | --- | --- |
| `public/brands/*.svg` | 0 | Marcas de terceiros (excluídas) | Marcas registadas | **Não** — substituídas por monogramas próprios |
| `public/previews/*` | 0 | Capturas de sites de terceiros (excluídas) | Direito de autor do site | **Não** — estados de preview pendente |
| `public/repos/*.png` | 0 | Cartões OpenGraph de repositórios (excluídos) | Direito de autor do repositório | **Não** — cartões sem imagem |
| `public/posters/*.webp` | 8 | Demonstrações próprias (`scripts/capture-posters.mjs`) | Própria (MIT) | Sim |
| `public/materials/**` | 54 | Cenas three.js próprias (`scripts/capture-material-*.mjs`) | Própria (MIT) | Sim |
| `public/fonts/*.woff2` | 16 (12 famílias) | Google Fonts / autores | SIL OFL-1.1 | Sim, com textos em `public/fonts/licenses/` |
| `public/icons/**` | índice de 45 669 ícones | 9 conjuntos Iconify | ISC / MIT / Apache-2.0 / CC0-1.0 | Sim, com licenças em `licenses/icons/` |
| `docs/readme/banner.png`, `social-preview.png`, `logo.png` | 3 | Ícone próprio (`app/icon.svg`) e tipografia local | Própria (MIT) | Sim |
| `docs/readme/screenshots/*` | 10 | Capturas da própria aplicação (edição pública) | Própria (MIT) | Sim |

## Decisão da edição pública

Os recursos de terceiros cuja redistribuição não foi integralmente validada **não são
incluídos** nesta exportação:

1. **Marcas (`public/brands`)** — os logótipos pertencem aos titulares e não são
   redistribuídos. O catálogo usa monogramas geométricos próprios, gerados a partir das
   iniciais do nome; a página `/brands` explica a política e os nomes continuam a ligar aos
   sites oficiais.
2. **Capturas de sites (`public/previews`)** — a biblioteca universal mostra um estado de
   **preview pendente** com a ligação oficial, sem imagem de terceiros.
3. **Cartões de repositórios (`public/repos`)** — as fichas de repositórios mostram nome,
   descrição e ligação oficial sem o cartão OpenGraph.

A cópia local de desenvolvimento mantém os recursos originais para trabalho interno; o
histórico antigo não foi exportado para o repositório público. Nada foi apagado da cópia local.

## Fontes (`public/fonts`)

16 WOFF2, 12 famílias, todas SIL Open Font License 1.1, servidas localmente sem pedidos a
`fonts.googleapis.com`:

| Família | Ficheiros | Texto de licença |
| --- | --- | --- |
| Bungee | 1 | `public/fonts/licenses/Bungee-OFL.txt` |
| Caveat | 1 | `public/fonts/licenses/Caveat-OFL.txt` |
| DM Sans | 2 | `public/fonts/licenses/DM-Sans-OFL.txt` |
| Fraunces | 2 | `public/fonts/licenses/Fraunces-OFL.txt` |
| Instrument Serif | 2 | `public/fonts/licenses/Instrument-Serif-OFL.txt` |
| Inter | 1 | `public/fonts/licenses/Inter-OFL.txt` |
| JetBrains Mono | 1 | `public/fonts/licenses/JetBrains-Mono-OFL.txt` |
| Newsreader | 2 | `public/fonts/licenses/Newsreader-OFL.txt` |
| Orbitron | 1 | `public/fonts/licenses/Orbitron-OFL.txt` |
| Oxanium | 1 | `public/fonts/licenses/Oxanium-OFL.txt` |
| Roboto Flex | 1 | `public/fonts/licenses/Roboto-Flex-OFL.txt` |
| Space Grotesk | 1 | `public/fonts/licenses/Space-Grotesk-OFL.txt` |

Os textos OFL foram obtidos do repositório oficial `google/fonts`. O HTML exportado pelo
Creative Mixer usa uma pilha de fontes do sistema e não incorpora estes WOFF2.

## Ícones (`public/icons`)

45 669 ícones indexados em `data/icons-index.json` (9 conjuntos); `npm run icons:check`
valida 46 946 ícones nos nove pacotes instalados. Licenças declaradas em `lib/icon-sets.ts` e
textos incluídos em `licenses/icons/`:

| Conjunto | Licença | Ficheiro |
| --- | --- | --- |
| Lucide | ISC | `licenses/icons/lucide-LICENSE.txt` |
| Phosphor | MIT | `licenses/icons/ph-LICENSE.txt` |
| Tabler Icons | MIT | `licenses/icons/tabler-LICENSE.txt` |
| Iconoir | MIT | `licenses/icons/iconoir-LICENSE.txt` |
| Heroicons | MIT | `licenses/icons/heroicons-LICENSE.txt` |
| Material Symbols | Apache-2.0 | `licenses/icons/material-symbols-LICENSE.txt` |
| Remix Icon | Apache-2.0 | `licenses/icons/ri-LICENSE.txt` |
| Bootstrap Icons | MIT | `licenses/icons/bi-LICENSE.txt` |
| Simple Icons | CC0-1.0 | `licenses/icons/simple-icons-LICENSE.txt` |

Os ícones são servidos localmente por `/api/icons`, sem CDN em runtime. Marcas contidas em
Simple Icons continuam propriedade dos titulares.

## Posters e materiais próprios

8 WebP em `public/posters`, gerados a partir das demonstrações do Creative Showcase, e 54
ficheiros em `public/materials` (posters e miniaturas), gerados a partir das cenas three.js
do Material Studio. Não contêm a interface nem o popup de primeira visita. Publicados com o
código do projeto (MIT).

## Capturas da aplicação (`docs/readme/screenshots`)

10 JPEG da edição pública (1440 px e 390 px), capturados com a IA e o playground de rede
desativados, sessão limpa e sem painel de primeira visita. Mostram apenas a interface própria
do DevDocX; não incluem logótipos de terceiros nem imagens de sites externos. Publicados com
o projeto (MIT).

## O que não é redistribuído

- Logótipos e marcas de produtos ou empresas.
- Capturas de páginas de terceiros.
- Cartões de pré-visualização de repositórios de terceiros.
- Quaisquer imagens de sites cuja licença não tenha sido confirmada.

A licença MIT do DevDocX não se aplica a esses conteúdos.
