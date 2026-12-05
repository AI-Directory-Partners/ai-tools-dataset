#!/usr/bin/env node
// Rebuilds the dataset from ToolDirectory.ai's public CC BY 4.0 feeds.
// Zero dependencies (Node 20+). Run: node scripts/build.mjs
// Writes data/*.json and data/*.csv, and the stats block in README.md.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
const FEEDS = {
  catalog: "https://tooldirectory.ai/feed/catalog.json",
  graveyard: "https://tooldirectory.ai/feed/graveyard.json",
};

const get = async (url) => {
  const res = await fetch(`${url}?t=${Date.now()}`, {
    headers: { "user-agent": "ai-tools-dataset-builder" },
  });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body.tools) || body.tools.length === 0)
    throw new Error(`${url} has no tools`);
  return body;
};

const csvCell = (v) => {
  if (v === null || v === undefined) return "";
  const s = Array.isArray(v) ? v.join("; ") : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const toCsv = (rows, cols) =>
  [
    cols.join(","),
    ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(",")),
  ].join("\n") + "\n";

const byName = (a, b) =>
  a.name.localeCompare(b.name, "en") || a.url.localeCompare(b.url);

const TOOL_COLS = [
  "name",
  "url",
  "visitURL",
  "description",
  "pricingModel",
  "editorScore",
  "scoredAt",
  "categories",
  "updatedAt",
];
const GRAVE_COLS = [
  "name",
  "url",
  "status",
  "cause",
  "deceasedAt",
  "acquiredBy",
  "acquirerURL",
  "lastKnownPricing",
  "categories",
  "note",
];

const pick = (row, cols) =>
  Object.fromEntries(cols.map((c) => [c, row[c] ?? null]));

const catalog = await get(FEEDS.catalog);
const graveyard = await get(FEEDS.graveyard);

const tools = catalog.tools.map((t) => pick(t, TOOL_COLS)).sort(byName);
const graves = graveyard.tools.map((t) => pick(t, GRAVE_COLS)).sort(byName);

const meta = (feed, count) => ({
  source: "ToolDirectory.ai",
  sourceUrl: feed.url,
  license: "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
  attribution: "ToolDirectory.ai (https://tooldirectory.ai)",
  feedGeneratedAt: feed.generatedAt,
  count,
});

const write = (name, data) =>
  fs.writeFileSync(path.join(ROOT, "data", name), data);
write(
  "ai-tools.json",
  JSON.stringify({ ...meta(catalog, tools.length), tools }, null, 2) + "\n",
);
write("ai-tools.csv", toCsv(tools, TOOL_COLS));
write(
  "ai-graveyard.json",
  JSON.stringify(
    { ...meta(graveyard, graves.length), tools: graves },
    null,
    2,
  ) + "\n",
);
write("ai-graveyard.csv", toCsv(graves, GRAVE_COLS));

// ---- stats block in README.md (between the markers)
const count = (rows, f) =>
  rows.reduce((m, r) => ((m[f(r)] = (m[f(r)] ?? 0) + 1), m), {});
const asOf = catalog.generatedAt.slice(0, 10);
const pricing = count(tools, (t) => t.pricingModel ?? "Unknown");
const scored = tools.filter((t) => typeof t.editorScore === "number");
const status = count(graves, (g) => g.status);
const byYear = count(
  graves.filter((g) => g.deceasedAt),
  (g) => g.deceasedAt.slice(0, 4),
);
const years = Object.keys(byYear).sort().reverse().slice(0, 4);

const lines = [
  `As of ${asOf}:`,
  "",
  "| Table | Rows |",
  "| --- | --: |",
  `| AI tools (\`data/ai-tools.*\`) | ${tools.length.toLocaleString("en-US")} |`,
  `| Tools with an Editor's Score | ${scored.length.toLocaleString("en-US")} |`,
  `| Graveyard entries (\`data/ai-graveyard.*\`) | ${graves.length.toLocaleString("en-US")} |`,
  `| Graveyard: shut down | ${(status.shutdown ?? 0).toLocaleString("en-US")} |`,
  `| Graveyard: acquired | ${(status.acquired ?? 0).toLocaleString("en-US")} |`,
  "",
  "Pricing model across the catalogue: " +
    Object.entries(pricing)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k} ${v.toLocaleString("en-US")}`)
      .join(", ") +
    ".",
  "",
  "Graveyard entries by year of shutdown or acquisition: " +
    years.map((y) => `${y}: ${byYear[y]}`).join(", ") +
    ".",
];

const readmePath = path.join(ROOT, "README.md");
const readme = fs.readFileSync(readmePath, "utf8");
const START = "<!-- stats:start -->";
const END = "<!-- stats:end -->";
const i = readme.indexOf(START);
const j = readme.indexOf(END);
if (i < 0 || j < i) throw new Error("README stats markers missing");
fs.writeFileSync(
  readmePath,
  readme.slice(0, i + START.length) +
    "\n" +
    lines.join("\n") +
    "\n" +
    readme.slice(j),
);

console.log(`tools ${tools.length}, graveyard ${graves.length}, as of ${asOf}`);
