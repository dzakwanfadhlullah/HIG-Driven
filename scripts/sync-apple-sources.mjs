import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import pLimit from "p-limit";
import TurndownService from "turndown";

const ORIGIN = "https://developer.apple.com";
const HIG_PREFIX = "/design/human-interface-guidelines";
const OUT = "corpus";
const CONCURRENCY = Number(process.env.APPLEMD_CONCURRENCY || 8);
const USER_AGENT = "AppleMD-corpus-research/0.1";
const limit = pLimit(CONCURRENCY);

const stats = { requested: 0, ok: 0, failed: 0, bytes: 0 };
const failures = [];

function cleanUrl(value) {
  const url = new URL(value, ORIGIN);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("utm_")) url.searchParams.delete(key);
  }
  if (["developer.apple.com", "www.developer.apple.com"].includes(url.hostname)) {
    url.protocol = "https:";
    url.hostname = "developer.apple.com";
  }
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
  return url.href;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url, accept = "*/*", attempts = 4) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    stats.requested += 1;
    try {
      const response = await fetch(url, {
        headers: { accept, "user-agent": USER_AGENT },
        redirect: "follow",
      });
      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get("retry-after"));
        await sleep(Number.isFinite(retryAfter) ? retryAfter * 1000 : 500 * 2 ** attempt);
        continue;
      }
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      const text = await response.text();
      stats.ok += 1;
      stats.bytes += Buffer.byteLength(text);
      return {
        text,
        status: response.status,
        contentType: response.headers.get("content-type"),
        etag: response.headers.get("etag"),
        lastModified: response.headers.get("last-modified"),
        finalUrl: response.url,
      };
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) await sleep(500 * 2 ** attempt);
    }
  }
  stats.failed += 1;
  throw new Error(`${lastError?.message || "fetch failed"} — ${url}`);
}

async function fetchJson(url) {
  const result = await fetchText(url, "application/json");
  try {
    return { ...result, data: JSON.parse(result.text) };
  } catch {
    throw new Error(`Invalid JSON — ${url}`);
  }
}

function pageUrlToDoccUrl(pageUrl) {
  const page = new URL(pageUrl);
  const path = page.pathname.replace(/\/+$/, "");
  return new URL(`/tutorials/data${path}.json`, ORIGIN).href;
}

function yamlString(value) {
  return JSON.stringify(value ?? null);
}

function resolveReference(identifier, node) {
  const ref = node.references?.[identifier];
  if (!ref) return { title: identifier || "", destination: null, alt: "" };
  return {
    title: ref.title ?? ref.name ?? ref.alt ?? ref.url ?? identifier,
    destination: ref.url ? new URL(ref.url, ORIGIN).href : null,
    alt: ref.alt ?? ref.abstract?.map((x) => x.text || "").join("") ?? "",
  };
}

function escapeMarkdown(value = "") {
  return String(value).replace(/([\\`*_[\]<>])/g, "\\$1");
}

function renderInline(items = [], node) {
  if (!Array.isArray(items)) return String(items ?? "");
  return items.map((item) => {
    if (typeof item === "string") return item;
    if (!item || typeof item !== "object") return "";
    switch (item.type) {
      case "text": return item.text ?? "";
      case "codeVoice": return `\`${String(item.code ?? "").replaceAll("`", "\\`")}\``;
      case "emphasis": return `*${renderInline(item.inlineContent, node)}*`;
      case "strong": return `**${renderInline(item.inlineContent, node)}**`;
      case "strikethrough": return `~~${renderInline(item.inlineContent, node)}~~`;
      case "newTerm": return `**${renderInline(item.inlineContent, node)}**`;
      case "reference": {
        const ref = resolveReference(item.identifier, node);
        return ref.destination ? `[${escapeMarkdown(ref.title)}](${ref.destination})` : escapeMarkdown(ref.title);
      }
      case "link": return `[${renderInline(item.inlineContent, node)}](${item.destination || "#"})`;
      case "image": {
        const ref = resolveReference(item.identifier, node);
        return `![${escapeMarkdown(ref.alt || ref.title)}](${ref.destination || ""})`;
      }
      default: return item.inlineContent ? renderInline(item.inlineContent, node) : (item.text ?? item.code ?? "");
    }
  }).join("");
}

