import { mkdir, readFile, writeFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile("corpus/manifest.json", "utf8"));

const core = new Set([
  "design-principles", "getting-started", "foundations", "layout", "typography",
  "color", "materials", "accessibility", "inclusion", "motion", "feedback",
  "writing", "privacy", "navigation-and-search", "focus-and-selection", "inputs",
]);

const navigation = new Set([
  "navigation-and-search", "tab-bars", "sidebars", "navigation-bars", "toolbars",
  "search-fields", "searching", "split-views", "menus", "context-menus",
  "dock-menus", "the-menu-bar", "page-controls", "tab-views", "windows",
]);

const interaction = new Set([
  "buttons", "controls", "toggles", "sliders", "segmented-controls", "steppers",
  "pickers", "text-fields", "text-views", "token-fields", "lists-and-tables",
  "collections", "outline-views", "sheets", "alerts", "action-sheets", "popovers",
  "modality", "drag-and-drop", "undo-and-redo", "entering-data", "loading",
  "progress-indicators", "notifications", "managing-notifications", "onboarding",
  "settings", "offering-help", "ratings-and-reviews", "launching", "file-management",
]);

const visual = new Set([
  "app-icons", "branding", "icons", "images", "image-views", "image-wells",
  "sf-symbols", "dark-mode", "labels", "charts", "charting-data", "gauges",
  "activity-rings", "rating-indicators", "scroll-views", "web-views",
]);

const platformPattern = /^(designing-for-|action-button$|always-on$|apple-pencil|camera-control$|digital-crown$|eyes$|game-controls$|gestures$|gyro|keyboards$|nearby-interactions$|pointing-devices$|remotes$|siri$|spatial-|top-shelf$|virtual-keyboards$|voiceover$|watch-faces$|widgets$|workouts$|immersive-experiences$)/;
const technologyPattern = /^(airplay|app-clips|app-shortcuts|apple-pay|augmented-reality|carekit|carplay|game-center|generative-ai|healthkit|homekit|icloud|id-verifier|imessage|in-app-purchase|live-|machine-learning|mac-catalyst|maps|nfc|photo-editing|researchkit|shazamkit|shareplay|sign-in-with-apple|tap-to-pay|wallet)/;

