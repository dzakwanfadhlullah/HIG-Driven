Bisa. Untuk Apple Developer **jangan scrape HTML dan jangan pakai Playwright**. Cara tercepat adalah mengambil **DocC Render JSON** yang dipakai halaman Apple untuk merender kontennya.

Saat HTML HIG diambil biasa, hasilnya hanya “This page requires JavaScript”. Namun banyak dokumentasi Apple dibangun menggunakan Swift-DocC, dan DocC menghasilkan struktur JSON berisi heading, paragraph, list, table, code, links, serta relasi antartopik. ([Apple Developer][1])

# Metode yang saya rekomendasikan

```text
Apple HIG URL
    ↓ ubah URL
DocC JSON endpoint
    ↓ fetch paralel
RenderNode JSON
    ↓ custom JSON → Markdown
Markdown mentah
    ↓ distillation
Rules / mindset / checklist buatan Anda
    ↓
npm skill package
```

## Contoh mapping URL

Halaman manusia:

```text
https://developer.apple.com/design/human-interface-guidelines/buttons
```

Data JSON-nya:

```text
https://developer.apple.com/tutorials/data/documentation/design/human-interface-guidelines/buttons.json
```

Dokumentasi API juga memakai pola serupa:

```text
https://developer.apple.com/documentation/swiftui/button
```

menjadi:

```text
https://developer.apple.com/tutorials/data/documentation/swiftui/button.json
```

Pendekatan yang sama sudah digunakan oleh proyek open-source `apple-skills`: mereka mengambil langsung DocC JSON Apple, merendernya menjadi Markdown, dan melakukan refresh secara otomatis. ([GitHub][2])

---

# Jangan pakai sitemap sebagai sumber utama

Untuk HIG, gunakan halaman root sebagai **graph seed**:

```text
/design/human-interface-guidelines
```

JSON root memiliki objek `references`. Setiap reference biasanya memiliki:

```json
{
  "title": "Buttons",
  "url": "/design/human-interface-guidelines/buttons",
  "abstract": []
}
```

Jadi mekanismenya:

1. Fetch JSON root.
2. Ambil semua `references[*].url`.
3. Filter URL yang dimulai dengan `/design/human-interface-guidelines`.
4. Masukkan ke antrean.
5. Fetch 8–12 halaman secara paralel.
6. Dari setiap halaman, temukan reference baru.
7. Berhenti ketika tidak ada URL baru.

Ini jauh lebih cepat daripada membuka browser untuk setiap halaman.

---

# Implementasi Node.js/TypeScript

Gunakan Node modern dengan `fetch` bawaan. Tambahkan `p-limit` untuk membatasi concurrency; library tersebut memang dirancang untuk membatasi jumlah fungsi async yang berjalan bersamaan. ([GitHub][3])

```bash
npm install p-limit
```

Buat:

```text
scripts/sync-apple-hig.mjs
```

## Crawler lengkap

````js
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import pLimit from "p-limit";

const APPLE_ORIGIN = "https://developer.apple.com";
const HIG_PREFIX = "/design/human-interface-guidelines";
const OUTPUT_DIRECTORY = "generated/apple-hig";
const CONCURRENCY = 8;

const limit = pLimit(CONCURRENCY);

/**
 * Convert an Apple Developer page URL to its underlying DocC JSON URL.
 */
function pageUrlToJsonUrl(pageUrl) {
  const url = new URL(pageUrl, APPLE_ORIGIN);
  const pathname = url.pathname.replace(/\/+$/, "");

  if (!pathname.startsWith(HIG_PREFIX)) {
    throw new Error(`Unsupported Apple HIG URL: ${pageUrl}`);
  }

  return new URL(
    `/tutorials/data/documentation${pathname}.json`,
    APPLE_ORIGIN,
  ).href;
}

