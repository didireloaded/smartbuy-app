// node --test tools/budget.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({
  // The app leaves out ".ts", and pictures are only names here.
  resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)),
});
globalThis.require = () => 0;
const { budgetAfter, inRange, isOver, LEAST, MOST, pace, readAmount, warning, wentOver } = await import('../src/data/budget.ts');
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
// The month from the first idea for this: N$10,000 to spend, and slips that go past it.
const TEN = 1000000, NOW = '2026-12-25', on = [slip('2026-12-03', 600000), slip('2026-12-10', 400000)], over = [...on, slip('2026-12-20', 25000)];
test('N$10,000 to spend: exactly that is fine, and one cent more is over', () => {
  assert.ok(!isOver(on, TEN, NOW)); assert.ok(!wentOver(on.slice(0, 1), on, TEN, NOW));
  const cent = [...on, slip('2026-12-20', 1)]; assert.ok(isOver(cent, TEN, NOW)); assert.ok(wentOver(on, cent, TEN, NOW));
  assert.ok(wentOver([], [slip('2026-12-20', 1200000)], TEN, NOW)); assert.ok(!isOver([], TEN, NOW));
});
test('the slip that goes over sets it off once, and the next one doesn’t', () => {
  assert.ok(wentOver(on, over, TEN, NOW)); assert.ok(!wentOver(over, [...over, slip('2026-12-21', 90000)], TEN, NOW)); assert.ok(!wentOver(over, over, TEN, NOW));
});
test('a slip from another month never sets it off', () => {
  assert.ok(!wentOver(on, [...on, slip('2026-11-28', 900000)], TEN, NOW)); assert.ok(!wentOver(on, [...on, slip('2025-12-20', 900000)], TEN, NOW));
  // Nor does last month going over, or a day that hasn't come yet.
  assert.ok(!wentOver([], [slip('2026-12-20', 1200000)], TEN, '2027-01-01')); assert.ok(!isOver([...on, slip('2026-12-31', 5000)], TEN, NOW));
});
test('mending a slip can set it off, and moving it out of the month brings it back', () => {
  const wrong = [...on.slice(0, 1), slip('2026-11-10', 400001)], right = [...on.slice(0, 1), slip('2026-12-10', 400001)];
  assert.ok(wentOver(wrong, right, TEN, NOW)); assert.ok(!wentOver(right, wrong, TEN, NOW)); assert.ok(!isOver(wrong, TEN, NOW));
});
test('back within the budget, and over it again', () => {
  assert.ok(!isOver(over.slice(0, 2), TEN, NOW)); assert.ok(!isOver(over, 1025000, NOW)); assert.ok(isOver(over, 1024999, NOW)); assert.ok(!isOver(over, TEN, '2027-01-01'));
  assert.ok(wentOver(over.slice(0, 2), over, TEN, NOW));
});
test('the red text and the words never disagree', () => {
  for (const [list, budget] of [[on, TEN], [over, TEN], [[], TEN], [over, 1025000], [two, 100000]]) assert.equal(isOver(list, budget, NOW), at(list, NOW, budget).state === 'over');
  assert.deepEqual(warning(at(over, NOW, TEN), show), ['N$250 over your December budget', '6 days to go']); assert.deepEqual(warning(at(over, NOW, TEN), show, true), ['Over your December budget', '6 days to go']);
});
test('reads a budget the way people type it', () => {
  for (const t of ['10000', '10 000', '10,000', '10.000', 'N$10000', 'N$ 10 000', '10,000.00', '10.000,00', ' 10\u202f000 ']) assert.equal(readAmount(t), TEN, t);
  assert.equal(readAmount('12,500'), 1250000); assert.equal(readAmount('1,250.5'), 125050); assert.equal(readAmount('750,99'), 75099); assert.equal(readAmount('100000'), MOST); assert.equal(readAmount('1,000,000'), 100000000);
  assert.equal(readAmount('10,'), 1000); assert.equal(readAmount('0'), 0); for (const t of ['', '  ', 'N$', '.', 'ten']) assert.equal(readAmount(t), null, t);
});
test('a budget stays between N$50 and N$100,000', () => {
  assert.equal(LEAST, 5000); assert.equal(MOST, 10000000); assert.equal(inRange(TEN), TEN); assert.equal(inRange(2500000), 2500000); assert.equal(inRange(0), LEAST); assert.equal(inRange(MOST + 1), MOST);
});
