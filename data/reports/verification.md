# DevDocX — Verification report

Generated: 2026-12-14T17:20:08.061Z
Catalog URLs checked: **1463** in 128s


| Result | Count | Meaning |
| --- | --- | --- |
| OK (2xx) | 1186 | URL answers directly |
| Redirect | 242 | URL answers via redirect; final URL recorded |
| Missing (404/410) | 0 | Must be reviewed before publication |
| Restricted | 26 | Server refuses automated clients (403/405/429); availability not confirmed |
| TLS chain | 3 | Certificate chain not trusted by the local CA store; TLS validation was not disabled |
| Unreachable | 6 | No HTTP answer (timeout/reset/DNS); not proof of death |

## Method

- HEAD with a bot user agent, GET fallback, then a browser user agent before any negative verdict.
- Certificate validation is always on. A `TLS chain` result means this machine's trust store does
  not contain the root; it is not repaired with `NODE_TLS_REJECT_UNAUTHORIZED=0`.
- HTTP 200 proves reachability only: not safety, currency, or that the page is still the official
  source.

## Needs review (404/410)

- None.

## Restricted (automated access refused)

- **Le Chat** — https://chat.mistral.ai (bot 403, browser 403)
- **Poe** — https://poe.com (bot 403, browser 403)
- **Midjourney** — https://www.midjourney.com (bot 403, browser 403)
- **Leonardo AI** — https://leonardo.ai (bot 403, browser 403)
- **LMArena** — https://lmarena.ai (bot 403, browser 403)
- **Stack Overflow** — https://stackoverflow.com/ (bot 403, browser 403)
- **CodePen** — https://codepen.io/ (bot 403, browser 403)
- **Figma Community** — https://www.figma.com/community (bot 403, browser 405)
- **Openverse** — https://openverse.org (bot 403, browser 403)
- **Rare UI** — https://www.rareui.com (bot 429, browser 429)
- **SiteInspire** — https://www.siteinspire.com (bot 429, browser 429)
- **Canva** — https://www.canva.com (bot 403, browser 403)
- **Blender** — https://www.blender.org (bot 403, browser 403)
- **Font Squirrel** — https://www.fontsquirrel.com (bot 403, browser 403)
- **Phaser** — https://phaser.io (bot 403, browser 403)
- **npm** — https://www.npmjs.com (bot 403, browser 403)
- **Lyrics.ovh** — https://lyricsovh.docs.apiary.io/ (bot 403, browser 403)
- **Pexels API** — https://www.pexels.com/api/documentation/ (bot 403, browser 403)
- **Vultr** — https://www.vultr.com/ (bot 403, browser 403)
- **ShaderToy** — https://www.shadertoy.com (bot 403, browser 403)
- **Linux Journey** — https://linuxjourney.com (bot 403, browser 403)
- **DOAJ** — https://doaj.org (bot 403, browser 403)
- **WebPageTest** — https://www.webpagetest.org (bot 403, browser 403)
- **Library of Congress Digital Collections** — https://www.loc.gov/collections/ (bot 403, browser 403)
- **FileZilla** — https://filezilla-project.org (bot 403, browser 403)
- **LeetCode** — https://leetcode.com (bot 403, browser 403)

## TLS chain not trusted locally

- **Open Library API** — https://openlibrary.org/developers/api (DEPTH_ZERO_SELF_SIGNED_CERT)
- **Software Heritage** — https://www.softwareheritage.org (UNABLE_TO_GET_ISSUER_CERT_LOCALLY)
- **MarkText** — https://www.marktext.cc (UNABLE_TO_GET_ISSUER_CERT_LOCALLY)

## Unreachable, grouped by failure

### UND_ERR_HEADERS_OVERFLOW

- **Gemini** — https://gemini.google.com (fetch failed)

### UNKNOWN

- **Storyset** — https://storyset.com (no response)

### 20

- **Unity** — https://unity.com (This operation was aborted)
- **MongoDB Atlas** — https://www.mongodb.com/atlas (This operation was aborted)

### ENOTFOUND

- **Paper Shaders** — https://papershaders.com (fetch failed)
- **Continue Hub** — https://hub.continue.dev (fetch failed)


## Redirects

