/**
 * English editions of trail notes, examples, exercises, glossary definitions
 * and curated packs. Generated from their Portuguese source modules and
 * validated by tests/editorial-en.test.ts. Checked in; never fetched at runtime.
 */

export type TrailNotesTranslation = {
  prerequisites: string[];
  exercise: string;
  pitfalls: { problem: string; fix: string }[];
  completion?: string[];
};

export type TrailPracticeTranslation = { title: string; brief: string; check: string };

export const TRAIL_NOTES_EN: Record<string, TrailNotesTranslation> = {
  "primeira-semana": {
    "prerequisites": [
      "A computer with internet access",
      "Permission to install programs",
      "No prior experience"
    ],
    "exercise": "Create a folder called hello, an index.html file with your title, open it in the browser and make the first commit of that file.",
    "pitfalls": [
      {
        "problem": "The command is not recognized in the terminal",
        "fix": "Close and reopen the terminal after installing; on Windows check that the option to add to PATH was selected."
      },
      {
        "problem": "Git asks for name and email before the first commit",
        "fix": "Run git config --global user.name and user.email once. You do not need to repeat it per project."
      },
      {
        "problem": "The page opens blank",
        "fix": "Confirm that the file is called index.html and that it is in the same folder where you ran the command."
      }
    ]
  },
  "frontend-primeiro-site": {
    "prerequisites": [
      "Know how to create and save files",
      "An installed editor",
      "Want to see the result in the browser"
    ],
    "exercise": "Build a section with a title, two paragraphs and a button. Change the spacing between them until the eye rests.",
    "pitfalls": [
      {
        "problem": "Layout pops on small screens",
        "fix": "Use a grid with collapsing columns (grid-template-columns: 1fr) and test at 375px before adding more."
      },
      {
        "problem": "Unreadable gray text",
        "fix": "Measure contrast: normal text needs 4.5:1. A darker gray does more than increase the size."
      }
    ]
  },
  "csharp-do-zero": {
    "prerequisites": [
      "Terminal notions",
      "Windows, macOS or Linux",
      "Disk space for the SDK"
    ],
    "exercise": "Create a minimal API with a /ola endpoint that returns your name and confirms it in the browser before adding anything else.",
    "pitfalls": [
      {
        "problem": "dotnet is not recognized",
        "fix": "Install the SDK (not just the runtime) and reopen the terminal. dotnet --info should show the version."
      },
      {
        "problem": "Conflict between .NET versions",
        "fix": "A global.json in the project root fixes the SDK version and prevents an update from changing the behavior."
      }
    ]
  },
  "python-primeiro-servico": {
    "prerequisites": [
      "Python installed",
      "Know how to run a script",
      "Understanding HTTP helps, but is not mandatory"
    ],
    "exercise": "Exposes an endpoint that receives a name and returns a validated greeting. Test with an invalid name and see the error.",
    "pitfalls": [
      {
        "problem": "It works on your machine and fails on another",
        "fix": "Fix dependencies in a lockfile and use one virtual environment per project. That's the point of UV."
      },
      {
        "problem": "The server does not reload",
        "fix": "Confirm that you are running with --reload and that the file has the name that the command indicates."
      }
    ]
  },
  "ia-no-editor": {
    "prerequisites": [
      "A project in a Git repository",
      "An editor with terminal",
      "Habit of reviewing diffs"
    ],
    "exercise": "Ask the agent for a small change, review the diff line by line and run the tests before accepting. If you can't explain a line, don't accept it.",
    "pitfalls": [
      {
        "problem": "The agent invents an API that doesn't exist",
        "fix": "It gives you indexed documentation and asks to cite the file where you saw the function. No source, check before using."
      },
      {
        "problem": "Unexpected costs due to huge context",
        "fix": "Limits the context to the relevant directory, uses rules in AGENTS.md, and avoids attaching the entire repository."
      }
    ]
  },
  "design-para-devs": {
    "prerequisites": [
      "A browser with devtools",
      "The desire to delete what is no longer useful"
    ],
    "exercise": "Choose a page of yours and reduce it to three levels of text and an accent color. If something competes with the title, remove it or attenuate it.",
    "pitfalls": [
      {
        "problem": "Everything seems equally important",
        "fix": "Hierarchy is made with size, weight and space — not with more colors. A single accent arrives."
      },
      {
        "problem": "Non-contrast glass",
        "fix": "Ensures a solid surface beneath the text and forehead with light, dark background and image."
      }
    ]
  },
  "stack-gratuita": {
    "prerequisites": [
      "A small project to publish",
      "Email account",
      "No credit cards"
    ],
    "exercise": "Publish a static page and open it on mobile. Records how long it took from commit to live.",
    "pitfalls": [
      {
        "problem": "The free plan has limits that you haven't read",
        "fix": "Confirm traffic, running hours and number of projects before assuming it works. Boundaries change."
      },
      {
        "problem": "Free database falls asleep",
        "fix": "Checks the vendor's suspension policy and prepares a plan for slow first access."
      }
    ]
  },
  "skills-com-qualidade": {
    "prerequisites": [
      "An agent with skills support (Claude Code, Codex, Cursor or OpenCode)",
      "A disposable repository to test",
      "Ability to read a SKILL.md and the scripts it invokes"
    ],
    "exercise": "Install a single method skill, use it on a small task and write three lines: what changed in the decision, what it cost in context and whether you would keep it.",
    "pitfalls": [
      {
        "problem": "You installed an entire collection and the agent slowed down",
        "fix": "Removes the set and installs only the required skill. Each description occupies context in every conversation."
      },
      {
        "problem": "The skill seems popular but the instructions are vague",
        "fix": "Facilities count use, not quality. Read SKILL.md: if it doesn't have verifiable steps, don't promote it."
      },
      {
        "problem": "The skill asks for permissions that you don't need",
        "fix": "Run the agent in pass-through mode and limit the working directory. A skill shouldn't need your entire home."
      }
    ]
  },
  "seguranca-essencial": {
    "prerequisites": [
      "Your service or repository",
      "Accessing vendor settings",
      "Authorization to test your own network"
    ],
    "exercise": "Enable 2FA on a critical account and run a secrets scanner on your repository. Correct the first result before continuing.",
    "pitfalls": [
      {
        "problem": "A key appeared in the Git history",
        "fix": "Revoke the key immediately. Deleting the commit is not enough: the history may have already been copied."
      },
      {
        "problem": "Network tools on third-party systems",
        "fix": "Only on your infrastructure or with written authorization. Otherwise, it is intrusion, even with good intentions."
      }
    ]
  },
  "web-html-css-js": {
    "prerequisites": [
      "An installed text editor",
      "I want to open the browser to test",
      "No framework needed"
    ],
    "exercise": "Builds a contact page with name, email and message, validates the fields in JavaScript and shows the error next to the field, not in an alert.",
    "pitfalls": [
      {
        "problem": "CSS does not load and the page is unstyled",
        "fix": "Confirm the relative path in the <link> and open DevTools → Network. A 404 in style.css explains everything; absolute paths break into subfolders."
      },
      {
        "problem": "The form reloads the page when submitting",
        "fix": "event.preventDefault() is missing from the submit handler. Without this, the browser navigates and the JavaScript you wrote never shows the result."
      }
    ],
    "completion": [
      "The page opens at 375 px and 1440 px without horizontal scrolling.",
      "The form shows one error per field and a success status, without alert().",
      "The published URL loads and the form works in an incognito window."
    ]
  },
  "typescript-progressivo": {
    "prerequisites": [
      "JavaScript with functions, objects and arrays",
      "Node.js installed",
      "A small project to try"
    ],
    "exercise": "Types the response from an API and validates it at runtime. Then an invalid object is passed: the compiler must accept the test, but validation must reject it.",
    "pitfalls": [
      {
        "problem": "The compiler accepts it, but the API returns something else",
        "fix": "Types do not exist at runtime. Validates JSON at the border with Zod or equivalent; the type should come from validation, not an assertion."
      },
      {
        "problem": "Calling strict part hundreds of errors",
        "fix": "Turn on one option at a time and resolve by folder. Turning strict off forever swaps visible bugs for silent bugs."
      }
    ],
    "completion": [
      "tsc --noEmit passes without any new in the changed code.",
      "There is at least one external data validation with invalid input test.",
      "CI runs type checking and the build fails when it fails."
    ]
  },
  "react-next-producao": {
    "prerequisites": [
      "Modern JavaScript and JSX",
      "Node.js 20 or higher",
      "Understanding HTTP and forms"
    ],
    "exercise": "Builds a task list with data uploaded to the server and an action that persists. Then test the complete flow in a real browser.",
    "pitfalls": [
      {
        "problem": "'use client' spread throughout the application",
        "fix": "Moves events and state to small sheets. If a component only formats data, it can stay on the server and save the browser JavaScript."
      },
      {
        "problem": "The page works in dev and fails in build",
        "fix": "Run npm run build and npm start before publishing. Access to window, cookies or env outside the right place only appears in the production build."
      }
    ],
    "completion": [
      "The production build passes and the application starts with next start.",
      "A Playwright test covers the main flow against the build, not just against the dev server.",
      "The deployment has a preview per branch and a tested rollback."
    ]
  },
  "git-github-colaboracao": {
    "prerequisites": [
      "Git installed and configured",
      "GitHub account",
      "A repository for you to train"
    ],
    "exercise": "Create a branch, make two small commits, open your pull request, review the diff and integrate. Then undo a commit with revert and explain the result.",
    "pitfalls": [
      {
        "problem": "The push is rejected because the remote advanced",
        "fix": "Do git pull --rebase (or merge) and resolve conflicts locally. Do not use push --force on a shared branch."
      },
      {
        "problem": "A secret entered a commit",
        "fix": "Revoke the key first. Then remove it from the history with git filter-repo, but assume it may have already been copied."
      }
    ],
    "completion": [
      "Your pull request has a description with the problem, decision and how to test.",
      "CI runs the pull request and blocks the merge when it fails.",
      "You know how to undo a change published with revert without rewriting history."
    ]
  },
  "bases-de-dados": {
    "prerequisites": [
      "Basic Terminal and Docker",
      "Understanding an HTTP API",
      "Want to write SQL by hand"
    ],
    "exercise": "Model authors and books, create tables with foreign keys, insert data and write a query with JOIN and count by author.",
    "pitfalls": [
      {
        "problem": "Migration works locally and fails in production",
        "fix": "The local database has another version or different data. Apply migrations to a copy with the same schema and test rollback."
      },
      {
        "problem": "Slow query without index",
        "fix": "Run EXPLAIN ANALYZE, confirm the filtered column and create the right index. An additional index also delays writing."
      }
    ],
    "completion": [
      "The schema has foreign keys and a migration successfully applied and rolled back.",
      "A JOIN query returns the expected result and the plan shows index usage.",
      "The tests run against real PostgreSQL, not just in-memory SQLite."
    ]
  },
  "claude-code-e-codex": {
    "prerequisites": [
      "A repository with tests",
      "Node.js and a terminal",
      "Account or key for the chosen supplier"
    ],
    "exercise": "Request a small change with written criteria, review the diff line by line and run the tests. If the agent doesn't cite the right file, it corrects the context instead of repeating the request.",
    "pitfalls": [
      {
        "problem": "The agent changes files it shouldn't",
        "fix": "Write the prohibitions in AGENTS.md/CLAUDE.md and run in approval mode. Confirms the working directory before accepting."
      },
      {
        "problem": "The answer seems right but the test fails",
        "fix": "The agent's departure is not evidence. Run the commands and read the complete error; if he invented an API, ask for the source or check the documentation."
      }
    ],
    "completion": [
      "There is a project rules file with actual commands and three prohibitions.",
      "A generated change was reviewed and the tests passed without changing assertions.",
      "Can you explain each line of the accepted diff."
    ]
  },
  "mcp-em-pratica": {
    "prerequisites": [
      "A configured agent",
      "Understanding tokens and permissions",
      "A throwaway project to test"
    ],
    "exercise": "Activates Playwright MCP and asks the agent to open a local page and describe a console error. Confirms that the tool was called and deactivates it at the end.",
    "pitfalls": [
      {
        "problem": "The server appears in the list but the agent does not use it",
        "fix": "The tool description may not match the order. It explicitly asks for the tool and checks the MCP server logs."
      },
      {
        "problem": "A server requests a token with too many scopes",
        "fix": "Creates a read-only token for the required repository or organization. An MCP does not need full account access."
      }
    ],
    "completion": [
      "Two MCP servers are active with a written justification for each permission.",
      "An agent response depends on an actual call to the tool, verifiable in the logs.",
      "The tokens used have the smallest possible scope and were revoked at the end of the test."
    ]
  },
  "testar-e-depurar": {
    "prerequisites": [
      "A project with at least one testable function",
      "Node.js installed",
      "Access to browser DevTools"
    ],
    "exercise": "Reproduces a bug with a failing test, fixes it, and check that the test passes. Then the same flow runs in Playwright.",
    "pitfalls": [
      {
        "problem": "The test passes alone and fails in the suite",
        "fix": "There is shared state between tests. Cleans mocks and data in beforeEach; Independent testing is the only way to trust the suite."
      },
      {
        "problem": "Playwright selector breaks when CSS changes",
        "fix": "It uses getByRole and getByLabel, which describe what the user sees. Per-class selectors couple the test to the implementation."
      }
    ],
    "completion": [
      "There is a regression test that would fail if the bug came back.",
      "One main stream runs in Playwright against the production build.",
      "You know how to identify in DevTools whether the problem is network, JavaScript or layout."
    ]
  },
  "liquid-glass-e-3d": {
    "prerequisites": [
      "Solid CSS, including stacking and filters",
      "React or JavaScript for effects",
      "A browser with rendering DevTools"
    ],
    "exercise": "Creates a glass card over an image, with a chromatic border and reflection that follows the pointer. Measure the cost before and after activating it.",
    "pitfalls": [
      {
        "problem": "The glass appears gray and dull",
        "fix": "Lacks content underneath or sufficient contrast. The backdrop-filter blurs what is behind; on a plain background, there is nothing to blur."
      },
      {
        "problem": "Animation blocks scrolling on modest laptops",
        "fix": "Limits DPR, pauses off-screen and reduces particles. If the effect doesn't survive a 2019 laptop, it's not ready yet."
      }
    ],
    "completion": [
      "The text on the glass meets AA contrast on three different backgrounds.",
      "The effect pauses off-screen and turns off with prefers-reduced-motion.",
      "Lighthouse and the Performance dashboard show the before/after cost, with no regression greater than 10 points."
    ]
  },
  "publicar-projetos": {
    "prerequisites": [
      "Application running locally",
      "Repository on GitHub",
      "Account at an accommodation with a free plan"
    ],
    "exercise": "Publishes a preview of a branch, sets an environment variable, and rolls back to the previous version. Document the three steps.",
    "pitfalls": [
      {
        "problem": "It works locally and gives 500 in production",
        "fix": "Compares environment variables and runtime version. Read the hosting logs before changing code; the most common cause is a missing key."
      },
      {
        "problem": "Custom domain does not have HTTPS",
        "fix": "Wait for the certificate to be issued and confirm the DNS records. Do not publish sensitive data before the lock appears."
      }
    ],
    "completion": [
      "The production build runs locally with npm start (or equivalent).",
      "There is one preview URL per branch and one tested rollback.",
      "No secrets are in the repository and the logs from the first deploy have been read."
    ]
  },
  "video-motion": {
    "prerequisites": [
      "A computer that can play 1080p video",
      "Disk space for the original files",
      "A script or a 60-second idea"
    ],
    "exercise": "Record 30 seconds of screen, cut the silences, add a caption and export a 1080p MP4. Watch the result on a phone before showing it to anyone.",
    "pitfalls": [
      {
        "problem": "The video has black bars or is stretched",
        "fix": "Confirm the project aspect ratio before editing. If the destination is vertical, start the project in 9:16 instead of cropping at the end."
      },
      {
        "problem": "The audio is too quiet or clipping",
        "fix": "Keep peaks below -1 dB and listen on a phone. Normalising does not fix a recording with background noise."
      },
      {
        "problem": "The export takes forever and the file is huge",
        "fix": "Export a high-quality master and a web version at a suitable bitrate. Do not use the master for everything."
      }
    ],
    "completion": [
      "A master and a web version have been exported.",
      "Captions are legible and in sync.",
      "The video was watched on a phone before being shared."
    ]
  },
  "creative-coding-shaders": {
    "prerequisites": [
      "Modern JavaScript and a grasp of functions",
      "A browser with DevTools",
      "Willingness to measure frame time, not just watch the effect"
    ],
    "exercise": "Build a scene with 500 particles that reacts to the pointer, cap DPR at 1.5 and show a still image when prefers-reduced-motion is active.",
    "pitfalls": [
      {
        "problem": "The scene blocks scrolling and heats the laptop",
        "fix": "Pause the loop off-screen, reduce the particle count and cap DPR. Measure frame time before adding more layers."
      },
      {
        "problem": "The shader works in ShaderToy but not in the application",
        "fix": "ShaderToy provides its own uniforms and canvas. Port the fragment shader into your material and define the missing uniforms."
      },
      {
        "problem": "The effect is the only way to understand the information",
        "fix": "Add text, a still image or a motionless state. The experience cannot depend on WebGL."
      }
    ],
    "completion": [
      "The scene runs at 60 fps on a modest machine or degrades gracefully.",
      "A static alternative exists for prefers-reduced-motion.",
      "The WebGL context is released when the component leaves the screen."
    ]
  },
  "automacao-local": {
    "prerequisites": [
      "A repetitive task you have already done by hand",
      "Working knowledge of HTTP and JSON",
      "A service where you can test without third-party real data"
    ],
    "exercise": "Automate reading a public feed into a local note. Log the run, force a network failure and confirm that you get the notification and that the manual procedure works.",
    "pitfalls": [
      {
        "problem": "The flow runs but nobody knows what it did",
        "fix": "Log input, output and error for every run. Without history, automation hides the problem instead of solving it."
      },
      {
        "problem": "The credential is exposed in the flow",
        "fix": "Use environment variables or the tool's credential manager. Never paste keys into a shared node or a repository."
      },
      {
        "problem": "One API failure breaks the whole flow",
        "fix": "Define bounded retries, a notification and a manual path. Do not let the flow retry forever."
      }
    ],
    "completion": [
      "The flow has logs and a failure notification.",
      "Credentials are outside the versioned flow.",
      "A documented manual procedure exists for when automation fails."
    ]
  }
};

