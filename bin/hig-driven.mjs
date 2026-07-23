#!/usr/bin/env node

import { cp, mkdir, readFile, readdir, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const bundledSkill = join(packageRoot, "skills", "hig-driven");
const packageJson = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));
const args = process.argv.slice(2);
const command = args[0] || "help";

function option(name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : null;
}

function defaultSkillsRoot() {
  const codexHome = process.env.CODEX_HOME;
  if (codexHome) return join(codexHome, "skills");
  const profile = process.env.USERPROFILE || process.env.HOME;
  if (!profile) throw new Error("Cannot determine the user profile. Pass --target <skills-directory>.");
  return join(profile, ".codex", "skills");
}

async function filesUnder(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await filesUnder(path));
    else result.push(path);
  }
  return result.sort();
}

function digest(entries) {
  const hash = createHash("sha256");
  for (const entry of entries) hash.update(entry.relative).update("\0").update(entry.content).update("\0");
  return hash.digest("hex");
}

async function validateSkill(directory) {
  const required = [
    "SKILL.md",
    join("agents", "openai.yaml"),
    join("references", "core-principles.md"),
    join("references", "audit-playbook.md"),
    join("references", "verification-protocol.md"),
  ];
  for (const relative of required) if (!existsSync(join(directory, relative))) throw new Error(`Invalid skill bundle: missing ${relative}`);
  const files = await filesUnder(directory);
  const markdown = files.filter((file) => file.endsWith(".md"));
  const skillPath = join(directory, "SKILL.md");
  const skill = await readFile(skillPath, "utf8");
  if (!/^name: hig-driven$/m.test(skill) || /\bTODO\b/i.test(skill)) throw new Error("Invalid HIG Driven SKILL.md metadata or TODO placeholder");
  const routed = new Set([...skill.matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)].map((match) => resolve(dirname(skillPath), match[1])));
  for (const reference of markdown.filter((file) => file.includes(`${join("references", "")}`))) {
    if (!routed.has(resolve(reference))) throw new Error(`Invalid skill bundle: orphan reference ${reference}`);
  }
  for (const file of markdown) {
    const text = await readFile(file, "utf8");
    if (text.includes("\uFFFD")) throw new Error(`Invalid skill bundle: Unicode replacement character in ${file}`);
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)) {
      if (!existsSync(resolve(dirname(file), match[1]))) throw new Error(`Invalid skill bundle: missing ${match[1]} from ${file}`);
    }
  }
  const entries = await Promise.all(files.map(async (file) => ({ relative: file.slice(directory.length + 1).replaceAll("\\", "/"), content: await readFile(file) })));
  return { digest: digest(entries), references: markdown.filter((file) => file.includes(`${join("references", "")}`)).length };
}

async function install() {
  const bundle = await validateSkill(bundledSkill);
  const skillsRoot = resolve(option("--target") || defaultSkillsRoot());
  const destination = join(skillsRoot, "hig-driven");
  if (destination === skillsRoot || destination === resolve(destination, "..")) throw new Error("Unsafe install destination");
  if (existsSync(destination)) {
    if (!args.includes("--force")) throw new Error(`${destination} already exists. Re-run with --force to replace this skill only.`);
    await rm(destination, { recursive: true, force: true });
  }
  await mkdir(skillsRoot, { recursive: true });
  await cp(bundledSkill, destination, { recursive: true });
  const installed = await validateSkill(destination);
  if (installed.digest !== bundle.digest) throw new Error("Installed skill digest differs from bundled skill");
  console.log(`Installed HIG Driven v${packageJson.version} to ${destination}`);
  console.log(`Verified ${installed.references} references; digest ${installed.digest.slice(0, 12)}`);
}

async function doctor() {
  const bundle = await validateSkill(bundledSkill);
  console.log(`HIG Driven bundle is healthy: ${bundledSkill}`);
  console.log(`Version: ${packageJson.version}`);
  console.log(`References: ${bundle.references}`);
  console.log(`Digest: ${bundle.digest}`);
  if (args.includes("--installed")) {
    const destination = join(resolve(option("--target") || defaultSkillsRoot()), "hig-driven");
    if (!existsSync(destination)) throw new Error(`Installed skill not found: ${destination}`);
    const installed = await validateSkill(destination);
    if (installed.digest !== bundle.digest) throw new Error(`Installed skill drift detected: ${destination}`);
    console.log(`Installed skill matches bundle: ${destination}`);
  }
}

function help() {
  console.log(`HIG Driven v${packageJson.version}\n\nCommands:\n  hig-driven install [--target <skills-directory>] [--force]\n  hig-driven doctor [--installed] [--target <skills-directory>]\n  hig-driven path`);
}

try {
  if (command === "install") await install();
  else if (command === "doctor") await doctor();
  else if (command === "path") console.log(bundledSkill);
  else if (command === "help" || command === "--help" || command === "-h") help();
  else throw new Error(`Unknown command: ${command}`);
} catch (error) {
  console.error(`hig-driven: ${error.message}`);
  process.exit(1);
}
