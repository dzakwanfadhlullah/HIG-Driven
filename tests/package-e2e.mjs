import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const node = process.execPath;
const npm = process.platform === "win32"
  ? join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js")
  : "npm";
const temp = await mkdtemp(join(tmpdir(), "hig-driven-e2e-"));
try {
  const runNpm = (args, options = {}) => process.platform === "win32"
    ? execFileSync(node, [npm, ...args], options)
    : execFileSync(npm, args, options);
  const packed = JSON.parse(runNpm(["pack", "--json", "--ignore-scripts", "--pack-destination", temp], { encoding: "utf8" }))[0];
  const tarball = join(temp, packed.filename);
  const installRoot = join(temp, "consumer");
  runNpm(["install", "--ignore-scripts", "--prefix", installRoot, tarball], { stdio: "pipe" });
  const cli = join(installRoot, "node_modules", "hig-driven", "bin", "hig-driven.mjs");
  const target = join(temp, "active-skills");
  execFileSync(node, [cli, "install", "--target", target, "--force"], { stdio: "pipe" });
  const output = execFileSync(node, [cli, "doctor", "--installed", "--target", target], { encoding: "utf8" });
  if (!output.includes("Installed skill matches bundle")) throw new Error("installed skill digest was not verified");
  const installedSkill = await readFile(join(target, "hig-driven", "SKILL.md"), "utf8");
  if (!installedSkill.includes("name: hig-driven")) throw new Error("installed SKILL.md missing");
  console.log("Verified npm pack → consumer install → skill install → installed doctor E2E.");
} finally {
  await rm(temp, { recursive: true, force: true });
}
