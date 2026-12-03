#!/usr/bin/env node
// check-costumes: two-place registration (Pen_All costumes vs mythology-costumes.json manifest),
// "*" shop contiguous block, and required costume sets.
// Usage: node check-costumes.mjs <mod-repo> [--require Name1,Name2,...]
//   Without --require, missing derived costumes (:name / ^name / banner) are warnings
//   (some are legitimately absent in the original). With --require they are errors.
import { loadPenAll, penCostumes, loadManifest, penSList, splitFixed, loadList, report } from './lib.mjs';
const args = process.argv.slice(2);
const repo = args.find(a => !a.startsWith('--')) || '.';
const reqIdx = args.indexOf('--require');
const required = reqIdx >= 0 ? args[reqIdx + 1].split(',') : [];
const errors = [], warnings = [];

const pen = loadPenAll(repo);
if (!pen) { console.log('ERROR Pen_All.ts not found'); process.exit(1); }
const costumes = penCostumes(pen);
const cset = new Set(costumes);
const manifest = loadManifest(repo);
console.log(`Pen_All costumes=${costumes.length} unique=${cset.size}` + (manifest ? ` manifest=${manifest.length}` : ' manifest=none'));
if (manifest) for (const n of manifest) if (!cset.has(n)) errors.push(`manifest costume "${n}" is not in Pen_All costumes (two-place registration broken)`);
// "*" contiguous block: longest run of *-prefixed costume names in Pen_All order
let best = 0, run = 0, bestEnd = -1;
costumes.forEach((n, i) => { run = n.startsWith('*') ? run + 1 : 0; if (run > best) { best = run; bestEnd = i; } });
console.log(`"*" shop block: longest contiguous run = ${best} (ends at index ${bestEnd})`);
const inBlock = new Set(costumes.slice(bestEnd - best + 1, bestEnd + 1));
for (const n of required) {
  if (!cset.has(n)) errors.push(`required costume "${n}" is missing`);
  else if (n.startsWith('*') && !inBlock.has(n)) errors.push(`required costume "${n}" exists but is outside the "*" contiguous block (will not appear in shop)`);
}
// Derived-set warnings
const bulletName = penSList(pen, 'Bullet_name') || [];
let missBullet = 0;
for (const b of bulletName) if (!cset.has(':' + b)) missBullet++;
if (missBullet) warnings.push(`${missBullet}/${bulletName.length} Bullet_name entries have no ":name" costume (some are legitimately absent; use --require for new content)`);
const buffName = penSList(pen, 'Buff_name') || [];
let missBuff = 0;
for (const b of buffName) if (!cset.has('^' + b)) missBuff++;
if (missBuff) warnings.push(`${missBuff}/${buffName.length} Buff_name entries have no "^name" icon costume`);
const ch = loadList(repo, 'Character_2.ts');
if (ch) { const { records } = splitFixed(ch, 15); let miss = 0; for (const r of records) if (!cset.has(String(r[0]) + ' banner')) miss++; if (miss) warnings.push(`${miss}/${records.length} characters have no "name banner" costume`); }
process.exit(report('check-costumes', errors, warnings));
