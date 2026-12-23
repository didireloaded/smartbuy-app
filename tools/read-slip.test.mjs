// node --test tools/read-slip.test.mjs
// The layouts are invented. Add real Woermann Brock slips here once we have photos.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSlip } from '../src/data/read-slip.ts';
import { branches, findBranch, nearby } from '../src/data/branches.ts';
const now = '2026-12-22', lines = (r) => r.lines.map((l) => [l.name, l.qty, l.price, ...(l.off ? [l.off] : [])]);

test('a plain slip', () => {
  const r = readSlip(`WOERMANN BROCK SUPERMARKET\nINDEPENDENCE AVE WINDHOEK\nTEL 061 123 4567\nVAT REG 1234567\nTAX INVOICE\n21/12/2026 14:32\nALBANY BROWN BREAD 700G 21.99\nCLOVER MILK 2L N$ 38.99\nSUNLIGHT LIQUID 750ML 42.50 A\nSUBTOTAL 103.48\nTOTAL N$103.48\nCASH 110.00\nCHANGE 6.50\nVAT 15% 13.50\nPOINTS EARNED 103`, now);
  assert.equal(r.store, 0); assert.equal(r.date, '2026-12-21'); assert.equal(r.total, 10348);
  assert.deepEqual(lines(r), [['Albany brown bread 700g', 1, 2199], ['Clover milk 2l', 1, 3899], ['Sunlight liquid 750ml', 1, 4250]]);
  assert.deepEqual(r.lines.map((l) => l.aisle), ['Bakery', 'Fresh', 'Household']);
});
test('quantities on the same line, before and after', () => {
  assert.deepEqual(lines(readSlip('BREAD 2 X 21.99 43.98\nTOTAL 43.98', now)), [['Bread', 2, 2199]]);
  assert.deepEqual(lines(readSlip('EGGS 65.98\n2 @ 32.99\nTOTAL 65.98', now)), [['Eggs', 2, 3299]]);
  assert.deepEqual(lines(readSlip('MILK 10.00\n2 @ 32.99\nEGGS 65.98\nTOTAL 75.98', now)), [['Milk', 1, 1000], ['Eggs', 2, 3299]]);
  assert.deepEqual(lines(readSlip('BREAD\n2 @ 21.99 43.98\nTOTAL 43.98', now)), [['Bread', 2, 2199]]);
  assert.deepEqual(lines(readSlip('2 x BREAD 43.98\nTOTAL 43.98', now)), [['Bread', 2, 2199]]);
  assert.deepEqual(lines(readSlip('2 MINUTE NOODLES 8.99\nTOTAL 8.99', now)), [['2 minute noodles', 1, 899]]);
});
test('weighed goods keep the amount paid', () => {
  assert.deepEqual(lines(readSlip('BANANAS LOOSE\n0.452 kg @ 29.99/kg 13.56\nTOMATOES 1.120 kg @ 24.99 27.99\nTOTAL 41.55', now)), [['Bananas loose', 1, 1356], ['Tomatoes', 1, 2799]]);
});
test('names copied first and prices after', () => {
  const r = readSlip('WB EXPRESS\n2026-12-20\nBREAD\nMILK 2L\nTOTAL\n21.99\n38.99\n60.98', now);
  assert.equal(r.store, 1); assert.equal(r.total, 6098); assert.deepEqual(lines(r), [['Bread', 1, 2199], ['Milk 2l', 1, 3899]]);
});
test('name and price on alternate lines', () => {
  assert.deepEqual(lines(readSlip('SURESAVE\nBREAD\n21.99\nMILK\n38.99\nTOTAL\n60.98', now)), [['Bread', 1, 2199], ['Milk', 1, 3899]]);
});
test('discounts come off the product above', () => {
  const r = readSlip('COFFEE 109.99\nSMARTBUY DISCOUNT -20.00\nTEA 30.00\nSPECIAL 5.00-\nTOTAL 114.99', now);
  assert.deepEqual(lines(r), [['Coffee', 1, 10999, 2000], ['Tea', 1, 3000, 500]]); assert.equal(r.total, 11499);
});
test('misread digits, thousands and barcodes', () => {
  assert.deepEqual(lines(readSlip('6001234567890 BREAD 2l.99\nTV STAND 1,299.OO\nTOTAL 1 320.98', now)), [['Bread', 1, 2199], ['Tv stand', 1, 129900]]);
  assert.equal(readSlip('A 1.00\nTOTAL 1 320.98', now).total, 132098);
  assert.deepEqual(lines(readSlip('COKE 2 19.99\nTOTAL 19.99', now)), [['Coke 2', 1, 1999]]);
});
test('dates', () => {
  for (const [t, d] of [['21-12-26', '2026-12-21'], ['5 Dec 2026', '2026-12-05'], ['05.11.2026', '2026-11-05'], ['31/02/2026', null], ['25/12/2026', null], ['1/1/1999', null]]) assert.equal(readSlip(t, now).date, d, t);
});
test('product names that hold a skipped word stay', () => {
  assert.deepEqual(lines(readSlip('CASHEW NUTS 100G 35.00\nTOTAL CARE COLGATE 25.00\nCHANGE MAT BABY 80.00\nTOTAL 140.00\nCASH 150.00', now)), [['Cashew nuts 100g', 1, 3500], ['Total care colgate', 1, 2500], ['Change mat baby', 1, 8000]]);
});
test('the exact branch', () => {
  const at = (t) => readSlip(`${t}\n21/12/2026\nBREAD 21.99\nTOTAL 21.99`, now).branch;
  assert.equal(at('WOERMANN BROCK HOCHLAND PARK\nTEL 061 000 000'), 'Hochland Park');
  assert.equal(at('YOUR WOERMANN\nVREDE REDE AVENUE\nSWAKOPMUND'), 'Vineta');
  assert.equal(at('YOUR WOERMANN\nTOBIAS HAINYEKO STREET\nSWAKOPMUND'), 'Swakopmund Main');
  assert.equal(at('WB SUPERMARKET KATIMA MULILO'), 'Katima Mulilo');
  assert.equal(at('WOERMANN BROCK SUPERMARKET\nTAX INVOICE'), null);
  assert.equal(readSlip('WB SUPERMARKET\nOLYMPIA YOGHURT 20.00\nTOTAL 20.00', now).branch, null);
});
test('text that is not a slip', () => {
  for (const t of ['', 'hello there', '12345\n\n???']) { const r = readSlip(t, now); assert.deepEqual(r.lines, []); assert.equal(r.total, null); assert.equal(r.store, null); }
});
test('every branch is found from its own name and address', () => {
  const kind = ['SUPERMARKET', 'EXPRESS', 'WOERMANN GROCER', 'SURESAVE', 'CASH & CARRY', 'WOERMANN FRESH', 'YOUR WOERMANN'];
  assert.equal(new Set(branches.map((b) => b.name)).size, branches.length);
  for (const b of branches) assert.equal(findBranch(`${b.name.toUpperCase()} ${kind[b.kind]}\n${(b.street ?? '').toUpperCase()}\n${b.town.toUpperCase()}`), b.name);
});
test('the time beside the date, never the opening hours', () => {
  const at = (t) => readSlip(`${t}\nBREAD 21.99\nTOTAL 21.99`, now).time;
  assert.equal(at('21/12/2026 14:32'), '14:32'); assert.equal(at('2026-12-21 08:05:44'), '08:05'); assert.equal(at('DATE 21/12/2026\nTIME 5:07 PM'), '17:07');
  assert.equal(at('HOURS 08:00 - 18:00\n21/12/2026'), null); assert.equal(at('21/12/2026'), null); assert.equal(at('OPEN 07:00\n21/12/2026 12:10 AM'), '00:10');
});
test('branches nearby', () => {
  const names = (n) => nearby(n).map((b) => b.name);
  assert.ok(names('Katutura').includes('Khomasdal')); assert.ok(!names('Katutura').includes('Katutura')); assert.ok(!names('Katutura').includes('Osona'));
  assert.ok(names('Vineta').includes('Seagull')); assert.equal(nearby('Vineta')[0].town, 'Swakopmund'); assert.deepEqual(names(null), []); assert.deepEqual(names('Kalkrand'), []);
});
