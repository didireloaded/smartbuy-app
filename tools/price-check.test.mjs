// node --test tools/price-check.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { checkPrices } = await import('../src/data/price-check.ts'), { readSlip } = await import('../src/data/read-slip.ts'), { specialsStart } = await import('../src/data/calendar.ts');
const NOW = '2026-12-23', one = (name, price, more = {}, slip = {}) => checkPrices({ date: '2026-12-21', branch: 'Katutura', lines: [{ name, qty: 1, price, ...more }], ...slip }, NOW);
test('paying the normal price for a special is found', () => {
  const c = one('Farm loaf 800g', 2599); assert.equal(c.cents, 400); assert.equal(c.over[0].sure, true);
  assert.equal(one('Farm loaf', 2599).over[0].sure, false);
  assert.equal(one('FARM LOAF', 2599, { qty: 2 }).cents, 800);
  assert.equal(one('Large egg 10s', 3799).cents, 500);
});
test('the special price, or less, is right', () => { for (const n of [2199, 1999]) assert.deepEqual(one('Farm loaf', n), { over: [], cents: 0, right: 1 }); });
test('it stays quiet when it can’t know', () => {
  const quiet = (c) => assert.equal(c.over.length + c.right, 0);
  quiet(one('Farm loaf 400g', 2599)); quiet(one('Chocolate peanut butter', 4199)); quiet(one('Milk', 2599)); quiet(one('Boerewors', 11230)); quiet(one('Tomatoes', 2999)); quiet(one('Farm loaf', 4999));
  quiet(one('Farm loaf', 2599, {}, { date: '2026-12-05' })); quiet(one('Farm loaf', 2599, {}, { branch: undefined })); quiet(one('Farm loaf', 2599, {}, { branch: 'Nowhere' }));
  quiet(checkPrices({ date: '2026-12-21', branch: 'Dar es Salaam', lines: [{ name: 'Farm loaf', qty: 1, price: 2599 }] }, NOW));
  quiet(checkPrices({ date: '2026-12-21', branch: 'Katutura', lines: [{ name: 'Farm loaf', qty: 1, price: 2599 }] }, '2027-01-15'));
});
test('a discount counts, on its own line or all together at the end', () => {
  assert.equal(one('Farm loaf', 2599, { off: 400 }).cents, 0);
  assert.equal(checkPrices({ date: '2026-12-21', branch: 'Katutura', lines: [{ name: 'Farm loaf', qty: 1, price: 2599 }, { name: 'Milk', qty: 1, price: 2000, off: 400 }] }, NOW).cents, 0);
});
test('weighed products go by the price for a kilogram', () => {
  const r = readSlip('WB KATUTURA\n21/12/2026\nBOEREWORS\n1.250 kg @ 119.99 149.99\nTOMATOES 0.500 kg @ 24.99 12.50\nTOTAL 162.49', NOW);
  const c = checkPrices({ date: r.date, branch: 'Katutura', lines: r.lines }, NOW);
  assert.equal(r.lines[0].kg, 11999); assert.equal(c.cents, 2500); assert.equal(c.over[0].per, ' a kg'); assert.equal(c.right, 1);
});
test('a later round starts the day after the last one ended', () => { assert.equal(specialsStart('2027-01-07'), '2027-01-07'); assert.equal(specialsStart('2027-01-20'), '2027-01-07'); assert.equal(specialsStart(NOW), '2026-12-08'); });
