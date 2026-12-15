# Assistente de IA — ativação segura (rascunho)

Estado atual: `AI_DISABLED=1` na beta pública. A chave Groq, se existir, é lida apenas em `app/api/chat/route.ts` e nunca é exposta ao browser.

## Controlos existentes

- Mesma origem (`isSameOriginRequest`).
- Limites em memória: 12 pedidos por 10 minutos por chave, 60 por dia, 240 por 10 minutos por processo.
- Corpo limitado a `MAX_CHAT_BODY_BYTES`.
- Recuperação no catálogo antes da geração; sem chamadas de ferramentas para a rede.
- `AI_MAX_TOKENS` com máximo de 2000.

## Para ativar sem custos e sem abuso

1. Manter `AI_DISABLED=1` até existir monitorização.
2. Definir `TRUST_PROXY=1` apenas na Vercel, para que o limite por IP use `x-forwarded-for`.
3. Adicionar regras do Vercel Firewall para limitar pedidos a `/api/chat` por IP, complementando o limite em memória.
4. Definir limites de gasto na conta Groq antes de colocar a chave.
5. Considerar um desafio leve (por exemplo, Cloudflare Turnstile) antes de ativar a IA para o público.
6. Manter `AI_MAX_TOKENS` em 700 ou menos e usar os modelos já configurados.
7. Registar apenas métricas agregadas; não guardar o conteúdo das perguntas nem dados pessoais.