import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve("skills/hig-driven");
const errors = [];

async function filesUnder(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await filesUnder(path));
    else result.push(path);
  }
  return result;
}

function internalMarkdownLinks(text) {
  return [...text.matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)].map((match) => match[1]);
}

const files = await filesUnder(root);
const markdownFiles = files.filter((path) => path.endsWith(".md"));
const referencesDirectory = join(root, "references");
const referenceFiles = markdownFiles.filter((path) => path.startsWith(referencesDirectory + "\\") || path.startsWith(referencesDirectory + "/"));
const skillPath = join(root, "SKILL.md");
const skill = await readFile(skillPath, "utf8");
const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
if (!frontmatter) errors.push("SKILL.md: missing YAML frontmatter");
else {
  const keys = [...frontmatter[1].matchAll(/^([a-z_]+):/gm)].map((match) => match[1]);
  if (keys.join(",") !== "name,description") errors.push(`SKILL.md: frontmatter keys must be name,description; got ${keys.join(",")}`);
  if (!/^name: hig-driven$/m.test(frontmatter[1])) errors.push("SKILL.md: name must be hig-driven");
  const description = frontmatter[1].match(/^description:\s*(.+)$/m)?.[1] || "";
  if (description.length < 120) errors.push("SKILL.md: description should include concrete trigger contexts");
}
if (/\bTODO\b|\[TODO/i.test(skill)) errors.push("SKILL.md: TODO placeholder remains");
if (skill.split(/\r?\n/).length > 500) errors.push("SKILL.md: exceeds 500 lines");

const routedReferences = new Set();
for (const link of internalMarkdownLinks(skill)) {
  const target = resolve(dirname(skillPath), link);
  if (!existsSync(target)) errors.push(`SKILL.md: missing reference ${link}`);
  else routedReferences.add(resolve(target));
}
for (const file of referenceFiles) {
  if (!routedReferences.has(resolve(file))) errors.push(`${file}: orphan reference is not reachable from SKILL.md`);
}

for (const file of markdownFiles) {
  const text = await readFile(file, "utf8");
  for (const link of internalMarkdownLinks(text)) {
    const target = resolve(dirname(file), link);
    if (!existsSync(target)) errors.push(`${file}: missing reference ${link}`);
  }
  if (text.includes("\uFFFD")) errors.push(`${file}: contains Unicode replacement character`);
}

const openai = await readFile(join(root, "agents", "openai.yaml"), "utf8");
if (!openai.includes('display_name: "HIG Driven"')) errors.push("openai.yaml: display_name mismatch");
if (!openai.includes("$hig-driven")) errors.push("openai.yaml: default_prompt must mention $hig-driven");
const shortDescription = openai.match(/short_description:\s*"([^"]+)"/)?.[1] || "";
if (shortDescription.length < 25 || shortDescription.length > 64) errors.push("openai.yaml: short_description must be 25–64 characters");

for (const required of ["Guide output contract", "Build/Refactor execution contract", "Audit output contract", "verification-protocol.md"]) {
  if (!skill.includes(required)) errors.push(`SKILL.md: missing ${required}`);
}

const curationPath = resolve("maintainer/curation.json");
if (existsSync(curationPath)) {
  const curation = JSON.parse(await readFile(curationPath, "utf8"));
  const targetFiles = new Set(referenceFiles.map((file) => file.split(/[\\/]/).pop()));
  for (const entry of curation.entries || []) {
    if (entry.target && !targetFiles.has(entry.target)) errors.push(`curation: missing target ${entry.target} for ${entry.title}`);
    if (!entry.source || !entry.local_file || !entry.source_sha256) errors.push(`curation: incomplete provenance for ${entry.title}`);
    if (entry.disposition !== "exclude" && !entry.target) errors.push(`curation: non-excluded source has no target: ${entry.title}`);
  }
  if (!curation.coverage || !existsSync(resolve("maintainer/source-coverage.md"))) errors.push("curation: source coverage report is missing");
}

// Guard against accidentally publishing long verbatim passages from the research corpus.
const referenceText = (await Promise.all(referenceFiles.map((path) => readFile(path, "utf8")))).join("\n");
const normalizedReferences = referenceText.toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const referenceTokens = normalizedReferences.split(/\s+/);
const corpusRoot = resolve("corpus");
const corpusFiles = existsSync(corpusRoot) ? (await filesUnder(corpusRoot)).filter((path) => path.endsWith(".md")) : [];
if (corpusFiles.length) {
  const corpus = (await Promise.all(corpusFiles.map((path) => readFile(path, "utf8")))).join("\n").toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^a-z0-9]+/g, " ");
  const windowSize = 24;
  for (let index = 0; index <= referenceTokens.length - windowSize; index += 1) {
    const phrase = referenceTokens.slice(index, index + windowSize).join(" ");
    if (corpus.includes(phrase)) {
      errors.push(`references: possible ${windowSize}-word verbatim passage: "${phrase}"`);
      break;
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Verified HIG Driven: ${files.length} files, ${referenceFiles.length} references, ${routedReferences.size} routed references, provenance and curation guards passed.`);
