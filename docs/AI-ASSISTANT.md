# Assistente de IA — beta pública

Estado: **ativo** na beta pública desde 2026-12-16. A chave Groq existe apenas como variável secreta de Production na Vercel (`GROQ_API_KEY`) e é lida só no servidor, em `app/api/chat/route.ts` e `lib/ai/groq.ts`. O assistente funciona sem conta e mantém a pesquisa determinística do catálogo como alternativa.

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
- As verificações são atómicas e verificam todas as janelas antes de incrementar: um pedido recusado não consome quota diária nem orçamento de tokens. Os slots de concorrência são adquiridos atomicamente e libertados no fim do stream, do cancelamento ou do erro.
- As janelas diárias alinham com a meia-noite UTC, como o reset da Groq.
- Na Vercel, `TRUST_PROXY=1` é correto porque a plataforma substitui `x-forwarded-for`.
- Contador partilhado: **ativo em Production** com Upstash for Redis (plano gratuito, 0 €, sem cartão), criado pelo Marketplace da Vercel (integração `upstash/upstash-kv`, recurso `devdocx-ai-limits`). A integração injeta `KV_REST_API_URL` e `KV_REST_API_TOKEN` (aceites em alternativa a `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`). Sem essas variáveis, ou se a base estiver inacessível, o código usa memória por instância durante 30 s e os limites entre instâncias ficam pela Vercel e pela Groq.
- Limites gratuitos da Groq: medidos em 2026-12-16 nos cabeçalhos da conta (`x-ratelimit-limit-requests: 100` pedidos/dia; `x-ratelimit-limit-tokens: 8000` tokens/minuto); o plano publicado indica 200.000 tokens/dia; a comunicação de 1/12/2026 indica 10 pedidos/minuto a partir de 14/12/2026. O plano gratuito não exige cartão e não tem spend limit; sem meio de pagamento não há cobrança automática.

## Mensagens e fallback

- Limite do serviço: `429` com `retry-after`, mensagem clara PT/EN e `mode:"local"`; a UI mostra a mensagem e a pesquisa determinística continua disponível. A resposta distingue limite por minuto, por período/corrida e quota diária.
- Se a Vercel ou outro proxy devolver 429 sem JSON, a UI mostra uma mensagem clara em PT/EN.
- Limite da Groq: `429` distingue quota diária (`x-ratelimit-remaining-requests: 0` ou `retry-after > 300`) de limitação temporária; não há retry automático.
- Fornecedor indisponível ou timeout: `502 {"error":"unreachable","mode":"local"}` com mensagem PT/EN; a UI usa a pesquisa local.
- Sem chave ou com `AI_DISABLED=1`: `503 {"error":"disabled","mode":"local"}` sem chamada ao fornecedor; `/api/ai/health` indica `configured:false` e não consulta a Groq quando desativado, com cache de modelos de 10 min e limite de 10 pedidos/minuto.
- A UI mostra o estado `IA ativa · <modelo>` / `AI active · <model>`, também em mobile.

## Custos e controlo

- Groq Free: 0 €. Vercel Hobby: 0 € (a proteção inclui 1 milhão de pedidos WAF/mês; o Hobby pausa em vez de cobrar). Upstash Free (Marketplace da Vercel): 0 €, sem cartão, 250 MB e 500 mil comandos/mês.
- Emergência: definir `AI_DISABLED=1` em Production e fazer redeploy; opcionalmente desativar a regra/Bot Protection no Firewall. Manter `PLAYGROUND_NETWORK=off`.
- Sem telemetria nem analytics; não há registo do conteúdo das perguntas.

## Validação local (2026-12-16)

- `npx tsc --noEmit` 0 erros; `npx eslint .` 0 erros/avisos; `npx vitest run` 699/699 (93 ficheiros); `npm run build` exit 0.
- Servidor local com Groq real: 7/7 perguntas PT/EN (principiante, API REST Node, liquid glass em React, cibersegurança defensiva, APIs gratuitas sem cartão, skills, MCPs) devolveram 200, modelo `openai/gpt-oss-120b`, respostas fundamentadas no catálogo, sem fuga de chave.
- Rajada de pedidos: 429 com `retry-after: 58` e mensagens claras PT/EN.
- Fornecedor indisponível: 502 `unreachable` com mensagem de fallback.
- Guardas: origem cruzada 403; mensagem com 4001 caracteres 400; role `system` 400.
- Upstash temporário: janelas por IP/global, orçamento de tokens, script atómico check-first e slots de concorrência corretos.

## Validação em produção (2026-12-16, código `f42f314`)

- Deployment Vercel Production Ready. `GET /api/chat` → `configured:true`, `disabled:false`, `provider:"groq"`, `model:"openai/gpt-oss-120b"`, `fallbackModels:["openai/gpt-oss-20b"]`, `maxOutputTokens:600`, `limits:{perTenMinutes:4,perDay:12,globalPerMinute:2,globalPerDay:40,concurrentStreams:2,store:"memory"}`.
- `GET /api/ai/health` → 200, `configured:true`, `mode:"provider"`, `reachable:true`, `configuredModelServed:true`, `warning:null`; `openai/gpt-oss-120b` e `openai/gpt-oss-20b` constam de `servedModels`.
- Chromium real em `https://devdocx-web.vercel.app/assistant`: pergunta PT (IDE gratuita para começar) → 200, 1135 caracteres, `openai/gpt-oss-120b`, recomendação Visual Studio Code; pergunta EN (defensive cybersecurity with free labs) → 200, 2239 caracteres, `openai/gpt-oss-120b`, recomendações TryHackMe, OWASP WebGoat e PortSwigger; sem a chave nas respostas.
- Pedido sem browser a `POST /api/chat` → 429 com `X-Vercel-Mitigated: challenge` (Vercel Bot Protection).
- Rajada imediata após 2 respostas (mesmo IP, janela de 60 s): 2 × 429 da Vercel com `X-Vercel-Mitigated: deny` (regra WAF de 3 pedidos/60 s por IP), aplicada na borda antes da rota.
- Layout mobile 390×844 em `/assistant`: `scrollWidth 390 = innerWidth 390`, sem overflow horizontal.
- Limites da aplicação (429 PT/EN com `retry-after`, slots de concorrência e fallback) validados localmente e nos testes; em produção a rajada foi travada pela WAF antes de chegar à rota, por isso o 429 da aplicação não foi observado isoladamente. Upstash não está configurado em Production (`store:"memory"`).
- Playwright Chromium no build de produção local (`AI_DISABLED=1`, 2026-12-16): 202/202, 4,0 min.