function normalizePageUrl(value) {
  const url = new URL(value, APPLE_ORIGIN);
  url.hash = "";
  url.search = "";
  url.pathname = url.pathname.replace(/\/+$/, "");

  return url.href;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Fetch JSON with retry and exponential backoff.
 */
async function fetchJson(url, attempts = 4) {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/json",
          "user-agent":
            "apple-mindset-skill-doc-sync/0.1 (+your-repository-url)",
        },
      });

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter)
          ? retryAfter * 1000
          : 750 * 2 ** attempt;

        await sleep(delay);
        continue;
      }

      if (!response.ok) {
        throw new Error(
          `Request failed: ${response.status} ${response.statusText} — ${url}`,
        );
      }

      return {
        data: await response.json(),
        etag: response.headers.get("etag"),
        lastModified: response.headers.get("last-modified"),
      };
    } catch (error) {
      lastError = error;

      if (attempt < attempts - 1) {
        await sleep(750 * 2 ** attempt);
      }
    }
  }

  throw lastError;
}

/**
 * Resolve a DocC reference to a useful URL.
 */
function resolveReference(identifier, node) {
  const reference = node.references?.[identifier];

  if (!reference) {
    return null;
  }

  const title =
    reference.title ??
    reference.name ??
    reference.url ??
    identifier;

  const destination = reference.url
    ? new URL(reference.url, APPLE_ORIGIN).href
    : null;

  return { title, destination };
}

function escapeMarkdown(value = "") {
  return String(value).replace(/([\\`*_[\]<>])/g, "\\$1");
}

/**
 * Convert DocC inline content to Markdown.
 */
function renderInline(items = [], node) {
  return items
    .map((item) => {
      if (!item || typeof item !== "object") {
        return "";
      }

      switch (item.type) {
        case "text":
          return item.text ?? "";

        case "codeVoice":
          return `\`${String(item.code ?? "").replaceAll("`", "\\`")}\``;

        case "emphasis":
          return `*${renderInline(item.inlineContent, node)}*`;

        case "strong":
          return `**${renderInline(item.inlineContent, node)}**`;

        case "strikethrough":
          return `~~${renderInline(item.inlineContent, node)}~~`;

        case "newTerm":
          return `**${renderInline(item.inlineContent, node)}**`;

        case "reference": {
          const reference = resolveReference(item.identifier, node);

          if (!reference) {
            return escapeMarkdown(item.identifier ?? "");
          }

          if (!reference.destination) {
            return escapeMarkdown(reference.title);
          }

          return `[${escapeMarkdown(reference.title)}](${reference.destination})`;
        }

        case "link": {
          const label = renderInline(item.inlineContent, node);
          const destination = item.destination ?? "#";
          return `[${label}](${destination})`;
        }

        default:
          if (Array.isArray(item.inlineContent)) {
            return renderInline(item.inlineContent, node);
          }

          return item.text ?? item.code ?? "";
      }
    })
    .join("");
}

function indentMultiline(value, prefix) {
  return value
    .split("\n")
    .map((line) => `${prefix}${line}`)
    .join("\n");
}

function renderList(items = [], node, ordered = false, depth = 0) {
  return items
    .map((item, index) => {
      const marker = ordered ? `${index + 1}.` : "-";
      const content = renderBlocks(item.content ?? [], node, depth + 1).trim();
      const lines = content.split("\n");

      return [
        `${"  ".repeat(depth)}${marker} ${lines[0] ?? ""}`,
        ...lines
          .slice(1)
          .map((line) => `${"  ".repeat(depth + 1)}${line}`),
      ].join("\n");
    })
    .join("\n");
}

