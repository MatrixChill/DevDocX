import type { Locale } from "@/lib/i18n";
import type { Collection } from "@/lib/collections";

/**
 * English edition of the editorial collections. Kept in its own reviewed map,
 * like the prompt and trail translations: a missing collection or pick is a
 * build/test error, never a silent fallback to Portuguese.
 */
type CollectionEn = {
  title: string;
  kicker: string;
  intro: string;
  criteria: string;
  picks: Record<string, string>;
};

export const COLLECTION_EN: Record<string, CollectionEn> = {
  "backend-dados": {
    title: "Backend, data and deployment",
    kicker: "Systems",
    intro: "The path from an API to production, with pieces that stay usable if you change provider.",
    criteria:
      "Solves a real backend stage (modelling, API, cache, deploy), has primary documentation and does not require a proprietary service to work.",
    picks: {
      postgresql: "The common denominator of managed services: SQL learned here transfers to almost any host.",
      fastapi: "A Python API with validation and OpenAPI generated from types, without a heavy framework.",
      prisma: "Declarative schema and versioned migrations for people who want types without hand-writing SQL in every query.",
      valkey: "Cache and queues under a BSD licence, when official Redis is not the simplest option for the project.",
      coolify: "Self-hosted deployment with a UI, keeping the app and data off a closed platform.",
    },
  },
  "creative-coding": {
    title: "Creative coding and motion",
    kicker: "Living interfaces",
    intro: "Libraries for building motion and 3D from scratch, not just applying a ready-made animation.",
    criteria:
      "A documented API, real production use and enough freedom that the result does not look like a template; licence and cost are on the record.",
    picks: {
      "three-js": "The most widely used WebGL foundation for 3D scenes in the browser, with examples and docs that survive versions.",
      motion: "React animation with layout, gestures and reduced motion treated as part of the API.",
      gsap: "Timelines and ScrollTrigger for complex choreography; the core is free and paid plugins are declared.",
      pixijs: "GPU-accelerated 2D rendering for particles, games and visualisations with many objects.",
      spline: "Prototype 3D scenes and take them to the web without a full modelling pipeline.",
    },
  },
  "ia-local": {
    title: "Local AI and transparent agents",
    kicker: "Control",
    intro: "Tools where you can see the model, the cost and what is sent — instead of a black box.",
    criteria:
      "The code or model can be inspected, configuration is explicit and the cost per request is not hidden behind a plan.",
    picks: {
      ollama: "Runs open models locally and exposes a compatible API, without sending prompts outside.",
      opencode: "An open-source, provider-agnostic terminal agent for people who want to read and change its behaviour.",
      aider: "Edits code with automatic Git commits, making every agent change reversible.",
      cline: "A VS Code agent with human approval at each step, instead of silent execution.",
      continue: "An open-source assistant that accepts local models or APIs of your choice, without locking the workflow to one provider.",
    },
  },
  "seguranca-qualidade": {
    title: "Security and quality day to day",
    kicker: "Trust",
    intro: "Checks that catch secrets, bad practices and regressions before they reach users.",
    criteria:
      "Runs locally or in CI, produces actionable output and does not require sending code to a service for a first result.",
    picks: {
      gitleaks: "Detects committed secrets before they become an incident; the cheapest security rule there is.",
      semgrep: "Static analysis with readable rules, catching dangerous patterns without buying a platform.",
      playwright: "Tests real behaviour in three engines and leaves a trace when it fails, instead of trusting unit tests alone.",
      vitest: "Fast feedback on isolated logic, with the API most JavaScript projects already know.",
      eslint: "Team-shared rules for errors the compiler cannot see, including accessibility in JSX.",
    },
  },
  indispensaveis: {
    title: "Indispensable tools for developers",
    kicker: "Foundation",
    intro:
      "If you had to reinstall your environment tomorrow, you would start here. None of these choices depends on fashion.",
    criteria:
      "Daily use in almost every project, solid official documentation and a clear exit path (open source or open format).",
    picks: {
      git: "History is the safety net for all your work; without Git, every change is irreversible.",
      "visual-studio-code": "The broadest extension ecosystem and the entry point for debugging almost any language.",
      docker: "Isolates services and versions so “it works on my machine” stops being an excuse.",
      "github-cli": "Issues, pull requests and actions without leaving the terminal, with system-managed authentication.",
      postgresql: "Serious relational SQL, open source, and the standard most managed services imitate.",
    },
  },
  gratuitas: {
    title: "Best free tools",
    kicker: "Zero budget",
    intro: "Genuinely free: no card, no day limit and no essential feature behind a paid plan.",
    criteria:
      "A licence or free plan usable on a real project, with declared limits and no obligation to pay to export.",
    picks: {
      vscodium: "The same editor without telemetry or proprietary components; good for learning and for work.",
      sqlite: "A complete database in one file, with no server and no account — ideal for learning SQL.",
      playwright: "Testing in three browser engines, open source and maintained by Microsoft.",
      penpot: "Interface design in the browser, open source, with files you can take with you.",
      coolify: "Self-hosted deployment with a UI, for people who want to ship without paying for a managed server.",
    },
  },
  skills: {
    title: "Best skills for agents",
    kicker: "Agents",
    intro: "Each skill occupies permanent context. These four change observable decisions instead of adding vocabulary.",
    criteria:
      "Identifiable author, visible licence, short instructions and a result you can verify in a conversation or a command.",
    picks: {
      impeccable: "Design vocabulary and critique with concrete commands, instead of generic rules about “looking good”.",
      "agent-skills": "The open format that lets you write and share your own skills without depending on a vendor.",
      superpowers: "A set with a planning and verification method; take the pieces you use, not the whole bundle.",
      "verification-before-completion-superpowers":
        "Forces the agent to prove what it claims with command output before saying it is done.",
    },
  },
  mcp: {
    title: "Best MCP servers",
    kicker: "Real context",
    intro:
      "MCP solves the problem of the agent guessing. These servers give it verifiable sources with the least privilege possible.",
    criteria:
      "Maintained by whoever controls the source, clear permissions and usefulness proven in an answer, not in a feature list.",
    picks: {
      context7: "Versioned library documentation: reduces invented APIs without pinning the agent to an old version.",
      "playwright-mcp": "A real browser with an accessibility tree, instead of HTML guessed from a URL.",
      "github-mcp-server": "Issues, pull requests and code in the agent's context, with the token and scopes you choose.",
      "chrome-devtools-mcp": "Console, network and performance observable by the agent, useful for debugging instead of imagining.",
    },
  },
  vscode: {
    title: "Best VS Code extensions",
    kicker: "Editor",
    intro:
      "Few extensions, chosen because they solve a recurring problem without duplicating what the editor already does.",
    criteria:
      "Active maintenance, recognisable author and daily gain; no extension just to change colours or duplicate Git.",
    picks: {
      gitlens: "Shows who changed each line and why, without leaving the file; the free tier covers the essentials.",
      "error-lens": "Errors and warnings next to the right line, shortening the loop between writing and fixing.",
      "docker-vs-code": "Manage containers and images in the editor, avoiding switching between terminal and GUI.",
      "tailwind-css-intellisense": "Class autocomplete and preview reduce trial and error in Tailwind projects.",
      "vitest-vs-code": "Run and debug tests in the editor, with results tied to the file and line.",
    },
  },
  "open-source": {
    title: "Best open-source alternatives",
    kicker: "No lock-in",
    intro: "Real substitutes for proprietary tools, with a visible licence and a community that does not depend on one company.",
    criteria: "OSI licence, open or exportable file format, and recent repository activity.",
    picks: {
      vscodium: "A VS Code alternative without telemetry; official marketplace extensions still work.",
      penpot: "A Figma alternative with open files and the option to self-host.",
      excalidraw: "Fast diagrams with open export; replaces paid whiteboards for the essentials.",
      opencode: "An open-source coding agent for people who want to inspect and change its behaviour.",
      coolify: "A self-hosted alternative to deployment platforms, without tying the app to a vendor.",
    },
  },
  design: {
    title: "Best design tools",
    kicker: "Interfaces",
    intro: "Tools for deciding, not decorating: colour with a job, motion with physics and prototypes you can test.",
    criteria:
      "Solves a concrete design decision (palette, icon, motion, prototype) and does not require a course to start.",
    picks: {
      figma: "The common ground for collaborating with designers; the free plan is enough for personal projects.",
      penpot: "The open-source option when you need file freedom and self-hosting.",
      "radix-colors": "Palettes with semantic steps and considered contrast, instead of colours picked by eye.",
      "motion-primitives": "Accessible animation patterns in React that you can read and adapt, not a black box.",
      spline: "3D scenes in the browser to prototype depth without a modelling pipeline.",
    },
  },
  modestos: {
    title: "Best tools for modest computers",
    kicker: "Low resources",
    intro:
      "Choices that stay usable with 8 GB of RAM and integrated graphics. The criterion is consumption, not popularity.",
    criteria: "Fast start, native binary or light interface, and no dedicated GPU requirement for the main workflow.",
    picks: {
      zed: "A native Rust editor with fast startup and editing; AI features are optional.",
      helix: "A modal editor with LSP built in and no mandatory plugins to work.",
      alacritty: "A GPU-accelerated terminal with low consumption and simple configuration.",
      sqlite: "A database with no server process — zero idle memory for small projects.",
      "sublime-text": "A light, stable editor for over a decade; the licence is paid, but the trial does not expire.",
    },
  },
  iniciantes: {
    title: "Best tools for beginners",
    kicker: "First steps",
    intro:
      "Learning to code is easier when the tool does not hide the error or demand configuration before the first result.",
    criteria:
      "Explains errors in understandable language, does not require a card and lets you learn without installing an entire ecosystem.",
    picks: {
      freecodecamp: "A practical, free curriculum with exercises checked in the browser.",
      "mdn-learn": "The web's official reference explained for beginners, without shortcuts that create bad habits.",
      exercism: "Exercises with optional human review and feedback on the code, not just the result.",
      "roadmap-sh": "Visual roadmaps to see what comes next without buying a course.",
      "github-desktop": "Git with a GUI for the first commits, without memorising commands before understanding the concept.",
    },
  },
};

/** Missing English copy is a bug, not something to paper over at runtime. */
export function collectionFor(collection: Collection, locale: Locale): Collection {
  if (locale === "pt") return collection;
  const translation = COLLECTION_EN[collection.id];
  if (!translation) throw new Error(`Missing English collection: ${collection.id}`);
  return {
    ...collection,
    title: translation.title,
    kicker: translation.kicker,
    intro: translation.intro,
    criteria: translation.criteria,
    picks: collection.picks.map((pick) => {
      const reason = translation.picks[pick.slug];
      if (!reason) throw new Error(`Missing English collection pick ${pick.slug} in ${collection.id}`);
      return { ...pick, reason };
    }),
  };
}
