// Shared parsing helpers for TACT-AIM MOD data checks. Dependency-free Node ESM.
// Targets a MOD repo (Coding mode layout):
//   src/generated/lists/stage/*.ts   (1 list per file, `const initial: SVal[] = [...]`)
//   src/distilled/Pen_All.ts         (SList literals + costumes table)
//   tools/costumes-manifest.json   (costume manifest, array of {name, ...}; optional)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function parseTsArray(text, marker) {
  const i = text.indexOf(marker);
  if (i < 0) return null;
  const m2 = /[=(]\s*\[/.exec(text.slice(i));
  if (!m2) throw new Error('array start not found after ' + marker);
  const start = i + m2.index + m2[0].length - 1;
  // find matching ] accounting for strings
  let depth = 0, inStr = false, esc = false;
  for (let j = start; j < text.length; j++) {
    const c = text[j];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) return JSON.parse(text.slice(start, j + 1)); }
  }
  throw new Error('unterminated array after ' + marker);
}

export function loadList(repo, file) {
  const p = join(repo, 'src/generated/lists/stage', file);
  if (!existsSync(p)) return null;
  return parseTsArray(readFileSync(p, 'utf8'), 'const initial');
}

export function loadPenAll(repo) {
  const p = join(repo, 'src/distilled/Pen_All.ts');
  if (existsSync(p)) return readFileSync(p, 'utf8');
  // Split layout: src/distilled/Pen_All/*.ts (assets.ts = costumes, state.ts = SLists, ...)
  const dir = join(repo, 'src/distilled/Pen_All');
  if (existsSync(dir)) return readdirSync(dir).filter(f => f.endsWith('.ts')).sort().map(f => readFileSync(join(dir, f), 'utf8')).join('\n');
  return null;
}

export function penSList(penText, varName) {
  if (!penText) return null;
  const m = penText.match(new RegExp(varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*= new SList\\('));
  if (!m) return null;
  return parseTsArray(penText.slice(m.index), 'new SList(');
}

export function penCostumes(penText) {
  if (!penText) return [];
  const names = [];
  const re = /\{\s*name:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  const ci = penText.indexOf('this.costumes');
  const seg = ci >= 0 ? penText.slice(ci) : penText;
  while ((m = re.exec(seg))) { try { names.push(JSON.parse('"' + m[1] + '"')); } catch { names.push(m[1]); } }
  return names;
}

export function loadManifest(repo) {
  const p = join(repo, 'tools/costumes-manifest.json');
  if (!existsSync(p)) return null;
  const d = JSON.parse(readFileSync(p, 'utf8'));
  return Array.isArray(d) ? d.map(e => e.name) : Object.keys(d);
}

// Split a flat fixed-length list into records; records of Bullet_list are ""-terminated variable length.
export function splitTerminated(flat) {
  const recs = []; let cur = [];
  for (const v of flat) { if (v === '') { recs.push(cur); cur = []; } else cur.push(v); }
  if (cur.length) recs.push({ __unterminated: true, fields: cur });
  return recs;
}
export function splitFixed(flat, n) {
  const recs = [];
  for (let i = 0; i + n <= flat.length; i += n) recs.push(flat.slice(i, i + n));
  return { records: recs, remainder: flat.length % n };
}

export function report(title, errors, warnings) {
  for (const w of warnings) console.log('WARN  ' + w);
  for (const e of errors) console.log('ERROR ' + e);
  console.log(`${title}: ${errors.length} error(s), ${warnings.length} warning(s)`);
  return errors.length ? 1 : 0;
}
