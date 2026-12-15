import type { SecurityLab } from "@/lib/security-lab";

/** English edition of the 13 local labs. Widget ids and correct answers stay identical. */
export const SECURITY_LABS_EN: Record<string, Omit<SecurityLab, "id" | "number" | "widget">> = {
  "email-fraudulento": {
    title: "Identify a fraudulent email",
    kicker: "Phishing",
    concept:
      "Phishing combines urgency, authority and a link that does not match the service it claims to represent. The goal is a fast action, not a conversation.",
    problem:
      "The email below imitates a billing service. The domain, tone and request to confirm data do not match the real service.",
    impact:
      "A handed-over credential grants account access; a redirected payment is hard to reverse. The cost falls on the person and the organisation.",
    prevention:
      "Verify the domain, do not click the link, open the service from a bookmark and confirm payment requests through an independent channel. Enable phishing-resistant MFA where available.",
    instructions: "Read the fictional email and choose the strongest sign of fraud.",
    sampleLabel: "Fictional email",
    sample: [
      "From: Secure Billing <billing@secure-payments.example>",
      "To: ana@fictional-company.example",
      "Subject: URGENT — settle payment within 2 hours",
      "",
      "Dear customer,",
      "We found a problem with your account. To avoid suspension,",
      "confirm your card details at: https://payment-portal.example/verify",
      "",
      "The link expires today. Do not reply to this email.",
    ],
    question: "What is the strongest sign that this email is fraudulent?",
    options: [
      {
        label: "The sender domain does not belong to the company it claims to represent and the link goes to another domain.",
        correct: true,
        why: "Correct. The domain is the trust anchor; urgency exists to stop you checking it. The link should not be opened.",
      },
      {
        label: "The subject line is in capitals.",
        correct: false,
        why: "Capitals are a style signal, not proof. Many legitimate emails use them too.",
      },
      {
        label: "The email asks you not to reply.",
        correct: false,
        why: "That is a detail, but it does not identify fraud by itself. The domain and link destination are the main evidence.",
      },
    ],
  },
  "url-suspeito": {
    title: "Analyse a suspicious URL",
    kicker: "Phishing",
    concept:
      "A URL has a scheme, subdomain, registrable domain, path and parameters. Humans read the start; the browser decides by registrable domain.",
    problem:
      "The three addresses below use the word 'bank' to look familiar. Only one truly belongs to the expected domain.",
    impact:
      "A legitimate-looking page can collect credentials or install software. An HTTPS certificate only proves the connection is encrypted, not that the destination is honest.",
    prevention:
      "Read the domain from right to left up to the first slash, distrust brand subdomains and open the service from a bookmark. Never enter credentials from a received link.",
    instructions: "Compare the URLs and choose the one impersonating a bank.",
    sampleLabel: "Fictional URLs",
    sample: [
      "A. https://www.bank-example.example/login",
      "B. https://bank-example.example.client-security.example/signin",
      "C. https://support.bank-example.example/faq",
    ],
    question: "Which URL is impersonating the bank?",
    options: [
      {
        label: "B — the registrable domain is client-security.example; 'bank-example.example' is only a subdomain.",
        correct: true,
        why: "Correct. The browser connects to client-security.example. Text before it is decoration for fast readers.",
      },
      {
        label: "A — it uses www, which is always insecure.",
        correct: false,
        why: "www is a convention, not an insecurity signal. The domain is bank-example.example.",
      },
      {
        label: "C — it has a support subdomain.",
        correct: false,
        why: "Subdomains are normal. The registrable domain is still bank-example.pt and its certificate should be checked.",
      },
    ],
  },
  passwords: {
    title: "Weak and strong passwords",
    kicker: "Authentication",
    concept:
      "Length and unpredictability matter more than replacing letters with symbols. A long, unique passphrase is harder to guess than 'P@ssw0rd!'.",
    problem:
      "Many people reuse the same password because it is easy to remember. When one service is breached, reuse turns a leak into a wave of access.",
    impact:
      "Reused credentials enable credential stuffing. The attacker need not guess: they use lists from earlier breaches.",
    prevention:
      "Use a password manager, one unique password per service, MFA and breach monitoring. Compare entropy, not appearance.",
    instructions: "Type a fictional password. The calculation is local; nothing is sent or stored.",
    sampleLabel: "How to read the result",
    sample: [
      "Under 12 characters: short for an important account.",
      "12–19 characters: reasonable if unique and random.",
      "20+ characters: a good base for a passphrase.",
      "The meter is educational: it does not prove the password was absent from a breach.",
    ],
    question: "Which pattern is safer for an important account?",
    options: [
      {
        label: "A long, unique passphrase, generated or stored in a manager, with MFA enabled.",
        correct: true,
        why: "Correct. Length, uniqueness and a second factor reduce the impact of a breach.",
      },
      {
        label: "Replacing 'a' with '@' in the same word you use elsewhere.",
        correct: false,
        why: "Predictable substitutions are tested by automated tools; reuse remains the problem.",
      },
      {
        label: "A short password, but changed every month.",
        correct: false,
        why: "Frequent changes lead to predictable variations. Prefer length, uniqueness and MFA.",
      },
    ],
  },
  hashing: {
    title: "Hashing demonstration",
    kicker: "Cryptography",
    concept:
      "A hash function turns an input into a fixed-size digest. It is deterministic and should resist collisions and preimages.",
    problem:
      "Storing passwords in plaintext or with a fast, unsalted hash turns a breach into usable credentials.",
    impact:
      "Precomputed tables and dictionary attacks recover weak passwords. The damage spreads to other services where the same password was reused.",
    prevention:
      "For passwords use slow, salted functions (Argon2id, scrypt, bcrypt or PBKDF2 with current parameters). SHA-256 is useful for integrity, not password storage.",
    instructions: "Type fictional text and compare the digest. Change one letter and observe the avalanche effect.",
    sampleLabel: "What to observe",
    sample: [
      "The same text always produces the same SHA-256.",
      "A minimal change produces a completely different digest.",
      "SHA-256 has no salt and is fast: it is unsuitable for passwords.",
    ],
    question: "What is SHA-256 doing in this lab?",
    options: [
      {
        label: "Demonstrating integrity and the avalanche effect, not storing passwords.",
        correct: true,
        why: "Correct. A cryptographic hash verifies integrity; password storage needs a slow, salted function.",
      },
      {
        label: "Encrypting the text so it can be reversed with a key.",
        correct: false,
        why: "A hash is not encryption: it is not designed to be reversed. Encryption and hashing solve different problems.",
      },
      {
        label: "Making any password impossible to guess.",
        correct: false,
        why: "No hash makes a weak password strong. Input entropy and the chosen function matter.",
      },
    ],
  },
  encriptacao: {
    title: "Encryption explained",
    kicker: "Cryptography",
    concept:
      "Encryption protects confidentiality with a key. Message authentication protects integrity and origin. Without authentication, ciphertext can be altered undetected.",
    problem:
      "A historical cipher such as Caesar is trivial to break. Even a modern cipher without authentication can permit changes and confuse integrity with confidentiality.",
    impact:
      "Confidential data becomes readable and altered messages may be accepted as valid. Key management is as often the weak link as the algorithm.",
    prevention:
      "Use AES-GCM or ChaCha20-Poly1305 with unique nonces and properly managed keys. Prefer audited libraries over custom implementations.",
    instructions: "Shift the letters to see the Caesar cipher. This is a historical demonstration, not a recommendation.",
    sampleLabel: "Warning",
    sample: [
      "Caesar has 25 possible keys: it is a puzzle, not security.",
      "Encryption without authentication does not detect changes.",
      "In production, use AEAD and do not invent the protocol.",
    ],
    question: "Why should you not use Caesar in a real application?",
    options: [
      {
        label: "Because the key space is tiny and there is no message authentication.",
        correct: true,
        why: "Correct. Trying all 25 options is trivial, and there is no way to detect tampering.",
      },
      {
        label: "Because browsers cannot shift letters.",
        correct: false,
        why: "They can; the problem is security, not technical capability.",
      },
      {
        label: "Because all ciphers are insecure.",
        correct: false,
        why: "Modern ciphers with AEAD and well-managed keys provide confidentiality and integrity.",
      },
    ],
  },
  "headers-http": {
    title: "Fictional HTTP headers",
    kicker: "Web security",
    concept:
      "Response headers define browser policies: transport, content, framing, referrer and permissions. They do not replace server-side validation.",
    problem:
      "A response without HSTS, CSP or X-Content-Type-Options leaves the browser with fewer defences against downgrade, injection and type confusion.",
    impact:
      "An XSS flaw can execute scripts, an iframe can overlay the interface and an HTTP connection can be intercepted.",
    prevention:
      "Define HSTS, a restrictive CSP, X-Content-Type-Options: nosniff, Referrer-Policy and Permissions-Policy. Test the policy in report-only before blocking.",
    instructions: "Read the fictional response and choose the most critical missing header group.",
    sampleLabel: "Fictional HTTP response",
    sample: [
      "HTTP/1.1 200 OK",
      "Content-Type: text/html; charset=utf-8",
      "Cache-Control: no-store",
      "Set-Cookie: session=abc123; Path=/",
      "X-Frame-Options: DENY",
    ],
    question: "Which header group is missing from this response?",
    options: [
      {
        label: "Content-Security-Policy and Strict-Transport-Security.",
        correct: true,
        why: "Correct. A content policy and HTTPS enforcement are missing; the cookie should also be Secure, HttpOnly and SameSite.",
      },
      {
        label: "Content-Type and Cache-Control.",
        correct: false,
        why: "Both are present. The problem is transport, content and cookie policy.",
      },
      {
        label: "X-Frame-Options, which is already present.",
        correct: false,
        why: "It is present. You need to identify what is missing, not what already exists.",
      },
    ],
  },
  "cookies-sessoes": {
    title: "Cookies and sessions",
    kicker: "Web security",
    concept:
      "A session cookie identifies a server-side session. Secure, HttpOnly and SameSite limit exposure to HTTP, JavaScript and cross-site requests.",
    problem:
      "A cookie without HttpOnly can be read by XSS; without Secure it can travel over HTTP; without SameSite it is more exposed to CSRF.",
    impact:
      "Stealing a session cookie can grant access without a password. The session is the credential while it lasts.",
    prevention:
      "Use session cookies with Secure, HttpOnly and SameSite=Lax or Strict, short expiry, rotation after login and CSRF protection where applicable.",
    instructions: "Compare the fictional cookies and choose the safest.",
    sampleLabel: "Fictional Set-Cookie headers",
    sample: [
      "A. session=abc; Path=/",
      "B. session=def; Path=/; Secure; HttpOnly; SameSite=Lax",
      "C. session=ghi; Path=/; SameSite=None",
    ],
    question: "Which cookie follows good practice?",
    options: [
      {
        label: "B — Secure, HttpOnly and SameSite=Lax.",
        correct: true,
        why: "Correct. It limits insecure transport, JavaScript access and cross-site sending. Expiry and rotation are still needed.",
      },
      {
        label: "C — SameSite=None allows more compatibility.",
        correct: false,
        why: "None requires Secure and increases cross-site exposure; it is not a safer default.",
      },
      {
        label: "A — Path=/ keeps the cookie available across the site.",
        correct: false,
        why: "Path is not a sufficient security control and the essential attributes are missing.",
      },
    ],
  },
  mfa: {
    title: "Multi-factor authentication",
    kicker: "Authentication",
    concept:
      "MFA combines factors from different categories: something you know, something you have, something you are. Two SMS codes are the same factor type, not strong MFA.",
    problem:
      "Codes can be intercepted, replayed in real time or replaced by notification fatigue. The second factor must resist phishing.",
    impact:
      "An account with weak MFA can still be taken over. Account recovery is often the easiest path for an attacker.",
    prevention:
      "Prefer FIDO2/WebAuthn security keys or passkeys, keep offline recovery codes and review active devices and sessions.",
    instructions: "Simulate a fictional login. The demo code is 246810; never use real codes.",
    sampleLabel: "Step by step",
    sample: [
      "1. A correct password is not enough.",
      "2. The second factor must be independent.",
      "3. Recovery also needs protection.",
      "4. A valid code can be requested from a person by mistake.",
    ],
    question: "Which second factor best resists phishing?",
    options: [
      {
        label: "A FIDO2/passkey credential bound to the domain.",
        correct: true,
        why: "Correct. The credential is tied to the domain and cannot be replayed on a fake site.",
      },
      {
        label: "A 6-digit code sent by SMS.",
        correct: false,
        why: "SMS can be intercepted and the code can be entered on a fake page in real time.",
      },
      {
        label: "A different second password.",
        correct: false,
        why: "It is still something you know; it is not an independent factor.",
      },
    ],
  },
  "codigo-vulneravel": {
    title: "Vulnerable and fixed code",
    kicker: "Secure development",
    concept:
      "Most flaws come from trusting input, concatenating strings into queries or forgetting authorisation. The fix must be structural, not cosmetic.",
    problem:
      "The example below interpolates a parameter directly into a SQL query. A value such as ' OR 1=1 -- changes the logic.",
    impact:
      "SQL injection can expose, alter or delete data. Impact depends on the privileges of the account running the query.",
    prevention:
      "Use parameterised queries, validate input at the boundary, apply least privilege to the database and test hostile input in a safe environment.",
    instructions: "Compare the two fictional versions and choose the real fix.",
    sampleLabel: "Fictional code",
    sample: [
      "// Vulnerable",
      "const sql = `SELECT * FROM accounts WHERE email = '${email}'`;",
      "",
      "// Fix",
      "const sql = 'SELECT * FROM accounts WHERE email = $1';",
      "await db.query(sql, [email]);",
    ],
    question: "Why is the second version safer?",
    options: [
      {
        label: "The value is sent as a parameter and is never interpreted as SQL.",
        correct: true,
        why: "Correct. Parameterised queries separate code from data; input validation is still useful but does not replace this.",
      },
      {
        label: "Because it uses quotes instead of backticks.",
        correct: false,
        why: "Syntax does not solve injection. The problem is concatenating data into the query.",
      },
      {
        label: "Because the email was already validated in the form.",
        correct: false,
        why: "Client-side validation can be bypassed and does not prevent server-side injection.",
      },
    ],
  },
  permissoes: {
    title: "Permissions and authorisation",
    kicker: "Access control",
    concept:
      "Authentication says who you are; authorisation says what you may do. The decision must happen on the server and for the concrete resource.",
    problem:
      "The table below lets any authenticated person change another person's role. The resource identifier comes from the client without a membership check.",
    impact:
      "Privilege escalation: a regular user can become an administrator or access another organisation's data.",
    prevention:
      "Apply access control per resource and action, verify membership on the server, deny by default and log privilege changes.",
    instructions: "Read the fictional matrix and choose the action that must be denied.",
    sampleLabel: "Fictional matrix",
    sample: [
      "Role         | Read project | Edit project | Change roles",
      "Visitor      | yes          | no           | no",
      "Member       | yes          | yes          | no",
      "Administrator| yes          | yes          | yes",
      "",
      "Request: PATCH /projects/123/roles { userId: 42, role: 'admin' }",
      "The request comes from a member of project 123.",
    ],
    question: "What is the correct server decision?",
    options: [
      {
        label: "Deny: a member cannot change roles, even as a project member.",
        correct: true,
        why: "Correct. Authorisation is by action and role; project membership does not grant administration.",
      },
      {
        label: "Allow: the user is authenticated and belongs to the project.",
        correct: false,
        why: "Authentication and membership do not equal permission to change privileges.",
      },
      {
        label: "Allow only if the request comes from the organisation's browser.",
        correct: false,
        why: "Request origin is not an authorisation decision. The server must check the role and resource.",
      },
    ],
  },
  logs: {
    title: "Synthetic log analysis",
    kicker: "Blue Team",
    concept:
      "Logs record events, not intentions. Correlate time, source, identity, resource and result to build a timeline.",
    problem:
      "A single 401 is noise. Many 401s followed by one 200 on the same account, from a new source, is a signal worth investigating.",
    impact:
      "Without correlation, a successful attack hides among normal errors. Without synchronised clocks, the timeline misleads.",
    prevention:
      "Centralise logs, synchronise clocks, define retention, alert on sequences and preserve evidence before remediating.",
    instructions: "Read the fictional events and choose what to investigate first.",
    sampleLabel: "Fictional events",
    sample: [
      "10:01:02 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:04 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:06 auth  user=ana  src=198.51.100.10  result=401",
      "10:01:09 auth  user=ana  src=198.51.100.10  result=200",
      "10:01:12 admin user=ana  src=198.51.100.10  action=create_api_key",
    ],
    question: "Which sequence is most relevant?",
    options: [
      {
        label: "Repeated failures followed by success and API-key creation from the same new source.",
        correct: true,
        why: "Correct. The combination suggests access was obtained and a sensitive action followed; preserve logs and verify the source with the person.",
      },
      {
        label: "The three 401s, because any error is an attack.",
        correct: false,
        why: "Isolated errors are common. The sequence and the action that follows are what matter.",
      },
      {
        label: "The key creation, because it is the only admin action.",
        correct: false,
        why: "It matters, but without the failures and success context you lose the compromise hypothesis.",
      },
    ],
  },
  deteccao: {
    title: "Threat detection simulation",
    kicker: "Blue Team",
    concept:
      "A detection rule describes observable behaviour, not intent. It needs context, tests and false-positive handling.",
    problem:
      "A rule that is too broad fires on every process; one that is too narrow misses the variant. The balance comes from real environment data.",
    impact:
      "Alert overload leads to fatigue and ignored alerts. Untested rules leave silent gaps.",
    prevention:
      "Map to ATT&CK, test with Atomic Red Team in a lab, review false positives and version the rule with an owner and date.",
    instructions: "Choose the rule that best describes the suspicious behaviour.",
    sampleLabel: "Fictional events",
    sample: [
      "powershell.exe -NoProfile -EncodedCommand SQBFAFgA...",
      "parent: winword.exe",
      "user: fictional-user",
      "host: LAB-01",
    ],
    question: "Which detection is the most specific and actionable?",
    options: [
      {
        label: "PowerShell with an encoded command spawned by a word processor, on the same host and user.",
        correct: true,
        why: "Correct. It combines behaviour, parent process and context; it still needs validation and false-positive handling.",
      },
      {
        label: "Any execution of powershell.exe.",
        correct: false,
        why: "Too broad: legitimate administration uses PowerShell constantly.",
      },
      {
        label: "Any process owned by fictional-user.",
        correct: false,
        why: "It does not describe the suspicious behaviour and generates noise.",
      },
    ],
  },
  "engenharia-social": {
    title: "Recognising social engineering",
    kicker: "Human factors",
    concept:
      "Social engineering exploits authority, urgency, reciprocity and fear of consequences. The goal is an action, not information.",
    problem:
      "A message can arrive through a legitimate channel but request an exception to process. Trust in the channel does not validate the request.",
    impact:
      "Fraudulent payments, data disclosure and access changes often happen without any malware.",
    prevention:
      "Define independent verification for payments and access, train teams and provide a simple way to report suspicion without shame.",
    instructions: "Read the fictional message and choose the safest response.",
    sampleLabel: "Fictional message",
    sample: [
      "Hello, I am the new finance director.",
      "I am in a meeting and cannot access my old email.",
      "Please approve the urgent payment to the usual supplier.",
      "Do not call now; reply with the confirmed IBAN. Thanks.",
    ],
    question: "What is the safest response?",
    options: [
      {
        label: "Do not execute the request and confirm through an independent channel, following the payment process.",
        correct: true,
        why: "Correct. Urgency and the process exception are the attack; independent verification is the control.",
      },
      {
        label: "Reply with the IBAN because the request comes from a director.",
        correct: false,
        why: "Claimed authority is not proof of identity. Never send financial data through an unverified channel.",
      },
      {
        label: "Ignore the message without reporting it.",
        correct: false,
        why: "Ignoring protects you but not the organisation. Report it so others are warned.",
      },
    ],
  },
};
