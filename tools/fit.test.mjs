// node --test tools/fit.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fit } from '../src/data/fit.ts';
const LIKE = { name: '', budget: 100, hidden: false, home: null, hearts: [], list: { extras: [], qty: {}, got: [] } };
test('a sound account comes back as it was', () => {
  const kept = { name: 'Tuli', budget: 5, hidden: true, home: 'Katutura', hearts: ['rice'], list: { extras: [{ id: 'a' }], qty: { a: 2 }, got: ['a'] } };
  assert.deepEqual(fit(kept, LIKE), kept);
});
test('missing parts are filled in, and parts this version does not know are kept', () => {
  assert.deepEqual(fit({ name: 'Tuli', later: 1 }, LIKE), { ...LIKE, name: 'Tuli', later: 1 });
  assert.deepEqual(fit(undefined, LIKE), LIKE);
});
test('a damaged part falls back alone, however deep it is', () => {
  const kept = { name: null, budget: 'a lot', hidden: true, hearts: 'rice', list: { extras: [null, { id: 'a' }], qty: null, got: ['a'] } };
  assert.deepEqual(fit(kept, LIKE), { name: '', budget: 100, hidden: true, home: null, hearts: [], list: { extras: [{ id: 'a' }], qty: {}, got: ['a'] } });
});
