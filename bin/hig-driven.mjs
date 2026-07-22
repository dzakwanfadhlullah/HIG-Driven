#!/usr/bin/env node

import { cp, mkdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const bundledSkill = join(packageRoot, "skills", "hig-driven");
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

async function validateSkill(directory) {
  const required = ["SKILL.md", join("agents", "openai.yaml"), join("references", "core-principles.md"), join("references", "audit-playbook.md")];
  for (const relative of required) {
    if (!existsSync(join(directory, relative))) throw new Error(`Invalid skill bundle: missing ${relative}`);
  }
  const skill = await readFile(join(directory, "SKILL.md"), "utf8");
  if (!/^name: hig-driven$/m.test(skill) || /\bTODO\b/.test(skill)) throw new Error("Invalid HIG Driven SKILL.md");
}

async function install() {
  await validateSkill(bundledSkill);
  const skillsRoot = resolve(option("--target") || defaultSkillsRoot());
  const destination = join(skillsRoot, "hig-driven");
  if (destination === skillsRoot || destination === resolve(destination, "..")) throw new Error("Unsafe install destination");
  if (existsSync(destination)) {
    if (!args.includes("--force")) throw new Error(`${destination} already exists. Re-run with --force to replace this skill only.`);
    await rm(destination, { recursive: true, force: true });
  }
  await mkdir(skillsRoot, { recursive: true });
  await cp(bundledSkill, destination, { recursive: true });
  await validateSkill(destination);
  console.log(`Installed HIG Driven to ${destination}`);
}

async function doctor() {
  await validateSkill(bundledSkill);
  const references = join(bundledSkill, "references");
  console.log(`HIG Driven bundle is healthy: ${bundledSkill}`);
  console.log(`References: ${references}`);
}

function help() {
  console.log(`HIG Driven\n\nCommands:\n  hig-driven install [--target <skills-directory>] [--force]\n  hig-driven doctor\n  hig-driven path`);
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
