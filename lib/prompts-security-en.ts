import type { PromptTranslation } from "@/lib/prompts-en";

const VARS = {
  projeto: { label: "Project or system", placeholder: "e.g.: billing API" },
  stack: { label: "Stack and versions", placeholder: "e.g.: Next.js 16, PostgreSQL 17, Node 22" },
  objetivo: { label: "Intended result", placeholder: "What must be verified at the end" },
  ambito: { label: "Authorised scope", placeholder: "Repository, environment or lab and limits" },
  restricoes: { label: "Constraints", placeholder: "What not to touch, deadline, compliance" },
};

export const SECURITY_PROMPT_EN: Record<string, PromptTranslation> = {
  "auditoria-defensiva-codigo": {
    title: "Defensive code audit",
    summary: "Review an authorised repository, find concrete risks and propose small fixes with tests.",
    goal: "Produce a prioritised defensive audit based on code evidence, without rewriting the application.",
    when: "Before a security review, a release or a sensitive change.",
    output: "A prioritised list of findings, minimal diffs and executed checks.",
    variables: VARS,
    template: `# Defensive audit — {{projeto}}

## Objective
Analyse {{projeto}} for {{objetivo}}. Look for real code and configuration flaws, not a generic list of good practices.

## Context and scope
Stack: {{stack}}. Authorised scope: {{ambito}}. If the scope is unclear, stop and ask for confirmation.

## Requirements
1. Read the structure, data model, authentication and entry points before proposing changes.
2. Classify every finding by impact, likelihood, evidence and ease of fixing.
3. Separate confirmed from suspected; do not present a hypothesis as a proven vulnerability.
4. Propose the smallest fix and a test that would fail before and pass after.
5. Check input validation, per-resource authorisation, secrets, dependencies and error exposure.

## Constraints
{{restricoes}}. Do not run offensive tools against external systems, do not use real data and do not change production. Do not silence findings to make the report look clean.

## Acceptance criteria
- Every finding has a file, line or configuration, impact and proposed fix.
- Fixes preserve public contracts and add no dependency without justification.
- Tests cover the relevant negative case, not only the happy path.
- The report separates facts, inferences and future work.

## Verification
Run typecheck, lint and the affected tests. Where possible, reproduce the issue in a local test before fixing. State what you could not verify.

## Deliverables
A short report, diffs, executed commands and remaining risks.`,
    skills: {},
  },
  "revisao-seguranca-apis": {
    title: "API security review",
    summary: "Audit contracts, authentication, authorisation, limits and errors in an authorised API.",
    goal: "Find API flaws affecting confidentiality, integrity or availability, with verifiable fixes.",
    when: "Before exposing an API, when reviewing an endpoint or after a permission change.",
    output: "An API report with test requests, findings and fixes.",
    variables: VARS,
    template: `# API security review — {{projeto}}

## Objective
Review {{projeto}} for {{objetivo}}. Assume the client is hostile and every endpoint needs its own authentication and authorisation.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Use only synthetic accounts and data provided for the test.

## Requirements
1. Inventory endpoints, methods, roles and returned data.
2. Check authentication, object-level authorisation, schema validation, rate limits and idempotency.
3. Review error exposure, CORS, headers, pagination, uploads and webhooks.
4. Test horizontal and vertical access with two fictional accounts.
5. Propose server-side fixes; never trust client-only validation.

## Constraints
{{restricoes}}. Do not run aggressive fuzzing, do not test third parties and do not publish test data. Do not use real credentials.

## Acceptance criteria
- Every sensitive endpoint has an explicit authorisation decision.
- A request from another account returns 403/404 without leaking data.
- Invalid input fails safely and without a stack trace.
- Limits and abuse cost are declared.

## Verification
Run contract and integration tests; include missing token, expired token, wrong role and another user's object. Record commands and results.

## Deliverables
Endpoint and role matrix, prioritised findings, diffs and tests.`,
    skills: {},
  },
  "threat-modeling": {
    title: "Feature threat modelling",
    summary: "Build a proportional threat model with assets, boundaries, scenarios and controls.",
    goal: "Identify risks before implementation and choose controls proportional to impact.",
    when: "At the start of a feature, integration or migration.",
    output: "A threat-model document with a diagram, scenarios and decisions.",
    variables: VARS,
    template: `# Threat model — {{projeto}}

## Objective
Model the threats to {{projeto}} for {{objetivo}}. I want a model that engineering and product can read, not a 200-line checklist.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Identify users, administrators, services and data crossing a boundary.

## Requirements
1. List assets, actors, inputs, outputs, trust boundaries and external dependencies.
2. Describe scenarios with actor, precondition, action, impact and detection.
3. Separate plausible threats from speculative scenarios.
4. Map each control to prevention, detection or recovery.
5. Propose architecture decisions and what is explicitly out of scope.

## Constraints
{{restricoes}}. Do not invent actors or data outside the context. Do not use fear tactics; justify risk through product impact.

## Acceptance criteria
- The diagram shows boundaries and data flows.
- Every scenario has a control and a verification criterion.
- Accepted decisions and residual risks are recorded.
- Another person can review the model without the conversation.

## Verification
Review the model with implementers and operators. Confirm the proposed controls are testable and do not harm accessibility or availability without justification.

## Deliverables
Text or Mermaid diagram, scenario table, decisions and next steps.`,
    skills: {},
  },
  "analise-logs": {
    title: "Log analysis and timeline",
    summary: "Build a defensive timeline from synthetic or authorised logs without jumping to conclusions.",
    goal: "Separate normal events from a sequence worth investigating and preserve evidence.",
    when: "During triage, an alert or a blue-team exercise.",
    output: "A timeline, hypotheses, missing evidence and next steps.",
    variables: VARS,
    template: `# Log analysis — {{projeto}}

## Objective
Analyse the logs from {{projeto}} for {{objetivo}}. I want facts and uncertainty, not an invented attack narrative.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. The supplied logs are synthetic or authorised; do not look for unnecessary personal data.

## Requirements
1. Normalise time, timezone, source, identity, resource and result.
2. Build a timeline and highlight sequences: repeated failures, success, privilege changes and exfiltration.
3. Separate what the log proves from what it merely suggests.
4. Identify telemetry gaps and unsynchronised clocks.
5. Propose detections, retention and proportional response steps.

## Constraints
{{restricoes}}. Do not alter original logs; work on copies. Do not attribute authorship without evidence and do not publish sensitive indicators.

## Acceptance criteria
- The timeline has explicit sources and times.
- Every hypothesis has supporting evidence, contrary evidence and what is missing.
- Proposed detections have context and false-positive handling.
- Response actions preserve evidence.

## Verification
Confirm the origin of every event, test the query against a control period and review the result with another person. State what could not be confirmed.

## Deliverables
Timeline, hypothesis table, queries, gaps and recommendations.`,
    skills: {},
  },
  "vulnerabilidades-laboratorio-autorizado": {
    title: "Vulnerability research in an authorised lab",
    summary: "Investigate a vulnerability hypothesis in a local environment with minimal proof and a responsible report.",
    goal: "Confirm or refute a flaw without causing harm and without leaving the authorised scope.",
    when: "In a lab, CTF or programme with explicit rules.",
    output: "A minimal reproduction, impact, fix and limitations.",
    variables: VARS,
    template: `# Authorised research — {{projeto}}

## Objective
Investigate {{projeto}} for {{objetivo}}. The initial hypothesis is a suspicion, not a fact.

## Context and scope
Stack: {{stack}}. Authorised scope: {{ambito}}. Confirm the target, window and permitted actions are written down. If they are not, do nothing.

## Requirements
1. State the hypothesis and the smallest test that could refute it.
2. Use synthetic data and the minimum necessary account.
3. Record requests, responses, versions and hashes.
4. Demonstrate impact without accessing third-party data or causing unavailability.
5. Propose a fix, regression test and responsible disclosure.

## Constraints
{{restricoes}}. Do not use credential-capture tools, do not establish persistence, do not delete data and do not test targets outside scope. Stop when people or services are at risk.

## Acceptance criteria
- The reproduction is minimal and repeatable in the lab.
- Impact is demonstrated, not exaggerated.
- The fix closes the cause, not only the symptom.
- The report removes secrets and personal data.

## Verification
Repeat the reproduction on a clean copy, test the fix and record commands. Ask for independent review before communicating.

## Deliverables
Report with summary, impact, reproduction, evidence, fix and disclosure timeline.`,
    skills: {},
  },
  "seguranca-autenticacao": {
    title: "Authentication and session security",
    summary: "Review login, recovery, MFA and sessions to reduce account takeover.",
    goal: "Make authentication and recovery resistant to phishing, reuse and session fixation.",
    when: "When implementing login, passkeys, MFA or account recovery.",
    output: "An authentication design with threats, decisions and tests.",
    variables: VARS,
    template: `# Authentication and sessions — {{projeto}}

## Objective
Review {{projeto}} for {{objetivo}}. Treat session theft and account recovery as part of the authentication system.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not use real accounts or send codes to third parties.

## Requirements
1. Map login, logout, registration, recovery, email/password change and devices.
2. Check password hashing, length policy, rate limits and error messages.
3. Review cookies (Secure, HttpOnly, SameSite), session rotation and expiry.
4. Propose phishing-resistant MFA and offline recovery codes.
5. Define tests for fixation, CSRF, replay and takeover.

## Constraints
{{restricoes}}. Do not weaken MFA for convenience, do not log secrets and do not implement custom cryptography.

## Acceptance criteria
- Sessions rotate after authentication and privilege elevation.
- Recovery does not reveal whether an account exists.
- The flow works with a keyboard and a screen reader.
- Negative tests cover wrong, expired and reused codes.

## Verification
Test the complete flow in a lab, including logout of all sessions and recovery. Measure the impact of a lost second factor.

## Deliverables
Flow diagram, decisions, diffs and test matrix.`,
    skills: {},
  },
  "revisao-permissoes": {
    title: "Permissions and authorisation review",
    summary: "Audit roles, membership and actions to eliminate privilege escalation.",
    goal: "Ensure every action is authorised on the server by resource and role.",
    when: "When adding roles, sharing, teams or administrative endpoints.",
    output: "An authorisation matrix, gaps and access tests.",
    variables: VARS,
    template: `# Permissions — {{projeto}}

## Objective
Review {{projeto}} for {{objetivo}}. Authentication is not authorisation: look for missing server-side decisions.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Use fictional organisations and users.

## Requirements
1. List resources, actions, roles and membership relations.
2. Identify endpoints that trust client-supplied IDs.
3. Check horizontal access, vertical access and administrative functions.
4. Define deny-by-default and audit logging for privilege changes.
5. Propose tests with two accounts and an administrator.

## Constraints
{{restricoes}}. Do not change roles in production, do not use customer data and do not hide buttons as a substitute for server authorisation.

## Acceptance criteria
- Every sensitive action has a server-side check.
- A user from another organisation receives 403/404.
- Privilege elevation requires an explicit, audited action.
- The matrix is readable by product and engineering.

## Verification
Run integration tests for every critical cell in the matrix. Include direct requests that bypass the UI.

## Deliverables
Matrix, findings, diffs and regression tests.`,
    skills: {},
  },
  "devsecops-pipeline": {
    title: "DevSecOps in the pipeline",
    summary: "Integrate security checks into CI with criteria, exceptions and failure handling.",
    goal: "Add verifiable security to the pipeline without creating blind gates.",
    when: "When creating CI/CD, reviewing dependencies or preparing a release.",
    output: "A pipeline design with gates, owners and an exception policy.",
    variables: VARS,
    template: `# DevSecOps — {{projeto}}

## Objective
Design the security of {{projeto}} for {{objetivo}}. I want gates that help decisions, not a wall of alerts.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not send code or secrets to external services without approval.

## Requirements
1. Map the pipeline: pre-commit, pull request, build, artefact and deploy.
2. Propose secret scanning, SAST, dependencies, images and IaC.
3. Define severity, blocking, time-boxed exception and owner.
4. Ensure reports do not expose secrets and artefacts are reproducible.
5. Measure time to fix, not only the number of findings.

## Constraints
{{restricoes}}. Do not ignore critical findings, do not use production credentials in CI and do not make the pipeline depend on a vendor without an exit plan.

## Acceptance criteria
- Every gate has a command, output and failure criterion.
- Exceptions are explicit, dated and reviewed.
- The pipeline fails safely and does not publish unverified artefacts.
- There is a plan to rotate exposed secrets.

## Verification
Run the pipeline on a test branch, force a controlled failure and confirm deploy is blocked. Review logs to ensure they contain no secrets.

## Deliverables
Pipeline diagram, configuration files, exception policy and results.`,
    skills: {},
  },
  "analise-dependencias": {
    title: "Dependency and supply-chain analysis",
    summary: "Assess risk, maintenance and alternatives before adopting dependencies.",
    goal: "Reduce supply-chain surface with evidence, not invented popularity.",
    when: "When adding a library, upgrading versions or responding to a CVE.",
    output: "One assessment per dependency and a recorded decision.",
    variables: VARS,
    template: `# Dependencies — {{projeto}}

## Objective
Assess the dependencies of {{projeto}} for {{objetivo}}. Every recommendation needs a verifiable source.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not install unknown packages or run post-install scripts without review.

## Requirements
1. Identify version, licence, maintainers, release cadence and security history.
2. Separate popularity from maintenance; do not invent numbers.
3. Check signatures, lockfile, origin and install scripts.
4. Look for standard-library or already-present alternatives.
5. Define an update and vulnerability-response criterion.

## Constraints
{{restricoes}}. Do not upgrade a major version without tests, do not pin versions without reason and do not add a package for a trivial function.

## Acceptance criteria
- Every dependency has an owner, reason and residual risk.
- The lockfile is preserved and reviewed.
- The licence is compatible with the project.
- A critical-CVE plan exists.

## Verification
Run the package manager audit and a composition-analysis tool. Confirm results at the official source and test the upgrade.

## Deliverables
Decision table, lockfile diff, results and next steps.`,
    skills: {},
  },
  "seguranca-react-next": {
    title: "Security in React and Next.js",
    summary: "Review server/client boundaries, data, sessions and headers in a React/Next application.",
    goal: "Prevent secret leaks, XSS, CSRF and client-only authorisation.",
    when: "Before launching a React/Next app or when adding Server Actions and routes.",
    output: "A stack-specific audit with tested fixes.",
    variables: VARS,
    template: `# React and Next.js — {{projeto}}

## Objective
Review {{projeto}} for {{objetivo}}. Treat the browser as untrusted and the server as the authorisation boundary.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not use production data and do not expose private variables to the client.

## Requirements
1. Distinguish server and client components, public and private variables, and hydration points.
2. Review XSS in dangerous HTML, URLs, SVG and user-generated content.
3. Check Server Actions, API routes, CSRF, origin and per-resource authorisation.
4. Review caching, revalidation and data leaks between users.
5. Propose CSP, headers and regression tests.

## Constraints
{{restricoes}}. Do not trust hidden inputs, do not use \`dangerouslySetInnerHTML\` without sanitisation and do not put secrets in \`NEXT_PUBLIC_*\`.

## Acceptance criteria
- No secret reaches the client bundle.
- Every mutation validates session, permission and input on the server.
- Untrusted content is escaped or sanitised.
- Behaviour preserves accessibility and keyboard navigation.

## Verification
Run build, typecheck and tests. Inspect the bundle for secrets and test a direct request to a protected route.

## Deliverables
Boundary map, findings, diffs and executed commands.`,
    skills: {},
  },
  "regras-deteccao": {
    title: "Detection rule creation and review",
    summary: "Write specific rules mapped to observable behaviour and tested against false positives.",
    goal: "Detect a technique with enough context to be actionable.",
    when: "When creating a Sigma, YARA, Suricata or SIEM query rule.",
    output: "A versioned rule, test cases and operational notes.",
    variables: VARS,
    template: `# Detection rule — {{projeto}}

## Objective
Create or review a rule for {{projeto}} with the objective {{objetivo}}. The rule describes behaviour, not intent.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Use only synthetic or authorised logs and samples.

## Requirements
1. Describe the behaviour, parent process, user and temporal context.
2. Map to an ATT&CK technique where applicable.
3. Explain the logic, fields used and what the rule does not see.
4. Include positive, negative and an expected false-positive case.
5. Define severity, owner, retention and response.

## Constraints
{{restricoes}}. Do not use fast-expiring indicators as the only condition, do not block production without validation and do not collect unnecessary personal data.

## Acceptance criteria
- The rule fires on the positive test and not on the negative one.
- Documentation lets another person operate it.
- False-positive impact is described.
- The rule is versioned and has a review date.

## Verification
Test with synthetic events, measure false positives in a control window and review the conversion to the target SIEM.

## Deliverables
Rule, tests, mapping, operational notes and limitations.`,
    skills: {},
  },
  "resposta-incidentes": {
    title: "Incident response",
    summary: "Organise containment, evidence and communication during an incident without destroying proof.",
    goal: "Reduce impact and learn from the incident while keeping a verifiable timeline.",
    when: "When compromise, a leak or unavailability is suspected.",
    output: "A response plan with roles, decisions and a record.",
    variables: VARS,
    template: `# Incident response — {{projeto}}

## Objective
Support the response of {{projeto}} for {{objetivo}}. Prioritise people's safety, impact containment and evidence preservation.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not take destructive actions or contact third parties without authorisation.

## Requirements
1. Establish severity, commander, channels and update cadence.
2. Separate observation, hypothesis and decision; record times and owners.
3. Preserve logs and hashes before remediation.
4. Define proportional containment, eradication, recovery and monitoring.
5. Prepare internal, legal and customer communication where applicable.

## Constraints
{{restricoes}}. Do not delete systems, do not mass-reset accounts and do not publish details without legal and security review.

## Acceptance criteria
- A single auditable timeline exists.
- Every action has an owner, rationale and result.
- Recovery includes verification and enhanced monitoring.
- The post-incident report separates cause, impact and gaps.

## Verification
Confirm backups and alternative channels, test the plan in a simulation and review the report with the parties involved.

## Deliverables
Incident record, timeline, decisions, communication and improvement actions.`,
    skills: {},
  },
  "engenharia-inversa-autorizada": {
    title: "Reverse engineering of authorised software",
    summary: "Analyse a binary or firmware you are authorised to examine, with a clear method and limits.",
    goal: "Understand behaviour and document conclusions without executing malicious software.",
    when: "On your own software, research material or with written authorisation.",
    output: "A static and dynamic analysis report with evidence and limits.",
    variables: VARS,
    template: `# Reverse engineering — {{projeto}}

## Objective
Analyse {{projeto}} for {{objetivo}}. Confirm authorisation and the file's status before opening it.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not execute unknown samples outside an isolated, network-disabled sandbox.

## Requirements
1. Record hash, size, format, architecture and provenance.
2. Start with static analysis: headers, sections, imports, strings and entropy.
3. Form hypotheses and verify them with disassembly or controlled debugging.
4. Separate observation from inference and document uncertainty.
5. Propose defensive indicators without publishing them without review.

## Constraints
{{restricoes}}. Do not analyse third-party software without authorisation, do not bypass licences or DRM and do not execute malware on your main system.

## Acceptance criteria
- Every conclusion has reproducible evidence.
- The environment is isolated and the network is disabled when needed.
- Hashes and versions accompany the report.
- Limitations and what was not analysed are explicit.

## Verification
Repeat the analysis on a copy, confirm hashes and review the report with another person. Do not execute the file without justification and isolation.

## Deliverables
Report, hashes, diagrams, indicators and limitations.`,
    skills: {},
  },
  "osint-privacidade": {
    title: "Privacy-respecting OSINT",
    summary: "Plan an investigation with public sources, data minimisation and ethical limits.",
    goal: "Answer a public-interest question without surveilling people or publishing unnecessary data.",
    when: "In research, journalism, due diligence or educational exercises.",
    output: "A plan and record with sources, uncertainty and minimisation decisions.",
    variables: VARS,
    template: `# OSINT and privacy — {{projeto}}

## Objective
Investigate {{projeto}} for {{objetivo}} using public, lawful sources. The question must have a legitimate purpose and clear limits.

## Context and scope
Stack: {{stack}}. Scope: {{ambito}}. Do not seek data about minors, credentials, real-time location or intimate information.

## Requirements
1. State the question, what you will not collect and the stopping criterion.
2. Prefer primary sources and record URL, author, date and context.
3. Confirm with independent sources and separate fact from inference.
4. Minimise personal data: collect only what is necessary and define retention.
5. Review impact before publishing and hear the person if identifiable.

## Constraints
{{restricoes}}. Do not dox, do not contact third parties under false pretences and do not bypass authentication or paywalls. Respect terms of service and applicable law.

## Acceptance criteria
- Every claim has a source and confidence level.
- No unnecessary personal data is stored.
- The report explains what could not be verified.
- Publication does not expose victims or bystanders.

## Verification
Review URLs in the archive, confirm dates and seek the original source. Ask for editorial and legal review when people are identifiable.

## Deliverables
Method note, source table, findings with uncertainty and a minimisation record.`,
    skills: {},
  },
};