function renderTable(block, node) {
  const rows = block.rows ?? [];
  if (!rows.length) return "";
  const cells = (row) => (row.cells ?? row).map((cell) => {
    const content = cell.content ?? cell;
    return (Array.isArray(content) ? renderBlocks(content, node) : String(content ?? ""))
      .replace(/\s*\n\s*/g, " ").replaceAll("|", "\\|").trim();
  });
  const all = rows.map(cells);
  const header = all[0];
  return [`| ${header.join(" | ")} |`, `| ${header.map(() => "---").join(" | ")} |`, ...all.slice(1).map((r) => `| ${r.join(" | ")} |`)].join("\n");
}

function renderList(items = [], node, ordered = false, depth = 0) {
  return items.map((item, index) => {
    const rendered = renderBlocks(item.content ?? [], node, depth + 1).trim();
    const lines = rendered.split("\n");
    const marker = ordered ? `${index + 1}.` : "-";
    return `${"  ".repeat(depth)}${marker} ${lines[0] || ""}\n${lines.slice(1).map((line) => `${"  ".repeat(depth + 1)}${line}`).join("\n")}`.trimEnd();
  }).join("\n");
}

function renderBlock(block, node, depth = 0) {
  if (!block || typeof block !== "object") return "";
  const kind = block.type ?? block.kind;
  switch (kind) {
    case "content": return renderBlocks(block.content ?? [], node, depth);
    case "heading": return `${"#".repeat(Math.min(Math.max(block.level ?? 2, 2), 6))} ${block.text || ""}`;
    case "paragraph": return renderInline(block.inlineContent, node);
    case "unorderedList": return renderList(block.items, node, false, depth);
    case "orderedList": return renderList(block.items, node, true, depth);
    case "codeListing": return `\`\`\`${block.syntax || ""}\n${(block.code || []).join("\n")}\n\`\`\``;
    case "aside": {
      const content = renderBlocks(block.content ?? [], node).trim().replace(/^/gm, "> ");
      return `> **${block.name ?? block.style ?? "Note"}**\n>\n${content}`;
    }
    case "thematicBreak": return "---";
    case "table": return renderTable(block, node);
    case "small": return renderInline(block.inlineContent, node);
    case "links": return (block.items ?? block.identifiers ?? []).map((id) => {
      const identifier = typeof id === "string" ? id : id.identifier;
      const ref = resolveReference(identifier, node);
      return ref.destination ? `- [${escapeMarkdown(ref.title)}](${ref.destination})` : `- ${escapeMarkdown(ref.title)}`;
    }).join("\n");
    case "image": {
      const ref = resolveReference(block.identifier, node);
      return `![${escapeMarkdown(ref.alt || ref.title)}](${ref.destination || ""})`;
    }
    case "video": {
      const ref = resolveReference(block.identifier, node);
      return ref.destination ? `[Video: ${escapeMarkdown(ref.title)}](${ref.destination})` : "";
    }
    case "row": return (block.columns ?? []).map((col) => renderBlocks(col.content ?? [], node, depth)).join("\n\n");
    case "tabNavigator": return (block.tabs ?? []).map((tab) => `### ${tab.title || "Tab"}\n\n${renderBlocks(tab.content ?? [], node, depth)}`).join("\n\n");
    default:
      if (Array.isArray(block.content)) return renderBlocks(block.content, node, depth);
      if (Array.isArray(block.inlineContent)) return renderInline(block.inlineContent, node);
      return "";
  }
}

function renderBlocks(blocks = [], node, depth = 0) {
  return blocks.map((block) => renderBlock(block, node, depth)).filter(Boolean).join("\n\n");
}

function renderDocc(pageUrl, jsonUrl, result) {
  const node = result.data;
  const title = node.metadata?.title ?? node.title ?? "Untitled";
  const abstract = renderInline(node.abstract ?? node.metadata?.abstract ?? [], node).trim();
  const content = [...(node.primaryContentSections ?? []), ...(node.sections ?? [])]
    .map((section) => renderBlock(section, node)).filter(Boolean).join("\n\n");
  const topics = (node.topicSections ?? []).map((section) => {
    const links = (section.identifiers ?? []).map((id) => {
      const ref = resolveReference(id, node);
      return ref.destination ? `- [${escapeMarkdown(ref.title)}](${ref.destination})` : `- ${escapeMarkdown(ref.title)}`;
    }).join("\n");
    return links ? `## ${section.title || "Topics"}\n\n${links}` : "";
  }).filter(Boolean).join("\n\n");
  return `---\ntitle: ${yamlString(title)}\nsource: ${yamlString(pageUrl)}\nsource_json: ${yamlString(jsonUrl)}\nschema_version: ${yamlString(node.schemaVersion)}\nfetched_at: ${yamlString(new Date().toISOString())}\netag: ${yamlString(result.etag)}\n---\n\n# ${title}\n\n${abstract}\n\n${content}\n\n${topics}\n`.replace(/\n{4,}/g, "\n\n\n");
}

