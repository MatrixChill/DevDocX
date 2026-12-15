import { NextResponse } from "next/server";
import { ICON_SET_BY_ID, isIconSet, type IconSetId } from "@/lib/icon-sets";
import { lookupIcon } from "@/lib/icons";
import { sanitizeIconBody } from "@/lib/icon-svg";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

type IconifyIcon = { body: string; width?: number; height?: number; left?: number; top?: number };
type IconifyFile = {
  width?: number;
  height?: number;
  icons: Record<string, IconifyIcon>;
};

const loaders: Record<IconSetId, () => Promise<{ default?: IconifyFile } & IconifyFile>> = {
  lucide: () => import("@iconify-json/lucide/icons.json"),
  ph: () => import("@iconify-json/ph/icons.json"),
  tabler: () => import("@iconify-json/tabler/icons.json"),
  iconoir: () => import("@iconify-json/iconoir/icons.json"),
  heroicons: () => import("@iconify-json/heroicons/icons.json"),
  "material-symbols": () => import("@iconify-json/material-symbols/icons.json"),
  ri: () => import("@iconify-json/ri/icons.json"),
  bi: () => import("@iconify-json/bi/icons.json"),
  "simple-icons": () => import("@iconify-json/simple-icons/icons.json"),
};

const cache = new Map<IconSetId, IconifyFile>();

async function loadSet(set: IconSetId): Promise<IconifyFile> {
  const cached = cache.get(set);
  if (cached) return cached;
  const mod = await loaders[set]();
  const data = (mod.default ?? mod) as IconifyFile;
  cache.set(set, data);
  return data;
}

/**
 * Allow-list first, then drop stroke width so the studio slider controls it.
 * The sanitiser returns null for any body with active or unknown markup.
 */
function safeBody(body: string): string | null {
  const clean = sanitizeIconBody(body);
  return clean === null ? null : clean.replace(/\sstroke-width="[^"]*"/g, "");
}

export async function GET(request: Request) {
  // The icon sets are large JSON modules; bound the cache-miss work per client.
  const limited = rateLimit(`icons:${clientKey(request)}`, 600, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Rate limit reached." },
      { status: 429, headers: { "retry-after": String(Math.ceil((limited.resetAt - Date.now()) / 1000)) } },
    );
  }
  const url = new URL(request.url);
  const set = url.searchParams.get("set") ?? "";
  const name = url.searchParams.get("name") ?? "";

  if (!isIconSet(set) || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    return NextResponse.json({ error: "Unknown icon." }, { status: 400 });
  }
  const entry = lookupIcon(set, name);
  if (!entry) return NextResponse.json({ error: "Unknown icon." }, { status: 404 });

  let file: IconifyFile;
  try {
    file = await loadSet(set);
  } catch {
    return NextResponse.json({ error: "Icon set unavailable." }, { status: 503 });
  }

  const icon = file.icons[name];
  if (!icon) return NextResponse.json({ error: "Unknown icon." }, { status: 404 });
  const body = safeBody(icon.body);
  if (!body) return NextResponse.json({ error: "Icon body rejected." }, { status: 422 });

  const width = icon.width ?? file.width ?? 24;
  const height = icon.height ?? file.height ?? 24;
  const meta = ICON_SET_BY_ID.get(set)!;

  return NextResponse.json(
    {
      set,
      name,
      body,
      width,
      height,
      viewBox: `${icon.left ?? 0} ${icon.top ?? 0} ${width} ${height}`,
      stroke: /stroke="currentColor"/.test(body),
      license: meta.license,
      licenseUrl: meta.licenseUrl,
      sourceUrl: meta.sourceUrl,
      setName: meta.name,
    },
    {
      headers: {
        // The package version pins the file, so the response is immutable.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    },
  );
}
