// node --test tools/budget.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({
  // The app leaves out ".ts", and pictures are only names here.
  resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)),
});
globalThis.require = () => 0;
const { budgetAfter, pace, warning } = await import('../src/data/budget.ts');
const slip = (date, cents) => ({ id: date, date, lines: [{ p: { id: 'x' }, qty: 1, price: cents }] }), show = (c) => `N$${c / 100}`;
const at = (list, now, budget = 100000, rhythm = '') => pace(list, budget, rhythm, now);
const two = [slip('2026-12-03', 30000), slip('2026-12-10', 20000)];
test('says when the budget runs out at this pace', () => {
  const p = at(two, '2026-12-12'); assert.equal(p.state, 'pace'); assert.equal(p.on, '2026-12-24');
  assert.deepEqual(warning(p, show), ['You may go over around 24 December', 'At this pace. N$500 left, 19 days to go']);
  assert.ok(!warning(p, show, true).join().includes('N$'));
});
test('makes no guess too early, after one slip, for one big shop, or when the month ends first', () => {
  assert.equal(at(two.slice(0, 1), '2026-12-05').state, 'fine'); assert.equal(at([slip('2026-12-10', 60000)], '2026-12-12').state, 'fine');
  assert.equal(at(two, '2026-12-12', 100000, 'payday').state, 'fine'); assert.equal(at(two, '2026-12-28').state, 'fine'); assert.equal(at([], '2026-12-12').state, 'fine');
  assert.equal(at([slip('2026-12-01', 0), slip('2026-12-02', 1)], '2026-12-12').state, 'fine');
});
test('80%, all of it, and over', () => {
  const near = [...two, slip('2026-12-20', 30000)];
  assert.equal(at(near.map((s) => s), '2026-12-31').state, 'near'); assert.deepEqual(warning(at(near, '2026-12-31'), show), ['N$200 left for December', '80% used, last day of December']);
  assert.equal(at([...two, slip('2026-12-20', 29999)], '2026-12-31').state, 'fine');
  assert.deepEqual(warning(at([slip('2026-12-02', 100000)], '2026-12-30'), show), ['Your December budget is used up', '1 day to go']);
  assert.deepEqual(warning(at([slip('2026-12-02', 100001)], '2026-12-04'), show), ['N$0.01 over your December budget', '27 days to go']);
});
test('a new month starts clean, and a slip knows when it passes 80%', () => {
  assert.equal(at([slip('2026-12-20', 200000)], '2027-01-01').state, 'fine');
  assert.ok(budgetAfter(two, '2026-12-20', 30000, 100000).neared); assert.ok(!budgetAfter(two, '2026-12-20', 60000, 100000).neared); assert.ok(budgetAfter(two, '2026-12-20', 60000, 100000).crossed);
});
