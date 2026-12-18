# Assistente de IA — beta pública

Estado: **ativo** na beta pública desde 2026-12-16. A chave Groq existe apenas como variável secreta de Production na Vercel (`GROQ_API_KEY`) e é lida só no servidor, em `app/api/chat/route.ts` e `lib/ai/groq.ts`. O assistente funciona sem conta e mantém a pesquisa determinística do catálogo como alternativa. Não existe autenticação de entrada nem contas: cabeçalhos `Authorization` enviados pelo cliente são ignorados; a chave usada para falar com a Groq vem apenas do ambiente do servidor.

## Modelos e recuperação

- Groq `openai/gpt-oss-120b`, com fallback `openai/gpt-oss-20b`; um modelo descontinuado é substituído pelo mapeamento documentado (preview só com `GROQ_ALLOW_PREVIEW=1`).
- Recuperação no catálogo no servidor antes da geração: até 5 recursos, bloco universal e plano determinístico (até 1 alternativa). O modelo não escolhe URLs nem chama ferramentas.
- Prompt compacto: regras PT/EN reduzidas; o prompt de sistema medido localmente tem 1 094–1 652 tokens (antes 1 414–2 402).
- Respostas em PT/EN conforme o pedido; o catálogo é tratado como dados no prompt; a chave nunca sai do servidor, dos logs ou das respostas.
- O histórico enviado é cortado a 3000 caracteres e o corpo a 64 KiB; mensagens até 4000 caracteres, máximo 12 mensagens.

## Limites em vigor

| Camada | Limite |
| --- | --- |
| Vercel Bot Protection | `Challenge` para tráfego não-browser em todo o projeto |
| Vercel WAF | `POST /api/chat`: 8 pedidos/minuto por IP (1 regra, janela fixa de 60 s; contadores por região) |
| Aplicação — por IP | 4 pedidos/10 min e 12/dia |
| Aplicação — global | 2 respostas/minuto e 75/dia; 2 respostas em simultâneo |
| Orçamento de tokens | 6 000 tokens/minuto e 160 000 tokens/dia (reserva conservadora por pedido) |
| Tokens de resposta | 600 por omissão (`AI_MAX_TOKENS`, 128–1200) |
| Tempo | timeout de 30 s para o fornecedor |

- Capacidade: **75 perguntas/dia** no total, dentro da meta de 70–80/dia e com 25% de margem sobre os 100 pedidos/dia da Groq. Os orçamentos de tokens ficam em 75% dos 8 000 tokens/minuto e 80% dos 200 000 tokens/dia publicados.
- Cada pedido reserva `ceil((systemChars + historyChars) / 4) + outputTokens + 100` tokens (estimativa conservadora; o tokenizer `o200k_harmony` mediu 4,11–4,37 caracteres/token nos prompts reais).
- As verificações são atómicas e verificam todas as janelas antes de incrementar: um pedido recusado não consome quota diária nem orçamento de tokens. Os slots de concorrência são adquiridos atomicamente e libertados no fim do stream, do cancelamento ou do erro; se a libertação falhar, o TTL de 45 s liberta o slot.
- **Fallback entre modelos:** cada tentativa de modelo (principal e fallback após 404/400 de modelo indisponível) exige a sua própria reserva válida de pedido e tokens antes de chamar a Groq. Um fallback consome, por isso, mais uma unidade das janelas de pedido e o orçamento de tokens; se essa segunda reserva for recusada, o modelo alternativo não é chamado.
- As janelas diárias alinham com a meia-noite UTC, como o reset da Groq.
- Na Vercel, `TRUST_PROXY=1` é correto porque a plataforma substitui `x-forwarded-for`.
- Contador partilhado: **ativo em Production** com Upstash for Redis (plano gratuito, 0 €, sem cartão), criado pelo Marketplace da Vercel (integração `upstash/upstash-kv`, recurso `devdocx-ai-limits`). A integração injeta `KV_REST_API_URL` e `KV_REST_API_TOKEN` (aceites em alternativa a `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`). Quando configurado, o Upstash é autoritativo: se estiver lento, inacessível ou devolver uma resposta inválida, o assistente **falha fechado** (HTTP 503, `mode:"local"`, `fallback:"local"`) e a UI responde com a pesquisa determinística no catálogo, sem chamar a Groq. Não há fallback para memória por instância quando existe um contador partilhado configurado, porque cada instância poderia gastar o orçamento global completo. Em Production (`VERCEL_ENV=production`) a ausência do contador partilhado também bloqueia a geração. A memória por instância só é usada em desenvolvimento local sem Upstash.
- Limites gratuitos da Groq: medidos em 2026-12-16 nos cabeçalhos da conta (`x-ratelimit-limit-requests: 100` pedidos/dia; `x-ratelimit-limit-tokens: 8000` tokens/minuto); o plano publicado indica 200.000 tokens/dia; a comunicação de 1/12/2026 indica 10 pedidos/minuto a partir de 14/12/2026. O plano gratuito não exige cartão e não tem spend limit; sem meio de pagamento não há cobrança automática.