function discoverHig(node) {
  const found = new Set();
  for (const ref of Object.values(node.references ?? {})) {
    if (!ref?.url) continue;
    const url = new URL(ref.url, ORIGIN);
    if (url.origin === ORIGIN && (url.pathname === HIG_PREFIX || url.pathname.startsWith(`${HIG_PREFIX}/`))) found.add(cleanUrl(url.href));
  }
  return [...found];
}

function slugFor(url, fallback = "index") {
  const path = new URL(url).pathname.replace(/^\/+|\/+$/g, "");
  return (path || fallback).replace(/[^a-zA-Z0-9/_-]+/g, "-").replaceAll("/", "__");
}

async function savePage(path, markdown, raw, meta) {
  await mkdir(dirname(path), { recursive: true });
  const persistedMarkdown = markdown.trimEnd() + "\n";
  await writeFile(path, persistedMarkdown, "utf8");
  if (raw) await writeFile(path.replace(/\.md$/, ".raw"), raw, "utf8");
  return { ...meta, output: path.replaceAll("\\", "/"), bytes: Buffer.byteLength(persistedMarkdown), sha256: createHash("sha256").update(persistedMarkdown).digest("hex") };
}

async function crawlHig() {
  const seed = cleanUrl(`${ORIGIN}${HIG_PREFIX}`);
  const queue = [seed];
  const queued = new Set(queue);
  const visited = new Set();
  const records = [];
  while (queue.length) {
    const batch = queue.splice(0, CONCURRENCY);
    const results = await Promise.all(batch.map((pageUrl) => limit(async () => {
      if (visited.has(pageUrl)) return null;
      visited.add(pageUrl);
      const jsonUrl = pageUrlToDoccUrl(pageUrl);
      try {
        const result = await fetchJson(jsonUrl);
        const output = join(OUT, "apple-hig", `${slugFor(pageUrl).replace(/^design__human-interface-guidelines__?/, "") || "index"}.md`);
        const record = await savePage(output, renderDocc(pageUrl, jsonUrl, result), result.text, { source: pageUrl, source_json: jsonUrl, extractor: "docc-json", status: 200, title: result.data.metadata?.title });
        console.log(`✓ HIG ${record.title}`);
        return { record, links: discoverHig(result.data) };
      } catch (error) {
        failures.push({ source: pageUrl, extractor: "docc-json", error: error.message });
        console.error(`✗ HIG ${pageUrl}: ${error.message}`);
        return null;
      }
    })));
    for (const result of results.filter(Boolean)) {
      records.push(result.record);
      for (const link of result.links) if (!queued.has(link)) { queued.add(link); queue.push(link); }
    }
  }
  return records;
}

