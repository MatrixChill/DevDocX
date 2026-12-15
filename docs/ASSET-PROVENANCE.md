# Proveniência de recursos visuais — edição pública 0.69.0

Atualizado: 2026-12-15. Âmbito: tudo o que é servido a partir de `public/` e as imagens de
documentação em `docs/readme/`. A edição pública foi preparada a partir de uma exportação
limpa; a cópia local de desenvolvimento não faz parte desta distribuição.

## Resumo

| Recurso | Ficheiros | Origem | Licença | Incluído na edição pública? |
| --- | ---: | --- | --- | --- |
| `public/brands/*.svg` | 445 | SVG Logos (246), Simple Icons (158), Devicon (40), React Bits (1) | CC0-1.0 / MIT / MIT + Commons Clause; marcas registadas | **Sim**, com textos em `licenses/brands/` e aviso de marcas |
| `public/previews/*` | 0 | Capturas de sites de terceiros (excluídas) | Direito de autor do site | **Não** — estados de preview pendente |
| `public/repos/*.png` | 0 | Cartões OpenGraph de repositórios (excluídos) | Direito de autor do repositório | **Não** — cartões sem imagem |
| `public/posters/*.webp` | 8 | Demonstrações próprias (`scripts/capture-posters.mjs`) | Própria (MIT) | Sim |
| `public/materials/**` | 54 | Cenas three.js próprias (`scripts/capture-material-*.mjs`) | Própria (MIT) | Sim |
| `public/fonts/*.woff2` | 16 (12 famílias) | Google Fonts / autores | SIL OFL-1.1 | Sim, com textos em `public/fonts/licenses/` |
| `public/icons/**` | índice de 45 669 ícones | 9 conjuntos Iconify | ISC / MIT / Apache-2.0 / CC0-1.0 | Sim, com licenças em `licenses/icons/` |
| `docs/readme/banner.png`, `social-preview.png`, `logo.png` | 3 | Ícone próprio (`app/icon.svg`) e tipografia local | Própria (MIT) | Sim |
| `docs/readme/screenshots/*` | 10 | Capturas da própria aplicação (edição pública) | Própria (MIT) | Sim |

## Decisão da edição pública

A revisão final recuperou os recursos cuja redistribuição está autorizada pela licença
declarada na origem e manteve excluídos os conteúdos de terceiros sem autorização:

1. **Marcas (`public/brands`)** — **incluídas (445 SVG)**. Cada ficheiro foi copiado de um
   conjunto aberto com licença explícita e é servido localmente:
   - **SVG Logos** (`gilbarbara/logos`): 246 marcas, **CC0-1.0**; texto em
     `licenses/brands/SVG-Logos-CC0.txt`.
   - **Simple Icons 16.40.0** (`simple-icons/simple-icons`): 158 marcas, **CC0-1.0**; texto
     em `licenses/brands/Simple-Icons-CC0.md`.
   - **Devicon v2.18.0** (`devicons/devicon`): 40 marcas, **MIT**; texto em
     `licenses/brands/Devicon-MIT.txt`.
   - **React Bits** (`DavidHDev/react-bits`): 1 marca, **MIT + Commons Clause**; texto em
     `licenses/brands/React-Bits-LICENSE.md`.

   A licença cobre os ficheiros SVG; **nomes e logótipos continuam marcas dos respetivos
   titulares** e são usados apenas para identificar cada produto. A página `/brands` declara
   as fontes, as licenças e a cobertura; os nomes sem marca autorizada usam um monograma
   próprio e ligam ao site oficial. Nenhuma marca é inventada ou substituída por outra.
2. **Capturas de sites (`public/previews`)** — **excluídas (0 de 212)**. As 212 capturas
   seriam imagens de 43 sites de terceiros sem autorização individual; a biblioteca universal
   mostra um estado de **preview pendente** com a ligação oficial.
3. **Cartões de repositórios (`public/repos`)** — **excluídos (0 de 14)**. As fichas de
   repositórios mostram nome, descrição e ligação oficial sem o cartão OpenGraph.

A cópia local de desenvolvimento mantém os recursos originais para trabalho interno; o
histórico antigo não foi exportado para o repositório público. Nada foi apagado da cópia local.
O `scripts/fetch-brands.mjs` é incluído para documentar a geração do registo.

## Marcas (`public/brands`)

- **Registo:** 444 entradas geradas em `lib/brand-data.ts` + 1 entrada manual em
  `lib/brand-extra.ts` (React Bits) = **445 SVG locais**.
- **Servidas localmente:** `/brands/<key>.svg`, sem pedidos a terceiros em runtime.
- **Licenças:** os quatro textos completos estão em `licenses/brands/`.
- **Marcas registadas:** a licença de copyright não concede direitos sobre marcas; o uso é
  nominativo (identificar o produto) e não implica patrocínio ou apoio.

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
do DevDocX — incluindo as marcas locais da edição pública — e não incluem capturas de sites
externos nem cartões de repositórios. Publicados com o projeto (MIT), sem alterar a licença
das marcas nelas visíveis.

## O que não é redistribuído

- Capturas de páginas de terceiros.
- Cartões de pré-visualização de repositórios de terceiros.
- Quaisquer imagens de sites cuja licença não tenha sido confirmada.
- Marcas fora dos conjuntos abertos listados acima; continuam propriedade dos titulares.

A licença MIT do DevDocX não se aplica a esses conteúdos de terceiros nem às marcas
registadas.
