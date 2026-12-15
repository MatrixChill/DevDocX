import type { PromptTranslation } from "@/lib/prompts-en";

/**
 * English edition of the 0.38 prompts. Same headings, placeholders and
 * checklists as the Portuguese source; reviewed as text, not tested with a model.
 */
export const PROMPT_EN_038: Record<string, PromptTranslation> = {
  "desktop-apple-liquid-glass": {
    title: "Desktop app with an Apple feel and Liquid Glass",
    summary:
      "Plan a native or hybrid desktop application with windows, shortcuts, translucent materials and accessibility from the first screen.",
    goal: "Deliver a working desktop application whose surface feels like a system, not a web page in a frame.",
    when: "When you need a desktop application with its own identity and deep materials.",
    output: "Architecture plan, shell components, material tokens, shortcuts, states and tests.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g. Atlas" },
      stack: { label: "Desktop stack", placeholder: "Tauri, Electron, .NET MAUI…" },
      publico: { label: "Audience", placeholder: "Who uses it and in what context" },
      funcao: { label: "Main function", placeholder: "The application's central task" },
      restricoes: { label: "Restrictions", placeholder: "Platforms, offline, accessibility" },
    },
    template: `# Desktop application — {{projeto}}

## Context
{{projeto}} is a desktop application for {{publico}}. The stack is {{stack}} and the central function is {{funcao}}.

## Objective
An application that behaves like system software: its own window, real shortcuts, materials with a purpose and clear states. Liquid Glass is a hierarchy layer, not a filter applied to everything.

## Restrictions
- {{restricoes}}
- No invented data, no hidden telemetry and no permission the function does not use.
- The light and dark themes share the same structure; the material changes, the layout does not.
- No blur animating at the same time as scroll; the compositor must breathe.

## Strategy
1. Define the shell: title bar, side navigation, content area and detail panel.
2. Choose at most three surfaces: background, card and floating material. One accent per view.
3. Implement shortcuts from one table and add one keyboard test per shortcut.
4. For each material, define an opaque fallback when transparency or reduced-motion is active.
5. Measure start-up, memory and time to first useful interaction.

## Acceptance criteria
- [ ] The window opens with focus on content, not on a logo.
- [ ] Every shortcut appears in a menu and works without a mouse.
- [ ] AA contrast for body text in both themes.
- [ ] The material turns off with reduced transparency and does not change layout.
- [ ] Data stays local and the user can export and delete everything.

## Validation
Test with keyboard only, with a screen reader, and with the window at 50% and 100%. Measure start-up three times and compare. If a material has no function, remove it.

## Example input (illustrative)
A notes application with local search and Liquid Glass in the sidebar.

## Example output (illustrative)
A shell with three surfaces, 14 documented shortcuts, an opaque fallback and start-up measurements before and after. The example is illustrative.`,
    skills: {
      "Apple Design Principles": "clarity, containment and materials with a purpose",
      "Electron Best Practices": "process boundaries and lifecycle",
    },
  },
  "jogo-3d-ferramentas-gratuitas": {
    title: "3D game with free tools",
    summary:
      "A complete plan to prototype, produce and test a 3D game with no paid licences, using assets whose licences were confirmed.",
    goal: "Reach a playable vertical slice with free tools and no licence debt.",
    when: "When you want to validate a 3D game idea before investing in art or services.",
    output: "Game loop, tool list, asset pipeline, build and performance tests.",
    variables: {
      projeto: { label: "Game name", placeholder: "e.g. Orbital" },
      genero: { label: "Genre", placeholder: "Exploration, puzzle, action…" },
      motor: { label: "Engine", placeholder: "Godot, Unity, three.js…" },
      plataforma: { label: "Target platform", placeholder: "Desktop, web, mobile" },
      restricoes: { label: "Restrictions", placeholder: "No budget, small team" },
    },
    template: `# 3D game — {{projeto}}

## Context
{{projeto}} is a {{genero}} game in {{motor}}, for {{plataforma}}.

## Objective
A 10 to 15 minute vertical slice that proves the main loop, with free tools and verified licences.

## Restrictions
- {{restricoes}}
- Every asset names its author, licence and link. No confirmed licence, no entry.
- Do not promise multiplayer, a store or consoles at this stage.
- The game runs at 60 fps on target hardware or degrades quality explicitly.

## Strategy
1. Write the loop in five verbs: move, observe, choose, transform, finish.
2. Build a grey scene with the minimum geometry and play it before any texture.
3. Define the asset pipeline: modelling, rig, texture, import and polygon budget.
4. Add UI only for what the player cannot infer from the world.
5. Measure frame time, memory and load time on three machines or profiles.

## Acceptance criteria
- [ ] The loop completes without external help text.
- [ ] Every asset has its licence and author recorded.
- [ ] The game pauses correctly and saves progress locally.
- [ ] Keyboard and gamepad controls, with remapping.
- [ ] A reproducible build from a tag.

## Validation
Play the slice with someone who does not know the project. Watch where they stop and why. Fix the loop before adding content.

## Example input (illustrative)
Exploration of an abandoned station with five rooms.

## Example output (illustrative)
A slice with five rooms, CC0 assets, a 420 MB build and 58–60 fps on the minimum profile. The example is illustrative.`,
    skills: {
      Godot: "scenes, nodes and scripts",
      Blender: "modelling and export",
    },
  },
  "saas-custos-iniciais-reduzidos": {
    title: "Complete SaaS with low initial costs",
    summary:
      "Architecture, authentication, billing, limits and operations for a SaaS that starts small without hiding the real cost.",
    goal: "Launch a SaaS with a predictable cost and a clear path to scale.",
    when: "When you have a validated product function and need to turn it into a service.",
    output: "Architecture, data model, plans, limits, observability and monthly budget.",
    variables: {
      projeto: { label: "Product", placeholder: "e.g. Report" },
      stack: { label: "Stack", placeholder: "Next.js, Postgres, Stripe…" },
      publico: { label: "Customer", placeholder: "Who pays and why" },
      orcamento: { label: "Monthly budget", placeholder: "What you can spend at the start" },
      restricoes: { label: "Restrictions", placeholder: "Region, privacy, team" },
    },
    template: `# SaaS — {{projeto}}

## Context
{{projeto}} serves {{publico}}. The stack is {{stack}} and the initial budget is {{orcamento}}.

## Objective
A service with one main function, clear billing and simple operations, without building a whole platform before the first customer.

## Restrictions
- {{restricoes}}
- Price and limits are hypotheses to validate; do not invent revenue, market or conversion.
- No secret in the client. No admin panel without authentication and an action log.
- The cost of each plan must fit inside its price with an explicit margin.

## Strategy
1. Model the customer, account, main resource and usage events.
2. Define three limits: storage, runs and members. Enforce them on the server.
3. Implement authentication, invitation, plan change and cancellation.
4. Add billing idempotency and an auditable event log.
5. Measure cost per account and per run; define abuse alerts.

## Acceptance criteria
- [ ] A new customer can pay, use and cancel without manual work.
- [ ] Limits are enforced on the server and explained in the UI.
- [ ] The user can export and delete their data.
- [ ] There is a failure plan for the payment provider.
- [ ] The monthly budget has a cost table per service.

## Validation
Run an end-to-end test with a test card and another with a failed charge. Confirm that access and data end in the correct state.

## Example input (illustrative)
Weekly email reports for five-person teams.

## Example output (illustrative)
Three plans with limits, an estimated cost of 18 euros per month and a cancellation test. The example is illustrative.`,
    skills: {
      "Security Review": "limits, secrets and authorisation",
      "Verification Before Completion": "evidence before claims",
    },
  },
  "aplicacao-ia-sem-cartao": {
    title: "AI application without a credit card",
    summary:
      "Choose models and services with a real free tier, protect the key on the server and define what happens when the quota ends.",
    goal: "Launch a useful AI function with no initial charge and no promise of unlimited quota.",
    when: "When you want to validate an AI application before taking on costs.",
    output: "Model choice, key architecture, limits, fallback, evaluation and costs.",
    variables: {
      projeto: { label: "Application", placeholder: "e.g. Summaries" },
      funcao: { label: "AI function", placeholder: "Summarise, classify, generate…" },
      stack: { label: "Stack", placeholder: "Next.js, Python, workers" },
      limite: { label: "Free limit", placeholder: "Requests per day and per user" },
      restricoes: { label: "Restrictions", placeholder: "No card, sensitive data" },
    },
    template: `# AI application — {{projeto}}

## Context
{{projeto}} uses AI for {{funcao}}, with {{stack}} and a limit of {{limite}}.

## Objective
A reliable AI function with a free tier, a key protected on the server and honest behaviour when the quota ends.

## Restrictions
- {{restricoes}}
- The key lives only in server environment variables; never in the bundle or the repository.
- Do not promise quality, latency or quota that you did not measure.
- The user knows when a model generated the answer and what happens to the data.

## Strategy
1. Define the input, output and success criterion before choosing a model.
2. Create a model adapter with a timeout, bounded retry and typed errors.
3. Limit requests per user and per IP on the server; log metadata only.
4. Define a deterministic fallback when the quota fails.
5. Evaluate with a fixed set of inputs, including empty and ambiguous cases.

## Acceptance criteria
- [ ] The key appears in no client file.
- [ ] A request above the limit gets a clear message without calling the model.
- [ ] The fallback returns something useful and is identified as not generated.
- [ ] The evaluation is stored with its date and model.
- [ ] There is a button to delete local history.

## Validation
Test with quota available, with exhausted quota and with the provider failing. Confirm that the UI distinguishes the three states.

## Example input (illustrative)
Notes summarisation up to 2 000 words, 20 requests per day.

## Example output (illustrative)
An adapter with a 20 s timeout, an extractive fallback and an evaluation of 24 cases. The example is illustrative.`,
    skills: {
      "Security Review": "secrets, limits and data",
      Evaluation: "fixed set and criteria",
    },
  },
  "editor-video-por-codigo": {
    title: "Video editor built with code",
    summary:
      "Timeline, preview, composition and video export with real parameters, without inventing codecs or limits.",
    goal: "Build an editor that composes, previews and exports a short clip in a reproducible way.",
    when: "When you need code-generated video or a programmable timeline.",
    output: "Project model, preview, render, export and file tests.",
    variables: {
      projeto: { label: "Editor", placeholder: "e.g. Reel" },
      stack: { label: "Stack", placeholder: "Remotion, Canvas, ffmpeg…" },
      formato: { label: "Format", placeholder: "16:9, 9:16, duration" },
      conteudo: { label: "Content", placeholder: "Text, images, audio" },
    },
    template: `# Video editor — {{projeto}}

## Context
{{projeto}} uses {{stack}} to compose {{conteudo}} in {{formato}}.

## Objective
A timeline with a faithful preview and a reproducible export, where every project parameter appears in the final file.

## Restrictions
- No invented codecs or limits; use only what the tool documents.
- Preview and export share the same project model.
- The user sees duration, resolution and fps before exporting.
- No temporary file stays in the project after render.

## Strategy
1. Define the model: scenes, layers, duration, transitions and text.
2. Implement one scene at a time and confirm the frame at a fixed time.
3. Create a preview with deterministic seek; nothing depends on wall clock.
4. Export and validate the file: signature, duration, resolution and fps.
5. Compare frames at 0%, 50% and 100% of the duration.

## Acceptance criteria
- [ ] The same project produces the same frame at the same time.
- [ ] The export has the declared duration and resolution.
- [ ] Text and captions are legible at the final size.
- [ ] Audio and video start in sync.
- [ ] A test reads the exported file.

## Validation
Export three times and compare size, duration and frames. If the numbers change, investigate before publishing.

## Example input (illustrative)
A 15 s intro with a title, three cards and music.

## Example output (illustrative)
A 15.0 s MP4, 1920×1080, 30 fps, with three compared frames. The example is illustrative.`,
    skills: {
      Remotion: "compositions and render",
      FFmpeg: "file validation",
    },
  },
  "portfolio-primeiro-emprego": {
    title: "Portfolio for a first job",
    summary:
      "Three projects with problem, decision and result, presented in a fast site a recruiter can read in two minutes.",
    goal: "Earn an interview with proof of work, not with a gallery of screenshots.",
    when: "When you are entering the market and need to show process and communication.",
    output: "Structure, project selection, case studies, site and application checklist.",
    variables: {
      projeto: { label: "Name", placeholder: "How you sign your work" },
      area: { label: "Area", placeholder: "Frontend, design, data…" },
      publico: { label: "Who hires", placeholder: "Target companies and teams" },
      provas: { label: "Real projects", placeholder: "What you built and can show" },
    },
    template: `# Portfolio — {{projeto}}

## Context
{{projeto}} presents work in {{area}} to {{publico}}. The available proof is {{provas}}.

## Objective
A short site that answers in two minutes: who you are, what you can do, which problem you solved and how to contact you.

## Restrictions
- No invented results, fictional metrics or company names used without permission.
- Every project states your role, the context and what remains unfinished.
- The site loads in under 2 s on a reasonable mobile connection.
- The PDF CV and the site say the same thing.

## Strategy
1. Choose three projects: one technical, one product and one collaborative.
2. For each, write problem, decision, proof and lesson in four blocks.
3. Show a real image or demo; if none exists, explain the prototype.
4. Create a home page with one concrete sentence, not “passionate about technology”.
5. Add direct contact and a printable version.

## Acceptance criteria
- [ ] A recruiter finds the CV, email and two projects on the first screen.
- [ ] Every case study justifies a technical or design decision.
- [ ] No overflow at 320 px and AA contrast.
- [ ] Every image has alt text and dimensions.
- [ ] No broken link in the application.

## Validation
Ask two people to describe your profile after 90 seconds on the site. If it does not match your intent, fix the message.

## Example input (illustrative)
Two personal projects and one team project.

## Example output (illustrative)
Three case studies with four blocks, a 38 KB site and a mobile test. The example is illustrative.`,
    skills: {
      Impeccable: "hierarchy, typography and containment",
      "Apple Design Principles": "clarity and progression",
    },
  },
  "shader-procedural-threejs": {
    title: "Procedural shader with three.js",
    summary:
      "An original shader with uniforms, fallback, real controls and performance measurement, without copying Shadertoy.",
    goal: "Create a procedural material or background that explains the technique and degrades with dignity.",
    when: "When you need an original visual effect for a hero, an object or a 3D scene.",
    output: "Shader, uniforms, controls, static fallback, presets and measurements.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g. Nexus" },
      efeito: { label: "Effect", placeholder: "Fluid, dispersion, terrain…" },
      stack: { label: "Stack", placeholder: "three.js, React Three Fiber…" },
      alvo: { label: "Target", placeholder: "GPU and minimum resolution" },
    },
    template: `# Procedural shader — {{projeto}}

## Context
{{projeto}} needs {{efeito}} with {{stack}}, on {{alvo}}.

## Objective
An original, readable and controllable shader with a fallback and an honest explanation of its cost.

## Restrictions
- Do not copy Shadertoy or tutorial code without a compatible licence; implement the technique.
- DPR capped at 2 and one WebGL scene.
- With WebGL unavailable or reduced motion, a static fallback exists.
- Each uniform maps to a visible control; do not invent parameters.

## Strategy
1. Write the maths on paper: space, normal, time, noise and colour.
2. Implement a minimal fragment shader and validate it with a constant colour.
3. Add one parameter at a time and observe the result.
4. Measure frame time at three resolutions and define the quality ceiling.
5. Expose presets that change real uniforms and export the snippet.

## Acceptance criteria
- [ ] The shader compiles in WebGL 1 and 2, or states the requirement.
- [ ] The fallback is visible and does not look like an error.
- [ ] It pauses off-screen and when the tab is hidden.
- [ ] Presets change only existing uniforms.
- [ ] The page explains the technique in plain language.

## Validation
Compare frames at three times and three presets. Measure with the GPU profiler or frame time, not by impression.

## Example input (illustrative)
A fluid field with green and blue dispersion.

## Example output (illustrative)
A shader with 6 uniforms, 14.8 ms per frame at 1440×900 and a static fallback. The example is illustrative.`,
    skills: {
      "Three.js": "materials, uniforms and render loop",
      "Optimize Web Animations": "compositor cost",
    },
  },
  "refactor-com-provas": {
    title: "Safe refactor with proof",
    summary:
      "A refactor in small steps, with tests that fail first, preserved behaviour and a diff that can be reviewed.",
    goal: "Improve structure without changing observable behaviour.",
    when: "When the code works but is hard to change, test or explain.",
    output: "Dependency map, characterisation tests, commit series and regression report.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g. API" },
      modulo: { label: "Module", placeholder: "File or area" },
      problema: { label: "Problem", placeholder: "Duplication, coupling, fear of change" },
      stack: { label: "Test stack", placeholder: "Vitest, Playwright, pytest…" },
    },
    template: `# Refactor — {{projeto}}

## Context
{{projeto}} needs a review of {{modulo}}. The problem is {{problema}} and the tests use {{stack}}.

## Objective
Reduce complexity without changing public contracts or observable behaviour.

## Restrictions
- No public API changes in this phase.
- Do not disable tests, rules or warnings to go green.
- Every commit compiles and passes the existing tests.
- A person reviews the diff.

## Strategy
1. Write characterisation tests for the paths you will touch.
2. Map dependencies and identify the boundary you want to create.
3. Move one responsibility per commit, with the rename and test in the same change.
4. Run the tests after each step, not only at the end.
5. Remove dead code only when it has no calls and no tests.

## Acceptance criteria
- [ ] The new tests fail if behaviour changes.
- [ ] No public API changed without a migration note.
- [ ] Test count increased and none were skipped.
- [ ] The final diff is smaller than the sum of the intermediate commits, or is justified.
- [ ] A simple complexity measurement exists before and after.

## Validation
Review as if you did not know the code. If you cannot explain a module in two sentences, the refactor is not finished.

## Example input (illustrative)
An authentication module with three copies of session validation.

## Example output (illustrative)
Five commits, one shared function, 12 new tests and zero contract changes. The example is illustrative.`,
    skills: {
      "Code Simplification": "clarity without behaviour changes",
      "Test-Driven Development": "test before the change",
    },
  },
  "release-acessivel-verificada": {
    title: "Accessible and verified release",
    summary:
      "A release checklist with proof of accessibility, performance, security and rollback, with no “done” without evidence.",
    goal: "Publish a version where you know what it contains, what was tested and how to revert it.",
    when: "Before a release with interface, data or infrastructure changes.",
    output: "Checklist with proof, release notes, rollback plan and risk report.",
    variables: {
      projeto: { label: "Project", placeholder: "e.g. DevDocX" },
      versao: { label: "Version", placeholder: "e.g. 0.38" },
      ambito: { label: "Scope", placeholder: "What changes" },
      ambiente: { label: "Environment", placeholder: "Where it was tested" },
      rollback: { label: "Rollback", placeholder: "How to go back" },
    },
    template: `# Release — {{projeto}} {{versao}}

## Context
{{projeto}} {{versao}} changes {{ambito}}. Validation ran in {{ambiente}}.

## Objective
A release with enough proof for another person to trust what was published.

## Restrictions
- No claim without proof. “Works” requires a test or a described observation.
- Metrics without measurement stay “not measured”.
- Secrets, personal data and private links stay out of the notes.
- Rollback is rehearsed, not just written: {{rollback}}.

## Strategy
1. Freeze scope and list risks by probability and impact.
2. Run typecheck, lint, tests, build and the supported browsers.
3. Check accessibility, performance, i18n and external links.
4. Write notes with changes, limitations and migration.
5. Rehearse rollback in a test environment and measure the time.

## Acceptance criteria
- [ ] Every checklist item has a command, result or capture.
- [ ] Known limitations are in the notes.
- [ ] Rollback was executed and its time recorded.
- [ ] No secret appears in artefacts.
- [ ] The preview matches the tagged commit.

## Validation
Ask another person to follow the notes without help. If they fail, the documentation is not ready.

## Example input (illustrative)
A release with new routes and a data migration.

## Example output (illustrative)
A checklist with 18 proofs, a four-minute rollback and notes with three limitations. The example is illustrative.`,
    skills: {
      "Verification Before Completion": "evidence before claims",
      "Security Review": "secrets, permissions and dependencies",
    },
  },
};
