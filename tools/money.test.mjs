// node --test tools/money.test.mjs
// What must hold for every slip and every day: parts add up to the total, nothing is below zero, and two pages never disagree.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (id, at, next) => (id.startsWith('.') && !/\.\w+$/.test(id) ? next(`${id}.ts`, at) : next(id, at)) });
globalThis.require = () => 0;
const { readSlip } = await import('../src/data/read-slip.ts'), { byAisle, inMonth, paid, slipsWith, spent, total, versus, versusText } = await import('../src/data/slips.ts'), { answer } = await import('../src/data/smart.ts'), { addDays } = await import('../src/data/calendar.ts');
const now = '2026-12-24', money = (c) => `N$${(c / 100).toFixed(2)}`, lines = (r) => r.lines.map((l) => [l.name, l.qty, l.price, ...(l.off ? [l.off] : [])]), read = (t) => readSlip(t, now);
const g = { budget: 120000, items: [], avoid: [], here: () => true, money, points: { balance: 0, pending: 0, arrives: now, bonus: 0, ends: null } }, ask = (q, slips, day) => answer(q, { ...g, slips, now: day });
const built = slipsWith([], [], '2026-12-22'), until = (day) => built.filter((s) => s.date <= day), slip = (date, cents) => ({ id: date, date, lines: [{ p: { id: 'x', name: 'X', aisle: 'Fresh' }, qty: 1, price: cents }] });
/** The same numbers on every run, so a failure can be repeated. */
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l) => l[int(0, l.length - 1)];

test('a month that is still going is held against the same days of the one before', () => {
  const on = (day) => versusText(versus(until(day), '2026-12', day), money);
  assert.equal(on('2026-12-12'), 'N$31.98 more than the same days in November'); assert.equal(on('2026-12-19'), 'N$221.93 more than the same days in November');
  assert.equal(on('2026-12-05'), '', 'nothing in November by the 5th'); assert.equal(versusText(versus([slip('2026-12-03', 500)], '2026-12', now), money), '');
});
test('two months that are over are compared whole', () => {
  const by = (m) => spent(inMonth(built, m)), d = by('2026-11') - by('2026-10');
  assert.equal(versusText(versus(built, '2026-11', now), money), `${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than October`);
  assert.equal(versusText(versus([slip('2026-11-29', 900), slip('2026-10-02', 900)], '2026-11', now), money), 'As much as October');
});
test('Spending and Ask say the same thing on every day', () => {
  for (let i = 0; i < 400; i++) {
    const day = addDays('2026-12-01', int(0, 200)), slips = Array.from({ length: int(1, 14) }, () => slip(addDays(day, -int(0, 70)), int(1, 90000))).sort((a, b) => b.date.localeCompare(a.date));
    const v = versus(slips, day.slice(0, 7), day), a = ask('Why did I spend more this month?', slips, day), says = versusText(v, money);
    if (!v) { assert.match(a.title, /^Nothing to compare/, day); continue; }
    assert.equal(a.title, v.diff ? `You’ve spent ${money(Math.abs(v.diff))} ${v.diff > 0 ? 'more' : 'less'}` : 'You’ve spent the same', day); assert.ok(says.startsWith(v.diff ? money(Math.abs(v.diff)) : 'As much as'), says);
  }
});
test('why a month that is over cost more is answered about that month', () => {
  const v = versus(built, '2026-11', now), title = `You spent ${money(Math.abs(v.diff))} ${v.diff > 0 ? 'more' : 'less'}`;
  for (const q of ['Why did I spend more last month?', 'why did i spend more in November', 'Why was November more than October?']) { const a = ask(q, built, now); assert.equal(a.title, title, q); assert.match(a.text, /^November against October\. /, q); }
  assert.match(ask('Why did I spend more this month than last month?', built, now).text, /^December so far/); assert.match(ask('compare November and December', built, now).text, /^December so far/);
});

