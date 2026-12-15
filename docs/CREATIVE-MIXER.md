# Creative Mixer — contrato de receita e exportações

`/mixer` compõe uma peça visual ao vivo. A receita é a única fonte de verdade:
o palco, o board e as três exportações são todos derivados dela.

## Receita

`lib/mixer.ts` define `MixerRecipe` (`version: 1`): cenário, paleta, título,
linha de apoio, fundo, orbe (`on`, `size`, `tone`, `glow`), aura (`on`,
`intensity`), partículas (`on`, `density`), vidro (`blur`, `tint`, `border`,
`radius`), tipografia (`family`, `scale`, `tracking`) e movimento.

`mixerTokens()` converte a receita em custom properties `--mx-*`. O componente
do palco aplica-as no próprio elemento; o CSS não guarda valores duplicados.

## Exportações

| Ficheiro | Função | Uso |
| --- | --- | --- |
| `devdocx-mixer-<nome>.md` | `buildMixerPrompt` | Brief completo para Claude Code, Codex e outros agentes |
| `devdocx-mixer-<nome>.css` | `buildMixerTokensCss` | Bloco `:root` com os mesmos tokens |
| `devdocx-mixer-<nome>.json` | `buildMixerJson` | `format`, `version`, `recipe` completo e `tokens` |
| `devdocx-mixer-<nome>.html` | `buildMixerHtml(recipe, locale)` | Composição autónoma: palco, cenário, partículas, textura e movimento |

Regras:

- Não há arredondamento nas exportações. O que o browser mostra é o que sai.
- `clampNumber` só age sobre entrada inválida (texto, `NaN`, fora do intervalo).
- O nome do ficheiro vem da receita, em minúsculas e sem acentos.
- A receita HTML replica o cenário escolhido (landing, portfólio, dashboard ou
  AI) e o campo de partículas determinístico do palco. Não tem script, fonte
  externa nem pedido de rede; o texto do visitante é escapado.
- Cada gradiente moderno tem uma declaração sólida antes, para browsers sem
  `color-mix()`; abaixo de 520 px o palco ganha altura própria.

## Boards

`lib/mixer-store.ts` guarda até 40 receitas em `ddx-mixer-v1`. Tudo o que é lido
do `localStorage` passa por `sanitise()`: versão, paleta, cenário, família e cada
número são validados, e uma entrada inválida é descartada em vez de partir a
página.

## Limites

- O palco é CSS: sem canvas, WebGL ou bibliotecas de animação.
- `prefers-reduced-motion` ou modo Essencial forçam `motion: "off"` e o palco
  mostra o estado; cor, vidro, tipografia e composição continuam a responder.
- O mixer não contorna o modo de captura `?capture=1`: não há motor gráfico nem
  autoplay para desbloquear.
