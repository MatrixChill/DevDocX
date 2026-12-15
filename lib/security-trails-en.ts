import type { SecurityTrail } from "@/lib/security-trails";

type Translation = Omit<SecurityTrail, "slug" | "level"> & { level: SecurityTrail["level"] };

/** English edition of the security trails. Slugs, resources and lab ids stay identical. */
export const SECURITY_TRAILS_EN: Record<string, Translation> = {
  "iniciacao-ciberseguranca": {
    title: "Cybersecurity foundations",
    kicker: "Foundations",
    level: "Iniciação",
    summary:
      "Start with the threat model, ethics and the fundamentals of systems and networks. Know what you are protecting before touching a tool.",
    prerequisites: ["Read and write Portuguese or English", "Basic terminal use", "Willingness to document your work"],
    steps: [
      { title: "Ethics, scope and authorisation", body: "Distinguish authorised testing, research and crime. Learn to read a scope, ask permission and stop when something leaves the plan.", resources: ["owasp-cheat-sheet-series", "portswigger-web-security-academy"] },
      { title: "Systems, networks and HTTP", body: "Understand processes, permissions, ports, DNS, TCP/IP and the life of an HTTP request. Without this map, tools produce noise.", resources: ["overthewire", "wireshark"] },
      { title: "Threat model and defence", body: "Identify assets, actors, surfaces and impact. Choose proportionate controls instead of stacking products.", resources: ["mitre-att-ck", "owasp-asvs"] },
      { title: "Guided practice", body: "Complete introductory labs and write down what you observed, what failed and what you would change.", resources: ["tryhackme", "owasp-juice-shop"] },
    ],
    exercises: ["Write a one-page threat model for a fictional application.", "Explain authentication, authorisation and auditing.", "Document three signs of a phishing email."],
    labs: ["email-fraudulento", "url-suspeito", "passwords"],
    project: { title: "Personal learning map", body: "Publish a map with the assets you want to protect, three risks and one control for each. It contains no real data.", resources: ["owasp-asvs", "portswigger-web-security-academy"] },
  },
  "hacking-etico": {
    title: "Ethical hacking",
    kicker: "Methodology",
    level: "Intermédio",
    summary:
      "Learn the cycle of an authorised assessment: scope, reconnaissance, validation, evidence and reporting. The tool is the smallest part.",
    prerequisites: ["Networking and Linux", "HTTP and web applications", "Ability to read a written scope"],
    steps: [
      { title: "Contract, scope and rules", body: "Define targets, windows, exclusions, emergency contacts and stop criteria before any request.", resources: ["owasp-web-security-testing-guide"] },
      { title: "Reconnaissance and enumeration", body: "Inventory services and surfaces with agreed tools and limits. Record every command and result.", resources: ["nmap", "hacktricks"] },
      { title: "Validating flaws", body: "Confirm a hypothesis with the smallest possible proof. Cause no damage and access no more data than necessary.", resources: ["burp-suite-community-edition", "owasp-juice-shop"] },
      { title: "Evidence and report", body: "Write impact, reproduction, evidence and fix. A finding without context is noise.", resources: ["owasp-web-security-testing-guide", "owasp-asvs"] },
    ],
    exercises: ["Write a test scope for a fictional application.", "Report a lab finding with justified severity.", "List five stop questions before a test."],
    labs: ["headers-http", "permissoes", "codigo-vulneravel"],
    project: { title: "Assessment report", body: "Produce a report on a local vulnerable application with methodology, evidence and prioritised recommendations.", resources: ["owasp-web-security-testing-guide", "owasp-juice-shop", "owasp-asvs"] },
  },
  "seguranca-aplicacoes-web": {
    title: "Web application security",
    kicker: "Web",
    level: "Intermédio",
    summary:
      "Build and review web applications with validation, sessions, authorisation and defensive headers. The focus is prevention, not just finding flaws.",
    prerequisites: ["HTML, CSS and JavaScript", "HTTP and cookies", "Database basics"],
    steps: [
      { title: "Inputs and outputs", body: "Validate on the server, encode for the right context and use parameterised queries. Never trust the client.", resources: ["owasp-cheat-sheet-series", "owasp-asvs"] },
      { title: "Sessions and authentication", body: "Protect cookies, rotate sessions after login and design account recovery carefully.", resources: ["owasp-cheat-sheet-series", "portswigger-web-security-academy"] },
      { title: "Per-resource authorisation", body: "Check membership and action on the server. Test IDOR, administrative functions and roles.", resources: ["owasp-web-security-testing-guide", "owasp-juice-shop"] },
      { title: "Headers and defence in depth", body: "Apply CSP, HSTS and content policies, while keeping validation and authorisation on the server.", resources: ["owasp-zap", "owasp-cheat-sheet-series"] },
    ],
    exercises: ["Fix a concatenated query in a local exercise.", "Design an authorisation matrix for three roles.", "Configure a report-only CSP and interpret violations."],
    labs: ["cookies-sessoes", "codigo-vulneravel", "headers-http"],
    project: { title: "Web security checklist", body: "Create a verifiable checklist for your own application, with acceptance criteria and evidence.", resources: ["owasp-asvs", "owasp-cheat-sheet-series"] },
  },
  "bug-bounty": {
    title: "Bug bounty",
    kicker: "Disclosure",
    level: "Intermédio",
    summary:
      "Learn to choose programmes, read the scope and communicate a vulnerability without causing harm. Reputation is built on clear reports.",
    prerequisites: ["Web or mobile security", "Technical writing", "Ability to respect rules"],
    steps: [
      { title: "Choose a programme and read the scope", body: "Check assets, exclusions, permitted tests and the reporting channel. When in doubt, ask first.", resources: ["hackerone", "bugcrowd"] },
      { title: "Test with the least impact", body: "Use your own accounts, avoid third-party data and take no destructive action. Document every step.", resources: ["owasp-web-security-testing-guide", "burp-suite-community-edition"] },
      { title: "Write the report", body: "Summarise impact, minimal reproduction, evidence and a suggested fix. Remove sensitive data.", resources: ["intigriti", "yeswehack"] },
      { title: "Responsible disclosure", body: "Respect timelines and the programme channel. Do not publish before authorisation.", resources: ["hackerone", "owasp-cheat-sheet-series"] },
    ],
    exercises: ["Read three programme policies and list what is out of scope.", "Write a fictional report with impact and reproduction.", "Draft a scope clarification question."],
    labs: ["url-suspeito", "headers-http", "logs"],
    project: { title: "Triage-ready report", body: "Create a report template with title, impact, steps, evidence, fix and disclosure.", resources: ["hackerone", "bugcrowd", "owasp-web-security-testing-guide"] },
  },
  "blue-team": {
    title: "Blue Team",
    kicker: "Defence",
    level: "Intermédio",
    summary:
      "Build visibility, detect behaviour and respond with evidence. Defence starts with logs and inventory, not with an alert.",
    prerequisites: ["Networks and systems", "Reading logs", "Incident-response basics"],
    steps: [
      { title: "Inventory and surface", body: "Know what exists, who accesses it and what normal looks like. Without a baseline, there is no anomaly.", resources: ["wazuh", "mitre-att-ck"] },
      { title: "Telemetry and detection", body: "Centralise logs, synchronise clocks and write specific rules with an owner and review.", resources: ["sigma", "suricata"] },
      { title: "Triage and response", body: "Preserve evidence, contain impact, eradicate the cause and learn from the incident.", resources: ["cyberdefenders", "letsdefend"] },
      { title: "Measure coverage", body: "Map detections to techniques and test them with controlled exercises.", resources: ["atomic-red-team", "mitre-att-ck"] },
    ],
    exercises: ["Write a Sigma rule for a fictional event.", "Build a timeline from five logs.", "Define escalation criteria for an alert."],
    labs: ["logs", "deteccao", "mfa"],
    project: { title: "Detection runbook", body: "Create a runbook for one technique with signal, context, validation, containment and false positives.", resources: ["sigma", "mitre-att-ck", "wazuh"] },
  },
  "red-team": {
    title: "Red Team",
    kicker: "Emulation",
    level: "Avançado",
    summary:
      "Plan adversary-emulation exercises with rules of engagement, safety and detection measurement. The product is better defence.",
    prerequisites: ["Ethical hacking", "Basic Blue Team", "Isolated-lab experience"],
    steps: [
      { title: "Rules of engagement", body: "Define objectives, targets, prohibitions, windows and contacts. Nothing starts without written approval.", resources: ["mitre-att-ck"] },
      { title: "Threat profile", body: "Choose techniques relevant to the sector and map them to expected detections.", resources: ["mitre-att-ck", "mitre-d3fend"] },
      { title: "Controlled emulation", body: "Operate only in the lab or approved scope, with logging and a stop option.", resources: ["atomic-red-team", "mitre-caldera"] },
      { title: "Debrief and fix", body: "Compare what was detected with what was expected. Prioritise gaps and validate fixes.", resources: ["mitre-d3fend", "sigma"] },
    ],
    exercises: ["Write rules of engagement for a fictional exercise.", "Map three techniques to two detections.", "Prepare a 10-minute debrief."],
    labs: ["deteccao", "logs", "engenharia-social"],
    project: { title: "Purple exercise plan", body: "Design an exercise linking a technique, a detection and a verifiable fix.", resources: ["mitre-att-ck", "mitre-d3fend", "atomic-red-team"] },
  },
  "engenharia-inversa": {
    title: "Reverse engineering",
    kicker: "Binaries",
    level: "Avançado",
    summary:
      "Learn to read binaries and firmware you are authorised to examine. Start with static analysis before moving to a debugger.",
    prerequisites: ["Basic assembly", "Memory and processes", "PE/ELF formats"],
    steps: [
      { title: "Format and metadata", body: "Identify architecture, sections, imports and packing before disassembling.", resources: ["detect-it-easy", "imhex"] },
      { title: "Static analysis", body: "Read functions, strings and control flow with a decompiler. Write hypotheses and verify them.", resources: ["ghidra", "cutter"] },
      { title: "Controlled debugging", body: "Observe memory and registers in your own or authorised software, inside an isolated environment.", resources: ["x64dbg", "radare2"] },
      { title: "Document conclusions", body: "Separate observation from inference. Include hashes, versions and limitations.", resources: ["ghidra", "imhex"] },
    ],
    exercises: ["Identify the architecture and sections of a training binary.", "Explain a function in pseudocode.", "Compare two versions of a file and list differences."],
    labs: ["codigo-vulneravel", "hashing"],
    project: { title: "Analysis report", body: "Analyse a supplied training binary and write a report with method, evidence and limits.", resources: ["ghidra", "cutter", "imhex"] },
  },
  "analise-forense": {
    title: "Digital forensics",
    kicker: "Forensics",
    level: "Intermédio",
    summary:
      "Preserve evidence, build timelines and separate artefact from interpretation. Integrity starts before the tool.",
    prerequisites: ["File systems", "Command line", "Chain of custody"],
    steps: [
      { title: "Preservation and hashes", body: "Document origin, compute hashes and work on copies. Never alter the original.", resources: ["autopsy", "cyberchef"] },
      { title: "Disk and files", body: "Analyse images, file systems and artefacts. Record the time and timezone used.", resources: ["autopsy", "exiftool"] },
      { title: "Memory and network", body: "Extract processes and connections from an authorised capture and correlate with disk.", resources: ["volatility", "wireshark"] },
      { title: "Timeline and report", body: "Combine events, explain gaps and separate facts from hypotheses.", resources: ["cyberchef", "autopsy"] },
    ],
    exercises: ["Hash a fictional file and record it.", "Build a timeline of five events.", "Write one limitation of the analysis."],
    labs: ["logs", "hashing", "email-fraudulento"],
    project: { title: "Forensic report", body: "Analyse a synthetic set, preserve evidence and present conclusions with limitations.", resources: ["autopsy", "volatility", "cyberchef"] },
  },
  "seguranca-redes": {
    title: "Network security",
    kicker: "Network",
    level: "Intermédio",
    summary:
      "Understand protocols, segmentation, capture and detection. Only analyse traffic you may lawfully capture.",
    prerequisites: ["TCP/IP", "DNS and HTTP", "Command line"],
    steps: [
      { title: "Model and inventory", body: "Map segments, services and boundaries. Define normal before looking for anomalies.", resources: ["nmap", "wireshark"] },
      { title: "Capture and read", body: "Capture authorised traffic and learn handshakes, TLS and DNS without decrypting what you may not.", resources: ["wireshark", "zeek"] },
      { title: "Intrusion detection", body: "Write rules and test false positives in a lab with synthetic traffic.", resources: ["suricata", "snort"] },
      { title: "Segmentation and response", body: "Reduce lateral movement through segmentation and monitor the boundary points.", resources: ["zeek", "wazuh"] },
    ],
    exercises: ["Design a network with three segments and justify its rules.", "Identify a handshake in a training capture.", "Write a rule for unusual DNS traffic."],
    labs: ["logs", "deteccao", "url-suspeito"],
    project: { title: "Visibility plan", body: "Propose capture, retention and detection for a fictional network, with legal limits.", resources: ["wireshark", "zeek", "suricata"] },
  },
  devsecops: {
    title: "DevSecOps",
    kicker: "Pipeline",
    level: "Intermédio",
    summary:
      "Integrate security into the development flow with secrets, dependencies, IaC and static analysis — without turning CI into a blind blocker.",
    prerequisites: ["Git and CI", "Docker", "Cloud/IaC basics"],
    steps: [
      { title: "Secrets out of history", body: "Prevent commits with secrets, run checks and define a response to exposure.", resources: ["gitleaks"] },
      { title: "Code and dependencies", body: "Add SAST and updates with review. Never silence findings without analysis.", resources: ["semgrep-cli", "dependabot"] },
      { title: "Artefacts and IaC", body: "Scan images and configurations before deploy. Define limits and time-boxed exceptions.", resources: ["trivy", "checkov"] },
      { title: "Supply chain and measurement", body: "Assess project practices and measure time to fix, not only alert counts.", resources: ["openssf-scorecard", "trivy"] },
    ],
    exercises: ["Add secret scanning to a fictional repository.", "Write an exception policy with a deadline.", "Compare two dependency reports."],
    labs: ["codigo-vulneravel", "hashing", "permissoes"],
    project: { title: "Secure pipeline", body: "Design a pipeline with checks, owners and justified blocking criteria.", resources: ["gitleaks", "semgrep-cli", "trivy", "checkov"] },
  },
  osint: {
    title: "OSINT",
    kicker: "Research",
    level: "Intermédio",
    summary:
      "Investigate with public sources, method and limits. OSINT is not surveillance and does not justify invading anyone's privacy.",
    prerequisites: ["Advanced search", "Source evaluation", "Privacy and legal basics"],
    steps: [
      { title: "Question and limits", body: "Define the objective, what you will not seek and how you store evidence. Consider the impact on people.", resources: ["osint-framework"] },
      { title: "Sources and provenance", body: "Record URL, date, author and context. Distinguish primary source from aggregator.", resources: ["osint-framework", "wayback-machine"] },
      { title: "Metadata and verification", body: "Confirm dates, locations and identities with multiple sources. Remove personal data from your notes.", resources: ["exiftool", "wikimedia-commons"] },
      { title: "Ethics and report", body: "Do not publish personal data, do not infer fragile identities and explain uncertainty.", resources: ["privacy-guides", "creative-commons"] },
    ],
    exercises: ["Verify a page date using an archive.", "Compare two sources and record uncertainty.", "Write a personal-data handling policy."],
    labs: ["url-suspeito", "email-fraudulento", "engenharia-social"],
    project: { title: "Bounded dossier", body: "Investigate a fictional topic, cite public sources and document what you chose not to collect.", resources: ["osint-framework", "wayback-machine", "privacy-guides"] },
  },
  criptografia: {
    title: "Cryptography",
    kicker: "Primitives",
    level: "Avançado",
    summary:
      "Understand hashing, authenticated encryption, keys and protocols. Learn where implementations fail and why you should not invent.",
    prerequisites: ["Basic algebra", "Python", "Protocol basics"],
    steps: [
      { title: "Hash and integrity", body: "Distinguish hash from encryption and understand collisions, salts and slow password functions.", resources: ["cryptohack", "cyberchef"] },
      { title: "Authenticated encryption", body: "Study AES-GCM/ChaCha20-Poly1305, nonces and the cost of reusing a nonce.", resources: ["cryptohack", "openssl"] },
      { title: "Keys and TLS", body: "Read certificates, understand rotation and verify your own TLS configuration.", resources: ["openssl", "owasp-cheat-sheet-series"] },
      { title: "Common mistakes", body: "Analyse padding, ECB mode, weak randomness and key management in exercises.", resources: ["cryptohack", "owasp-asvs"] },
    ],
    exercises: ["Explain why ECB reveals patterns.", "Compare bcrypt and SHA-256 for passwords.", "Inspect a certificate with OpenSSL."],
    labs: ["hashing", "encriptacao", "passwords"],
    project: { title: "Cryptography decision guide", body: "Write a guide for your stack: passwords, data at rest and transport.", resources: ["cryptohack", "openssl", "owasp-cheat-sheet-series"] },
  },
};