function renderTable(block, node) {
  const rows = block.rows ?? [];
  const headers = block.header ?? block.headers ?? [];

  if (rows.length === 0 && headers.length === 0) {
    return "";
  }

  const renderCell = (cell) => {
    if (Array.isArray(cell)) {
      return renderBlocks(cell, node).replaceAll("\n", " ").trim();
    }

    if (Array.isArray(cell?.content)) {
      return renderBlocks(cell.content, node).replaceAll("\n", " ").trim();
    }

    return String(cell?.text ?? cell ?? "").replaceAll("|", "\\|");
  };

  const columnCount =
    headers.length ||
    Math.max(...rows.map((row) => (row.cells ?? row).length), 1);

  const headerCells =
    headers.length > 0
      ? headers.map(renderCell)
      : Array.from({ length: columnCount }, (_, index) => `Column ${index + 1}`);

  const output = [
    `| ${headerCells.join(" | ")} |`,
    `| ${headerCells.map(() => "---").join(" | ")} |`,
  ];

  for (const row of rows) {
    const cells = row.cells ?? row;
    output.push(`| ${cells.map(renderCell).join(" | ")} |`);
  }

  return output.join("\n");
}

/**
 * Convert one DocC block into Markdown.
 */
function renderBlock(block, node, depth = 0) {
  if (!block || typeof block !== "object") {
    return "";
  }

  const kind = block.type ?? block.kind;

  switch (kind) {
    case "heading": {
      const level = Math.min(Math.max(block.level ?? 2, 2), 6);
      return `${"#".repeat(level)} ${block.text ?? ""}`;
    }

    case "paragraph":
      return renderInline(block.inlineContent, node);

    case "unorderedList":
      return renderList(block.items, node, false, depth);

    case "orderedList":
      return renderList(block.items, node, true, depth);

    case "codeListing":
      return [
        `\`\`\`${block.syntax ?? ""}`,
        ...(block.code ?? []),
        "```",
      ].join("\n");

    case "aside": {
      const title = block.name ?? block.style ?? "Note";
      const content = renderBlocks(block.content ?? [], node).trim();

      return [
        `> **${title}**`,
        ">",
        indentMultiline(content, "> "),
      ].join("\n");
    }

    case "thematicBreak":
      return "---";

    case "table":
      return renderTable(block, node);

    case "small":
      return renderInline(block.inlineContent, node);

    case "fullWidth":
    case "columns":
      return renderBlocks(block.content ?? [], node, depth);

    case "contentAndMedia":
      return renderBlocks(block.content ?? [], node, depth);

    case "row":
      return (block.columns ?? [])
        .map((column) => renderBlocks(column.content ?? [], node, depth))
        .join("\n\n");

    case "tabNavigator":
      return (block.tabs ?? [])
        .map((tab) => {
          return [
            `### ${tab.title ?? "Tab"}`,
            renderBlocks(tab.content ?? [], node, depth),
          ].join("\n\n");
        })
        .join("\n\n");

    default: {
      // Tolerant fallback for future DocC schema additions.
      if (Array.isArray(block.content)) {
        return renderBlocks(block.content, node, depth);
      }

      if (Array.isArray(block.inlineContent)) {
        return renderInline(block.inlineContent, node);
      }

      return "";
    }
  }
}

function renderBlocks(blocks = [], node, depth = 0) {
  return blocks
    .map((block) => renderBlock(block, node, depth))
    .filter(Boolean)
    .join("\n\n");
}

function renderTopicSections(node) {
  return (node.topicSections ?? [])
    .map((section) => {
      const links = (section.identifiers ?? [])
        .map((identifier) => {
          const reference = resolveReference(identifier, node);

          if (!reference) {
            return null;
          }

          return reference.destination
            ? `- [${reference.title}](${reference.destination})`
            : `- ${reference.title}`;
        })
        .filter(Boolean);

      if (links.length === 0) {
        return "";
      }

      return [`## ${section.title ?? "Topics"}`, ...links].join("\n");
    })
    .filter(Boolean)
    .join("\n\n");
}

