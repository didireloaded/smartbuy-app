// node --test tools/plan.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { braai, dueBack, review, week } = await import('../src/data/plan.ts'), { slipsWith } = await import('../src/data/slips.ts'), { addDays, daysBetween } = await import('../src/data/calendar.ts');
const slip = (date, cents, id = 'own-x') => ({ id: date + cents, date, lines: [{ p: { id, name: 'X', size: '', aisle: 'Pantry', now: -1, was: -1 }, qty: 1, price: cents }] });
test('weeks start on payday and stop at the next one', () => {
  for (let d = '2026-12-22'; d < '2028-03-02'; d = addDays(d, 1)) for (const p of [1, 15, 25, 31]) {
    const w = week([], 100000, p, d); assert.ok(w.start <= d && d <= w.end && w.end < w.next, `${d} ${p}`); assert.ok(daysBetween(w.start, w.end) < 7); assert.ok(w.toPayday > 0 && w.toPayday <= 31);
  }
  assert.equal(week([], 100000, 0, '2026-12-23'), null);
});
test('overspending one week lowers the next, and the weeks add up to the budget', () => {
  const calm = week([slip('2026-12-26', 20000)], 100000, 25, '2027-01-02'), wild = week([slip('2026-12-26', 60000)], 100000, 25, '2027-01-02');
  assert.ok(wild.plan < calm.plan);
  let sum = 0, slips = []; for (let d = '2026-12-25'; d < '2027-01-25'; d = addDays(d, 7)) { const w = week(slips, 100000, 25, d); sum += w.plan; if (w.plan) slips = [...slips, slip(d, w.plan)]; }
  assert.ok(Math.abs(sum - 100000) <= 1, `${sum}`);
  assert.equal(week([slip('2026-12-26', 200000)], 100000, 25, '2027-01-02').plan, 0);
});
test('a month review tells the truth about the built-in slips', () => {
  const show = (c) => `N$${(c / 100).toFixed(2)}`, all = slipsWith([], [], '2026-12-22'), r = review(all, '2026-11', 120000, show);
  assert.equal(r.total, 68186); assert.ok(r.up && r.up[1] > 0); assert.ok(r.dearer.every((x) => x.now > x.was)); assert.ok(r.tip.id);
  assert.equal(review(all, '2025-01', 120000, show), null);
});
test('a braai follows the number of people and what they don’t eat', () => {
  const yes = () => true, qty = (l, n) => l.find((x) => x.name === n)?.qty ?? 0;
  const ten = braai(10, 0, [], yes), two = braai(2, 0, [], yes); assert.equal(qty(ten, 'Boerewors'), 2); assert.ok(qty(ten, 'Farm loaf') >= qty(two, 'Farm loaf'));
  const green = braai(6, 2, ['meat', 'gluten'], yes); assert.ok(!green.some((x) => x.aisle === 'Butchery' || x.name === 'Farm loaf')); assert.ok(qty(green, 'Mealies'));
  assert.ok(!braai(6, 0, ['halal'], yes).some((x) => x.name === 'Boerewors')); assert.ok(braai(4, 0, [], () => false).every((x) => !x.id));
  for (const x of braai(1, 0, [], yes)) assert.ok(x.qty >= 1 && Number.isInteger(x.qty));
});
test('returns come up in the last three days only', () => { assert.deepEqual(dueBack({ a: '2026-12-26', b: '2026-12-27', c: '2026-12-22' }, '2026-12-23').map(([k]) => k), ['a']); });
