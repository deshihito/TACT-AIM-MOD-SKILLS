#!/usr/bin/env node
// Fixture self-test: good fixture must pass all checks (0 errors),
// bad fixture must be caught by every check. Run: node test-fixtures.mjs
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
function run(script, repo, extra = []) {
  try { const out = execFileSync('node', [join(here, script), repo, ...extra], { encoding: 'utf8' }); return { code: 0, out }; }
  catch (e) { return { code: e.status ?? 1, out: (e.stdout || '') + (e.stderr || '') }; }
}
let fail = 0;
const expect = (label, cond, detail) => { console.log((cond ? 'PASS ' : 'FAIL ') + label + (detail ? ' — ' + detail : '')); if (!cond) fail++; };
for (const s of ['check-records.mjs', 'check-bullet-program.mjs', 'check-names.mjs', 'check-costumes.mjs']) {
  const g = run(s, join(here, 'fixtures/good'));
  expect(`good/${s}`, g.code === 0, g.out.trim().split('\n').pop());
}
const bad = join(here, 'fixtures/bad');
let r = run('check-records.mjs', bad);
expect('bad/check-records catches English count + Buff misalignment + Character length', r.code === 1 && r.out.includes('English_weapon_name count') && r.out.includes('position correspondence'), '');
r = run('check-bullet-program.mjs', bad);
expect('bad/check-bullet-program catches Length swallowing Damage + mention-before-definition', r.code === 1 && r.out.includes('swallowed') && r.out.includes('first occurrence'), '');
r = run('check-names.mjs', bad, ['--signal', '信号弾']);
expect('bad/check-names catches signal item idx10 != own name', r.code === 1 && r.out.includes('signal item'), '');
r = run('check-costumes.mjs', bad, ['--require', ':悪い銃,*悪い銃']);
expect('bad/check-costumes catches missing :costume, * outside block, manifest mismatch', r.code === 1 && r.out.includes('missing') && r.out.includes('outside') && r.out.includes('two-place'), '');
console.log(fail ? `${fail} fixture expectation(s) FAILED` : 'all fixture expectations passed');
process.exit(fail ? 1 : 0);
