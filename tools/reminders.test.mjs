// node --test tools/reminders.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { reminders } = await import('../src/data/reminders.ts'), { today } = await import('../src/data/calendar.ts');
const now = today(), far = '9999-01-01', base = { now, keep: {}, hearts: 0, arrives: '', bonusEnds: null, slips: false, mute: [] };
test('nothing to say means no reminders', () => assert.deepEqual(reminders(base), []));
test('one a day at most, in the future, without amounts', () => {
  const r = reminders({ ...base, now: '2026-12-23', keep: { a: '2027-01-06', b: '2026-12-23', c: far }, hearts: 2, arrives: '2027-01-15', bonusEnds: '2027-01-31', slips: true });
  assert.equal(new Set(r.map((x) => x.day)).size, r.length); assert.ok(r.every((x) => x.day > '2026-12-23')); assert.ok(!/N\$|\d{3}/.test(JSON.stringify(r.map((x) => x.title + x.body))));
  // A return on the same day as the specials ending comes first.
  assert.equal(r.find((x) => x.day === '2027-01-05').path, '/slips'); assert.ok(r.some((x) => x.day === '2027-01-15' && x.topic === 'points')); assert.ok(r.some((x) => x.day === '2027-01-28'));
});
test('a kind that is turned off stays quiet', () => assert.ok(!reminders({ ...base, now: '2026-12-23', hearts: 2, arrives: '2027-01-15', mute: ['points'] }).some((x) => x.topic === 'points')));
