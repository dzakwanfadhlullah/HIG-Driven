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

const files = await filesUnder(root);
const skillPath = join(root, "SKILL.md");
const skill = await readFile(skillPath, "utf8");
const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
if (!frontmatter) errors.push("SKILL.md: missing YAML frontmatter");
else {
  const keys = [...frontmatter[1].matchAll(/^([a-z_]+):/gm)].map((match) => match[1]);
  if (keys.join(",") !== "name,description") errors.push(`SKILL.md: frontmatter keys must be name,description; got ${keys.join(",")}`);
  if (!/^name: hig-driven$/m.test(frontmatter[1])) errors.push("SKILL.md: name must be hig-driven");
}
if (/\bTODO\b|\[TODO/i.test(skill)) errors.push("SKILL.md: TODO placeholder remains");
if (skill.split(/\r?\n/).length > 500) errors.push("SKILL.md: exceeds 500 lines");

for (const file of files.filter((path) => path.endsWith(".md"))) {
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)) {
    const target = resolve(dirname(file), match[1]);
    if (!existsSync(target)) errors.push(`${file}: missing reference ${match[1]}`);
  }
  if (text.includes("�")) errors.push(`${file}: contains Unicode replacement character`);
}

const openai = await readFile(join(root, "agents", "openai.yaml"), "utf8");
if (!openai.includes('display_name: "HIG Driven"')) errors.push("openai.yaml: display_name mismatch");
if (!openai.includes("$hig-driven")) errors.push("openai.yaml: default_prompt must mention $hig-driven");

// Guard against accidentally publishing long verbatim passages from the research corpus.
const referenceText = (await Promise.all(files.filter((path) => path.includes("references") && path.endsWith(".md")).map((path) => readFile(path, "utf8")))).join("\n");
const normalizedReferences = referenceText.toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const referenceTokens = normalizedReferences.split(/\s+/);
const corpusFiles = existsSync(resolve("corpus")) ? (await filesUnder(resolve("corpus"))).filter((path) => path.endsWith(".md")) : [];
if (corpusFiles.length) {
  const corpus = (await Promise.all(corpusFiles.map((path) => readFile(path, "utf8")))).join("\n").toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^a-z0-9]+/g, " ");
  const windowSize = 24;
  for (let index = 0; index <= referenceTokens.length - windowSize; index += 1) {
    const phrase = referenceTokens.slice(index, index + windowSize).join(" ");
    if (corpus.includes(phrase)) {
      errors.push(`references: possible ${windowSize}-word verbatim passage: “${phrase}”`);
      break;
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Verified HIG Driven: ${files.length} files, ${files.filter((path) => path.endsWith(".md")).length - 1} references, valid routing and provenance guard.`);
