#!/usr/bin/env node
// Checks every correction and every rule against the schemas and against the rules the schemas cannot say.
// `node scripts/validate.mjs`; exits 1 when something is wrong.
import { PERSON, check, readCorrections, readJson, readRules } from "./lib.mjs";

const correctionSchema = readJson("schema/correction.schema.json");
const ruleSchema = readJson("schema/rule.schema.json");
const kinds = readJson("kinds.json");
const contributors = readJson("contributors.json");
const today = new Date().toISOString().slice(0, 10);

const problems = [];
const bad = (at, message) => problems.push(`${at}: ${message}`);
const known = (at, names, what) => { for (const n of names ?? []) if (!contributors[n]) bad(at, `${what} „${n}” nu e în contributors.json`); };

const rules = readRules();
const ruleIds = new Set();
for (const r of rules) {
  if (r.error) { bad(r.at, r.error); continue; }
  const errors = check(r.head, ruleSchema);
  errors.forEach((e) => bad(r.at, e));
  if (errors.length) continue;
  const h = r.head;
  if (r.file !== `${h.id}.md`) bad(r.at, `fișierul trebuie să se numească ${h.id}.md`);
  if (ruleIds.has(h.id)) bad(r.at, `id repetat: ${h.id}`);
  ruleIds.add(h.id);
  if (!h.id.startsWith(`${h.proposedBy}-r`)) bad(r.at, `id-ul începe cu numele celui care propune (${h.proposedBy}-r…)`);
  const confirmed = h.confirmedBy ? h.confirmedBy.split(",").map((s) => s.trim()) : [];
  known(r.at, [h.proposedBy, ...confirmed], "contribuitorul");
  if (h.status === "verified" && !confirmed.some((c) => c !== h.proposedBy)) bad(r.at, "„verified” cere confirmarea altui contribuitor (confirmedBy)");
  if (h.affectedAt > today || h.created > today) bad(r.at, "dată din viitor");
  for (const heading of ["## Ce e greșit în sursă", "## Condiția", "## Ce se schimbă", "## Exemplu"])
    if (!r.body.includes(`\n${heading}\n`)) bad(r.at, `lipsește secțiunea „${heading}”`);
}

const ids = new Map();
const lastId = new Map();
const rows = readCorrections();
for (const row of rows) {
  const { at } = row;
  if (row.error) { bad(at, row.error); continue; }
  const c = row.value;
  const errors = check(c, correctionSchema);
  errors.forEach((e) => bad(at, e));
  if (errors.length) continue;

  if (ids.has(c.id)) bad(at, `id repetat: ${c.id} e și la ${ids.get(c.id)}`);
  ids.set(c.id, at);
  if (lastId.has(row.file) && lastId.get(row.file) >= c.id) bad(at, "rândurile unui fișier stau în ordinea id-ului");
  lastId.set(row.file, c.id);

  const kind = kinds[c.kind];
  if (!kind) bad(at, `felul „${c.kind}” nu e în kinds.json`);
  else if (!kind.actions.includes(c.action)) bad(at, `felul „${c.kind}” nu are acțiunea „${c.action}” (are: ${kind.actions.join(", ")})`);
  if (row.file !== `${c.kind}.jsonl`) bad(at, `o corectură de felul „${c.kind}” stă în corrections/${c.kind}.jsonl`);

  if (!c.id.startsWith(`${c.proposedBy}-`)) bad(at, `id-ul începe cu numele celui care propune (${c.proposedBy}-…)`);
  known(at, [c.proposedBy, ...(c.confirmedBy ?? []), ...(c.disputedBy ?? [])], "contribuitorul");

  const needsValue = c.action === "replace" || c.action === "classify";
  if (needsValue && (c.corrected === undefined || c.corrected === null)) bad(at, `„${c.action}” cere valoarea bună în „corrected”`);
  if (!needsValue && c.corrected !== undefined && c.corrected !== null) bad(at, `„${c.action}” nu are „corrected”`);
  const needsTarget = c.action === "merge-into" || c.action === "link";
  if (needsTarget !== (c.target !== undefined)) bad(at, needsTarget ? `„${c.action}” cere „target”` : `„${c.action}” nu are „target”`);
  if ((c.action === "link") !== (c.relation !== undefined)) bad(at, c.action === "link" ? "„link” cere „relation”" : "„relation” e doar pentru „link”");
  if (c.action === "replace" && c.corrected === c.observed.value) bad(at, "valoarea bună e aceeași cu cea din sursă");

  c.evidence.forEach((e, i) => { if (!e.url && !e.note) bad(at, `evidence[${i}]: o dovadă are „url” sau „note”`); });

  if (c.status === "verified" && !(c.confirmedBy ?? []).some((n) => n !== c.proposedBy)) bad(at, "„verified” cere confirmarea altui contribuitor (confirmedBy)");
  if (c.status === "disputed" && !(c.disputedBy?.length && c.statusNote)) bad(at, "„disputed” cere „disputedBy” și motivul în „statusNote”");
  if (c.status === "withdrawn" && !c.statusNote) bad(at, "„withdrawn” cere motivul în „statusNote”");

  if (c.rule && !ruleIds.has(c.rule)) bad(at, `regula „${c.rule}” nu există în rules/`);
  if (c.observed.at > today || c.created > today || (c.updated ?? "") > today) bad(at, "dată din viitor");
  if (c.updated && c.updated < c.created) bad(at, "„updated” e înainte de „created”");

  for (const name of [c.record.label, c.record.key.name, c.target?.label, c.target?.key.name])
    if (name && PERSON.test(name)) bad(at, `„${name}” pare numele unei persoane fizice: astfel de rânduri nu se listează`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} probleme.`);
  process.exit(1);
}
console.log(`În regulă: ${rows.length} corecturi în ${new Set(rows.map((r) => r.file)).size} fișiere, ${rules.length} reguli.`);
