#!/usr/bin/env node
// check-names: name consistency across Item_list / Bullet_list / Bullet_name / English names, idx10 rule.
// Usage: node check-names.mjs <mod-repo> [--signal Name1,Name2]
//   --signal: items whose processing depends on their own name via the decode path;
//             for these, idx10 != own name is an ERROR. Others are warnings (legit costume-name cases exist).
import { loadList, penSList, loadPenAll, splitFixed, splitTerminated, report } from './lib.mjs';
const args = process.argv.slice(2);
const repo = args.find(a => !a.startsWith('--')) || '.';
const sigIdx = args.indexOf('--signal');
const signals = new Set(sigIdx >= 0 ? args[sigIdx + 1].split(',') : []);
const errors = [], warnings = []; let nonProgramRef = 0;

const item = loadList(repo, 'Item_list.ts');
const bullet = loadList(repo, 'Bullet_list.ts');
const pen = loadPenAll(repo);
const bulletName = penSList(pen, 'Bullet_name');
if (!item || !bullet) { console.log('ERROR Item_list.ts / Bullet_list.ts not found'); process.exit(1); }
const { records: items } = splitFixed(item, 14);
const programs = new Set(splitTerminated(bullet).filter(r => !r.__unterminated && r.length).map(r => String(r[0])));
const bnSet = new Set((bulletName || []).map(String));
console.log(`items=${items.length} programs=${programs.size} Bullet_name=${bnSet.size}`);

for (const p of programs) if (!bnSet.has(p)) warnings.push(`program "${p}" is not registered in Bullet_name`);
for (const r of items) {
  const name = String(r[0]), idx10 = String(r[10]), bulletRef = String(r[12]);
  if (idx10 !== name) {
    const msg = `"${name}": idx10 (decode-path name) is "${idx10}", not its own name`;
    if (signals.has(name)) errors.push(msg + ' [signal item: idx10 must be its own name]'); else warnings.push(msg);
  }
  if (bulletRef !== '-' && bulletRef !== '' && !programs.has(bulletRef) && !bnSet.has(bulletRef)) nonProgramRef++;
}
if (nonProgramRef) warnings.push(`${nonProgramRef} items have idx12 that is not a program/Bullet_name (create_type and effect names are legitimate there; only new weapons need idx12 = their program name)`);
const eng = loadList(repo, 'English_weapon_name.ts');
if (eng && eng.length !== items.length) errors.push(`English_weapon_name count ${eng.length} != Item_list records ${items.length}`);
process.exit(report('check-names', errors, warnings));