function renderMarkdown(pageUrl, jsonUrl, node) {
  const title = node.metadata?.title ?? node.title ?? "Untitled";
  const description = renderInline(
    node.abstract ?? node.metadata?.abstract ?? [],
    node,
  ).trim();

  const sections = [
    ...(node.primaryContentSections ?? []),
    ...(node.sections ?? []),
  ];

  const body = sections
    .map((section) => {
      if (Array.isArray(section.content)) {
        return renderBlocks(section.content, node);
      }

      return renderBlock(section, node);
    })
    .filter(Boolean)
    .join("\n\n");

  const topics = renderTopicSections(node);

  return [
    "---",
    `title: ${JSON.stringify(title)}`,
    `source: ${JSON.stringify(pageUrl)}`,
    `source_json: ${JSON.stringify(jsonUrl)}`,
    `schema_version: ${JSON.stringify(node.schemaVersion ?? null)}`,
    `fetched_at: ${JSON.stringify(new Date().toISOString())}`,
    "---",
    "",
    `# ${title}`,
    "",
    description,
    "",
    body,
    "",
    topics,
    "",
  ]
    .filter((part) => part !== undefined)
    .join("\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trimEnd()
    .concat("\n");
}

function discoverHigPages(node) {
  const discovered = new Set();

  for (const reference of Object.values(node.references ?? {})) {
    if (!reference || typeof reference.url !== "string") {
      continue;
    }

    const url = new URL(reference.url, APPLE_ORIGIN);

    if (
      url.origin === APPLE_ORIGIN &&
      url.pathname.startsWith(HIG_PREFIX)
    ) {
      discovered.add(normalizePageUrl(url.href));
    }
  }

  return [...discovered];
}

function outputPathForPage(pageUrl) {
  const pathname = new URL(pageUrl).pathname;
  const relative =
    pathname.slice(HIG_PREFIX.length).replace(/^\/+|\/+$/g, "") || "index";

  return join(OUTPUT_DIRECTORY, `${relative}.md`);
}

async function processPage(pageUrl) {
  const jsonUrl = pageUrlToJsonUrl(pageUrl);
  const { data } = await fetchJson(jsonUrl);

  const markdown = renderMarkdown(pageUrl, jsonUrl, data);
  const outputPath = outputPathForPage(pageUrl);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, markdown, "utf8");

  console.log(`✓ ${pageUrl}`);
  return discoverHigPages(data);
}

async function crawl() {
  const seed = normalizePageUrl(
    `${APPLE_ORIGIN}${HIG_PREFIX}`,
  );

  const visited = new Set();
  const queued = new Set([seed]);
  const queue = [seed];

  while (queue.length > 0) {
    const batch = queue.splice(0, CONCURRENCY);

    const results = await Promise.all(
      batch.map((pageUrl) =>
        limit(async () => {
          if (visited.has(pageUrl)) {
            return [];
          }

          visited.add(pageUrl);

          try {
            return await processPage(pageUrl);
          } catch (error) {
            console.error(`✗ ${pageUrl}`);
            console.error(error);
            return [];
          }
        }),
      ),
    );

    for (const links of results) {
      for (const link of links) {
        if (!visited.has(link) && !queued.has(link)) {
          queued.add(link);
          queue.push(link);
        }
      }
    }
  }

  console.log(`\nFinished: ${visited.size} pages processed.`);
}

await crawl();
````

Jalankan:

```bash
node scripts/sync-apple-hig.mjs
```

Hasilnya:

```text
generated/
└── apple-hig/
    ├── index.md
    ├── accessibility.md
    ├── buttons.md
    ├── color.md
    ├── layout.md
    ├── navigation-and-search.md
    ├── tab-bars.md
    └── ...
```

---

# Mengapa parser harus toleran?

DocC mempunyai schema resmi untuk RenderNode, tetapi Apple menyatakan schema tersebut terus berkembang dan mempunyai versi. Schema mencakup block seperti paragraph, heading, list, table, code listing, aside, columns, tabs, media, dan lainnya. ([GitHub][4])

Karena itu:

```js
default: {
  if (Array.isArray(block.content)) {
    return renderBlocks(block.content, node);
  }

  if (Array.isArray(block.inlineContent)) {
    return renderInline(block.inlineContent, node);
  }

  return "";
}
```

