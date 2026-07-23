import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const manifest = JSON.parse(await readFile(resolve("maintainer/evals/cases.json"), "utf8"));
const errors = [];
const ids = new Set();
const modes = new Set(["Guide", "Build", "Audit"]);
if (manifest.cases.length < 12) errors.push("evals: expected at least 12 forward-test cases");
if (manifest.rubric.length < 5) errors.push("evals: rubric is too small");
for (const item of manifest.cases) {
  if (ids.has(item.id)) errors.push(`evals: duplicate case ${item.id}`);
  ids.add(item.id);
  if (!modes.has(item.mode)) errors.push(`evals: invalid mode ${item.mode} for ${item.id}`);
  if (!item.prompt || !item.refs?.length) errors.push(`evals: incomplete case ${item.id}`);
  if (item.fixture && !existsSync(resolve(item.fixture))) errors.push(`evals: missing fixture ${item.fixture}`);
  for (const reference of item.refs) if (!existsSync(resolve("skills/hig-driven/references", reference))) errors.push(`evals: missing reference ${reference} for ${item.id}`);
}

const fixture = await readFile(resolve("tests/fixtures/broken-web/index.html"), "utf8");
const expected = JSON.parse(await readFile(resolve("tests/fixtures/broken-web/expected.json"), "utf8"));
const placeholderLinks = (fixture.match(/href=["']#["']/g) || []).length;
const fragments = [...fixture.matchAll(/href=["']#([^"']+)["']/g)].map((match) => match[1]);
const idsInMarkup = new Set([...fixture.matchAll(/id=["']([^"']+)["']/g)].map((match) => match[1]));
const missingFragments = fragments.filter((fragment) => !idsInMarkup.has(fragment));
const inertButtons = [...fixture.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)].filter((match) => !/\bonclick=|data-action=|type=["']submit["']/i.test(match[0])).length;
if (placeholderLinks !== expected.placeholder_links) errors.push("fixture: placeholder link regression changed");
if (JSON.stringify(missingFragments) !== JSON.stringify(expected.missing_fragments)) errors.push("fixture: missing fragment regression changed");
if (inertButtons !== expected.inert_buttons) errors.push("fixture: inert button regression changed");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Verified ${manifest.cases.length} forward-test cases, ${manifest.rubric.length} rubric rules, and broken-interface regression fixture.`);
