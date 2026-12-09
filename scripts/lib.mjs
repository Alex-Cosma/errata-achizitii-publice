// Reading and checking the repository's files. No dependencies: `node scripts/validate.mjs` runs on a bare Node 20+.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const readJson = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));

/** Every line of corrections/<kind>.jsonl, with where it stands. A line that is not JSON has `error` instead of `value`. */
export function readCorrections() {
  const rows = [];
  for (const file of readdirSync(join(ROOT, "corrections")).filter((f) => f.endsWith(".jsonl")).sort()) {
    const lines = readFileSync(join(ROOT, "corrections", file), "utf8").split("\n");
    if (lines.at(-1) === "") lines.pop();
    lines.forEach((line, i) => {
      const at = `corrections/${file}:${i + 1}`;
      try { rows.push({ at, file, line, value: JSON.parse(line) }); } catch (e) { rows.push({ at, file, error: `nu e JSON: ${e.message}` }); }
    });
  }
  return rows;
}

/** Every rules/<id>.md: the header's `key: value` lines as an object, and the text under it. */
export function readRules() {
  const rules = [];
  for (const file of readdirSync(join(ROOT, "rules")).filter((f) => f.endsWith(".md")).sort()) {
    const at = `rules/${file}`;
    const text = readFileSync(join(ROOT, "rules", file), "utf8");
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
    if (!m) { rules.push({ at, file, error: "lipsește antetul dintre două rânduri `---`" }); continue; }
    const head = {};
    let error = null;
    for (const line of m[1].split("\n").filter((l) => l.trim() !== "")) {
      const kv = /^([A-Za-z]+): (.+)$/.exec(line);
      if (!kv) { error = `rând de antet neînțeles: „${line}”`; break; }
      head[kv[1]] = /^-?\d+$/.test(kv[2]) ? Number(kv[2]) : kv[2].trim();
    }
    rules.push(error ? { at, file, error } : { at, file, head, body: m[2] });
  }
  return rules;
}

const typeOf = (v) => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
const isUri = (s) => { try { return /^https?:$/.test(new URL(s).protocol); } catch { return false; } };

/**
 * The part of JSON Schema the two schemas use: type, enum, pattern, minLength, minItems, minProperties, required,
 * properties, additionalProperties: false, items, format (date, uri) and $ref to the schema's own $defs.
 */
export function check(value, schema, root = schema, path = "") {
  if (schema.$ref) return check(value, root.$defs[schema.$ref.replace("#/$defs/", "")], root, path);
  const errors = [], where = path || "rândul", t = typeOf(value);
  if (schema.type) {
    const types = [schema.type].flat();
    if (!types.includes(t) && !(t === "integer" && types.includes("number"))) return [`${where}: trebuie ${types.join(" sau ")}, e ${t}`];
  }
  if (schema.enum && !schema.enum.includes(value)) return [`${where}: „${value}” nu e una dintre ${schema.enum.join(", ")}`];
  if (t === "string") {
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${where}: „${value}” nu are forma ${schema.pattern}`);
    if (schema.minLength && value.length < schema.minLength) errors.push(`${where}: prea scurt (cel puțin ${schema.minLength} caractere)`);
    if (schema.format === "date" && !isDate(value)) errors.push(`${where}: „${value}” nu e o zi de forma AAAA-LL-ZZ`);
    if (schema.format === "uri" && !isUri(value)) errors.push(`${where}: „${value}” nu e o adresă http(s)`);
  }
  if (t === "array") {
    if (schema.minItems && value.length < schema.minItems) errors.push(`${where}: cel puțin ${schema.minItems}`);
    if (schema.items) value.forEach((v, i) => errors.push(...check(v, schema.items, root, `${path}[${i}]`)));
  }
  if (t === "object") {
    const keys = Object.keys(value);
    if (schema.minProperties && keys.length < schema.minProperties) errors.push(`${where}: gol`);
    for (const k of schema.required ?? []) if (!(k in value)) errors.push(`${where}: lipsește „${k}”`);
    for (const k of keys) {
      const sub = schema.properties?.[k];
      if (sub) errors.push(...check(value[k], sub, root, path ? `${path}.${k}` : k));
      else if (schema.additionalProperties === false) errors.push(`${where}: câmp necunoscut „${k}”`);
    }
  }
  return errors;
}

/** A reference table (reference/<name>.csv): plain cells, no quotes, the first line names the columns. */
export function readTable(name) {
  const lines = readFileSync(join(ROOT, "reference", `${name}.csv`), "utf8").split("\n");
  if (lines.at(-1) === "") lines.pop();
  const columns = lines[0].split(",");
  return { columns, rows: lines.slice(1).map((line, i) => ({ at: `reference/${name}.csv:${i + 2}`, line, cells: line.split(","), value: Object.fromEntries(line.split(",").map((c, j) => [columns[j], c])) })) };
}

/** A name that reads as a natural person's registration: such rows are described by a rule, never listed. */
export const PERSON = /\b(P\.?F\.?A\.?|PERSOAN[AĂ] FIZIC[AĂ]|CABINET(UL)? INDIVIDUAL|[IÎ]NTREPRINDERE(A)? (INDIVIDUAL[AĂ]|FAMILIAL[AĂ]))(?![\p{L}\p{N}])/iu;