- **Claude** — https://claude.ai → https://claude.ai/login
- **Microsoft Copilot** — https://copilot.microsoft.com → https://copilot.com/
- **Kagi Assistant** — https://kagi.com/assistant → https://assistant.kagi.com/?
- **Claude Code** — https://www.claude.com/product/claude-code → https://claude.com/product/claude-code
- **Roo Code** — https://roocode.com → https://roomote.dev/
- **Continue** — https://www.continue.dev → https://continue.dev/
- **Kilo Code** — https://kilocode.ai → https://kilo.ai/
- **OpenHands** — https://www.all-hands.dev → https://www.openhands.dev/
- **Jan** — https://jan.ai → https://www.jan.ai/
- **GPT4All** — https://gpt4all.io → https://www.nomic.ai/gpt4all
- **Text Generation WebUI** — https://github.com/oobabooga/text-generation-webui → https://github.com/oobabooga/textgen
- **Anthropic API** — https://www.anthropic.com/api → https://claude.com/platform/api
- **Google AI Studio** — https://aistudio.google.com → https://aistudio.google.com/welcome
- **Awesome ChatGPT Prompts** — https://github.com/f/awesome-chatgpt-prompts → https://github.com/f/prompts.chat
- **Prompt Engineering Guide** — https://www.promptingguide.ai → https://www.promptingguide.ai/pt
- **Anthropic Prompt Library** — https://docs.claude.com/en/resources/prompt-library/library → https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- **ComfyUI** — https://www.comfy.org → https://comfy.org/
- **Runway** — https://runwayml.com → https://runway.com/
- **Groq Cloud** — https://console.groq.com/docs → https://console.groq.com/docs/overview
- **Gemini API** — https://ai.google.dev/gemini-api/docs → https://aistudio.google.com/docs
- **Hugging Face Hub** — https://huggingface.co/docs/api-inference → https://huggingface.co/docs/inference-providers/index
- **fal.ai** — https://docs.fal.ai/ → https://fal.ai/docs/documentation
- **Spotify Web API** — https://developer.spotify.com/documentation/web-api → https://developer.spotify.com/personal/documentation/web-api
- **TMDB API** — https://developer.themoviedb.org/docs → https://developer.themoviedb.org/docs/getting-started
- **Frankfurter** — https://frankfurter.app/docs → https://frankfurter.dev/
- **GitLab API** — https://docs.gitlab.com/ee/api/rest/ → https://docs.gitlab.com/api/rest/
- **Discord API** — https://discord.com/developers/docs → https://docs.discord.com/developers/intro
- **Resend** — https://resend.com/docs → https://resend.com/docs/introduction
- **DeepL API** — https://developers.deepl.com/docs → https://developers.deepl.com/docs/getting-started/quickstart
- **OpenAlex** — https://docs.openalex.org/ → https://help.openalex.org/
- **Nager.Date** — https://date.nager.at/Api → https://nagerholidays.com/api
- **Python Discord** — https://pythondiscord.com/ → https://www.pythondiscord.com/
- **Exercism** — https://exercism.org/ → https://exercism.org/pt-PT
- **.NET Community** — https://dotnet.microsoft.com/platform/community → https://dotnet.microsoft.com/pt-br/platform/community
- **Svelte Discord** — https://svelte.dev/chat → https://discord.com/invite/svelte
- **Astro Discord** — https://astro.build/chat → https://discord.com/invite/grF4GTXXYm
- **React Aria** — https://react-spectrum.adobe.com/react-aria/ → https://react-aria.adobe.com/
- **Ariakit** — https://ariakit.org → https://ariakit.com/
- **Godly** — https://godly.website → https://recent.design/?ref=godly
- **Curated.design** — https://www.curated.design → https://curated.design/
- **Spline** — https://spline.design → https://spline.design/pt-pt
- **View Transition API** — https://developer.mozilla.org/docs/Web/API/View_Transition_API/Using → https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using
- **MDN backdrop-filter** — https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/backdrop-filter → https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/backdrop-filter
- **Fontpair** — https://www.fontpair.co → https://fontpair.co/
- **Hero Patterns** — https://www.heropatterns.com → https://heropatterns.com/
- **MDN Web Docs** — https://developer.mozilla.org → https://developer.mozilla.org/pt-BR/
- **Baseline** — https://web.dev/baseline → https://web.dev/baseline?hl=pt-br
- **Apache NetBeans** — https://netbeans.apache.org → https://netbeans.apache.org/front/main/index.html
- **Android Studio** — https://developer.android.com/studio → https://developer.android.com/studio?hl=pt-br
- **Windsurf** — https://windsurf.com → https://devin.ai/desktop
- **gitui** — https://github.com/extrawurst/gitui → https://github.com/gitui-org/gitui
- **Rust** — https://www.rust-lang.org → https://rust-lang.org/
- **C#** — https://dotnet.microsoft.com/languages/csharp → https://dotnet.microsoft.com/pt-br/languages/csharp
- **SvelteKit** — https://svelte.dev/docs/kit → https://svelte.dev/docs/kit/introduction
- **ASP.NET Core** — https://dotnet.microsoft.com/apps/aspnet → https://dotnet.microsoft.com/pt-br/apps/aspnet
- **.NET MAUI** — https://dotnet.microsoft.com/apps/maui → https://dotnet.microsoft.com/pt-br/apps/maui
- **Bevy** — https://bevyengine.org → https://bevy.org/
- **Node.js** — https://nodejs.org → https://nodejs.org/pt-br
- **.NET SDK** — https://dotnet.microsoft.com/download → https://dotnet.microsoft.com/pt-br/download
- **WinGet** — https://learn.microsoft.com/windows/package-manager/ → https://learn.microsoft.com/pt-pt/windows/package-manager/
- **Flathub** — https://flathub.org → https://flathub.org/pt-BR
- **GitLab** — https://gitlab.com → https://about.gitlab.com/pt-br/
- **GitHub Desktop** — https://desktop.github.com → https://github.com/apps/desktop
- **pytest** — https://pytest.org → https://docs.pytest.org/en/stable/
- **MongoDB** — https://www.mongodb.com → https://www.mongodb.com/pt-br
- **Terraform** — https://www.terraform.io → https://developer.hashicorp.com/terraform
- **Ansible** — https://www.ansible.com → https://www.redhat.com/en/ansible-collaborative?intcmp=7015Y000003t7aWQAQ
- **Argo CD** — https://argo-cd.readthedocs.io → https://argo-cd.readthedocs.io/en/stable/
- **Cloudflare Workers** — https://workers.cloudflare.com → https://www.cloudflare.com/products/workers/
- **Firebase** — https://firebase.google.com → https://firebase.google.com/?hl=pt-br
- **MinIO** — https://min.io → https://www.min.io/
- **ListenBrainz** — https://listenbrainz.readthedocs.io/ → https://listenbrainz.readthedocs.io/en/latest/
- **Docker Hub API** — https://docs.docker.com/docker-hub/api/latest/ → https://docs.docker.com/reference/api/hub/latest/
- **ExchangeRate.host** — https://exchangerate.host/documentation → https://docs.apilayer.com/exchangerate/docs/api-documentation?utm_source=ExchangerateHostHomePage&utm_medium=Referral
- **Fixer** — https://fixer.io/documentation → https://docs.apilayer.com/fixer/docs/api-documentation?utm_source=FixerHomePage&utm_medium=Referral
- **Deepgram API** — https://developers.deepgram.com/ → https://developers.deepgram.com/home
- **PHP manual** — https://www.php.net/manual/ → https://www.php.net/manual/en/index.php
- **Elixir documentation** — https://hexdocs.pm/elixir/ → https://elixir.hexdocs.pm/
- **Deno documentation** — https://docs.deno.com/ → https://docs.deno.com/runtime/
- **Vue documentation** — https://vuejs.org/guide/ → https://vuejs.org/guide/introduction.html
- **Nuxt documentation** — https://nuxt.com/docs → https://nuxt.com/docs/4.x/getting-started/introduction
- **Remix documentation** — https://remix.run/docs → https://docs.remix.run/
- **TanStack Query documentation** — https://tanstack.com/query/latest/docs → https://tanstack.com/query/latest/docs/framework/react/overview
- **Tailwind CSS documentation** — https://tailwindcss.com/docs → https://tailwindcss.com/docs/installation/using-vite
- **web.dev** — https://web.dev/learn/ → https://web.dev/learn?hl=pt-br
- **MongoDB documentation** — https://www.mongodb.com/docs/ → https://www.mongodb.com/pt-br/docs/
- **Firebase documentation** — https://firebase.google.com/docs → https://firebase.google.com/docs?hl=pt
- **Godot documentation** — https://docs.godotengine.org/ → https://docs.godotengine.org/en/stable/
- **Unity Manual** — https://docs.unity3d.com/Manual/ → https://docs.unity.com/en-us/engine/6000.7/manual
- **Unreal Engine documentation** — https://dev.epicgames.com/documentation/en-us/unreal-engine → https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation
- **PyTorch documentation** — https://pytorch.org/docs/stable/index.html → https://docs.pytorch.org/docs/stable/index.html
- **LangChain documentation** — https://python.langchain.com/docs/ → https://docs.langchain.com/oss/python/langchain/overview
- **OpenAI API documentation** — https://platform.openai.com/docs → https://developers.openai.com/api/docs
- **Anthropic API documentation** — https://docs.anthropic.com/ → https://platform.claude.com/docs/pt-BR/home
- **Gemini API documentation** — https://ai.google.dev/gemini-api/docs → https://aistudio.google.com/docs
- **OWASP documentation** — https://owasp.org/www-project-top-ten/ → https://owasp.org/projects/top-ten
- **Figma Plugin API** — https://www.figma.com/plugin-docs/ → https://developers.figma.com/docs/plugins/
- **DeepL Python** — https://github.com/DeepLcom/deepl-python → https://github.com/DeepL/deepl-python
- **Timescale Cloud** — https://www.timescale.com/ → https://www.tigerdata.com/
- **Novu** — https://novu.co/ → https://www.novu.co/
- **Buildkite** — https://buildkite.com/ → https://buildkite.com/home/
- **Scaleway** — https://www.scaleway.com/ → https://www.scaleway.com/en/
- **Origin UI** — https://originui.com → https://coss.com/ui
- **Cavalry** — https://cavalry.scenegroup.co → https://cavalry.studio/pt_br/
- **Revideo** — https://re.video → https://midrender.com/revideo
- **Jitter** — https://www.jitter.video → https://jitter.video/
- **Screen Studio** — https://www.screen.studio → https://screen.studio/
- **Aseprite** — https://www.aseprite.org → https://aseprite.org/
- **GameMaker** — https://gamemaker.io → https://gamemaker.io/en
- **Blockbench** — https://www.blockbench.net → https://blockbench.net/
- **InvokeAI** — https://invoke-ai.github.io/InvokeAI/ → http://v6.invoke.ai/
- **CrewAI** — https://www.crewai.com → https://crewai.com/
- **Ragas** — https://ragas.io → https://www.ragas.io/
- **Turborepo** — https://turborepo.com → https://turborepo.dev/
- **Snyk** — https://snyk.io → https://snyk.io/pt-BR/
- **LibreTexts** — https://libretexts.org → https://www.libretexts.org/
- **PubMed Central** — https://www.ncbi.nlm.nih.gov/pmc/ → https://pmc.ncbi.nlm.nih.gov/
- **Refactoring UI** — https://www.refactoringui.com → https://refactoringui.com/
- **Supabase MCP** — https://github.com/supabase-community/supabase-mcp → https://github.com/supabase/mcp
- **Sentry MCP** — https://github.com/getsentry/sentry-mcp → https://github.com/getsentry/toolkit
- **Stripe Agent Toolkit** — https://github.com/stripe/agent-toolkit → https://github.com/stripe/ai
- **GitHub Copilot (JetBrains)** — https://plugins.jetbrains.com/plugin/17718-github-copilot → https://plugins.jetbrains.com/plugin/17718-github-copilot--your-ai-pair-programmer
- **String Manipulation** — https://plugins.jetbrains.com/plugin/2162-string-manipulation → https://plugins.jetbrains.com/plugin/2162-stringmanipulation
- **ccusage** — https://github.com/ryoppippi/ccusage → https://github.com/ccusage/ccusage
- **TanStack Table** — https://tanstack.com/table → https://tanstack.com/table/latest
- **cmdk** — https://cmdk.paco.me → https://github.com/dip/cmdk
- **SonarQube for IDE (JetBrains)** — https://plugins.jetbrains.com/plugin/7973-sonarlint → https://plugins.jetbrains.com/plugin/7973-sonarqube-for-ide
- **Raindrop.io** — https://raindrop.io → https://raindrop.io/pt
- **Agent Skills** — https://agentskills.io → https://agentskills.io/home
- **Codex AGENTS.md guide** — https://developers.openai.com/codex/guides/agents-md/ → https://learn.chatgpt.com/docs/agent-configuration/agents-md
- **Smithery** — https://smithery.ai → https://www.smithery.ai/
- **Claude Code Plugins** — https://docs.claude.com/en/docs/claude-code/plugins → https://code.claude.com/docs/en/plugins/overview
- **DOAB** — https://www.doabooks.org → https://doabooks.org/
- **Wikimedia Commons** — https://commons.wikimedia.org → https://commons.wikimedia.org/wiki/Main_Page
- **TanStack Query** — https://tanstack.com/query → https://tanstack.com/query/latest
- **Apify MCP** — https://github.com/apify/actors-mcp-server → https://github.com/apify/apify-mcp-server
- **Blender MCP** — https://github.com/ahujasid/blender-mcp → https://github.com/ahujasid/mcp-for-blender
- **Microsoft Edge WebView2** — https://learn.microsoft.com/microsoft-edge/webview2/ → https://learn.microsoft.com/pt-pt/microsoft-edge/webview2/
- **pystray** — https://pystray.readthedocs.io/ → https://pystray.readthedocs.io/en/latest/
- **Bottle** — https://bottlepy.org/ → https://bottlepy.org/docs/dev/
- **psutil** — https://psutil.readthedocs.io/ → https://psutil.readthedocs.io/stable/
- **Pillow** — https://pillow.readthedocs.io/ → https://pillow.readthedocs.io/en/stable/
- **PowerShell** — https://learn.microsoft.com/powershell/ → https://learn.microsoft.com/pt-pt/powershell/
- **IDA Pro** — https://www.hex-rays.com/ida-pro/ → https://hex-rays.com/ida-pro
- **web.dev — Core Web Vitals** — https://web.dev/articles/vitals → https://web.dev/articles/vitals?hl=pt-br
- **Lighthouse** — https://developer.chrome.com/docs/lighthouse/overview → https://developer.chrome.com/docs/lighthouse/overview?hl=pt-br
- **Web Almanac** — https://almanac.httparchive.org → https://almanac.httparchive.org/pt/2025/
- **Archivematica** — https://www.archivematica.org → https://www.archivematica.org/pt-br/
- **PRONOM** — https://www.nationalarchives.gov.uk/PRONOM/ → https://pronom.nationalarchives.gov.uk/
- **Just Solve the File Format Problem** — https://fileformats.archiveteam.org → https://fileformats.archiveteam.org/wiki/Main_Page
- **HackTricks** — https://book.hacktricks.wiki/ → https://hacktricks.wiki/en/index.html
- **OWASP Web Security Testing Guide** — https://owasp.org/www-project-web-security-testing-guide/ → https://owasp.org/projects/web-security-testing-guide
- **OWASP ASVS** — https://owasp.org/www-project-application-security-verification-standard/ → https://asvs.owasp.org/
- **OWASP Juice Shop** — https://owasp.org/www-project-juice-shop/ → https://owasp.org/projects/juice-shop
- **OWASP WebGoat** — https://owasp.org/www-project-webgoat/ → https://owasp.org/projects/webgoat
- **Ghidra** — https://ghidra-sre.org → https://github.com/NationalSecurityAgency/ghidra
- **Volatility** — https://www.volatilityfoundation.org → https://volatilityfoundation.org/
- **OWASP API Security Top 10** — https://owasp.org/API-Security/ → https://api-security.owasp.org/
- **APIsec University** — https://apisecuniversity.com/courses → https://au.apisec.ai/
- **Cloudflare Pages** — https://pages.cloudflare.com/ → https://www.cloudflare.com/products/pages/
- **Sentry** — https://sentry.io/ → https://sentry.io/welcome/
- **GitLab CI/CD** — https://about.gitlab.com/topics/ci-cd/ → https://about.gitlab.com/pt-br/topics/ci-cd/
- **Cloudflare R2** — https://www.cloudflare.com/developer-platform/r2/ → https://www.cloudflare.com/products/r2/
- **Three.js Animation (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-animation → https://www.skills.sh/cloudai-x/threejs-skills/threejs-animation
- **Three.js Fundamentals (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-fundamentals → https://www.skills.sh/cloudai-x/threejs-skills/threejs-fundamentals
- **Three.js Shaders (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-shaders → https://www.skills.sh/cloudai-x/threejs-skills/threejs-shaders
- **Three.js Geometry (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-geometry → https://www.skills.sh/cloudai-x/threejs-skills/threejs-geometry
- **Three.js Materials (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-materials → https://www.skills.sh/cloudai-x/threejs-skills/threejs-materials
- **Three.js Interaction (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-interaction → https://www.skills.sh/cloudai-x/threejs-skills/threejs-interaction
- **Three.js Postprocessing (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-postprocessing → https://www.skills.sh/cloudai-x/threejs-skills/threejs-postprocessing
- **Three.js Lighting (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-lighting → https://www.skills.sh/cloudai-x/threejs-skills/threejs-lighting
- **Three.js Loaders (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-loaders → https://www.skills.sh/cloudai-x/threejs-skills/threejs-loaders
- **Three.js Textures (cloudai-x)** — https://skills.sh/cloudai-x/threejs-skills/threejs-textures → https://www.skills.sh/cloudai-x/threejs-skills/threejs-textures
- **Awwwards-quality sites (Meng To)** — https://skills.sh/mengto/skills/build-awwwards-quality-sites → https://www.skills.sh/mengto/skills/build-awwwards-quality-sites
- **Cinematic GSAP + Lenis system** — https://skills.sh/mengto/skills/cinematic-gsap-lenis-motion-system → https://www.skills.sh/mengto/skills/cinematic-gsap-lenis-motion-system
- **Cinematic scroll storytelling** — https://skills.sh/mengto/skills/cinematic-scroll-storytelling → https://www.skills.sh/mengto/skills/cinematic-scroll-storytelling
- **Beautiful shadows** — https://skills.sh/mengto/skills/beautiful-shadows → https://www.skills.sh/mengto/skills/beautiful-shadows
- **Animation on scroll** — https://skills.sh/mengto/skills/animation-on-scroll → https://www.skills.sh/mengto/skills/animation-on-scroll
- **Three.js scenes (Meng To)** — https://skills.sh/mengto/skills/threejs → https://www.skills.sh/mengto/skills/threejs
- **GSAP patterns (Meng To)** — https://skills.sh/mengto/skills/gsap → https://www.skills.sh/mengto/skills/gsap
- **Design-first UI prompting** — https://skills.sh/mengto/skills/design-first-ui-prompting → https://www.skills.sh/mengto/skills/design-first-ui-prompting
- **Animation systems** — https://skills.sh/mengto/skills/animation-systems → https://www.skills.sh/mengto/skills/animation-systems
- **Landing page direction** — https://skills.sh/mengto/skills/landing-page → https://www.skills.sh/mengto/skills/landing-page
- **Optimize web animations** — https://skills.sh/mengto/skills/optimize-web-animations → https://www.skills.sh/mengto/skills/optimize-web-animations
- **Remotion best practices** — https://skills.sh/remotion-dev/skills/remotion-best-practices → https://www.skills.sh/remotion-dev/skills/remotion-best-practices
- **Playwright CLI (Microsoft)** — https://skills.sh/microsoft/playwright-cli/playwright-cli → https://www.skills.sh/microsoft/playwright-cli/playwright-cli
- **Playwright best practices (Currents)** — https://skills.sh/currents-dev/playwright-best-practices-skill/playwright-best-practices → https://www.skills.sh/currents-dev/playwright-best-practices-skill/playwright-best-practices
- **Playwright (OpenAI)** — https://skills.sh/openai/skills/playwright → https://www.skills.sh/openai/skills/playwright
- **Domain modeling (Matt Pocock)** — https://skills.sh/mattpocock/skills/domain-modeling → https://www.skills.sh/mattpocock/skills/domain-modeling
- **Codebase design (Matt Pocock)** — https://skills.sh/mattpocock/skills/codebase-design → https://www.skills.sh/mattpocock/skills/codebase-design
- **Code review (Matt Pocock)** — https://skills.sh/mattpocock/skills/code-review → https://www.skills.sh/mattpocock/skills/code-review
- **Prisma ORM setup (Prisma)** — https://skills.sh/prisma/skills/prisma-database-setup → https://www.skills.sh/prisma/skills/prisma-database-setup
- **Prisma CLI** — https://skills.sh/prisma/skills/prisma-cli → https://www.skills.sh/prisma/skills/prisma-cli
- **HyperFrames animation** — https://skills.sh/heygen-com/hyperframes/hyperframes-animation → https://www.skills.sh/heygen-com/hyperframes/hyperframes-animation
- **Pre-push gate (MCP)** — https://skills.sh/modelcontextprotocol/servers/pre-push-gate → https://www.skills.sh/modelcontextprotocol/servers/pre-push-gate
- **Rust testing** — https://skills.sh/full-stack-skills/rust-skills/rust-testing → https://www.skills.sh/full-stack-skills/rust-skills/rust-testing
- **Rust performance** — https://skills.sh/full-stack-skills/rust-skills/rust-performance → https://www.skills.sh/full-stack-skills/rust-skills/rust-performance
- **Rust Clippy style** — https://skills.sh/full-stack-skills/rust-skills/rust-style-clippy → https://www.skills.sh/full-stack-skills/rust-skills/rust-style-clippy
- **FastAPI (full-stack-skills)** — https://skills.sh/full-stack-skills/python-skills/fastapi → https://www.skills.sh/full-stack-skills/python-skills/fastapi
- **Python testing patterns** — https://skills.sh/full-stack-skills/python-skills/python-testing-patterns → https://www.skills.sh/full-stack-skills/python-skills/python-testing-patterns
- **Vue 3** — https://skills.sh/full-stack-skills/vue-skills/vue3 → https://www.skills.sh/full-stack-skills/vue-skills/vue3
- **Pinia** — https://skills.sh/full-stack-skills/vue-skills/pinia → https://www.skills.sh/full-stack-skills/vue-skills/pinia
- **Vue Router v4** — https://skills.sh/full-stack-skills/vue-skills/vue-router-v4 → https://www.skills.sh/full-stack-skills/vue-skills/vue-router-v4
- **Docker Dockerfile** — https://skills.sh/full-stack-skills/docker-skills/docker-dockerfile → https://www.skills.sh/full-stack-skills/docker-skills/docker-dockerfile
- **Docker troubleshooting** — https://skills.sh/full-stack-skills/docker-skills/docker-troubleshooting → https://www.skills.sh/full-stack-skills/docker-skills/docker-troubleshooting
- **Java development manual** — https://skills.sh/full-stack-skills/java-skills/java-development-manual → https://www.skills.sh/full-stack-skills/java-skills/java-development-manual
- **DDD code reviewer** — https://skills.sh/full-stack-skills/ddd-skills/ddd-code-reviewer → https://www.skills.sh/full-stack-skills/ddd-skills/ddd-code-reviewer
- **Web design guidelines (Vercel)** — https://skills.sh/vercel-labs/agent-skills/web-design-guidelines → https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines
- **Find Skills (Vercel)** — https://skills.sh/vercel-labs/skills/find-skills → https://www.skills.sh/vercel-labs/skills/find-skills
- **Agent Browser (Vercel)** — https://skills.sh/vercel-labs/agent-browser/agent-browser → https://www.skills.sh/vercel-labs/agent-browser/agent-browser
- **Grill Me (Matt Pocock)** — https://skills.sh/mattpocock/skills/grill-me → https://www.skills.sh/mattpocock/skills/grill-me
- **TDD (Matt Pocock)** — https://skills.sh/mattpocock/skills/tdd → https://www.skills.sh/mattpocock/skills/tdd
- **Handoff (Matt Pocock)** — https://skills.sh/mattpocock/skills/handoff → https://www.skills.sh/mattpocock/skills/handoff
- **Improve Codebase Architecture (Matt Pocock)** — https://skills.sh/mattpocock/skills/improve-codebase-architecture → https://www.skills.sh/mattpocock/skills/improve-codebase-architecture
- **Diagnosing Bugs (Matt Pocock)** — https://skills.sh/mattpocock/skills/diagnosing-bugs → https://www.skills.sh/mattpocock/skills/diagnosing-bugs
- **Teach (Matt Pocock)** — https://skills.sh/mattpocock/skills/teach → https://www.skills.sh/mattpocock/skills/teach
- **Brainstorming (Superpowers)** — https://skills.sh/obra/superpowers/brainstorming → https://www.skills.sh/obra/superpowers/brainstorming
- **Writing Plans (Superpowers)** — https://skills.sh/obra/superpowers/writing-plans → https://www.skills.sh/obra/superpowers/writing-plans
- **Systematic Debugging (Superpowers)** — https://skills.sh/obra/superpowers/systematic-debugging → https://www.skills.sh/obra/superpowers/systematic-debugging
- **Verification Before Completion (Superpowers)** — https://skills.sh/obra/superpowers/verification-before-completion → https://www.skills.sh/obra/superpowers/verification-before-completion
- **Requesting Code Review (Superpowers)** — https://skills.sh/obra/superpowers/requesting-code-review → https://www.skills.sh/obra/superpowers/requesting-code-review
- **Emil Design Engineering (Emil Kowalski)** — https://skills.sh/emilkowalski/skills/emil-design-eng → https://www.skills.sh/emilkowalski/skills/emil-design-eng
- **Code Review and Quality (Addy Osmani)** — https://skills.sh/addyosmani/agent-skills/code-review-and-quality → https://www.skills.sh/addyosmani/agent-skills/code-review-and-quality
- **PowerToys** — https://learn.microsoft.com/windows/powertoys/ → https://learn.microsoft.com/pt-pt/windows/powertoys/
- **Sysinternals Suite** — https://learn.microsoft.com/sysinternals/ → https://learn.microsoft.com/pt-pt/sysinternals/
- **Process Explorer** — https://learn.microsoft.com/sysinternals/downloads/process-explorer → https://learn.microsoft.com/pt-pt/sysinternals/downloads/process-explorer
- **Autoruns** — https://learn.microsoft.com/sysinternals/downloads/autoruns → https://learn.microsoft.com/pt-pt/sysinternals/downloads/autoruns
- **balenaEtcher** — https://etcher.balena.io → https://etcher.io/
- **WinSCP** — https://winscp.net → https://winscp.net/eng/index.php
- **Stirling PDF** — https://stirlingpdf.io → https://stirling.com/app/
- **Firefox** — https://www.mozilla.org/firefox/ → https://www.firefox.com/pt-PT/
- **Mullvad Browser** — https://mullvad.net/browser → https://mullvad.net/pt/browser
- **Mullvad VPN** — https://mullvad.net → https://mullvad.net/pt
- **Ente Auth** — https://ente.io/auth/ → https://ente.com/auth/
- **AdGuard Home** — https://adguard.com/adguard-home/overview.html → https://adguard.com/pt_pt/adguard-home/overview.html
- **AltTab** — https://alt-tab-macos.netlify.app → https://alt-tab.app/pt-br/
- **SumatraPDF** — https://www.sumatrapdfreader.org → https://www.sumatrapdfreader.org/free-pdf-reader
- **ScreenToGif** — https://www.screentogif.com → https://nicke.tech/n-studio?migrated=true
- **MDN Learn** — https://developer.mozilla.org/curriculum/ → https://developer.mozilla.org/en-US/curriculum/
- **Exercism (CLI)** — https://exercism.org/docs/using/solving-exercises/working-locally → https://exercism.org/pt-PT/docs/using/solving-exercises/working-locally
- **JetBrains Student Pack** — https://www.jetbrains.com/community/education/ → https://www.jetbrains.com/academy/student-pack/
- **Azure for Students** — https://azure.microsoft.com/free/students → https://azure.microsoft.com/pt-pt/free/students
