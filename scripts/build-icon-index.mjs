/**
 * Builds the compact icon index used by the Icon Studio.
 *
 * The icon sets are large JSON files in node_modules. The studio must not ship
 * them to the browser, so this script keeps only [set, name, category] and the
 * API route reads a single set on the server when an SVG is requested.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const SETS = [
  { id: "lucide", name: "Lucide", package: "@iconify-json/lucide" },
  { id: "ph", name: "Phosphor", package: "@iconify-json/ph" },
  { id: "tabler", name: "Tabler Icons", package: "@iconify-json/tabler" },
  { id: "iconoir", name: "Iconoir", package: "@iconify-json/iconoir" },
  { id: "heroicons", name: "Heroicons", package: "@iconify-json/heroicons" },
  { id: "material-symbols", name: "Material Symbols", package: "@iconify-json/material-symbols" },
  { id: "ri", name: "Remix Icon", package: "@iconify-json/ri" },
  { id: "bi", name: "Bootstrap Icons", package: "@iconify-json/bi" },
  { id: "simple-icons", name: "Simple Icons", package: "@iconify-json/simple-icons" },
];

/** Ordered rules: the first match wins, so specific categories beat generic ones. */
const CATEGORY_RULES = [
  ["brands", /\b(logo|brand|figma|github|gitlab|react|nextjs|nodejs|python|rust|docker|kubernetes|apple|google|microsoft|linux|windows|android|stripe|vercel|npm|typescript|javascript|tailwind|openai|discord|slack|notion|spotify|youtube|instagram|linkedin|x|twitter)\b/],
  ["accessibility", /(accessib|wheelchair|braille|blind|deaf|ear|sign-language|handicap|contrast|screen-reader)/],
  ["arrows", /(arrow|chevron|caret|corner|move-|direction|triangle-(up|down|left|right)|sort|transfer)/],
  ["navigation", /(home|house|menu|compass|map|route|navigation|sidebar|layout|grid|columns|breadcrumb|back|forward|external|link|anchor|dock|panel)/],
  ["security", /(shield|lock|unlock|key|fingerprint|password|virus|malware|security|secure|scan|radar|alert-triangle|bug-off)/],
  ["ai", /(robot|brain|sparkle|sparkles|artificial|intelligence|openai|chatbot|magic|wand|neural|cpu|chip|bot|auto-awesome|psychology|smart-toy|generative|assistant|model-training)/],
  ["development", /(code|terminal|git|branch|merge|commit|bug(?!-off)|database|docker|kubernetes|api|sdk|developer|programming|function|variable|compile|deploy|command|server|devops|framework|package|npm|regex|binary|refactor|debug)/],
  ["networks", /(wifi|signal|network|globe|world|cloud|router|ethernet|antenna|satellite|connection|internet|dns|share-network|topology|firewall|proxy)/],
  ["communication", /(mail|envelope|message|chat|comment|phone|call|send|bell|notification|inbox|at-sign|mention|speech|microphone|headphone)/],
  ["multimedia", /(play|pause|stop|record|music|audio|video|film|movie|camera|photo|image|mic|speaker|volume|subtitles|clapper|gallery|picture)/],
  ["design", /(palette|brush|paint|pen|pencil|vector|bezier|color|colour|gradient|crop|ruler|layers|magic-wand|typography|font|shape|blur|contrast)/],
  ["devices", /(phone|mobile|smartphone|tablet|laptop|desktop|monitor|watch|tv|keyboard|mouse|printer|battery|plug|usb|hard-drive|sim-card|cpu|chip|device)/],
  ["files", /(file|folder|document|archive|pdf|doc|sheet|notebook|clipboard|paperclip|attachment|book|library)/],
  ["ecommerce", /(cart|bag|shop|store|credit-card|debit-card|wallet|receipt|tag|price|discount|coin|currency|dollar|euro|bitcoin|package|truck|delivery)/],
  ["gaming", /(game|gamepad|joystick|dice|trophy|medal|sword|shield-half|puzzle|ghost|alien|rocket|level|controller|sports-esports|casino|poker|chess|console|dpad|virtual-reality|headset|target|arcade|steering|racing|quest)/],
  ["social", /(share|heart|thumbs|like|follow|social|users|user-group|community|people|person|avatar|profile|handshake|star)/],
  ["states", /(check|close|x-mark|cross|alert|warning|info|question|help|loader|spinner|ban|error|success|circle-check|verified|exclamation)/],
  ["actions", /(plus|minus|add|remove|edit|trash|delete|save|copy|duplicate|search|filter|settings|refresh|reload|upload|download|eye|hide|show|toggle|switch|pin|bookmark|print|export|import|undo|redo|zoom|expand|collapse|drag|sort|sliders)/],
];

function categoryFor(setId, name) {
  if (setId === "simple-icons") return "brands";
  for (const [category, pattern] of CATEGORY_RULES) {
    if (pattern.test(name)) return category;
  }
  return "actions";
}

const sets = [];
const icons = [];

for (const set of SETS) {
  const info = JSON.parse(await readFile(join(process.cwd(), "node_modules", set.package, "info.json"), "utf8"));
  const data = JSON.parse(await readFile(join(process.cwd(), "node_modules", set.package, "icons.json"), "utf8"));
  sets.push({
    id: set.id,
    name: set.name,
    license: info.license?.title ?? "unknown",
    licenseUrl: info.license?.url ?? "",
    author: info.author?.name ?? "",
    icons: Object.keys(data.icons).filter((name) => !data.icons[name].hidden).length,
  });
  for (const [name, icon] of Object.entries(data.icons)) {
    if (icon.hidden) continue;
    icons.push([set.id, name, categoryFor(set.id, name)]);
  }
}

await mkdir(join(process.cwd(), "data"), { recursive: true });
const output = {
  generatedAt: new Date().toISOString().slice(0, 10),
  sets,
  icons,
};
await writeFile(join(process.cwd(), "data", "icons-index.json"), JSON.stringify(output));
console.log(`sets ${sets.length} icons ${icons.length}`);
for (const set of sets) console.log(`${set.id}: ${set.icons} (${set.license})`);
