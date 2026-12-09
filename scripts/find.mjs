#!/usr/bin/env node
// Finds the corrections that already speak of a record: `node scripts/find.mjs 14491102 CAN1075150`.
// A value matches when it equals, as text, a key of the record or of the target, the value the source held, or the
// corrected value. Run it before writing a correction: an existing one is confirmed or disputed, never written twice.
import { readCorrections } from "./lib.mjs";

const wanted = process.argv.slice(2).map((v) => v.trim().toLowerCase()).filter(Boolean);
if (!wanted.length) {
  console.error("Folosire: node scripts/find.mjs <valoare> [<valoare> …]   (un CUI, un id din SEAP, un număr de anunț, un nume exact)");
  process.exit(2);
}
const text = (v) => String(v).trim().toLowerCase();
let found = 0;
for (const row of readCorrections()) {
  if (row.error) continue;
  const c = row.value;
  const values = [...Object.values(c.record.key), ...Object.values(c.target?.key ?? {}), c.observed.value, c.corrected].filter((v) => v !== null && v !== undefined).map(text);
  if (!wanted.some((w) => values.includes(w))) continue;
  found++;
  console.log(`${c.id}  ${c.status}  ${c.kind} / ${c.action}  ${row.at}`);
  console.log(`  ${c.record.label ?? JSON.stringify(c.record.key)}: ${c.field ?? "rândul întreg"} = ${JSON.stringify(c.observed.value)}${c.corrected !== undefined ? ` → ${JSON.stringify(c.corrected)}` : ""}${c.target ? ` → ${JSON.stringify(c.target.key)}` : ""}`);
  console.log(`  ${c.reasoning}`);
}
console.log(found ? `\n${found === 1 ? "O corectură" : `${found} corecturi`}.` : "Nicio corectură nu numește aceste valori.");