export const TRAIL_EXAMPLES_EN: Record<string, string[]> = {
  "primeira-semana": [
    "`code .` inside the project folder opens VS Code; If the command fails, open the editor and use File → Open Folder.",
    "`pwd` shows where you are, `ls` lists the files and `cd ola` goes into the folder. If `ls` doesn't show `index.html`, you're in the wrong folder.",
    "`git init`, `git add index.html`, `git commit -m \"primeira página\"`. `git log --oneline` must show exactly one commit.",
    "`npx create-next-app@latest ola --ts` creates the project; `npm run dev` opens in `http://localhost:3000` with the example page."
  ],
  "frontend-primeiro-site": [
    "In CSS, `display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));` creates responsive cards without media queries.",
    "`function Cartao({ titulo }: { titulo: string }) { return <h2>{titulo}</h2>; }` — a component is a function that returns JSX.",
    "`npx shadcn@latest init` and then `npx shadcn@latest add button`; the code appears in `components/ui/button.tsx`, not in an opaque dependency.",
    "`<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} />` should only run when `useReducedMotion()` is false.",
    "`npx lighthouse http://localhost:3000 --view` gives you LCP, CLS and TBT before publishing; Keep the report to compare."
  ],
  "csharp-do-zero": [
    "`dotnet --info` lists SDKs and runtimes. If no SDK appears, install the SDK and not just the runtime.",
    "`dotnet new webapi -n MinhaApi` and `code MinhaApi` (or open in Rider): the template already includes an `/weatherforecast` endpoint.",
    "`dotnet run` and opens `http://localhost:5xxx/swagger`; check that the contract shows the real endpoint.",
    "`dotnet new xunit -n MinhaApi.Tests` and `dotnet test`; a test that fails on purpose proves that the suite is running."
  ],
  "python-primeiro-servico": [
    "`uv init servico && cd servico && uv add fastapi uvicorn` creates `pyproject.toml` and `uv.lock` — the lockfile is what makes the installation reproducible.",
    "`class Pedido(BaseModel): nome: str; quantidade: int = Field(gt=0)` rejects zero quantity before reaching the logic.",
    "`uv run uvicorn main:app --reload` and opens `/docs`: OpenAPI is generated from types, not written by hand.",
    "`ollama run llama3.2` responds on the terminal; the API stays in `http://localhost:11434`, without sending data outside."
  ],
  "ia-no-editor": [
    "In Claude Code, `/init` reads the repository and proposes a `CLAUDE.md`; review it before accepting, because it is persistent context.",
    "A `AGENTS.md` with `npm test`, `npm run lint` and “do not change migrations” avoids half of the repeated questions.",
    "`claude mcp add playwright -- npx @playwright/mcp@latest` turns on a real browser; confirm with `/mcp` that the server appears.",
    "`npx vitest run` and `npx playwright test` before accepting the diff. If they don't run, the work is not verified."
  ],
  "design-para-devs": [
    "A scale of 14/16/20/28/40 px with 400/600 weights creates enough hierarchy for a landing page.",
    "`--bg`, `--surface`, `--line`, `--fg`, `--accent` in CSS custom properties change the entire theme in one place.",
    "`npx lucide` is not necessary: it only imports the icons used (`import { ArrowRight } from \"lucide-react\"`) to avoid inflating the bundle.",
    "`backdrop-filter: blur(14px) saturate(1.2)` requires content underneath; Without it, the panel just looks gray."
  ],
  "stack-gratuita": [
    "`docker run --name pg -e POSTGRES_PASSWORD=dev -p 5432:5432 -d postgres:17` gives you local Postgres without an account.",
    "`npx vercel` makes a preview; The free plan has limits on traffic and functions — read them before assuming you have enough.",
    "In the free Supabase, an inactive project can be paused; for a portfolio, confirms the pause policy.",
    "`npx excalidraw` does not exist: use `excalidraw.com` or the desktop app; exports SVG to the repository."
  ],
  "skills-com-qualidade": [
    "`npx skills add vercel-labs/skills --skill find-skills` installs discovery; asks “find a skill to audit accessibility” and check that the suggestion exists before installing.",
    "`npx skills add mattpocock/skills --skill grill-me` installs a small skill; the description must fit on one line and say when it is used.",
    "`npx impeccable install` installs design vocabulary; in Codex write `$impeccable` instead of `/impeccable`.",
    "`npx skills add obra/superpowers` installs the suite; for a single skill, confirm the name in the README before taking command."
  ],
  "seguranca-essencial": [
    "On Bitwarden, enable 2FA per authenticator app and store recovery codes outside of your phone.",
    "`gitleaks detect --source . --verbose` finds keys in history. If you find one, revoke it instead of deleting it from the commit.",
    "`npx semgrep --config auto .` runs community rules; review findings before silencing them.",
    "`nmap -sV 192.168.1.10` is only acceptable on your network. In third-party networks, it requires written authorization."
  ],
  "web-html-css-js": [
    "`npx serve .` publishes the current folder to `http://localhost:3000`; It's closer to real hosting than opening the file with double click.",
    "In DevTools → Elements, disable the CSS of a rule: if the layout falls, the rule was structural, not decorative.",
    "`document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); })` stops reloading and lets you see the result.",
    "`npx lighthouse http://localhost:3000 --only-categories=accessibility` shows missing labels and failed contrasts before publishing."
  ],
  "typescript-progressivo": [
    "`npx tsc --noEmit` checks without generating files; is the command that must run in the CI.",
    "With `strict: true`, `const nome: string | undefined` forces you to handle the missing case before using `nome.length`.",
    "`npm i zod` and `const Pedido = z.object({ nome: z.string().min(1) })` provide runtime validation and inferred type in the same place.",
    "`npx tsc --noEmit --watch` in one terminal and the editor in the other: the error appears before you reach the browser."
  ],
  "react-next-producao": [
    "`npx create-next-app@latest app --ts --tailwind --eslint` creates the base; reads the `app/page.tsx` generated before erasing.",
    "`npm run build && npm start` is the deployment test; `window` or env errors appear here, not in dev.",
    "`npx shadcn@latest add button` copies the component to `components/ui`; you can change it without forking a dependency.",
    "`npx playwright test --project=chromium` runs the real stream against the server you specify in `baseURL`."
  ],
  "git-github-colaboracao": [
    "`git status` and `git diff` before `git add -p`: you choose chunks, not entire files.",
    "`git switch -c fix/formulario` creates the branch; `git log --oneline main..HEAD` shows exactly what you are going to propose.",
    "`gh pr create --fill` opens the pull request from the commits; Please review the description before confirming.",
    "`git revert <sha>` creates a commit that undoes another. It is safe on shared branches, unlike `reset --hard`."
  ],
  "bases-de-dados": [
    "`docker run --name pg -e POSTGRES_PASSWORD=dev -p 5432:5432 -d postgres:17` and `docker exec -it pg psql -U postgres` give a real basis in minutes.",
    "`EXPLAIN ANALYZE SELECT ...` mostra tempo e plano; sem `ANALYZE` vês a estimativa, não a execução.",
    "`npx prisma migrate dev --name add_autores` gera SQL versionado; open the file in `prisma/migrations` and read it.",
    "`docker run --rm -e POSTGRES_PASSWORD=dev -p 5433:5432 postgres:17` on a separate port isolates testing from development."
  ],
  "claude-code-e-codex": [
    "`claude` opens the session in the current directory; `/init` proposes a CLAUDE.md and `/mcp` lists the connected servers.",
    "`codex` starts in approval mode; confirms the directory and template before accepting the first edit.",
    "A `AGENTS.md` with `npm test`, `npm run lint` and “do not change migrations” is read before each task.",
    "`git diff` after the session: if you can't explain a line, don't accept it."
  ],
  "mcp-em-pratica": [
    "`claude mcp add playwright -- npx @playwright/mcp@latest` turns on a real browser; `claude mcp list` confirms the status.",
    "`npx @modelcontextprotocol/inspector` opens an interface to test a server's tools before giving it to the agent.",
    "A read-only server must use a read-only token; confirms the scope in the vendor, not in the MCP documentation.",
    "Asks for a network capture or an actual page element: without calling the tool, the answer is general knowledge, not observation."
  ],
  "testar-e-depurar": [
    "`npx vitest run` runs once and leaves; `npx vitest` stays on watch. CI always uses the first one.",
    "`npx playwright test --ui` shows you step by step and captures the moment of failure.",
    "In DevTools → Sources, a breakpoint at `debugger` or the right line stops before the error and shows the actual state.",
    "`k6 run script.js` with 20 VUs measures p95; a load test with no duration limit is an attack on your own infrastructure."
  ],
  "liquid-glass-e-3d": [
    "`backdrop-filter: blur(14px) saturate(1.4)` is only noticeable with content behind; test on an image and on text, not on a plain background.",
    "`@media (prefers-reduced-motion: reduce)` should turn off 3D and animations, not just slow them down.",
    "`npm i three @react-three/fiber` and a scene with `dpr={[1, 1.5]}` limits the cost; without limit, a 3x screen multiplies pixels by nine.",
    "In DevTools → Rendering, activate Paint flashing: the areas that repaint each frame tell you where the cost is."
  ],
  "publicar-projetos": [
    "`npm run build && npm start` is the first production test; if it fails here, it's not worth publishing.",
    "`npx vercel` creates a preview linked to the folder; `npx vercel --prod` promotes, but only after testing.",
    "A missing variable should fail at startup with a clear message, not in the middle of a user request.",
    "In the hosting dashboard, confirm the previous deployment and rollback button before you need them."
  ],
  "video-motion": [
    "`ffmpeg -i input.mp4 -vf scale=-2:1080 -c:v libx264 -crf 20 output.mp4` creates a 1080p master; `-crf 20` is high quality, not a magic value for every case.",
    "In DaVinci Resolve, `File → Project Settings → Master Settings` sets resolution and frame rate before the first cut; changing them later shifts clips.",
    "`ffmpeg -i master.mp4 -vf subtitles=captions.srt output.mp4` burns in captions. For the web, prefer a separate `.vtt` file and keep the master clean.",
    "`ffprobe -v error -show_entries format=duration,size -of default=nw=1 master.mp4` confirms runtime and size before publishing."
  ],
  "creative-coding-shaders": [
    "`const dpr = Math.min(window.devicePixelRatio, 1.5); renderer.setPixelRatio(dpr);` caps the cost without making the scene visibly worse.",
    "`const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop()); observer.observe(canvas);` pauses the loop off-screen.",
    "A fragment shader starts with `void main() { vec2 uv = gl_FragCoord.xy / uResolution; gl_FragColor = vec4(uv, 0.0, 1.0); }` — confirm the coordinates before adding noise.",
    "`renderer.dispose(); geometry.dispose(); material.dispose();` releases WebGL resources when the component unmounts; without it, the context accumulates memory."
  ],
  "automacao-local": [
    "In n8n, the `Webhook` node gives you a test URL. Send JSON with `curl` and confirm the payload before wiring the rest of the flow.",
    "`docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n` runs n8n locally with persistent data.",
    "In Home Assistant, `Developer Tools → Template` tests an automation expression before you enable it.",
    "Keep keys in environment variables and use `{{ $env.MY_KEY }}`; never paste the key directly into an exported node."
  ]
};

