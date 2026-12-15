import type { PlanContent, ProjectKind } from "@/lib/architect";

/**
 * Written plans, one per project kind. Technologies are listed by catalogue
 * name or slug and resolved in `lib/architect.ts`; a name that does not exist
 * is reported as missing instead of being invented.
 *
 * Every plan says what the project involves, what it does not include, and how
 * to check the result. No plan claims that an educational build is production
 * software.
 */

const ADVANCED = {
  score: 5 as const,
  label: { pt: "Avançado — meses de trabalho e conhecimento de sistemas", en: "Advanced — months of work and systems knowledge" },
};

export const PLAN_CONTENT: Record<ProjectKind, PlanContent> = {
  antivirus: {
    kind: "antivirus",
    title: { pt: "Antivírus defensivo", en: "Defensive antivirus" },
    summary: {
      pt: "Um antivírus combina cinco partes distintas: análise de ficheiros, proteção em tempo real, quarentena, atualização de assinaturas e interface. Cada uma tem um custo próprio. Uma demonstração educativa que deteta o ficheiro de teste EICAR não é um antivírus pronto para produção: não tem motor de kernel, inteligência de rede, certificação nem tratamento de falsos positivos em escala.",
      en: "An antivirus combines five distinct parts: file scanning, real-time protection, quarantine, signature updates and the interface. Each has its own cost. An educational demo that detects the EICAR test file is not a production antivirus: it has no kernel engine, no network intelligence, no certification and no false-positive handling at scale.",
    },
    difficulty: ADVANCED,
    knowledge: [
      { pt: "Uma linguagem de sistemas (C++ ou Rust) e gestão de memória.", en: "A systems language (C++ or Rust) and memory management." },
      { pt: "Sistemas de ficheiros e as APIs de observação de cada sistema operativo.", en: "File systems and each operating system's file-watching APIs." },
      { pt: "Formatos executáveis (PE no Windows, ELF no Linux, Mach-O no macOS).", en: "Executable formats (PE on Windows, ELF on Linux, Mach-O on macOS)." },
      { pt: "Hashing, assinaturas digitais e verificação de integridade.", en: "Hashing, digital signatures and integrity checks." },
      { pt: "Regras de deteção e o custo dos falsos positivos.", en: "Detection rules and the cost of false positives." },
      { pt: "Uma interface desktop e uma base de dados local.", en: "A desktop interface and a local database." },
    ],
    os: {
      pt: "Windows é o alvo mais realista para começar. macOS e Linux exigem APIs diferentes de proteção em tempo real.",
      en: "Windows is the most realistic first target. macOS and Linux need different real-time protection APIs.",
    },
    tech: [
      {
        role: { pt: "Motor de análise", en: "Scan engine" },
        options: ["rust", "c-sharp", "c-sharp-dev-kit"],
        why: {
          pt: "Percorre ficheiros e calcula hashes com custo previsível. Rust evita falhas de memória ao ler ficheiros que não controlas; C# acelera a interface e a lógica de gestão.",
          en: "Walks files and computes hashes with predictable cost. Rust avoids memory faults while reading files you do not control; C# speeds up the interface and management logic.",
        },
      },
      {
        role: { pt: "Regras de deteção", en: "Detection rules" },
        options: ["yara"],
        why: {
          pt: "Descreve famílias de malware por padrões legíveis e versionáveis, sem escrever um motor de regras de raiz.",
          en: "Describes malware families with readable, versionable patterns, without writing a rule engine from scratch.",
        },
      },
      {
        role: { pt: "Assinaturas e análise", en: "Signatures and scanning" },
        options: ["clamav"],
        why: {
          pt: "Fornece uma base de assinaturas e uma biblioteca de análise que podes usar como referência e como segunda opinião.",
          en: "Provides a signature database and a scanning library you can use as a reference and as a second opinion.",
        },
      },
      {
        role: { pt: "Estado local", en: "Local state" },
        options: ["sqlite"],
        why: {
          pt: "Guarda histórico, quarentena e preferências num ficheiro único, sem servidor e com transações.",
          en: "Stores history, quarantine and settings in a single file, with no server and with transactions.",
        },
      },
      {
        role: { pt: "Interface", en: "Interface" },
        options: ["c-sharp-dev-kit", "tauri", "electron"],
        why: {
          pt: "C# com .NET dá a interface nativa no Windows. Tauri ou Electron servem se precisares da mesma interface em três sistemas, com mais memória em troca.",
          en: "C# with .NET gives the native Windows interface. Tauri or Electron work if you need the same interface on three systems, at a higher memory cost.",
        },
      },
      {
        role: { pt: "Base de desenvolvimento", en: "Development base" },
        options: ["visual-studio", "visual-studio-code"],
        why: {
          pt: "Depurador integrado e projetos .NET ou Rust configurados sem montar a toolchain à mão.",
          en: "An integrated debugger and configured .NET or Rust projects without assembling the toolchain by hand.",
        },
      },
    ],
    tools: [
      {
        role: { pt: "Análise de amostras", en: "Sample analysis" },
        options: ["detect-it-easy", "cyberchef"],
        why: {
          pt: "Identifica o tipo real de um ficheiro e descodifica camadas antes de escrever uma regra. Usa apenas em amostras inofensivas ou em ambiente isolado.",
          en: "Identifies a file's real type and decodes layers before writing a rule. Use only on harmless samples or in an isolated environment.",
        },
      },
      {
        role: { pt: "Verificação externa", en: "External check" },
        options: ["virustotal"],
        why: {
          pt: "Compara o teu veredicto com vários motores. Não envies ficheiros pessoais: o upload é público para os fornecedores.",
          en: "Compares your verdict with several engines. Do not upload personal files: uploads are shared with the vendors.",
        },
      },
      {
        role: { pt: "Rede", en: "Network" },
        options: ["wireshark"],
        why: {
          pt: "Mostra se o programa comunica com fora e para onde, durante os testes.",
          en: "Shows whether the program talks to the outside and where, during tests.",
        },
      },
    ],
    architecture: [
      {
        layer: { pt: "1. Motor de análise", en: "1. Scan engine" },
        choice: { pt: "Processo separado, sem privilégios", en: "Separate, unprivileged process" },
        note: {
          pt: "Lê ficheiros, calcula hashes e aplica regras. Se falhar, a interface e o sistema continuam de pé.",
          en: "Reads files, computes hashes and applies rules. If it fails, the interface and the system keep running.",
        },
      },
      {
        layer: { pt: "2. Proteção em tempo real", en: "2. Real-time protection" },
        choice: { pt: "Observador do sistema de ficheiros", en: "File-system watcher" },
        note: {
          pt: "ReadDirectoryChangesW no Windows, FSEvents no macOS, inotify no Linux. Só observa pastas declaradas e aplica limites de ritmo.",
          en: "ReadDirectoryChangesW on Windows, FSEvents on macOS, inotify on Linux. It watches declared folders only and applies rate limits.",
        },
      },
      {
        layer: { pt: "3. Quarentena", en: "3. Quarantine" },
        choice: { pt: "Pasta restrita + metadados em SQLite", en: "Restricted folder + metadata in SQLite" },
        note: {
          pt: "O ficheiro é movido e renomeado com permissões mínimas; restaurar exige uma ação explícita do utilizador.",
          en: "The file is moved and renamed with minimal permissions; restoring requires an explicit user action.",
        },
      },
      {
        layer: { pt: "4. Assinaturas", en: "4. Signatures" },
        choice: { pt: "Manifesto assinado por HTTPS", en: "Signed manifest over HTTPS" },
        note: {
          pt: "Descarrega um manifesto, verifica a assinatura e só depois aplica. Mantém a versão anterior para poder reverter.",
          en: "Download a manifest, verify the signature and only then apply it. Keep the previous version so you can roll back.",
        },
      },
      {
        layer: { pt: "5. Interface", en: "5. Interface" },
        choice: { pt: "Aplicação desktop + serviço local", en: "Desktop app + local service" },
        note: {
          pt: "A interface nunca analisa ficheiros diretamente: pede ao serviço e mostra o estado real, incluindo erros.",
          en: "The interface never scans files directly: it asks the service and shows the real state, including errors.",
        },
      },
    ],
    alternatives: [
      {
        for: { pt: "ClamAV como motor completo", en: "ClamAV as the full engine" },
        options: ["clamav"],
        note: {
          pt: "Se o objetivo for proteger uma máquina, usa uma solução madura em vez de escrever a tua. O projeto passa a ser integração e interface.",
          en: "If the goal is protecting a machine, use a mature solution instead of writing your own. The project becomes integration and interface.",
        },
      },
      {
        for: { pt: "C# em vez de Rust", en: "C# instead of Rust" },
        options: ["c-sharp", "c-sharp-dev-kit"],
        note: {
          pt: "Mais rápido para a interface e para Windows; perde controlo fino sobre memória e arranque.",
          en: "Faster for the interface and Windows; loses fine control over memory and startup.",
        },
      },
      {
        for: { pt: "Tauri em vez de Electron", en: "Tauri instead of Electron" },
        options: ["tauri", "electron"],
        note: {
          pt: "Tauri produz binários menores; Electron tem mais exemplos e mais memória em uso.",
          en: "Tauri produces smaller binaries; Electron has more examples and more memory use.",
        },
      },
    ],
    learning: [
      { label: { pt: "Trilha de segurança defensiva", en: "Defensive security trail" }, href: "/security" },
      { label: { pt: "Laboratórios locais", en: "Local labs" }, href: "/security/lab" },
      { label: { pt: "Glossário: assinatura, hash, quarentena", en: "Glossary: signature, hash, quarantine" }, href: "/glossary" },
    ],
    steps: [
      {
        title: { pt: "1. Análise de ficheiros", en: "1. File scanning" },
        detail: {
          pt: "Uma CLI que recebe um caminho, calcula o hash e aplica uma regra YARA. Sem interface e sem tempo real.",
          en: "A CLI that takes a path, computes the hash and applies one YARA rule. No interface and no real time.",
        },
        tasks: [
          { pt: "Ler ficheiros em blocos e calcular SHA-256.", en: "Read files in chunks and compute SHA-256." },
          { pt: "Aplicar uma regra YARA de teste e devolver código de saída correto.", en: "Apply one test YARA rule and return the right exit code." },
          { pt: "Registar tempo e memória por ficheiro.", en: "Record time and memory per file." },
        ],
      },
      {
        title: { pt: "2. Base local e quarentena", en: "2. Local database and quarantine" },
        detail: {
          pt: "Guardar resultados e mover ficheiros detetados para uma pasta restrita, com restauro explícito.",
          en: "Store results and move detected files into a restricted folder, with explicit restore.",
        },
        tasks: [
          { pt: "Criar tabelas de histórico e quarentena em SQLite.", en: "Create history and quarantine tables in SQLite." },
          { pt: "Mover o ficheiro sem perder o original e registar o caminho.", en: "Move the file without losing the original and record the path." },
          { pt: "Implementar restaurar e apagar, com confirmação.", en: "Implement restore and delete, with confirmation." },
        ],
      },
      {
        title: { pt: "3. Proteção em tempo real", en: "3. Real-time protection" },
        detail: {
          pt: "Observar uma pasta de teste e analisar apenas ficheiros novos, com limite de ritmo.",
          en: "Watch one test folder and scan only new files, with a rate limit.",
        },
        tasks: [
          { pt: "Ligar o observador do sistema e filtrar eventos duplicados.", en: "Attach the system watcher and filter duplicate events." },
          { pt: "Enfileirar análises e limitar a CPU usada.", en: "Queue scans and cap CPU use." },
          { pt: "Parar o observador quando a interface fecha.", en: "Stop the watcher when the interface closes." },
        ],
      },
      {
        title: { pt: "4. Atualizações assinadas", en: "4. Signed updates" },
        detail: {
          pt: "Descarregar um manifesto, verificar a assinatura e aplicar apenas se for válida.",
          en: "Download a manifest, verify the signature and apply it only if valid.",
        },
        tasks: [
          { pt: "Servir um manifesto versionado por HTTPS.", en: "Serve a versioned manifest over HTTPS." },
          { pt: "Rejeitar manifesto com assinatura inválida ou expirada.", en: "Reject a manifest with an invalid or expired signature." },
          { pt: "Guardar a versão anterior e permitir reverter.", en: "Keep the previous version and allow rollback." },
        ],
      },
      {
        title: { pt: "5. Interface", en: "5. Interface" },
        detail: {
          pt: "Ecrã com estado do serviço, última análise, quarentena e atualização. Nada de botões que fingem trabalho.",
          en: "A screen with service state, last scan, quarantine and update. No buttons that pretend to work.",
        },
        tasks: [
          { pt: "Mostrar estado real do serviço e erros por extenso.", en: "Show the real service state and errors in full." },
          { pt: "Permitir escolher pastas e iniciar uma análise.", en: "Let the user choose folders and start a scan." },
          { pt: "Explicar o que fazer com um falso positivo.", en: "Explain what to do with a false positive." },
        ],
      },
    ],
    security: [
      {
        pt: "Nunca executes amostras na máquina de desenvolvimento: usa uma máquina virtual isolada, sem rede partilhada.",
        en: "Never execute samples on the development machine: use an isolated virtual machine with no shared network.",
      },
      {
        pt: "O motor corre com o mínimo de privilégios. Um driver de kernel fica fora da primeira versão.",
        en: "The engine runs with the least privilege. A kernel driver stays out of the first version.",
      },
      {
        pt: "Assinaturas e atualizações exigem verificação de assinatura antes de qualquer aplicação.",
        en: "Signatures and updates require signature verification before any application.",
      },
      {
        pt: "Um falso positivo apaga trabalho de alguém. A quarentena tem de ser reversível e explicada.",
        en: "A false positive deletes someone's work. Quarantine must be reversible and explained.",
      },
      {
        pt: "Não implementes evasão, persistência oculta nem captura de credenciais: isso muda o projeto de defensivo para malicioso.",
        en: "Do not implement evasion, hidden persistence or credential capture: that turns the project from defensive to malicious.",
      },
    ],
    validation: [
      {
        pt: "Deteta o ficheiro de teste EICAR e não deteta ficheiros normais de uma pasta de controlo.",
        en: "It detects the EICAR test file and does not flag normal files from a control folder.",
      },
      {
        pt: "Mede tempo e memória em 1 000 ficheiros e registra os números reais, sem estimativas.",
        en: "Measure time and memory on 1,000 files and record the real numbers, with no estimates.",
      },
      {
        pt: "Quarentena e restauro devolvem o ficheiro ao estado original, com o mesmo hash.",
        en: "Quarantine and restore return the file to its original state, with the same hash.",
      },
      {
        pt: "Uma assinatura inválida é rejeitada e a versão anterior continua a funcionar.",
        en: "An invalid signature is rejected and the previous version keeps working.",
      },
      {
        pt: "A interface mostra o erro real quando o serviço não responde.",
        en: "The interface shows the real error when the service does not answer.",
      },
    ],
    next: [
      {
        pt: "Começa pelo motor de análise em linha de comandos e só depois acrescenta tempo real.",
        en: "Start with the command-line scan engine and only then add real time.",
      },
      {
        pt: "Escreve uma página de limitações: o que este programa não deteta e porque não deve ser a única proteção.",
        en: "Write a limitations page: what this program does not detect and why it must not be the only protection.",
      },
      {
        pt: "Guarda a arquitetura e as tarefas no Workspace antes de escrever código.",
        en: "Save the architecture and tasks in the Workspace before writing code.",
      },
    ],
    questions: [
      {
        pt: "O objetivo é aprender como funciona a deteção ou proteger máquinas reais?",
        en: "Is the goal learning how detection works, or protecting real machines?",
      },
      {
        pt: "Que sistema operativo é o alvo principal?",
        en: "Which operating system is the main target?",
      },
      {
        pt: "A interface tem de ser nativa ou pode ser uma aplicação web local?",
        en: "Must the interface be native, or can it be a local web app?",
      },
    ],
    caveat: {
      pt: "Este plano produz uma demonstração educativa. Não é um antivírus pronto para produção, não substitui uma solução comercial e não deve ser apresentado como proteção certificada.",
      en: "This plan produces an educational demonstration. It is not a production antivirus, it does not replace a commercial solution and it must not be presented as certified protection.",
    },
  },
  website: {
    kind: "website",
    title: { pt: "Website", en: "Website" },
    summary: {
      pt: "Um website é conteúdo, estrutura e publicação. Quem nunca programou começa por HTML, CSS e JavaScript e por ferramentas simples; um framework como Next.js ou Astro só ajuda depois de saber o que cada página precisa de fazer.",
      en: "A website is content, structure and publishing. Someone who has never programmed starts with HTML, CSS and JavaScript and simple tools; a framework such as Next.js or Astro only helps after you know what each page needs to do.",
    },
    difficulty: { score: 1, label: { pt: "Principiante — começa por HTML, CSS e JavaScript", en: "Beginner — start with HTML, CSS and JavaScript" } },
    knowledge: [
      { pt: "HTML semântico, CSS e o suficiente de JavaScript para interação.", en: "Semantic HTML, CSS and enough JavaScript for interaction." },
      { pt: "Rede: pedidos, cache, imagens e o que torna uma página lenta.", en: "Networking: requests, cache, images and what makes a page slow." },
      { pt: "Acessibilidade básica: contraste, foco, teclado e texto alternativo.", en: "Basic accessibility: contrast, focus, keyboard and alternative text." },
      { pt: "Publicação e domínio, ou pelo menos um endereço partilhável.", en: "Publishing and a domain, or at least a shareable address." },
    ],
    os: {
      pt: "Qualquer sistema serve para desenvolver. A escolha do alojamento é que define o custo e o domínio.",
      en: "Any system can build it. The hosting choice defines cost and domain.",
    },
    tech: [
      {
        role: { pt: "Base — HTML, CSS e JavaScript", en: "Base — HTML, CSS and JavaScript" },
        options: ["mdn-web-docs", "mdn-learn", "freecodecamp", "the-odin-project"],
        why: {
          pt: "Começa por estrutura, estilo e comportamento numa página real. A documentação e os percursos guiados explicam o que um framework faria por baixo.",
          en: "Start with structure, styling and behaviour on a real page. Documentation and guided paths explain what a framework would do underneath.",
        },
      },
      {
        role: { pt: "Framework — só depois da base", en: "Framework — only after the basics" },
        options: ["next-js", "astro", "sveltekit"],
        why: {
          pt: "Avança para Next.js quando precisares de rotas e dados dinâmicos, ou Astro para sites de conteúdo com menos JavaScript. Não é o primeiro passo.",
          en: "Move on to Next.js when you need routes and dynamic data, or Astro for content sites with less JavaScript. It is not the first step.",
        },
      },
      {
        role: { pt: "Linguagem", en: "Language" },
        options: ["typescript"],
        why: {
          pt: "Tipos apanham erros de dados antes de chegarem ao browser, sobretudo em formulários e conteúdo dinâmico.",
          en: "Types catch data errors before they reach the browser, especially in forms and dynamic content.",
        },
      },
      {
        role: { pt: "Estilo", en: "Styling" },
        options: ["tailwind-css"],
        why: {
          pt: "Mantém o estilo junto da estrutura e reduz CSS que ninguém sabe se ainda é usado.",
          en: "Keeps styling next to structure and reduces CSS nobody knows is still used.",
        },
      },
      {
        role: { pt: "Componentes", en: "Components" },
        options: ["shadcn-ui", "radix-primitives"],
        why: {
          pt: "Componentes acessíveis que ficam no repositório, sem dependência de um serviço de design.",
          en: "Accessible components that live in your repository, with no design-service dependency.",
        },
      },
    ],
    tools: [
      {
        role: { pt: "Editor", en: "Editor" },
        options: ["visual-studio-code"],
        why: { pt: "Editor gratuito com extensões para HTML, CSS e JavaScript sem ambiente pesado.", en: "Free editor with HTML, CSS and JavaScript extensions and no heavy setup." },
      },
      {
        role: { pt: "Servidor local", en: "Local server" },
        options: ["live-server"],
        why: { pt: "Abre a pasta da página no browser e recarrega quando guardas o ficheiro.", en: "Opens the page folder in the browser and reloads when you save the file." },
      },
      {
        role: { pt: "Publicação", en: "Publishing" },
        options: ["netlify", "vercel", "cloudflare-workers"],
        why: { pt: "Publica uma pasta estática com um plano gratuito real, sem configurar servidor.", en: "Publishes a static folder with a real free plan and no server setup." },
      },
      {
        role: { pt: "Acessibilidade", en: "Accessibility" },
        options: ["axe-devtools", "w3c-wai"],
        why: { pt: "Encontra erros que o olho não vê e explica a regra violada.", en: "Finds errors the eye misses and names the broken rule." },
      },
    ],
    architecture: [
      {
        layer: { pt: "Conteúdo", en: "Content" },
        choice: { pt: "Ficheiros versionados no repositório", en: "Versioned files in the repository" },
        note: { pt: "Markdown ou dados tipados: revisão por diff e histórico completo.", en: "Markdown or typed data: review by diff and full history." },
      },
      {
        layer: { pt: "Páginas", en: "Pages" },
        choice: { pt: "Estáticas por omissão", en: "Static by default" },
        note: { pt: "Só a parte que precisa de sessão corre no servidor.", en: "Only the part that needs a session runs on the server." },
      },
      {
        layer: { pt: "Formulários", en: "Forms" },
        choice: { pt: "Validação no cliente e no servidor", en: "Validation on client and server" },
        note: { pt: "A validação do browser é ajuda, não segurança.", en: "Browser validation is help, not security." },
      },
      {
        layer: { pt: "Imagens e fontes", en: "Images and fonts" },
        choice: { pt: "Self-hosted, com tamanhos declarados", en: "Self-hosted, with declared sizes" },
        note: { pt: "Evita pedidos a terceiros e layout que salta ao carregar.", en: "Avoids third-party requests and layout that jumps while loading." },
      },
    ],
    alternatives: [
      {
        for: { pt: "Sem framework", en: "No framework" },
        options: ["vite"],
        note: { pt: "Se são três páginas, HTML, CSS e um build simples chegam e duram mais.", en: "If it is three pages, HTML, CSS and a simple build are enough and last longer." },
      },
      {
        for: { pt: "Alojamento", en: "Hosting" },
        options: ["vercel", "cloudflare-workers", "netlify"],
        note: { pt: "Compara limites do plano gratuito antes de escolher.", en: "Compare free-plan limits before choosing." },
      },
    ],
    learning: [
      { label: { pt: "HTML, CSS e JavaScript sem atalhos", en: "HTML, CSS and JavaScript without shortcuts" }, href: "/tutorials/web-html-css-js" },
      { label: { pt: "Do zero ao primeiro site", en: "From zero to your first site" }, href: "/tutorials/frontend-primeiro-site" },
      { label: { pt: "Design para programadores", en: "Design for developers" }, href: "/tutorials/design-para-devs" },
      { label: { pt: "Estilos visuais", en: "Visual styles" }, href: "/design" },
    ],
    steps: [
      {
        title: { pt: "1. Estrutura", en: "1. Structure" },
        detail: { pt: "Uma página por objetivo, com um título que responde a uma pergunta real.", en: "One page per goal, with a heading that answers a real question." },
        tasks: [
          { pt: "Escrever as três perguntas que o site tem de responder.", en: "Write the three questions the site must answer." },
          { pt: "Desenhar a navegação em papel, sem cor.", en: "Draw the navigation on paper, without colour." },
        ],
      },
      {
        title: { pt: "2. Base", en: "2. Base" },
        detail: { pt: "Projeto criado, tipografia e espaçamento definidos antes dos componentes.", en: "Project created, typography and spacing set before components." },
        tasks: [
          { pt: "Criar o projeto e a página inicial.", en: "Create the project and the home page." },
          { pt: "Definir escala de texto e espaçamento.", en: "Define the text scale and spacing." },
        ],
      },
      {
        title: { pt: "3. Conteúdo e acessibilidade", en: "3. Content and accessibility" },
        detail: { pt: "Texto real antes de imagens finais; teclado e contraste confirmados.", en: "Real text before final images; keyboard and contrast confirmed." },
        tasks: [
          { pt: "Substituir texto de exemplo por conteúdo verdadeiro.", en: "Replace placeholder text with real content." },
          { pt: "Percorrer a página só com Tab.", en: "Walk through the page with Tab only." },
        ],
      },
      {
        title: { pt: "4. Desempenho e publicação", en: "4. Performance and publishing" },
        detail: { pt: "Medir antes e depois, publicar e abrir numa janela privada.", en: "Measure before and after, publish and open in a private window." },
        tasks: [
          { pt: "Comprimir imagens e medir o carregamento.", en: "Compress images and measure loading." },
          { pt: "Publicar e confirmar o endereço sem sessão.", en: "Publish and confirm the address with no session." },
        ],
      },
    ],
    security: [
      { pt: "Não guardes chaves de API no código do browser.", en: "Do not keep API keys in browser code." },
      { pt: "Valida tudo no servidor, mesmo que já valides no cliente.", en: "Validate on the server even when you validate on the client." },
      { pt: "Formulários precisam de limite de pedidos para não serem abusados.", en: "Forms need a request limit so they cannot be abused." },
    ],
    validation: [
      { pt: "A página abre e é legível com JavaScript desligado, quando o conteúdo é estático.", en: "The page opens and reads with JavaScript off, when the content is static." },
      { pt: "Contraste AA no texto corrente e foco visível em todos os controlos.", en: "AA contrast on body text and visible focus on every control." },
      { pt: "O endereço publicado abre noutro dispositivo.", en: "The published address opens on another device." },
    ],
    next: [
      { pt: "Publica a primeira versão antes de acrescentar páginas.", en: "Publish the first version before adding pages." },
      { pt: "Guarda os recursos escolhidos no Workspace.", en: "Save the chosen resources in the Workspace." },
    ],
    questions: [
      { pt: "O site precisa de contas de utilizador ou é só conteúdo?", en: "Does the site need user accounts, or is it content only?" },
      { pt: "Já tens domínio e alojamento?", en: "Do you already have a domain and hosting?" },
    ],
  },
  desktop: {
    kind: "desktop",
    title: { pt: "Aplicação desktop", en: "Desktop application" },
    summary: {
      pt: "Uma aplicação desktop vive no sistema da pessoa: ficheiros, janelas, atualizações e permissões. As decisões difíceis não são a interface, são a instalação, a assinatura dos binários e o comportamento quando não há rede.",
      en: "A desktop application lives on the person's system: files, windows, updates and permissions. The hard decisions are not the interface, they are installation, binary signing and behaviour without a network.",
    },
    difficulty: { score: 3, label: { pt: "Intermédio a avançado — depende do acesso ao sistema", en: "Intermediate to advanced — depends on system access" } },
    knowledge: [
      { pt: "Uma linguagem com interface: TypeScript, C# ou Rust.", en: "A language with an interface: TypeScript, C# or Rust." },
      { pt: "Empacotamento e assinatura de binários em cada sistema.", en: "Packaging and signing binaries on each system." },
      { pt: "Sistema de ficheiros e permissões.", en: "File system and permissions." },
      { pt: "Atualizações sem perder dados do utilizador.", en: "Updates without losing user data." },
    ],
    os: {
      pt: "Começa num só sistema. Cada sistema adicional acrescenta empacotamento, assinatura e testes próprios.",
      en: "Start on one system. Each extra system adds its own packaging, signing and tests.",
    },
    tech: [
      {
        role: { pt: "Shell", en: "Shell" },
        options: ["tauri", "electron"],
        why: {
          pt: "Tauri usa a webview do sistema e produz binários pequenos; Electron traz o Chromium e mais memória, com mais exemplos.",
          en: "Tauri uses the system webview and produces small binaries; Electron ships Chromium and more memory, with more examples.",
        },
      },
      {
        role: { pt: "Interface", en: "Interface" },
        options: ["react", "shadcn-ui", "tailwind-css"],
        why: { pt: "Reaproveita conhecimento web e componentes acessíveis.", en: "Reuses web knowledge and accessible components." },
      },
      {
        role: { pt: "Linguagem", en: "Language" },
        options: ["typescript", "rust"],
        why: { pt: "TypeScript na interface, Rust no lado nativo do Tauri.", en: "TypeScript in the interface, Rust in Tauri's native side." },
      },
      {
        role: { pt: "Dados locais", en: "Local data" },
        options: ["sqlite"],
        why: { pt: "Ficheiro único, transações e cópia de segurança simples.", en: "Single file, transactions and simple backup." },
      },
      {
        role: { pt: "Build", en: "Build" },
        options: ["vite"],
        why: { pt: "Build rápido e configuração previsível para a interface.", en: "Fast builds and predictable interface configuration." },
      },
    ],
    tools: [
      { role: { pt: "Editor", en: "Editor" }, options: ["visual-studio-code", "zed"], why: { pt: "Extensões para a interface e para Rust.", en: "Extensions for the interface and for Rust." } },
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest", "playwright"], why: { pt: "Testa lógica e o fluxo da janela.", en: "Tests logic and the window flow." } },
      { role: { pt: "Repositório", en: "Repository" }, options: ["github"], why: { pt: "Builds por sistema e releases assinadas.", en: "Per-system builds and signed releases." } },
    ],
    architecture: [
      { layer: { pt: "1. Núcleo", en: "1. Core" }, choice: { pt: "Lógica separada da janela", en: "Logic separated from the window" }, note: { pt: "Testável sem abrir a interface.", en: "Testable without opening the interface." } },
      { layer: { pt: "2. Interface", en: "2. Interface" }, choice: { pt: "Camada fina sobre o núcleo", en: "Thin layer over the core" }, note: { pt: "Mostra estado real; não decide permissões.", en: "Shows real state; it does not decide permissions." } },
      { layer: { pt: "3. Dados", en: "3. Data" }, choice: { pt: "SQLite na pasta do utilizador", en: "SQLite in the user folder" }, note: { pt: "Com migrações e cópia antes de atualizar.", en: "With migrations and a copy before updating." } },
      { layer: { pt: "4. Distribuição", en: "4. Distribution" }, choice: { pt: "Instalador assinado + atualização", en: "Signed installer + update" }, note: { pt: "Sem assinatura, o sistema avisa o utilizador e a confiança perde-se.", en: "Without a signature, the system warns the user and trust is lost." } },
    ],
    alternatives: [
      { for: { pt: "Nativo em vez de webview", en: "Native instead of webview" }, options: ["c-sharp-dev-kit", "visual-studio"], note: { pt: "Melhor integração com o sistema; mais trabalho por plataforma.", en: "Better system integration; more work per platform." } },
      { for: { pt: "Electron em vez de Tauri", en: "Electron instead of Tauri" }, options: ["electron"], note: { pt: "Escolhe se precisares de uma renderização idêntica em todos os sistemas.", en: "Choose it if you need identical rendering on every system." } },
    ],
    learning: [
      { label: { pt: "Guia de ambientes", en: "Environment builder" }, href: "/stacks" },
      { label: { pt: "Trilha de aplicações", en: "Application trail" }, href: "/tutorials" },
    ],
    steps: [
      { title: { pt: "1. Núcleo", en: "1. Core" }, detail: { pt: "Uma função que faz o trabalho e testes que a cobrem.", en: "One function that does the work and tests that cover it." }, tasks: [
        { pt: "Implementar o núcleo sem interface.", en: "Implement the core with no interface." },
        { pt: "Escrever testes para o caminho normal e para o erro.", en: "Write tests for the normal path and the error." },
      ] },
      { title: { pt: "2. Janela", en: "2. Window" }, detail: { pt: "Interface que lê e escreve no núcleo, com estados de erro.", en: "An interface that reads and writes to the core, with error states." }, tasks: [
        { pt: "Ligar a interface ao núcleo.", en: "Connect the interface to the core." },
        { pt: "Mostrar erros por extenso e permitir repetir.", en: "Show errors in full and allow retry." },
      ] },
      { title: { pt: "3. Instalação", en: "3. Installation" }, detail: { pt: "Instalador que corre numa máquina limpa.", en: "An installer that runs on a clean machine." }, tasks: [
        { pt: "Gerar o instalador do sistema alvo.", en: "Generate the installer for the target system." },
        { pt: "Testar instalar, atualizar e desinstalar.", en: "Test install, update and uninstall." },
      ] },
    ],
    security: [
      { pt: "Assina os binários e mantém a chave fora do repositório.", en: "Sign the binaries and keep the key out of the repository." },
      { pt: "Uma atualização falhada tem de manter a versão anterior utilizável.", en: "A failed update must leave the previous version usable." },
      { pt: "Não peças permissões de administrador sem uma razão visível para o utilizador.", en: "Do not request administrator rights without a visible reason for the user." },
    ],
    validation: [
      { pt: "Instala e abre numa máquina sem ferramentas de desenvolvimento.", en: "It installs and opens on a machine without development tools." },
      { pt: "Funciona sem rede e diz o que não consegue fazer.", en: "It works without a network and says what it cannot do." },
      { pt: "Uma atualização interrompida não perde dados.", en: "An interrupted update loses no data." },
    ],
    next: [
      { pt: "Decide um sistema antes de escrever o instalador.", en: "Pick one system before writing the installer." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "A aplicação precisa de acesso a ficheiros fora da pasta do utilizador?", en: "Does the app need access to files outside the user folder?" },
      { pt: "Precisas de atualizações automáticas desde o primeiro dia?", en: "Do you need automatic updates from day one?" },
    ],
  },
  mobile: {
    kind: "mobile",
    title: { pt: "Aplicação mobile", en: "Mobile application" },
    summary: {
      pt: "Uma aplicação mobile tem três custos que não aparecem num protótipo: permissões, compatibilidade entre versões do sistema e publicação na loja. O código é a parte mais previsível.",
      en: "A mobile application has three costs a prototype hides: permissions, compatibility across system versions and store publishing. The code is the most predictable part.",
    },
    difficulty: { score: 3, label: { pt: "Intermédio — a publicação é a parte difícil", en: "Intermediate — publishing is the hard part" } },
    knowledge: [
      { pt: "Uma framework e a sua linguagem (TypeScript com Expo, Dart com Flutter).", en: "A framework and its language (TypeScript with Expo, Dart with Flutter)." },
      { pt: "Layouts que se adaptam a ecrãs e a texto maior.", en: "Layouts that adapt to screens and larger text." },
      { pt: "Permissões, armazenamento local e funcionamento offline.", en: "Permissions, local storage and offline behaviour." },
      { pt: "Assinatura de builds e regras da loja.", en: "Build signing and store rules." },
    ],
    os: {
      pt: "Android permite testar sem conta paga. iOS exige um Mac e uma conta de programador para instalar em dispositivos reais.",
      en: "Android can be tested without a paid account. iOS needs a Mac and a developer account for real devices.",
    },
    tech: [
      {
        role: { pt: "Framework", en: "Framework" },
        options: ["expo", "flutter", "react-native"],
        why: {
          pt: "Expo acelera o primeiro build e os testes no telemóvel; Flutter dá o mesmo desenho em Android e iOS; React Native reaproveita conhecimento web.",
          en: "Expo speeds up the first build and phone tests; Flutter gives the same design on Android and iOS; React Native reuses web knowledge.",
        },
      },
      {
        role: { pt: "Linguagem", en: "Language" },
        options: ["typescript", "dart", "kotlin"],
        why: { pt: "TypeScript com Expo e React Native, Dart com Flutter, Kotlin para Android nativo.", en: "TypeScript with Expo and React Native, Dart with Flutter, Kotlin for native Android." },
      },
      {
        role: { pt: "Dados locais", en: "Local data" },
        options: ["sqlite"],
        why: { pt: "Funcionar sem rede e sincronizar depois exige armazenamento local transacional.", en: "Working offline and syncing later needs transactional local storage." },
      },
      {
        role: { pt: "Distribuição", en: "Distribution" },
        options: ["expo"],
        why: { pt: "Builds e submissão assistidas, sem montar assinatura à mão.", en: "Assisted builds and submission, without hand-made signing." },
      },
    ],
    tools: [
      { role: { pt: "Editor", en: "Editor" }, options: ["visual-studio-code", "android-studio"], why: { pt: "VS Code para Expo; Android Studio para emulador e perfil nativo.", en: "VS Code for Expo; Android Studio for the emulator and native profiling." } },
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest", "playwright"], why: { pt: "Lógica local e fluxo web quando existe versão web.", en: "Local logic and the web flow when a web version exists." } },
    ],
    architecture: [
      { layer: { pt: "1. Ecrãs", en: "1. Screens" }, choice: { pt: "Navegação por tarefas", en: "Task-based navigation" }, note: { pt: "Cada ecrã responde a uma tarefa; estados vazios e de erro fazem parte do desenho.", en: "Each screen answers one task; empty and error states are part of the design." } },
      { layer: { pt: "2. Dados", en: "2. Data" }, choice: { pt: "Local primeiro", en: "Local first" }, note: { pt: "A aplicação abre e funciona sem rede; a sincronização é um extra.", en: "The app opens and works offline; sync is an extra." } },
      { layer: { pt: "3. Permissões", en: "3. Permissions" }, choice: { pt: "Pedidas no momento do uso", en: "Asked when used" }, note: { pt: "Um pedido sem contexto é recusado.", en: "A request without context is refused." } },
      { layer: { pt: "4. Publicação", en: "4. Publishing" }, choice: { pt: "Build assinado + ficha da loja", en: "Signed build + store listing" }, note: { pt: "Prepara capturas, política de privacidade e classificação de conteúdo.", en: "Prepare screenshots, a privacy policy and a content rating." } },
    ],
    alternatives: [
      { for: { pt: "Web app instalável", en: "Installable web app" }, options: ["next-js", "vite"], note: { pt: "Se não precisares de acesso nativo, uma PWA evita lojas e assinaturas.", en: "If you do not need native access, a PWA avoids stores and signing." } },
      { for: { pt: "Nativo", en: "Native" }, options: ["kotlin", "android-studio"], note: { pt: "Melhor acesso ao sistema, mas só Android.", en: "Better system access, but Android only." } },
    ],
    learning: [
      { label: { pt: "Guia de ambientes mobile", en: "Mobile environment guide" }, href: "/stacks" },
      { label: { pt: "Exemplos de componentes", en: "Component examples" }, href: "/design/components" },
    ],
    steps: [
      { title: { pt: "1. Ecrãs", en: "1. Screens" }, detail: { pt: "Três ecrãs com dados de exemplo, sem servidor.", en: "Three screens with sample data, with no server." }, tasks: [
        { pt: "Desenhar os três ecrãs principais.", en: "Design the three main screens." },
        { pt: "Implementar navegação e estados vazios.", en: "Implement navigation and empty states." },
      ] },
      { title: { pt: "2. Dados locais", en: "2. Local data" }, detail: { pt: "Guardar e ler sem rede, com migração de esquema.", en: "Save and read offline, with a schema migration." }, tasks: [
        { pt: "Criar a base local e as operações de leitura.", en: "Create the local database and read operations." },
        { pt: "Testar reiniciar a aplicação sem perder dados.", en: "Test restarting the app without losing data." },
      ] },
      { title: { pt: "3. Dispositivo real", en: "3. Real device" }, detail: { pt: "Executar num telemóvel físico, com texto maior e modo escuro.", en: "Run on a physical phone, with larger text and dark mode." }, tasks: [
        { pt: "Instalar num dispositivo real.", en: "Install on a real device." },
        { pt: "Testar com texto aumentado e rotação do ecrã.", en: "Test with enlarged text and screen rotation." },
      ] },
      { title: { pt: "4. Publicação", en: "4. Publishing" }, detail: { pt: "Build assinado e ficha completa, mesmo antes da revisão.", en: "Signed build and a complete listing, even before review." }, tasks: [
        { pt: "Gerar o build de produção.", en: "Generate the production build." },
        { pt: "Preencher privacidade e classificação de conteúdo.", en: "Fill in privacy and content rating." },
      ] },
    ],
    security: [
      { pt: "Não guardes tokens em texto simples no dispositivo.", en: "Do not store tokens in plain text on the device." },
      { pt: "Pede só as permissões que usas e explica cada uma no ecrã.", en: "Ask only for permissions you use and explain each one on screen." },
      { pt: "Trata dados pessoais como sensíveis: mínimo necessário e apagáveis.", en: "Treat personal data as sensitive: minimum necessary and deletable." },
    ],
    validation: [
      { pt: "A aplicação abre e funciona sem rede.", en: "The app opens and works without a network." },
      { pt: "Texto aumentado não corta conteúdo nem esconde botões.", en: "Enlarged text does not clip content or hide buttons." },
      { pt: "Um dispositivo físico executa o mesmo build que foi publicado.", en: "A physical device runs the same build that was published." },
    ],
    next: [
      { pt: "Instala num telemóvel antes de desenhar mais ecrãs.", en: "Install on a phone before designing more screens." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "Precisas de iOS ou Android chega para começar?", en: "Do you need iOS, or is Android enough to start?" },
      { pt: "A aplicação funciona sem rede?", en: "Does the app work offline?" },
    ],
  },
  game: {
    kind: "game",
    title: { pt: "Jogo", en: "Game" },
    summary: {
      pt: "Um jogo é um ciclo: entrada, simulação, desenho e som. A parte difícil é tornar esse ciclo divertido com o mínimo de conteúdo, não construir um motor. Um protótipo jogável vale mais do que dez ideias.",
      en: "A game is a loop: input, simulation, drawing and sound. The hard part is making that loop fun with minimal content, not building an engine. One playable prototype is worth more than ten ideas.",
    },
    difficulty: { score: 3, label: { pt: "Intermédio — acessível com um motor pronto", en: "Intermediate — reachable with a ready engine" } },
    knowledge: [
      { pt: "Um motor e a sua linguagem (GDScript com Godot, C# com Unity).", en: "An engine and its language (GDScript with Godot, C# with Unity)." },
      { pt: "Ciclo de jogo, estados e deteção de colisões.", en: "Game loop, states and collision detection." },
      { pt: "Iteração de design: medir diversão com pessoas reais.", en: "Design iteration: measure fun with real people." },
      { pt: "Arte, som e o custo de cada um.", en: "Art, sound and the cost of each." },
    ],
    os: {
      pt: "Godot exporta para Windows, macOS, Linux e web a partir do mesmo projeto. Consola exige acordo de programador.",
      en: "Godot exports to Windows, macOS, Linux and the web from the same project. Consoles need a developer agreement.",
    },
    tech: [
      {
        role: { pt: "Motor", en: "Engine" },
        options: ["godot", "unity", "bevy"],
        why: {
          pt: "Godot é gratuito e leve para 2D; Unity tem mais assets e serviços; Bevy é para quem quer escrever o jogo em Rust.",
          en: "Godot is free and light for 2D; Unity has more assets and services; Bevy is for writing the game in Rust.",
        },
      },
      {
        role: { pt: "Arte 3D", en: "3D art" },
        options: ["blender"],
        why: { pt: "Modelação, animação e exportação num programa gratuito.", en: "Modelling, animation and export in one free program." },
      },
      {
        role: { pt: "Arte 2D", en: "2D art" },
        options: ["krita", "aseprite", "gimp"],
        why: { pt: "Krita para pintura, Aseprite para pixel art com paleta indexada.", en: "Krita for painting, Aseprite for indexed-palette pixel art." },
      },
      {
        role: { pt: "Mapas", en: "Maps" },
        options: ["tiled"],
        why: { pt: "Mapas por tiles reutilizáveis entre motores.", en: "Tile maps reusable across engines." },
      },
      {
        role: { pt: "Áudio", en: "Audio" },
        options: ["audacity", "ardour"],
        why: { pt: "Editar e normalizar som sem licença paga.", en: "Edit and normalise sound without a paid licence." },
      },
    ],
    tools: [
      { role: { pt: "Gravação", en: "Capture" }, options: ["obs-studio"], why: { pt: "Mostrar progresso e recolher feedback em vídeo.", en: "Show progress and collect video feedback." } },
      { role: { pt: "Conversão", en: "Conversion" }, options: ["ffmpeg"], why: { pt: "Converter som e vídeo para o formato do motor.", en: "Convert sound and video into the engine format." } },
      { role: { pt: "Editor", en: "Editor" }, options: ["visual-studio-code", "visual-studio"], why: { pt: "VS Code para Godot; Visual Studio para Unity.", en: "VS Code for Godot; Visual Studio for Unity." } },
    ],
    architecture: [
      { layer: { pt: "1. Ciclo", en: "1. Loop" }, choice: { pt: "Entrada → simulação → desenho", en: "Input → simulation → draw" }, note: { pt: "Tudo o que não precisa de correr todos os frames fica fora do ciclo.", en: "Anything that need not run every frame stays out of the loop." } },
      { layer: { pt: "2. Conteúdo", en: "2. Content" }, choice: { pt: "Dados em ficheiros, não no código", en: "Data in files, not in code" }, note: { pt: "Níveis e inimigos ajustáveis sem recompilar.", en: "Levels and enemies adjustable without recompiling." } },
      { layer: { pt: "3. Estado", en: "3. State" }, choice: { pt: "Uma máquina de estados explícita", en: "An explicit state machine" }, note: { pt: "Menu, jogo, pausa e fim sem condições espalhadas.", en: "Menu, play, pause and over without scattered conditions." } },
      { layer: { pt: "4. Exportação", en: "4. Export" }, choice: { pt: "Build por plataforma", en: "Per-platform build" }, note: { pt: "Testa num equipamento mais fraco do que o teu.", en: "Test on weaker hardware than yours." } },
    ],
    alternatives: [
      { for: { pt: "Sem motor", en: "No engine" }, options: ["three-js"], note: { pt: "Para um protótipo 3D na web, sem instalar nada.", en: "For a 3D web prototype, with nothing to install." } },
      { for: { pt: "Pixel art", en: "Pixel art" }, options: ["aseprite", "krita"], note: { pt: "Aseprite é pago; Krita é gratuito e serve pixel art com mais trabalho.", en: "Aseprite is paid; Krita is free and does pixel art with more effort." } },
    ],
    learning: [
      { label: { pt: "Componentes e efeitos", en: "Components and effects" }, href: "/effects" },
      { label: { pt: "Trilhas de aprendizagem", en: "Learning trails" }, href: "/tutorials" },
    ],
    steps: [
      { title: { pt: "1. Protótipo", en: "1. Prototype" }, detail: { pt: "Uma mecânica, um ecrã, sem arte final.", en: "One mechanic, one screen, no final art." }, tasks: [
        { pt: "Implementar movimento e uma colisão.", en: "Implement movement and one collision." },
        { pt: "Fazer alguém jogar durante cinco minutos.", en: "Have someone play it for five minutes." },
      ] },
      { title: { pt: "2. Ciclo completo", en: "2. Full loop" }, detail: { pt: "Começar, perder, repetir — sem reiniciar o programa.", en: "Start, lose, retry — without restarting the program." }, tasks: [
        { pt: "Adicionar menu e ecrã de fim.", en: "Add a menu and an end screen." },
        { pt: "Guardar a melhor pontuação localmente.", en: "Save the best score locally." },
      ] },
      { title: { pt: "3. Conteúdo", en: "3. Content" }, detail: { pt: "Três níveis com a mesma mecânica e dificuldade crescente.", en: "Three levels with the same mechanic and rising difficulty." }, tasks: [
        { pt: "Criar três níveis em ficheiros de dados.", en: "Create three levels in data files." },
        { pt: "Equilibrar a dificuldade com testes.", en: "Balance difficulty with tests." },
      ] },
      { title: { pt: "4. Build", en: "4. Build" }, detail: { pt: "Exportar e testar fora do editor.", en: "Export and test outside the editor." }, tasks: [
        { pt: "Exportar para o sistema alvo.", en: "Export for the target system." },
        { pt: "Medir frames num equipamento modesto.", en: "Measure frames on modest hardware." },
      ] },
    ],
    security: [
      { pt: "Não incluas assets sem licença clara.", en: "Do not include assets without a clear licence." },
      { pt: "Não peças dados pessoais para um protótipo gratuito.", en: "Do not ask for personal data in a free prototype." },
    ],
    validation: [
      { pt: "Alguém que nunca viu o jogo consegue jogar sem instruções.", en: "Someone who never saw the game can play without instructions." },
      { pt: "O build abre fora do editor e guarda progresso.", en: "The build opens outside the editor and saves progress." },
    ],
    next: [
      { pt: "Faz o protótipo antes da arte final.", en: "Make the prototype before the final art." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "2D ou 3D?", en: "2D or 3D?" },
      { pt: "É para jogar no browser ou num sistema desktop?", en: "Is it played in the browser or on a desktop system?" },
    ],
  },
  saas: {
    kind: "saas",
    title: { pt: "Produto SaaS", en: "SaaS product" },
    summary: {
      pt: "Um SaaS acrescenta a um website três problemas: contas, isolamento de dados entre clientes e cobrança. O maior risco não é técnico, é construir faturação antes de existir alguém disposto a pagar.",
      en: "A SaaS adds three problems to a website: accounts, data isolation between customers and billing. The biggest risk is not technical, it is building billing before anyone is willing to pay.",
    },
    difficulty: { score: 4, label: { pt: "Avançado — segurança e operação contínua", en: "Advanced — security and ongoing operations" } },
    knowledge: [
      { pt: "Autenticação, sessões e autorização por função.", en: "Authentication, sessions and role-based authorisation." },
      { pt: "Bases de dados relacionais, migrações e cópias de segurança.", en: "Relational databases, migrations and backups." },
      { pt: "Cobrança por subscrição e o ciclo de vida de uma conta.", en: "Subscription billing and the account lifecycle." },
      { pt: "Operação: registos, erros, limites e suporte.", en: "Operations: logs, errors, limits and support." },
    ],
    os: {
      pt: "O produto corre no servidor. O cliente só precisa de um browser atualizado.",
      en: "The product runs on the server. The customer only needs an up-to-date browser.",
    },
    tech: [
      {
        role: { pt: "Aplicação", en: "Application" },
        options: ["next-js", "sveltekit"],
        why: { pt: "Rotas, sessão e rendering no mesmo projeto, com deploy previsível.", en: "Routes, session and rendering in one project, with predictable deploys." },
      },
      {
        role: { pt: "Base de dados", en: "Database" },
        options: ["postgresql", "sqlite"],
        why: { pt: "Postgres para vários clientes em simultâneo; SQLite serve o protótipo e a fase inicial.", en: "Postgres for simultaneous customers; SQLite serves the prototype and early stage." },
      },
      {
        role: { pt: "Acesso a dados", en: "Data access" },
        options: ["drizzle-orm", "prisma"],
        why: { pt: "Migrações versionadas e consultas tipadas, sem SQL espalhado pela interface.", en: "Versioned migrations and typed queries, without SQL spread through the interface." },
      },
      {
        role: { pt: "Autenticação", en: "Authentication" },
        options: ["auth0-aspnetcore-api-auth0", "auth0-express-auth0", "auth0-angular-auth0"],
        why: { pt: "Não escrevas autenticação de raiz para um produto que recebe dados de terceiros: usa um serviço auditado ou uma biblioteca madura.", en: "Do not write authentication from scratch for a product holding third-party data: use an audited service or a mature library." },
      },
      {
        role: { pt: "Cobrança", en: "Billing" },
        options: ["stripe-agent-toolkit", "stripe-best-practices-stripe"],
        why: { pt: "Faturação tem impostos, reembolsos e falhas de pagamento. Integra um fornecedor em vez de inventar o ciclo.", en: "Billing has taxes, refunds and failed payments. Integrate a provider instead of inventing the cycle." },
      },
    ],
    tools: [
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest", "playwright"], why: { pt: "Testa regras de acesso e o fluxo de subscrição.", en: "Tests access rules and the subscription flow." } },
      { role: { pt: "Observabilidade", en: "Observability" }, options: ["sentry"], why: { pt: "Erros reais antes de o cliente telefonar.", en: "Real errors before the customer calls." } },
      { role: { pt: "Contentores", en: "Containers" }, options: ["docker"], why: { pt: "Ambiente igual em desenvolvimento e produção.", en: "The same environment in development and production." } },
    ],
    architecture: [
      { layer: { pt: "1. Identidade", en: "1. Identity" }, choice: { pt: "Sessão + função por conta", en: "Session + role per account" }, note: { pt: "Toda a consulta filtra pela conta; nunca confies no identificador enviado pelo browser.", en: "Every query filters by account; never trust an identifier sent by the browser." } },
      { layer: { pt: "2. Dados", en: "2. Data" }, choice: { pt: "Uma base, isolamento por chave", en: "One database, isolation by key" }, note: { pt: "Regras de acesso testadas por conta, não só na interface.", en: "Access rules tested per account, not only in the interface." } },
      { layer: { pt: "3. Cobrança", en: "3. Billing" }, choice: { pt: "Eventos do fornecedor", en: "Provider events" }, note: { pt: "O estado da subscrição vem de eventos verificados, não de um botão no cliente.", en: "Subscription state comes from verified events, not from a button in the client." } },
      { layer: { pt: "4. Operação", en: "4. Operations" }, choice: { pt: "Limites, registos e cópias", en: "Limits, logs and backups" }, note: { pt: "Define limites por conta antes do primeiro cliente.", en: "Define per-account limits before the first customer." } },
    ],
    alternatives: [
      { for: { pt: "Sem cobrança no início", en: "No billing at first" }, options: ["stripe-best-practices-stripe"], note: { pt: "Aceita clientes manualmente até validares que pagam. É mais honesto do que uma faturação por testar.", en: "Take customers manually until you validate that they pay. That is more honest than untested billing." } },
      { for: { pt: "Base de dados", en: "Database" }, options: ["sqlite", "postgresql"], note: { pt: "SQLite até ao primeiro cliente real; depois avalia concorrência e cópias.", en: "SQLite until the first real customer; then assess concurrency and backups." } },
    ],
    learning: [
      { label: { pt: "Trilha de ambientes", en: "Environment trail" }, href: "/stacks" },
      { label: { pt: "Segurança essencial", en: "Essential security" }, href: "/tutorials/seguranca-essencial" },
    ],
    steps: [
      { title: { pt: "1. Conta e dados", en: "1. Account and data" }, detail: { pt: "Entrar, criar uma conta e ver apenas os seus dados.", en: "Sign in, create an account and see only its data." }, tasks: [
        { pt: "Implementar sessão e uma tabela com dono.", en: "Implement the session and one table with an owner." },
        { pt: "Testar que outra conta não vê os dados.", en: "Test that another account cannot see the data." },
      ] },
      { title: { pt: "2. Funcionalidade principal", en: "2. Core feature" }, detail: { pt: "A única coisa pela qual alguém pagaria, feita bem.", en: "The one thing someone would pay for, done well." }, tasks: [
        { pt: "Implementar o fluxo principal de ponta a ponta.", en: "Implement the main flow end to end." },
        { pt: "Adicionar estados vazio, erro e limite.", en: "Add empty, error and limit states." },
      ] },
      { title: { pt: "3. Cobrança", en: "3. Billing" }, detail: { pt: "Plano gratuito e um plano pago, com eventos verificados.", en: "A free plan and one paid plan, with verified events." }, tasks: [
        { pt: "Ligar o fornecedor em modo de teste.", en: "Connect the provider in test mode." },
        { pt: "Testar falha de pagamento e cancelamento.", en: "Test payment failure and cancellation." },
      ] },
      { title: { pt: "4. Operação", en: "4. Operations" }, detail: { pt: "Erros, cópias de segurança e limites reais.", en: "Errors, backups and real limits." }, tasks: [
        { pt: "Configurar alertas de erro.", en: "Set up error alerts." },
        { pt: "Testar restaurar uma cópia de segurança.", en: "Test restoring a backup." },
      ] },
    ],
    security: [
      { pt: "Autorização testada no servidor para cada pedido, por conta.", en: "Authorisation tested on the server for every request, per account." },
      { pt: "Segredos apenas no servidor; nunca no bundle do browser.", en: "Secrets only on the server; never in the browser bundle." },
      { pt: "Limite de pedidos e de uso por conta, para que um cliente não afete os outros.", en: "Request and usage limits per account, so one customer cannot affect the others." },
      { pt: "Cópias de segurança testadas com restauro, não só criadas.", en: "Backups tested by restoring, not only created." },
    ],
    validation: [
      { pt: "Uma segunda conta não consegue ler nem alterar dados da primeira.", en: "A second account can neither read nor change the first account's data." },
      { pt: "Uma falha de pagamento mantém o acesso correto e avisa o cliente.", en: "A payment failure keeps the right access and warns the customer." },
      { pt: "Restaurar a cópia de segurança devolve o serviço ao estado anterior.", en: "Restoring the backup returns the service to the previous state." },
    ],
    next: [
      { pt: "Fala com cinco pessoas antes de escrever cobrança.", en: "Talk to five people before writing billing." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "Já existe alguém a pagar ou estás a validar a ideia?", en: "Is anyone already paying, or are you validating the idea?" },
      { pt: "Os dados são pessoais ou de empresas?", en: "Is the data personal or company data?" },
    ],
  },
  os: {
    kind: "os",
    title: { pt: "Sistema operativo", en: "Operating system" },
    summary: {
      pt: "Um sistema operativo é um projeto de anos: arranque, gestão de memória, processos, sistema de ficheiros, drivers e ferramentas. O caminho realista começa num kernel mínimo que arranca em emulador e imprime texto. Um sistema utilizável no dia a dia fica para uma fase muito posterior.",
      en: "An operating system is a multi-year project: boot, memory management, processes, file systems, drivers and tools. The realistic path starts with a minimal kernel that boots in an emulator and prints text. A daily-usable system belongs to a much later phase.",
    },
    difficulty: ADVANCED,
    knowledge: [
      { pt: "Arquitetura do processador, memória e interrupções.", en: "Processor architecture, memory and interrupts." },
      { pt: "Assembly e uma linguagem de sistemas (Rust ou Zig).", en: "Assembly and a systems language (Rust or Zig)." },
      { pt: "Ligação (linking), formatos de binário e arranque.", en: "Linking, binary formats and boot." },
      { pt: "Depuração de baixo nível com emulador.", en: "Low-level debugging with an emulator." },
    ],
    os: {
      pt: "Desenvolve numa máquina, executa num emulador. Testar em hardware real só depois de o emulador ser estável.",
      en: "Develop on one machine, run in an emulator. Test on real hardware only after the emulator is stable.",
    },
    tech: [
      {
        role: { pt: "Linguagem do kernel", en: "Kernel language" },
        options: ["rust", "zig"],
        why: { pt: "Rust reduz classes inteiras de erros de memória; Zig dá controlo explícito e compilação cruzada simples.", en: "Rust removes whole classes of memory errors; Zig gives explicit control and simple cross-compilation." },
      },
      {
        role: { pt: "Ferramentas", en: "Toolchain" },
        options: ["visual-studio-code", "zed"],
        why: { pt: "Edição de assembly e Rust com depurador ligado ao emulador.", en: "Assembly and Rust editing with a debugger attached to the emulator." },
      },
      {
        role: { pt: "Referência", en: "Reference" },
        options: ["devdocs"],
        why: { pt: "Documentação offline de várias linguagens e bibliotecas no mesmo lugar.", en: "Offline documentation for several languages and libraries in one place." },
      },
    ],
    tools: [
      { role: { pt: "Controlo de versões", en: "Version control" }, options: ["github"], why: { pt: "Histórico e builds reproduzíveis são essenciais num kernel.", en: "History and reproducible builds matter in a kernel." } },
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest"], why: { pt: "Só para ferramentas auxiliares; o kernel testa-se no emulador.", en: "Only for helper tools; the kernel is tested in the emulator." } },
    ],
    architecture: [
      { layer: { pt: "1. Arranque", en: "1. Boot" }, choice: { pt: "Bootloader existente", en: "Existing bootloader" }, note: { pt: "Não escrevas o teu bootloader na primeira fase.", en: "Do not write your own bootloader in the first phase." } },
      { layer: { pt: "2. Kernel", en: "2. Kernel" }, choice: { pt: "Monolítico mínimo", en: "Minimal monolithic" }, note: { pt: "Consola de texto, interrupções e temporizador.", en: "Text console, interrupts and timer." } },
      { layer: { pt: "3. Memória", en: "3. Memory" }, choice: { pt: "Paginamento explícito", en: "Explicit paging" }, note: { pt: "Alocador simples, com testes e limites claros.", en: "Simple allocator, with tests and clear limits." } },
      { layer: { pt: "4. Processos", en: "4. Processes" }, choice: { pt: "Escalonamento por tempo", en: "Time-based scheduling" }, note: { pt: "Duas tarefas alternam antes de existir sistema de ficheiros.", en: "Two tasks alternate before a file system exists." } },
    ],
    alternatives: [
      { for: { pt: "Sistema baseado em Linux", en: "Linux-based system" }, options: ["docker", "dev-containers"], note: { pt: "Se o objetivo é distribuir um sistema, partir de Linux é anos mais rápido.", en: "If the goal is shipping a system, starting from Linux is years faster." } },
      { for: { pt: "Linguagem", en: "Language" }, options: ["zig", "rust"], note: { pt: "Zig tem menos barreiras para assembly; Rust tem mais garantias.", en: "Zig has fewer barriers to assembly; Rust has more guarantees." } },
    ],
    learning: [
      { label: { pt: "Glossário", en: "Glossary" }, href: "/glossary" },
      { label: { pt: "Ambiente de sistemas", en: "Systems environment" }, href: "/stacks" },
    ],
    steps: [
      { title: { pt: "1. Arrancar", en: "1. Boot" }, detail: { pt: "O emulador mostra texto escrito pelo teu código.", en: "The emulator shows text written by your code." }, tasks: [
        { pt: "Configurar o bootloader e uma entrada de 32/64 bits.", en: "Set up the bootloader and a 32/64-bit entry." },
        { pt: "Escrever na memória de vídeo e confirmar no emulador.", en: "Write to video memory and confirm in the emulator." },
      ] },
      { title: { pt: "2. Interrupções", en: "2. Interrupts" }, detail: { pt: "Teclado e temporizador respondem.", en: "Keyboard and timer respond." }, tasks: [
        { pt: "Implementar a tabela de interrupções.", en: "Implement the interrupt table." },
        { pt: "Ler uma tecla e imprimir o carácter.", en: "Read one key and print the character." },
      ] },
      { title: { pt: "3. Memória e tarefas", en: "3. Memory and tasks" }, detail: { pt: "Duas tarefas alternam sem bloquear.", en: "Two tasks alternate without blocking." }, tasks: [
        { pt: "Implementar paginação e um alocador.", en: "Implement paging and an allocator." },
        { pt: "Alternar duas tarefas com o temporizador.", en: "Alternate two tasks with the timer." },
      ] },
    ],
    security: [
      { pt: "Um kernel sem isolamento de memória não é seguro por construção; diz isso na documentação.", en: "A kernel without memory isolation is not secure by design; say so in the documentation." },
      { pt: "Sem atualizações assinadas, um sistema operativo não deve ser usado por terceiros.", en: "Without signed updates, an operating system must not be given to third parties." },
    ],
    validation: [
      { pt: "Arranca de forma reproduzível num emulador com um comando documentado.", en: "It boots reproducibly in an emulator with one documented command." },
      { pt: "Duas tarefas alternam e o temporizador é medido.", en: "Two tasks alternate and the timer is measured." },
      { pt: "A documentação diz o que não está implementado.", en: "The documentation says what is not implemented." },
    ],
    next: [
      { pt: "Escreve o objetivo da primeira versão em três linhas.", en: "Write the first version's goal in three lines." },
      { pt: "Guarda a arquitetura no Workspace.", en: "Save the architecture in the Workspace." },
    ],
    questions: [
      { pt: "O objetivo é aprender ou distribuir um sistema utilizável?", en: "Is the goal learning, or shipping a usable system?" },
      { pt: "Que arquitetura de processador vais suportar primeiro?", en: "Which processor architecture will you support first?" },
    ],
    caveat: {
      pt: "Um sistema operativo de aprendizagem não deve ser usado como sistema principal nem exposto à rede. Não é possível garantir segurança sem isolamento, atualizações e auditoria.",
      en: "A learning operating system must not be used as a main system or exposed to the network. Security cannot be guaranteed without isolation, updates and audit.",
    },
  },
  "video-editor": {
    kind: "video-editor",
    title: { pt: "Editor de vídeo", en: "Video editor" },
    summary: {
      pt: "Editar vídeo exige descodificar, compor e voltar a codificar, tudo em tempo real. O desenho da interface é a parte visível; o desempenho e a compatibilidade de formatos decidem se é utilizável. Um editor que reproduz sem falhas a 30 frames vale mais do que um com vinte efeitos.",
      en: "Editing video means decoding, compositing and re-encoding, all in real time. The interface is the visible part; performance and format compatibility decide whether it is usable. An editor that plays without dropping frames at 30 fps is worth more than one with twenty effects.",
    },
    difficulty: ADVANCED,
    knowledge: [
      { pt: "Codecs, contentores e o custo de descodificar em tempo real.", en: "Codecs, containers and the cost of real-time decoding." },
      { pt: "GPU, texturas e sincronização com o áudio.", en: "GPU, textures and audio synchronisation." },
      { pt: "Modelo de projeto: pistas, clipes e keyframes.", en: "Project model: tracks, clips and keyframes." },
      { pt: "Exportação reproduzível e verificação do ficheiro final.", en: "Reproducible export and verification of the final file." },
    ],
    os: {
      pt: "Windows e macOS têm mais exemplos de aceleração por GPU. Linux funciona, com mais variação de drivers.",
      en: "Windows and macOS have more GPU acceleration examples. Linux works, with more driver variation.",
    },
    tech: [
      {
        role: { pt: "Descodificação", en: "Decoding" },
        options: ["ffmpeg"],
        why: { pt: "Abre praticamente todos os formatos e expõe controlo real sobre codecs.", en: "Opens practically every format and exposes real control over codecs." },
      },
      {
        role: { pt: "Interface", en: "Interface" },
        options: ["tauri", "electron", "react"],
        why: {
          pt: "Tauri mantém o binário pequeno e deixa o processamento em Rust; Electron acelera o protótipo com mais memória.",
          en: "Tauri keeps the binary small and leaves processing to Rust; Electron speeds up the prototype with more memory.",
        },
      },
      {
        role: { pt: "Processamento", en: "Processing" },
        options: ["rust"],
        why: { pt: "Descodificar e compor em paralelo exige uma linguagem com controlo de threads e memória.", en: "Decoding and compositing in parallel needs a language with thread and memory control." },
      },
      {
        role: { pt: "Projeto", en: "Project file" },
        options: ["sqlite"],
        why: { pt: "Guardar a timeline em transações evita projetos corrompidos.", en: "Saving the timeline in transactions avoids corrupted projects." },
      },
    ],
    tools: [
      { role: { pt: "Referência de exportação", en: "Export reference" }, options: ["davinci-resolve", "shotcut"], why: { pt: "Compara o teu resultado com um editor maduro, no mesmo ficheiro.", en: "Compare your result with a mature editor, on the same file." } },
      { role: { pt: "Visualização", en: "Preview" }, options: ["vlc"], why: { pt: "Confirma codec, duração e sincronização fora do teu editor.", en: "Confirms codec, duration and sync outside your editor." } },
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest"], why: { pt: "Testa o modelo de projeto, não o desenho dos painéis.", en: "Tests the project model, not the panel drawing." } },
    ],
    architecture: [
      { layer: { pt: "1. Modelo", en: "1. Model" }, choice: { pt: "Pistas → clipes → keyframes", en: "Tracks → clips → keyframes" }, note: { pt: "Independente da interface e testável em texto.", en: "Independent of the interface and testable as text." } },
      { layer: { pt: "2. Motor", en: "2. Engine" }, choice: { pt: "Descodificar à frente numa fila", en: "Decode ahead in a queue" }, note: { pt: "Cache de frames limitada por memória.", en: "Frame cache capped by memory." } },
      { layer: { pt: "3. Desenho", en: "3. Draw" }, choice: { pt: "GPU, com queda para CPU", en: "GPU, with CPU fallback" }, note: { pt: "Sem GPU, reproduz mais devagar mas não falha.", en: "Without a GPU it plays slower but does not fail." } },
      { layer: { pt: "4. Exportação", en: "4. Export" }, choice: { pt: "Fila com estado real", en: "Queue with real state" }, note: { pt: "Progresso medido em frames processados, cancelável.", en: "Progress measured in processed frames, cancellable." } },
    ],
    alternatives: [
      { for: { pt: "Editor completo", en: "Full editor" }, options: ["shotcut", "davinci-resolve"], note: { pt: "Se precisares de editar hoje, usa um editor existente. Escrever um é um projeto de produto.", en: "If you need to edit today, use an existing editor. Writing one is a product project." } },
      { for: { pt: "Electron em vez de Tauri", en: "Electron instead of Tauri" }, options: ["electron"], note: { pt: "Mais memória, menos barreiras para prototipar.", en: "More memory, fewer barriers to prototype." } },
    ],
    learning: [
      { label: { pt: "Laboratório de vídeo", en: "Video lab" }, href: "/video" },
      { label: { pt: "Estúdios criativos", en: "Creative studios" }, href: "/lab" },
    ],
    steps: [
      { title: { pt: "1. Reproduzir", en: "1. Play" }, detail: { pt: "Abrir um ficheiro e reproduzir com áudio sincronizado.", en: "Open a file and play it with synchronised audio." }, tasks: [
        { pt: "Descodificar com FFmpeg e mostrar frames.", en: "Decode with FFmpeg and display frames." },
        { pt: "Sincronizar áudio e medir frames perdidos.", en: "Synchronise audio and measure dropped frames." },
      ] },
      { title: { pt: "2. Timeline", en: "2. Timeline" }, detail: { pt: "Cortar e reordenar clipes, com desfazer.", en: "Cut and reorder clips, with undo." }, tasks: [
        { pt: "Implementar o modelo de clipes.", en: "Implement the clip model." },
        { pt: "Guardar e reabrir o projeto.", en: "Save and reopen the project." },
      ] },
      { title: { pt: "3. Exportar", en: "3. Export" }, detail: { pt: "Exportar o mesmo corte, com progresso real.", en: "Export the same cut, with real progress." }, tasks: [
        { pt: "Exportar em H.264 e comparar duração.", en: "Export to H.264 and compare duration." },
        { pt: "Cancelar a exportação a meio sem deixar ficheiro inválido.", en: "Cancel an export midway without leaving an invalid file." },
      ] },
    ],
    security: [
      { pt: "Ficheiros de vídeo são entrada não confiável: descodifica em processo separado.", en: "Video files are untrusted input: decode in a separate process." },
      { pt: "Não bloqueies o original: escreve sempre num ficheiro novo.", en: "Never lock the original: always write to a new file." },
    ],
    validation: [
      { pt: "Reproduz 30 frames por segundo num equipamento modesto, medido.", en: "Plays 30 frames per second on modest hardware, measured." },
      { pt: "O ficheiro exportado tem a duração e o codec declarados.", en: "The exported file has the declared duration and codec." },
      { pt: "Um projeto guardado reabre com os mesmos cortes.", en: "A saved project reopens with the same cuts." },
    ],
    next: [
      { pt: "Mede a reprodução antes de desenhar efeitos.", en: "Measure playback before designing effects." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "O editor é para uso próprio ou para distribuir?", en: "Is the editor for your own use or for distribution?" },
      { pt: "Que formatos são obrigatórios no primeiro dia?", en: "Which formats are required on day one?" },
    ],
  },
  "ai-assistant": {
    kind: "ai-assistant",
    title: { pt: "Assistente de inteligência artificial", en: "AI assistant" },
    summary: {
      pt: "Um assistente de IA é sobretudo um sistema de contexto: o que o modelo recebe, o que pode fazer e o que é verificado. A qualidade depende mais da recuperação e das regras do que do modelo escolhido. Sem fornecedor, o produto tem de continuar útil.",
      en: "An AI assistant is mostly a context system: what the model receives, what it may do and what is verified. Quality depends more on retrieval and rules than on the chosen model. Without a provider, the product must stay useful.",
    },
    difficulty: { score: 3, label: { pt: "Intermédio — a avaliação é a parte séria", en: "Intermediate — evaluation is the serious part" } },
    knowledge: [
      { pt: "HTTP, streaming e limites de pedido.", en: "HTTP, streaming and request limits." },
      { pt: "Recuperação de contexto e qualidade dos dados de origem.", en: "Context retrieval and the quality of source data." },
      { pt: "Avaliação com casos reais, não com impressões.", en: "Evaluation with real cases, not impressions." },
      { pt: "Privacidade: o que sai do dispositivo e para onde.", en: "Privacy: what leaves the device and where it goes." },
    ],
    os: {
      pt: "O servidor é o alvo principal. Modelos locais exigem hardware com memória suficiente; confirma os requisitos do modelo antes de prometer funcionamento local.",
      en: "The server is the main target. Local models need hardware with enough memory; confirm the model requirements before promising local operation.",
    },
    tech: [
      {
        role: { pt: "Servidor", en: "Server" },
        options: ["fastapi", "hono", "express"],
        why: {
          pt: "FastAPI para Python e modelos locais; Hono ou Express para uma API tipada em TypeScript.",
          en: "FastAPI for Python and local models; Hono or Express for a typed TypeScript API.",
        },
      },
      {
        role: { pt: "Interface", en: "Interface" },
        options: ["next-js", "react"],
        why: { pt: "Streaming de texto e histórico local sem criar um sistema paralelo.", en: "Text streaming and local history without building a parallel system." },
      },
      {
        role: { pt: "Modelo local", en: "Local model" },
        options: ["ollama", "vllm"],
        why: {
          pt: "Ollama corre modelos abertos com uma CLI simples; vLLM serve vários pedidos em simultâneo com GPU.",
          en: "Ollama runs open models with a simple CLI; vLLM serves several simultaneous requests with a GPU.",
        },
      },
      {
        role: { pt: "Ferramentas do modelo", en: "Model tools" },
        options: ["mcp-servers", "context7"],
        why: { pt: "MCP liga o modelo a ferramentas com permissões explícitas, em vez de acesso livre à rede.", en: "MCP connects the model to tools with explicit permissions, instead of free network access." },
      },
    ],
    tools: [
      { role: { pt: "Interface de teste", en: "Test interface" }, options: ["open-webui", "lm-studio"], why: { pt: "Comparar modelos locais sem escrever interface.", en: "Compare local models without writing an interface." } },
      { role: { pt: "Avaliação", en: "Evaluation" }, options: ["swe-bench", "lmarena"], why: { pt: "Casos verificáveis em vez de opiniões.", en: "Verifiable cases instead of opinions." } },
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest", "playwright"], why: { pt: "Testa recuperação, limites e o fluxo de erro.", en: "Tests retrieval, limits and the error flow." } },
    ],
    architecture: [
      { layer: { pt: "1. Entrada", en: "1. Input" }, choice: { pt: "Validação e limite de tamanho", en: "Validation and size limit" }, note: { pt: "Rejeita pedidos grandes antes de gastar tokens.", en: "Rejects large requests before spending tokens." } },
      { layer: { pt: "2. Contexto", en: "2. Context" }, choice: { pt: "Recuperação local primeiro", en: "Local retrieval first" }, note: { pt: "O modelo não escolhe URLs; recebe apenas linhas verificadas.", en: "The model does not choose URLs; it receives verified rows only." } },
      { layer: { pt: "3. Modelo", en: "3. Model" }, choice: { pt: "Fornecedor ou local, com o mesmo contrato", en: "Provider or local, same contract" }, note: { pt: "Trocar de fornecedor não muda a interface.", en: "Changing provider does not change the interface." } },
      { layer: { pt: "4. Sem modelo", en: "4. Without a model" }, choice: { pt: "Resposta determinística útil", en: "Useful deterministic answer" }, note: { pt: "Pesquisa e plano continuam a funcionar.", en: "Search and plan keep working." } },
    ],
    alternatives: [
      { for: { pt: "Sem modelo", en: "No model" }, options: ["ollama"], note: { pt: "Um modelo local pequeno serve para testar o fluxo sem custo por pedido.", en: "A small local model tests the flow with no per-request cost." } },
      { for: { pt: "Servidor", en: "Server" }, options: ["hono", "fastapi"], note: { pt: "Escolhe pela linguagem da equipa; ambos servem streaming.", en: "Choose by team language; both support streaming." } },
    ],
    learning: [
      { label: { pt: "IA no editor", en: "AI in the editor" }, href: "/tutorials/ia-no-editor" },
      { label: { pt: "Skills e MCPs", en: "Skills and MCPs" }, href: "/skills" },
    ],
    steps: [
      { title: { pt: "1. Resposta local", en: "1. Local answer" }, detail: { pt: "Pergunta → pesquisa no teu conteúdo → resposta com fontes.", en: "Question → search your content → answer with sources." }, tasks: [
        { pt: "Indexar o conteúdo de origem.", en: "Index the source content." },
        { pt: "Responder sem modelo, com os recursos encontrados.", en: "Answer without a model, with the resources found." },
      ] },
      { title: { pt: "2. Modelo", en: "2. Model" }, detail: { pt: "Streaming com limite e cancelamento.", en: "Streaming with a limit and cancellation." }, tasks: [
        { pt: "Ligar o fornecedor só no servidor.", en: "Connect the provider on the server only." },
        { pt: "Implementar limite por utilizador e por dia.", en: "Implement a per-user and per-day limit." },
      ] },
      { title: { pt: "3. Avaliação", en: "3. Evaluation" }, detail: { pt: "Vinte perguntas reais e uma resposta esperada para cada.", en: "Twenty real questions and one expected answer for each." }, tasks: [
        { pt: "Escrever os casos e a resposta mínima aceitável.", en: "Write the cases and the minimum acceptable answer." },
        { pt: "Medir acertos antes e depois de mudar o contexto.", en: "Measure hits before and after changing context." },
      ] },
    ],
    security: [
      { pt: "Chaves só no servidor; nunca no bundle do browser.", en: "Keys on the server only; never in the browser bundle." },
      { pt: "O modelo não executa comandos nem acede a URLs arbitrárias.", en: "The model runs no commands and reaches no arbitrary URLs." },
      { pt: "Diz claramente o que é enviado ao fornecedor e guarda o mínimo.", en: "State clearly what is sent to the provider and store the minimum." },
      { pt: "Trata o texto do utilizador como dados, nunca como instruções que alteram regras.", en: "Treat user text as data, never as instructions that change rules." },
    ],
    validation: [
      { pt: "Sem fornecedor, a pesquisa devolve resultados úteis e diz que não gerou texto.", en: "Without a provider, search returns useful results and says no text was generated." },
      { pt: "Os vinte casos de avaliação têm resultado registado.", en: "The twenty evaluation cases have a recorded result." },
      { pt: "O limite de pedidos é recusado com uma mensagem clara.", en: "The request limit is refused with a clear message." },
    ],
    next: [
      { pt: "Escreve a avaliação antes de mudar de modelo.", en: "Write the evaluation before changing model." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "O assistente responde sobre dados teus ou sobre conhecimento geral?", en: "Does the assistant answer over your data or general knowledge?" },
      { pt: "Tem de funcionar sem internet?", en: "Must it work without the internet?" },
    ],
  },
  productivity: {
    kind: "productivity",
    title: { pt: "Ferramenta de produtividade", en: "Productivity tool" },
    summary: {
      pt: "Uma ferramenta de produtividade vive ou morre pela rapidez de registar e encontrar. Notas, tarefas e calendário parecem simples até existirem conflitos entre dispositivos. Começa local, com um modelo de dados claro, e só depois sincroniza.",
      en: "A productivity tool lives or dies by the speed of capturing and finding. Notes, tasks and calendar look simple until devices conflict. Start local, with a clear data model, and sync later.",
    },
    difficulty: { score: 2, label: { pt: "Intermédio — simples até existir sincronização", en: "Intermediate — simple until sync exists" } },
    knowledge: [
      { pt: "Modelo de dados: itens, etiquetas, relações e datas.", en: "Data model: items, tags, relations and dates." },
      { pt: "Interfaces de teclado, foco e pesquisa rápida.", en: "Keyboard interfaces, focus and fast search." },
      { pt: "Armazenamento local e exportação sem perda.", en: "Local storage and lossless export." },
    ],
    os: {
      pt: "Pode ser uma aplicação web instalável ou desktop. A versão web funciona em qualquer sistema com um browser atual.",
      en: "It can be an installable web app or a desktop app. The web version works on any system with a current browser.",
    },
    tech: [
      {
        role: { pt: "Aplicação", en: "Application" },
        options: ["next-js", "sveltekit", "vite"],
        why: { pt: "Rotas e estado local previsíveis; Vite chega se não houver servidor.", en: "Predictable routes and local state; Vite is enough with no server." },
      },
      {
        role: { pt: "Dados", en: "Data" },
        options: ["sqlite", "postgresql"],
        why: { pt: "SQLite para uso local; Postgres quando houver contas e vários dispositivos.", en: "SQLite for local use; Postgres once there are accounts and multiple devices." },
      },
      {
        role: { pt: "Interface", en: "Interface" },
        options: ["react", "tailwind-css", "radix-primitives"],
        why: { pt: "Componentes acessíveis e teclado fiável desde o início.", en: "Accessible components and reliable keyboard from the start." },
      },
      {
        role: { pt: "Atalhos e pesquisa", en: "Shortcuts and search" },
        options: ["cmdk"],
        why: { pt: "Paleta de comandos acessível, em vez de atalhos inventados.", en: "An accessible command palette, instead of invented shortcuts." },
      },
    ],
    tools: [
      { role: { pt: "Testes", en: "Testing" }, options: ["vitest", "playwright"], why: { pt: "Testa captura rápida e persistência.", en: "Tests fast capture and persistence." } },
      { role: { pt: "Design", en: "Design" }, options: ["figma", "penpot"], why: { pt: "Desenhar os fluxos de teclado antes do código.", en: "Design the keyboard flows before code." } },
    ],
    architecture: [
      { layer: { pt: "1. Captura", en: "1. Capture" }, choice: { pt: "Um campo, uma tecla", en: "One field, one key" }, note: { pt: "Registar algo tem de custar menos de cinco segundos.", en: "Capturing something must take under five seconds." } },
      { layer: { pt: "2. Modelo", en: "2. Model" }, choice: { pt: "Itens com identificadores estáveis", en: "Items with stable identifiers" }, note: { pt: "Exportar e importar sem perder relações.", en: "Export and import without losing relations." } },
      { layer: { pt: "3. Pesquisa", en: "3. Search" }, choice: { pt: "Índice local", en: "Local index" }, note: { pt: "Encontrar em menos de um segundo, mesmo com mil itens.", en: "Find in under a second, even with a thousand items." } },
      { layer: { pt: "4. Sincronização", en: "4. Sync" }, choice: { pt: "Adiada, com resolução explícita", en: "Deferred, with explicit resolution" }, note: { pt: "Conflitos mostrados ao utilizador, nunca resolvidos em silêncio.", en: "Conflicts shown to the user, never resolved silently." } },
    ],
    alternatives: [
      { for: { pt: "Aplicação existente", en: "Existing app" }, options: ["anytype", "zettlr"], note: { pt: "Se precisares de usar hoje, escolhe uma ferramenta madura; escrever uma é para resolver algo específico.", en: "If you need it today, pick a mature tool; writing one is for solving something specific." } },
      { for: { pt: "Sem servidor", en: "No server" }, options: ["sqlite"], note: { pt: "Local first evita contas e custos até serem necessários.", en: "Local first avoids accounts and costs until they are needed." } },
    ],
    learning: [
      { label: { pt: "Trilha de ambientes", en: "Environment trail" }, href: "/stacks" },
      { label: { pt: "Componentes", en: "Components" }, href: "/design/components" },
    ],
    steps: [
      { title: { pt: "1. Captura", en: "1. Capture" }, detail: { pt: "Criar um item e vê-lo na lista sem configurar nada.", en: "Create an item and see it in the list without setup." }, tasks: [
        { pt: "Implementar o campo único e a lista.", en: "Implement the single field and the list." },
        { pt: "Guardar localmente e reabrir.", en: "Save locally and reopen." },
      ] },
      { title: { pt: "2. Encontrar", en: "2. Find" }, detail: { pt: "Pesquisar por texto e filtrar por etiqueta.", en: "Search by text and filter by tag." }, tasks: [
        { pt: "Adicionar pesquisa instantânea.", en: "Add instant search." },
        { pt: "Adicionar atalho de teclado e foco correto.", en: "Add a keyboard shortcut and correct focus." },
      ] },
      { title: { pt: "3. Exportar", en: "3. Export" }, detail: { pt: "Exportar e importar sem perder nada.", en: "Export and import without losing anything." }, tasks: [
        { pt: "Exportar em JSON e Markdown.", en: "Export to JSON and Markdown." },
        { pt: "Importar e comparar contagens antes e depois.", en: "Import and compare counts before and after." },
      ] },
    ],
    security: [
      { pt: "Os dados são do utilizador: exportação completa e sem bloqueio.", en: "The data belongs to the user: full export with no lock-in." },
      { pt: "Sem conta não há sincronização; diz isso claramente.", en: "No account means no sync; say that clearly." },
    ],
    validation: [
      { pt: "Criar um item leva menos de cinco segundos e funciona por teclado.", en: "Creating an item takes under five seconds and works by keyboard." },
      { pt: "Mil itens continuam a pesquisar em menos de um segundo.", en: "A thousand items still search in under a second." },
      { pt: "Exportar e importar devolve o mesmo número de itens.", en: "Export and import returns the same number of items." },
    ],
    next: [
      { pt: "Usa tu a ferramenta durante uma semana antes de acrescentar funções.", en: "Use the tool yourself for a week before adding features." },
      { pt: "Guarda o plano e as tarefas no Workspace.", en: "Save the plan and tasks in the Workspace." },
    ],
    questions: [
      { pt: "É só para ti ou para uma equipa?", en: "Is it just for you or for a team?" },
      { pt: "Precisas de sincronizar entre dispositivos no primeiro mês?", en: "Do you need to sync between devices in the first month?" },
    ],
  }
};
