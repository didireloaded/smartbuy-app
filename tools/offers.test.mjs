// node --test tools/offers.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { fitAt, offerKey, sorted, stampKey, stampsOn, usedOn } = await import('../src/data/offers.ts'), { branches, takesPoints } = await import('../src/data/branches.ts'), { offers, product, stampCards } = await import('../src/data/catalogue.ts');
test('every offer at every branch says the truth, and never sends anyone to a branch without it', () => {
  for (const b of branches) for (const o of offers) {
    const { fit, line } = fitAt(o.id, b.name), has = product(o.id).at.includes(b.kind);
    assert.equal(fit, has ? (takesPoints(b.kind) ? 'here' : 'ask') : 'away', `${b.name} ${o.id}`);
    const to = line.match(/Try (.+?)(?:, [^,]+)?(?: and \d+ more)?$/)?.[1], there = to && branches.find((x) => x.name === to);
    if (to) assert.ok(there && product(o.id).at.includes(there.kind) && takesPoints(there.kind), `${b.name}: ${line}`);
  }
  assert.equal(fitAt('coffee', null).fit, 'here');
});
test('used offers move to the end and come back with a new round only', () => {
  const used = [{ key: offerKey('bread'), on: '2026-12-23' }], s = sorted('Katutura', used);
  assert.deepEqual(s.done.map((o) => o.id), ['bread']); assert.equal(usedOn(used, 'bread'), '2026-12-23'); assert.equal(usedOn(used, 'coffee'), '');
  assert.equal(s.here.length + s.other.length + s.done.length, offers.length); assert.equal(usedOn([{ key: 'bread@2026-01-01', on: '2025-12-30' }], 'bread'), '');
});
test('a free item takes seven stamps off its own card', () => {
  const used = [{ key: stampKey('bakery'), on: '2026-12-23' }]; assert.equal(stampsOn(stampCards[0], [], false), 7); assert.equal(stampsOn(stampCards[0], used, false), 0); assert.equal(stampsOn(stampCards[1], used, false), 4); assert.equal(stampsOn(stampCards[0], [], true), 0);
});
