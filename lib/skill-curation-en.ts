/**
 * English edition of the editorial layer of /skills. The Portuguese source
 * stays in lib/skill-curation.ts; this map is reviewed and versioned, and a
 * missing entry is a test failure rather than a silent fallback.
 */

export const SECTION_EN: Record<string, { title: string; blurb: string }> = {
  essenciais: {
    title: "Essential skills",
    blurb:
      "The core that changes how you work: plan before writing, test first and verify before claiming completion.",
  },
  populares: {
    title: "Most popular",
    blurb:
      "Only entries with installs counted on skills.sh, with source and date. It is not a measure of quality, nor of unique people.",
  },
  recomendadas: {
    title: "Recommended by DevDocX",
    blurb:
      "An editorial choice with a written justification. It can include skills with few installs and excludes popular skills we have not reviewed with confidence.",
  },
  oficiais: {
    title: "Official skills",
    blurb:
      "Maintained by the company or foundation responsible for the product the skill covers. That reduces the risk of outdated instructions; it does not remove it.",
  },
  design: {
    title: "Best for design",
    blurb:
      "Visual direction, critique and interface review. We prefer skills that require observing the real page instead of describing taste.",
  },
  programacao: {
    title: "Best for programming",
    blurb:
      "Engineering flow: diagnosis, plans, refactor, review and handoff. Small, composable skills, not mandatory frameworks.",
  },
  "claude-code": {
    title: "Best for Claude Code",
    blurb:
      "Declared Claude Code compatibility and installation by plugin or skills folder. Always confirm the command in the official documentation.",
  },
  codex: {
    title: "Best for Codex",
    blurb:
      "Skills with documented Codex support (CLI or app), including those that use $name instead of /name.",
  },
  "testes-seguranca": {
    title: "Best for testing and security",
    blurb:
      "Verification, root-cause analysis and defensive auditing. Security only on code and infrastructure you own or that authorised the review.",
  },
  destaque: {
    title: "Featured skills",
    blurb: "The short DevDocX selection: what we would install first on a new project, with the reason in one sentence.",
  },
};

const BASIS_EN: Record<string, string> = {
  mista: "mixed",
  "popularidade medida": "measured popularity",
  "recomendação editorial": "editorial recommendation",
  "origem oficial": "official origin",
};

export function basisFor(basis: string, locale: "pt" | "en"): string {
  return locale === "en" ? BASIS_EN[basis] ?? basis : basis;
}