function slugFromDocument(doc) {
  const output = doc.output.replaceAll("\\", "/");
  return output.slice(output.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

function classify(doc) {
  const slug = slugFromDocument(doc);
  const sourcePath = new URL(doc.source).pathname;

  if (sourcePath === "/news") {
    return { category: "noise", disposition: "exclude", target: null, reason: "Broad news listing; not durable design guidance." };
  }
  if (sourcePath === "/videos/design") {
    return { category: "catalog", disposition: "exclude", target: null, reason: "Video catalog duplicates linked sessions and adds navigation noise." };
  }
  if (["/design/resources", "/fonts", "/sf-symbols", "/icon-composer"].includes(sourcePath)) {
    return { category: "tool-catalog", disposition: "index", target: "source-index.md", reason: "Useful official tool link, but not a reasoning reference." };
  }
  if (sourcePath === "/design/awards") {
    return { category: "examples", disposition: "support", target: "core-principles.md", reason: "Use as inspiration and evidence, not as a normative rule set." };
  }
  if (sourcePath.startsWith("/videos/play/")) {
    const targets = sourcePath.includes("10140") ? "content-ux-writing.md"
      : sourcePath.includes("10275") ? "accessibility-inclusion.md"
      : sourcePath.includes("219") ? "visual-design.md"
      : sourcePath.includes("10115") ? "apple-platforms.md"
      : "core-principles.md";
    return { category: "design-session", disposition: "core", target: targets, reason: "Long-form official design rationale and worked examples." };
  }
  if (sourcePath.startsWith("/documentation/") || sourcePath.startsWith("/tutorials/")) {
    return { category: "implementation-root", disposition: "index", target: "source-index.md", reason: "API/tutorial entry point; the skill is design guidance, not a complete API reference." };
  }
  if (core.has(slug)) {
    const target = slug === "writing" ? "content-ux-writing.md"
      : ["accessibility", "inclusion", "privacy"].includes(slug) ? "accessibility-inclusion.md"
      : ["motion", "feedback"].includes(slug) ? "motion-feedback.md"
      : ["layout", "typography", "color", "materials"].includes(slug) ? "visual-design.md"
      : slug.includes("navigation") || slug === "focus-and-selection" || slug === "inputs" ? "navigation-components.md"
      : "core-principles.md";
    return { category: "foundation", disposition: "core", target, reason: "Cross-cutting guidance used in every mode." };
  }
  if (navigation.has(slug)) {
    return { category: "navigation", disposition: "support", target: "navigation-components.md", reason: "Use when selecting or auditing navigation and wayfinding patterns." };
  }
  if (interaction.has(slug)) {
    return { category: "interaction", disposition: "support", target: "navigation-components.md", reason: "Use for component semantics, states, feedback, and task flows." };
  }
  if (visual.has(slug)) {
    return { category: "visual", disposition: "support", target: "visual-design.md", reason: "Use for hierarchy, representation, appearance, and data display." };
  }
  if (platformPattern.test(slug)) {
    return { category: "apple-platform", disposition: "conditional", target: "apple-platforms.md", reason: "Load only for the relevant Apple platform or input modality." };
  }
  if (technologyPattern.test(slug)) {
    return { category: "apple-technology", disposition: "conditional", target: "apple-platforms.md", reason: "Niche integration guidance; exclude from general web design context." };
  }
  if (["components", "content", "layout-and-organization", "menus-and-actions", "patterns", "presentation", "selection-and-input", "status", "system-experiences", "technologies", "design__human-interface-guidelines"].includes(slug)) {
    return { category: "taxonomy", disposition: "exclude", target: null, reason: "Topic index; detailed child pages contain the durable guidance." };
  }
  return { category: "specialized", disposition: "conditional", target: "apple-platforms.md", reason: "Retain in maintainer corpus; load only when the feature matches the request." };
}

const entries = [];
for (const doc of manifest.documents) {
  const markdown = await readFile(doc.output, "utf8");
  const classification = classify(doc);
  entries.push({
    title: doc.title,
    source: doc.source,
    local_file: doc.output,
    extractor: doc.extractor,
    bytes: doc.bytes,
    words: markdown.split(/\s+/).filter(Boolean).length,
    headings: (markdown.match(/^#{1,6} /gm) || []).length,
    guideline_paragraphs: (markdown.match(/^\*\*[^*]+\*\*/gm) || []).length,
    ...classification,
  });
}

const totals = {};
for (const entry of entries) {
  const key = `${entry.disposition}:${entry.category}`;
  totals[key] = (totals[key] || 0) + 1;
}

const ledger = {
  generated_at: new Date().toISOString(),
  source_manifest: "corpus/manifest.json",
  reviewed_documents: entries.length,
  classification_totals: Object.fromEntries(Object.entries(totals).sort()),
  entries,
};

await mkdir("maintainer", { recursive: true });
await writeFile("maintainer/curation.json", JSON.stringify(ledger, null, 2) + "\n", "utf8");

const summary = [
  "# HIG Driven corpus curation",
  "",
  `Reviewed: ${entries.length} documents`,
  "",
  "| Disposition and category | Documents |",
  "| --- | ---: |",
  ...Object.entries(ledger.classification_totals).map(([key, count]) => `| ${key} | ${count} |`),
  "",
  "## Excluded from skill reasoning",
  "",
  ...entries.filter((entry) => entry.disposition === "exclude").map((entry) => `- ${entry.title} — ${entry.reason}`),
  "",
  "## Core inputs",
  "",
  ...entries.filter((entry) => entry.disposition === "core").map((entry) => `- [${entry.title}](${entry.source}) → ${entry.target}`),
  "",
];
await writeFile("maintainer/curation-summary.md", summary.join("\n"), "utf8");

console.log(JSON.stringify({ reviewed: entries.length, totals: ledger.classification_totals }, null, 2));
