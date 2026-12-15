import type { ResearchCase } from "@/lib/digital-research";

/** English edition of the editorial research cases and principles. */
export const RESEARCH_CASES_EN: Record<string, Omit<ResearchCase, "slug" | "verdict">> = {
  fmhy: {
    name: "FMHY",
    kind: "Community resource directory",
    whatItIs:
      "A community wiki that aggregates links to tools, media and other resources. Curation is distributed and heterogeneous.",
    preservationValue:
      "It shows how communities maintain discovery lists and how collaborative documentation ages. It is useful for studying taxonomies and provenance.",
    rightsRisk:
      "Aggregating does not validate each destination's licence, security or legality. A list may include unauthorised copies, abandoned software or compromised links.",
    verification:
      "Every entry would need individual validation of the official source, licence, binaries, maintenance and security. The list is not a primary source.",
    responsibleUse:
      "It may be read as an object of study about curation and distribution. This catalogue does not use it as a download index or a shortcut around restrictions.",
  },
  "annas-archive": {
    name: "Anna's Archive",
    kind: "Shadow library",
    whatItIs:
      "A meta-search engine that aggregates copies of books and papers from several sources, including collections obtained without the rights holders' permission.",
    preservationValue:
      "It exposes the tension between preservation, access and remuneration. Part of the collection has documentary value and out-of-print editions are hard to find lawfully.",
    rightsRisk:
      "Distributing protected works without a licence infringes copyright in many jurisdictions. The user and the operator face different legal risks.",
    verification:
      "It is not possible to confirm each file's licence from the aggregator. A record does not turn a work into public domain.",
    responsibleUse:
      "It serves only as a case study on access, copyright and preservation. This project provides no links, mirrors or usage instructions.",
  },
  myrient: {
    name: "Myrient",
    kind: "Software and game archive",
    whatItIs:
      "A community archive of game images, firmware and other software, organised by platform.",
    preservationValue:
      "It illustrates the fragility of old media and the work needed to keep software runnable: verified images, metadata and emulation.",
    rightsRisk:
      "Making protected ROMs and firmware available is not automatically lawful. Some works are public domain or permissively licensed; many are not.",
    verification:
      "Platform, region, version, hash and rights status must be checked. Presence in the archive does not prove authorisation.",
    responsibleUse:
      "Studying the preservation model and the need for emulation is legitimate. It is not a download catalogue or a licence to acquire copies.",
  },
  "vimms-lair": {
    name: "Vimm's Lair",
    kind: "ROM archive",
    whatItIs:
      "A historical archive of ROMs for older consoles, with information about platforms and emulators.",
    preservationValue:
      "It shows the relationship between preservation, emulation and community. Format and hash documentation helps study software continuity.",
    rightsRisk:
      "Copying and distributing protected ROMs raises copyright questions. Status varies by work, country and rights holder.",
    verification:
      "Each file's origin and licence must be confirmed at the primary source. The archive is not a blanket licence.",
    responsibleUse:
      "Use it only as a research case on preservation and emulation. It is not included as a recommended download resource.",
  },
};

export const RESEARCH_CONCEPTS_EN: { title: string; body: string }[] = [
  {
    title: "Preservation is not the same as distribution",
    body: "Preservation needs integrity, metadata, redundancy and a migration plan. Publishing online is a separate decision, constrained by rights and consent.",
  },
  {
    title: "Emulation preserves behaviour",
    body: "A file that opens does not prove the software works. Emulation documents the environment, dependencies and observable differences over time.",
  },
  {
    title: "Formats have lifecycles",
    body: "Proprietary and discontinued formats increase risk. Identify signatures, validate with tools and plan migration before obsolescence.",
  },
  {
    title: "Public domain depends on jurisdiction",
    body: "Protection terms vary by country and by type of work. 'It is on the internet' does not mean 'it is in the public domain'.",
  },
  {
    title: "Open access is not the same as free",
    body: "Open access removes reading barriers, but may carry publication costs. Open source describes software licences; free describes price. They are different axes.",
  },
  {
    title: "Provenance before conclusion",
    body: "Record URL, date, author, hash and context. An archive capture proves what was published, not who is right or whether the content is lawful.",
  },
];