## Mensagens e fallback

- Limite do serviço: `429` com `retry-after`, mensagem clara PT/EN e `mode:"local"`; a UI mostra a mensagem e a pesquisa determinística continua disponível. A resposta distingue limite por minuto, por período/corrida e quota diária.
- Se a Vercel ou outro proxy devolver 429 sem JSON, a UI mostra uma mensagem clara em PT/EN.
- Limite da Groq: `429` distingue quota diária (`x-ratelimit-remaining-requests: 0` ou `retry-after > 300`) de limitação temporária; não há retry automático.
- Fornecedor indisponível ou timeout: `502 {"error":"unreachable","mode":"local"}` com mensagem PT/EN; a UI usa a pesquisa local.
- Sem chave ou com `AI_DISABLED=1`: `503 {"error":"disabled","mode":"local"}` sem chamada ao fornecedor; `/api/ai/health` indica `configured:false` e não consulta a Groq quando desativado.
- `/api/ai/health` usa o limitador partilhado com 10 pedidos/minuto por cliente e cache de modelos de 10 min. Se o Upstash estiver configurado e falhar, responder `503` com `error:"limiter_unavailable"` e `reachable:null` sem chamar a Groq; em Vercel Production sem Upstash responde `503` com `error:"shared_limiter_unconfigured"`.
- A UI mostra o estado `IA ativa · <modelo>` / `AI active · <model>`, também em mobile.

## Custos e controlo

- Groq Free: 0 €. Vercel Hobby: 0 € (a proteção inclui 1 milhão de pedidos WAF/mês; o Hobby pausa em vez de cobrar). Upstash Free (Marketplace da Vercel): 0 €, sem cartão, 250 MB e 500 mil comandos/mês.
- Emergência: definir `AI_DISABLED=1` em Production e fazer redeploy; opcionalmente desativar a regra/Bot Protection no Firewall. Manter `PLAYGROUND_NETWORK=off`.
- Sem telemetria nem analytics; não há registo do conteúdo das perguntas.

## Validação local (2026-12-16)

- `npx tsc --noEmit` 0 erros; `npx eslint .` 0 erros/avisos; `npx vitest run` 699/699 (93 ficheiros); `npm run build` exit 0; Playwright Chromium no build de produção local 204/204 (3,4 min).
- Servidor local com Groq real: 7/7 perguntas PT/EN (principiante, API REST Node, liquid glass em React, cibersegurança defensiva, APIs gratuitas sem cartão, skills, MCPs) devolveram 200, modelo `openai/gpt-oss-120b`, respostas fundamentadas no catálogo, sem fuga de chave.
- Rajada de pedidos: 429 com `retry-after: 58` e mensagens claras PT/EN.
- Fornecedor indisponível: 502 `unreachable` com mensagem de fallback.
- Guardas: origem cruzada 403; mensagem com 4001 caracteres 400; role `system` 400.
- Upstash temporário: janelas por IP/global, orçamento de tokens, script atómico check-first e slots de concorrência corretos.

## Validação em produção (2026-12-16, código `9d1dad3`)

- Deployment Vercel Production Ready. `GET /api/chat` num browser real → 200: `configured:true`, `disabled:false`, `provider:"groq"`, `model:"openai/gpt-oss-120b"`, `fallbackModels:["openai/gpt-oss-20b"]`, `maxOutputTokens:600`, `limits:{perTenMinutes:4,perDay:12,globalPerMinute:2,globalPerDay:75,tokenBudgetPerMinute:6000,tokenBudgetPerDay:160000,concurrentStreams:2,store:"shared"}`.
- `GET /api/ai/health` → 200: `configured:true`, `mode:"provider"`, `reachable:true`, `configuredModelServed:true`, `warning:null`; `openai/gpt-oss-120b` e `openai/gpt-oss-20b` em `servedModels`.
- Chromium em `https://devdocx-web.vercel.app/assistant`: pergunta PT ("Que IDE gratuita recomendas para começar?") → 200, 1497 caracteres, `openai/gpt-oss-120b`, recomendação Eclipse IDE; pergunta EN ("Recommend a free defensive cybersecurity lab for beginners") → 200, 2215 caracteres, `openai/gpt-oss-120b`, recomendação TryHackMe; sem a chave nas respostas.
- 3.º pedido imediato no mesmo IP → **429 da aplicação** (`rate_limited`, mensagem PT, `retry-after: 54`, `mode:"local"`, sem `X-Vercel-Mitigated`), com a UI a manter a pesquisa determinística (modo de pesquisa local e recursos do catálogo).
- Contadores Upstash lidos diretamente na base após os testes: `devdocx:rl:chat:day:2026-12-16 = 2` (limite 75), `chat:ip:10m = 2`, `chat:ip:day = 2` (limite 12) e `chat:tokens:day:2026-12-16 = 4772` (orçamento de 160 000). O pedido rejeitado com 429 não incrementou nenhum contador diário nem o de tokens; as chaves de minuto expiraram após a janela de 60 s.
- Layout mobile 390×844 com UA de iPhone em Chromium: badge `IA ativa · openai/gpt-oss-120b` visível, `scrollWidth - innerWidth = 0`; sem challenge para o browser legítimo. Firewall ativo: Bot Protection `Challenge`, AI Bots `Allow`, 1 regra (8 pedidos/60 s por IP).
- Playwright Chromium no build de produção local (`AI_DISABLED=1`, 2026-12-16): **204/204** (3,4 min), incluindo 4/4 focados em `e2e/assistant.spec.ts` (fallback sem fornecedor, erro explicado, quota diária 429 com fallback determinístico e estado mobile sem overflow).

