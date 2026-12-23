// node --test tools/calendar.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, addMonths, lastDay, lastMonths, listed, specialsEnd } from '../src/data/calendar.ts';
import { arrivedSince, arrivesOn, coming, earnedEnds, lifetime, memberPoints, settle, upgraded } from '../src/data/points.ts';

test('months and days over the end of a year', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01'); assert.equal(addMonths('2027-01', -1), '2026-12'); assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(lastDay('2027-02'), '2027-02-28'); assert.equal(lastDay('2028-02'), '2028-02-29');
  assert.deepEqual(lastMonths(6, '2027-01'), ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01']); assert.equal(listed(['a', 'b', 'c']), 'a, b and c');
});
test('specials always end today or later, within two weeks', () => {
  assert.equal(specialsEnd('2026-12-23'), '2027-01-06'); assert.equal(specialsEnd('2027-01-06'), '2027-01-06'); assert.equal(specialsEnd('2027-01-07'), '2027-01-20');
  for (let i = 0, d = '2027-01-07'; i < 400; i++, d = addDays(d, 1)) { const e = specialsEnd(d); assert.ok(e >= d && e <= addDays(d, 13), d); }
});
const old = { earned: 8620, bonus: 1000, bought: 5000, pending: 1095, months: [1840, 1520, 2110, 1690, 2240, 2220], log: [{ date: '19 December', what: 'Shopping', cents: 412, specials: 4 }, { date: '28 November', what: 'Used at the till', cents: -2000 }] };
const sum = (p) => p.earned + p.bonus + p.bought;
test('an account from before keeps every point', () => {
  const p = upgraded(old, '2026-12-23');
  assert.equal(sum(p), 14620); assert.equal(lifetime(p), 11620); assert.deepEqual(coming(p), [{ date: '2027-01-15', cents: 1095 }]); assert.equal(p.log[0].date, '2026-12-19'); assert.equal(upgraded(p, '2027-01-01'), p);
  assert.deepEqual({ ...memberPoints('2026-12-22'), log: 0 }, { ...upgraded(old, '2026-12-23'), log: 0 });
});
test('points arrive on the 15th, once', () => {
  const p = upgraded(old, '2026-12-23'), before = settle(p, '2027-01-14'), on = settle(before, '2027-01-15');
  assert.equal(sum(before), 14620); assert.equal(sum(on), 15715); assert.equal(lifetime(on), 12715); assert.deepEqual(coming(on), []);
  assert.equal(settle(on, '2027-01-15'), on); assert.equal(settle(on, '2027-01-01'), on); assert.equal(sum(settle(on, '2027-01-20')), 15715);
});
test('bonus ends after 31 January and earned after 31 May', () => {
  const p = upgraded(old, '2026-12-23');
  assert.equal(settle(p, '2027-01-31').bonus, 1000); const feb = settle(p, '2027-02-01'); assert.equal(feb.bonus, 0); assert.deepEqual(feb.log[0], { date: '2027-01-31', what: 'Bonus points ended', cents: -1000 });
  assert.equal(settle(p, '2027-05-31').earned, 9715); const june = settle(p, '2027-06-01'); assert.equal(june.earned, 0); assert.equal(june.bought, 5000); assert.equal(lifetime(june), 12715);
  assert.equal(earnedEnds('2027-05-31'), '2027-05-31'); assert.equal(earnedEnds('2027-06-01'), '2028-05-31');
});
test('one long gap ends the same as opening it every day', () => {
  let p = upgraded(old, '2026-12-23'); for (let d = '2026-12-24'; d <= '2028-06-10'; d = addDays(d, 1)) p = settle(p, d);
  assert.deepEqual(p, settle(upgraded(old, '2026-12-23'), '2028-06-10'));
});
test('a card linked on any day brings a sensible history', () => {
  for (let i = 0, d = '2026-12-22'; i < 400; i++, d = addDays(d, 1)) {
    const p = memberPoints(d);
    assert.ok(p.log.every((e) => e.date <= d) && Object.keys(p.by).every((m) => m <= d.slice(0, 7)), d); assert.ok(coming(p).every((c) => c.date > d) && coming(p).length, d); assert.ok(p.bonusEnds > d); assert.equal(arrivesOn('2026-12'), '2027-01-15');
  }
});
test('an arrival is shown once, and not after it has ended', () => {
  const p = upgraded(old, '2026-12-23'), show = (day, since) => arrivedSince(settle(p, day), since).map((m) => m.month);
  assert.deepEqual(show('2027-01-14', '2026-12-22'), []); assert.deepEqual(show('2027-01-15', '2026-12-22'), ['2026-12']); assert.deepEqual(show('2027-01-15', '2027-01-15'), []);
  assert.deepEqual(show('2027-05-31', '2026-12-22'), ['2026-12']); assert.deepEqual(show('2027-06-01', '2026-12-22'), []);
});
