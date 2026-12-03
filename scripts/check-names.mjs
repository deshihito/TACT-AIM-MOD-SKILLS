#!/usr/bin/env node
// check-names: name consistency across Item_list / Bullet_list / Bullet_name / English names, idx10 rule.
// idx10 is the bullet PROGRAM name (distilled cloud.ts:391 -> Player_shot weapon). It may legitimately
// differ from the item's own name (16 such items in distilled). An idx10 that does not resolve to a
// program / Bullet_name entry is a WARNING, not an error: guard items and create_type keywords are
// legitimate exceptions (Shot_create constructs the real program name, e.g. C<name> for guards;
// distilled itself has 9 such items). A NEW weapon whose idx10 resolves nowhere is almost certainly
// a mistake, so the warning names it individually.
// idx12 is the firing SOUND name, not a program reference; it is not checked here.
// Usage: node check-names.mjs <mod-repo> [--signal Name1,Name2]
//   --signal: items whose processing depends on their own name via the decode path;
//             for these, idx10 != own name is an ERROR. Others are informational.
import { loadList, penSList, loadPenAll, splitFixed, splitTerminated, report } from './lib.mjs';
const args = process.argv.slice(2);
const repo = args.find(a => !a.startsWith('--')) || '.';
const sigIdx = args.indexOf('--signal');
const signals = new Set(sigIdx >= 0 ? args[sigIdx + 1].split(',') : []);
const errors = [], warnings = []; let diffCount = 0;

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
  const name = String(r[0]), idx10 = String(r[10]);
  if (idx10 !== name) {
    diffCount++;
    if (signals.has(name)) errors.push(`"${name}": idx10 (program name) is "${idx10}", not its own name [signal item: idx10 must be its own name]`);
  }
  if (idx10 !== '' && !programs.has(idx10) && !bnSet.has(idx10)) {
    warnings.push(`"${name}": idx10 program name "${idx10}" does not resolve to any Bullet_list program or Bullet_name entry (legitimate for guard items / create_type keywords whose real program name is constructed by Shot_create; for a new weapon this means decoded shots silently create nothing)`);
  }
}
if (diffCount) warnings.push(`${diffCount} items have idx10 != own name (legitimate when idx10 names an existing program, e.g. a shared/derived program)`);
const eng = loadList(repo, 'English_weapon_name.ts');
if (eng && eng.length !== items.length) errors.push(`English_weapon_name count ${eng.length} != Item_list records ${items.length}`);
process.exit(report('check-names', errors, warnings));
