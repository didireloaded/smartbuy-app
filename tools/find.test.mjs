// node --test tools/find.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { find } = await import('../src/data/find.ts'), { combos, products } = await import('../src/data/catalogue.ts'), { branches } = await import('../src/data/branches.ts'), { searchBranches, searchSlips, searchSpecials } = await import('../src/data/search.ts'), { slipsWith } = await import('../src/data/slips.ts');
const text = (p) => `${p.name} ${p.id} ${p.size} ${p.aisle}`, on = (q) => find(q, products, text), ids = (q) => on(q).hits.map((p) => p.id).sort(), near = (q) => searchBranches(q), towns = (q) => [...new Set(near(q).hits.map((b) => b.town))];
const slips = slipsWith([], [], '2026-12-22');
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

test('every product is found by its own name, however it is typed', () => {
  for (const p of products) for (const q of [p.name, p.name.toUpperCase(), `  ${p.name}  `, p.name.replace(' ', ''), p.name.replace(' ', '-'), p.id, p.id.replace('-', ' '), `${p.name} ${p.size}`, `${p.size} ${p.name}`, `${p.name} special`]) assert.ok(ids(q).includes(p.id), q);
  assert.equal(on('').hits.length, products.length); assert.equal(on('  ').hits.length, products.length);
});
test('it is there from the first letters on, except where those are a word of their own', () => {
  assert.deepEqual(ids('pap'), []); for (const p of products) for (const w of p.name.toLowerCase().split(' ')) for (let n = 1; n <= w.length; n++) if (w.slice(0, n) !== 'pap') assert.ok(ids(w.slice(0, n)).includes(p.id), w.slice(0, n));
  assert.deepEqual(ids('bro'), ['bread']); assert.deepEqual(ids('tam'), ['tomatoes']);
});
test('everyday words, Afrikaans and German find the same product', () => {
  for (const [id, words] of Object.entries({
    bread: 'loaf, loaves, brood, Brot, a loaf of bread', coffee: 'koffie, Kaffee', eggs: 'egg, eiers, Eier', tomatoes: 'tomato, tamatie, tamaties, Tomaten', bananas: 'banana, piesangs, piesang, Bananen', apples: 'apple, appels, Äpfel', avocados: 'avo, avos, avocado',
    'peanut-butter': 'peanut butter, peanutbutter, grondboontjiebotter, Erdnussbutter', rice: 'rys, Reis', 'toilet-paper': 'toilet roll, toilet rolls, loo paper, loo roll, tissue, toiletpaper, toiletpapier, Klopapier', boerewors: 'wors, sausage, sausages, meat, vleis, Fleisch, Wurst, butcher',
  })) for (const q of words.split(', ')) assert.deepEqual(ids(q), [id], q);
  assert.deepEqual(ids('fruit'), ['apples', 'avocados', 'bananas']); assert.deepEqual(ids('vrugte'), ids('fruit')); assert.deepEqual(ids('veg'), ['tomatoes']); assert.deepEqual(ids('groente'), ['tomatoes']);
});
test('small typing mistakes are forgiven, and it says what it took them for', () => {
  for (const [q, id, meant] of [['bred', 'bread', 'bread'], ['cofee', 'coffee', 'coffee'], ['egss', 'eggs', 'eggs'], ['tomatos', 'tomatoes', 'tomatoes'], ['banannas', 'bananas', 'bananas'], ['aples', 'apples', 'apples'], ['aple', 'apples', 'apples'], ['avacado', 'avocados', 'avocados'], ['boerwors', 'boerewors', 'boerewors'], ['penut buter', 'peanut-butter', 'peanut butter'], ['penutbutter', 'peanut-butter', 'peanut butter'], ['tamatis', 'tomatoes', 'tamaties']]) { assert.deepEqual(ids(q), [id], q); assert.equal(on(q).meant.toLowerCase(), meant, q); }
  for (const q of ['bread', 'brood', 'fruit', 'peanutbutter', 'zzz', '']) assert.equal(on(q).meant, '', q);
});
test('one slip of the finger in any longer word still finds it', () => {
  for (let i = 0; i < 4000; i++) {
    const p = products[int(0, products.length - 1)], word = `${p.name} ${p.id.replace('-', ' ')}`.toLowerCase().split(' ').filter((w) => w.length > 4), w = word[int(0, word.length - 1)]; if (!w) continue;
    const k = int(1, w.length - 2), q = [w.slice(0, k) + w.slice(k + 1), w.slice(0, k) + w[k] + w.slice(k), w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2), w.slice(0, k) + 'aeiou'[int(0, 4)] + w.slice(k + 1)][int(0, 3)]; if (/^(peper|botter)$/.test(q)) continue; // Afrikaans for pepper and butter.
    assert.ok(ids(q).includes(p.id), `${w} typed as ${q}`);
  }
});
test('a real word for something else is never bent into a product', () => {
  for (const q of 'milk, sugar, beer, beef, meal, maize meal, cake, soap, soup, chicken, cheese, tea, price, mice, ice, oats, pampers, omo, rama, ricoffy, caviar, zzz, x9, melk, kaas, hoender, brown bread, chocolate peanut butter'.split(', ')) assert.deepEqual(ids(q), [], q);
});
test('branches are found by town, suburb or street, joined or with the other spelling', () => {
  for (const [q, town] of Object.entries({ walvisbay: 'Walvis Bay', Walvis: 'Walvis Bay', swakop: 'Swakopmund', Ongwediwa: 'Ongwediva', Otjiwarango: 'Otjiwarongo', Uutapi: 'Outapi', Windhuk: 'Windhoek', whk: 'Windhoek', aegams: 'Windhoek', 'ǁAe ǁGams': 'Windhoek', Oshikati: 'Oshakati', okahanja: 'Okahandja', keetmans: 'Keetmanshoop', 'stein street': 'Windhoek' })) assert.deepEqual(towns(q), [town], q);
  assert.equal(near('Oshikati').meant, 'Oshakati'); for (const b of branches) assert.ok(near(b.name).hits.includes(b) && near(b.town).hits.includes(b), b.name);
  assert.equal(near('near me').hits.length, branches.length);
});
test('a region finds its towns, and a town without a branch finds none', () => {
  assert.deepEqual(towns('Erongo').sort(), ['Arandis', 'Henties Bay', 'Karibib', 'Omaruru', 'Swakopmund', 'Walvis Bay']); assert.deepEqual(towns('Oshana').sort(), ['Ondangwa', 'Ongwediva', 'Oshakati']); assert.deepEqual(towns('ǁKaras'), ['Keetmanshoop']);
  for (const q of 'Paris,Usakos,Lüderitz,Khorixas,Okakarara,Aranos,Tsumkwe,Karasburg,Oranjemund,Rosh Pinah,Katima Mulilo,Divundu,Kamanjab,Okatana,Onesi,Oniipa,Okandjatu,Omitara,Stampriet,Langstrand,Grove Mall,Rocky Crest,Khomas Grove'.split(',')) assert.deepEqual(towns(q), [], q);
});
test('what comes near is kept apart from what was asked for', () => {
  const close = (q) => on(q).close.map((p) => p.id).sort(); assert.deepEqual(ids('bread and eggs'), ['bread', 'eggs']); assert.deepEqual(ids('vrugte en groente'), ['apples', 'avocados', 'bananas', 'tomatoes']);
  for (const [q, near] of [['brown bread', ['bread']], ['basmati rice', ['rice']], ['milk and bread', ['bread']], ['baked beans', []], ['tomato sauce', []], ['white sugar', []], ['egg plant', []], ['wrapping paper', []], ['milk', []]]) { assert.deepEqual(ids(q), [], q); assert.deepEqual(close(q), near, q); }
});
test('Afrikaans and German write a kind of thing as one word', () => {
  for (const [q, id] of [['toiletrolle', 'toilet-paper'], ['grondboontjie botter', 'peanut-butter'], ['koffiebone', 'coffee']]) assert.deepEqual(ids(q), [id], q);
  for (const [q, id] of [['witbrood', 'bread'], ['Vollkornbrot', 'bread'], ['hoendereiers', 'eggs'], ['witrys', 'rice'], ['braaiwors', 'boerewors'], ['kitskoffie', 'coffee'], ['2 witbrood', 'bread']]) { assert.deepEqual(ids(q), [], q); assert.deepEqual(on(q).close.map((p) => p.id), [id], q); }
  // A potato isn't a kind of apple, a toaster isn't a kind of bread, and a price isn't a kind of rice.
  for (const q of ['aartappels', 'pynappel', 'broodrooster', 'prys', 'Preis', 'grys', 'Kreis']) assert.deepEqual([ids(q), on(q).close], [[], []], q);
});
test('it keeps up with typing when there are hundreds of slips', () => {
  const many = Array.from({ length: 600 }, (_, i) => ({ ...slips[i % slips.length], id: `m${i}`, date: `${2020 + (i % 6)}-0${1 + (i % 9)}-1${i % 9}` })), t = performance.now(); for (const q of ['c', 'co', 'cof', 'cofe', 'cofee', 'zzzzz']) searchSlips(q, many); assert.ok(performance.now() - t < 1500);
});
test('till slips are found by product, kind, month, branch or total', () => {
  const by = (q) => searchSlips(q, slips).hits, has = (s, id) => s.lines.some((l) => l.p.id === id);
  assert.ok(by('brood').length && by('brood').every((s) => has(s, 'bread')) && by('brood').length === slips.filter((s) => has(s, 'bread')).length); assert.deepEqual(by('meat'), slips.filter((s) => has(s, 'boerewors'))); assert.deepEqual(by('cofee'), slips.filter((s) => has(s, 'coffee')));
  assert.deepEqual(by('oktober'), by('october')); assert.ok(by('october').every((s) => s.date.startsWith('2026-10'))); for (const d of ['7 november', '12 december', '21 november']) assert.deepEqual(by(d).map((s) => s.date), slips.filter((s) => s.date.endsWith({ '7 november': '11-07', '12 december': '12-12', '21 november': '11-21' }[d])).map((s) => s.date), d); assert.equal(by('12 december').length, 1);
  const cents = (s) => (s.lines.reduce((n, l) => n + l.price * l.qty, 0) / 100).toFixed(2); for (const s of slips) assert.ok(by(cents(s)).includes(s) && by(`N$${cents(s)}`).includes(s)); assert.deepEqual(by('N$0.01'), []); assert.deepEqual(by('chiken'), []); assert.deepEqual(by('windhoek'), slips.filter((s) => ['Katutura', 'Khomasdal'].includes(s.branch) || by('windhoek').includes(s)));
});
test('specials and combos are searched together', () => {
  const all = (q, from) => { const r = searchSpecials(q, from); return [r.products.map((p) => p.id).sort(), r.combos.map((c) => c.id), r.meant]; };
  assert.deepEqual(all('braai'), [['boerewors'], ['braai'], '']); assert.deepEqual(all('bred'), [['bread'], ['braai', 'breakfast'], 'bread']); assert.deepEqual(all('brekfast'), [[], ['breakfast'], 'Breakfast']);
  assert.deepEqual(all('combo'), [[], combos.map((c) => c.id), '']); assert.equal(all('')[0].length, products.length); assert.equal(all('')[1].length, combos.length);
  assert.deepEqual(searchSpecials('brown bread').close.map((p) => p.id), ['bread']); assert.deepEqual(all('bread', products.filter((p) => p.aisle === 'Fresh'))[0], []); assert.deepEqual(all('milk'), [[], [], '']);
});