export const RATIONALE_EN: Record<string, string> = {
  "find-skills-vercel":
    "Looks for a skill that is installed or published instead of inventing a solution. It is the natural entry into the ecosystem and works with any agent compatible with the official CLI.",
  "frontend-design-anthropic":
    "The official reference for visual direction. Its value is forcing type, colour and composition decisions instead of generating another generic layout.",
  "skill-creator-anthropic":
    "Teaches the format instead of imitating it: frontmatter, an actionable description and criteria for the agent to choose the skill. Required reading for anyone writing their own.",
  "webapp-testing-anthropic":
    "Tests local applications with Playwright and returns observable evidence. Official, and small enough to read before enabling.",
  "mcp-builder-anthropic":
    "Guides the construction of MCP servers with a focus on well-described tools and minimal permissions — the part usually done in a hurry.",
  "grill-me-matt-pocock":
    "Interrogates the plan before any code exists. It solves the most expensive problem in agent work: confidently implementing the wrong idea.",
  "tdd-matt-pocock":
    "Red-green-refactor with a test that fails first. Short, verifiable instructions without framework ceremony.",
  "handoff-matt-pocock":
    "Summarises the real state of the work so another agent can continue. Useful when a session ends mid-task, without dumping the whole history into context.",
  "improve-codebase-architecture-matt-pocock":
    "Finds structural improvements and produces a report instead of refactoring everything at once. The format forces priorities and keeps the diff reviewable.",
  "diagnosing-bugs-matt-pocock":
    "A diagnosis cycle before the fix. It avoids the pattern of changing five things and calling it debugging.",
  "teach-matt-pocock":
    "Explains a concept inside the real project, with examples from its own code. Learning without leaving the context that matters.",
  "brainstorming-superpowers":
    "Forces exploration of the problem and a design document before code. It is the piece that stops the agent jumping to the solution.",
  "writing-plans-superpowers":
    "Turns a specification into small tasks with named files and tests. Plans another agent can execute without guessing.",
  "systematic-debugging-superpowers":
    "Staged debugging with explicit hypotheses and proof before the fix. Complements, without duplicating, the Matt Pocock diagnosis set.",
  "verification-before-completion-superpowers":
    "Forbids success claims without fresh command output. It is the skill that most directly fights optimistic agent reports.",
  "requesting-code-review-superpowers":
    "Reviews against the plan, not personal taste. Returns actionable findings with severity and location.",
  impeccable:
    "Design vocabulary with concrete commands (critique, audit, polish, harden) and a generic-pattern detector. Apache-2.0 licence and active maintenance.",
  "ui-ux-pro-max-skill-comunidade":
    "A base of styles, palettes and UX rules to choose a direction quickly. Popular and MIT, but the paid edition and sheer volume of rules demand critical reading.",
  "emil-design-engineering-emil-kowalski":
    "Animation and interface decisions from real experience at Vercel and Linear. We prefer this skill to rule collections with no identifiable author.",
  "web-design-guidelines-vercel":
    "Interface auditing with verifiable criteria, maintained by Vercel. It has no install count of its own, so it sits in the editorial selection rather than “most popular”.",
  "figma-implement-design-figma":
    "Implements a Figma design with access to the real file, instead of guessing from a screenshot. Official and specific.",
  "figma-generate-design-figma":
    "Generates Figma designs from requirements. It complements implementation; it does not replace human review of hierarchy and content.",
  "remotion-best-practices-remotion":
    "Video in React following Remotion's conventions. Popular and maintained by the project itself; the repository declares no per-skill licence, so the record does not claim one.",
  "react-best-practices-vercel":
    "React and Next.js performance rules maintained by Vercel, focused on render cost and server/client boundaries. Applicable without adopting the platform.",
  "next-best-practices-vercel":
    "Conventions for the current Next.js. Useful precisely because this version introduced changes models still repeat incorrectly.",
  "composition-patterns-vercel":
    "Reusable component APIs without dozens of boolean props. Concrete instructions independent of a specific design system.",
  "react-view-transitions-vercel":
    "Native transitions with the React API, including shared names and fallback. We prefer this to page animations built on heavy JavaScript.",
  "code-review-and-quality-addy-osmani":
    "Five-axis review with explicit criteria. Complements the Superpowers review with a broader quality grid.",
  "agent-browser-vercel":
    "Gives the agent a CLI-controllable browser with observable state. It solves visual verification without manual screenshots, but requires step-by-step approval on authenticated sites.",
  "audit-context-building-trail-of-bits":
    "Builds function-by-function audit context before looking for flaws. A method from a security company with published practice; CC-BY-SA-4.0 licence.",
  "differential-review-trail-of-bits":
    "Reviews only the diff and its blast radius, watching for security regressions. Appropriate for pull requests rather than full audits.",
  "constant-time-analysis-trail-of-bits":
    "Analyses timing leaks in cryptographic code. Narrow, but with precise instructions and a credible origin — exactly the kind of skill that justifies the catalogue.",
  "ask-questions-if-underspecified-trail-of-bits":
    "Asks before assuming when a request is ambiguous. Small, tool-independent and useful in any agent.",
  "sentry-code-review-sentry":
    "Connects code review to real Sentry errors and traces. Only makes sense with Sentry configured, and the record says so.",
  "web-quality-audit-chrome":
    "Web quality auditing aligned with Chrome documentation. Covers performance, accessibility and SEO without promising scores.",
  "performance-chrome":
    "A performance diagnosis method based on Chrome tools. We prefer this to lists of “optimisations” without measurement.",
  "accessibility-chrome":
    "Accessibility auditing with the Chrome DevTools model. Complements automated tests, which alone cannot prove conformance.",
  "cloudflare-cloudflare":
    "The official Cloudflare platform reference, from Workers to storage. Broad on purpose; read only the part the project uses.",
  "workers-best-practices-cloudflare":
    "Reviews Worker code against production conventions and `wrangler.jsonc`. More focused and useful than the general platform skill.",
};

