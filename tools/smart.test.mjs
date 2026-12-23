// node --test tools/smart.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { answer, due, findSlips, shopDay, year, QUESTIONS } = await import('../src/data/smart.ts'), { slipsWith, total } = await import('../src/data/slips.ts'), { pasted } = await import('../src/data/list.ts'), { compare } = await import('../src/data/compare.ts'), { products } = await import('../src/data/catalogue.ts');
const now = '2026-12-23', slips = slipsWith([], [], '2026-12-22'), money = (c) => `N$${(c / 100).toFixed(2)}`, item = (id, qty = 1) => { const p = products.find((x) => x.id === id); return { id, name: p.name, aisle: p.aisle, qty, got: false, p }; };
const g = { slips, budget: 120000, items: [], now, avoid: [], here: () => true, money, points: { balance: 14620, pending: 1095, arrives: '2027-01-15', bonus: 1000, ends: '2027-01-31' } }, ask = (q, more = {}) => answer(q, { ...g, ...more });
const names = (t) => pasted(t).map((x) => `${x.qty} ${x.name}`);
test('a WhatsApp message becomes a list', () => {
  assert.deepEqual(names('[23/12/2026, 10:12:33] Ndapewa: Shopping list\n- 2 milk\n• Bread x2\n* eggs\n1. Sugar\n2) Salt and vinegar chips\n\nThanks'), ['2 Milk', '2 Bread', '1 Eggs', '1 Sugar', '1 Salt and vinegar chips']);
  assert.deepEqual(names('12/23/26, 10:12 AM - Mom: milk, bread and 3 onions'), ['1 Milk', '1 Bread', '3 Onions']);
  assert.deepEqual(names('Add two loaves of bread, milk and eggs to my list'), ['2 Bread', '1 Milk', '1 Eggs']);
  assert.deepEqual(names('milk\nMilk\n<Media omitted>\nhttps://x.y\n123'), ['2 Milk']); assert.deepEqual(names(''), []); assert.equal(pasted(Array.from({ length: 90 }, (_, i) => `thing ${String.fromCharCode(97 + (i % 26))}${i}q`).join('\n')).length, 40);
});
test('two packs are compared by the kilogram, litre or item', () => {
  const c = compare({ price: '34,99', size: '400', unit: 'g' }, { price: '79.99', size: '1', unit: 'kg' }); assert.equal(c.better, 1); assert.equal(c.of, 'kg'); assert.equal(Math.round(c.each[0]), 8748); assert.equal(c.less, 9);
  assert.equal(compare({ price: '10', size: '500', unit: 'ml' }, { price: '20', size: '1', unit: 'l' }).better, null); assert.ok(compare({ price: '10', size: '1', unit: 'l' }, { price: '10', size: '1', unit: 'kg' }).mixed);
  for (const bad of ['', '0', '-3', 'abc', '1.2.3']) assert.equal(compare({ price: bad, size: '1', unit: 'kg' }, { price: '10', size: '1', unit: 'kg' }), null);
});
test('what is due comes from three or more slips and respects what they avoid', () => {
  assert.equal(shopDay(slips), 'Saturday'); assert.equal(shopDay(slips.slice(0, 2)), null);
  const d = due(slips, now, [], () => true); assert.ok(d.length > 2 && d.every((x) => x.off > 0 && x.qty > 0)); assert.ok(!due(slips, now, ['gluten'], () => true).some((x) => x.id === 'bread')); assert.ok(!due(slips, now, [], () => true, ['farm LOAF']).some((x) => x.id === 'bread')); assert.ok(due(slips, now, [], () => false).every((x) => !x.special && x.price === x.last)); assert.deepEqual(due([], now, [], () => true), []);
});
test('answers match the slips', () => {
  const nov = slips.filter((s) => s.date.startsWith('2026-11')), meat = nov.flatMap((s) => s.lines).filter((l) => l.p.aisle === 'Butchery').reduce((n, l) => n + l.price * l.qty, 0);
  assert.equal(ask('How much did I spend on meat last month?').title, `${money(meat)} on butchery`);
  assert.equal(ask('how much did i spend in november').title, money(nov.reduce((n, s) => n + total(s), 0)));
  assert.equal(ask('How much did I spend on groceries last month?').title, money(nov.reduce((n, s) => n + total(s), 0)));
  assert.match(ask('spent on eggs in October').title, /N\$37\.99 on large eggs/); assert.equal(ask('spent on caviar').title, 'N$0.00 on caviar');
  assert.match(ask('When did I last buy coffee?').title, /19 December/); assert.match(ask('what did I pay for rice last time').text, /N\$46\.99/); assert.match(ask('when did I buy caviar').title, /No caviar/);
  assert.match(ask('How many points do I have?').title, /146\.20/); assert.match(ask('how much budget is left').title, /left for December/);
});
test('the price of one thing, bought before or only on special', () => {
  for (const q of ['How much is bread?', 'how much was bread', 'What is the price of bread?', 'What does bread cost?', 'How much was bread last time?', 'is bread cheaper now']) { const a = ask(q); assert.match(a.title, /^N\$\d+\.\d\d last time$/, q); assert.match(a.text, /^Farm loaf, 19 December at .+\. On special now for N\$21\.99\.$/, q); assert.ok(a.rows.length > 1, q); }
  assert.match(ask('How much was coffee?').title, /^N\$89\.99 last time$/);
  assert.equal(ask('Is bread on special?').title, 'N$21.99 on special'); assert.match(ask('Is bread on special?').text, /^Farm loaf, 800 g, until 6 January\. You paid N\$\d+\.\d\d last time\.$/);
  assert.equal(ask('Is bread on special?', { here: () => false }).title, 'Not on special now'); assert.doesNotMatch(ask('How much is bread?', { here: () => false }).text, /special/);
  assert.deepEqual([ask('How much is coffee?', { slips: [] }).title, ask('How much is coffee?', { slips: [] }).text], ['N$89.99 on special', 'Coffee beans, 250 g, until 6 January.']);
  assert.match(ask('How much is caviar?').title, /^No caviar/); assert.match(ask('How much is caviar?', { slips: [] }).title, /no slips/);
  // With a month in it, the question is about what was spent.
  assert.match(ask('how much was meat last month').title, /on butchery$/); assert.match(ask('What went up in price?').title, /cost more/);
});
test('the last shop', () => {
  for (const q of ['How much was my last shop?', 'What did my last shop cost?', 'Where did I shop last?', 'When was my last shop?', 'show my latest slip']) { const a = ask(q); assert.ok(a.title.startsWith(`${money(total(slips[0]))} at `), `${q} ${a.title}`); assert.equal(a.rows.length, slips[0].lines.length, q); }
  assert.match(ask('How much was my last shop?', { slips: [] }).title, /no slips/); assert.equal(ask('How much did I spend at the shops last month?').title, ask('how much did i spend in november').title);
});
test('plans stay inside the amount', () => {
  for (const n of [50, 200, 500, 800, 5000]) { const a = ask(`Plan groceries for N$${n}`); if (a.add) assert.ok(a.add.reduce((k, x) => k + x.price * x.qty, 0) <= n * 100, `${n}`); assert.equal(new Set(a.add?.map((x) => x.id)).size, a.add?.length ?? 0); }
  assert.match(ask('plan groceries for N$5').title, /less than anything/); assert.ok(ask('What can I buy for N$1,000 this week?').add.length > 3);
});
test('the list is checked against what is left', () => {
  assert.match(ask('Can I afford my list?').title, /empty/); assert.match(ask('Can I afford my list?', { items: [item('bread')] }).title, /^Yes/); assert.match(ask('Can I afford my list?', { items: [item('boerewors', 20)] }).title, /over/);
  assert.match(ask('Can I afford my list?', { items: [item('bread'), { id: 'own-1', name: 'Candles', aisle: 'Household', qty: 1, got: false }] }).text, /1 thing has no price/); assert.match(ask('Which specials match my shopping list?', { items: [item('bread')] }).title, /1 on your list is on special/);
});
test('every suggested question has an answer, and other ones say so', () => {
  for (const q of QUESTIONS) { assert.doesNotMatch(ask(q).title, /can’t answer/, q); assert.doesNotMatch(ask(q, { slips: [] }).title, /undefined|NaN/, q); }
  for (const q of ['what is the weather', '', '????', 'tell me a joke']) assert.match(ask(q).title, /can’t answer/, q);
});
test('search and the year', () => {
  assert.ok(findSlips(slips, 'coffee').every((s) => s.lines.some((l) => l.p.id === 'coffee'))); assert.equal(findSlips(slips, 'khomasdal october').length, 1); assert.equal(findSlips(slips, 'zzz').length, 0); assert.equal(findSlips(slips, ' ').length, slips.length); assert.equal(findSlips(slips, `N$${(total(slips[0]) / 100).toFixed(2)}`).length, 1);
  const y = year(slips, '2026'); assert.equal(y.total, slips.reduce((n, s) => n + total(s), 0)); assert.equal(y.shops, slips.length); assert.equal(y.branch, 'Katutura'); assert.equal(y.top[0].name, 'Farm loaf'); assert.equal(year(slips, '2020'), null);
});
