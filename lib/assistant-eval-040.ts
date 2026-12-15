/**
 * Held-out evaluation for the 0.40 assistant.
 *
 * The 42 cases in `assistant-eval-038.ts` were used while tuning retrieval, so
 * they can no longer prove that the engine generalises. These 56 cases were
 * written after the ranking rules were fixed and are not used to choose them.
 * They include Portuguese and English, informal spelling and typos, products
 * that look alike (Vue/React, Svelte/Next, SQLite/Postgres, Ollama/Groq),
 * multiple constraints and questions with no exact catalogue row.
 *
 * Only the aggregate is asserted (see `tests/assistant-eval-040.test.ts`), not
 * an answer per case: a valid answer may start with a different row. A case
 * names the areas a useful answer must reach, not a single correct product.
 */
export type AssistantEval040 = {
  id: string;
  locale: "pt" | "en";
  question: string;
  /** At least one of these catalogue categories must appear in the top results. */
  expectedCategories: string[];
  /** Hard constraints the question states; checked separately from relevance. */
  constraints?: ("free" | "no-card" | "offline" | "open-source")[];
  /** The question asks for something the catalogue cannot fully answer. */
  expectsLimitation?: boolean;
  ambiguous?: boolean;
};

export const ASSISTANT_EVAL_040: AssistantEval040[] = [
  { id: "vue-site", locale: "pt", question: "Quero fazer um site com Vue em vez de React.", expectedCategories: ["development/frameworks", "design/frontend"] },
  { id: "svelte-landing", locale: "en", question: "I need a fast landing page with SvelteKit and little JavaScript.", expectedCategories: ["development/frameworks", "design/frontend"] },
  { id: "angular-dashboard", locale: "pt", question: "Preciso de um painel empresarial em Angular com tabelas e formulários.", expectedCategories: ["development/frameworks", "design/frontend"] },
  { id: "astro-blog", locale: "pt", question: "Quero um blog estático com Astro e boa pontuação no Lighthouse.", expectedCategories: ["development/frameworks", "quality/performance"] },
  { id: "react-native-app", locale: "pt", question: "Quero uma app móvel em React Native para iOS e Android.", expectedCategories: ["development/mobile", "development/frameworks"] },
  { id: "flutter-mobile", locale: "en", question: "I want to ship the same mobile UI on Android and iOS with Flutter.", expectedCategories: ["development/mobile"] },
  { id: "electron-desktop", locale: "pt", question: "Quero uma aplicação desktop em Electron com atualizações automáticas.", expectedCategories: ["development/desktop"] },
  { id: "tauri-light", locale: "en", question: "I need a light desktop app with Tauri instead of Electron.", expectedCategories: ["development/desktop"] },
  { id: "godot-3d", locale: "pt", question: "Quero começar um jogo 3D na Godot sem pagar licença.", expectedCategories: ["development/gamedev"] },
  { id: "unity-csharp", locale: "en", question: "I am building a Unity game in C# and need free learning material.", expectedCategories: ["development/gamedev", "development/languages"] },
  { id: "blender-assets", locale: "pt", question: "Preciso de modelar e texturizar assets 3D gratuitos no Blender.", expectedCategories: ["development/gamedev", "tools/media", "design/effects"] },
  // 0.40: FFmpeg's published category is tools/conversion, not tools/media.
  { id: "ffmpeg-pipeline", locale: "en", question: "I want to automate video transcoding with FFmpeg in a script.", expectedCategories: ["tools/conversion", "tools/media", "development/languages"] },
  { id: "remotion-video", locale: "pt", question: "Quero gerar vídeos de produto com Remotion e React.", expectedCategories: ["design/animation", "tools/media"] },
  { id: "three-scene", locale: "pt", question: "Quero uma cena 3D interativa com Three.js e bom desempenho.", expectedCategories: ["design/effects", "design/frontend"] },
  { id: "gsap-landing", locale: "en", question: "I need a scroll-driven landing page with GSAP animations.", expectedCategories: ["design/animation", "design/frontend"] },
  { id: "framer-motion-ui", locale: "pt", question: "Quero animações de interface com Framer Motion e respeito por movimento reduzido.", expectedCategories: ["design/animation", "design/frontend", "quality/accessibility"] },
  { id: "rive-interactive", locale: "en", question: "I want an interactive vector animation with Rive for a product page.", expectedCategories: ["design/animation", "design/components"] },
  { id: "glsl-shader", locale: "pt", question: "Quero aprender GLSL para escrever shaders de distorção.", expectedCategories: ["design/effects", "development/languages"] },
  { id: "liquid-glass-css", locale: "en", question: "Show me how to build Liquid Glass surfaces with CSS and accessible contrast.", expectedCategories: ["design/effects", "design/components", "quality/accessibility"] },
  { id: "tailwind-ui", locale: "pt", question: "Preciso de componentes de interface com Tailwind CSS.", expectedCategories: ["design/components", "design/frontend"] },
  { id: "design-tokens-a11y", locale: "en", question: "I need a design token system with accessible colour contrast and type scale.", expectedCategories: ["design/design-systems", "design/colors", "design/typography"] },
  { id: "sqlite-local", locale: "pt", question: "Quero uma aplicação local com SQLite e sem servidor.", expectedCategories: ["development/databases", "development/desktop"] },
  { id: "postgres-saas", locale: "en", question: "Which open source database should I use for a SaaS with SQL reporting?", expectedCategories: ["development/databases"] },
  { id: "supabase-auth", locale: "pt", question: "Quero autenticação e base de dados para um protótipo com Supabase.", expectedCategories: ["development/databases", "development/frameworks"] },
  { id: "firebase-prototype", locale: "en", question: "I need a quick prototype with Firebase authentication and hosting.", expectedCategories: ["development/databases", "development/cloud"] },
  { id: "prisma-orm", locale: "pt", question: "Quero usar Prisma como ORM num projeto TypeScript.", expectedCategories: ["development/databases", "development/languages"] },
  { id: "next-hosting-free", locale: "en", question: "Where can I host a Next.js app for free without a credit card?", expectedCategories: ["development/cloud", "development/frameworks"], constraints: ["free", "no-card"] },
  { id: "docker-deploy", locale: "pt", question: "Quero aprender a publicar contentores Docker em produção.", expectedCategories: ["development/devops", "development/cloud"] },
  { id: "github-actions-ci", locale: "en", question: "I need CI with GitHub Actions for tests and a build check.", expectedCategories: ["development/devops", "development/git"] },
  { id: "playwright-browser", locale: "pt", question: "Quero testes end-to-end em vários browsers com Playwright.", expectedCategories: ["development/testing"] },
  { id: "vitest-unit", locale: "en", question: "I need unit tests for TypeScript components with Vitest.", expectedCategories: ["development/testing", "design/frontend"] },
  { id: "axe-audit", locale: "pt", question: "Como audito acessibilidade com axe e corrijo os problemas?", expectedCategories: ["quality/accessibility", "design/frontend"] },
  { id: "lighthouse-lcp", locale: "en", question: "My LCP is slow. I need tools to measure and improve performance.", expectedCategories: ["quality/performance", "design/frontend"] },
  { id: "groq-free-ai", locale: "pt", question: "Quero uma API de IA com plano gratuito para um protótipo.", expectedCategories: ["ai/providers"], constraints: ["free"] },
  { id: "ollama-offline", locale: "en", question: "I want a local AI model that works offline on my laptop.", expectedCategories: ["ai/local"], constraints: ["offline"] },
  { id: "lm-studio-local", locale: "pt", question: "Quero experimentar modelos locais no LM Studio sem enviar dados.", expectedCategories: ["ai/local"], constraints: ["offline"] },
  { id: "openrouter-models", locale: "en", question: "I need one API to compare several language models, including free ones.", expectedCategories: ["ai/providers"] },
  { id: "prompt-library", locale: "pt", question: "Quero prompts prontos para pedir código e revisão a um agente.", expectedCategories: ["ai/prompts", "integrations/skills"] },
  { id: "mcp-files", locale: "pt", question: "Preciso de um servidor MCP local que leia ficheiros do projeto.", expectedCategories: ["integrations/mcp"] },
  { id: "claude-skills", locale: "en", question: "Which Claude Code skills help with code review and accessibility?", expectedCategories: ["integrations/skills", "ai/agents"] },
  { id: "codex-cli", locale: "pt", question: "Quero usar o Codex CLI no terminal para tarefas de código.", expectedCategories: ["ai/agents", "development/terminal"] },
  { id: "cursor-ide", locale: "en", question: "I want an editor with an AI agent built in, like Cursor.", expectedCategories: ["development/ide", "ai/agents"] },
  { id: "vscode-extensions", locale: "pt", question: "Que extensões de VS Code ajudam a escrever e depurar TypeScript?", expectedCategories: ["development/ide", "integrations/vscode"] },
  { id: "neovim-setup", locale: "en", question: "I need a Neovim setup with LSP and a fast terminal workflow.", expectedCategories: ["development/ide", "development/terminal"] },
  { id: "windows-terminal", locale: "pt", question: "Quero um terminal com separadores e perfis no Windows.", expectedCategories: ["development/terminal"] },
  { id: "python-data", locale: "en", question: "I want to analyse CSV data with Python and simple charts.", expectedCategories: ["development/languages", "knowledge/courses"] },
  { id: "typescript-strict", locale: "pt", question: "Quero aprender TypeScript com tipagem estrita em projetos reais.", expectedCategories: ["development/languages", "knowledge/courses"] },
  { id: "rust-cli", locale: "en", question: "I want to build a fast command-line tool in Rust.", expectedCategories: ["development/languages", "development/terminal"] },
  { id: "go-api", locale: "pt", question: "Quero criar uma API HTTP em Go com boa concorrência.", expectedCategories: ["development/languages", "development/frameworks"] },
  { id: "csharp-dotnet", locale: "en", question: "I need the .NET SDK to build a C# desktop application.", expectedCategories: ["development/languages", "development/desktop", "development/runtimes"] },
  { id: "java-spring", locale: "pt", question: "Quero aprender Java com Spring para backend.", expectedCategories: ["development/languages", "development/frameworks"] },
  { id: "php-laravel", locale: "en", question: "I need a PHP framework for a small business site, maybe Laravel.", expectedCategories: ["development/languages", "development/frameworks"] },
  { id: "ruby-rails", locale: "pt", question: "Quero construir uma aplicação web rápida em Ruby on Rails.", expectedCategories: ["development/languages", "development/frameworks"] },
  { id: "owasp-defensive", locale: "en", question: "I need defensive web security guidance based on OWASP.", expectedCategories: ["security/web-security", "security/devsecops"] },
  { id: "ctf-practice", locale: "pt", question: "Quero praticar CTF em laboratórios legais para aprender segurança.", expectedCategories: ["security/ctf-labs"] },
  { id: "first-oss-pr", locale: "en", question: "I want a friendly open source project for my first pull request.", expectedCategories: ["development/git", "tools/education"] },
  { id: "informal-band-site", locale: "pt", question: "quero um site maneiro pra minha banda, com fotos e musicas", expectedCategories: ["development/frameworks", "design/frontend"] },
  { id: "typo-game", locale: "pt", question: "qero fazr um jogu 3d gratis pra aprender", expectedCategories: ["development/gamedev"], constraints: ["free"] },
  { id: "typo-weather", locale: "en", question: "i ned a free wetaer api with no credt card", expectedCategories: ["development/api"], constraints: ["free", "no-card"], expectsLimitation: true },
  { id: "impossible-native-web", locale: "pt", question: "Quero uma app que seja 100% nativa em iOS e ao mesmo tempo um site sem instalação.", expectedCategories: ["development/mobile", "design/frontend"], ambiguous: true },
  { id: "unknown-product", locale: "en", question: "Is there a free tool called NebulaForge Quantum IDE in the catalogue?", expectedCategories: ["development/ide"], expectsLimitation: true, ambiguous: true },
];