## Validação em produção (2026-12-17, código `e5a4758`)

- Deployment Vercel Production Ready (53 s). `/settings` em `https://devdocx-web.vercel.app`: versão `0.69.0`, commit `e5a4758`, gerado em 2026-12-17 14:45 UTC.
- `GET /api/chat` num browser real → 200: `configured:true`, `disabled:false`, `provider:"groq"`, `model:"openai/gpt-oss-120b"`, `fallbackModels:["openai/gpt-oss-20b"]`, `limits.store:"shared"` (4/10 min e 12/dia por IP; 2/min e 75/dia no total; 6 000 tokens/min e 160 000/dia; 2 streams).
- `GET /api/ai/health` → 200: `mode:"provider"`, `reachable:true`, `configuredModelServed:true`, `warning:null`.
- Chromium em `https://devdocx-web.vercel.app/assistant`: pergunta PT ("Que IDE gratuita recomendas para começar?") → 200, 1 119 caracteres, `openai/gpt-oss-120b`, recomendação Eclipse IDE; pergunta EN ("Recommend a free defensive cybersecurity lab for beginners") → 200, 1 070 caracteres, `openai/gpt-oss-120b`, recomendação PortSwigger Web Security Academy; sem chave nas respostas.
- 3.º pedido imediato → **429 da aplicação** (`rate_limited`, "O assistente está a receber demasiados pedidos neste momento…", `retry-after: 58`, `mode:"local"`), pelo limite global de 2 respostas/minuto.
- Contadores Upstash lidos diretamente na base antes e depois dos testes: antes não existiam chaves `devdocx:rl:chat:*`; depois `devdocx:rl:chat:day:2026-12-17 = 2` (limite 75), `chat:ip:10m = 2`, `chat:ip:day = 2` (limite 12), `chat:minute = 2`, `chat:tokens:day:2026-12-17 = 4347` e `chat:tokens:minute = 4347` (orçamento diário 160 000), `lock:chat:inflight = 0`. O pedido rejeitado com 429 não incrementou nenhum contador diário nem o de tokens. A chave de IP foi omitida deste registo.
- Recomendações determinísticas: `GET /api/recommend?q=que%20editor%20de%20codigo%20gratuito%20recomendas&limit=4` duas vezes → 200, respostas idênticas, recursos `visual-studio-code`, `lapce`, `vscodium`, `zed`; `GET /api/architect?q=quero%20criar%20um%20website%20de%20portfolio&locale=pt` duas vezes → 200, respostas idênticas, `kind:"website"` com plano.
- Browser: 48 estados visuais (3 temas × desktop/mobile × 8 páginas) com 200, 0 overflow, 0 erros de consola e 0 recursos falhados; smoke principal 9/9; Playwright em produção 25/25 (product 13, filter-facet 1, assistant-link 3, library 8).
- Lighthouse 13.8 em produção: mobile `/` 99 (LCP 1,465 s, TBT 77 ms, CLS 0,0007), `/assistant` 100 (LCP 1,243 s, TBT 52 ms), `/design` 100 (LCP 1,273 s, TBT 46 ms), `/explore` 100 (LCP 1,336 s, TBT 63 ms), `/library` 96 (LCP 2,018 s, TBT 148 ms); desktop `/assistant` 100 (LCP 0,455 s, TBT 0 ms), desktop `/` 68 (TBT 1 026 ms com WebGL em SwiftShader headless — a mesma limitação conhecida de 0.69, 69/TBT 1,0 s). Acessibilidade, boas práticas e SEO 100 em todas as 7 execuções; 0 erros de consola e 0 pedidos com erro.
- Axe em produção: 60 páginas, 0 violações; itens de contraste sobre fundos complexos ficam como `incomplete` no Axe e foram cobertos pela auditoria de píxeis (0 falhas, 33 estados) no build local.
- Planos gratuitos e proteções mantidos: sem novos serviços, variáveis ou custos; Groq e Upstash continuam nos planos gratuitos; Bot Protection e a regra WAF de 8 pedidos/60 s por IP não foram alterados. O ficheiro temporário com variáveis de produção usado para ler o Upstash foi apagado.
- Relatórios: `docs/visual-audit/production-2026-12-17.json`, `docs/visual-audit/a11y.json`; capturas e JSONs completos do Lighthouse em `artifacts/visual-review/production/` (fora do Git).
