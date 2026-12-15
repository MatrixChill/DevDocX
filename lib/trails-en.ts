/**
 * English edition of the guided trails. Resource slugs and step order are
 * preserved from lib/trails.ts and validated by tests/trails-en.test.ts.
 */

export type TrailTranslation = {
  title: string;
  kicker: string;
  summary: string;
  audience: string;
  outcome: string;
  steps: { title: string; body: string }[];
};

export const TRAIL_EN: Record<string, TrailTranslation> = {
  "primeira-semana": {
    "title": "Your first week programming",
    "kicker": "Fundamentals",
    "summary": "Editor, terminal, Git and a first published project. No choosing ten tools before writing code.",
    "audience": "You've never programmed or you're starting over.",
    "outcome": "An environment that opens, a repository with history and a simple website up and running.",
    "steps": [
      {
        "title": "Install an editor and nothing more",
        "body": "Choose an editor and use it for a week. Switching editors is the most common waste of time for beginners: the gain is in learning shortcuts and debugging, not in collecting themes."
      },
      {
        "title": "Learn the minimal terminal",
        "body": "You need to know how to navigate (cd), list (ls), create folders and run a command. That's all. A modern terminal gives you tabs, profiles and readability without changing what you type."
      },
      {
        "title": "Git from the first file",
        "body": "Create a habit of small commits and messages that explain why. A graphical client helps at the beginning; the command line is there for when you need to solve something."
      },
      {
        "title": "A project, published",
        "body": "Make a static page and publish it. The objective is not the website: it is to complete the write → version → publish cycle, so that the rest stops being abstract."
      }
    ]
  },
  "frontend-primeiro-site": {
    "title": "From scratch to your first frontend website",
    "kicker": "Frontend",
    "summary": "HTML, CSS, TypeScript and a framework without skipping steps. Accessible components included.",
    "audience": "You know how to use the computer; You haven't built interfaces yet.",
    "outcome": "A responsive landing page, with reusable and deployable components.",
    "steps": [
      {
        "title": "The base that no one should skip",
        "body": "Modern CSS solves layout with grid and flex, color with tokens and typography with variables. A framework doesn't replace this — it just organizes it."
      },
      {
        "title": "React and the idea of components",
        "body": "Start with React to think about components and state. If you need routes and rendering on the server, then switch to Next.js — not on the first day."
      },
      {
        "title": "Components you don't reinvent",
        "body": "shadcn/ui gives you code in your repository; Radix solves accessible behavior. Preferring composition over opaque packages saves months."
      },
      {
        "title": "Movement with discretion",
        "body": "A well-placed transition communicates hierarchy; ten animations are distracting. Respects prefers-reduced-motion from the start."
      },
      {
        "title": "Publish and measure",
        "body": "Continuous deployment and a real measurement of Core Web Vitals. Without numbers, “it’s fast” is an opinion."
      }
    ]
  },
  "csharp-do-zero": {
    "title": "C# and .NET without broken environment",
    "kicker": "C# / .NET",
    "summary": "SDK, IDE, web framework and tests. The path that avoids installations in the middle.",
    "audience": "Who will work with C# on Windows, macOS or Linux.",
    "outcome": "A minimal API to run locally and tests to pass.",
    "steps": [
      {
        "title": "One SDK, all included",
        "body": "The .NET SDK brings runtime, CLI and templates. Installing “something else” at the beginning often creates version conflicts."
      },
      {
        "title": "Choose the IDE for the system",
        "body": "Visual Studio is the complete Windows experience; Rider is the best option for the remaining systems. VS Code with C# Dev Kit is for small projects."
      },
      {
        "title": "A minimal API",
        "body": "ASP.NET Core lets you start with just a few files and grow without rewriting. Adds Swagger to make the contract visible."
      },
      {
        "title": "Tests before growing",
        "body": "xUnit is a testing project from the beginning. Without testing, each refactor becomes a gamble."
      }
    ]
  },
  "python-primeiro-servico": {
    "title": "Python: from script to service",
    "kicker": "Python",
    "summary": "Reproducible environment, typing, API and a local model — without depending on the cloud.",
    "audience": "You've written scripts and want something that others can run.",
    "outcome": "A service with fixed dependencies, validation and documented endpoint.",
    "steps": [
      {
        "title": "One manager, one lockfile",
        "body": "uv installs and resolves faster than pip and produces lockfile. This is what makes “it works on my machine” no longer an excuse."
      },
      {
        "title": "Types and validation at the border",
        "body": "Annotations help the editor; Pydantic validates what comes from the outside. They are different things and both necessary."
      },
      {
        "title": "A small API",
        "body": "FastAPI generates OpenAPI from the types. It starts with an endpoint and a test before adding the database."
      },
      {
        "title": "Local AI if you need it",
        "body": "Ollama serves models locally with OpenAI-compatible API. A local model is slower and less capable — in return, data doesn't leave the machine."
      }
    ]
  },
  "ia-no-editor": {
    "title": "AI in the editor, with control",
    "kicker": "Agents",
    "summary": "One agent, bounded context, and verification. How to use AI without handing over the repository.",
    "audience": "You already program and want to speed up without losing understanding of the code.",
    "outcome": "A configured agent, with project rules and human review before the merge.",
    "steps": [
      {
        "title": "Choose an agent and dominate them",
        "body": "Claude Code, Codex, OpenCode and Aider solve the same problem in different ways. Choose one, learn the limits and only then try another."
      },
      {
        "title": "Gives context, not giant prompt",
        "body": "An AGENTS.md with commands, conventions and what not to touch is worth more than a thousand-line prompt. Indexed documentation reduces hallucination about APIs."
      },
      {
        "title": "External tools via MCP",
        "body": "MCP connects the agent to Git, browser, database and documentation. Each server is a permission: activate only what you need."
      },
      {
        "title": "Check before trusting",
        "body": "Testing and diff review are not optional when the code has been generated. A fast agent without verification just produces errors faster."
      }
    ]
  },
  "design-para-devs": {
    "title": "Design for those who write code",
    "kicker": "Design",
    "summary": "Hierarchy, typography, color and movement — with tools that don't require a design course.",
    "audience": "Programmers who make their own interfaces.",
    "outcome": "Its own visual direction: scale, palette, icons and a base component.",
    "steps": [
      {
        "title": "Decide hierarchy before color",
        "body": "Choose a typographic scale and three text levels. Most ugly interfaces fail here, not in the palette."
      },
      {
        "title": "A palette with function",
        "body": "Semantic tokens (background, surface, line, text, accent) scale better than color names. Generates and checks contrast."
      },
      {
        "title": "Consistent icons and illustration",
        "body": "A family of icons with the same thickness and grid. Mixing styles is the detail that makes a product look amateurish."
      },
      {
        "title": "Movement and glass with limits",
        "body": "Glassmorphism works when there is something underneath and enough contrast. Test with real text and on a small screen before generalizing."
      }
    ]
  },
  "stack-gratuita": {
    "title": "A full stack without paying anything",
    "kicker": "Zero budget",
    "summary": "Editor, database, hosting and design with real free plans and declared limits.",
    "audience": "Personal projects, portfolios and first releases.",
    "outcome": "A product published without a credit card and without mandatory paid dependencies.",
    "steps": [
      {
        "title": "Location first",
        "body": "Develops with Postgres or local SQLite. Managed services come in when there are users, not before."
      },
      {
        "title": "Free tier hosting",
        "body": "Vercel, Netlify, and Cloudflare have true free plans — read the traffic and execution limits before assuming they arrive."
      },
      {
        "title": "Managed backend if you need it",
        "body": "Supabase gives Postgres, authentication, and storage with a free tier. Neon separates database from hosting."
      },
      {
        "title": "Design and diagrams",
        "body": "Figma on the free plan and Excalidraw for diagrams. For a portfolio, this is enough."
      }
    ]
  },
  "seguranca-essencial": {
    "title": "Essential security for publishers",
    "kicker": "Security",
    "summary": "Credentials, dependencies, and secrets. The minimum defensible before exposing a service.",
    "audience": "Anyone who maintains their own service or works with other people’s data.",
    "outcome": "Managed passwords, off-repository secrets, and CI checks.",
    "steps": [
      {
        "title": "A password manager",
        "body": "Bitwarden or KeePassXC, with 2FA. This is the only change that has an immediate impact on almost all realistic attacks."
      },
      {
        "title": "Secrets outside of Git",
        "body": "Gitleaks in the pre-commit hook and CI. A committed key should be considered compromised, even after it is deleted."
      },
      {
        "title": "Dependencies and static analysis",
        "body": "npm audit solves little on its own; Semgrep and Sonar find dangerous patterns in your code. Both on the IC, not just on the machine."
      },
      {
        "title": "Network that belongs to you",
        "body": "Wireshark and Nmap to audit only your infrastructure or with written authorization. Other than that, it's intrusion."
      }
    ]
  },
  "skills-com-qualidade": {
    "title": "Adopt skills without filling the agent with garbage",
    "kicker": "Agents",
    "summary": "Four skills with demonstrable origin and usefulness, and a method to reject the rest. Less is more when each statement is put into context.",
    "audience": "Anyone who already uses an agent and wants to improve the method without installing an entire marketplace.",
    "outcome": "A skill chosen with evidence, installed on an agent, tested in a disposable repository and reverted if it brings no gain.",
    "steps": [
      {
        "title": "Start with discovery, not collection",
        "body": "The problem isn't a lack of skills: it's choosing between thousands. Use discovery to find what already exists and read the description before installing. A skill that does not describe when it should be used will not be chosen by the agent."
      },
      {
        "title": "Interrogate the method before the code",
        "body": "Prefer skills that change what happens before writing: planning, asking questions, defining criteria. They are cheaper to evaluate because the result is observable in a conversation, not in a huge diff."
      },
      {
        "title": "A domain skill, with an identifiable author",
        "body": "For design, choose those who have published practice and concrete critique and audit commands. Avoid collections of rules without an author, without a license and without examples of the results."
      },
      {
        "title": "Prove before you believe",
        "body": "Installs to a disposable repository, with step-by-step approval, and requires command output before accepting conclusions. If the skill doesn't change any decision, remove it: wasted context is lost quality."
      }
    ]
  },
  "web-html-css-js": {
    "title": "HTML, CSS and JavaScript without shortcuts",
    "kicker": "Web",
    "summary": "The basis that explains why a page works: semantic structure, layout that doesn't break and JavaScript that reacts without a framework.",
    "audience": "Anyone who has seen HTML but never built an entire page themselves.",
    "outcome": "A responsive page, with a validated form, published and without framework dependencies.",
    "steps": [
      {
        "title": "Structure before style",
        "body": "It starts with semantic elements (header, main, nav, footer), an h1 title per page and forms with an associated label. HTML should make sense without CSS: if it doesn't, the problem isn't visual."
      },
      {
        "title": "Layout with one rule, not ten",
        "body": "Learn flex for one dimension and grid for two. Use rem for spacing and typography, and test at 375 px before adding breakpoints — most layouts break because they were only drawn at 1440 px."
      },
      {
        "title": "JavaScript for the behavior you see",
        "body": "Manipulate the DOM with addEventListener, store state in variables and avoid innerHTML with user data. A form that validates and shows an error is enough to prove that you understand events, functions and DOM."
      },
      {
        "title": "Publish without build",
        "body": "A folder with index.html, style.css and script.js is published on any static hosting. Publish early: a real URL exposes broken relative paths that file:// hides."
      }
    ]
  },
  "typescript-progressivo": {
    "title": "Progressive TypeScript, without rewriting everything",
    "kicker": "Types",
    "summary": "Types where there is a boundary, inference where it reaches, and a tsconfig that catches real errors instead of hiding them.",
    "audience": "Anyone who already writes JavaScript and wants types without turning the project into a generics exercise.",
    "outcome": "A JavaScript project with types at boundaries, checking in CI, and zero any new.",
    "steps": [
      {
        "title": "Start with the borders",
        "body": "Types API responses, public function arguments, and states that can be null. The interior can continue to be inferred: redundant types are noise that ages poorly."
      },
      {
        "title": "A tsconfig with consequences",
        "body": "Activates strict, noUncheckedIndexedAccess and exactOptionalPropertyTypes in a new project. If the legacy doesn't compile, turn on strict little by little by folder — but don't turn it off forever."
      },
      {
        "title": "Runtime is not a compiler",
        "body": "TypeScript disappears in the build: data coming from outside remains without guarantee. Validates JSON with Zod or equivalent on input and lets the type be a consequence of the validation, not a promise."
      },
      {
        "title": "Migrate file by file",
        "body": "Rename .js to .ts, compile, fix the first error and repeat. One file per commit keeps the diff reviewable and allows you to stop at any time without leaving the project halfway."
      }
    ]
  },
  "react-next-producao": {
    "title": "React and Next.js to production",
    "kicker": "Frontend",
    "summary": "Components, state, server and borders: what changes when the application stops being a tutorial and starts having users.",
    "audience": "Anyone who already knows JavaScript and wants to build a real application with Next.js.",
    "outcome": "An application with its own components, data on the server, browser tests and deployment with preview.",
    "steps": [
      {
        "title": "Components and minimal state",
        "body": "Divide by responsibility, not by file. State that only one component uses remains in it; shared status goes up to the common ancestor. Context is for stable values, not everything."
      },
      {
        "title": "Server first on Next",
        "body": "In App Router, components are server-side by default. Mark 'use client' only where there are events, state or browser APIs, and keep the data fetching on the server so as not to send secrets or unnecessary code."
      },
      {
        "title": "Design system without reinvention",
        "body": "Tailwind resolves spacing and color consistency; shadcn/ui provides accessible components whose code is in the repository. Adjusts tokens instead of rewriting each button."
      },
      {
        "title": "Test what the user sees",
        "body": "A browser test that loads the page, fills out the form and checks the result picks up integrations that unit tests don't see. Run it against the production build before deploying."
      }
    ]
  },
  "git-github-colaboracao": {
    "title": "Git and GitHub to collaborate without fear",
    "kicker": "Versioning",
    "summary": "Small commits, short branches, diff review, and error recovery — what separates a useful history from an archive file.",
    "audience": "Anyone who has already done git init but panics about merge, rebase or reset.",
    "outcome": "A branch and pull request flow with review, CI, and the ability to undo without losing work.",
    "steps": [
      {
        "title": "One commit, one intention",
        "body": "Before committing, read git diff and git status. If the message needs “and”, it is probably two commits. `git add -p` allows you to choose parts and avoid dragging other people's changes."
      },
      {
        "title": "Short and embeddable branches",
        "body": "Creates one branch per change, integrates early, and resolves small conflicts. `git switch -c nome` and `git rebase main` maintain linear history; If rebase scares you, merge is also correct."
      },
      {
        "title": "Pull request is a technical conversation",
        "body": "Describes the problem, the decision, and how to test. An 800 line diff is not reviewed; one of 150 is. Use commit review and let CI run before asking for approval."
      },
      {
        "title": "Undo without destroying",
        "body": "`git restore` for local changes, `git revert` for already published commits, `git reset --soft` for recompose. Avoid `reset --hard` and `push --force` on shared branches."
      }
    ]
  },
  "bases-de-dados": {
    "title": "Databases: model, query, migrate",
    "kicker": "Data",
    "summary": "Relational SQL from day one, versioned migrations and the difference between saving data and saving it correctly.",
    "audience": "Anyone who builds an API and needs persistence without blindly copying an ORM.",
    "outcome": "A schema with keys, indexes and migrations, understood queries and tests against a real database.",
    "steps": [
      {
        "title": "Model on paper before SQL",
        "body": "Entities, relations and cardinality. One table per entity, explicit foreign keys and no lists within columns. If the model is not explained on a sheet, neither is the schema."
      },
      {
        "title": "Consultation with the plan ahead",
        "body": "Learn SELECT, JOIN, GROUP BY and indexes with EXPLAIN. An index speeds up readings and delays writings; measure before adding. DBeaver shows the plan without memorizing commands."
      },
      {
        "title": "Versioned migrations",
        "body": "Each schema change is an ordered, reversible file, applied by tool — not by manual SQL in production. Prisma and Drizzle do this; choose one and read the SQL it generates."
      },
      {
        "title": "Test against the real base",
        "body": "In-memory SQLite hides differences from Postgres. Use Docker or Testcontainers to upload the same version you use in production and clean up between tests."
      }
    ]
  },
  "claude-code-e-codex": {
    "title": "Claude Code and Codex: choose, configure, check",
    "kicker": "Agents",
    "summary": "Two terminal agents with different philosophies. How to give context, limit permissions and measure whether the result is good.",
    "audience": "Those who already use AI in the editor and want to switch to agents that run commands and edit files.",
    "outcome": "An agent configured with project rules, minimum permissions, and a review checklist.",
    "steps": [
      {
        "title": "Choose one and learn the limits",
        "body": "Claude Code and Codex CLI work in steps and ask for approval. OpenCode and Aider are open alternatives. Install one, run it in a disposable folder and observe what it reads before trusting it."
      },
      {
        "title": "Written context, not pasted",
        "body": "An AGENTS.md or CLAUDE.md with test commands, conventions and prohibitions is worth more than a huge prompt. Keep it short: permanent context is paid on every message."
      },
      {
        "title": "Minimum permissions",
        "body": "It starts in step approval mode. Allows reading of the repository, but confirms writes, network commands and installations. An agent with full access and no review is an operational risk."
      },
      {
        "title": "Defines what counts as done",
        "body": "Before requesting the change, write the criteria: test that passes, observable behavior, files that cannot change. Ask for the diff and run the tests yourself; the agent's response is not proof."
      }
    ]
  },
  "mcp-em-pratica": {
    "title": "MCP in practice: giving tools to the agent",
    "kicker": "Agents",
    "summary": "The protocol that connects agents to browsers, repositories and documentation. How to choose servers, test permissions and avoid context poisoning.",
    "audience": "Those who already use an agent and want them to consult real sources instead of guessing.",
    "outcome": "Two active MCP servers with justified permissions and a test that the agent uses the right tool.",
    "steps": [
      {
        "title": "One server, one permission",
        "body": "Each MCP server adds tools and risk surface. Start with one: versioned documentation with Context7 or a real browser with Playwright. Reads what the server exposes before activating."
      },
      {
        "title": "Official source or not",
        "body": "The official registry and the list maintained by the community help to find out, but the decision is the repository: author, license, open issues and last publication. An abandoned MCP is worse than none."
      },
      {
        "title": "Read permissions first",
        "body": "Prefer servers that read (issues, docs, pages) to servers that write. If you need writing, use a token with the smallest scope possible and revoke it at the end of the job."
      },
      {
        "title": "Proof that the tool was used",
        "body": "It asks for a response that is only possible with the tool — a network capture, a real issue — and confirms the origin. If the agent responds without calling the server, the diagnosis is insufficient context, not extra permission."
      }
    ]
  },
  "testar-e-depurar": {
    "title": "Test and debug without guessing",
    "kicker": "Quality",
    "summary": "One test that fails is worth more than three that pass by chance. From unit testing to the real browser, with diagnosis by DevTools.",
    "audience": "Those who already deliver code but fix bugs through trial and error.",
    "outcome": "A minimal suite with unity, integration and browser, and a method to isolate faults in minutes.",
    "steps": [
      {
        "title": "Write the test that fails",
        "body": "Before correcting, reproduce. A test that fails for the right reason proves that you understand the bug; someone who passes right away may be testing something else."
      },
      {
        "title": "Unit for logic, browser for integration",
        "body": "Tests pure functions without DOM and complete flows with Playwright. Avoid mocking everything: the more real the boundary, the more confidence the test gives — and the slower it becomes."
      },
      {
        "title": "DevTools is the debugger",
        "body": "Pause the code, inspect the network and see the console error before changing lines. React Developer Tools shows which component re-rendered and why; Chrome DevTools MCP gives the same to the agent."
      },
      {
        "title": "Load before users",
        "body": "A k6 test with 20 virtual users reveals bottlenecks that a click does not reveal. Measures p95 latency, not average, and compares with a saved baseline."
      }
    ]
  },
  "liquid-glass-e-3d": {
    "title": "Liquid Glass, animation and 3D with discretion",
    "kicker": "Design",
    "summary": "Real depth is no longer gradients: it is layering, refraction, purposeful movement, and measured graphic cost.",
    "audience": "Frontend that has already mastered CSS and wants interfaces with their own material and movement.",
    "outcome": "A component with readable glass, a light 3D effect, and a fallback for reduced motion.",
    "steps": [
      {
        "title": "Glass needs content underneath",
        "body": "backdrop-filter without something behind it is gray. Builds the background layer first, then the chromatic border, then the reflection. Checks text contrast on three different backgrounds."
      },
      {
        "title": "Movement with physics, not decoration",
        "body": "Uses spring for layout inputs and transitions; avoids animating properties that force layout. Motion and Motion Primitives give accessible patterns; React Bits is for studying, not for copying everything."
      },
      {
        "title": "3D only when adding information",
        "body": "Pure Three.js gives control; React Three Fiber integrates the scene into React. An object with parallax and light already communicates depth. Limits DPR, pauses off-screen and offers still image at reduced motion."
      },
      {
        "title": "Measure the cost before celebrating",
        "body": "Compare Lighthouse with and without the effect, and look at TBT and memory. A pretty shader that blocks the main thread is a bug. GSAP helps with timelines, but it doesn't solve heavy painting."
      }
    ]
  },
  "publicar-projetos": {
    "title": "Publish a project without surprises",
    "kicker": "Production",
    "summary": "From local build to public URL: environment variables, domain, logs, rollback and what to check before showing it to someone.",
    "audience": "Anyone who has an application running locally and needs to expose it.",
    "outcome": "A reproducible deployment, with preview, domain, basic monitoring and tested rollback.",
    "steps": [
      {
        "title": "Production Build is another program",
        "body": "Run the build and production start locally before publishing. Many errors only appear with NODE_ENV=production, minification and missing variables."
      },
      {
        "title": "Secrets in the dashboard, never in the repository",
        "body": "Configures variables on hosting and keeps .env.local outside of Git. A deploy that fails due to a missing key is better than a committed key that is valid forever."
      },
      {
        "title": "Preview before production",
        "body": "Use each branch's preview URL to test. Only promote after passing tests and a manual check of the main flows — login, form, payment if any."
      },
      {
        "title": "Observe and know how to go back",
        "body": "Reads logs on the first day. Defines a rollback: redeploy from previous version or previous Docker image. GitHub Actions can automate deployment, but the rollback button must be known."
      }
    ]
  },
  "video-motion": {
    "title": "Video and motion graphics without starting with the wrong software",
    "kicker": "Video",
    "summary": "Script, capture, editing, animation and export. Each tool enters when it solves a concrete part of the workflow.",
    "audience": "Anyone who wants to make a short video or animate a brand without buying a whole suite.",
    "outcome": "A video exported in a suitable preset, with captions and a static version for sharing.",
    "steps": [
      {
        "title": "Write before recording",
        "body": "A 60-second script saves hours of editing. Define the message, the shot for each scene and what the viewer should do at the end."
      },
      {
        "title": "Editing and colour in one place",
        "body": "DaVinci Resolve covers editing, colour and audio in the free version. Cut first, then correct colour, then mix sound. Do not do all three at once."
      },
      {
        "title": "Programmatic motion when it repeats",
        "body": "Remotion and Motion Canvas treat video as code: useful for templates, captions and variations. For a one-off piece, a visual editor is faster."
      },
      {
        "title": "Export for the real destination",
        "body": "A high-quality master and a light web file are not the same export. Check captions, runtime and audio before publishing."
      }
    ]
  },
  "creative-coding-shaders": {
    "title": "Creative coding: from canvas to shader",
    "kicker": "Creative coding",
    "summary": "Generative drawing, particles, physics and shaders with a progression that keeps the browser responsive.",
    "audience": "People who already code and want to use code to create image and motion.",
    "outcome": "An interactive scene with controls, a DPR cap and a static fallback.",
    "steps": [
      {
        "title": "Start in 2D",
        "body": "p5.js and PixiJS give immediate feedback without the complexity of a 3D scene. Draw shapes, react to the pointer and measure frame time before adding layers."
      },
      {
        "title": "Depth with purpose",
        "body": "Three.js organises scene, camera and materials. A plane with parallax already communicates depth; you do not need a detailed model to prove the idea."
      },
      {
        "title": "Shaders are per-pixel maths",
        "body": "The Book of Shaders teaches the fragment shader in parts. ShaderToy is a laboratory, not a library: study the technique and rewrite it in your context."
      },
      {
        "title": "Graphics budget",
        "body": "Cap DPR, pause off-screen, reduce particles on mobile and offer a still image. An effect that heats the laptop is not a good effect."
      }
    ]
  },
  "automacao-local": {
    "title": "Automate tasks without becoming dependent on a service",
    "kicker": "Automation",
    "summary": "Local flows and integrations: start manually, measure what fails and only then automate.",
    "audience": "Anyone who repeats tasks between applications and wants less manual work while keeping control of the data.",
    "outcome": "A documented flow with logs, a handled failure and a manual alternative.",
    "steps": [
      {
        "title": "Do the flow by hand once",
        "body": "Write down the steps, the inputs and the expected result. Automation without this map hides errors instead of solving them."
      },
      {
        "title": "Choose where the data may live",
        "body": "n8n can run on your machine; Zapier is managed. The decision is about data and maintenance, not only the number of connectors."
      },
      {
        "title": "Automate the physical world carefully",
        "body": "Home Assistant runs locally and integrates devices. Test automations with a failure condition and keep a manual control."
      },
      {
        "title": "Observe before trusting",
        "body": "Log every run, what went in and what failed. A flow without history is a black box; define a failure notification and a manual fallback."
      }
    ]
  }
};
