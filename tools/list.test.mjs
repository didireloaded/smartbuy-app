// node --test tools/list.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { against, eachShop, initials, usual } from '../src/data/member.ts';
import { byWalk, itemsOf, NO_LIST, sums, trolley, typed, without } from '../src/data/list.ts';
const P = [{ id: 'bread', name: 'Farm loaf', now: 2199, was: 2599, aisle: 'Bakery' }, { id: 'rice', name: 'White rice', now: 3999, was: 4699, aisle: 'Pantry' }];
test('totals follow the number and the ticks', () => {
  const list = { extras: [{ id: 'own-1', name: 'Milk', aisle: 'Fresh' }], qty: { bread: 2, 'own-1': 3 }, got: ['bread', 'own-1'] }, items = itemsOf(P, ['rice', 'bread'], list);
  assert.deepEqual(sums(items), { all: 8397, got: 4398, off: 1500, count: 3, done: 2, unpriced: 1 });
  assert.deepEqual(byWalk(items, ['Fresh', 'Bakery', 'Butchery', 'Pantry']).map((a) => a.aisle), ['Fresh', 'Bakery', 'Pantry']);
  assert.deepEqual(without(list, ['bread']), { extras: list.extras, qty: { 'own-1': 3 }, got: ['own-1'] });
  assert.deepEqual(sums(itemsOf(P, [], NO_LIST)), { all: 0, got: 0, off: 0, count: 0, done: 0, unpriced: 0 });
});
test('typed items', () => {
  for (const [t, name, qty] of [['milk', 'Milk', 1], ['2 candles', 'Candles', 2], ['3x eggs', 'Eggs', 3], ['Coke x 6', 'Coke', 6], ['  brötchen ', 'Brötchen', 1], ['7up', '7up', 1], ['0 milk', 'Milk', 1], ['100 bags', '100 bags', 1]]) assert.deepEqual(typed(t), { name, qty }, t);
  for (const t of ['', '  ', '12', '??']) assert.equal(typed(t), null, t);
});
test('answers from joining shape the ideas, picks and plan', () => {
  const names = (me, have = []) => usual({ also: [], likes: [], avoid: [], ...me }, have).map((x) => x.name);
  assert.deepEqual(names({ also: ['baby', 'pets'], likes: ['Fresh'] }), ['Nappies', 'Baby cereal', 'Dog food', 'Cat food', 'Milk']);
  assert.ok(!names({ likes: ['Butchery', 'Fresh'], avoid: ['pork', 'dairy'] }).some((n) => ['Polony', 'Milk'].includes(n))); assert.ok(!names({}, ['milk']).includes('Milk'));
  assert.equal(against('boerewors', ['meat']), 'No meat'); assert.equal(against('bananas', ['meat', 'nuts']), '');
  assert.equal(eachShop(120000, 'weekly', (c) => `N$${c / 100}`), 'About N$300 a week'); assert.equal(eachShop(120000, '', String), '');
});
test('the end of a shop counts only what is in the trolley', () => {
  const list = { extras: [{ id: 'own-1', name: 'Milk', aisle: 'Fresh' }, { id: 'own-2', name: 'Candles', aisle: 'Pantry' }], qty: { bread: 2, rice: 3 }, got: ['bread', 'own-2'] }, end = trolley(itemsOf(P, ['rice', 'bread'], list));
  assert.deepEqual({ ...end, left: end.left.map((i) => i.name) }, { done: 2, cost: 4398, saved: 800, unpriced: 1, left: ['White rice', 'Milk'] });
  assert.deepEqual(trolley([]), { done: 0, cost: 0, saved: 0, unpriced: 0, left: [] });
});
test('what is in the trolley and what stays always add up to the whole list', () => {
  const any = (n) => Math.floor(Math.random() * n);
  for (let round = 0; round < 3000; round++) {
    const extras = Array.from({ length: any(6) }, (_, i) => ({ id: `own-${i}`, name: `Thing ${i}`, aisle: 'Fresh' })), hearts = P.filter(() => any(2)).map((p) => p.id), ids = [...hearts, ...extras.map((e) => e.id)];
    const items = itemsOf(P, hearts, { extras, qty: Object.fromEntries(ids.filter(() => any(2)).map((id) => [id, 1 + any(9)])), got: ids.filter(() => any(2)) }), all = sums(items), end = trolley(items), rest = sums(end.left);
    assert.deepEqual([end.done + rest.count, end.cost + rest.all, end.saved + rest.off, end.unpriced + rest.unpriced], [all.count, all.all, all.off, all.unpriced]);
    assert.ok(end.saved >= 0 && end.done === all.done && end.cost === all.got);
  }
});
test('initials are letters, whatever a name starts with', () => {
  for (const [first, last, want] of [['Tuli', 'Nangolo', 'TN'], ['Sam', '!Naruseb', 'SN'], ['Anna', '//Garoeb', 'AG'], ['ǂKhoa', 'ǀUirab', 'KU'], [' élan ', 'ötzi', 'ÉÖ'], ['😀 Lea', '', 'L'], ['', '', ''], ['42', '!!', '']]) assert.equal(initials({ first, last }), want, `${first} ${last}`);
});
