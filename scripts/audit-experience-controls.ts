import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLATFORM_EXPERIENCES } from "../lib/platform-experiences";

const root = process.cwd();
const files = ["components/design/experience-engines-ui.tsx", "components/design/experience-engines-motion.tsx"];
const sources = files.map((file) => readFileSync(join(root, file), "utf8"));
const combined = sources.join("\n");

function functionBody(name: string, source: string): string | null {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) return null;
  const tail = source.slice(start);
  const signatureEnd = tail.search(/\)\s*(?::\s*[^{]+)?\{/);
  if (signatureEnd === -1) return null;
  const open = start + signatureEnd + tail.slice(signatureEnd).indexOf("{");
  if (open === -1) return null;
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    const char = source[index];
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(open, index + 1);
    }
  }
  return null;
}

const problems: string[] = [];
for (const spec of PLATFORM_EXPERIENCES) {
  const mapMatch = combined.match(new RegExp(`"${spec.engine}"\\s*:\\s*([A-Za-z0-9_]+)`));
  if (!mapMatch?.[1]) {
    problems.push(`${spec.engine}: missing map entry`);
    continue;
  }
  const componentName = mapMatch[1];
  const source = sources.find((entry) => entry.includes(`function ${componentName}(`));
  const body = source ? functionBody(componentName, source) : null;
  if (!body) {
    problems.push(`${spec.engine}: missing component ${componentName}`);
    continue;
  }
  if (spec.controls.includes("accent") && !/var\(--accent\)|cfg\.accent|\bsmallButton\(|\bchip\(/.test(body)) {
    problems.push(`${spec.engine}: accent declared but no --accent usage`);
  }
  if (spec.controls.includes("speed") && !/\bduration\b|cfg\.speed/.test(body)) {
    problems.push(`${spec.engine}: speed declared but no duration/cfg.speed usage`);
  }
  if (spec.controls.includes("density") && !/cfg\.density/.test(body)) {
    problems.push(`${spec.engine}: density declared but no cfg.density usage`);
  }
  const params = spec.params?.items?.length ?? 0;
  if (params > 0 && !/params/.test(body)) {
    problems.push(`${spec.engine}: params declared but not consumed`);
  }
}

const unique = new Set(PLATFORM_EXPERIENCES.map((spec) => spec.engine));
console.log(
  JSON.stringify(
    {
      platforms: new Set(PLATFORM_EXPERIENCES.map((spec) => spec.source)).size,
      experiences: PLATFORM_EXPERIENCES.length,
      uniqueEngines: unique.size,
      controls: PLATFORM_EXPERIENCES.reduce(
        (acc, spec) => {
          for (const control of spec.controls) acc[control] = (acc[control] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      problems,
    },
    null,
    2,
  ),
);
if (problems.length > 0) process.exitCode = 1;
