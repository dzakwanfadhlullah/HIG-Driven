import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

async function filesUnder(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await filesUnder(path));
    else result.push(path);
  }
  return result;
}

const root = resolve("skills/hig-driven/references");
const files = (await filesUnder(root)).filter((file) => file.endsWith(".md"));
const urls = new Set();
for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(/https?:\/\/[^\s)>'"]+/g)) urls.add(match[0].replace(/[.,;:]+$/, ""));
}

const failures = [];
const unreachable = [];
const queue = [...urls];
const workers = Array.from({ length: Math.min(8, queue.length) }, async () => {
  while (queue.length) {
    const url = queue.shift();
    try {
      let response = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(12000) });
      if ([403, 405, 501].includes(response.status)) {
        response = await fetch(url, { method: "GET", headers: { range: "bytes=0-0" }, redirect: "follow", signal: AbortSignal.timeout(12000) });
      }
      if (!response.ok) failures.push({ url, status: response.status, final_url: response.url });
    } catch (error) {
      unreachable.push({ url, error: error.message });
    }
  }
});
await Promise.all(workers);
if (failures.length || unreachable.length) {
  const report = { checked: urls.size, failures, unreachable };
  if (failures.length || process.argv.includes("--strict")) {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }
  console.warn(JSON.stringify(report, null, 2));
  console.warn("Network errors are warnings by default. Re-run with --strict in a networked maintainer environment.");
}
if (failures.length) {
  console.error(JSON.stringify({ checked: urls.size, failures }, null, 2));
  process.exit(1);
}
console.log(`Checked ${urls.size} official source links (${failures.length} HTTP failures, ${unreachable.length} network warnings).`);