Fallback tersebut penting agar satu block baru tidak membuat seluruh crawling gagal.

Tim Swift-DocC sendiri juga mencatat bahwa mengubah RenderNode JSON menjadi Markdown dapat menjadi rapuh karena bergantung pada schema internal yang berubah. Jadi simpan `schemaVersion`, tambahkan fixture tests, dan jangan mengasumsikan seluruh object selalu memiliki struktur identik. ([GitHub][5])

---

# Untuk halaman Apple yang bukan DocC

Gunakan routing berdasarkan jenis URL:

```js
function selectExtractor(url) {
  const pathname = new URL(url).pathname;

  if (
    pathname.startsWith("/documentation/") ||
    pathname.startsWith("/design/human-interface-guidelines")
  ) {
    return "docc-json";
  }

  if (pathname.startsWith("/videos/play/")) {
    return "wwdc-transcript";
  }

  return "readability-html";
}
```

## HTML statis biasa

Install:

```bash
npm install @mozilla/readability linkedom turndown
```

Turndown secara khusus mengubah HTML menjadi Markdown. ([GitHub][6])

Contoh:

```js
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import TurndownService from "turndown";

async function htmlPageToMarkdown(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${response.status} while fetching ${url}`);
  }

  const html = await response.text();
  const { document } = parseHTML(html);

  const article = new Readability(document).parse();

  if (!article?.content) {
    throw new Error(`No readable content found for ${url}`);
  }

  const turndown = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
  });

  return [
    `# ${article.title ?? "Untitled"}`,
    "",
    turndown.turndown(article.content),
  ].join("\n");
}
```

Namun jangan gunakan metode ini untuk HIG jika DocC JSON tersedia. JSON lebih bersih, lebih terstruktur, dan tidak membawa navigation bar, footer, cookie UI, atau DOM dekoratif.

---

# Untuk WWDC transcript

Halaman video WWDC biasanya bisa diproses tanpa screenshot. Buat extractor khusus:

```js
import { parseHTML } from "linkedom";
import TurndownService from "turndown";

async function fetchWwdcTranscript(url) {
  const response = await fetch(url);
  const html = await response.text();
  const { document } = parseHTML(html);

  const title =
    document.querySelector("h1")?.textContent?.trim() ??
    "WWDC Session";

  const transcript =
    document.querySelector("[data-transcript]") ??
    document.querySelector(".transcript") ??
    document.querySelector("#transcript");

  if (!transcript) {
    throw new Error(`Transcript not found: ${url}`);
  }

  const turndown = new TurndownService();

  return [
    `# ${title}`,
    "",
    turndown.turndown(transcript.innerHTML),
  ].join("\n");
}
```

Karena selector Apple bisa berubah, simpan fixture HTML dan buat beberapa selector fallback.

---

# Arsitektur terbaik untuk npm skill Anda

Saya **tidak menyarankan melakukan scraping ketika user menjalankan `npm install`**.

Buat dua bagian terpisah:

```text
Repository maintainer
├── scripts/
│   ├── sync-apple-hig.mjs
│   ├── sync-wwdc.mjs
│   ├── normalize-corpus.mjs
│   └── build-skills.mjs
│
├── corpus-private-or-build/
│   ├── raw/
│   └── normalized/
│
└── package/
    ├── skills/
    │   ├── apple-foundations/
    │   │   ├── SKILL.md
    │   │   └── references/
    │   ├── apple-layout/
    │   ├── apple-navigation/
    │   └── apple-accessibility/
    └── package.json
```

Workflow:

```text
Weekly/manual GitHub Action
        ↓
Fetch changed DocC JSON
        ↓
Diff SHA-256 / ETag
        ↓
Regenerate normalized corpus
        ↓
Human review
        ↓
