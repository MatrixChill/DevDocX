# Installation

DevDocX is a Next.js application with no database and no account system. A clean installation
works fully without an AI key: catalogue, search, filters, favourites, trails, labs, prompts,
effects and exports are local.

## Requirements

- Node.js **20.9 or newer** (Next.js 16 declares `>=20.9.0`); **Node 24 LTS** is what this tree
  was built and tested with and is pinned in `.nvmrc`.
- npm 10 or newer, with the committed `package-lock.json`.
- Any modern browser. Chromium, Firefox and WebKit are exercised by Playwright; WebKit is not
  Safari.
- Optional for browser tests: Playwright browser downloads.

No Python, database, Docker or cloud account is required for local use.

## Clean install

```bash
git clone https://github.com/MatrixChill/DevDocX.git
cd DevDocX
npm ci
npm run dev
```

Open <http://127.0.0.1:3000>.

`npm ci` installs exactly the lockfile. Do not replace it with `npm install` when reproducing a
release.

## Optional AI provider

Copy the example file and add a key only if you want generated answers **locally**:

```bash
cp .env.example .env.local
```

```dotenv
# Public defaults: keep both unless you are deliberately testing local generation
AI_DISABLED=1
PLAYGROUND_NETWORK=off

# Local generation: remove AI_DISABLED (or set it to 0) and add a key
GROQ_API_KEY=...
# optional: GROQ_MODEL, GROQ_FALLBACK_MODEL, AI_MAX_TOKENS=600
# alternative OpenAI-compatible provider: AI_API_KEY / AI_BASE_URL / AI_MODEL
# shared limiter (Upstash Redis REST, free plan, no card):
# UPSTASH_REDIS_REST_URL=...
# UPSTASH_REDIS_REST_TOKEN=...
# Vercel Marketplace equivalent: KV_REST_API_URL / KV_REST_API_TOKEN
```

The key is read only by server code and is never included in a client bundle or returned by
an endpoint. Never prefix it with `NEXT_PUBLIC_`.

- **Without a key**, or with `AI_DISABLED=1`: the assistant answers with deterministic
  catalogue search and says that no provider is configured.
- **Recommended for any public installation without an edge/shared limiter**:
  `AI_DISABLED=1` and `PLAYGROUND_NETWORK=off`. Multi-instance public AI requires edge
  controls (Bot Protection/WAF) or a shared limiter (`UPSTASH_REDIS_REST_URL`/
  `UPSTASH_REDIS_REST_TOKEN`) plus provider caps.
- **Public Vercel beta (Production):** `AI_DISABLED=0`, `PLAYGROUND_NETWORK=off`,
  `GROQ_API_KEY` as a Production Secret, `AI_MAX_TOKENS=600`, `TRUST_PROXY=1`; Vercel Bot
  Protection is set to `Challenge` and a WAF rule limits `POST /api/chat` to 8 requests/60 s
  per IP. The shared Upstash for Redis counter is active in Production through the Vercel
  Marketplace variables (`KV_REST_API_URL`/`KV_REST_API_TOKEN`). Never place the key in
  preview/development or `NEXT_PUBLIC_*`.

## Production build

```bash
npm run build
npx next start --hostname 127.0.0.1 --port 3000
```

The app sets security headers in `next.config.ts`. Behind a reverse proxy, terminate TLS
there and make sure the proxy overwrites `x-forwarded-for` if `TRUST_PROXY=1`.

There is no ISR/database requirement. Pages are rendered dynamically where they read the
locale cookie or the catalogue state.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm audit --audit-level=high
npx playwright install chromium firefox webkit   # once
npm run test:e2e
```

The Playwright configuration sets `AI_DISABLED=1`, `PLAYGROUND_NETWORK=off` and empty AI keys
for its web server, so a local `.env.local` cannot make the “no provider” tests silently pass
with a real key.

## Updating the catalogue

```bash
npm run catalog:verify   # real HTTP checks; writes lib/data/verification.json
npm run catalog:stats
```

Read `docs/CATALOG.md` before adding a row. Never hand-edit `verification.json`.

## Troubleshooting

| Symptom | Cause | Action |
| --- | --- | --- |
| Assistant returns 503 `disabled` | `AI_DISABLED=1` | expected when the off switch is on (local default); the public Vercel beta uses `0` with a server key; remove it locally and set a key to test generation |
| Playground returns 503 `network-disabled` | `PLAYGROUND_NETWORK=off` | expected in public defaults; only enable locally for allow-listed endpoint testing |
| `next dev` cannot bind port 3000 | another process is using it | stop it or pass `--port` |
| Playwright fails to launch Firefox/WebKit | missing native libraries or browsers | `npx playwright install --with-deps` (or install the listed distribution packages) |
| Links show “em revisão” | last verification found a bot block, TLS-chain problem or a network failure | re-run `npm run catalog:verify`; never disable TLS validation |
