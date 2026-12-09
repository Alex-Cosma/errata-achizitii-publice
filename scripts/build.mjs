#!/usr/bin/env node
// Writes dist/errata.json (everything, one file) and dist/errata.csv (the corrections, one row each) for those who
// only read the data. Run `node scripts/validate.mjs` first: this script trusts the files.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, readCorrections, readJson, readRules } from "./lib.mjs";

const corrections = readCorrections().map((r) => r.value);
const rules = readRules().map((r) => ({ ...r.head, file: r.at }));
mkdirSync(join(ROOT, "dist"), { recursive: true });
writeFileSync(join(ROOT, "dist", "errata.json"), `${JSON.stringify({ kinds: readJson("kinds.json"), contributors: readJson("contributors.json"), corrections, rules }, null, 1)}\n`);

const cell = (v) => {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const columns = {
  id: (c) => c.id, kind: (c) => c.kind, source: (c) => c.source, status: (c) => c.status,
  record_type: (c) => c.record.type, record_key: (c) => c.record.key, record_label: (c) => c.record.label,
  field: (c) => c.field, observed_value: (c) => c.observed.value, observed_at: (c) => c.observed.at,
  action: (c) => c.action, corrected: (c) => c.corrected, target_key: (c) => c.target?.key, target_label: (c) => c.target?.label, relation: (c) => c.relation,
  rule: (c) => c.rule, reasoning: (c) => c.reasoning,
  evidence: (c) => c.evidence.map((e) => [e.type, e.url, e.note].filter(Boolean).join(": ")).join(" | "),
  proposed_by: (c) => c.proposedBy, confirmed_by: (c) => (c.confirmedBy ?? []).join(" "), created: (c) => c.created, updated: (c) => c.updated,
};
const lines = [Object.keys(columns).join(","), ...corrections.map((c) => Object.values(columns).map((get) => cell(get(c))).join(","))];
writeFileSync(join(ROOT, "dist", "errata.csv"), `${lines.join("\n")}\n`);
console.log(`dist/errata.json și dist/errata.csv: ${corrections.length} corecturi, ${rules.length} reguli.`);