Publish npm package
```

User hanya melakukan:

```bash
npm install your-apple-web-skill
```

Mereka tidak ikut membebani server Apple dan package tetap deterministik.

---

# Jangan masukkan seluruh teks Apple mentah ke npm

Ini bagian penting.

Apple Developer Agreement menyatakan bahwa Site dan Content dilindungi hak cipta dan, kecuali diizinkan, tidak boleh direproduksi, dimodifikasi, dipublikasikan, dibuat turunannya, atau didistribusikan ulang. 

Walaupun `robots.txt` Apple saat ini tidak secara eksplisit melarang path HIG, `robots.txt` hanya mengatur crawl behavior—bukan memberikan lisensi untuk menerbitkan ulang konten. ([Apple Developer][7])

Model paling aman:

```text
Raw Apple text
    → dipakai sebagai bahan riset internal
    → diekstrak menjadi prinsip
    → ditulis ulang dengan bahasa Anda
    → diberi source URL dan attribution
    → tidak menyertakan gambar Apple
    → tidak mengaku produk resmi Apple
```

Contoh hasil akhir skill:

```md
## Primary-action hierarchy

Prefer one visually dominant action in a focused task area.

When several actions are available:

- Keep the most likely action prominent.
- Reduce emphasis on secondary actions.
- Separate destructive actions.
- Do not use identical styling for actions with different importance.

Source:
https://developer.apple.com/design/human-interface-guidelines/buttons
```

Bukan:

```md
<!-- seluruh paragraf Apple disalin verbatim -->
```

---

# Cara tercepat untuk prototipe

Ada layanan Sosumi yang sudah mengubah satu halaman Apple Developer menjadi Markdown cukup dengan mengganti domain. Namun, layanan itu secara eksplisit menyatakan bekerja **on demand**, tidak melakukan bulk crawling, dan memiliki rate limiting. Jadi cocok untuk mengetes hasil parser atau fallback satu halaman, bukan untuk menyedot seluruh HIG. ([sosumi.ai][8])

Contoh pengujian:

```bash
curl https://sosumi.ai/design/human-interface-guidelines/buttons
```

Untuk package produksi, lebih baik ambil DocC JSON secara langsung dan kendalikan renderer Anda sendiri.

---

# Rekomendasi final

Gunakan kombinasi berikut:

```text
HIG + Apple Documentation
→ direct DocC JSON

WWDC transcripts
→ fetch HTML + extractor khusus

Halaman Apple statis lain
→ Readability + Turndown

Playwright
→ hanya fallback terakhir, tanpa screenshot
```

Dan jadikan scraper sebagai **maintainer build tool**, bukan sesuatu yang berjalan pada komputer setiap pengguna saat `npm install`. Ini paling cepat, ringan, mudah di-cache, dan jauh lebih stabil untuk membangun skill “Apple Developer Mindset”.

[1]: https://developer.apple.com/design/human-interface-guidelines/ "Human Interface Guidelines | Apple Developer Documentation"
[2]: https://github.com/Prisma-Labs-Dev/apple-skills/blob/main/MAINTAINING.md "apple-skills/MAINTAINING.md at main · Prisma-Labs-Dev/apple-skills · GitHub"
[3]: https://github.com/sindresorhus/p-limit?utm_source=chatgpt.com "sindresorhus/p-limit: Run multiple promise-returning ..."
[4]: https://github.com/swiftlang/swift-docc/blob/main/Sources/SwiftDocC/Model/Rendering/RenderNode.swift "swift-docc/Sources/SwiftDocC/Model/Rendering/RenderNode.swift at main · swiftlang/swift-docc · GitHub"
[5]: https://github.com/swiftlang/swift-docc/issues/1301 "LLM-accessible output · Issue #1301 · swiftlang/swift-docc · GitHub"
[6]: https://github.com/mixmark-io/turndown?utm_source=chatgpt.com "mixmark-io/turndown: 🛏 An HTML to Markdown converter ..."
[7]: https://developer.apple.com/robots.txt "developer.apple.com"
[8]: https://sosumi.ai/?utm_source=chatgpt.com "sosumi.ai - Apple Docs for LLMs"
