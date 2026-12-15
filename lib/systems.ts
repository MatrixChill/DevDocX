/**
 * Operating systems and run targets — derived, never curated twice.
 *
 * The catalogue already records `platforms` on every row. This module only
 * counts and groups those declarations, so a number on `/systems` cannot drift
 * from `/explore?platform=…`. Nothing here claims that a resource was tested on
 * a system; it only repeats what the record declares.
 *
 * The eight catalogue values are split into three kinds: operating systems
 * (kernel + userland), a browser platform, and execution runtimes. The split is
 * editorial, not data: a test fails if a catalogue platform has no kind.
 */
import { RESOURCES } from "./catalog";
import type { Platform, Resource } from "./types";

export type TargetGroup = "system" | "platform" | "runtime";

export type SystemTarget = {
  id: Platform;
  group: TargetGroup;
  note: { pt: string; en: string };
};

export const TARGET_GROUP_LABELS: Record<TargetGroup, { pt: string; en: string }> = {
  system: { pt: "Sistemas operativos", en: "Operating systems" },
  platform: { pt: "Plataformas", en: "Platforms" },
  runtime: { pt: "Ambientes de execução", en: "Run environments" },
};

export const TARGET_GROUP_ORDER: TargetGroup[] = ["system", "platform", "runtime"];

export const SYSTEM_TARGETS: SystemTarget[] = [
  { id: "win", group: "system", note: { pt: "Aplicações desktop e ferramentas de linha de comandos.", en: "Desktop applications and command-line tools." } },
  { id: "mac", group: "system", note: { pt: "Aplicações nativas e utilitários com assinatura da Apple.", en: "Native applications and Apple-signed utilities." } },
  { id: "linux", group: "system", note: { pt: "Pacotes, serviços e ambientes de desenvolvimento.", en: "Packages, services and development environments." } },
  { id: "android", group: "system", note: { pt: "Aplicações e ferramentas para dispositivos Android.", en: "Applications and tools for Android devices." } },
  { id: "ios", group: "system", note: { pt: "Aplicações e ferramentas para iPhone e iPad.", en: "Applications and tools for iPhone and iPad." } },
  { id: "web", group: "platform", note: { pt: "Corre no browser, sem instalação local.", en: "Runs in the browser, with no local install." } },
  { id: "docker", group: "runtime", note: { pt: "Imagens e contentores prontos a executar.", en: "Images and containers ready to run." } },
  { id: "cli", group: "runtime", note: { pt: "Ferramentas de terminal, muitas vezes independentes do sistema.", en: "Terminal tools, often independent of the system." } },
];

export type TargetCount = SystemTarget & { count: number };

/** One count per declared target, computed from the same rows the grid uses. */
export function targetCounts(resources: Resource[] = RESOURCES): TargetCount[] {
  return SYSTEM_TARGETS.map((target) => ({
    ...target,
    count: resources.filter((resource) => resource.platforms.includes(target.id)).length,
  }));
}

/** Targets of one kind, in catalogue order. */
export function targetsInGroup(group: TargetGroup, targets: SystemTarget[] = SYSTEM_TARGETS): SystemTarget[] {
  return targets.filter((target) => target.group === group);
}

/**
 * Rows declared on three or more targets. The order is platform breadth and
 * then name, so the table is deterministic and does not pretend to rank
 * quality. Only the first `limit` rows are shown.
 */
export function crossPlatformRows(limit = 24, resources: Resource[] = RESOURCES): Resource[] {
  return resources
    .filter((resource) => resource.platforms.length >= 3)
    .sort((a, b) => b.platforms.length - a.platforms.length || a.name.localeCompare(b.name, "pt"))
    .slice(0, limit);
}

/** True only when the record itself lists the target. */
export function declaresTarget(resource: Resource, target: Platform): boolean {
  return resource.platforms.includes(target);
}

