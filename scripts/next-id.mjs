#!/usr/bin/env node
// The next free ids of a contributor: `node scripts/next-id.mjs cinecastiga`.
import { readCorrections, readJson, readRules } from "./lib.mjs";

const who = process.argv[2];
if (!who || !readJson("contributors.json")[who]) {
  console.error("Folosire: node scripts/next-id.mjs <contribuitor>   (numele din contributors.json)");
  process.exit(2);
}
const last = (ids, prefix) => Math.max(0, ...ids.filter((id) => id?.startsWith(prefix)).map((id) => Number(id.slice(prefix.length))));
const corrections = last(readCorrections().map((r) => r.value?.id), `${who}-`);
const rules = last(readRules().map((r) => r.head?.id), `${who}-r`);
console.log(`corectură: ${who}-${String(corrections + 1).padStart(4, "0")}`);
console.log(`regulă:    ${who}-r${String(rules + 1).padStart(3, "0")}`);
