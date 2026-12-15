/**
 * DevDocX 0.37 community expansion.
 *
 * Stack Exchange sites are linked at their own domain, with the on-topic page
 * as the rules reference. No member count or activity metric is stored.
 */
import type { CommunityArea, CommunityEntry, CommunityPlatform } from "./communities";

const VERIFIED = "2026-12-10";

type Row = [
  id: string,
  name: string,
  area: CommunityArea,
  platform: CommunityPlatform,
  language: string,
  audiencePt: string,
  audienceEn: string,
  purposePt: string,
  purposeEn: string,
  url: string,
  rulesUrl: string,
];

const ROWS: Row[] = [
  ["software-engineering-se", "Software Engineering Stack Exchange", "fullstack", "forum", "English", "Programadores e arquitetos", "Developers and architects", "Perguntas sobre arquitetura, processos e decisões de engenharia.", "Questions about architecture, process and engineering decisions.", "https://softwareengineering.stackexchange.com/", "https://softwareengineering.stackexchange.com/help/on-topic"],
  ["code-review-se", "Code Review Stack Exchange", "fullstack", "forum", "English", "Quem quer revisão de código", "People seeking code review", "Revisão de código funcional, com foco em clareza e correção.", "Review of working code, focused on clarity and correctness.", "https://codereview.stackexchange.com/", "https://codereview.stackexchange.com/help/on-topic"],
  ["gamedev-se", "Game Development Stack Exchange", "games", "forum", "English", "Programadores e designers de jogos", "Game programmers and designers", "Perguntas sobre motores, gráficos, física e produção de jogos.", "Questions about engines, graphics, physics and game production.", "https://gamedev.stackexchange.com/", "https://gamedev.stackexchange.com/help/on-topic"],
  ["datascience-se", "Data Science Stack Exchange", "ai", "forum", "English", "Analistas e engenheiros de dados", "Data analysts and engineers", "Perguntas sobre dados, modelos, avaliação e ferramentas.", "Questions about data, models, evaluation and tooling.", "https://datascience.stackexchange.com/", "https://datascience.stackexchange.com/help/on-topic"],
  ["ai-se", "Artificial Intelligence Stack Exchange", "ai", "forum", "English", "Investigadores e praticantes de IA", "AI researchers and practitioners", "Discussão técnica sobre aprendizagem automática e sistemas inteligentes.", "Technical discussion of machine learning and intelligent systems.", "https://ai.stackexchange.com/", "https://ai.stackexchange.com/help/on-topic"],
  ["ux-se", "User Experience Stack Exchange", "design", "forum", "English", "Designers de produto e investigação", "Product and research designers", "Perguntas sobre usabilidade, investigação e desenho de interação.", "Questions about usability, research and interaction design.", "https://ux.stackexchange.com/", "https://ux.stackexchange.com/help/on-topic"],
  ["superuser", "Super User", "desktop", "forum", "English", "Utilizadores avançados de computadores", "Advanced computer users", "Problemas de sistema, hardware e software de desktop.", "Desktop system, hardware and software problems.", "https://superuser.com/", "https://superuser.com/help/on-topic"],
  ["askubuntu", "Ask Ubuntu", "desktop", "forum", "English", "Utilizadores de Ubuntu", "Ubuntu users", "Suporte comunitário para Ubuntu e software relacionado.", "Community support for Ubuntu and related software.", "https://askubuntu.com/", "https://askubuntu.com/help/on-topic"],
  ["apple-se", "Ask Different", "desktop", "forum", "English", "Utilizadores de produtos Apple", "Apple product users", "Perguntas sobre macOS, iOS e hardware Apple.", "Questions about macOS, iOS and Apple hardware.", "https://apple.stackexchange.com/", "https://apple.stackexchange.com/help/on-topic"],
  ["dba-se", "Database Administrators Stack Exchange", "backend", "forum", "English", "Administradores de bases de dados", "Database administrators", "Modelação, desempenho, backups e operação de bases de dados.", "Modelling, performance, backups and database operations.", "https://dba.stackexchange.com/", "https://dba.stackexchange.com/help/on-topic"],
  ["devops-se", "DevOps Stack Exchange", "backend", "forum", "English", "Engenheiros de plataforma e operações", "Platform and operations engineers", "Automação, CI/CD, infraestrutura e fiabilidade.", "Automation, CI/CD, infrastructure and reliability.", "https://devops.stackexchange.com/", "https://devops.stackexchange.com/help/on-topic"],
  ["networkengineering-se", "Network Engineering Stack Exchange", "security", "forum", "English", "Engenheiros de rede", "Network engineers", "Protocolos, routing, switching e desenho de redes.", "Protocols, routing, switching and network design.", "https://networkengineering.stackexchange.com/", "https://networkengineering.stackexchange.com/help/on-topic"],
  ["reverseengineering-se", "Reverse Engineering Stack Exchange", "security", "forum", "English", "Analistas de binários e firmware", "Binary and firmware analysts", "Análise de binários, protocolos e formatos, com limites legais.", "Binary, protocol and format analysis, within legal limits.", "https://reverseengineering.stackexchange.com/", "https://reverseengineering.stackexchange.com/help/on-topic"],
  ["arduino-se", "Arduino Stack Exchange", "creative", "forum", "English", "Criadores de hardware e firmware", "Hardware and firmware makers", "Programação de microcontroladores e eletrónica.", "Microcontroller programming and electronics.", "https://arduino.stackexchange.com/", "https://arduino.stackexchange.com/help/on-topic"],
  ["raspberrypi-se", "Raspberry Pi Stack Exchange", "creative", "forum", "English", "Criadores de projetos com Raspberry Pi", "Raspberry Pi project makers", "Sistemas, GPIO, rede e projetos com Raspberry Pi.", "Systems, GPIO, networking and Raspberry Pi projects.", "https://raspberrypi.stackexchange.com/", "https://raspberrypi.stackexchange.com/help/on-topic"],
  ["blender-se", "Blender Stack Exchange", "creative", "forum", "English", "Artistas e programadores 3D", "3D artists and programmers", "Modelação, shaders, animação e scripting em Blender.", "Modelling, shaders, animation and scripting in Blender.", "https://blender.stackexchange.com/", "https://blender.stackexchange.com/help/on-topic"],
  ["sound-se", "Sound Design Stack Exchange", "creative", "forum", "English", "Designers de som e áudio", "Sound and audio designers", "Síntese, mistura, gravação e desenho sonoro.", "Synthesis, mixing, recording and sound design.", "https://sound.stackexchange.com/", "https://sound.stackexchange.com/help/on-topic"],
  ["video-se", "Video Production Stack Exchange", "creative", "forum", "English", "Editores e produtores de vídeo", "Video editors and producers", "Captura, edição, codecs e pós-produção.", "Capture, editing, codecs and post-production.", "https://video.stackexchange.com/", "https://video.stackexchange.com/help/on-topic"],
  ["graphicdesign-se", "Graphic Design Stack Exchange", "design", "forum", "English", "Designers gráficos", "Graphic designers", "Tipografia, composição, cor e ferramentas de design.", "Typography, layout, colour and design tools.", "https://graphicdesign.stackexchange.com/", "https://graphicdesign.stackexchange.com/help/on-topic"],
  ["webmasters-se", "Webmasters Stack Exchange", "frontend", "forum", "English", "Responsáveis por websites", "Website owners and operators", "SEO, alojamento, domínios e operação de websites.", "SEO, hosting, domains and website operations.", "https://webmasters.stackexchange.com/", "https://webmasters.stackexchange.com/help/on-topic"],
  ["rust-users", "Rust Users Forum", "backend", "forum", "English", "Programadores Rust", "Rust programmers", "Dúvidas de linguagem, bibliotecas e ferramentas Rust.", "Rust language, library and tooling questions.", "https://users.rust-lang.org/", "https://users.rust-lang.org/t/welcome-to-the-rust-users-forum/2"],
  ["go-forum", "Go Forum", "backend", "forum", "English", "Programadores Go", "Go programmers", "Ajuda com a linguagem Go, módulos e biblioteca padrão.", "Help with the Go language, modules and standard library.", "https://forum.golangbridge.org/", "https://forum.golangbridge.org/faq"],
  ["swift-forums", "Swift Forums", "mobile", "forum", "English", "Programadores Swift e Apple", "Swift and Apple developers", "Discussão de linguagem, SwiftUI e pacotes Swift.", "Language, SwiftUI and Swift package discussion.", "https://forums.swift.org/", "https://forums.swift.org/faq"],
  ["kotlin-discussions", "Kotlin Discussions", "mobile", "forum", "English", "Programadores Kotlin", "Kotlin developers", "Perguntas sobre Kotlin, corrotinas e multiplataforma.", "Questions about Kotlin, coroutines and multiplatform.", "https://discuss.kotlinlang.org/", "https://discuss.kotlinlang.org/faq"],
];

export const COMMUNITIES_037: CommunityEntry[] = ROWS.map(
  ([id, name, area, platform, language, audiencePt, audienceEn, purposePt, purposeEn, url, rulesUrl]) => ({
    id,
    name,
    area,
    platform,
    language,
    audiencePt,
    audienceEn,
    purposePt,
    purposeEn,
    url,
    rulesUrl,
    availability: "open",
    verifiedAt: VERIFIED,
  }),
);