export const TRAIL_PRACTICE_EN: Record<string, TrailPracticeTranslation[]> = {
  "primeira-semana": [
    {
      "title": "Publish a page with your name",
      "brief": "Create `index.html` with a title, a sentence about yourself and a link. Commit and publish to a branch `main`.",
      "check": "The public URL opens without login and `git log` shows two commits with different messages."
    },
    {
      "title": "Undo and recover",
      "brief": "Change the title, commit, and then use `git revert` to undo this change.",
      "check": "The file is returned to its previous title and the history maintains the three commits."
    }
  ],
  "frontend-primeiro-site": [
    {
      "title": "A reusable card",
      "brief": "Builds a component `Cartao` with title, description and action. Use it three times with different content and test at 320 px.",
      "check": "There is no horizontal scrolling at 320 px and the button focus is visible with Tab."
    },
    {
      "title": "Movement with switch",
      "brief": "Adds a soft input to the card and turns it off when `prefers-reduced-motion: reduce` is active.",
      "check": "With reduced motion emulation in DevTools, content appears immediately."
    }
  ],
  "csharp-do-zero": [
    {
      "title": "Endpoint with validation",
      "brief": "Creates `POST /tarefas` which rejects empty title with 400 and returns the created task with 201.",
      "check": "A request with `{\"titulo\":\"\"}` returns 400 with detail; a valid request returns 201 and the expected body."
    },
    {
      "title": "Test that fails before fix",
      "brief": "Write a test for the empty title, watch it fail, implement validation, and watch it pass.",
      "check": "`dotnet test` passes and the history shows validation to be added after the test."
    }
  ],
  "python-primeiro-servico": [
    {
      "title": "Validation at the border",
      "brief": "Adds an endpoint that receives email and rejects invalid formats with 422.",
      "check": "Testing with `nao-e-email` returns 422 and testing with a valid email returns 200."
    },
    {
      "title": "Reproducible execution",
      "brief": "Delete the virtual environment, reinstall it from the lockfile and run the tests.",
      "check": "`uv sync --frozen` and `uv run pytest` pass in a clean folder."
    }
  ],
  "ia-no-editor": [
    {
      "title": "Written limits",
      "brief": "Write a rules file with actual commands, conventions, and three things the agent can't touch.",
      "check": "A new session quotes the correct commands and asks for confirmation before touching a prohibited area."
    },
    {
      "title": "Review of a generated diff",
      "brief": "Request a small change, review the diff line by line and run the tests before accepting.",
      "check": "You can explain each changed line and the tests pass without changes to the test."
    }
  ],
  "design-para-devs": [
    {
      "title": "Three-tier system",
      "brief": "Defines three text levels, two surface and one accent. Applies them to an existing page.",
      "check": "No text uses a color outside of the tokens and AA contrast passes through both themes."
    },
    {
      "title": "Readable glass",
      "brief": "Creates a translucent panel over an image and checks readability with real text.",
      "check": "The text meets AA on three different backgrounds and there is a fallback without `backdrop-filter`."
    }
  ],
  "stack-gratuita": [
    {
      "title": "From local to public",
      "brief": "Publishes a simple form with a serverless function and a free database.",
      "check": "Public URL works cardless and data persists after reload."
    },
    {
      "title": "Stated Limits",
      "brief": "Write in a README the real limits of the free plans you are using.",
      "check": "Each limit has an official source and verification date."
    }
  ],
  "skills-com-qualidade": [
    {
      "title": "One skill, three questions",
      "brief": "Choose a skill from the selection, read the complete SKILL.md and answer: what decision changes, what permissions it asks for, who maintains it.",
      "check": "All three answers have evidence in the repository (instruction, script, author and license), not on the ranking page."
    },
    {
      "title": "Install, measure, remove",
      "brief": "Use the skill in a real task and compare it with the same task without it: number of corrections, time and context consumed.",
      "check": "There is a note with the comparison and decision to keep or remove, with the tested remove command."
    }
  ],
  "seguranca-essencial": [
    {
      "title": "Secret hunt",
      "brief": "Run Gitleaks on your repository and treat any findings as committed.",
      "check": "The final report is empty and any key found has been revoked and replaced."
    },
    {
      "title": "Authorization checklist",
      "brief": "Review an endpoint of yours and confirm that ownership of the resource is verified on the server.",
      "check": "A request with another user's ID returns 403/404 and there is a test that proves it."
    }
  ],
  "web-html-css-js": [
    {
      "title": "Full contact page",
      "brief": "Builds name, email and message with associated labels, JavaScript validation and error messages per field.",
      "check": "An empty submission shows three different errors, an invalid email only shows the email error and a valid submission shows confirmation without reloading."
    },
    {
      "title": "Responsive without extra media queries",
      "brief": "Use grid with auto-fit and minmax for cards and test at 375 px, 768 px and 1440 px.",
      "check": "There is no horizontal scrolling in any of the three sizes and the reading order is maintained."
    }
  ],
  "typescript-progressivo": [
    {
      "title": "Border validated",
      "brief": "Choose an API response, define the type, and validate the JSON at runtime before using it.",
      "check": "An object with a missing field is rejected with a message and there is a test that proves it; type is not used as an assertion."
    },
    {
      "title": "Migrating a file",
      "brief": "Renames a module to .ts, calls strict and resolves errors without using any.",
      "check": "`tsc --noEmit` passes and the diff contains neither any new nor @ts-ignore."
    }
  ],
  "react-next-producao": [
    {
      "title": "Server and client on the right border",
      "brief": "Creates a page that loads data on the server and a small form as a client that calls an action.",
      "check": "The initial HTML already contains the data and the client bundle does not include the database access library."
    },
    {
      "title": "Flow tested in the build",
      "brief": "Run the production build and point Playwright to it. Tests the main path and a validation error.",
      "check": "Both tests pass against `next start` and fail if the expected behavior is removed."
    }
  ],
  "git-github-colaboracao": [
    {
      "title": "Revisible pull request",
      "brief": "Create a branch, make two commits with separate intentions and open a pull request with problem, decision and how to test.",
      "check": "The diff is less than 200 lines, the CI runs and the description allows someone else to test without asking you anything."
    },
    {
      "title": "Undo without losing work",
      "brief": "Make a wrong commit to a branch, undo it with revert and recover a local change with stash.",
      "check": "The history shows the revert and the recovered work is intact; you didn't use reset --hard."
    }
  ],
  "bases-de-dados": [
    {
      "title": "Schema with relations",
      "brief": "Models authors and books with a foreign key and a versioned migration.",
      "check": "Deleting an author with books is blocked or handled explicitly, and migration rollback works."
    },
    {
      "title": "Index with proof",
      "brief": "Write a query that filters by a column and compares the plan before and after the index.",
      "check": "EXPLAIN ANALYZE shows Index Scan after the change and the time drops reproducibly."
    }
  ],
  "claude-code-e-codex": [
    {
      "title": "Rules that change behavior",
      "brief": "Write a rules file with commands, conventions and three prohibitions and test on a task that may violate them.",
      "check": "The agent quotes the correct command and asks for confirmation before touching a prohibited area."
    },
    {
      "title": "One task, two agents",
      "brief": "Request the same small change from two agents and compare diffs, tests and number of fixes.",
      "check": "There is a note with the comparison and a justified decision, not just “the first one seemed better”."
    }
  ],
  "mcp-em-pratica": [
    {
      "title": "Actual observation",
      "brief": "Turns on Playwright MCP and prompts for a console error from a local page.",
      "check": "The response includes information that only the browser could provide and the logs show the call to the tool."
    },
    {
      "title": "Least privilege",
      "brief": "Configures a read server with a limited token and attempts a write operation.",
      "check": "The write is rejected by the vendor and the token can be revoked without affecting the rest of the work."
    }
  ],
  "testar-e-depurar": [
    {
      "title": "Named regression",
      "brief": "Reproduce a known bug in a failing test and fix it until it passes.",
      "check": "Rolling back the fix causes the test to fail, and the test name describes the behavior, not the implementation."
    },
    {
      "title": "Three-layer diagnosis",
      "brief": "Causes a network error, a JavaScript error, and a layout error and identifies each one in DevTools.",
      "check": "For each error you point out the panel and the evidence (status, stack, calculated box) before changing the code."
    }
  ],
  "liquid-glass-e-3d": [
    {
      "title": "Proven contrast glass",
      "brief": "Build a translucent card over three backgrounds and measure the contrast of the text on each.",
      "check": "All backgrounds pass AA for normal text and there is fallback without backdrop-filter."
    },
    {
      "title": "Measured cost",
      "brief": "Compare Lighthouse and the Performance panel with the effect turned off and on.",
      "check": "The difference is registered with numbers and the effect pauses off-screen and with reduced movement."
    }
  ],
  "publicar-projetos": [
    {
      "title": "Separate preview and production",
      "brief": "Publish a branch in preview, validate the main flows and only then promote it.",
      "check": "The preview has its own URL, the flows pass through and the production only changed after this validation."
    },
    {
      "title": "Rollback executed",
      "brief": "Publish a visible change, roll back, and confirm that the previous version is serving.",
      "check": "The URL shows the previous version and you can repeat the procedure in less than five minutes."
    }
  ],
  "video-motion": [
    {
      "title": "One minute with a script",
      "brief": "Write a 60-second script, record the capture and cut everything that does not belong.",
      "check": "The video is under 60 seconds, the caption is legible and the audio has no peaks above -1 dB."
    },
    {
      "title": "Master and web version",
      "brief": "Export a 1080p master and a light web version; compare size and quality on a phone.",
      "check": "Both files open on the phone and you know which one to use for each destination."
    }
  ],
  "creative-coding-shaders": [
    {
      "title": "A scene with a budget",
      "brief": "Build a particle scene with 500 elements, a DPR cap and an off-screen pause.",
      "check": "Frame time stays stable, the loop stops off-screen and a static fallback exists."
    },
    {
      "title": "Ported shader",
      "brief": "Pick a simple ShaderToy effect, rewrite it in one of your materials and define the required uniforms.",
      "check": "The effect runs without compilation errors and the component releases the WebGL context on unmount."
    }
  ],
  "automacao-local": [
    {
      "title": "Flow with a handled failure",
      "brief": "Build an n8n flow that reads a feed, writes a note and notifies you when the network fails.",
      "check": "The log shows input, output and error; the notification arrives and the manual procedure is written down."
    },
    {
      "title": "Credentials outside the flow",
      "brief": "Move a key into an environment variable and confirm that the flow export does not contain it.",
      "check": "The flow works without the key in the exported file and the key does not appear in `git diff`."
    }
  ]
};

