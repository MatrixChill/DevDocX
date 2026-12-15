import { RESOURCE_BY_SLUG } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import type { Resource } from "@/lib/types";

export type StackInput = {
  project: string;
  budget: string;
  os: string;
  language: string;
  experience: string;
  style: string;
};

export type StackRole = {
  role: string;
  roleEn: string;
  why: string;
  whyEn: string;
  slugs: string[];
};

export type Stack = {
  roles: (StackRole & { items: Resource[] })[];
  notes: string[];
  missing: string[];
};

const PROJECT_ROLES: Record<string, StackRole[]> = {
  web: [
    { role: "Editor", roleEn: "Editor", why: "Um editor com extensões cobre lint, formatação e depuração sem IDE pesada.", whyEn: "An editor with extensions covers linting, formatting and debugging without a heavy IDE.", slugs: ["visual-studio-code", "zed", "vscodium"] },
    { role: "Linguagem", roleEn: "Language", why: "Tipos estáticos reduzem erros em código que cresce.", whyEn: "Static types reduce errors in code that grows.", slugs: ["typescript"] },
    { role: "Framework", roleEn: "Framework", why: "Rotas, rendering e deploy resolvidos num só lugar.", whyEn: "Routing, rendering and deployment solved in one place.", slugs: ["nextjs", "sveltekit", "astro"] },
    { role: "Estilo", roleEn: "Styling", why: "Utility CSS com design tokens evita CSS morto.", whyEn: "Utility CSS with design tokens avoids dead CSS.", slugs: ["tailwind-css"] },
    { role: "Componentes", roleEn: "Components", why: "Componentes acessíveis que ficam no repositório.", whyEn: "Accessible components that stay in your repository.", slugs: ["shadcn-ui", "radix-primitives"] },
    { role: "Dados", roleEn: "Data", why: "Postgres para produção; SQLite para protótipo local.", whyEn: "Postgres for production; SQLite for a local prototype.", slugs: ["postgresql", "sqlite", "drizzle-orm"] },
    { role: "Testes", roleEn: "Testing", why: "Lógica com Vitest, fluxo real com Playwright.", whyEn: "Logic with Vitest, real flow with Playwright.", slugs: ["vitest", "playwright"] },
    { role: "Deploy", roleEn: "Deploy", why: "Plataformas com plano gratuito real para começar.", whyEn: "Platforms with a real free plan to start.", slugs: ["vercel", "cloudflare-workers", "netlify"] },
  ],
  api: [
    { role: "Editor", roleEn: "Editor", why: "Editor com suporte LSP e REST client integrado.", whyEn: "An editor with LSP support and an integrated REST client.", slugs: ["visual-studio-code", "zed"] },
    { role: "Linguagem", roleEn: "Language", why: "Escolhe pela equipa; ambas têm ecossistema maduro.", whyEn: "Choose for your team; both have a mature ecosystem.", slugs: ["typescript", "python", "go"] },
    { role: "Framework", roleEn: "Framework", why: "Framework HTTP com validação e documentação automática.", whyEn: "An HTTP framework with validation and generated documentation.", slugs: ["hono", "fastapi", "fastify"] },
    { role: "Dados", roleEn: "Data", why: "Base de dados relacional com migrações versionadas.", whyEn: "A relational database with versioned migrations.", slugs: ["postgresql", "sqlite", "prisma"] },
    { role: "Testes de API", roleEn: "API testing", why: "Coleções versionáveis em Git.", whyEn: "Collections you can version in Git.", slugs: ["bruno", "hoppscotch"] },
    { role: "Containers", roleEn: "Containers", why: "Ambiente reproduzível para desenvolvimento e deploy.", whyEn: "A reproducible environment for development and deployment.", slugs: ["docker", "podman"] },
    { role: "Observabilidade", roleEn: "Observability", why: "Erros e traces antes de os utilizadores reportarem.", whyEn: "Errors and traces before users report them.", slugs: ["sentry", "opentelemetry", "grafana"] },
  ],
  mobile: [
    { role: "Editor", roleEn: "Editor", why: "Android Studio para nativo; VS Code para React Native.", whyEn: "Android Studio for native; VS Code for React Native.", slugs: ["android-studio", "visual-studio-code"] },
    { role: "Framework", roleEn: "Framework", why: "React Native reaproveita conhecimento web; Flutter dá consistência total.", whyEn: "React Native reuses web knowledge; Flutter gives complete consistency.", slugs: ["react-native", "flutter", "expo"] },
    { role: "Linguagem", roleEn: "Language", why: "TypeScript ou Dart, conforme o framework escolhido.", whyEn: "TypeScript or Dart, depending on the chosen framework.", slugs: ["typescript", "dart", "kotlin"] },
    { role: "Testes", roleEn: "Testing", why: "Testes de UI e fluxo em dispositivos reais.", whyEn: "UI and flow tests on real devices.", slugs: ["playwright", "vitest"] },
    { role: "Distribuição", roleEn: "Distribution", why: "Builds assinados e lojas exigem configuração própria.", whyEn: "Signed builds and stores require their own configuration.", slugs: ["expo"] },
  ],
  desktop: [
    { role: "Shell", roleEn: "Shell", why: "Tauri produz binários pequenos; Electron tem ecossistema maior.", whyEn: "Tauri produces small binaries; Electron has a larger ecosystem.", slugs: ["tauri", "electron"] },
    { role: "UI", roleEn: "UI", why: "React para UI, com componentes acessíveis.", whyEn: "React for the UI, with accessible components.", slugs: ["react", "shadcn-ui", "tailwind-css"] },
    { role: "Linguagem", roleEn: "Language", why: "Rust no backend do Tauri; TypeScript na UI.", whyEn: "Rust in the Tauri backend; TypeScript in the UI.", slugs: ["rust", "typescript"] },
    { role: "Build", roleEn: "Build", why: "Compilação e packaging multiplataforma.", whyEn: "Cross-platform compilation and packaging.", slugs: ["vite"] },
    { role: "Instalação", roleEn: "Installation", why: "A versão web não instala software; o packaging fica no teu pipeline.", whyEn: "The web version does not install software; packaging stays in your pipeline.", slugs: ["github"] },
  ],
  ai: [
    { role: "Runtime", roleEn: "Runtime", why: "Python é o caminho com mais bibliotecas de modelos.", whyEn: "Python is the path with the most model libraries.", slugs: ["python", "uv"] },
    { role: "Serving", roleEn: "Serving", why: "API local com validação e contrato explícito.", whyEn: "A local API with validation and an explicit contract.", slugs: ["fastapi", "vllm", "ollama"] },
    { role: "Interface", roleEn: "Interface", why: "Interface local para testar modelos sem cloud.", whyEn: "A local interface to test models without the cloud.", slugs: ["open-webui", "lm-studio"] },
    { role: "Agente", roleEn: "Agent", why: "Agente de terminal para automatizar tarefas de código.", whyEn: "A terminal agent to automate code tasks.", slugs: ["claude-code", "opencode", "aider"] },
    { role: "Ferramentas do agente", roleEn: "Agent tools", why: "MCP liga o modelo a ferramentas reais.", whyEn: "MCP connects the model to real tools.", slugs: ["mcp-servers", "context7", "playwright-mcp"] },
    { role: "Dados", roleEn: "Data", why: "Análise local sobre Parquet/CSV sem servidor.", whyEn: "Local analysis over Parquet/CSV without a server.", slugs: ["duckdb", "sqlite"] },
    { role: "Avaliação", roleEn: "Evaluation", why: "Benchmarks verificáveis em vez de opiniões.", whyEn: "Verifiable benchmarks instead of opinions.", slugs: ["swe-bench", "lmarena"] },
  ],
  game: [
    { role: "Motor", roleEn: "Engine", why: "Godot cobre 2D/3D sem royalties; Unity tem mais assets.", whyEn: "Godot covers 2D/3D without royalties; Unity has more assets.", slugs: ["godot", "unity", "bevy"] },
    { role: "Arte 3D", roleEn: "3D art", why: "Modelação, animação e render num só programa.", whyEn: "Modelling, animation and rendering in one program.", slugs: ["blender"] },
    { role: "Arte 2D", roleEn: "2D art", why: "Pintura e ilustração com brushes profissionais.", whyEn: "Painting and illustration with professional brushes.", slugs: ["krita", "gimp"] },
    { role: "Mapas", roleEn: "Maps", why: "Mapas por tiles reutilizáveis entre motores.", whyEn: "Tile maps reusable across engines.", slugs: ["tiled"] },
    { role: "Media", roleEn: "Media", why: "Conversão de áudio/vídeo para formatos do motor.", whyEn: "Audio/video conversion into engine formats.", slugs: ["ffmpeg", "audacity"] },
    { role: "Captura", roleEn: "Capture", why: "Gravar e partilhar progresso sem software pago.", whyEn: "Record and share progress without paid software.", slugs: ["obs-studio", "sharex"] },
  ],
  design: [
    { role: "Design", roleEn: "Design", why: "Figma para colaboração; Penpot se precisares de self-hosting.", whyEn: "Figma for collaboration; Penpot if you need self-hosting.", slugs: ["figma", "penpot"] },
    { role: "Tokens", roleEn: "Tokens", why: "Tokens num formato, exportados para código.", whyEn: "Tokens in a format, exported to code.", slugs: ["style-dictionary", "radix-colors"] },
    { role: "Componentes", roleEn: "Components", why: "Documenta estados que o design estático não mostra.", whyEn: "Documents states static design cannot show.", slugs: ["storybook", "shadcn-ui"] },
    { role: "Ícones", roleEn: "Icons", why: "Conjunto consistente com pacotes npm.", whyEn: "A consistent set with npm packages.", slugs: ["lucide", "tabler-icons"] },
    { role: "Tipografia", roleEn: "Typography", why: "Fontes self-hosted, sem pedidos a terceiros.", whyEn: "Self-hosted fonts, with no third-party requests.", slugs: ["fontsource", "google-fonts"] },
    { role: "Acessibilidade", roleEn: "Accessibility", why: "Auditoria automática e manual.", whyEn: "Automated and manual auditing.", slugs: ["axe-devtools", "w3c-wai"] },
  ],
};