test('a voucher is shared by everything on the slip', () => {
  const r = read('MILK 2L 32.99\nBREAD 21.99\nSUBTOTAL 54.98\nVOUCHER -50.00\nTOTAL 4.98');
  assert.deepEqual(lines(r), [['Milk 2l', 1, 3299, 3000], ['Bread', 1, 2199, 2000]]); assert.equal(total(r), r.total);
  assert.deepEqual(lines(read('MILK 2L 30.00\nBREAD 10.00\nSUBTOTAL 40.00\nDISCOUNT -4.00\nTOTAL 36.00')), [['Milk 2l', 1, 3000, 300], ['Bread', 1, 1000, 100]]);
  assert.equal(total(read('BREAD 21.99\nVOUCHER -50.00\nTOTAL 0.00')), 0);
});
test('a discount larger than the product above it is for more than that product', () => {
  const r = read('JUICE 15.00\nJUICE 15.00\nJUICE 15.00\nBUY 3 SPECIAL -20.00\nTOTAL 25.00'); assert.equal(total(r), 2500); assert.ok(r.lines.every((l) => paid(l) >= 0));
});
test('a product cancelled at the till is gone, and a discount goes to the product it names', () => {
  assert.deepEqual(lines(read('MILK 2L 32.99\nBREAD 21.99\nCHIPS 18.99\nVOID MILK 2L -32.99\nTOTAL 40.98')), [['Bread', 1, 2199], ['Chips', 1, 1899]]);
  assert.deepEqual(lines(read('CHIPS 18.99\nBREAD 21.99\nCHIPS 18.99-\nTOTAL 21.99')), [['Bread', 1, 2199]]);
  assert.deepEqual(lines(read('EGGS 3 X 32.99 98.97\nBREAD 21.99\nVOID EGGS -32.99\nTOTAL 87.97')), [['Eggs', 2, 3299], ['Bread', 1, 2199]]);
  assert.deepEqual(lines(read('COFFEE 109.99\nBREAD 21.99\nCOFFEE -20.00\nTOTAL 111.98')), [['Coffee', 1, 10999, 2000], ['Bread', 1, 2199]]);
});
test('letters read for digits are put right only when the total proves it', () => {
  assert.deepEqual(lines(read('MILK 2L 32.9g\nBREAD Z1.99\nTOTAL 54.98')), [['Milk 2l', 1, 3299], ['Bread', 1, 2199]]);
  const s = read('MILK 2L 32.99\nBREAD 21.99\nTOTAL S4.9B'); assert.equal(s.total, 5498); assert.deepEqual(lines(s), [['Milk 2l', 1, 3299], ['Bread', 1, 2199]]);
  assert.deepEqual(lines(read('COKE 1.5L 19.99\nMILK 2L 32. 9g\nTOTAL 52.98')), [['Coke 1.5l', 1, 1999], ['Milk 2l', 1, 3299]]);
  // Nothing proves this one, so the product stays out and the member sees that the slip doesn't add up.
  const no = read('MILK 2L 32.9g\nBREAD 21.99\nTOTAL 60.00'); assert.deepEqual(lines(no), [['Bread', 1, 2199]]); assert.equal(no.total, 6000);
});
test('a total printed above the products counts when they add up to it', () => {
  assert.deepEqual(lines(read('TOTAL 54.98\nMILK 2L 32.99\nBREAD 21.99\nCASH 60.00\nCHANGE 5.02')), [['Milk 2l', 1, 3299], ['Bread', 1, 2199]]);
  for (const card of ['TOTAL 54.98\nFNB 54.98\nAUTH 123456', 'TOTAL 54.98\nSPEEDPOINT 20.00\nTIP 5.00']) assert.deepEqual(read(card).lines, [], card);
});
test('any slip adds up, with nothing below zero', () => {
  const names = ['MILK 2L', 'ALBANY BREAD 700G', 'COFFEE 250G', 'SUNLIGHT SOAP', 'HAKE FILLETS', 'APPLES', 'RICE 2KG'], show = (c) => (c / 100).toFixed(2), like = { 0: 'O', 1: 'l', 2: 'Z', 5: 'S', 6: 'G', 8: 'B', 9: 'g' }; let mended = 0;
  for (let i = 0; i < 3000; i++) {
    const rows = [], real = []; let sum = 0;
    for (const name of [...names].sort(() => rnd() - 0.5).slice(0, int(1, 6))) {
      const qty = pick([1, 1, 1, 2, 3]), price = int(99, 19999); sum += qty * price; real.push([name, qty * price]);
      rows.push(...pick([[`${name} ${qty > 1 ? `${qty} X ${show(price)} ` : ''}${show(qty * price)}`], [name, qty > 1 ? `${qty} @ ${show(price)} ${show(qty * price)}` : show(price)]]));
      if (rnd() < 0.2) { const off = int(1, qty * price); rows.push(`SPECIAL -${show(off)}`); sum -= off; }
    }
    if (rnd() < 0.3 && sum > 1) { const off = int(1, sum); rows.push(`SUBTOTAL ${show(sum)}`, `VOUCHER -${show(off)}`); sum -= off; }
    const clean = [...rows, `TOTAL ${show(sum)}`].join('\n'), r = read(clean);
    assert.equal(r.total, sum, clean); assert.equal(total(r), sum, clean); assert.ok(r.lines.every((l) => paid(l) >= 0), clean);
    const by = byAisle(slipsWith([], [{ id: 'A', date: now, store: 0, lines: r.lines }], null)); assert.ok(by.every(([, c]) => c >= 0), clean); assert.equal(by.reduce((n, [, c]) => n + c, 0), sum, clean);
    // The same slip with some digits read as letters: every product at its own price, or no claim that the slip adds up.
    const blurred = clean.replace(/\d+\.\d\d$/gm, (m) => (rnd() < 0.3 ? m.replace(/\d/g, (d) => (rnd() < 0.4 && like[d] ? like[d] : d)) : m)), b = read(blurred);
    if (b.total !== null && total(b) === b.total) { assert.deepEqual(b.lines.map((l) => [l.name.toUpperCase(), l.qty * l.price]), real, blurred); if (blurred !== clean) mended++; }
  }
  assert.ok(mended > 500, `${mended} mended`);
});
