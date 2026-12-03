#!/usr/bin/env node
// check-bullet-program: Bullet_list arity (esp. Length=8) + spawn-mention ordering.
// Usage: node check-bullet-program.mjs <mod-repo>
import { loadList, penSList, loadPenAll, splitTerminated, report } from './lib.mjs';
const repo = process.argv[2] || '.';
const errors = [], warnings = [];
export const ARITY = { 'Step':1,'Search first':2,'Homing':2,'Mouse homing':2,'CS val':3,'IF':3,'Stamp':3,'Mine stamp':3,'Screen stamp':3,'Sword damage':4,'Delete':6,'Break wall':6,'Create':7,'Length':8,'Damage':9,'Guard':8 };
const SPAWN_OPS = { 'Length': [2,8], 'Delete': [1,6], 'Create': [1,7] }; // arg ranges that hold spawn names

const flat = loadList(repo, 'Bullet_list.ts');
if (!flat) { console.log('ERROR Bullet_list.ts not found'); process.exit(1); }
const recs = splitTerminated(flat);
const starts = new Map(); // program name -> flat index of record start
let pos = 0; const recStart = [];
for (const r of recs) { recStart.push(pos); if (!r.__unterminated && r.length) { if (!starts.has(String(r[0]))) starts.set(String(r[0]), pos); pos += r.length + 1; } }
console.log(`Bullet_list: ${recs.length} programs, ${flat.length} tokens`);

for (const r of recs) {
  if (r.__unterminated) { errors.push(`unterminated record starting "${r.fields[0]}"`); continue; }
  const name = String(r[0]);
  let i = 1;
  while (i < r.length) {
    const tok = String(r[i]);
    if (Object.hasOwn(ARITY, tok)) {
      const a = ARITY[tok];
      if (i + a >= r.length && i + 1 + a > r.length) { /* fallthrough to check below */ }
      if (i + 1 + a > r.length) { warnings.push(`${name}: op "${tok}" at token ${i} needs ${a} args, only ${r.length - i - 1} remain before record end (truncated final op; verify against the runtime's reading)`); break; }
      // Length/Delete/Create spawn slots must not swallow an op name
      if (SPAWN_OPS[tok]) {
        const [s, e] = SPAWN_OPS[tok];
        for (let k = s; k < e && i + k < r.length; k++) {
          const v = String(r[i + k]);
          if (Object.hasOwn(ARITY, v)) errors.push(`${name}: "${tok}" spawn slot ${k} holds op name "${v}" (op was swallowed as a spawn product; for Length use "-" x6 to expire silently)`);
        }
      }
      i += 1 + a;
    } else i++;
  }
}
// Mention ordering: first occurrence of each program name must be at its record start.
const KNOWN_EXCEPTIONS = new Set(['IF END']);
const pen = loadPenAll(repo);
const bulletNames = penSList(pen, 'Bullet_name') || [...starts.keys()];
for (const bn of bulletNames) {
  const name = String(bn);
  const first = flat.findIndex(v => String(v) === name);
  if (first < 0) { warnings.push(`Bullet_name "${name}" has no occurrence in Bullet_list`); continue; }
  if (starts.get(name) !== first) {
    const msg = `"${name}": first occurrence at flat ${first}, record start at ${starts.get(name)} (itemNum resolves to the mention, program would not run)`;
    if (KNOWN_EXCEPTIONS.has(name)) warnings.push('known exception: ' + msg); else errors.push(msg);
  }
}
process.exit(report('check-bullet-program', errors, warnings));