export const GLOSSARY_EN: Record<string, { short: string; long: string }> = {
  "cli": {
    "short": "A program that is used by writing commands.",
    "long": "Command Line Interface: instead of clicking buttons, you type instructions in a terminal. Many development tools only exist like this."
  },
  "ide": {
    "short": "The program where you write and test code.",
    "long": "Integrated Development Environment: combines editor, terminal, debugger and file management in a single window. VS Code is an editor with many IDE capabilities."
  },
  "mcp": {
    "short": "A way to give tools to an AI agent.",
    "long": "Model Context Protocol: an open protocol that allows an agent to consult files, databases or documentation through servers that you choose."
  },
  "sdk": {
    "short": "A set of code ready to use a platform.",
    "long": "Software Development Kit: official libraries, tools and examples that avoid rewriting what the platform already solves."
  },
  "framework": {
    "short": "A structure that decides part of the organization of your code.",
    "long": "A framework imposes conventions (routes, lifecycles, folder structure). A library is the opposite: you call the code when you need it."
  },
  "runtime": {
    "short": "What runs your code.",
    "long": "The environment that runs the program: Node.js executes JavaScript outside the browser, the .NET runtime executes C#, Python interprets Python."
  },
  "repo": {
    "short": "The project folder with all change history.",
    "long": "A Git repository stores each version of code and allows you to go back, compare changes, and collaborate without overwriting work."
  },
  "selfhosted": {
    "short": "You run the service on your own machine or server.",
    "long": "Instead of using another company's website, you install the software and are responsible for the data. It gives more control and more maintenance."
  },
  "api": {
    "short": "The door through which two programs talk to each other.",
    "long": "Application Programming Interface: a contract that describes requests and responses. When an application displays weather data, it is calling another service's API."
  },
  "agente": {
    "short": "An AI that performs tasks, not just responds.",
    "long": "An agent receives a goal, reads files or tools and acts in steps. Need limited permissions and human verification on destructive actions."
  },
  "prompt": {
    "short": "The instruction you give to an AI model.",
    "long": "A good prompt defines purpose, context, constraints, and acceptance criteria. Without criteria, you can't evaluate whether the answer fits."
  },
  "skill": {
    "short": "Instructions that an agent loads when they are relevant.",
    "long": "A skill is normally a SKILL.md file with a name, when to use it and a procedure. It is not an executable program nor does it guarantee compatibility: it confirms the origin and license."
  },
  "git": {
    "short": "The system that stores the history of your code.",
    "long": "Git records changes in commits, allows you to go back to previous versions, and combine the work of several people. GitHub hosts Git repositories, but it is not Git."
  },
  "open-source": {
    "short": "Code you can read, change and redistribute.",
    "long": "The license defines what is allowed. Open source does not mean free for all uses: an open source project may depend on a paid API."
  },
  "licenca": {
    "short": "What the law allows you to do with the software.",
    "long": "MIT and Apache are permissive; GPL requires sharing changes; proprietary restricts copying and modification. License and price are independent fields."
  },
  "freemium": {
    "short": "Free plan with limits, features paid separately.",
    "long": "Free is permanent, but usually has quotas, branding or blocked features. Read the limits before depending on it."
  },
  "terminal": {
    "short": "The window where you type commands.",
    "long": "The terminal runs a shell (Bash, PowerShell, Zsh) that interprets commands. It's the same place where the installation commands found in the catalog run."
  },
  "modelo": {
    "short": "The trained brain that generates responses.",
    "long": "A language model predicts text from a context. Local models run on your machine; Hosted models are charged per consumption."
  },
  "token": {
    "short": "The unit that models use to measure text.",
    "long": "A token is a word fragment. Cost and context limit are measured in tokens, not characters."
  },
  "css": {
    "short": "The language that defines the appearance of a page.",
    "long": "CSS controls color, typography, spacing and layout. Modern features like backdrop-filter and color-mix enable image-free glass and transparency."
  },
  "acessibilidade": {
    "short": "Ensure that everyone can use the product.",
    "long": "It includes sufficient contrast, keyboard navigation, visible focus, alternative text, and reduced motion respect. WCAG 2.2 AA is the usual objective."
  },
  "liquid-glass": {
    "short": "Translucent material with refraction and specular shine.",
    "long": "At Apple it is a native material. On the web it's an approximation with blur, gradients and, in the best case, SVG offset. It has a performance cost and may lack contrast."
  },
  "local-storage": {
    "short": "Data saved only in this browser.",
    "long": "localStorage stores preferences and favorites without counting. It doesn't sync across devices and disappears if you limit site data."
  }
};

