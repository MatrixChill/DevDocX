import { writeFile } from "node:fs/promises";

const headers = { "user-agent": "DevDocX-0.36-source-check" };
const signal = AbortSignal.timeout(20000);
const out = {};

for (const [key, url] of [
  ["dapper", "https://api.nuget.org/v3-flatcontainer/dapper/index.json"],
  ["guava", "https://repo1.maven.org/maven2/com/google/guava/guava/maven-metadata.xml"],
  ["alamofire", "https://api.github.com/repos/Alamofire/Alamofire/releases/latest"],
  ["fastapi", "https://pypi.org/pypi/fastapi/json"],
]) {
  try {
    const response = await fetch(url, { headers, signal });
    out[key] = { status: response.status, body: await response.text() };
  } catch (error) {
    out[key] = { error: String(error) };
  }
}

const dapper = out.dapper.body ? JSON.parse(out.dapper.body).versions.filter((v) => !v.includes("-")).at(-1) : null;
const guava = out.guava.body?.match(/<release>([^<]+)<\/release>/)?.[1] ?? null;
const alamofire = out.alamofire.body ? JSON.parse(out.alamofire.body).tag_name : null;
const fastapi = out.fastapi.body ? JSON.parse(out.fastapi.body).info : null;
const summary = { dapper, guava, alamofire, fastapi: fastapi ? { version: fastapi.version, license: fastapi.license, classifiers: fastapi.classifiers?.slice(0, 5) } : null };
await writeFile("artifacts/036/extra.json", JSON.stringify(summary, null, 2));
console.log(summary);
