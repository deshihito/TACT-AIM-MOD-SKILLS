#!/usr/bin/env node
// check-records: fixed-length record shapes + position-correspondence lists.
// Usage: node check-records.mjs <mod-repo>
import { loadList, penSList, loadPenAll, splitFixed, report } from './lib.mjs';
const repo = process.argv[2] || '.';
const errors = [], warnings = [];

const item = loadList(repo, 'Item_list.ts');
let itemCount = null;
if (!item) errors.push('Item_list.ts not found');
else {
  const { records, remainder } = splitFixed(item, 14);
  itemCount = records.length;
  if (remainder) errors.push(`Item_list length ${item.length} is not a multiple of 14 (remainder ${remainder})`);
  records.forEach((r, i) => { if (r[13] !== '') errors.push(`Item_list record ${i} (${r[0]}) terminator field 13 is not ""`); });
  console.log(`Item_list: ${itemCount} records x14`);
}
const eng = loadList(repo, 'English_weapon_name.ts');
if (!eng) warnings.push('English_weapon_name.ts not found');
else {
  console.log(`English_weapon_name: ${eng.length} entries`);
  if (itemCount !== null && eng.length !== itemCount) errors.push(`English_weapon_name count ${eng.length} != Item_list records ${itemCount}`);
}
const ch = loadList(repo, 'Character_2.ts');
if (ch) { const { records, remainder } = splitFixed(ch, 15); if (remainder) errors.push(`Character_2 length ${ch.length} % 15 = ${remainder}`); console.log(`Character_2: ${records.length} records x15`); }
else warnings.push('Character_2.ts not found');
const tree = loadList(repo, 'Character_tree.ts');
if (tree) {
  const { records, remainder } = splitFixed(tree, 10);
  if (remainder) errors.push(`Character_tree length ${tree.length} % 10 = ${remainder}`);
  if (ch && records.length !== ch.length / 15) warnings.push(`Character_tree records ${records.length} != Character_2 records ${ch.length / 15}`);
  records.forEach((r, i) => { const link = r[6]; if (link !== '' && !(typeof link === 'string' && link.startsWith('m')) && Number.isNaN(Number(link))) warnings.push(`Character_tree record ${i} (${r[0]}) link "${link}" is not numeric/seasonal`); });
  console.log(`Character_tree: ${records.length} records x10`);
} else warnings.push('Character_tree.ts not found');

const buff = loadList(repo, 'Buff.ts');
const pen = loadPenAll(repo);
const buffName = penSList(pen, 'Buff_name');
if (buff) {
  const { records, remainder } = splitFixed(buff, 20);
  if (remainder) errors.push(`Buff length ${buff.length} % 20 = ${remainder}`);
  console.log(`Buff: ${records.length} records x20`);
  if (buffName) {
    console.log(`Buff_name: ${buffName.length} entries`);
    const n = Math.min(records.length, buffName.length);
    for (let i = 0; i < n; i++) if (String(records[i][0]) !== String(buffName[i])) errors.push(`Buff position ${i}: table name "${records[i][0]}" != Buff_name "${buffName[i]}" (position correspondence broken)`);
    if (records.length !== buffName.length) warnings.push(`Buff table records ${records.length} != Buff_name ${buffName.length}: new buffs must be inserted at position ${buffName.length}, not appended`);
  } else warnings.push('Buff_name SList not found in Pen_All.ts');
} else warnings.push('Buff.ts not found');
process.exit(report('check-records', errors, warnings));
