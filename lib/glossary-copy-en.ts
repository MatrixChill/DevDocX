import type { GlossaryTerm } from "@/lib/glossary";
import type { Locale } from "@/lib/i18n";

type GlossaryCopy = Pick<GlossaryTerm, "short" | "long">;

/** English definitions, kept as short as the Portuguese originals. */
export const GLOSSARY_COPY_EN: Record<string, GlossaryCopy> = {
  cli: {
    short: "A program you use by typing commands.",
    long: "Command Line Interface: instead of clicking buttons, you write instructions in a terminal. Many development tools only exist this way.",
  },
  ide: {
    short: "The program where you write and test code.",
    long: "Integrated Development Environment: it combines editor, terminal, debugger and file management in one window. VS Code is an editor with many IDE capabilities.",
  },
  mcp: {
    short: "A way to give tools to an AI agent.",
    long: "Model Context Protocol: an open protocol that lets an agent query files, databases or documentation through servers you choose.",
  },
  sdk: {
    short: "A set of ready-made code for using a platform.",
    long: "Software Development Kit: libraries, tools and official examples that save you from rewriting what the platform already solves.",
  },
  framework: {
    short: "A structure that decides part of how your code is organised.",
    long: "A framework imposes conventions (routes, lifecycles, folder structure). A library is the opposite: you call its code when you need it.",
  },
  runtime: {
    short: "What executes your code.",
    long: "The environment that runs the program: Node.js runs JavaScript outside the browser, the .NET runtime runs C#, Python interprets Python.",
  },
  repo: {
    short: "The project folder with all its change history.",
    long: "A Git repository stores every version of the code and lets you go back, compare changes and collaborate without overwriting work.",
  },
  selfhosted: {
    short: "You run the service on your own machine or server.",
    long: "Instead of using another company's site, you install the software and become responsible for the data. More control, more maintenance.",
  },
  api: {
    short: "The door through which two programs talk to each other.",
    long: "Application Programming Interface: a contract that describes requests and responses. When an app shows weather data, it is calling another service's API.",
  },
  agente: {
    short: "An AI that performs tasks, not just answers.",
    long: "An agent receives a goal, reads files or tools and acts in steps. It needs limited permissions and human review for destructive actions.",
  },
  prompt: {
    short: "The instruction you give an AI model.",
    long: "A good prompt defines the goal, context, constraints and acceptance criteria. Without criteria, you cannot tell whether the answer works.",
  },
  skill: {
    short: "Instructions an agent loads when they are relevant.",
    long: "A skill is usually a SKILL.md file with a name, when to use it and a procedure. It is not an executable program and does not guarantee compatibility: check the source and licence.",
  },
  git: {
    short: "The system that keeps your code history.",
    long: "Git records changes in commits, lets you return to earlier versions and combine several people's work. GitHub hosts Git repositories, but is not Git.",
  },
  "open-source": {
    short: "Code you can read, change and redistribute.",
    long: "The licence defines what is allowed. Open source does not mean free for every use: an open-source project can depend on a paid API.",
  },
  licenca: {
    short: "What the law allows you to do with the software.",
    long: "MIT and Apache are permissive; GPL requires sharing changes; proprietary restricts copying and modification. Licence and price are independent fields.",
  },
  freemium: {
    short: "A free plan with limits, paid features alongside.",
    long: "The free tier is permanent, but usually has quotas, branding or locked features. Read the limits before depending on it.",
  },
  terminal: {
    short: "The window where you type commands.",
    long: "The terminal runs a shell (Bash, PowerShell, Zsh) that interprets commands. It is also where the install commands you find in the catalogue run.",
  },
  modelo: {
    short: "The trained brain that generates answers.",
    long: "A language model predicts text from a context. Local models run on your machine; hosted models are charged per use.",
  },
  token: {
    short: "The unit models use to measure text.",
    long: "A token is a fragment of a word. Cost and context limits are measured in tokens, not characters.",
  },
  css: {
    short: "The language that defines how a page looks.",
    long: "CSS controls colour, typography, spacing and layout. Modern features such as backdrop-filter and color-mix enable glass and transparency without images.",
  },
  acessibilidade: {
    short: "Making sure everyone can use the product.",
    long: "It includes sufficient contrast, keyboard navigation, visible focus, alternative text and respect for reduced motion. WCAG 2.2 AA is the usual target.",
  },
  "liquid-glass": {
    short: "A translucent material with refraction and specular highlights.",
    long: "On Apple platforms it is a native material. On the web it is an approximation with blur, gradients and, at best, SVG displacement. It has a performance cost and can fail contrast.",
  },
  "local-storage": {
    short: "Data stored only in this browser.",
    long: "localStorage stores preferences and favourites without an account. It does not sync between devices and disappears if you clear site data.",
  },
};

const TERM_TO_KEY: Record<string, string> = {
  "Open source": "open-source",
  Licença: "licenca",
  "Armazenamento local": "local-storage",
  // Lowercasing alone does not bridge the accent or the space, so these three
  // terms silently rendered their Portuguese definitions on the English page.
  Repositório: "repo",
  "Self-hosted": "selfhosted",
  "Liquid Glass": "liquid-glass",
};

/** Terms whose Portuguese label needs an English one; the rest are the same word. */
export const GLOSSARY_TERM_EN: Record<string, string> = {
  "repositório": "Repository",
  agente: "Agent",
  "licença": "Licence",
  modelo: "Model",
  acessibilidade: "Accessibility",
  "armazenamento local": "Local storage",
};

export function glossaryForLocale(term: GlossaryTerm, locale: Locale): GlossaryTerm {
  if (locale === "pt") return term;
  const key = TERM_TO_KEY[term.term] ?? term.term.toLowerCase();
  const copy = GLOSSARY_COPY_EN[key];
  const label = GLOSSARY_TERM_EN[term.term.toLowerCase()];
  const translated = label ? { ...term, term: label } : term;
  return copy ? { ...translated, ...copy } : translated;
}