export const PACKS_EN: Record<string, { name: string; summary: string; audience: string; rationale: string[] }> = {
  "frontend-free": {
    "name": "Free frontend",
    "summary": "React + Next.js + Tailwind, with accessible components and animation — all free.",
    "audience": "Who wants to launch professional interfaces without paying for licenses.",
    "rationale": [
      "The React/Next base covers routes, rendering and deployment without its own server.",
      "shadcn/ui provides components that live in your repository — without package dependencies.",
      "Radix ensures accessible behavior where aesthetics shouldn't come at the cost of keyboard navigation."
    ]
  },
  "fullstack-typescript": {
    "name": "Full stack TypeScript",
    "summary": "From schema to database, with shared validation and reproducible deployment.",
    "audience": "Small teams that want a single type throughout the course.",
    "rationale": [
      "Zod on the border avoids trusting customer input.",
      "Prisma or Drizzle: choose one, not both — both solve migrations.",
      "Vitest for logic and Playwright for the actual flow in the browser."
    ]
  },
  "csharp-dotnet": {
    "name": "C# / .NET environment",
    "summary": "IDE, SDK, web framework, tests and diagnostic tools in one path.",
    "audience": "Anyone who programs in C# on Windows, macOS or Linux.",
    "rationale": [
      "The SDK includes CLI, runtime and templates: you don't need anything else to get started.",
      "Visual Studio for Windows and Rider for other systems.",
      "C# Dev Kit brings design, testing and debugging to VS Code."
    ]
  },
  "python-ai-local": {
    "name": "Python + local AI",
    "summary": "Modern Python, local inference and a serving stack that doesn't depend on the cloud.",
    "audience": "Anyone who wants to try models without sending data to third parties.",
    "rationale": [
      "uv replaces pip and venv with fast resolution and lockfile.",
      "Ollama serves models with a local API; Open WebUI gives you interface.",
      "FastAPI exposes your code with validation and automatic OpenAPI."
    ]
  },
  "ai-agents": {
    "name": "Code Agents",
    "summary": "Terminal agents and IDE, with MCP to give the model real tools.",
    "audience": "Who wants to use agents with control over costs and context.",
    "rationale": [
      "Start with one agent and master it before adding more.",
      "MCP is the standard way of connecting external tools to the agent.",
      "Playwright MCP provides visual verification; Context7 reduces outdated documentation."
    ]
  },
  "design-system": {
    "name": "Design system",
    "summary": "Tokens, documented components and accessibility from the first commit.",
    "audience": "Teams with more than one product and need for consistency.",
    "rationale": [
      "Tokens in one format, exported by Style Dictionary for all platforms.",
      "Storybook documents states that static design doesn't show.",
      "Radix Colors resolves contrast by steps rather than by eye."
    ]
  },
  "gamedev-indie": {
    "name": "Indie game",
    "summary": "Engine, art, maps and audio — no subscriptions required.",
    "audience": "First game published, in 2D or 3D.",
    "rationale": [
      "Godot covers 2D and 3D with royalty-free desktop and web export.",
      "Blender solves model, animation and asset rendering.",
      "Tiled keeps maps outside of the engine, reusable between prototypes."
    ]
  },
  "cyberseguranca-defensiva": {
    "name": "Defensive security",
    "summary": "Harden the environment, protect credentials and audit what is published.",
    "audience": "Programmers who maintain their own services.",
    "rationale": [
      "One-time password manager and 2FA before any other optimization.",
      "Gitleaks and Semgrep catch secrets and dangerous patterns before the merge.",
      "Nmap and Wireshark are used to audit only networks that belong to you."
    ]
  },
  "estudante": {
    "name": "Student",
    "summary": "Learn from open resources and enjoy real educational programs.",
    "audience": "Who is studying and has zero budget.",
    "rationale": [
      "Education packages require verification — they are not free for everyone.",
      "freeCodeCamp and Odin Project provide a structured journey, not loose videos.",
      "Exercism adds human review, which is what self-study lacks."
    ]
  },
  "zero-budget": {
    "name": "Zero budget",
    "summary": "Publish a real product without a credit card and without paid dependencies.",
    "audience": "Personal projects and first releases.",
    "rationale": [
      "Local Postgres to develop; Supabase or Neon to host with free tier.",
      "Cloudflare Workers and Netlify have true free plans, with stated limits.",
      "Figma and Excalidraw cover design and diagrams at no cost."
    ]
  }
};