export function buildStack(input: StackInput, locale: Locale = "pt"): Stack {
  const en = locale === "en";
  const roles = PROJECT_ROLES[input.project] ?? PROJECT_ROLES.web!;
  const notes: string[] = [];
  const missing: string[] = [];

  if (input.budget === "zero") {
    notes.push(
      en
        ? "Zero budget: we only choose free or open-source software. Services with a free plan appear with the limits stated on their record."
        : "Orçamento zero: escolhemos apenas software gratuito ou open source. Serviços com plano gratuito aparecem com os limites declarados na ficha.",
    );
  }
  if (input.budget === "student") {
    notes.push(
      en
        ? "Student: check educational programmes (GitHub, JetBrains, Azure) before paying for any licence."
        : "Estudante: verifica os programas educacionais (GitHub, JetBrains, Azure) antes de pagar qualquer licença.",
    );
  }
  if (input.os === "windows") {
    notes.push(
      en
        ? "Windows: use WinGet or Scoop to install CLIs and keep projects out of folders synced with OneDrive."
        : "Windows: usa WinGet ou Scoop para instalar CLIs e mantém os projetos fora de pastas sincronizadas com OneDrive.",
    );
  }
  if (input.os === "mac") {
    notes.push(
      en
        ? "macOS: Homebrew handles most CLIs; confirm the architecture (arm64) in the binaries."
        : "macOS: Homebrew resolve a maioria das CLIs; confirma a arquitetura (arm64) nos binários.",
    );
  }
  if (input.os === "linux") {
    notes.push(
      en
        ? "Linux: prefer distribution packages or Flatpak for graphical apps, and avoid installing runtimes as root."
        : "Linux: prefere pacotes da distribuição ou Flatpak para apps gráficas, e evita instalar runtimes como root.",
    );
  }
  if (input.experience === "beginner") {
    notes.push(
      en
        ? "Beginner: install one tool at a time and confirm it works before moving on."
        : "Iniciante: instala uma ferramenta de cada vez e confirma que funciona antes de avançar.",
    );
  }
  if (input.style && input.style !== "none") {
    notes.push(
      en
        ? `Visual style "${input.style}": see the Design Explorer for techniques, performance costs and alternatives.`
        : `Estilo visual "${input.style}": vê o Design Explorer para técnicas, custos de desempenho e alternativas.`,
    );
  }
  if (input.language && input.language !== "any") {
    notes.push(
      en
        ? `Language preference: ${input.language}. Adjust framework choices accordingly.`
        : `Preferência de linguagem: ${input.language}. Ajusta as escolhas de framework em conformidade.`,
    );
  }

  const resolved = roles.map((role) => {
    const items = role.slugs
      .map((slug) => RESOURCE_BY_SLUG.get(slug))
      .filter((r): r is Resource => Boolean(r))
      .filter((r) => {
        if (input.budget === "zero") return r.pricing === "free" || r.pricing === "student" || r.licenseGroup === "open";
        return true;
      });
    const label = en ? role.roleEn : role.role;
    if (items.length === 0) missing.push(label);
    return { ...role, role: label, why: en ? role.whyEn : role.why, items };
  }).filter((role) => role.items.length > 0);

  if (missing.length > 0) {
    notes.push(
      en
        ? `No match for: ${missing.join(", ")}. Nothing was invented to fill the gap.`
        : `Sem correspondência para: ${missing.join(", ")}. Nada foi inventado para preencher a lacuna.`,
    );
  }

  return { roles: resolved, notes, missing };
}