export type RunMode = {
  id: "native" | "browser" | "wsl" | "wine" | "virtual" | "container";
  name: { pt: string; en: string };
  /** What it actually is, in one sentence. */
  what: { pt: string; en: string };
  /** What the catalogue does and does not say about it. */
  limit: { pt: string; en: string };
  /** Catalogue values this mode can satisfy. Empty means: not recorded. */
  targets: Platform[];
};

/**
 * How a resource can reach a machine. These are general, verifiable facts about
 * each mechanism, not claims about a specific record. `targets` lists the
 * catalogue values that can be used for this mode; WSL, Wine and virtualisation
 * have no value of their own, so they stay empty and the page says so.
 */
export const RUN_MODES: RunMode[] = [
  {
    id: "native",
    name: { pt: "Execução nativa", en: "Native" },
    what: {
      pt: "O programa é compilado ou empacotado para o sistema e usa as suas bibliotecas diretamente.",
      en: "The program is compiled or packaged for the system and uses its libraries directly.",
    },
    limit: {
      pt: "A ficha declara o sistema, não a arquitetura (x64, ARM) nem uma versão mínima.",
      en: "The record declares the system, not the architecture (x64, ARM) or a minimum version.",
    },
    targets: ["win", "mac", "linux", "android", "ios"],
  },
  {
    id: "browser",
    name: { pt: "No browser", en: "In the browser" },
    what: {
      pt: "A aplicação chega como página e corre no motor do browser, sem instalação.",
      en: "The application arrives as a page and runs in the browser engine, with no install.",
    },
    limit: {
      pt: "«Web» não distingue motores; uma função pode existir no Chromium e faltar no WebKit.",
      en: "«Web» does not separate engines; a feature may exist in Chromium and be missing in WebKit.",
    },
    targets: ["web"],
  },
  {
    id: "wsl",
    name: { pt: "WSL", en: "WSL" },
    what: {
      pt: "O Windows Subsystem for Linux corre um kernel Linux e binários Linux dentro do Windows.",
      en: "Windows Subsystem for Linux runs a Linux kernel and Linux binaries inside Windows.",
    },
    limit: {
      pt: "O catálogo não tem um alvo «WSL». Uma ficha Linux pode funcionar lá, mas isso não foi testado nem declarado.",
      en: "The catalogue has no «WSL» target. A Linux record may work there, but that was neither tested nor declared.",
    },
    targets: [],
  },
  {
    id: "wine",
    name: { pt: "Wine", en: "Wine" },
    what: {
      pt: "Uma camada de compatibilidade que traduz chamadas do Windows para o sistema anfitrião.",
      en: "A compatibility layer that translates Windows calls to the host system.",
    },
    limit: {
      pt: "Não é emulação completa. O catálogo não declara funcionamento sob Wine para nenhuma ficha.",
      en: "It is not full emulation. The catalogue declares no record as working under Wine.",
    },
    targets: [],
  },
  {
    id: "virtual",
    name: { pt: "Virtualização", en: "Virtualisation" },
    what: {
      pt: "Um sistema convidado completo corre sobre um hipervisor, com o seu próprio kernel.",
      en: "A complete guest system runs on a hypervisor, with its own kernel.",
    },
    limit: {
      pt: "Qualquer alvo declarado pode correr numa máquina virtual com recursos suficientes; não há teste registado.",
      en: "Any declared target can run in a virtual machine with enough resources; no test is recorded.",
    },
    targets: [],
  },
  {
    id: "container",
    name: { pt: "Contentor", en: "Container" },
    what: {
      pt: "A imagem traz o sistema de ficheiros e as dependências; o kernel é o do anfitrião.",
      en: "The image brings the filesystem and dependencies; the kernel belongs to the host.",
    },
    limit: {
      pt: "Só as fichas com alvo Docker têm imagem publicada; o catálogo não confirma arquiteturas.",
      en: "Only records with the Docker target have a published image; the catalogue does not confirm architectures.",
    },
    targets: ["docker"],
  },
];
