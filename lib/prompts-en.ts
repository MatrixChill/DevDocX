/**
 * English edition of the prompt library. Generated from lib/prompts.ts and
 * reviewed before commit. Structure (placeholders, code, commands, headings and
 * checklists) is validated by tests/prompts-en.test.ts. Never edited by hand at
 * runtime and never fetched from a service.
 */

export type PromptTranslation = {
  title: string;
  summary: string;
  goal: string;
  when: string;
  output: string;
  variables: Record<string, { label: string; placeholder: string; options?: string[]; defaultValue?: string }>;
  template: string;
  skills: Record<string, string>;
};

import { SECURITY_PROMPT_EN } from "@/lib/prompts-security-en";
import { PROMPT_EN_038 } from "@/lib/prompts-038-en";

export const PROMPT_EN: Record<string, PromptTranslation> = {
  "refinar-interface-existente": {
    "title": "Refine an existing interface without rebuilding it",
    "summary": "Analyze the real interface, find problems with hierarchy, contrast and density, and implement small improvements with visual evidence.",
    "goal": "Raise the perceived quality of an interface that already works, without changing the product or the data model.",
    "when": "When the product is functional but appears generic, scruffy or difficult to read.",
    "output": "A focused diff, before/after captures, and a short list of what changed and why.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "ecras": {
        "label": "Screens to review",
        "placeholder": "e.g.: /, /explore, /resources/[slug]"
      },
      "referencias": {
        "label": "Visual references",
        "placeholder": "Links or product names"
      }
    },
    "template": "# Interface refinement — {{projeto}}\n\n## Context\nYou work on the {{projeto}} project, with {{stack}}. The interface is already functional: I don't want a reconstruction, I want a careful refinement.\n\n## Objective\n{{objetivo}} on screens: {{ecras}}.\n\n## Restrictions\n- {{restricoes}}\n- Preserve existing routes, data, states and functionalities.\n- Do not introduce new libraries without justifying the cost.\n- Keep the light and dark theme coherent.\n\n## Method\n1. Open the application in a real browser and look at each screen at 390, 768 and 1440 px.\n2. List a maximum of 8 concrete problems, ordered by impact: hierarchy, contrast, alignment, density, microcopy, focus.\n3. For each problem, indicate the cause (token, spacing, weight, color) and the minimum correction.\n4. Apply fixes in small steps, starting with shared tokens.\n5. Use principles of containment: one accent per view, one primary action per block, space before color.\n6. Compare with {{referencias}} references, without copying layouts.\n\n## Acceptance criteria\n- [ ] No functionality removed; keyboard navigation intact.\n- [ ] Contrast AA in body text on both themes.\n- [ ] No horizontal overflow at 320 px.\n- [ ] Before/after captures show the same view and the same data state.\n\n## Deliverables\n- Diff with short comments per change.\n- Table: problem → correction → proof (capture, measurement or test).\n- List of what remains to be done and why.",
    "skills": {
      "Impeccable": "hierarchy, typography, density and removal of generic patterns",
      "Apple Design Principles": "clarity, containment and progressive disclosure",
      "Playwright": "real captures and measurements"
    }
  },
  "website-produto-identidade": {
    "title": "Build a product website with its own identity",
    "summary": "From intention to first deployment: structure, typography, contained movement and verifiable acceptance criteria.",
    "goal": "Create a landing page that explains the product in a few seconds and doesn't look like a template.",
    "when": "When you need to present a product, service or portfolio with editorial quality.",
    "output": "A responsive, accessible and publishable page, with justified decisions.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "publico": {
        "label": "Public",
        "placeholder": "Who has to understand the page"
      },
      "tom": {
        "label": "Visual tone",
        "placeholder": "e.g.: dark editorial with green signal"
      }
    },
    "template": "# Product website — {{projeto}}\n\n## Context\n{{projeto}} needs a page that introduces the product to {{publico}}, using {{stack}}.\n\n## Objective\n{{objetivo}}. The page must respond in 5 seconds: what it is, who it is for, what the next step is.\n\n## Restrictions\n- {{restricoes}}\n- No invented data: no reviews, counters or fictitious customer logos.\n- A single chromatic accent; typography readable at 16 px on mobile.\n\n## Structure\n1. Hero: specific title (not an empty slogan), a supporting sentence, main action and real proof.\n2. Three value blocks, each with concrete example instead of adjectives.\n3. A section that shows the product (capture, demo or diagram).\n4. Objections: price, requirements, stated limitations.\n5. Final action and footer with real contacts.\n\n## Visual direction\n{{tom}}. Uses space, scale and weight for hierarchy. Movement for guidance only: entry of sections and interaction states. Respect `prefers-reduced-motion`.\n\n## Acceptance criteria\n- [ ] Works at 320, 390, 768 and 1440 px without horizontal scrolling.\n- [ ] AA contrast, visible focus, full keyboard navigation.\n- [ ] LCP below 2.5 s on average connection (measure, don't estimate).\n- [ ] No decorative images without suitable alternative text or `alt=\"\"`.\n\n## Deliverables\nImplemented page, captures, Lighthouse/axe results and a note with the decisions you made.",
    "skills": {
      "Frontend Design": "visual direction and execution",
      "Impeccable": "final polishing"
    }
  },
  "liquid-glass-controlado": {
    "title": "Implement Liquid Glass on the web, with limits",
    "summary": "Glass with refraction, thickness and specular shine — and an honest fallback when the browser doesn't cooperate.",
    "goal": "Create readable glass surfaces that don't rely on distortion to function.",
    "when": "When you want glass as an interface material, not as decoration over text.",
    "output": "A glass component with levels, fallback and testing on different backgrounds.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "niveis": {
        "label": "Material Levels",
        "placeholder": "e.g.: content, control, highlighting"
      },
      "fundos": {
        "label": "Funds to test",
        "placeholder": "e.g. image, gradient, dense text"
      }
    },
    "template": "# Controlled Liquid Glass — {{projeto}}\n\n## Context\n{{projeto}} uses {{stack}}. I want glass as a material, with optical depth, not as `blur` applied to everything.\n\n## Objective\n{{objetivo}}, with three levels: {{niveis}}.\n\n## What does \"glass\" mean here\n- Translucent body with its own tone (not pure white).\n- Rim with gradient and thickness; specular reflex that responds to the position of the pointer.\n- Clear separation between surface, content and control.\n- Refraction limited to the edges; the text is never distorted.\n\n## Restrictions\n- {{restricoes}}\n- Don't describe this as Apple's native Liquid Glass: it's a web approach.\n- `backdrop-filter` has a cost; Set a budget and measure it.\n- Provide a reduced mode that maintains readability without filters.\n\n## Implementation\n1. Reusable component with `quality` property (high, medium, low).\n2. High: SVG filter with `feTurbulence` + `feDisplacementMap` in the rim; brightness with updated CSS variables in `pointermove`.\n3. Medium: gradient rim, no filter.\n4. Low/reduced: almost solid background, without blur or animation.\n5. Test with backgrounds: {{fundos}}.\n\n## Acceptance criteria\n- [ ] AA contrast text and icons on all tested backgrounds.\n- [ ] No noticeable frame drops when scrolling on a modest machine.\n- [ ] Visible and usable fallback without `backdrop-filter`.\n- [ ] Captures from the three levels on the three backgrounds.\n\n## Deliverables\nComponent, demo page, screenshots and a support table per engine (Chromium, Firefox, WebKit).",
    "skills": {
      "Liquid Glass Web": "optical techniques and limits",
      "Apple Materials": "material principles, without imitating the native"
    }
  },
  "componente-react-acessivel": {
    "title": "Create an accessible React component from scratch",
    "summary": "Behavior before styling: keyboard, focus, ARIA, and states — then appearance.",
    "goal": "Deliver a reusable component that works with keyboard and screen readers.",
    "when": "When you need a combobox, dialog, tabs or menu that you can't import from a library.",
    "output": "Typed, tested and documented component with usage examples.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "componente": {
        "label": "Component",
        "placeholder": "e.g.: combobox with search"
      },
      "padrao": {
        "label": "ARIA Standard",
        "placeholder": "e.g.: combobox, dialog, tabs",
        "options": [
          "combobox",
          "dialogue",
          "tabs",
          "menu",
          "switch"
        ]
      }
    },
    "template": "# Accessible component — {{componente}}\n\n## Context\n{{projeto}} ({{stack}}) needs {{componente}} without adding a full UI dependency.\n\n## Objective\n{{objetivo}}, following the ARIA `{{padrao}}` standard.\n\n## Behavioral requirements\n- Keyboard: arrows, Home/End, Enter, Escape when applicable.\n- Visible and predictable focus; never hide the focus behind an overlay.\n- IDs linked with `aria-controls`/`aria-activedescendant` when the pattern requires it.\n- States: normal, hover, focus, active, selected, disabled, loading, error.\n- Support text for screen readers, not just color.\n\n## Restrictions\n- {{restricoes}}\n- No `div` clickable when there is a semantic element.\n- No `aria-label` replacing visible text.\n\n## Acceptance criteria\n- [ ] Test with keyboard only, from the first to the last control.\n- [ ] axe no critical violations on example page.\n- [ ] Unit test to open, filter, select and cancel.\n- [ ] Works at 320 px and zooms at 200%.\n\n## Deliverables\nCode, tests, usage examples and a note with accessibility decisions.",
    "skills": {
      "React Best Practices": "state, effects and composition",
      "WCAG 2.2": "applicable criteria"
    }
  },
  "api-tipos-erros": {
    "title": "Design an API with honest types and errors",
    "summary": "Explicit contracts, validation at the border, machine-readable errors, and limits on abuse.",
    "goal": "A small API that another client can consume without guessing.",
    "when": "When you are going to expose endpoints to a frontend, an agent or a third party.",
    "output": "Contract, implementation, testing and request/response examples.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "recursos": {
        "label": "Features",
        "placeholder": "e.g.: projects, members, files"
      },
      "auth": {
        "label": "Authentication",
        "placeholder": "e.g.: session per cookie, token"
      }
    },
    "template": "# API — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}) needs endpoints for {{recursos}}.\n\n## Objective\n{{objetivo}}. The API must be predictable for those who consume it.\n\n## Contract\nFor each endpoint: method, path, authentication ({{auth}}), body, 2xx/4xx/5xx responses and real example.\n\n## Rules\n- Validation at the border with a schema; the rest of the code receives already validated types.\n- Errors in the format `{ error, message, details? }` with stable codes.\n- Never return stack traces, SQL or secrets.\n- Pagination with maximum limit; reject limits above the maximum.\n- Writing operations verify origin and authorization; Never rely on client-sent IDs to decide ownership.\n- Rate limits declared and enforced on the server.\n\n## Restrictions\n- {{restricoes}}\n\n## Acceptance criteria\n- [ ] Tests for happy path, validation and authorization denied.\n- [ ] No endpoint returns 200 with an error body.\n- [ ] Measured response times; no N+1 evident.\n- [ ] Documentation with copyable examples.\n\n## Deliverables\nContract, implementation, testing and a note of limitations (which is not yet transactional, for example).",
    "skills": {
      "Security Review": "borders and authorization",
      "Source-Driven Development": "check official documentation"
    }
  },
  "mvp-fullstack": {
    "title": "Build a full stack MVP in vertical slices",
    "summary": "Complete end-to-end functionality before generalizing; authentication and data only when necessary.",
    "goal": "Having something usable and verifiable in a short time, without speculative architecture.",
    "when": "When you have an idea and need to test it with real users.",
    "output": "A published vertical slice, with real data and a test path.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "fatia": {
        "label": "First slice",
        "placeholder": "e.g.: create project and list my projects"
      },
      "dados": {
        "label": "Data",
        "placeholder": "e.g.: local SQLite, managed Postgres"
      }
    },
    "template": "# Full stack MVP — {{projeto}}\n\n## Context\n{{projeto}}, {{stack}}. I want to validate the idea with the smallest possible surface.\n\n## Objective\n{{objetivo}}, starting with the slice: {{fatia}}.\n\n## Work order\n1. Minimal data model and reversible migration ({{dados}}).\n2. A validated and tested endpoint.\n3. A screen that uses this endpoint, with empty, loading and error states.\n4. Authentication only if the slice requires identity; otherwise, postpone.\n5. Deploy and verify in the published environment.\n\n## Restrictions\n- {{restricoes}}\n- No queues, distributed cache or microservices at this stage.\n- No fictitious data presented as real.\n- Secrets outside the repository; no keys on the client.\n\n## Acceptance criteria\n- [ ] Slicing works end-to-end in the published environment.\n- [ ] A second user does not see the first user's data.\n- [ ] Tests: unit in the domain, integration in the endpoint, E2E in the flow.\n- [ ] Errors visible to the user, not just on the console.\n\n## Deliverables\nCode, migration, tests, preview URL and a list of what was explicitly left out of this phase.",
    "skills": {
      "Next.js Best Practices": "server/client boundaries",
      "Playwright": "E2E flow"
    }
  },
  "app-mobile-primeiro-ecra": {
    "title": "First screen of a mobile app that doesn't look like a form",
    "summary": "Hierarchy, touch areas, keyboard and real states on a small screen.",
    "goal": "Deliver a mobile screen usable with one hand and readable in the sun.",
    "when": "When you start an app or need to fix a screen that only works in the simulator.",
    "output": "A screen implemented and tested in real sizes.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "ecra": {
        "label": "Screen",
        "placeholder": "e.g.: start with list and create action"
      },
      "plataformas": {
        "label": "Platforms",
        "placeholder": "e.g.: React Native (iOS + Android)"
      }
    },
    "template": "# Mobile screen — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}, {{plataformas}}). Screen to build: {{ecra}}.\n\n## Objective\n{{objetivo}}, with a clear primary action and the rest accessible.\n\n## Drawing rules\n- Touch areas at least 44×44 px and sufficient separation.\n- One column; no tight tables.\n- Current text at 16 px; lines up to ~70 characters.\n- Main action within reach of the thumb; separate destructive.\n- States: empty, loading, error, offline, success.\n- Virtual keyboard: content cannot be hidden behind the focused field.\n\n## Restrictions\n- {{restricoes}}\n- Respects `prefers-reduced-motion` and reduced effects mode.\n- No hidden gestures as the only way to access something essential.\n\n## Acceptance criteria\n- [ ] Tested at 320, 390 and 430 px, portrait and landscape.\n- [ ] AA contrast and visible focus.\n- [ ] No horizontal scrolling; no cut text at 200% zoom.\n- [ ] Captures empty, content and error states.\n\n## Deliverables\nImplemented screen, screenshots, accessibility note and list of product decisions.",
    "skills": {
      "Apple Design Principles": "clarity and touch areas",
      "Impeccable": "hierarchy and density"
    }
  },
  "csharp-api-minima": {
    "title": "Minimal API in C# with tests from the first endpoint",
    "summary": "Minimal API, validation, ProblemDetails errors and tests that run on the machine and on the CI.",
    "goal": "A small, observable and testable C# service, without unnecessary ceremony.",
    "when": "When are you going to build a .NET backend or learn ASP.NET Core seriously.",
    "output": ".NET project with reproducible endpoints, tests and commands.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "dominio": {
        "label": "Domain",
        "placeholder": "e.g.: stateful tasks"
      },
      "dotnet": {
        "label": ".NET version",
        "placeholder": "LTS installed"
      }
    },
    "template": "# Minimal API in C# — {{projeto}}\n\n## Context\n{{projeto}} uses .NET ({{dotnet}}) and {{stack}}. Domain: {{dominio}}.\n\n## Objective\n{{objetivo}} with as little code as possible that is still correct.\n\n## Steps\n1. Confirm `dotnet --info` and set the version with `global.json`.\n2. Create the web project and a test project.\n3. Implement a read and write endpoint with validation.\n4. Return `ProblemDetails` for errors; do not expose internal exceptions.\n5. Add structured logs with correlation IDs.\n6. Test with `WebApplicationFactory` and run `dotnet test`.\n\n## Restrictions\n- {{restricoes}}\n- No database before testing the endpoint.\n- No packages you can't justify.\n\n## Acceptance criteria\n- [ ] `dotnet build` and `dotnet test` pass on a clean machine.\n- [ ] Invalid endpoint returns 400 with useful detail, not 500.\n- [ ] Swagger/OpenAPI reflects the actual contract.\n- [ ] README with the three commands to run.\n\n## Deliverables\nCode, tests, commands, and a note about what isn't ready for production yet.",
    "skills": {
      "Source-Driven Development": "official .NET documentation"
    }
  },
  "python-servico-tipado": {
    "title": "Turn a Python script into a typed service",
    "summary": "Reproducible environment, validation, small API, and testing — without rewriting logic that already works.",
    "goal": "A service that someone else can run and trust.",
    "when": "When a script already solves the problem but is not yet usable by others.",
    "output": "Service with lockfile, types, endpoint and tests.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "script": {
        "label": "What the script does",
        "placeholder": "e.g.: reads CSV and generates report"
      },
      "gestor": {
        "label": "Dependency Manager",
        "placeholder": "eg: uv"
      }
    },
    "template": "# Python Service — {{projeto}}\n\n## Context\n{{projeto}} has a script that {{script}}. I want to expose it as a service with {{stack}}.\n\n## Objective\n{{objetivo}} without losing the current behavior.\n\n## Plan\n1. Freeze the environment with {{gestor}} and a lockfile.\n2. Separate pure (testable) logic from the HTTP boundary.\n3. Validate inputs with a typed model; return clear errors.\n4. An endpoint, a success test, and an invalid input test.\n5. Measure operation time and log without personal data.\n\n## Restrictions\n- {{restricoes}}\n- No undocumented environment variables.\n- No generic `except` hiding flaws.\n\n## Acceptance criteria\n- [ ] Reproducible installation from lockfile.\n- [ ] Tests run without a network.\n- [ ] Invalid input returns 4xx, not 500.\n- [ ] No secrets in logs or repository.\n\n## Deliverables\nCode, lockfile, tests, ordering examples and a limitations note.",
    "skills": {
      "Source-Driven Development": "official documentation",
      "Test-Driven Development": "tests before the border"
    }
  },
  "agente-regras-projeto": {
    "title": "Configure a code agent with project rules",
    "summary": "Minimal context, explicit permissions, and mandatory verification — without giving away the repository.",
    "goal": "An agent who follows royal conventions and stops when he doesn't know how.",
    "when": "When you start using Claude Code, Codex, OpenCode or Cursor in an existing repository.",
    "output": "Rules file, permission limits and a verification flow.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "agente": {
        "label": "Agent",
        "placeholder": "Claude Code, Codex, Cursor…",
        "options": [
          "Claude Code",
          "Codex",
          "Cursor",
          "OpenCode"
        ]
      },
      "proibido": {
        "label": "What the agent cannot touch",
        "placeholder": "e.g.: migrations, production, secrets"
      }
    },
    "template": "# Agent rules — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Agent: {{agente}}.\n\n## Objective\n{{objetivo}}, with enough context to work without inventing.\n\n## Mandatory rules file content\n- Actual commands: install, run, test, check types, lint.\n- Where each type of code lives (routes, components, data, tests).\n- Style and commit message conventions.\n- What to never do: {{proibido}}.\n- How to ask for confirmation when a step is destructive.\n- How to report uncertainty: \"I don't know\" is an acceptable response.\n\n## Workflow\n1. Read the relevant files before proposing changes.\n2. A short plan naming the files to touch.\n3. Small changes, one concern per step.\n4. Run the verification commands and paste the result.\n5. Final summary with what was verified and what was not.\n\n## Restrictions\n- {{restricoes}}\n- No network access to install packages without authorization.\n- No credentials in the prompt, in the repository or in logs.\n\n## Acceptance criteria\n- [ ] A new collaborator can run the project with just the rules file.\n- [ ] The agent does not change files outside the scope without asking.\n- [ ] Each task ends with revised tests and diffs.\n\n## Deliverables\nRules file, session example and permission list.",
    "skills": {
      "AGENTS.md": "persistent context",
      "Security Review": "permissions and secrets"
    }
  },
  "investigacao-tecnica": {
    "title": "Investigate a technical decision with sources",
    "summary": "Compare real alternatives, separate fact from opinion and end with a conditioned recommendation.",
    "goal": "Make a defensible decision without spending weeks reading blogs.",
    "when": "When you have to choose a library, a service or an architecture.",
    "output": "Short report with criteria, evidence, recommendation and reversal conditions.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "decisao": {
        "label": "Decision",
        "placeholder": "e.g.: database for multi-tenant"
      },
      "criterios": {
        "label": "Criteria",
        "placeholder": "e.g.: license, maintenance, bundle, accessibility"
      }
    },
    "template": "# Investigation — {{decisao}}\n\n## Context\n{{projeto}} ({{stack}}). Decision to be made: {{decisao}}.\n\n## Objective\n{{objetivo}}, with a recommendation I can defend.\n\n## Criteria\n{{criterios}}. Order them before comparing; If two criteria collide, say which one gives way.\n\n## Method\n1. Identify 3–5 real options and the primary source for each (documentation, repository, license).\n2. Record version, verification date and license. Don't assume that \"open source\" means free in your case.\n3. Compare with a table: criteria, option A/B/C, evidence, risk.\n4. Test the critical path of each option, if it is cheap (installation, minimal example).\n5. Write the recommendation and the conditions under which you would change your mind.\n\n## Restrictions\n- {{restricoes}}\n- Don't invent popularity, downloads or benchmarks. If you didn't measure it, say so.\n- Distinguish \"documented\" from \"tested by us\".\n\n## Acceptance criteria\n- [ ] Each statement has a source or is marked as an inference.\n- [ ] The recommendation indicates the cost of reversal.\n- [ ] There is an exit option if the choice fails.\n\n## Deliverables\n1–2 page report, comparison table and a minimal example of the recommended option.",
    "skills": {
      "Research": "primary sources",
      "Doubt-Driven Development": "counterarguments"
    }
  },
  "debug-sistematico": {
    "title": "Debug a bug without guessing",
    "summary": "Reproduce, reduce, form hypotheses, instrument and prove correctness with a test.",
    "goal": "Find the cause and prevent regression, not just make the symptom disappear.",
    "when": "When something fails intermittently or you've tried three fixes without success.",
    "output": "Root cause, minimal fix, regression testing and impact note.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "sintoma": {
        "label": "Symptom",
        "placeholder": "What happens and when"
      },
      "ambiente": {
        "label": "Environment",
        "placeholder": "e.g.: Node 24, Windows, Chrome"
      }
    },
    "template": "# Debugging — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}, {{ambiente}}). Symptom: {{sintoma}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Project constraints: {{restricoes}}.\n- Do not change code before reproducing the problem.\n- One hypothesis at a time; record what confirms or refutes it.\n- Prefer instrumentation to scattered prints: logs with context, breakpoints, tests.\n- Don't \"fix\" it by disabling checks or increasing timeouts without explaining why.\n\n## Method\n1. Minimum reproduction steps; frequency (always, 1 in 10).\n2. Reduce the case down to the smallest input that fails.\n3. List 3 plausible hypotheses and the cheapest test for each.\n4. Fix the cause, not the symptom.\n5. Write a test that fails before the fix and passes after.\n6. Check that nothing else has regressed.\n\n## Acceptance criteria\n- [ ] Documented reproduction and now impossible.\n- [ ] Regression testing in the repository.\n- [ ] Explanation of the cause in two sentences, without unnecessary jargon.\n\n## Deliverables\nDiff, test, root cause note and what to monitor to detect recurrence.",
    "skills": {
      "Systematic Debugging": "method and evidence",
      "Test-Driven Development": "test before fix"
    }
  },
  "revisao-de-codigo": {
    "title": "Review a diff with clear priorities",
    "summary": "Separate blockers from suggestions, point out evidence and do not rewrite the work of others.",
    "goal": "A review that improves the code without blocking due to personal preference.",
    "when": "Before merging, especially in code generated by agents.",
    "output": "Comments prioritized with severity, evidence and minimal suggestion.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "diff": {
        "label": "Scope of the diff",
        "placeholder": "e.g.: PR #42, files X and Y"
      },
      "risco": {
        "label": "Main risk",
        "placeholder": "e.g.: authentication, data migration"
      }
    },
    "template": "# Code review — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Review: {{diff}}. Main risk: {{risco}}.\n\n## Objective\n{{objetivo}}.\n\n## How to review\n1. Read the entire diff before commenting.\n2. Classify each finding: **block** (correction needed), **risk** (needs a decision), **suggestion** (optional), **praise** (when something is fine).\n3. For each block: file/line, observed behavior, why, minimum correction.\n4. Check: input validation, authorization, errors, states, accessibility, tests and migrations.\n5. Run the tests and tell the real result; Don't assume they pass.\n\n## Restrictions\n- {{restricoes}}\n- No rewriting the PR for pleasure. Prefer actionable comments.\n- Do not approve with failed tests or without knowing what has changed.\n\n## Acceptance criteria\n- [ ] Each comment has severity and justification.\n- [ ] No comment is just \"this doesn't look good to me\".\n- [ ] Final list: what prevents merge, what can wait.\n\n## Deliverables\nPrioritized review and a 5-line summary for those who won't read the diff.",
    "skills": {
      "Code Review": "multiple axes",
      "Receiving Code Review": "rigor without performativity"
    }
  },
  "auditoria-seguranca-defensiva": {
    "title": "Audit your own service's attack surface",
    "summary": "Authentication, authorization, secrets, validation, and dependencies — with explicit scope and authorization.",
    "goal": "Find and fix real weaknesses before exposing the service.",
    "when": "Before publishing, after adding accounts, or whenever you change permissions.",
    "output": "Report with severity, proof, correction and verification.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "superficie": {
        "label": "Surface",
        "placeholder": "e.g.: API, dashboard, uploads"
      },
      "autorizacao": {
        "label": "Authorization to test",
        "placeholder": "Confirm that the infrastructure is yours"
      }
    },
    "template": "# Defensive audit — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Surface: {{superficie}}. Authorization: {{autorizacao}}.\n\n## Objective\n{{objetivo}}, no destructive testing.\n\n## Scope and rules\n- Project constraints: {{restricoes}}.\n- Only own infrastructure or with written authorization. Other than that, don't test.\n- No DoS, no third-party data exfiltration, no social engineering.\n- Secrets found: revoke, do not copy to report.\n\n## Checklist\n1. Authentication: sessions, expiration, rotation, real logout.\n2. Authorization: each object checked on the server, never by client ID.\n3. Input: validation, limits, uploads, SSRF, injection.\n4. Secrets: Git history, logs, client bundle.\n5. Dependencies: known vulnerabilities and abandoned packages.\n6. Headers, CORS, cookies and CSRF.\n7. Errors: no stack traces or internal details.\n\n## Acceptance criteria\n- [ ] Each finding has severity, reproducible evidence and correction.\n- [ ] Corrections verified with a concrete test or request.\n- [ ] No production changes without human review.\n\n## Deliverables\nReport, correction diff and checklist of what remained to be checked.",
    "skills": {
      "Security Review": "threat model",
      "Defensive Security": "ethical scope"
    }
  },
  "testes-e2e-playwright": {
    "title": "Write E2E tests that are not fragile",
    "summary": "Selectors per role, real states, isolated data, and one test per risk — not one per button.",
    "goal": "A safety net that catches regressions without fail for irrelevant reasons.",
    "when": "When the main flows already exist and you need to protect them.",
    "output": "E2E suite with test server, fixtures and report.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "fluxos": {
        "label": "Critical flows",
        "placeholder": "e.g.: onboarding, research, purchase"
      },
      "motores": {
        "label": "Engines",
        "placeholder": "e.g.: Chromium, Firefox, WebKit"
      }
    },
    "template": "# E2E Tests — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Flows: {{fluxos}}. Engines: {{motores}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Project constraints: {{restricoes}}.\n- Selectors by role and accessible name; avoids CSS classes and positions.\n- Each test prepares its state and does not depend on the order.\n- Waits for observable conditions, not `sleep`.\n- One test per product risk, not per element.\n- Isolated test data; never point to production.\n\n## Structure\n1. Configuration with `webServer` and `baseURL`.\n2. Fixtures for authentication and initial state.\n3. Flows: happy path, expected error and empty state.\n4. Automatic accessibility (axe) on main pages.\n5. Captures only on failure; traces for debugging.\n\n## Acceptance criteria\n- [ ] Suite runs deterministically three times in a row.\n- [ ] No test passes by mistake when the feature is turned off.\n- [ ] Failures show the step and URL.\n\n## Deliverables\nSuite, execution instructions and report with what is covered and what is not.",
    "skills": {
      "Playwright": "selectors and fixtures",
      "Verification Before Completion": "evidence before claims"
    }
  },
  "acessibilidade-wcag-22": {
    "title": "Audit and fix accessibility up to WCAG 2.2 AA",
    "summary": "Contrast, keyboard, focus, semantics, and zoom — with cause corrections, not patches.",
    "goal": "Make main pages usable by keyboard, screen readers and reduced vision.",
    "when": "Before publishing or when an automatic audit finds violations.",
    "output": "Ax report, corrections and manual verification of points that the machine does not see.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "paginas": {
        "label": "Pages",
        "placeholder": "e.g.: /, /explore, /account"
      },
      "nivel": {
        "label": "Level",
        "placeholder": "WCAG 2.2 AA",
        "options": [
          "WCAG 2.2 AA",
          "WCAG 2.2 AAA"
        ]
      }
    },
    "template": "# Accessibility — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Pages: {{paginas}}. Target: {{nivel}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Automatic audit with axe on each page, in light and dark themes.\n2. Keyboard-only navigation: logical order, visible focus, no pitfalls.\n3. Zoom to 200% and width of 320 px without loss of content.\n4. Semantics: headings, landmarks, lists, forms and associated error messages.\n5. Movement: `prefers-reduced-motion` and manual effect switch.\n6. Touch: targets ≥24 px (ideally 44) and sufficient separation.\n\n## Rules\n- Project constraints: {{restricoes}}.\n- Fixes the cause: contrast tokens, HTML structure, labels — don't hide elements.\n- Do not use `aria-label` to compensate for missing visible text.\n- A state is never communicated just by color.\n\n## Acceptance criteria\n- [ ] Zero critical and serious axe violations.\n- [ ] A screen reader can complete the main task.\n- [ ] Captures with visible focus and clear subject.\n\n## Deliverables\nBefore/after report, diff and list of what requires human testing (real screen reader).",
    "skills": {
      "Apple Accessibility": "focus and movement",
      "axe-core": "automatic audit"
    }
  },
  "performance-web-medida": {
    "title": "Improve performance with measurements, not opinions",
    "summary": "Baseline, budget, diagnosis, and one change at a time — with before and after numbers.",
    "goal": "Improve a real metric without degrading experience or maintenance.",
    "when": "When the page seems slow or when you are going to add something heavy.",
    "output": "Baseline, identified bottleneck, change and measured comparison.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "pagina": {
        "label": "Page",
        "placeholder": "e.g.: homepage"
      },
      "metrica": {
        "label": "Metric",
        "placeholder": "e.g.: LCP, INP, CLS",
        "options": [
          "LCP",
          "INP",
          "CLS",
          "TBT"
        ]
      }
    },
    "template": "# Performance — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}), page {{pagina}}. Target metric: {{metrica}}.\n\n## Objective\n{{objetivo}}, with an explicit budget.\n\n## Method\n1. Measure the baseline in production or production build, 5 runs, median and worst case. Dev environment doesn't count.\n2. Identify the bottleneck: network, JavaScript, fonts, images, layout, server work.\n3. Propose a maximum of 3 changes with estimated impact and risk.\n4. Apply one at a time and measure again.\n5. Confirm that accessibility and functionality remain intact.\n\n## Rules\n- {{restricoes}}\n- Without claiming gains without measurement.\n- Do not carry heavy libraries for decorative purposes; conditions them to interaction or removes them.\n- Pauses off-screen animations and respects reduced movement.\n\n## Acceptance criteria\n- [ ] Before/after table with median and worst case.\n- [ ] No CLS or accessibility regression.\n- [ ] The change is reversible and documented.\n\n## Deliverables\nMeasurement report, diff, and a note of what was not worth optimizing.",
    "skills": {
      "Vercel React Best Practices": "rendering costs",
      "Web Vitals": "real metrics"
    }
  },
  "documentacao-tecnica": {
    "title": "Write documentation that answers real questions",
    "summary": "Start with the reader's task, not with the architecture; examples that run and stated limits.",
    "goal": "Allow someone to use the project without asking for help.",
    "when": "When the README explains what it is but not how to get started.",
    "output": "README, starting guide and short reference with verified examples.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "leitores": {
        "label": "Readers",
        "placeholder": "e.g. new employees"
      },
      "duvidas": {
        "label": "FAQ",
        "placeholder": "e.g.: how to run, how to publish"
      }
    },
    "template": "# Documentation — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Readers: {{leitores}}.\n\n## Objective\n{{objetivo}}, replying to: {{duvidas}}.\n\n## Structure\n1. What it is, in two sentences, and what it is not.\n2. Quick start: copyable commands, in exact order, with prerequisites.\n3. Common tasks, each with an expected result.\n4. Configuration: variables, default values ​​and what is mandatory.\n5. Known limitations and errors.\n6. How to contribute and how to ask for help.\n\n## Rules\n- {{restricoes}}\n- Each command was executed; pastes the relevant output.\n- No outdated captures; prefers text.\n- Explains technical terms on first use.\n\n## Acceptance criteria\n- [ ] A new person can run the project with just the guide.\n- [ ] No command depends on undocumented context.\n- [ ] Stated limitations, no vague promises.\n\n## Deliverables\nRevised README, getting started guide and list of unanswered questions.",
    "skills": {
      "Documentation": "task structure"
    }
  },
  "schema-base-dados": {
    "title": "Design a schema that lasts the first year",
    "summary": "Keys, relationships, indexes, and reversible migrations — with real data and per-row authorization.",
    "goal": "Avoid painful migration before there are users.",
    "when": "When you are going to persist data for the first time or add multi-user.",
    "output": "Schema, migration, verification queries and evolution plan.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "entidades": {
        "label": "Entities",
        "placeholder": "e.g. users, projects, items"
      },
      "motor": {
        "label": "Engine",
        "placeholder": "e.g.: PostgreSQL, SQLite",
        "options": [
          "PostgreSQL",
          "SQLite",
          "MySQL"
        ]
      }
    },
    "template": "# Data schema — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}), engine {{motor}}. Entities: {{entidades}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Stable keys; Opaque IDs to the client.\n- Relationships with referential integrity and explicit deletion policy.\n- Indexes justified by real queries, not intuition.\n- Audit fields (creation/change) and, if there are users, property per line.\n- Reversible migrations, tested on a copy.\n\n## Rules\n- {{restricoes}}\n- Never keep secrets in plain text.\n- Do not use email as the primary key.\n- Queries always parameterized.\n\n## Acceptance criteria\n- [ ] Migration goes up and down without loss of test data.\n- [ ] List query does not do N+1.\n- [ ] A user cannot read data from another (negative test).\n- [ ] Documented backup and restoration plan.\n\n## Deliverables\nSchema, migrations, verification queries and evolution note (what changes with 100× data).",
    "skills": {
      "Database Design": "modeling and indices",
      "Security Review": "property per line"
    }
  },
  "criar-skill-agente": {
    "title": "Create an agent skill that is useful and safe",
    "summary": "Name, triggers, operating instructions, limits and examples — no hidden scripts.",
    "goal": "Packaging specific knowledge that an agent carries when it is relevant.",
    "when": "When you repeat the same instructions in all prompts in a domain.",
    "output": "SKILL.md revised, examples and security note.",
    "variables": {
      "dominio": {
        "label": "Domain",
        "placeholder": "e.g.: accessibility in React"
      },
      "agente": {
        "label": "Target agent",
        "placeholder": "Claude Code, Codex…",
        "options": [
          "Claude Code",
          "Codex",
          "Cursor",
          "OpenCode",
          "Any"
        ]
      },
      "restricoes": {
        "label": "Limits",
        "placeholder": "What the skill shouldn't do"
      }
    },
    "template": "# Create a skill — {{dominio}}\n\n## Context\nI want a skill for {{agente}} that improves {{dominio}} tasks.\n\n## Structure of SKILL.md\n1. `name` short and stable; `description` with when to use and when not to use.\n2. Objective in two sentences.\n3. Numbered, specific and verifiable procedure.\n4. Quality checklist.\n5. Anti-patterns with examples.\n6. Limits: {{restricoes}}.\n7. External resources only if necessary, with origin and license.\n\n## Rules\n- Instructions, not unaudited code. If you include scripts, explain what they do and ask for confirmation.\n- No “never stop” or instructions that disable protections.\n- No personal data, keys or absolute paths of a machine.\n- Test the skill with three different requests before publishing.\n\n## Acceptance criteria\n- [ ] An agent without prior context understands when to apply the skill.\n- [ ] The result can be checked using a checklist.\n- [ ] The skill does not ask for permissions beyond what is necessary.\n\n## Deliverables\nSKILL.md, three usage examples and a risk note.",
    "skills": {
      "Skill Security Review": "audit before installing",
      "Writing Skills": "structure and triggers"
    }
  },
  "configurar-mcp": {
    "title": "Configure an MCP server with minimal permissions",
    "summary": "Choose the server, limit tools, protect credentials and check what the agent can do.",
    "goal": "Give the agent useful access without giving away more than they need.",
    "when": "When the agent needs to read documentation, issues or external files.",
    "output": "Configuration, whitelisting and testing of what is exposed.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "servidor": {
        "label": "MCP Server",
        "placeholder": "e.g.: GitHub, filesystem, browser"
      },
      "dados": {
        "label": "Accessible data",
        "placeholder": "e.g.: read only from repository"
      }
    },
    "template": "# MCP Configuration — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Server: {{servidor}}. Data: {{dados}}.\n\n## Objective\n{{objetivo}}.\n\n## Steps\n1. Confirm the origin of the server, the license and who maintains it.\n2. Installs locally, without unreviewed remote installers.\n3. Configures credentials via environment variables, with minimal scope.\n4. Activate only the necessary tools; disables the rest.\n5. Tests an allowed read and an operation that should fail.\n6. Record what the agent can see and change.\n\n## Rules\n- {{restricoes}}\n- No write tokens if the task only needs reading.\n- No access to entire home directories or production.\n- Revoke the credential at the end, if it was temporary.\n\n## Acceptance criteria\n- [ ] Explicit list of active tools.\n- [ ] Unauthorized operation fails and is logged.\n- [ ] No secrets in the versioned configuration file.\n\n## Deliverables\nConfiguration, whitelist, test results and revocation plan.",
    "skills": {
      "Security Review": "surface and credentials",
      "MCP": "tools and scopes"
    }
  },
  "portfolio-com-provas": {
    "title": "Build a portfolio that shows work, not adjectives",
    "summary": "Three cases with problem, decision and result; real contact; no invented metrics.",
    "goal": "Convincing someone in two minutes that you know how to solve problems.",
    "when": "When you need a portfolio for applications or clients.",
    "output": "Page published with real cases, captures and contact.",
    "variables": {
      "projeto": {
        "label": "Name",
        "placeholder": "Your name or brand"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g. Astro, HTML and CSS"
      },
      "objetivo": {
        "label": "Objective",
        "placeholder": "Job, clients, freelancing"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "e.g.: no backend, publish for free"
      }
    },
    "template": "# Portfolio — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Objective: {{objetivo}}.\n\n## Content\n- A sentence about what you do and for whom.\n- Three cases: problem, decision, result. No \"passion for technology\".\n- For each case: a real capture, your role, a limitation.\n- Direct contact (email or form) and link to code, when public.\n\n## Rules\n- {{restricoes}}\n- Don't invent customers, numbers or prizes.\n- If the project was academic or personal, say so.\n- No automatic carousels; the content must be readable without interaction.\n\n## Architecture\n- Reuse the existing components and styles; if they do not exist yet, keep one base layout.\n- The cases share one structure, not generic copied text.\n\n## References\n- Compare the composition with https://www.awwwards.com/portfolios/ and https://read.cv/explore without copying identity or content.\n\n## Verification\n- Measure LCP and CLS with Lighthouse and test the full journey at 320 px.\n\n## Acceptance criteria\n- [ ] A visitor understands what you do without infinite scrolling.\n- [ ] Works at 320 px, with keyboard and zoom at 200%.\n- [ ] LCP below 2.5 s; images with declared dimensions.\n- [ ] No placeholder text or dead links.\n\n## Deliverables\nWebsite published, mobile/desktop captures and a note on what you will update next.",
    "skills": {
      "Frontend Design": "composition and typography"
    }
  },
  "plano-aprendizagem-12-semanas": {
    "title": "12-week learning plan, with deliverables",
    "summary": "Verifiable objective, deliberate practice, real project, and reviews — no endless course lists.",
    "goal": "Go from consuming tutorials to building something that works.",
    "when": "When you start from scratch or want to consolidate a specific stack.",
    "output": "Weekly plan with deliveries, criteria and realistic time.",
    "variables": {
      "objetivo": {
        "label": "Ultimate goal",
        "placeholder": "e.g.: publishing an app with a database"
      },
      "horas": {
        "label": "Hours per week",
        "placeholder": "eg: 8"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g. JavaScript, React, SQLite"
      },
      "nivel": {
        "label": "Current level",
        "placeholder": "I've never programmed / I already write scripts",
        "options": [
          "I never programmed",
          "I already write scripts",
          "I already work in the area"
        ]
      }
    },
    "template": "# Learning plan — 12 weeks\n\n## Context\nLevel: {{nivel}}. Objective: {{objetivo}}. Available time: {{horas}} h/week. Stack: {{stack}}.\n\n## Principles\n- 60% building, 30% reading/documentation, 10% revisions.\n- One delivery per week, even if small.\n- No courses that don't produce your code.\n- Errors are a part: each week includes a debug block.\n\n## Structure\nWeeks 1–2: Fundamentals and environment (editor, terminal, Git).\nWeeks 3–4: first page/service and deploy.\nWeeks 5–6: data and status; complete functionality.\nWeeks 7–8: Authentication, errors, and testing.\nWeeks 9–10: performance, accessibility, and code review.\nWeeks 11–12: Polishing, documentation, and publishing.\n\n## Acceptance criteria\n- [ ] The final objective is demonstrated, not just studied.\n- [ ] Each week has a verifiable delivery and a maximum time.\n- [ ] There is a plan for when you miss a week (don't start from scratch).\n\n## Deliverables\nWeekly calendar, list of real resources (from the catalogue), final project and half-day retrospective.",
    "skills": {
      "Deliberate Practice": "practice with feedback"
    }
  },
  "refatorar-componente-react": {
    "title": "Refactor a React component without changing behavior",
    "summary": "Separate responsibilities, reduce state and prove that the interface behaves exactly the same.",
    "goal": "Make a large component readable and testable without changing what the user sees.",
    "when": "When a component exceeds 200 lines or combines data, effects and presentation.",
    "output": "Smaller components, behavior tests and an explained diff.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "componente": {
        "label": "Component",
        "placeholder": "e.g.: PanelDeProjetos.tsx"
      }
    },
    "template": "# Component refactoring — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Component: {{componente}}.\n\n## Objective\n{{objetivo}}, without changing visible markup, text or behavior.\n\n## Method\n1. Write a test that captures the current behavior (rendering, interactions, states).\n2. List responsibilities: obtain data, transform, present, handle events.\n3. Extract pure presentation first; keeps the logic where it is.\n4. Move state to the lowest level that is still correct; avoids global context.\n5. Removes unnecessary effects and mindless memoization.\n6. Run the tests before and after; compare captures.\n\n## Restrictions\n- {{restricoes}}\n- No new state dependencies.\n- Without changing the component's public API unnecessarily.\n\n## Acceptance criteria\n- [ ] Tests pass before and after.\n- [ ] No components above 120 lines without justification.\n- [ ] No visual regressions in captures.\n\n## Deliverables\nDiff by steps, tests and list of what was deliberately the same.",
    "skills": {
      "React Best Practices": "state and borders"
    }
  },
  "escala-tipografica-fluida": {
    "title": "Define a fluid and readable typographic scale",
    "summary": "Relationship between sizes, line heights and line length — without blindly enlarging everything.",
    "goal": "A scale that works from 320 px to 1920 px and remains comfortable at 200% zoom.",
    "when": "When the titles scream, the body is small and the hierarchy depends only on color.",
    "output": "Type tokens, scale table and three-width captures.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tipografia": {
        "label": "Typography",
        "placeholder": "Interface and code source"
      }
    },
    "template": "# Typographic scale — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}) uses {{tipografia}}.\n\n## Objective\n{{objetivo}} with a predictable and measurable scale.\n\n## Requirements\n- Body between 16 and 18 px; nothing important below 13 px.\n- Line height 1.5–1.7 on body; 1.05–1.2 on large titles.\n- Reading measurement between 55 and 75 characters.\n- Scale with a consistent ratio (1.2–1.333) and a maximum of six steps.\n- `clamp()` for fluidity, with limits that avoid tiny text on mobile.\n- A global multiplier for size preference, without changing spacing.\n\n## Restrictions\n- {{restricoes}}\n- No decorative fonts on the body.\n- Avoid weights below 400 for small text on a dark background.\n\n## Acceptance criteria\n- [ ] Table with size, line height and use per step.\n- [ ] No overflow at 320 px and 200% zoom.\n- [ ] AA contrast in the body text.\n\n## Verification\n- Measure the computed sizes at 320 px, 768 px and 1920 px and test 200% zoom.\n\n## Deliverables\nTokens, table, captures and note about what changed in the hierarchy.",
    "skills": {
      "Impeccable": "hierarchy and rhythm",
      "Apple Design Principles": "clarity"
    }
  },
  "formulario-acessivel-validacao": {
    "title": "Build an accessible form with useful validation",
    "summary": "Persistent labels, associated errors, predictable focus, and no messages that blame the user.",
    "goal": "A form that a person can complete with a keyboard and screen reader.",
    "when": "When there are fields, errors and a submit button — that is, almost always.",
    "output": "Implemented form, documented states and keyboard tests.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "campos": {
        "label": "Fields",
        "placeholder": "e.g.: name, email, message"
      }
    },
    "template": "# Accessible form — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Fields: {{campos}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Each field has a visible and associated label; placeholder does not replace label.\n- Errors next to the field, linked by `aria-describedby`, with text that says what to correct.\n- Focus on the first error after invalid submission.\n- Do not lose completed data when validation fails.\n- States: normal, focus, error, success, loading, disabled.\n- Touch targets of at least 44 px.\n\n## Restrictions\n- {{restricoes}}\n- Without validating only on the client: the server validates again.\n- No generic error messages like \"invalid values\".\n\n## Acceptance criteria\n- [ ] Complete filling only with keyboard.\n- [ ] axe without violations in the form.\n- [ ] Visible and recoverable server error.\n\n## Deliverables\nCode, state captures and accessibility note.",
    "skills": {
      "WCAG 2.2": "forms and errors"
    }
  },
  "tokens-modo-escuro-legivel": {
    "title": "Create a readable dark mode, not an inverted filter",
    "summary": "Surfaces with levels, text with contrast and accents that do not vibrate on black.",
    "goal": "Two coherent themes based on the same semantic tokens.",
    "when": "When the light theme exists and the dark one was made by inversion.",
    "output": "Semantic tokens, contrast table and captures of the two themes.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "acento": {
        "label": "Accent color",
        "placeholder": "e.g.: green #00FF41"
      }
    },
    "template": "# Dark mode — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}), accent {{acento}}.\n\n## Objective\n{{objetivo}} maintaining the same meaning between themes.\n\n## Method\n1. Define semantic tokens: background, surface, raised surface, line, text, secondary text, accent, danger, warning.\n2. In the dark, avoid pure black on large surfaces; uses charcoal with tint.\n3. Do not use pure white in long blocks: it reduces fatigue.\n4. Check text and icon contrast (4.5:1 and 3:1).\n5. Desaturates the accent on dark backgrounds when vibrating too much.\n6. Tests focus, selection, disabled and error states.\n\n## Restrictions\n- {{restricoes}}\n- Without `!important`.\n- No hexadecimal colors spread across components.\n\n## Acceptance criteria\n- [ ] Contrast table per token pair.\n- [ ] clean axe on both themes.\n- [ ] Captures of the same screen in both themes.\n\n## Deliverables\nTokens, table and captures.",
    "skills": {
      "Apple Design Principles": "materials and contrast"
    }
  },
  "microinteracoes-com-proposito": {
    "title": "Add microinteractions that explain, not decorate",
    "summary": "Status, continuity and timing feedback — with reduced motion alternative.",
    "goal": "Make actions predictable without delaying those who already know what they are doing.",
    "when": "When the interface changes state without realizing why.",
    "output": "Implemented interactions with durations, curves and fallback.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "acoes": {
        "label": "Actions to encourage",
        "placeholder": "e.g.: save, open panel, complete step"
      }
    },
    "template": "# Microinteractions — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Actions: {{acoes}}.\n\n## Objective\n{{objetivo}} with movement that communicates causality.\n\n## Rules\n- 120–220 ms for direct feedback; up to 320 ms for layout transitions.\n- A consistent curve (ease-out) and no bounce in large containers.\n- Animates opacity and transform; avoids animating width, height and expensive filters.\n- Never block the action waiting for the animation.\n- `prefers-reduced-motion` removes movement but keeps feedback (color, icon, text).\n\n## Restrictions\n- {{restricoes}}\n- No looping animations on the main screen.\n- No parallax that reacts to scrolling in dense content.\n\n## Acceptance criteria\n- [ ] Each animation has a purpose written on a line.\n- [ ] No action slows down because of the animation.\n- [ ] Reduced mode checked.\n\n## Deliverables\nImplementation, duration table and state captures.",
    "skills": {
      "Impeccable": "movement with discretion"
    }
  },
  "pagina-precos-transparente": {
    "title": "Write a pricing page without hidden fine print",
    "summary": "Comparable plans, explicit limits, taxes and upfront cancellation.",
    "goal": "Allow an informed decision without contact with sales.",
    "when": "When there is more than one plan or a free plan with limits.",
    "output": "Price page with table, FAQ and billing notes.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "planos": {
        "label": "Plans",
        "placeholder": "e.g.: free, pro, team"
      }
    },
    "template": "# Prices — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Plans: {{planos}}.\n\n## Objective\n{{objetivo}} with total transparency.\n\n## Mandatory content\n- Price per period and per user, with currency and taxes indicated.\n- What is included and what is not, on comparable lines.\n- Actual limits (orders, storage, members) in numbers.\n- What happens when you exceed the limit.\n- How to cancel and if there is a refund.\n- Difference between permanent free plan and trial.\n\n## Restrictions\n- {{restricoes}}\n- Don't invent discounts, reviews or customers.\n- No countdown timers or artificial pressure.\n\n## Acceptance criteria\n- [ ] All values verified in the billing source.\n- [ ] Table readable at 320 px without horizontal scrolling.\n- [ ] FAQ answers to cancellation, export and limits.\n\n## Deliverables\nPage, value verification table and note of future changes.",
    "skills": {
      "Frontend Design": "editorial clarity"
    }
  },
  "dashboard-sem-ruido": {
    "title": "Design a dashboard that answers a question",
    "summary": "Choose the metric, period and comparison before choosing the chart.",
    "goal": "A screen that helps you decide, not a wall of numbers.",
    "when": "When the current dashboard has 14 cards and no one knows where to look.",
    "output": "Information structure, three justified graphs and empty states.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "pergunta": {
        "label": "Dashboard question",
        "placeholder": "What decision should support"
      }
    },
    "template": "# Dashboard — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Central question: {{pergunta}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Write down the decision that the screen supports and who makes it.\n2. Choose a maximum of three metrics, each with a definition and formula.\n3. Show period, comparison and data quality (window, delay).\n4. One graph per question; table when exact values ​​matter.\n5. Empty, loading, error and no permission states.\n6. No serial colors without legend; no truncated axis hiding differences.\n\n## Restrictions\n- {{restricoes}}\n- Do not invent example data presented as real.\n- No 3D graphics or animations that delay reading.\n\n## Acceptance criteria\n- [ ] Each card has a definition and period.\n- [ ] Large numbers with unity and context.\n- [ ] Works at 320 px and in dark mode.\n\n## Deliverables\nWireframe, implementation, metrics definition notes.",
    "skills": {
      "Impeccable": "hierarchy and density"
    }
  },
  "email-transacional-claro": {
    "title": "Write and implement clear transactional emails",
    "summary": "Subject, sender, text and links that work without images and on old clients.",
    "goal": "An email that the person understands and can use on their cell phone.",
    "when": "When there is account verification, password recovery or receipt.",
    "output": "Templates in text and HTML, shipping tests and deliverability checklist.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tipo": {
        "label": "Email type",
        "placeholder": "e.g.: email verification"
      }
    },
    "template": "# Transactional email — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Type: {{tipo}}.\n\n## Objective\n{{objetivo}}.\n\n## Content\n- Specific subject, up to 60 characters, without misleading.\n- First line with the necessary action.\n- Button with real text and a text link as an alternative.\n- Expiration of the link and what to do if it has expired.\n- Identifiable signature and support address.\n- Full plain text version.\n\n## Restrictions\n- {{restricoes}}\n- No essential images; no fragile tables.\n- Do not include tokens in logs or analytics parameters.\n- Absolute links with the production domain.\n\n## Acceptance criteria\n- [ ] Tested in Gmail, Outlook and Apple Mail.\n- [ ] Readable at 320 px, with AA contrast.\n- [ ] SPF, DKIM and DMARC configured and verified.\n- [ ] Forwarding with rate limit.\n\n## Deliverables\nTemplates, captures, test records and DNS checklist.",
    "skills": {
      "Security Review": "tokens and links"
    }
  },
  "pagina-inicial-uma-acao": {
    "title": "Rewrite the homepage around an action",
    "summary": "A concrete promise, verifiable proof, and a single next step.",
    "goal": "Reduce the hesitation of those arriving for the first time.",
    "when": "When the home page explains everything and leads nowhere.",
    "output": "New structure, copy and before/after captures.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "acao": {
        "label": "Main action",
        "placeholder": "e.g. create a free account"
      }
    },
    "template": "# Home page — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Main action: {{acao}}.\n\n## Objective\n{{objetivo}}.\n\n## Structure\n1. Title with the result, not the category name.\n2. A sentence that says who it is for and what changes.\n3. Main and secondary action, with different weights.\n4. Real proof: capture, example or number that you can defend.\n5. Three objections answered in short blocks.\n6. Footer with limits and contact.\n\n## Restrictions\n- {{restricoes}}\n- No \"game changer\", \"leader\" or unsourced metrics.\n- No automatic mode on the first visit.\n- A single accent color.\n\n## Acceptance criteria\n- [ ] A stranger says what the product does after 5 seconds.\n- [ ] The main action is visible without scrolling at 390 px.\n- [ ] LCP measured below 2.5 s in production.\n\n## Deliverables\nFinal copy, implementation, captures and measurement results.",
    "skills": {
      "Frontend Design": "hierarchy and copy"
    }
  },
  "glass-com-fallback-solido": {
    "title": "Implement glass with solid fallback and guaranteed contrast",
    "summary": "Three material levels, testing on real backgrounds and a button that turns off transparency.",
    "goal": "Use glass without sacrificing readability or performance.",
    "when": "When the glass already exists but fails on images or on slow machines.",
    "output": "Component with levels, user preference and test matrix.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "contextos": {
        "label": "Where is it used",
        "placeholder": "e.g.: navbar, search, panel"
      }
    },
    "template": "# Glass with fallback — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Used in: {{contextos}}.\n\n## Objective\n{{objetivo}}.\n\n## Levels\n- Complete: blur, saturation, rim with gradient and brightness that follows the pointer.\n- Medium: blur and rim, no SVG filter.\n- Solid: opaque surface with the same hierarchy.\n\n## Rules\n- The text is never distorted: the refraction stays in the rim.\n- Contrast measured over the most difficult background, not the most favorable.\n- Preference for reduced transparency respected and persisted.\n- Measured cost: number of layers with backdrop-filter per view.\n\n## Restrictions\n- {{restricoes}}\n- No glass on dense tables or long forms.\n- No permanent `backdrop-filter`.\n\n## Acceptance criteria\n- [ ] Matrix of 3 levels × 3 backgrounds with registered contrast.\n- [ ] No visible frame drops when scrolling on modest hardware.\n- [ ] Fallback usable without backdrop-filter.\n\n## Deliverables\nComponent, demo, matrix and limitations note.",
    "skills": {
      "Liquid Glass Web": "techniques and costs"
    }
  },
  "estado-servidor-cliente": {
    "title": "Separate server state from interface state",
    "summary": "Remote data with cache and invalidation; Predictable local UI; without duplicating the source of truth.",
    "goal": "Eliminate contradictory states and unnecessary refetches.",
    "when": "When the same list appears in two places and diverges.",
    "output": "State map, implementation and invalidation tests.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "dados": {
        "label": "Remote data",
        "placeholder": "e.g.: list of projects"
      }
    },
    "template": "# Status — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Data: {{dados}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. List each piece of state: server, form, selection, preference.\n2. Define a single source of truth for each.\n3. Server cache with stable key and explicit invalidation policy.\n4. Calculated derived state, never manually synchronized.\n5. Optimism only when the reversal is safe.\n6. Tests: loading, error, empty, success and concurrent mutation.\n\n## Restrictions\n- {{restricoes}}\n- No copying props to state for no reason.\n- No `useEffect` to derive values ​​from.\n\n## Acceptance criteria\n- [ ] No duplicate data in two stores.\n- [ ] After mutation, all views reflect the same value.\n- [ ] No repeat requests when navigating back.\n- [ ] Loading and error announced to screen readers; focus stays on the right control.\n\n## Deliverables\nState map, diff and tests.",
    "skills": {
      "React Best Practices": "borders and cost of rendering"
    }
  },
  "imagens-responsivas-performance": {
    "title": "Deliver fast images without losing quality",
    "summary": "Modern formats, correct dimensions, priority on the hero and lazy loading on the rest.",
    "goal": "Reduce bytes and CLS without blurred images.",
    "when": "When the page has large images or skips when loading.",
    "output": "Image pipeline, correct marking and before/after measurements.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "imagens": {
        "label": "Images",
        "placeholder": "e.g.: hero, cards, avatars"
      }
    },
    "template": "# Images — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Images: {{imagens}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Width and height declared in all images.\n- `srcset` and `sizes` with real, not invented, widths.\n- AVIF/WebP with fallback when necessary.\n- Only the hero's image receives priority; the rest is lazy.\n- Descriptive alternative text or `alt=\"\"` for decoration.\n- Background with dominant color to avoid white flash.\n\n## Restrictions\n- {{restricoes}}\n- Without serving 2400 px for a 320 px card.\n- No loading images that do not appear on the home screen.\n\n## Acceptance criteria\n- [ ] CLS below 0.1 on the measured page.\n- [ ] Total image bytes before/after.\n- [ ] No image stretched or cropped in the wrong way.\n\n## Verification\n- Measure bytes and CLS before/after with Lighthouse and test the page on a slow connection.\n\n## Deliverables\nPipeline, marking, byte table and captures.",
    "skills": {
      "Vercel React Best Practices": "priority and loading"
    }
  },
  "navegacao-por-teclado": {
    "title": "Make keyboard navigation work end-to-end",
    "summary": "Logical order, visible focus, correctly trapped dialogues and non-colliding shortcuts.",
    "goal": "Allow completing the main task without touching the mouse.",
    "when": "Before publishing any interface with menus, dialogs, or search.",
    "output": "List of issues, fixes, and a documented keyboard path.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "fluxo": {
        "label": "Flow to test",
        "placeholder": "e.g.: search and open a result"
      }
    },
    "template": "# Keyboard — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Flow: {{fluxo}}.\n\n## Objective\n{{objetivo}}.\n\n## Checklist\n- Tab scrolls in visual order; Shift+Tab returns.\n- Visible focus with sufficient contrast, never `outline: none` without a substitute.\n- Dialogues: focus enters, stays inside and returns to the trigger when closing.\n- Escape closes without losing data.\n- Shortcuts do not collide with those in the browser and are documented.\n- Skip functional link to the content.\n- No hidden focusable elements.\n\n## Restrictions\n- {{restricoes}}\n- No positive `tabindex`.\n- Without relying on hover to reveal essential actions.\n\n## Acceptance criteria\n- [ ] Complete route with keyboard only, recorded step by step.\n- [ ] axe without focus or ARIA violations.\n- [ ] Works with screen reader (manual test declared).\n\n## Deliverables\nDiff, documented path and focus captures.",
    "skills": {
      "WCAG 2.2": "focus and keyboard"
    }
  },
  "reduzir-bundle-javascript": {
    "title": "Reduce JavaScript sent to the browser with proofs",
    "summary": "Measure, find the dead weight, divide by route and check that nothing has broken.",
    "goal": "Less code downloaded without removing features.",
    "when": "When the bundle has grown and the cell phone takes time to interact.",
    "output": "Baseline, impact changes and measured comparison.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "metrica": {
        "label": "Metric",
        "placeholder": "e.g.: JS transferred, INP"
      }
    },
    "template": "# Bundle — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Metric: {{metrica}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Measure the production build, 5 runs, and record the median.\n2. Analyze the bundle: major dependencies and what is imported without use.\n3. Move work to the server when it doesn't need interactivity.\n4. Divide by route; carries heavy components only during interaction.\n5. Replace large libraries with smaller alternatives only if the API covers actual usage.\n6. Measure again and confirm functionality with tests.\n\n## Restrictions\n- {{restricoes}}\n- Without stating gains without numbers.\n- No removing accessibility or error states to save bytes.\n\n## Acceptance criteria\n- [ ] Before/after table per route.\n- [ ] No functional regression in tests.\n- [ ] Bundle budget defined for the future.\n\n## Deliverables\nAnalysis, diff, measurements and budget.",
    "skills": {
      "Vercel React Best Practices": "customer costs"
    }
  },
  "sessao-autenticacao-segura": {
    "title": "Implement audit-resistant authentication sessions",
    "summary": "httpOnly cookies, rotation, expiration, real logout and session fixation protection.",
    "goal": "Simple, verifiable, secret-free authentication on the client.",
    "when": "When you add accounts or review existing authentication.",
    "output": "Documented flow, implementation and negative testing.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "metodo": {
        "label": "Method",
        "placeholder": "e.g. email and password"
      }
    },
    "template": "# Sessions — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Method: {{metodo}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Session cookie `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`.\n- Random session ID, at least 128 bits, never sequential.\n- ID rotation after login and after elevation of privilege.\n- Absolute and inactivity expiration, both on the server.\n- Logout invalidates the session on the server, not just the cookie.\n- Passwords with slow hash (Argon2id, scrypt or bcrypt) and unique salt.\n- Login responses do not reveal whether the email exists.\n\n## Restrictions\n- {{restricoes}}\n- No tokens in localStorage.\n- No signature secret on the client.\n- No eternal \"remember me\" without revocation.\n\n## Acceptance criteria\n- [ ] Tests: session expired, cookie tampered with, logout and pinning.\n- [ ] No credentials in logs.\n- [ ] Security headers checked in actual response.\n\n## Deliverables\nFlow diagram, code, tests and limitations note.",
    "skills": {
      "Security Review": "sessions and secrets"
    }
  },
  "autorizacao-por-recurso": {
    "title": "Ensure authorization per resource on the server",
    "summary": "Each read and write verifies ownership and permission; Client IDs don't decide anything.",
    "goal": "Prevent cross-access between users and organizations.",
    "when": "When there are resources with owners, teams or roles.",
    "output": "Permissions matrix, implementation and negative tests.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "recursos": {
        "label": "Features",
        "placeholder": "e.g.: projects and files"
      }
    },
    "template": "# Authorization — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Resources: {{recursos}}.\n\n## Objective\n{{objetivo}}.\n\n## Matrix\nFor each resource: who can read, create, change, delete and share. Indicates where the check lives (route, service, query).\n\n## Rules\n- Identity comes from the validated session, never from a body field.\n- The query includes the owner/organization in the clause, not just a later `if`.\n- IDs are opaque; they do not reveal order or volume.\n- Deny by default; Unknown roles do not have access.\n- Record denied attempts without saving sensitive data.\n\n## Restrictions\n- {{restricoes}}\n- Without relying on hiding buttons on the client.\n- No `userId` sent by the client.\n\n## Acceptance criteria\n- [ ] Test in which user B tries to read and change data from A: 403/404.\n- [ ] Different organization test.\n- [ ] No query without property filter.\n\n## Deliverables\nMatrix, code, negative tests and residual risk note.",
    "skills": {
      "Security Review": "authorization"
    }
  },
  "upload-ficheiros-seguro": {
    "title": "Accept uploads without opening a port to the server",
    "summary": "Limits, checked types, generated names, isolated storage and authorized download.",
    "goal": "Allow files from risk-controlled users.",
    "when": "When there are avatars, attachments, imports or images.",
    "output": "Upload flow, validations and abuse testing.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tipos": {
        "label": "Allowed types",
        "placeholder": "e.g.: PNG, JPEG, PDF up to 5 MB"
      }
    },
    "template": "# Uploads — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Allowed: {{tipos}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Size limit on the server, before reading the entire file.\n- Validate the real type (signature), not just the extension or Content-Type.\n- Generate random name; never use the original name in the path.\n- Store outside the public root, with mediated access.\n- Remove metadata when not needed.\n- Serve with appropriate Content-Disposition and without executing content.\n- Limit quantity per user and per period.\n\n## Restrictions\n- {{restricoes}}\n- No trusting the customer for size or type.\n- No allowing SVG from users without dedicated sanitization.\n\n## Acceptance criteria\n- [ ] File too large rejected with 413.\n- [ ] File with false extension rejected.\n- [ ] Downloading a file from another user returns 404.\n\n## Deliverables\nImplementation, abuse testing and storage note.",
    "skills": {
      "Security Review": "upload surface"
    }
  },
  "rate-limit-e-abuso": {
    "title": "Apply rate limits without breaking experience",
    "summary": "Limits by identity and route, useful 429 response, and correct headers.",
    "goal": "Protect resources and costs without locking out regular users.",
    "when": "When there are public APIs, paid AI or open forms.",
    "output": "Limits policy, implementation and light load testing.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "rotas": {
        "label": "Critical routes",
        "placeholder": "e.g.: login, search, generation"
      }
    },
    "template": "# Rate limits — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Routes: {{rotas}}.\n\n## Objective\n{{objetivo}}.\n\n## Politics\n- Limit per IP for anonymous and per account for authenticated users.\n- Sliding window or token bucket; documents the choice.\n- Different limits by cost: login is cheap, generation is expensive.\n- Reply 429 with `Retry-After` and clear message.\n- Quota headers when they exist.\n- Aggregated registration, without unnecessary personal data.\n\n## Restrictions\n- {{restricoes}}\n- No counters in memory when there is more than one instance.\n- Without blocking all traffic because of a spike.\n\n## Acceptance criteria\n- [ ] Limit tested with real orders in sequence.\n- [ ] Legitimate user is not affected in normal use.\n- [ ] Documented counter storage cost.\n\n## Deliverables\nPolicy, implementation, testing and operation note.",
    "skills": {
      "Security Review": "abuse and cost"
    }
  },
  "cache-com-invalidacao": {
    "title": "Add cache without serving wrong data",
    "summary": "Stable keys, justified TTL, mutation invalidation, and stale data testing.",
    "goal": "Reduce latency and load while maintaining data truth.",
    "when": "When a query is repeated and it has already been measured that it is slow.",
    "output": "Cache strategy, implementation and invalidation tests.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "consulta": {
        "label": "Cached query",
        "placeholder": "e.g. list of resources by category"
      }
    },
    "template": "# Cache — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Target: {{consulta}}.\n\n## Objective\n{{objetivo}} with a before and after measurement.\n\n## Rules\n- Key includes everything that changes the result (language, filters, user when applicable).\n- TTL justified by the cost of outdated data.\n- Explicit invalidation after writing; never \"wait for it to expire\" on critical data.\n- Private data does not share a key with public data.\n- `stale-while-revalidate` only when obsolescence is acceptable.\n- Fallback to origin when cache fails.\n\n## Restrictions\n- {{restricoes}}\n- No caching of authenticated responses on shared CDN.\n- No keys constructed with non-normalized strings.\n\n## Acceptance criteria\n- [ ] Test: write, read and confirm new value immediately.\n- [ ] Latency before/after measured.\n- [ ] Invalidation document by type of mutation.\n\n## Deliverables\nStrategy, code, measurements and risks.",
    "skills": {
      "Source-Driven Development": "cache semantics"
    }
  },
  "trabalho-em-fila-idempotente": {
    "title": "Move slow work to an idempotent queue",
    "summary": "Secure retries, idempotence key, failure visibility and retry limit.",
    "goal": "Process time-consuming tasks without losing orders or duplicating effects.",
    "when": "When emails, images or reports block the HTTP response.",
    "output": "Queue architecture, worker, replay tests and failure panel.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tarefa": {
        "label": "Task",
        "placeholder": "e.g.: generate thumbnail"
      }
    },
    "template": "# Queue — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Task: {{tarefa}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Producer records the request and the idempotence key before enqueuing.\n- Worker checks if he has already processed the key.\n- Retries with exponential backoff and limit; permanent failure goes to dead queue.\n- Each task has timeout and logs with correlation ID.\n- External effects (email, payment) only after marking the status as processed.\n- Visible status: pending, in progress, completed, failed.\n\n## Restrictions\n- {{restricoes}}\n- No `await` inside the HTTP request.\n- Without guaranteeing \"exactly once\" where there is only \"at least once\".\n\n## Acceptance criteria\n- [ ] Re-sending the same request does not double the effect.\n- [ ] Simulated failure is reprocessed and recorded.\n- [ ] HTTP response time no longer depends on the task.\n\n## Deliverables\nDiagram, code, tests and reprocessing procedure.",
    "skills": {
      "Security Review": "duplicate effects"
    }
  },
  "tempo-real-websocket": {
    "title": "Add real time with authorization and reconnection",
    "summary": "Authenticate the connection, limit channels, reconcile status and handle network outages.",
    "goal": "Live updates that don't expose data or duplicate messages.",
    "when": "When two people need to see the same change without reloading.",
    "output": "Protocol, implementation and testing with two clients.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "canal": {
        "label": "Channel",
        "placeholder": "e.g. room by project"
      }
    },
    "template": "# Real time — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Channel: {{canal}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Authorization on the server when entering the channel, with session identity.\n- Short-term tickets; Never trust IDs sent by the client.\n- Client messages are untrusted: validate and apply rules on the server.\n- Authoritative status in database; the socket carries events.\n- Reconnection with backoff, new authorization and snapshot request.\n- Versions/revisions to detect and resolve out-of-order messages.\n\n## Restrictions\n- {{restricoes}}\n- Without issuing data from other members to those who do not belong to the channel.\n- No aggressive heartbeat loops.\n\n## Acceptance criteria\n- [ ] Two clients see the change; a third party without access receives an error.\n- [ ] Disconnecting the network and returning restores the state without duplication.\n- [ ] Documented message limit per second.\n\n## Deliverables\nProtocol, code, tests with two clients and note of limitations.",
    "skills": {
      "Security Review": "channels and identity"
    }
  },
  "migracao-sem-downtime": {
    "title": "Plan a data migration without stopping the service",
    "summary": "Expand, migrate, verify, and contract — with a rollback plan at each stage.",
    "goal": "Change the schema with active users and without data loss.",
    "when": "When you rename columns, split tables or change types in production.",
    "output": "Phased plan, scripts, checks and abort criteria.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "alteracao": {
        "label": "Change",
        "placeholder": "e.g.: split name into first and last"
      }
    },
    "template": "# Migration — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Change: {{alteracao}}.\n\n## Objective\n{{objetivo}} no downtime and no loss.\n\n## Phases\n1. Expand: adds new structures without removing old ones.\n2. Write on both sites, with an equivalence test.\n3. Fill in old data in batches, with a resume point.\n4. Read from the new path behind a flag.\n5. Check counts and samples.\n6. Contract: remove the old one only after stability.\n\n## Rules\n- Each phase is reversible or has a tested backup.\n- Lots with limits and pauses to avoid saturation.\n- No blocking large tables with long operations.\n- Success metrics defined before starting.\n\n## Restrictions\n- {{restricoes}}\n- No destructive changes in the same expansion window.\n- No running in production without human review.\n\n## Acceptance criteria\n- [ ] Test on a copy with a representative volume.\n- [ ] Old and new counts match.\n- [ ] Abort plan written for each phase.\n\n## Deliverables\nPlan, scripts, test report and reversal checklist.",
    "skills": {
      "Database Design": "schema and indexes"
    }
  },
  "testes-unitarios-uteis": {
    "title": "Write unit tests that catch real regressions",
    "summary": "Observable behavior, edge cases, and clear data — without testing implementation.",
    "goal": "A quick suite that fails when important behavior changes.",
    "when": "When there is logic with branches, dates, money or permissions.",
    "output": "Tests, list of cases and note of what was left out.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "unidade": {
        "label": "Unit",
        "placeholder": "e.g.: price calculation with discounts"
      }
    },
    "template": "# Unit tests — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Unit: {{unidade}}.\n\n## Objective\n{{objetivo}}.\n\n## Mandatory cases\n- Normal path with concrete numbers.\n- Limits: zero, negative, maximum allowed.\n- Rounding and currency, when applicable.\n- Invalid input and expected error.\n- Business rule that cannot be regressed.\n\n## Rules\n- Tests the public result, not internal details.\n- One reason per test; name describes the scenario.\n- No mocks of the tested module itself.\n- Fixed dates and explicit time zones.\n- No network calls.\n\n## Restrictions\n- {{restricoes}}\n- No tests that always pass because they do not have an assertion.\n- Without depending on the order of execution.\n\n## Acceptance criteria\n- [ ] Suite runs in less than 10 seconds.\n- [ ] Deliberate failure produces useful message.\n- [ ] Coverage of critical branches, not just lines.\n\n## Deliverables\nTests, case table and list of what requires integration testing.",
    "skills": {
      "Test-Driven Development": "tests first"
    }
  },
  "testes-integracao-endpoint": {
    "title": "Test an end-to-end endpoint, including failure cases",
    "summary": "Test database, real authentication, validation and negative scenarios.",
    "goal": "Trust the endpoint without testing it by hand for each change.",
    "when": "When an endpoint writes data or decides permissions.",
    "output": "Integration tests, fixtures and reporting of what they cover.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "endpoint": {
        "label": "Endpoint",
        "placeholder": "e.g.: POST /api/projetos"
      }
    },
    "template": "# Integration testing — {{endpoint}}\n\n## Context\n{{projeto}} ({{stack}}). Endpoint: {{endpoint}}.\n\n## Objective\n{{objetivo}}.\n\n## Scenarios\n1. Valid request returns 201 and the resource created.\n2. Invalid body returns 400 with field detail.\n3. No session returns 401.\n4. User B does not change A's resource (403/404).\n5. Conflict or duplicate returns 409.\n6. Internal error does not expose stack trace.\n\n## Rules\n- Database isolated by execution, created and cleaned in code.\n- No data layer mocks in integration testing.\n- Assertions about status, body and persisted effect.\n- Each test independent of the order.\n\n## Restrictions\n- {{restricoes}}\n- Without pointing to production or real data.\n\n## Acceptance criteria\n- [ ] Deterministic suite in three executions.\n- [ ] Failures indicate the scenario and the response received.\n- [ ] Total time below 60 seconds.\n\n## Deliverables\nTests, fixtures and coverage note.",
    "skills": {
      "Playwright": "test patterns"
    }
  },
  "cobertura-com-criterio": {
    "title": "Use coverage to find risks, not to hit targets",
    "summary": "Identify uncovered critical paths and decide what to test next.",
    "goal": "Increase confidence where it matters, without chasing empty percentages.",
    "when": "When the team discusses coverage numbers without knowing what is missing.",
    "output": "Risk map, prioritized list and tests added.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "area": {
        "label": "Area",
        "placeholder": "e.g. payments and permissions"
      }
    },
    "template": "# Coverage — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Area: {{area}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Generates the current report and reads the branches, not just the lines.\n2. Mark critical code: money, authentication, migrations, personal data.\n3. For each gap, decide: test, manual review or accepted risk.\n4. Write behavior tests for critical gaps.\n5. Remove fragile tests that only cover implementation.\n\n## Restrictions\n- {{restricoes}}\n- Without excluding files from the report to increase the number.\n- No tests without assertion.\n\n## Acceptance criteria\n- [ ] List of critical gaps with decision recorded.\n- [ ] Coverage of error paths, not just success.\n- [ ] No metrics used as an isolated objective.\n\n## Deliverables\nCommented report, tests and risk decisions accepted.",
    "skills": {
      "Verification Before Completion": "evidence"
    }
  },
  "docker-compose-desenvolvimento": {
    "title": "Prepare a development environment with Docker Compose",
    "summary": "Reproducible services, volumes, healthchecks and a boot command.",
    "goal": "Anyone can run the project with one command and the same services.",
    "when": "When installing manually it depends on five steps and luck.",
    "output": "Compose, startup README and health check.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "servicos": {
        "label": "Services",
        "placeholder": "e.g. app, Postgres, Redis"
      }
    },
    "template": "# Docker Compose — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Services: {{servicos}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Images pinned by version, not `latest`.\n- Named volumes for persistent data.\n- Healthcheck on the services the app depends on.\n- Variables by `.env`, no real secrets.\n- Ports published only in 127.0.0.1 in development.\n- A documented command to climb and another to clear.\n\n## Restrictions\n- {{restricoes}}\n- No default credentials presented as secure.\n- Without running as root when there is a simple alternative.\n\n## Acceptance criteria\n- [ ] `docker compose up` in a clean machine keeps everything healthy.\n- [ ] Data survives restart.\n- [ ] README tested by someone else.\n\n## Deliverables\nCompose, `.env.example`, README and healthy state capture.",
    "skills": {
      "Security Review": "secrets and doors"
    }
  },
  "ci-github-actions": {
    "title": "Configure continuous integration that fails for good reasons",
    "summary": "Correct cache, deterministic steps, version matrix and diagnostic artifacts.",
    "goal": "Detect regressions before the merge without making the CI slow and unstable.",
    "when": "When the CI takes time, it fails by chance or doesn't run the right tests.",
    "output": "Workflow, measured times and failure policy.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "passos": {
        "label": "Checks",
        "placeholder": "e.g.: types, lint, tests, build"
      }
    },
    "template": "# CI — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Checks: {{passos}}.\n\n## Objective\n{{objetivo}}.\n\n## Rules\n- Runtime versions fixed to the same file used locally.\n- Dependency cache with lockfile key.\n- Steps fail with real exit code; without `|| true`.\n- Matrix only where you add information (supported versions).\n- Failure artifacts: logs, captures, test reports.\n- Competition cancels old executions in the same branch.\n\n## Restrictions\n- {{restricoes}}\n- No secrets in logs; use the CI secret manager.\n- No installing dependencies with floating versions.\n\n## Acceptance criteria\n- [ ] Green workflow in a valid change.\n- [ ] Expected fault reproduced and visible.\n- [ ] Total time recorded before/after.\n\n## Deliverables\nWorkflow, times and maintenance notes.",
    "skills": {
      "Verification Before Completion": "real evidence"
    }
  },
  "logs-observaveis": {
    "title": "Make logs useful without recording personal data",
    "summary": "Levels, stable fields, correlation IDs, and secret redaction.",
    "goal": "Diagnose a problem in minutes from an actual request.",
    "when": "When logs are a wall of text or have no context.",
    "output": "Log policy, implementation, and investigation example.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "eventos": {
        "label": "Events",
        "placeholder": "e.g.: login, payment error"
      }
    },
    "template": "# Logs — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Events: {{eventos}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Structured format with stable fields: timestamp, level, event, requestId, opaque userId.\n- Levels with meaning: error for actionable failures, warn for recoverable ones.\n- Never register passwords, tokens, cookies or complete bodies.\n- Mask emails and identifiers when they are not necessary.\n- Message with enough context to reproduce.\n- Declared retention.\n\n## Restrictions\n- {{restricoes}}\n- No `console.log` of entire objects in production.\n- No stack traces for the client.\n\n## Acceptance criteria\n- [ ] A request can be followed from start to finish by requestId.\n- [ ] Automatic checking of prohibited patterns in logs.\n- [ ] Real sample attached, without personal data.\n\n## Deliverables\nPolicy, code, consultation example and writing checklist.",
    "skills": {
      "Security Review": "privacy in logs"
    }
  },
  "deploy-com-rollback": {
    "title": "Publish with a tested rollback path",
    "summary": "Post-deploy verification, compatible migrations and a return that does not depend on luck.",
    "goal": "Publish without fear because going back is a familiar step.",
    "when": "Before any changes that may start production.",
    "output": "Deployment checklist, abort criteria and rollback test.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "ambiente": {
        "label": "Environment",
        "placeholder": "e.g.: preview and production"
      }
    },
    "template": "# Deploy — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Environments: {{ambiente}}.\n\n## Objective\n{{objetivo}}.\n\n## Before\n- Build reproduced locally with the same runtime version.\n- Migrations compatible with the previous version.\n- Variables and secrets present in the target environment.\n- Defined success criteria (errors, latency, main function).\n\n## During\n- Publish in preview and execute the critical path.\n- Promote to production and observe for 10 minutes.\n- Register version, time and person responsible.\n\n## If it fails\n- Revert to previous version, do not fix in production.\n- Confirm that the data remains intact.\n- Write down the cause before trying again.\n\n## Restrictions\n- {{restricoes}}\n- No manual deployment of loose files.\n- No destructive migration without verified backup.\n\n## Acceptance criteria\n- [ ] Rehearsed and timed rollback.\n- [ ] Critical path verified in the published environment.\n- [ ] Deploy record accessible to the team.\n\n## Deliverables\nChecklist, test results and incident note.",
    "skills": {
      "Verification Before Completion": "post-deploy evidence"
    }
  },
  "csharp-testes-unitarios-net": {
    "title": "Test C# logic with xUnit without touching infrastructure",
    "summary": "Quick domain tests, edge cases, and names that explain behavior.",
    "goal": "Secure business rules in .NET before connecting to database or HTTP.",
    "when": "When C# logic is inside controllers or static methods that are difficult to test.",
    "output": "Design of tests, cases and minimum refactor for testability.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "regra": {
        "label": "business rule",
        "placeholder": "e.g.: maximum discount of 20%"
      }
    },
    "template": "# C# Tests — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Rule: {{regra}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Extract the rule to a pure type, with no EF Core or HTTP dependencies.\n2. Create a test project with xUnit.\n3. Cases: normal value, limit, above limit, null and negative input.\n4. Use names in the format Metodo_Cenario_ResultadoEsperado.\n5. Run `dotnet test` and confirm the duration.\n\n## Restrictions\n- {{restricoes}}\n- No mocks of types that have no behavior.\n- No tests that depend on culture or current date.\n\n## Acceptance criteria\n- [ ] Tests run without a network and without a database.\n- [ ] Each branch of the rule has a test.\n- [ ] Failure message identifies the scenario.\n\n## Deliverables\nTest design, minimal refactor and `dotnet test` output.",
    "skills": {
      "Test-Driven Development": "testing before extraction"
    }
  },
  "csharp-ef-core-consultas": {
    "title": "Optimize EF Core queries without hiding SQL",
    "summary": "Projections, AsNoTracking, pagination and reading the actual plan before optimizing.",
    "goal": "Reduce queries and data transferred with evidence.",
    "when": "When a listing slows to grow or triggers N+1 queries.",
    "output": "Diagnosis, revised consultations and measurements.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "listagem": {
        "label": "Listing",
        "placeholder": "e.g.: projects with member count"
      }
    },
    "template": "# EF Core Queries — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Target: {{listagem}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Enables SQL logs and counts queries per request.\n2. Project only the fields used in a DTO.\n3. Use `AsNoTracking()` when reading without changes.\n4. Replaces N+1 with projection or `Include()` justified.\n5. Pagination by cursor or key, not big `ToList()`.\n6. Measure before/after with representative data.\n\n## Restrictions\n- {{restricoes}}\n- No `ToList()` before filtering.\n- No loading full entities to show three fields.\n- No optimizing without measuring.\n\n## Acceptance criteria\n- [ ] Number of consultations per registered request.\n- [ ] Indexes created with migration.\n- [ ] Time measured based on realistic volume.\n\n## Deliverables\nDiagnosis, diff, index migration and measurement table.",
    "skills": {
      "Source-Driven Development": "EF Core documentation"
    }
  },
  "python-limpeza-dados": {
    "title": "Clean a dataset without inventing missing values",
    "summary": "Profile, explicit rules, change reporting, and source data preserved.",
    "goal": "Prepare data for analysis with traceable decisions.",
    "when": "When there are duplicates, inconsistent dates or unfilled columns.",
    "output": "Reproducible script, quality report and final dataset.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "dataset": {
        "label": "Dataset",
        "placeholder": "e.g. sales.csv with 40 thousand lines"
      }
    },
    "template": "# Data cleaning — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Dataset: {{dataset}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Preserve the original file and work on a copy.\n2. Profile: types, nulls, duplicates, ranges, unique values.\n3. Define rules per column: convert, remove, keep or mark.\n4. Never fill in nulls with means without declaring it as an imputation.\n5. Record removed lines and reason.\n6. Validate before/after totals and manual sample.\n\n## Restrictions\n- {{restricoes}}\n- Without `inplace=True` that prevents reproduction.\n- No deleting outliers without reporting them.\n\n## Acceptance criteria\n- [ ] Script runs from scratch and produces the same result.\n- [ ] Report with counts by rule.\n- [ ] Final dataset with column dictionary.\n\n## Deliverables\nScript, report and final dataset with limitations note.",
    "skills": {
      "Doubt-Driven Development": "question assumptions"
    }
  },
  "python-cli-reproduzivel": {
    "title": "Turn a Python script into a reproducible CLI",
    "summary": "Validated arguments, useful help, exit codes and fixed environment.",
    "goal": "A tool that someone else runs without reading the code.",
    "when": "When a script with fixed paths passes from hand to hand.",
    "output": "CLI, lockfile, tests and usage examples.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tarefa": {
        "label": "Task",
        "placeholder": "e.g.: convert images in batches"
      }
    },
    "template": "# CLI Python — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Task: {{tarefa}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Arguments with types and help in Portuguese.\n- `--dry-run` to show what you would do without changing files.\n- Validation of paths before processing.\n- Exit codes: 0 success, 1 user error, 2 internal error.\n- Readable progress and final summary.\n- No deleting originals by default.\n\n## Restrictions\n- {{restricoes}}\n- No absolute paths of a machine in the code.\n- Without `except Exception` that swallows errors.\n\n## Acceptance criteria\n- [ ] `--help` explains each option.\n- [ ] Dry-run doesn't change anything.\n- [ ] Test with temporary folder.\n\n## Deliverables\nCode, lockfile, tests and command examples.",
    "skills": {
      "Source-Driven Development": "standard library"
    }
  },
  "documentacao-api-openapi": {
    "title": "Document an API from the actual contract",
    "summary": "OpenAPI generated from code, examples checked and errors documented.",
    "goal": "Allow integration without reading the implementation.",
    "when": "When an API exists but the documentation is out of date.",
    "output": "Contract, reference page and tested examples.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "api": {
        "label": "API",
        "placeholder": "e.g.: REST of projects"
      }
    },
    "template": "# API documentation — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). API: {{api}}.\n\n## Objective\n{{objetivo}}.\n\n## Content\n- Authentication and how to obtain credentials.\n- Each endpoint: method, path, parameters, body, responses and errors.\n- A real example of request and response per endpoint.\n- Pagination, limits and ordering.\n- Error codes with meaning and what to do.\n- Version and change policy.\n\n## Rules\n- Contract generated from the code or validated against it in CI.\n- Executed examples; no invented values.\n- Distinguish between mandatory and optional fields.\n\n## Restrictions\n- {{restricoes}}\n- No examples with production data.\n\n## Acceptance criteria\n- [ ] Contract validates and corresponds to actual routes.\n- [ ] A client can integrate with just the documentation.\n- [ ] Documented errors tested.\n\n## Deliverables\nOpenAPI, published page and script that validates the contract.",
    "skills": {
      "Documentation": "task structure"
    }
  },
  "changelog-e-release": {
    "title": "Prepare a changelog and release that is understood",
    "summary": "Group by impact, indicate breaking changes and link to real issues.",
    "goal": "Communicate changes without forcing anyone to read the diff.",
    "when": "Before a release with behavior changes.",
    "output": "Revised changelog, release notes and versioning checklist.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "versao": {
        "label": "Version",
        "placeholder": "e.g.: 1.4.0"
      }
    },
    "template": "# Changelog — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Version: {{versao}}.\n\n## Objective\n{{objetivo}}.\n\n## Structure\n- Added, changed, fixed, removed, security.\n- Each entry in a sentence, with the effect for whoever uses it.\n- Breaking changes in a highlighted section, with migration steps.\n- Links to issues or PRs when public.\n- Date and version at the top.\n\n## Rules\n- Do not list internal commits with no impact.\n- Do not promise unverified fixes.\n- Follow semantic versioning when applicable.\n\n## Restrictions\n- {{restricoes}}\n- No \"miscellaneous improvements\" as single input.\n\n## Acceptance criteria\n- [ ] All breaking changes have migration instructions.\n- [ ] Entries correspond to actual changes in the diff.\n- [ ] Version consistent with the impact.\n\n## Deliverables\nChangelog, release notes and checklist.",
    "skills": {
      "Documentation": "clarity by impact"
    }
  },
  "script-automacao-seguro": {
    "title": "Write a safe-to-run automation script",
    "summary": "Simulation mode, confirmation, backup and explicit limits.",
    "goal": "Automate repetitive tasks without risk of destroying data.",
    "when": "When a manual command is executed every week.",
    "output": "Script, dry-run, registration and recovery instructions.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "tarefa": {
        "label": "Task",
        "placeholder": "e.g.: rename files by date"
      }
    },
    "template": "# Secure automation — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Task: {{tarefa}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- `--dry-run` by default when there are changes to files.\n- Explicit confirmation for destructive operations.\n- Backup or reversible operation before changing.\n- Limit of items per run.\n- Record of what changed, with date and path.\n- Correct exit codes.\n\n## Restrictions\n- {{restricoes}}\n- No `eval` with non-validated variables.\n- No credentials in the script; read from the environment.\n- No running in production without review.\n\n## Acceptance criteria\n- [ ] Dry-run reviewed before the first real run.\n- [ ] Test folder test with strange cases.\n- [ ] Written recovery procedure.\n\n## Deliverables\nScript, example output, log and recovery guide.",
    "skills": {
      "Security Review": "destructive operations"
    }
  },
  "webhook-idempotente": {
    "title": "Receive webhooks without processing the same event twice",
    "summary": "Signature verification, idempotence, rapid response and reprocessing.",
    "goal": "Integrate an external service without duplicating effects or losing events.",
    "when": "When payments, submissions, or repositories send events.",
    "output": "Endpoint, verification, testing and reprocessing guide.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "servico": {
        "label": "Service",
        "placeholder": "e.g.: Stripe, GitHub"
      }
    },
    "template": "# Webhooks — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Service: {{servico}}.\n\n## Objective\n{{objetivo}}.\n\n## Requirements\n- Verify the signature with the service secret and compare in constant time.\n- Reject old orders outside the stated window.\n- Save the event ID and ignore repeats.\n- Reply 2xx quickly; process in the background.\n- Failures go to retry with limit and visibility.\n- Never trust the body to decide authorization.\n\n## Restrictions\n- {{restricoes}}\n- No client secrecy.\n- No processing events without verification.\n\n## Acceptance criteria\n- [ ] Re-sending the same event does not double the effect.\n- [ ] Invalid signature returns 400.\n- [ ] Failed event can be reprocessed manually.\n\n## Deliverables\nEndpoint, testing, registration and reprocessing procedure.",
    "skills": {
      "Security Review": "subscriptions and replay"
    }
  },
  "skill-para-a-equipa": {
    "title": "Pack the team’s knowledge into a skill",
    "summary": "Real conventions, precise triggers and limits — no magical instructions.",
    "goal": "Avoid repeating the same rules in each agent session.",
    "when": "When three people explain the same convention to the same agent.",
    "output": "SKILL.md, examples and review process.",
    "variables": {
      "dominio": {
        "label": "Domain",
        "placeholder": "e.g.: database migrations"
      },
      "fonte": {
        "label": "Source of truth",
        "placeholder": "e.g.: docs/adr and scripts/migrate"
      },
      "limites": {
        "label": "Limits",
        "placeholder": "What the skill can't do"
      }
    },
    "template": "# Team skill — {{dominio}}\n\n## Context\nThe team repeats instructions about {{dominio}}. Source of truth: {{fonte}}.\n\n## Structure\n1. `name` and `description` with when to use and when not to use.\n2. Numbered procedure, with real commands and expected result.\n3. Verification checklist.\n4. Anti-patterns observed in the project.\n5. Limits: {{limites}}.\n6. How to ask for help when the skill doesn't cover the case.\n\n## Rules\n- Instructions, not hidden scripts.\n- No permissions other than necessary.\n- No sensitive internal data.\n- Review by someone else before sharing.\n\n## Acceptance criteria\n- [ ] A new agent applies the skill without additional context.\n- [ ] The checklist catches a real error.\n- [ ] The skill does not encourage skipping tests.\n\n## Deliverables\nSKILL.md, two session examples and review note.",
    "skills": {
      "Skill Security Review": "audit before installing"
    }
  },
  "registar-decisao-arquitetura": {
    "title": "Record an architectural decision on two pages",
    "summary": "Context, options, decision, consequences and review date.",
    "goal": "Preserve your reasoning for those who arrive six months later.",
    "when": "When you choose a library, a standard, or a system boundary.",
    "output": "ADR, rejected alternatives and review conditions.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "decisao": {
        "label": "Decision",
        "placeholder": "e.g.: adopt local SQLite"
      }
    },
    "template": "# ADR — {{decisao}}\n\n## Context\n{{projeto}} ({{stack}}). Decision: {{decisao}}.\n\n## Objective\n{{objetivo}}.\n\n## Structure\n- Problem and forces at play (deadline, cost, team, operation).\n- Options considered, at least two.\n- Decision and main reason.\n- Positive and negative consequences.\n- Cost of reversal.\n- Date and responsible.\n\n## Rules\n- Verifiable facts, not disguised preferences.\n- Alternatives rejected with honest reason.\n- No hiding operational costs.\n\n## Restrictions\n- {{restricoes}}\n- No decisions without owner.\n\n## Acceptance criteria\n- [ ] Someone outside understands why he was chosen.\n- [ ] Negative consequences are written.\n- [ ] There is a condition to review.\n\n## Deliverables\nADR in the repository and link from the relevant code.",
    "skills": {
      "Doubt-Driven Development": "alternatives and reversal"
    }
  },
  "guia-primeiro-dia": {
    "title": "Write an employee's first day guide",
    "summary": "From clone to first checked commit, with timings and blockers.",
    "goal": "Reduce dependence on someone to configure the project.",
    "when": "When the installation only works with verbal help.",
    "output": "Tested guide, list of prerequisites and checkpoints.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "perfil": {
        "label": "Profile",
        "placeholder": "e.g.: new person in backend"
      }
    },
    "template": "# First day — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Reader: {{perfil}}.\n\n## Objective\n{{objetivo}}.\n\n## Structure\n1. Prerequisites with versions and official link.\n2. Clone, install and configure, in exact order.\n3. Checking after each block (command and expected result).\n4. Small and safe first commit.\n5. Where to ask for help and what to include in the request.\n6. Common errors with solution.\n\n## Rules\n- Commands can be copied and executed on a clean machine.\n- No steps that depend on undocumented privileged access.\n- Estimated time per block.\n\n## Restrictions\n- {{restricoes}}\n- No real credentials in the guide.\n\n## Acceptance criteria\n- [ ] Someone without context gets to the first commit.\n- [ ] Each block has verification.\n- [ ] No query is left without a point of contact.\n\n## Deliverables\nGuide, actual times and list of blocks found.",
    "skills": {
      "Documentation": "tasks and verification"
    }
  },
  "escolher-componentes-ui": {
    "title": "Choose UI components without falling into permanent dependency",
    "summary": "Compare libraries and components by license, accessibility, dependencies, and exit cost before integrating them.",
    "goal": "Choosing the right component with a decision you can reverse.",
    "when": "When you need an effect or pattern and there are five libraries promising the same.",
    "output": "Decision table, chosen component, license, and a removal plan.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "efeito": {
        "label": "Effect or pattern",
        "placeholder": "e.g.: card with spotlight and tilt"
      },
      "candidatos": {
        "label": "Candidates",
        "placeholder": "e.g.: Magic UI, React Bits, Aceternity"
      }
    },
    "template": "# Component choice — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}) needs: {{efeito}}.\n\n## Objective\n{{objetivo}}.\n\n## Candidates\n{{candidatos}}. For each one, record: official page, exact license, dependencies, keyboard support, bundle cost and whether the code is in the repository.\n\n## Rules\n- {{restricoes}}\n- “Free” does not mean “open source”: read the license and check if resale/redistribution is allowed.\n- Prefer copy-in (your code) to opaque runtime when the effect is small.\n- A decorative component cannot block content or focus.\n\n## Method\n1. Reproduce the effect in a sandbox with real content.\n2. Test keyboard, prefers-reduced-motion and a light background.\n3. Measure cost: dependencies added, bytes and work per frame.\n4. Choose and write how to remove what you chose.\n\n## Acceptance criteria\n- [ ] License registered and compatible with the intended use.\n- [ ] Works without a mouse and with reduced movement.\n- [ ] The decision can be reversed in a commit.\n\n## Deliverables\nDecision table, integrated component and removal note.",
    "skills": {
      "Impeccable": "containment and hierarchy",
      "Accessibility": "keyboard and movement"
    }
  },
  "auditar-skill-agente": {
    "title": "Audit a skill before giving it to the agent",
    "summary": "Read SKILL.md, the scripts and permissions, and decide if the skill is safe and useful for your repository.",
    "goal": "Avoid prompt injection, unexpected execution and access to secrets.",
    "when": "Before installing any skill from the community or an aggregator directory.",
    "output": "Verdict, evidence, necessary changes and an isolated test.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "skill": {
        "label": "Skill",
        "placeholder": "name or URL"
      },
      "risco": {
        "label": "What do I protect",
        "placeholder": "e.g.: secrets, migrations, production"
      }
    },
    "template": "# Skill audit — {{skill}}\n\n## Context\n{{projeto}} ({{stack}}). Skill to be evaluated: {{skill}}. Protect: {{risco}}.\n\n## Objective\n{{objetivo}}.\n\n## What to read\n1. Complete SKILL.md including activation description.\n2. Referenced scripts and what they write/execute.\n3. Configuration files, hooks and dependencies.\n4. License and repository origin.\n\n## Risk signs\n- Instructions to ignore rules, read secrets or send data out.\n- Destructive commands without confirmation.\n- Dependencies without fixed version or remote installation scripts.\n- Network access that is not explained by the skill function.\n\n## Rules\n- {{restricoes}}\n- Do not run the skill with real credentials.\n- Test in a disposable repository and with step-by-step approval.\n\n## Acceptance criteria\n- [ ] Verdict: use, use with changes or reject.\n- [ ] Each risk has a proof line/file.\n- [ ] There is a documented isolated test.\n\n## Deliverables\nShort report, proposed changes and final recommendation.",
    "skills": {
      "Security Review": "permissions and injection",
      "Doubt-Driven Development": "counterarguments"
    }
  },
  "documentar-componente": {
    "title": "Document a component for someone else to use",
    "summary": "Props, states, accessibility, examples, and limits — the documentation that prevents misuse.",
    "goal": "A component that explains itself and does not depend on who wrote it.",
    "when": "When a component is used by more than one screen.",
    "output": "Documentation page with API, examples, keyboard and limits.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "componente": {
        "label": "Component",
        "placeholder": "e.g.: CartaoProjeto"
      }
    },
    "template": "# Component documentation — {{componente}}\n\n## Context\n{{projeto}} ({{stack}}). Component: {{componente}}.\n\n## Objective\n{{objetivo}}.\n\n## Structure\n1. A sentence: what it is and when to use it.\n2. Minimum copyable example.\n3. API: each prop, type, default and effect.\n4. States: empty, loading, error, disabled, focus.\n5. Keyboard and screen reader: what works and what doesn't.\n6. Limits: sizes, long content, themes, reduced movement.\n7. Alternatives and why.\n\n## Rules\n- {{restricoes}}\n- Documents what the component does not do.\n- Examples with realistic content, not “foo/bar”.\n- No captures that do not match the current code.\n\n## Acceptance criteria\n- [ ] Can anyone use the component with just the page.\n- [ ] All examples compile.\n- [ ] The accessibility section is verifiable.\n\n## Deliverables\nDocs page, examples, and a list of known gaps.",
    "skills": {
      "Documentation": "structure and verification",
      "React Best Practices": "API and states"
    }
  },
  "migrar-dependencia": {
    "title": "Update a dependency without breaking the product",
    "summary": "Read the changelog, isolate the migration, run tests and measure the impact before generalizing.",
    "goal": "Update with evidence and a clear reversal path.",
    "when": "When a new version solves a problem or an old version is no longer supported.",
    "output": "Isolated diff, tests, measurements and reversal note.",
    "variables": {
      "projeto": {
        "label": "Project name",
        "placeholder": "e.g.: Norte Studio"
      },
      "stack": {
        "label": "Stack",
        "placeholder": "e.g.: Next.js 16, React 19, TypeScript"
      },
      "objetivo": {
        "label": "Purpose of this task",
        "placeholder": "What has to be done in the end"
      },
      "restricoes": {
        "label": "Restrictions",
        "placeholder": "Time, budget, compatibility, what not to touch"
      },
      "dependencia": {
        "label": "Dependency",
        "placeholder": "e.g.: next 15 → 16"
      },
      "risco": {
        "label": "Risk",
        "placeholder": "e.g.: breaking changes in routing"
      }
    },
    "template": "# Dependency migration — {{dependencia}}\n\n## Context\n{{projeto}} ({{stack}}). Migration: {{dependencia}}. Risk: {{risco}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Read the official changelog and migration guide; list breaking changes that affect you.\n2. Create a branch and update only that dependency.\n3. Runs types, lint, unit tests and E2E.\n4. Fixes one error category at a time, without opportunity refactors.\n5. Measure what can change: build, bundle, LCP.\n\n## Rules\n- {{restricoes}}\n- No updating unrelated dependencies in the same diff.\n- No muting type errors to “pass”.\n- If the migration is not safe, document the block and roll back.\n\n## Acceptance criteria\n- [ ] Tests pass and the production build works.\n- [ ] No unexplained changes in behavior.\n- [ ] There is an obvious rollback commit.\n\n## Deliverables\nDiff, test results, before/after measurements and risk score.",
    "skills": {
      "Source-Driven Development": "official changelog",
      "Verification Before Completion": "evidence"
    }
  },
  "cena-3d-otica-web": {
    "title": "Optical 3D scene with an honest fallback",
    "summary": "Build a Three.js scene with glass, metal and controlled light, measure the per-frame cost, and deliver a static alternative when there is no GPU or motion is reduced.",
    "goal": "Create a visually strong 3D scene that remains usable on modest laptops, phones and with reduced motion.",
    "when": "When a hero or demo needs glass, liquid metal or shaders without turning the page into a performance trap.",
    "output": "A parameterised scene, a static fallback, frame measurements and an explicit list of what depends on WebGL.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "cena": { "label": "Scene and materials", "placeholder": "e.g.: glass orb on brushed metal" },
      "aparelho": { "label": "Minimum target", "placeholder": "e.g.: integrated graphics laptop, iPhone SE" }
    },
    "template": "# Optical 3D scene — {{projeto}}\n\n## Context\nProject {{projeto}}, with {{stack}}. Intended scene: {{cena}}. Minimum target: {{aparelho}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Define the scene in real units and fix camera, exposure and environment map before adding effects.\n2. Use transmission, IOR and thickness for glass; roughness and anisotropy for metal. Avoid stacking bloom and blur without measurement.\n3. Cap DPR at 1.5, pause the loop outside the viewport and reduce quality in two steps before removing the scene.\n4. With prefers-reduced-motion or no WebGL, show a static image generated from the same framing.\n5. Measure frame time, texture memory and LCP in production, not only in development.\n\n## Constraints\n- {{restricoes}}\n- No external textures without a confirmed licence; never block interaction while the scene loads.\n- Do not hide essential content behind a canvas.\n\n## Acceptance criteria\n- [ ] The scene holds 30 fps on the minimum target or drops quality in a visible, documented way.\n- [ ] A static fallback exists with the same composition and alternative text.\n- [ ] The main content is readable before the canvas is ready.\n- [ ] No lost WebGL context error goes unrecovered.\n\n## Deliverables\nScene, quality controls, capture with and without WebGL, measurement table and licence note.",
    "skills": {
      "Three.js": "physical materials and context management",
      "Liquid Glass Web": "plausible optics and browser limits",
      "Verification Before Completion": "real measurements"
    }
  },
  "motion-graphics-cinetica": {
    "title": "Motion graphics with kinetic typography",
    "summary": "Design a short piece with kinetic type, a lower third and transitions, define the timeline in frames and validate the exported file.",
    "goal": "Produce a coherent, reusable audiovisual piece with rhythm, hierarchy and a verified export.",
    "when": "When you need an intro, a lower third or animated captions that do not look like a generic template.",
    "output": "A parameterised timeline, entrance and exit presets, an exported file and a validation checklist.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "peca": { "label": "Piece", "placeholder": "e.g.: 6 s intro with logo" },
      "duracao": { "label": "Duration and format", "placeholder": "e.g.: 6 s, 1920×1080, 30 fps" }
    },
    "template": "# Motion graphics — {{peca}}\n\n## Context\n{{projeto}} ({{stack}}). Piece: {{peca}}. Format: {{duracao}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Write the script in frames: entrance, tension, resolution. Every element has a narrative purpose.\n2. Define one type scale and a single chromatic accent; motion does not replace hierarchy.\n3. Animate transforms and opacity, avoid heavy per-frame blur, and keep text legible on a small screen.\n4. Create entrance, exit and lower-third presets with exposed parameters, not values hidden in code.\n5. Export and inspect the file: duration, resolution, burned-in captions or safe area, audio and cut frames.\n\n## Constraints\n- {{restricoes}}\n- No fonts without a commercial-use licence; do not depend on a paid service to render.\n- The reduced-motion version shows the final composition without animation.\n\n## Acceptance criteria\n- [ ] The piece reads without audio and with sound off.\n- [ ] The exported file has the declared duration and resolution.\n- [ ] No text leaves the safe area at 9:16 and 16:9.\n- [ ] The presets produce the same result across two runs.\n\n## Deliverables\nTimeline, presets, exported file, key-frame captures and a licence note for fonts and music.",
    "skills": {
      "Remotion": "React timeline and verifiable render",
      "Impeccable": "hierarchy and visual rhythm",
      "Apple Design Principles": "restraint and clarity"
    }
  },
  "jogo-loop-deterministico": {
    "title": "Browser game with a deterministic loop",
    "summary": "Implement a game loop with a fixed step, predictable input, correct pause and tests that replay the same session.",
    "goal": "Have a small game that does not depend on refresh rate and whose state can be reproduced and tested.",
    "when": "When you want to prototype a playable mechanic without inheriting frame-rate-dependent physics bugs.",
    "output": "Fixed-step loop, separation between simulation and render, replay tests and accessible controls.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "mecanica": { "label": "Core mechanic", "placeholder": "e.g.: dodge obstacles and collect energy" },
      "sessao": { "label": "Session length", "placeholder": "e.g.: 60 seconds" }
    },
    "template": "# Game loop — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Mechanic: {{mecanica}}. Session: {{sessao}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Separate simulation, render and input. The simulation advances in fixed steps with an accumulator and a catch-up cap.\n2. Make input deterministic: record events with a simulation timestamp, not the current keyboard state.\n3. Pause when the tab loses focus and resume without jumps; do not simulate in the background.\n4. Write a test that replays a session from a seed and compares the final state.\n5. Offer keyboard, touch and an alternative without fast flashes; document difficulty and goal.\n\n## Constraints\n- {{restricoes}}\n- No external assets without a licence; no audio autoplay on load.\n- Do not block the page with a global scroll lock.\n\n## Acceptance criteria\n- [ ] The same seed produces the same final state across two runs.\n- [ ] The game works at 30, 60 and 120 Hz without changing speed.\n- [ ] Pause, restart and focus loss do not corrupt state.\n- [ ] Every control is reachable by keyboard.\n\n## Deliverables\nLoop code, replay tests, a session capture and an accessibility note.",
    "skills": {
      "React Best Practices": "separate state from render",
      "Test-Driven Development": "deterministic replay",
      "Apple Design Principles": "predictable input"
    }
  },
  "auditoria-seguranca-profunda": {
    "title": "Defensive security audit",
    "summary": "Model threats, review trust boundaries, secrets, validation and dependencies, and deliver prioritised fixes with evidence.",
    "goal": "Reduce real risk without turning the audit into a tool checklist or exposing sensitive data in the report.",
    "when": "Before shipping an application with authentication, user data or external integrations.",
    "output": "Short threat model, findings with severity and evidence, applied fixes and accepted items with justification.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "superficie": { "label": "Exposed surface", "placeholder": "e.g.: public API, upload, webhooks" },
      "dados": { "label": "Data handled", "placeholder": "e.g.: email, files, session tokens" }
    },
    "template": "# Defensive audit — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Surface: {{superficie}}. Data: {{dados}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Draw the trust boundaries: browser, server, database, storage and external services. Mark who authenticates and who authorises.\n2. Review secrets, sessions, per-object access control, input validation, uploads, headers and error messages.\n3. Audit dependencies and install scripts; separate an exploitable vulnerability from a theoretical warning.\n4. Confirm every finding with a reproducible test or request, without using real third-party data.\n5. Fix what crosses boundaries first; record what is accepted and why.\n\n## Constraints\n- {{restricoes}}\n- Never paste keys, tokens or personal data into the report, issues or logs.\n- No aggressive load tests or exploitation outside your own environment.\n\n## Acceptance criteria\n- [ ] No secrets in code, assets or repository history.\n- [ ] Every private route validates session and resource ownership.\n- [ ] Invalid input returns a safe and useful error.\n- [ ] Every finding has severity, evidence and a fix or explicit acceptance.\n\n## Deliverables\nThreat model, findings table, fix diffs, verification commands and residual risk.",
    "skills": {
      "Security & Privacy": "trust boundaries and secrets",
      "Source-Driven Development": "fixes from official documentation",
      "Verification Before Completion": "evidence per finding"
    }
  },
  "lcp-custo-gpu": {
    "title": "Improve LCP and GPU cost with measurements",
    "summary": "Set a baseline, isolate what delays LCP and what consumes GPU, apply reversible cuts and repeat the measurement with the same methodology.",
    "goal": "Gain real speed without removing the visual identity or presenting numbers from different environments as a comparison.",
    "when": "When the page feels slow, the laptop gets hot or Lighthouse gets worse between versions.",
    "output": "Baseline, hypotheses, minimal changes, comparable measurements and what remains unresolved.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "pagina": { "label": "Measured page", "placeholder": "e.g.: homepage and /library" },
      "orcamento": { "label": "LCP budget", "placeholder": "e.g.: 2.5 s on fast 4G" }
    },
    "template": "# Measured performance — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Pages: {{pagina}}. Budget: {{orcamento}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Record the baseline in production or a production build, with the same network, CPU and GPU profile. State whether WebGL runs in software.\n2. Identify the LCP element and the resource delaying it: HTML, critical CSS, font, image or hydration.\n3. Measure the per-frame cost of shaders, particles and canvas; pause outside the viewport and reduce DPR before removing the effect.\n4. Apply one change at a time and repeat the same measurement; keep captures and the report JSON.\n5. Separate what improved in the lab from what improved in the field, and record what could not be measured.\n\n## Constraints\n- {{restricoes}}\n- Do not remove identity effects without data that justifies it.\n- Do not compare SwiftShader with a physical GPU as if it were the same condition.\n\n## Acceptance criteria\n- [ ] Before and after use the same build, page, viewport and profile.\n- [ ] LCP is within budget or there is a measured explanation for why it is not.\n- [ ] No animation blocks input or scrolling.\n- [ ] The report states what was measured and what was not.\n\n## Deliverables\nComparison table, Lighthouse reports, code changes, filmstrip captures and risk list.",
    "skills": {
      "Verification Before Completion": "measure before claiming gains",
      "Three.js": "per-frame cost and lifecycle",
      "React Best Practices": "hydration and render"
    }
  },
  "briefing-claude-codex": {
    "title": "Verifiable brief for Claude Code or Codex",
    "summary": "Turn a vague request into a brief with repository context, limits, observable criteria and verification gates for an autonomous agent.",
    "goal": "Get a correct, limited change from the agent, with execution evidence instead of a completion claim.",
    "when": "Before handing a non-trivial task to an agent that can edit and execute code.",
    "output": "Paste-ready brief, verification plan, stop policy and an exact definition of done.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "agente": { "label": "Target agent", "placeholder": "e.g.: Claude Code" },
      "prova": { "label": "Required evidence", "placeholder": "e.g.: tests, capture, measurement" }
    },
    "template": "# Agent brief — {{projeto}}\n\n## Context\nProject {{projeto}}, with {{stack}}. Agent: {{agente}}. Required evidence: {{prova}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Read the relevant files and restate the current state as verifiable facts before proposing changes.\n2. Declare the scope: files it may touch, files it must not touch and behaviour that must not change.\n3. Work in small steps, with a test or inspection after each one; do not accumulate unvalidated changes.\n4. When blocked, stop and explain the blocker; do not invent results or weaken tests.\n5. Finish with the list of commands run, the real result and what was left unverified.\n\n## Constraints\n- {{restricoes}}\n- No push, deploy, migration or production data change without explicit authorisation.\n- No new dependencies without a cost and licence justification.\n\n## Acceptance criteria\n- [ ] The requested behaviour exists and is demonstrated.\n- [ ] The declared tests and checks were executed, not just written.\n- [ ] There are no changes outside the agreed scope.\n- [ ] The final report separates what was verified from what was not.\n\n## Deliverables\nFinal brief, diff, commands with exit codes, visual evidence where applicable and residual risk.",
    "skills": {
      "Executing Plans": "explicit steps and criteria",
      "Verification Before Completion": "evidence before concluding",
      "Context Compression": "short, factual handoff"
    }
  },
  "documentacao-viva": {
    "title": "Living documentation from the real code",
    "summary": "Write short, verifiable documentation from current behaviour, with executed examples and declared limits.",
    "goal": "Reduce repeated questions and avoid documentation that describes a version that no longer exists.",
    "when": "When the README, guides or comments have drifted from the real behaviour of the product.",
    "output": "Revised document, tested examples, decision index and a list of what remains undocumented.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "publico": { "label": "Audience", "placeholder": "e.g.: first-time contributors" },
      "fonte": { "label": "Source of truth", "placeholder": "e.g.: routes, tests, schema" }
    },
    "template": "# Living documentation — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Audience: {{publico}}. Source of truth: {{fonte}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. Read the code, routes, tests and schema before writing; mark every claim with the source that supports it.\n2. Write for a concrete task: install, run, contribute, solve an error. Remove history that does not help a decision.\n3. Run every command and example in a clean copy; fix the example or the text, never both at once.\n4. Declare limits, requirements and what the documentation does not cover.\n5. Link decisions to dates and considered alternatives, so the next person understands why.\n\n## Constraints\n- {{restricoes}}\n- No outdated screenshots without a version caption; no untested commands.\n- Do not promise compatibility the code does not guarantee.\n\n## Acceptance criteria\n- [ ] Every command was run against the current version.\n- [ ] Every described path points to files that exist.\n- [ ] Limitations and requirements are explicit.\n- [ ] A newcomer can complete the task without outside help.\n\n## Deliverables\nRevised document, record of commands run, gap list and review date.",
    "skills": {
      "Source-Driven Development": "documentation faithful to code",
      "Writing Plans": "structure before writing",
      "Verification Before Completion": "executed examples"
    }
  },
  "testes-acessibilidade-contrato": {
    "title": "Accessibility tests and interface contract",
    "summary": "Cover keyboard, focus, contrast, enlarged text and empty states with tests that fail for a readable reason, not fragile snapshots.",
    "goal": "Prevent accessibility and contract regressions without making the suite slow or impossible to maintain.",
    "when": "When an interface grows and the existing tests only check that the page opens.",
    "output": "Focused tests per flow, cause fixes, axe report and criteria for skipped tests.",
    "variables": {
      "projeto": { "label": "Project name", "placeholder": "e.g.: Norte Studio" },
      "stack": { "label": "Stack", "placeholder": "e.g.: Next.js 16, React 19, TypeScript" },
      "objetivo": { "label": "Purpose of this task", "placeholder": "What has to be done in the end" },
      "restricoes": { "label": "Restrictions", "placeholder": "Time, budget, compatibility, what not to touch" },
      "fluxo": { "label": "Critical flow", "placeholder": "e.g.: search, filter and detail" },
      "norma": { "label": "Standard or criterion", "placeholder": "e.g.: WCAG 2.2 AA" }
    },
    "template": "# Accessibility tests — {{projeto}}\n\n## Context\n{{projeto}} ({{stack}}). Flow: {{fluxo}}. Criterion: {{norma}}.\n\n## Objective\n{{objetivo}}.\n\n## Method\n1. List the flow states: initial, loading, empty, error, success and reduced motion.\n2. Write tests around observable behaviour: accessible name, focus order, Escape, focus return and state announcement.\n3. Run axe on the page and on each open state; treat every finding as a suspicion until you check the real element.\n4. Test text at 200 per cent and a 320 px viewport before calling it responsive.\n5. Mark skipped tests with a reason, environment and reactivation condition.\n\n## Constraints\n- {{restricoes}}\n- Do not disable accessibility rules to make the suite pass.\n- Do not depend on fragile CSS selectors when a role or accessible name exists.\n\n## Acceptance criteria\n- [ ] The whole flow works with a keyboard alone.\n- [ ] Focus is visible and returns to the trigger when dialogs close.\n- [ ] AA contrast for normal text in both themes.\n- [ ] Every skipped test has a reason and a reactivation condition.\n\n## Deliverables\nNew tests, cause fixes, axe report before and after, and a list of justified exclusions.",
    "skills": {
      "Test-Driven Development": "behaviour-driven tests",
      "Security & Privacy": "safe states and messages",
      "Impeccable": "focus, contrast and legibility"
    }
  },
  "video-codigo-remotion": {
    title: "Create video with code, from script to final file",
    summary: "Frame-based composition, deterministic time and reproducible rendering — without depending on a graphics editor.",
    goal: "Produce a short video piece that can be regenerated from the code, with its parameters recorded.",
    when: "When you need intros, lower thirds, animated demos or recurring series content.",
    output: "Composition, presets, a timed script and a rendered file with the parameters used.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g.: Norte Studio", defaultValue: "my project" },
      stack: { label: "Video stack", placeholder: "e.g.: Remotion 4, React, TypeScript", defaultValue: "Remotion with React and TypeScript" },
      peca: { label: "Piece", placeholder: "e.g.: 6 s intro with logo and lower third", defaultValue: "6 s intro with logo and lower third" },
      duracao: { label: "Duration and format", placeholder: "e.g.: 6 s, 1920×1080, 30 fps", defaultValue: "6 s, 1920×1080, 30 fps" },
      marca: { label: "Brand", placeholder: "Colours, type and what cannot change", defaultValue: "signal green on black, a single typeface" },
      publico: { label: "Audience", placeholder: "Where the piece will appear", defaultValue: "the opening of technical videos" },
      resultado: { label: "Expected result", placeholder: "What the piece must communicate", defaultValue: "product name and a supporting line legible on a phone" },
      restricoes: { label: "Constraints", placeholder: "Licences, brands, render time", defaultValue: "no copyrighted music; render under 60 s on a modest machine" },
    },
    template: `# Video by code — {{projeto}}

## Context
{{projeto}} uses {{stack}}. Piece: {{peca}}. Format: {{duracao}}. Audience: {{publico}}.

## Goal
{{resultado}}, with motion that serves the message and not the other way round.

## Constraints
- {{restricoes}}
- No assets without a verified licence; state the origin of every image, sound or typeface.
- Time is deterministic: the same frame must produce the same result.
- No animation that depends on the machine's real speed.

## Timed script
1. 0–1 s: entry. One visual idea; no running text.
2. 1–4 s: main message. Large type, contrast measured on the worst frame.
3. 4–5 s: support (lower third or product detail).
4. 5–6 s: exit. Keep the last frame readable as a thumbnail.

## Implementation
- Per-frame components with \`useCurrentFrame\` and \`interpolate\`; no \`setTimeout\`.
- Duration and scale presets in a single config file.
- Brand: {{marca}} applied through tokens, not scattered values.
- Low-resolution test render before the final one.

## Acceptance criteria
- [ ] The video renders twice with the same result (compare checksum or frames).
- [ ] Text contrast ≥ 4.5:1 on every frame where it appears.
- [ ] No frame with the logo cropped or outside the safe area.
- [ ] Every asset has a recorded origin and licence.

## Validation
Run the render, extract three frames (entry, middle, exit) and check them. Record resolution, fps, real duration and render time.

## Example input (illustrative)
A 6 s piece for a design tool, green on black, name and one line.

## Example output (illustrative)
A composition with four scenes, a script table, three checked frames and an MP4 with parameters in a README. The examples are illustrative, not a measured result.`,
    skills: {
      "Remotion Best Practices": "composition, time and render",
      "Motion Graphics": "rhythm and hierarchy in motion",
    },
  },
  "shader-simulacao-fluidos": {
    title: "Write a fluid simulation in WebGL with a budget",
    summary: "GPU simulation with passes, adaptive resolution and a fallback that does not pretend to be the same effect.",
    goal: "Have an interactive fluid effect that runs at 60 fps on a modest machine and degrades honestly.",
    when: "When you want a reactive background or visualiser without importing a whole engine.",
    output: "Shader, passes, quality controls, frame measurements and a declared fallback.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g.: Norte Studio", defaultValue: "my project" },
      stack: { label: "Graphics stack", placeholder: "e.g.: Three.js, GLSL, WebGL2", defaultValue: "Three.js with GLSL over WebGL2" },
      cena: { label: "Scene", placeholder: "What the fluid represents", defaultValue: "green ink reacting to the pointer on a dark background" },
      alvo: { label: "Performance target", placeholder: "e.g.: 60 fps at 1440×900 on integrated graphics", defaultValue: "60 fps at 1440×900 on integrated graphics" },
      aparelho: { label: "Devices to test", placeholder: "Modest desktop and a phone", defaultValue: "laptop with integrated graphics and a 2021 phone" },
      orcamento: { label: "GPU budget", placeholder: "e.g.: 4 ms per frame", defaultValue: "4 ms per frame in the worst case" },
      restricoes: { label: "Constraints", placeholder: "No paid dependencies, reduced motion", defaultValue: "no paid libraries; respect prefers-reduced-motion" },
    },
    template: `# Fluid simulation — {{projeto}}

## Context
{{projeto}} ({{stack}}). Scene: {{cena}}.

## Goal
An interactive effect that meets {{alvo}} and stays legible when there is no dedicated GPU.

## Constraints
- {{restricoes}}
- Do not copy third-party shaders without a licence; if you adapt one, cite the origin and licence.
- Interface text never sits over the noisiest area without measured contrast.

## Pass architecture
1. Velocity advection.
2. Divergence and pressure (Jacobi with limited iterations).
3. Gradient subtraction.
4. Colour advection and a dissipation pass.
5. Final composition, with HTML content on top.

## Adaptive quality
- Three levels: high, medium, low. Each changes the internal resolution, not the declared look.
- Measure frame time with \`performance.now\` in a moving window; drop a level after 30 frames above budget.
- With reduced motion, show a static gradient and do not simulate.

## Acceptance criteria
- [ ] The {{orcamento}} budget is met on {{aparelho}}.
- [ ] No perceptible frame drop while scrolling the page.
- [ ] A visible, usable fallback without WebGL2.
- [ ] Captures of the three levels and a record of the measured times.

## Validation
Measure on at least two devices, record median and worst case, and compare with the budget. If you cannot measure one of them, say so.

## Example input (illustrative)
An ink background reacting to the pointer, green on black, on a landing page.

## Example output (illustrative)
Four passes, three quality levels, a timing table and one capture per level. The examples are illustrative.`,
    skills: {
      "Three.js Shaders": "GLSL, uniforms and materials",
      "Three.js Postprocessing": "passes and cost",
    },
  },
  "refactor-estrutural-com-prova": {
    title: "Refactor a structure without breaking behaviour",
    summary: "Behaviour inventory, characterisation tests and reversible steps — instead of a blind rewrite.",
    goal: "Change the shape of the code while keeping observable behaviour and proving it.",
    when: "When a module grew too large, the boundaries no longer make sense or the cost of change went up.",
    output: "Step plan, characterisation tests, reviewed diff and rollback criteria.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g.: Norte Studio", defaultValue: "my project" },
      stack: { label: "Stack", placeholder: "e.g.: Next.js 16, TypeScript", defaultValue: "Next.js, React and TypeScript" },
      modulo: { label: "Module", placeholder: "Files or directory to refactor", defaultValue: "the search module" },
      sintoma: { label: "Symptom", placeholder: "What hurts today", defaultValue: "small changes require touching five files" },
      testes: { label: "Existing tests", placeholder: "What is already covered", defaultValue: "partial unit tests, no E2E" },
      restricoes: { label: "Constraints", placeholder: "Compatibility, deadlines, what not to touch", defaultValue: "do not change the public API or the data schema" },
      prazo: { label: "Work window", placeholder: "e.g.: one day, in steps", defaultValue: "one day, in reversible steps" },
    },
    template: `# Refactor with proof — {{modulo}}

## Context
{{projeto}} ({{stack}}). Target: {{modulo}}. Symptom: {{sintoma}}. Current coverage: {{testes}}.

## Goal
Reduce the cost of change without altering observable behaviour, within {{prazo}}.

## Constraints
- {{restricoes}}
- One step at a time, with the system working between steps.
- Never mix refactoring with new features in the same diff.

## Method
1. List the module's observable behaviours (inputs, outputs, effects, errors).
2. Write characterisation tests for the uncovered ones.
3. Draw the new boundaries and write one sentence per boundary explaining why.
4. Move code in small steps; run the tests at each step.
5. At the end, measure: files touched by a typical change, lines per module, test time.

## Acceptance criteria
- [ ] Characterisation tests pass before and after.
- [ ] No public API change without an explicit note.
- [ ] Any intermediate step can be reverted on its own.
- [ ] Before/after metrics are recorded.

## Validation
Run typecheck, lint and tests at the start and at the end. Compare the behaviour list with the test list. State what stayed uncovered.

## Example input (illustrative)
A search module with filters duplicated across three components.

## Example output (illustrative)
One query layer, characterisation tests and a five-step diff. The examples are illustrative.`,
    skills: {
      "Codebase Design": "boundaries and seams",
      "Code Review": "diff review",
    },
  },
  "preparar-release-honesto": {
    title: "Prepare a release with evidence, not optimism",
    summary: "A verifiable checklist, release notes without promises and a tested rollback plan.",
    goal: "Ship a version whose state can be explained to someone who was not in the process.",
    when: "Before a public release or a change that affects user data.",
    output: "Completed checklist, release notes, rollback plan and a list of accepted risks.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g.: Norte Studio", defaultValue: "my project" },
      stack: { label: "Stack", placeholder: "e.g.: Next.js, Postgres", defaultValue: "Next.js and Postgres" },
      versao: { label: "Version", placeholder: "e.g.: 0.28.0", defaultValue: "the next version" },
      publico: { label: "Who is affected", placeholder: "Users, team, public API", defaultValue: "current users" },
      riscos: { label: "Risks", placeholder: "Migrations, data, integrations", defaultValue: "a data migration and an authentication change" },
      rollback: { label: "Rollback", placeholder: "How to go back", defaultValue: "revert the deploy and the migration in the same window" },
      restricoes: { label: "Constraints", placeholder: "Window, approvals, freeze", defaultValue: "no Friday deploy; needs human review" },
    },
    template: `# Release {{versao}} — {{projeto}}

## Context
{{projeto}} ({{stack}}). Version: {{versao}}. Affected: {{publico}}. Risks: {{riscos}}.

## Goal
Ship with evidence of what was verified and what remains an accepted risk.

## Constraints
- {{restricoes}}
- No success claim without command output or a dated capture.
- Release notes do not promise what was not tested.

## Checklist
1. Production build from the final tree; no warning ignored without explanation.
2. Typecheck, lint and tests: paste the real result.
3. Migrations: rehearsed on a copy, reversible and timed.
4. Environment variables and secrets: present in the target, absent from the repository.
5. Accessibility and performance: one measurement before and after.
6. Observability: errors and latency visible; alert defined.
7. Rollback: {{rollback}} rehearsed, not just written.

## Acceptance criteria
- [ ] Every item has attached proof or is marked unverified.
- [ ] Release notes list changes, limitations and required migration.
- [ ] The rollback plan was executed in a test environment.

## Validation
Go through the checklist a second time as if you did not know the work. If an item has no proof, it fails.

## Example input (illustrative)
A release with a data migration and a new session.

## Example output (illustrative)
A checklist with 7 proofs, release notes in three sections and a timed rollback rehearsal. The examples are illustrative.`,
    skills: {
      "Verification Before Completion": "evidence before claims",
      "Security Review": "secrets and permissions",
    },
  },
  "auditoria-bundle-performance": {
    title: "Audit the bundle and loading with numbers",
    summary: "Separate what delays first paint from what delays interaction, and prove the gain with repeated measurements.",
    goal: "Reduce the weight sent to the browser without degrading functionality or accessibility.",
    when: "When TBT went up, first paint is slow or a new dependency entered the project.",
    output: "Bundle map, prioritised bottlenecks, measured changes and a before/after comparison.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g.: Norte Studio", defaultValue: "my project" },
      stack: { label: "Stack", placeholder: "e.g.: Next.js 16, Tailwind", defaultValue: "Next.js and Tailwind" },
      pagina: { label: "Page", placeholder: "/, /library", defaultValue: "/library" },
      metrica: { label: "Metric", placeholder: "LCP, INP, TBT, CLS", options: ["LCP", "INP", "TBT", "CLS"], defaultValue: "TBT" },
      orcamento: { label: "Budget", placeholder: "e.g.: 200 ms TBT on mobile", defaultValue: "200 ms TBT on simulated mobile" },
      aparelho: { label: "Measurement environment", placeholder: "4× CPU, slow network", defaultValue: "4× CPU and slow network, five runs" },
      restricoes: { label: "Constraints", placeholder: "Do not remove features", defaultValue: "do not remove features or change visible behaviour" },
    },
    template: `# Bundle audit — {{projeto}}

## Context
{{projeto}} ({{stack}}), page {{pagina}}. Target metric: {{metrica}}.

## Goal
Meet {{orcamento}}, measured on {{aparelho}}, without breaking what exists.

## Constraints
- {{restricoes}}
- No optimisation without measurement; no swapping libraries on intuition.
- Keep accessibility and keyboard navigation intact.

## Method
1. Baseline: five runs, median and worst case. Record the build version.
2. Bundle map: largest chunks, duplications, transitive dependencies, server-only code in the client.
3. Prioritise by impact on the metric, not by raw size.
4. One change at a time: code splitting, dynamic import, replacing a heavy dependency, deferring non-critical work.
5. Measure again in the same environment and compare.

## Acceptance criteria
- [ ] Before/after table with median and worst case.
- [ ] No CLS or accessibility regression.
- [ ] Every removed dependency has a justification and an alternative.
- [ ] The gain reproduces on a second run.

## Validation
Run the same tool in the same environment twice. If the numbers differ by more than 10%, investigate before concluding.

## Example input (illustrative)
A library page with 700 KB of JavaScript and 140 ms TBT.

## Example output (illustrative)
Two deferred chunks, one replaced dependency and a median TBT of 95 ms across five runs. The examples are illustrative.`,
    skills: {
      "React Best Practices": "render costs and splitting",
      "Optimize Web Animations": "work on the compositor",
    },
  },
  ...PROMPT_EN_038,
  ...SECURITY_PROMPT_EN,
};
