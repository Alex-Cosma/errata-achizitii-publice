#!/usr/bin/env node
// Rewrites every corrections/<kind>.jsonl in the one spelling the check asks for: each correction on its own line,
// compact, letters with diacritics as they are, lines in the order of their ids. It changes no value.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, readCorrections } from "./lib.mjs";

const rows = readCorrections();
const broken = rows.filter((r) => r.error);
if (broken.length) {
  console.error(broken.map((r) => `${r.at}: ${r.error}`).join("\n"));
  process.exit(1);
}
for (const file of new Set(rows.map((r) => r.file))) {
  const lines = rows.filter((r) => r.file === file).map((r) => r.value).sort((a, b) => String(a.id).localeCompare(String(b.id))).map((c) => JSON.stringify(c));
  writeFileSync(join(ROOT, "corrections", file), `${lines.join("\n")}\n`);
}
console.log(`${rows.length} corecturi rescrise în forma compactă.`);
