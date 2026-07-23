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

const ai = new Set(["generative-ai", "machine-learning"]);
const accounts = new Set([
  "managing-accounts", "apple-pay", "in-app-purchase", "sign-in-with-apple",
  "tap-to-pay-on-iphone", "wallet", "id-verifier",
]);
const input = new Set([
  "action-button", "apple-pencil-and-scribble", "camera-control", "digital-crown",
  "eyes", "game-controls", "gestures", "gyro-and-accelerometer", "keyboards",
  "nearby-interactions", "pointing-devices", "remotes", "siri", "virtual-keyboards",
  "voiceover", "spatial-interactions",
]);
const systemSurfaces = new Set([
  "always-on", "app-clips", "app-shortcuts", "complications", "home-screen-quick-actions",
  "live-activities", "snippets", "top-shelf", "watch-faces", "widgets",
]);
const collaboration = new Set(["collaboration-and-sharing", "shareplay", "icloud", "imessage-apps-and-stickers"]);
const mediaSpatial = new Set([
  "airplay", "augmented-reality", "immersive-experiences", "live-photos", "live-viewing-apps",
  "maps", "photo-editing", "playing-audio", "playing-haptics", "playing-video", "spatial-layout",
]);
const sensitive = new Set([
  "carekit", "carplay", "game-center", "healthkit", "homekit", "nfc", "nearby-interactions",
  "researchkit", "shazamkit",
]);
const specialized = new Set([
  "activity-views", "boxes", "color-wells", "column-views", "combo-boxes", "components__layout-and-organization__tab-views",
  "components__presentation__page-controls", "components__system-experiences__complications", "digit-entry-views",
  "disclosure-controls", "edit-menus", "going-full-screen", "lockups", "managing-accounts", "multitasking",
  "ornaments", "panels", "path-controls", "pop-up-buttons", "printing", "pull-down-buttons", "right-to-left",
  "status-bars", "toolbars",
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
  if (ai.has(slug)) {
    return { category: "intelligent-feature", disposition: "conditional", target: "ai-intelligent-features.md", reason: "Load for generative, predictive, recommendation, or automated behavior." };
  }
  if (accounts.has(slug)) {
    return { category: "trust-and-commerce", disposition: "conditional", target: "accounts-commerce-trust.md", reason: "Load for identity, account lifecycle, purchase, payment, or wallet flows." };
  }
  if (collaboration.has(slug)) {
    return { category: "collaboration", disposition: "conditional", target: "collaboration-sharing.md", reason: "Load for shared state, participants, invitations, or synchronized activity." };
  }
  if (systemSurfaces.has(slug)) {
    return { category: "system-surface", disposition: "conditional", target: "system-surfaces.md", reason: "Load for glanceable, interruptive, temporary, or system-hosted surfaces." };
  }
  if (mediaSpatial.has(slug)) {
    return { category: "media-spatial", disposition: "conditional", target: "media-spatial.md", reason: "Load for playback, capture, AR, immersive, or spatial experiences." };
  }
  if (sensitive.has(slug)) {
    return { category: "sensitive-domain", disposition: "conditional", target: "sensitive-domains.md", reason: "Load for health, research, home, location, identity, or safety-sensitive integrations." };
  }
  if (input.has(slug)) {
    return { category: "input-adaptation", disposition: "conditional", target: "input-and-adaptation.md", reason: "Load for specialized, alternate, or multi-modal input." };
  }
  if (specialized.has(slug)) {
    return { category: "specialized-component", disposition: "conditional", target: "specialized-components.md", reason: "Load for less-common controls, panels, status, or data display patterns." };
  }
  if (platformPattern.test(slug)) {
    const target = ["designing-for-ios", "designing-for-ipados", "designing-for-macos"].includes(slug)
      ? "platform-touch-desktop.md"
      : ["designing-for-watchos", "designing-for-tvos", "designing-for-visionos"].includes(slug)
        ? "platform-wearable-spatial.md"
        : "apple-platforms.md";
    return { category: "apple-platform", disposition: "conditional", target, reason: "Load only for the relevant Apple platform or input modality." };
  }
  if (technologyPattern.test(slug)) {
    return { category: "apple-technology", disposition: "conditional", target: "apple-platforms.md", reason: "Niche integration guidance; exclude from general web design context." };
  }
  if (["components", "content", "layout-and-organization", "menus-and-actions", "patterns", "presentation", "selection-and-input", "status", "system-experiences", "technologies", "design__human-interface-guidelines"].includes(slug)) {
    return { category: "taxonomy", disposition: "exclude", target: null, reason: "Topic index; detailed child pages contain the durable guidance." };
  }
  return { category: "specialized", disposition: "conditional", target: "specialized-components.md", reason: "Retain in maintainer corpus; load only when the feature matches the request." };
}

const entries = [];
for (const doc of manifest.documents) {
  const markdown = await readFile(doc.output, "utf8");
  const classification = classify(doc);
  const headings = [...markdown.matchAll(/^#{1,6} (.+)$/gm)].map((match) => match[1].trim());
  const metadata = Object.fromEntries([...markdown.matchAll(/^([a-z_]+):\s*"([^"]*)"$/gm)].map((match) => [match[1], match[2]]));
  entries.push({
    title: doc.title,
    source: doc.source,
    local_file: doc.output,
    extractor: doc.extractor,
    bytes: doc.bytes,
    words: markdown.split(/\s+/).filter(Boolean).length,
    headings: (markdown.match(/^#{1,6} /gm) || []).length,
    guideline_paragraphs: (markdown.match(/^\*\*[^*]+\*\*/gm) || []).length,
    source_sha256: doc.sha256 || null,
    fetched_at: metadata.fetched_at || null,
    last_modified: metadata.last_modified || null,
    source_headings: headings.slice(0, 16),
    ...classification,
  });
}

const totals = {};
for (const entry of entries) {
  const key = `${entry.disposition}:${entry.category}`;
  totals[key] = (totals[key] || 0) + 1;
}

const ledger = {
  generated_at: manifest.generated_at,
  source_manifest: "corpus/manifest.json",
  reviewed_documents: entries.length,
  classification_totals: Object.fromEntries(Object.entries(totals).sort()),
  entries,
};

const previousPath = "maintainer/curation.json";
let previous = null;
try { previous = JSON.parse(await readFile(previousPath, "utf8")); } catch { /* first generation */ }
const previousBySource = new Map((previous?.entries || []).map((entry) => [entry.source, entry]));
const changes = entries
  .map((entry) => {
    const prior = previousBySource.get(entry.source);
    if (!prior || prior.source_sha256 === entry.source_sha256) return null;
    return { source: entry.source, title: entry.title, previous_sha256: prior.source_sha256, source_sha256: entry.source_sha256, previous_target: prior.target, target: entry.target };
  })
  .filter(Boolean);
ledger.source_changes = changes;
ledger.coverage = Object.fromEntries([...new Set(entries.map((entry) => entry.target).filter(Boolean))].sort().map((target) => {
  const targetEntries = entries.filter((entry) => entry.target === target);
  return [target, {
    documents: targetEntries.length,
    words: targetEntries.reduce((total, entry) => total + entry.words, 0),
    sources: targetEntries.map((entry) => entry.source),
  }];
}));

await mkdir("maintainer", { recursive: true });
await writeFile("maintainer/curation.json", JSON.stringify(ledger, null, 2) + "\n", "utf8");

const coverage = [
  "# HIG Driven source coverage",
  "",
  `Generated from ${entries.length} scraped documents at ${ledger.generated_at}.`,
  "Each source is mapped to the smallest runtime reference intended to receive its distilled guidance.",
  "",
  "| Runtime reference | Sources | Corpus words |",
  "| --- | ---: | ---: |",
  ...Object.entries(ledger.coverage).map(([target, value]) => `| [${target}](../skills/hig-driven/references/${target}) | ${value.documents} | ${value.words.toLocaleString()} |`),
  "",
  "## Traceability",
  "",
  "Each ledger entry records its source URL, local corpus file, content hash, extraction metadata, and representative headings. Review the affected runtime reference whenever a source hash changes.",
  "",
  "## Source changes since previous curation",
  "",
  ...(changes.length ? changes.map((change) => `- ${change.title}: ${change.previous_target || "unassigned"} → ${change.target || "excluded"}`) : ["- No source content changes detected."]),
  "",
];
await writeFile("maintainer/source-coverage.md", coverage.join("\n"), "utf8");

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