export function rationaleFor(slug: string, locale: "pt" | "en"): string | undefined {
  if (locale === "pt") return undefined;
  return RATIONALE_EN[slug];
}

/** Same magnitude conventions as lib/skill-curation.ts, with English units. */
export function formatInstallsFor(value: number, locale: "pt" | "en", fallback: (value: number) => string): string {
  if (locale === "pt") return fallback(value);
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export const POPULARITY_METHOD_EN =
  "skills.sh counts installs made through its CLI. It does not count plugin-marketplace installs and does not represent unique people.";

export const IMPORTED_REVIEW_NOTE_EN =
  "Imported from a collection. The SKILL.md was not individually reviewed by DevDocX, so it does not appear in the selection and receives no install count.";

export const EXCLUSION_EN: Record<string, { finding: string; action: string }> = {
  "skills-comunidade": {
    finding:
      "The row points to coderabbitai/skills and describes code-review and pull-request autofix flows. The generic name comes from the source list, not from a missing author or missing instructions.",
    action: "Keep. The record now names CodeRabbit, so the generic name is no longer a question about origin.",
  },
  "eskill-comunidade": {
    finding:
      "hedalab/eskill describes a meta-skill for writing spec-compatible SKILL.md files, with a validator, an evaluation loop and a numbered-file pipeline. The description exists and is specific.",
    action: "Keep. It is a candidate for individual review and promotion, precisely because it teaches the format instead of imitating it.",
  },
  "terraform-skill-comunidade": {
    finding:
      "The five catalogued official HashiCorp skills cover provider development (Plugin Framework, acceptance tests, actions). This one covers usage patterns — modules, state, CI/CD and OpenTofu — a different job.",
    action: "Keep. The overlap is thematic, not functional; the official alternative does not replace this skill.",
  },
  "postgres-comunidade": {
    finding:
      "The row describes running read-only SQL queries. The Supabase and Neon skills are guidance on modelling and operations, not query tools.",
    action: "Keep with a credentials warning. The real overlap is with Postgres MCP servers, not with the best-practice skills.",
  },
  "ui-skills-comunidade": {
    finding:
      "Maintained by ibelick, author of interface libraries used in production, and described as evolving constraints for building interfaces. It has its own scope, even if close to other design skills.",
    action: "Keep without automatic promotion. It only enters the selection after reading SKILL.md, to avoid duplicating the design recommendation.",
  },
  "npmscan-mcp-plugin-comunidade": {
    finding:
      "The repository is an MCP plugin that audits npm packages. It contains no skill SKILL.md: the entry was in `integrations/skills` because it came from a skills list.",
    action: "Reclassified to `integrations/mcp` in this review. It is not an exclusion and keeps its link verification.",
  },
  "kilo-kit-mcp-comunidade": {
    finding:
      "The project is an MCP runtime with an associated skills library. The entry describes the runtime and its execution gates, not an individually installable skill.",
    action: "Reclassified to `integrations/mcp` in this review. The truncated description was replaced with a complete, original sentence.",
  },
  "agent-memory-kit-comunidade": {
    finding:
      "Memory Systems describes short-term, long-term and graph memory architectures. Agent Memory Kit is an implementation with hooks, a wiki and daily synthesis. They are complementary, not duplicates.",
    action: "Keep. The difference between the two is now written on each record.",
  },
};
