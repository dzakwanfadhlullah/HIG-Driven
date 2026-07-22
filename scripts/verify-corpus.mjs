import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile("corpus/manifest.json", "utf8"));
const errors = [];
for (const doc of manifest.documents) {
  try {
    const text = await readFile(doc.output, "utf8");
    const hash = createHash("sha256").update(text).digest("hex");
    if (hash !== doc.sha256) errors.push(`${doc.output}: SHA-256 mismatch`);
    if (text.length < 100) errors.push(`${doc.output}: content too short`);
    if (!text.includes(`source: ${JSON.stringify(doc.source)}`)) errors.push(`${doc.output}: source metadata missing`);
  } catch (error) {
    errors.push(`${doc.output}: ${error.message}`);
  }
}
if (manifest.failure_count) errors.push(`${manifest.failure_count} source fetch failures remain`);
if (manifest.hig_page_count < 50) errors.push(`HIG crawl suspiciously small: ${manifest.hig_page_count}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Verified ${manifest.document_count} documents (${manifest.hig_page_count} HIG), all hashes and source metadata valid.`);
