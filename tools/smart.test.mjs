// node --test tools/smart.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { answer, due, shopDay, year, QUESTIONS } = await import('../src/data/smart.ts'), { searchSlips } = await import('../src/data/search.ts'), { saved, slipsWith, total } = await import('../src/data/slips.ts'), { pasted } = await import('../src/data/list.ts'), { compare } = await import('../src/data/compare.ts'), { products } = await import('../src/data/catalogue.ts'), { HELP } = await import('../src/data/help.ts'), { branches } = await import('../src/data/branches.ts');
const now = '2026-12-23', slips = slipsWith([], [], '2026-12-22'), money = (c) => `N$${(c / 100).toFixed(2)}`, item = (id, qty = 1) => { const p = products.find((x) => x.id === id); return { id, name: p.name, aisle: p.aisle, qty, got: false, p }; };
const g = { slips, budget: 120000, items: [], now, avoid: [], here: () => true, money, points: { balance: 14620, pending: 1095, arrives: '2027-01-15', bonus: 1000, ends: '2027-01-31' }, card: 'SB-4071-8820', home: 'Katutura' }, ask = (q, more = {}) => answer(q, { ...g, ...more });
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
  assert.match(ask('spent on eggs in October').title, /N\$37\.99 on large eggs/); assert.equal(ask('spent on caviar').title, 'No caviar on your slips');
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
  assert.ok(searchSlips('coffee', slips).hits.every((s) => s.lines.some((l) => l.p.id === 'coffee'))); assert.equal(searchSlips('khomasdal october', slips).hits.length, 1); assert.equal(searchSlips('zzz', slips).hits.length, 0); assert.equal(searchSlips(' ', slips).hits.length, slips.length); assert.equal(searchSlips(`N$${(total(slips[0]) / 100).toFixed(2)}`, slips).hits.length, 1);
  const y = year(slips, '2026'); assert.equal(y.total, slips.reduce((n, s) => n + total(s), 0)); assert.equal(y.shops, slips.length); assert.equal(y.branch, 'Katutura'); assert.equal(y.top[0].name, 'Farm loaf'); assert.equal(year(slips, '2020'), null);
});
test('it knows what was meant, and never says N$0.00 for something that is on no slip', () => {
  for (const q of ['how much is cofee', 'how much is koffie', 'coffee price']) assert.match(ask(q).text, /^Coffee beans, 19 December/, q);
  assert.equal(ask('is bred on special').title, 'N$21.99 on special'); assert.match(ask('how much did i spend on tamaties last month').title, /on tomatoes$/); assert.match(ask('how much did I spend on fruit last month').title, /^N\$\d+\.\d\d on fruit$/);
  for (const [q, w] of [['how much did i spend on chiken', 'chiken'], ['how much did i spend on milk', 'milk'], ['how much did i spend on bags last month', 'bags'], ['spent on fresh milk', 'fresh milk'], ['when did I last buy milk', 'milk']]) assert.equal(ask(q).title, `No ${w} on your slips`, q);
  assert.equal(ask('how much did i spend on boerewors in October').title, 'N$0.00 on boerewors');
  const sum = (ids, from, to) => slips.filter((s) => s.date >= from && s.date <= to).flatMap((s) => s.lines).filter((l) => ids.includes(l.p.id)).reduce((n, l) => n + l.price * l.qty - (l.off ?? 0), 0);
  for (const q of ['how much did I spend on bread and eggs last month', 'spent on bread & eggs last month']) assert.equal(ask(q).title, `${money(sum(['bread', 'eggs'], '2026-11-01', '2026-11-30'))} on bread and eggs`, q);
});
test('specials on a kind of thing are all of them, and none means none', () => {
  assert.equal(ask('any specials on fruit?').title, '3 specials on fruit'); assert.deepEqual(ask('is fruit on special').rows.map((x) => x.id).sort(), ['apples', 'avocados', 'bananas']); assert.equal(ask('deals on meat').title, 'N$99.99 on special');
  assert.equal(ask('is milk on special').title, 'No special on milk'); for (const q of ['What specials do you have?', 'which specials are worth buying', 'any good deals this week?', 'show me the specials']) assert.doesNotMatch(ask(q).title, /^No special on/, q);
});
test('days, months and years are what they say', () => {
  assert.equal(ask('how much did I spend today').title, 'N$0.00'); assert.equal(ask('how much did I spend today').text, 'Nothing on your slips today.'); assert.equal(ask('What did I spend yesterday?', { now: '2026-12-20' }).text, 'Yesterday, from 1 slip.'); assert.match(ask('how much is bread today').title, /last time$/);
  const nov = ask('how much did i spend in november').title; for (const q of ['what did I spend in Nov', 'spending for nov 2026', 'how much did I spend last month']) assert.equal(ask(q).title, nov, q); assert.equal(ask('how much did I spend in Oktober').title, ask('how much did I spend in October').title); assert.equal(ask('how much did I spend in november 2025').title, 'N$0.00'); assert.equal(ask('how much did I spend in november 2025').text, 'Nothing on your slips in November 2025.');
  const since = (d) => money(slips.filter((s) => s.date > d).reduce((n, s) => n + total(s), 0)); assert.equal(ask('how much did I spend in the last 3 months').title, since('2026-09-23')); assert.equal(ask('spent in the past two weeks').title, since('2026-12-09')); assert.equal(ask('what did I spend in the last 30 days').title, since('2026-11-23'));
  for (const q of ['how much did I spend altogether this month', 'how much money have I spent so far', 'what have I spent in total']) assert.equal(ask(q).title, ask('how much did I spend this month').title, q); assert.match(ask('how much is a mars bar').title, /^No mars bar/); assert.match(ask('how much did I spend on mayo').title, /^No mayo/);
});
test('questions about the card and the branch lead somewhere', () => {
  for (const q of ['what is my card number', 'how do i add my card', 'show my card']) { const a = ask(q); assert.match(a.title, /SB-4071-8820/, q); assert.equal(a.go, '/card', q); }
  for (const q of ['where is my nearest branch', 'when does the shop close', 'what are the opening hours', 'phone number of the shop', 'is the shop open today']) { const a = ask(q); assert.match(a.title, /Katutura/, q); assert.ok(a.go, q); assert.doesNotMatch(`${a.title} ${a.text}`, /\d\d:\d\d|slips/, q); }
  assert.match(ask('where is my nearest branch', { home: null }).title, /branch/i); assert.match(ask('where did I shop last').title, /^N\$/); assert.match(ask('what should i cook tonight').title, /can’t answer/);
});
test('every question on the help page gets the answer that stands there', () => {
  for (const [, all] of HELP) for (const [id, q, text] of all) { const a = ask(q); assert.equal([a.title, a.text].filter(Boolean).join('. ').replace(/\.$/, ''), text.replace(/\.$/, ''), `${id}: ${a.title}`); }
  for (const [q, id] of [['how do i get more points', 'earn'], ['how do I earn points', 'earn'], ['my card is stolen', 'lost'], ['i forgot my card', 'without'], ['can I return something', 'refund'], ['do my points expire', 'expire'], ['how do i send points to my mom', 'send']]) { const a = ask(q), text = HELP.flatMap(([, x]) => x).find(([k]) => k === id)[2]; assert.ok(text.startsWith(a.title), `${q}: ${a.title}`); }
  assert.match(ask('How many points do I have?').title, /146\.20/); assert.match(ask('how many points did I get').title, /146\.20/); assert.match(ask('points').title, /146\.20/);
});
test('a branch, a town or a weekday in a question is not a product', () => {
  const at = (names, m) => money(slips.filter((s) => names.includes(s.branch) && s.date.startsWith(m)).reduce((n, s) => n + total(s), 0));
  assert.equal(ask('how much did I spend at Khomasdal in October').title, `${at(['Khomasdal'], '2026-10')} at Khomasdal`); assert.notEqual(at(['Khomasdal'], '2026-10'), 'N$0.00'); assert.equal(ask('how much did i spend at khomasdal in october').rows.length, slips.filter((s) => s.branch === 'Khomasdal' && s.date.startsWith('2026-10')).length);
  assert.equal(ask('spent in windhoek last month').title, `${at(['Katutura', 'Khomasdal'], '2026-11')} in Windhoek`); assert.match(ask('how much did I spend on coffee at Katutura this year').title, /^N\$\d+\.\d\d on coffee beans at Katutura$/); assert.equal(ask('how much did I spend at Eros').title, 'No eros on your slips');
  const sat = slips.find((s) => new Date(`${s.date}T00:00:00Z`).getUTCDay() === 6); assert.equal(sat.date, '2026-12-19'); for (const q of ['what did I spend on saturday', 'how much did I spend last Saturday']) { assert.equal(ask(q).title, money(total(sat)), q); assert.equal(ask(q).text, 'On Saturday, 19 December, from 1 slip.', q); } assert.equal(ask('what did I spend on monday').text, 'Nothing on your slips on Monday, 21 December.');
});
test('one price that went up or down is about that one thing', () => {
  for (const [q, name] of [['did rice go up', 'White rice'], ['has the price of rice gone up', 'White rice'], ['why is coffee so expensive', 'Coffee beans']]) { const a = ask(q), id = products.find((p) => p.name === name).id, all = slips.flatMap((s) => s.lines.filter((l) => l.p.id === id).map((l) => l.price)), d = all[0] - all.at(-1); assert.ok(a.title.startsWith(d ? `${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than on ` : 'The same as on '), `${q}: ${a.title}`); assert.ok(a.text.startsWith(name), q); }
  assert.equal(ask('did milk go up').title, 'No milk on your slips'); for (const q of ['what was the most expensive thing I bought', 'most expensive shop']) assert.match(ask(q).title, /can’t answer/, q);
  const two = ask('how much are eggs and bread'); assert.equal(two.title, 'What you last paid for eggs and bread'); assert.deepEqual(two.rows.map((x) => x.id).sort(), ['bread', 'eggs']);
});
test('what was saved, bought, counted and used most', () => {
  assert.match(ask('how much did I save').title, /^N\$\d+\.\d\d saved$/); assert.match(ask('how much have I saved this year').text, new RegExp(`^On specials this year, from ${slips.filter((s) => s.date.startsWith('2026')).length} slips\\.$`)); assert.match(ask('how can I save money').title, /^Save N\$/); assert.equal(ask('how much have I saved this year').title, `${money(saved(slips))} saved`);
  assert.equal(ask('did I spend less than last month').title, ask('Why did I spend more this month?').title); for (const q of ['what did i buy last time', 'what did I buy last']) assert.equal(ask(q).title, ask('How much was my last shop?').title, q); assert.equal(ask('what did i buy yesterday', { now: '2026-12-20' }).rows.length, slips[0].lines.length);
  assert.equal(ask('how many slips do I have').title, `${slips.length} slips`); assert.equal(ask('how many times did I shop this month').title, `${slips.filter((s) => s.date.startsWith('2026-12')).length} shops`); for (const q of ['which branch do I use most', 'where do I shop most']) assert.match(ask(q).title, /^Katutura/, q); assert.match(ask('what do I buy most').title, /^Farm loaf/);
});
test('the list can be read out and added to, but only by a tap', () => {
  const items = [item('bread', 2), { id: 'own-1', name: 'Candles', aisle: 'Household', qty: 1, got: false }], on = ask('what is on my list', { items }); assert.equal(on.title, '2 things on your list'); assert.deepEqual(on.rows.map((x) => x.name), ['2 × Farm loaf', 'Candles']); assert.match(ask('how much is my list', { items }).title, /^About N\$43\.98/); assert.match(ask('can I afford my list', { items }).title, /^Yes/);
  const one = ask('add milk to my list'); assert.equal(one.title, 'Milk, for your list'); assert.deepEqual(one.add.map((x) => [x.name, x.qty, x.aisle]), [['Milk', 1, 'Fresh']]); const more = ask('please add two loaves of bread, milk and eggs to my shopping list'); assert.equal(more.title, '3 things for your list'); assert.deepEqual(more.add.map((x) => `${x.qty} ${x.name}`), ['2 Bread', '1 Milk', '1 Eggs']);
  assert.ok(ask('i have 300 dollars what can I buy').add.length > 3); for (const q of ['coffee', 'brood']) assert.match(ask(q).title, /last time$/, q);
});
test('another branch than their own', () => {
  assert.equal(ask('where is the Khomasdal branch').go.params.name, 'Khomasdal'); assert.equal(ask('is maerua open').title, 'No branch called Maerua'); assert.equal(ask('is the shop in Swakopmund open').title, `${branches.filter((b) => b.town === 'Swakopmund').length} branches in Swakopmund`); assert.match(ask('when is the shop open on sunday').title, /Katutura/); assert.equal(ask('how do I change my branch').go, '/store'); assert.match(ask('am I close to my budget').title, /left for December/); for (const q of ['how do I delete my account', 'delete all my data']) assert.deepEqual([ask(q).title, ask(q).go], ['You can delete everything in Settings', '/settings'], q);
});
test('a place or product with nothing this month is counted from the first slip', () => {
  const first = slips.at(-1).date, at = slips.filter((s) => s.branch === 'Khomasdal'); assert.ok(at.every((s) => s.date < '2026-12-01')); assert.equal(first, '2026-07-04');
  assert.equal(ask('how much did I spend at Khomasdal').title, `${money(at.reduce((n, s) => n + total(s), 0))} at Khomasdal`); assert.equal(ask('how much did I spend at Khomasdal').text, `Since 4 July, from ${at.length} slips. Nothing in December.`);
  const house = slips.flatMap((s) => s.lines.filter((l) => l.p.aisle === 'Household')); assert.equal(ask('how much did I spend on household').title, `${money(house.reduce((n, l) => n + l.price * l.qty - (l.off ?? 0), 0))} on household`);
  assert.equal(ask('how much did I spend at Khomasdal in December').title, 'N$0.00 at Khomasdal'); assert.equal(ask('how much did I spend at Khomasdal this month').title, 'N$0.00 at Khomasdal'); assert.equal(ask('how much did I spend').text, `In December, from ${slips.filter((s) => s.date > '2026-12').length} slips.`);
});
test('using points is not the same question as having them', () => {
  for (const q of ['how do I use my points', 'how can I spend my points', 'when can I use my points']) assert.equal(ask(q).title, 'Points you earn can be used from the 15th of each month', q);
  for (const q of ['how many points can I use', 'how much are my points worth', 'points']) assert.equal(ask(q).title, 'You have N$146.20 in points', q);
  assert.deepEqual(ask('did rice go up').rows[0], { name: '28 November', note: 'Katutura', value: 'N$46.99', id: 'rice' });
});