function extractSourceUrls(markdown) {
  const urls = new Set();
  for (const match of markdown.matchAll(/https?:\/\/[^\s)>"']+/g)) {
    const value = match[0].replace(/[.,;:]+$/, "");
    try { urls.add(cleanUrl(value)); } catch { /* ignore malformed prose */ }
  }
  return [...urls].filter((url) => new URL(url).hostname === "developer.apple.com");
}

function selectExtractor(url) {
  const path = new URL(url).pathname;
  if (path.startsWith("/videos/play/")) return "wwdc-transcript";
  if (path === "/accessibility" || path.startsWith("/documentation/") || path.startsWith("/tutorials/") || path === HIG_PREFIX || path.startsWith(`${HIG_PREFIX}/`)) return "docc-json";
  return "readability-html";
}

function htmlFrontmatter(title, source, extractor, result) {
  return `---\ntitle: ${yamlString(title)}\nsource: ${yamlString(source)}\nextractor: ${yamlString(extractor)}\nfetched_at: ${yamlString(new Date().toISOString())}\netag: ${yamlString(result.etag)}\nlast_modified: ${yamlString(result.lastModified)}\n---\n\n`;
}

async function extractWwdc(url) {
  const result = await fetchText(url, "text/html");
  const { document } = parseHTML(result.text);
  const title = document.querySelector("h1")?.textContent?.trim() || document.title || "WWDC Session";
  const transcript = document.querySelector("#transcript-content, .supplement.transcript");
  if (!transcript) throw new Error("Transcript not found");
  transcript.querySelectorAll("input, button, script, style, sf-symbol").forEach((node) => node.remove());
  const paragraphs = [...transcript.querySelectorAll("p")].map((p) => p.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  const markdown = `${htmlFrontmatter(title, url, "wwdc-transcript", result)}# ${title}\n\n${paragraphs.join("\n\n")}\n`;
  return { markdown, raw: result.text, title, result };
}

async function extractHtml(url) {
  const result = await fetchText(url, "text/html");
  const { document } = parseHTML(result.text);
  document.querySelectorAll("script, style, nav, footer, header, noscript, svg").forEach((node) => node.remove());
  const article = new Readability(document, { charThreshold: 100 }).parse();
  const title = article?.title?.trim() || document.title || new URL(url).pathname;
  let body;
  if (article?.content) {
    const turndown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
    body = turndown.turndown(article.content);
  } else {
    body = (article?.textContent || document.body?.textContent || "").replace(/\s+/g, " ").trim();
  }
  if (body.length < 80) throw new Error(`Readable content too short (${body.length} chars)`);
  return { markdown: `${htmlFrontmatter(title, url, "readability-html", result)}# ${title}\n\n${body}\n`, raw: result.text, title, result };
}

async function extractExplicit(url) {
  const extractor = selectExtractor(url);
  if (extractor === "wwdc-transcript") return { ...(await extractWwdc(url)), extractor };
  if (extractor === "docc-json") {
    // Apple's legacy /accessibility URL redirects to the DocC collection.
    // Preserve the requested source URL in metadata while using its canonical data path.
    const dataPageUrl = new URL(url).pathname === "/accessibility"
      ? `${ORIGIN}/documentation/accessibility`
      : url;
    const jsonUrl = pageUrlToDoccUrl(dataPageUrl);
    const result = await fetchJson(jsonUrl);
    return { markdown: renderDocc(url, jsonUrl, result), raw: result.text, title: result.data.metadata?.title, result, extractor };
  }
  return { ...(await extractHtml(url)), extractor };
}

async function main() {
  const sourceMd = await readFile("sources.md", "utf8");
  const explicitUrls = extractSourceUrls(sourceMd);
  await mkdir(OUT, { recursive: true });
  const records = await crawlHig();
  const higSources = new Set(records.map((r) => cleanUrl(r.source)));
  const remaining = explicitUrls.filter((url) => !higSources.has(cleanUrl(url)));
  const explicitRecords = await Promise.all(remaining.map((url) => limit(async () => {
    try {
      const extracted = await extractExplicit(url);
      const output = join(OUT, "explicit-sources", `${slugFor(url)}.md`);
      const record = await savePage(output, extracted.markdown, extracted.raw, { source: url, extractor: extracted.extractor, status: 200, title: extracted.title });
      console.log(`✓ SRC ${record.title}`);
      return record;
    } catch (error) {
      const failure = { source: url, extractor: selectExtractor(url), error: error.message };
      failures.push(failure);
      console.error(`✗ SRC ${url}: ${error.message}`);
      return null;
    }
  })));
  records.push(...explicitRecords.filter(Boolean));
  records.sort((a, b) => a.source.localeCompare(b.source));
  const manifest = {
    generated_at: new Date().toISOString(),
    methodology: "Direct HTTP; current DocC /tutorials/data + page pathname; WWDC DOM transcript; Readability HTML fallback. No browser screenshots.",
    explicit_source_count: explicitUrls.length,
    hig_page_count: records.filter((r) => r.output.startsWith("corpus/apple-hig/")).length,
    document_count: records.length,
    failure_count: failures.length,
    network: stats,
    failures,
    documents: records,
  };
  await writeFile(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  await writeFile(join(OUT, "source-urls.json"), JSON.stringify(explicitUrls, null, 2) + "\n", "utf8");
  console.log(`\nDone: ${records.length} documents, ${failures.length} failures, ${(stats.bytes / 1024 / 1024).toFixed(1)} MiB fetched.`);
  if (failures.length) process.exitCode = 2;
}

await main();
