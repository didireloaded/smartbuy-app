// Turns the words on a till slip into products and prices. It works on text, so it does not matter which reader made the text.
// The rules are for common till layouts. They have not been checked against a real Woermann Brock slip yet.
import { findBranch } from './branches.ts';
import type { Aisle } from './catalogue';
export type ReadLine = { name: string; aisle: Aisle; qty: number; price: number; off?: number; /** Price for a kilogram, when it was weighed. */ kg?: number };
export type ReadSlip = { store: number | null; branch: string | null; date: string | null; time: string | null; lines: ReadLine[]; total: number | null };

const WORDS: [Aisle, RegExp][] = [
  ['Household', /soap|sunlight|handy andy|omo|bleach|jik|detergent|washing|toilet|tissue|2 ?ply|shampoo|toothpaste|colgate|nappies|candle|batter(y|ies)|foil|refuse|dish|surf\b/i],
  ['Bakery', /bread|brood|loaf|rolls?\b|bun|croissant|muffin|cake|broetchen|brötchen|scone|pie\b/i],
  ['Pantry', /juice|sauce|paste|canned|tin\b|chips|dried|peanut|noodle|soup/i],
  ['Butchery', /beef|chicken|pork|lamb|mince|steak|boerewors|wors|sausage|bacon|ham\b|fish|hake|biltong|polony|russian/i],
  ['Fresh', /milk|yog|cheese|butter|cream|banana|apple|tomato|avo|onion|potato|carrot|lettuce|spinach|fruit|veg|orange|lemon|grape|cucumber|pepper|garlic|salad|pear|mango/i],
];
export const guessAisle = (name: string): Aisle => WORDS.find(([, w]) => w.test(name))?.[0] ?? 'Pantry';

/** Letters a reader often mistakes for digits, fixed only inside an amount. */
const fix = (s: string) => s.replace(/[oO]/g, '0').replace(/[lI|]/g, '1');
const D = '[\\dOolI|]';
const AMOUNT = new RegExp(`(?:^|\\s)(-?\\s?(?:N\\$|N\\$?(?=\\s?\\d)|\\$)?\\s?-?)(\\d${D}{0,2}(?:[ ,]\\d${D}{2})+|\\d${D}*)[.,](${D}{2})\\s?(-)?(?:\\s?[A-Z*#])?$`);
function amount(line: string): { left: string; cents: number } | null {
  const m = AMOUNT.exec(line); if (!m) return null;
  let left = line.slice(0, m.index), whole = m[2];
  // "COKE 2 199.99" is a name ending in 2, unless the line is a total.
  if (/ /.test(whole) && /[A-Za-z]/.test(left) && !TOTAL.test(left)) { const i = whole.indexOf(' '); left += ` ${whole.slice(0, i)}`; whole = whole.slice(i + 1); }
  const cents = +fix(whole).replace(/[ ,]/g, '') * 100 + +fix(m[3]);
  return { left: left.trim(), cents: m[1].includes('-') || m[4] ? -cents : cents };
}
const TOTAL = /^(grand |sale |slip |invoice )?total( due| amount| sale| n\$| nad)?\W*$|^(amount|balance) (due|payable)\W*$|^to pay\W*$/i;
const SKIP = /^(sub ?-?total|total (items|qty|vat|tax|savings?|saved|excl|incl)|vat|tax|cash( tendered| back| paid)?|change( due)?|card|debit|credit|eft|visa|mastercard|tender(ed)?|paid|payment|rounding|round|points|smartbuy|balance|you saved|savings|excl|incl|nett?|gross)(\W|\d|$)(?!mat\b)/i;
const LESS = /discount|special|saving|voucher|coupon|promo|off\b|less\b/i;
const QTY = /^(.*?)\s*(\d{1,3}(?:[.,]\d{1,3})?)\s*(kg|g|ea)?\s*[xX×@]\s*(?:N?\$)?\s*(\d+[.,]\d{2})(?:\s*\/?\s*(?:kg|ea|each))?$/i;

// A reader also takes some letters for digits that could be real letters. Those are only tried on the whole slip at once, and only kept when the printed total proves them.
const LOOKS: Record<string, string> = { O: '0', o: '0', D: '0', Q: '0', l: '1', I: '1', i: '1', '|': '1', Z: '2', z: '2', S: '5', s: '5', G: '6', b: '6', B: '8', g: '9', q: '9' };
const L = '[\\dODQliIoZzSsGbBgq|]', PRICE = `((?:${L}{1,3},)*${L}{1,5}) ?([.,]) ?(${L}{2})`, LAST = new RegExp(`(^|[\\s$-])${PRICE}(?=\\s?-?(?:\\s?[A-Z*#])?$)`), EACH = new RegExp(`([xX×@]\\s?(?:N?\\$)?\\s?)${PRICE}(?=\\s)`);
const right = (all: string, before: string, whole: string, dot: string, part: string) => (/\d/.test(whole + part) ? before + `${whole}${dot}${part}`.replace(/[^\d.,]/g, (c) => LOOKS[c]) : all);
const mend = (row: string) => row.replace(LAST, right).replace(EACH, right);

const tidy = (s: string) => { const t = s.replace(/\b\d{8,14}\b/g, '').replace(/[*#|_©®§°•~^<>{}[\]\\"“”=«»¢£€¥]+/g, ' ').replace(/^[\s.,:;-]+|[\s.,:;@-]+$/g, '').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); };
const named = (s: string) => /[A-Za-z]{2}|[A-Za-z]$/.test(s.replace(/\bkg\b/gi, ''));

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** A real day in the last three years, not after today. */
function findDate(text: string, today: string) {
  const all: [string, string, string][] = [];
  for (const m of text.matchAll(/\b(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) all.push([m[1], m[2], m[3]]);
  for (const m of text.matchAll(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d|\d\d)\b/g)) all.push([m[3], m[2], m[1]]);
  for (const m of text.matchAll(/\b(\d{1,2})[ -]?([A-Za-z]{3})[a-z]*[ -,]*(20\d\d|\d\d)\b/g)) { const k = MON.indexOf(m[2].toLowerCase()); if (k >= 0) all.push([m[3], `${k + 1}`, m[1]]); }
  for (const [y, m, d] of all) {
    const iso = `${y.length === 2 ? `20${y}` : y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`, t = new Date(`${iso}T00:00:00Z`);
    if (!isNaN(+t) && t.toISOString().slice(0, 10) === iso && iso <= today && +iso.slice(0, 4) >= +today.slice(0, 4) - 3) return iso;
  }
  return null;
}
/** The time printed beside the date, or on a line that says so. Opening hours don't count. */
function findTime(rows: string[]) {
  const T = /(?:^|[^\d:.])([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?(?![\d:])\s*(am|pm)?/i, ok = rows.filter((r) => T.test(r) && !/hours|open|mon|sun\b/i.test(r));
  const m = T.exec(ok.find((r) => /\d[-/.]\d{1,2}[-/.]\d|20\d\d|time|\btyd\b/i.test(r)) ?? (ok.length === 1 ? ok[0] : ''));
  if (!m) return null;
  const h = m[3] ? (+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0) : +m[1];
  return `${`${h}`.padStart(2, '0')}:${m[2]}`;
}
function findStore(text: string) {
  if (!/woermann|brock|\bwb\b|sure ?save/i.test(text)) return null;
  return /sure ?save/i.test(text) ? 3 : /woermann fresh/i.test(text) ? 5 : /your woermann/i.test(text) ? 6 : /cash (&|and|n) carry/i.test(text) ? 4 : /express/i.test(text) ? 1 : /woermann grocer|\bgrocer\b/i.test(text) ? 2 : 0;
}
/** Copied text often lists the names first and the prices after. The last names belong to the last prices. */
function joinColumns(rows: string[]) {
  const out: string[] = [];
  for (let i = 0; i < rows.length;) {
    let n = i; while (n < rows.length && amount(rows[n])?.left === '') n++;
    if (n > i) { let k = out.length; while (k > 0 && !amount(out[k - 1])) k--; const from = Math.max(k, out.length - (n - i)); for (let j = from; j < out.length; j++) out[j] += ` ${rows[i + j - from + (n - i) - (out.length - from)]}`; i = n; } else out.push(rows[i++]);
  }
  return out;
}

/** The branch is printed above the first product. Product names further down must not count. */
const heading = (rows: string[]) => { const i = rows.findIndex((r) => amount(r)); return rows.slice(0, i < 0 ? 12 : i).join('\n'); };
/** A branch we don't know still has its name on the first line, after the shop's own name. */
function newBranch(head: string) {
  const m = /^(?:your )?(?:woermann(?: brock| fresh| grocer)?|wb|sure ?save)(?: (?:supermarket|express|fresh|cash (?:&|and|n) carry))?[ ,:-]+([a-z][a-z' -]{2,30})$/im.exec(head);
  if (!m || /^(supermarket|express|fresh|grocer|brock|cash|retail|namibia|tax|invoice|pty)\b/i.test(m[1].trim())) return null;
  return m[1].trim().toLowerCase().replace(/(^|[ '-])[a-z]/g, (c) => c.toUpperCase());
}

const cost = (l: ReadLine) => l.price * l.qty - (l.off ?? 0), worth = (lines: ReadLine[]) => lines.reduce((n, l) => n + cost(l), 0);
/** Takes a discount off every product by its share, to the cent. Nothing goes below zero and the slip still adds up. */
function share(lines: ReadLine[], cents: number) {
  let left = worth(lines), rest = Math.min(cents, left);
  for (const l of lines) { const c = cost(l), part = left ? Math.round((rest * c) / left) : 0; if (part) l.off = (l.off ?? 0) + part; rest -= part; left -= c; }
}
/** A discount belongs to the product it names, or else to the one above it. A voucher, one after the subtotal, or one larger than that product is for the whole slip. */
function less(lines: ReadLine[], text: string, cents: number, all: boolean) {
  const name = tidy(text.replace(/\b(void(ed)?|cancel(led)?|returned?|refund(ed)?|reversal|correction)\b/gi, ' ')), i = lines.map((l) => l.name).lastIndexOf(name), l = lines[i < 0 ? lines.length - 1 : i];
  // The price of the product itself means it was taken off the slip again.
  if (i >= 0 && l.qty > 1 && l.price === cents) l.qty--; else if (i >= 0 && cost(l) === cents) lines.splice(i, 1);
  else if (all || /voucher|coupon|points/i.test(text) || cost(l) < cents) share(lines, cents); else l.off = (l.off ?? 0) + cents;
}

function parse(rows: string[]): { rows: string[]; lines: ReadLine[]; sum: number | null } {
  const lines: ReadLine[] = []; let sum: number | null = null, before = '', held: { qty: number; unit: number } | null = null, sub = false, early = false;
  const same = (l: ReadLine | undefined, q: { qty: number; unit: number }) => !!l && l.qty === 1 && l.price === Math.round(q.qty * q.unit);
  const put = (name: string, cents: number, q: { qty: number; unit: number } | null) => {
    const whole = q && Number.isInteger(q.qty) && q.qty > 0 && q.qty * q.unit === cents;
    lines.push({ name: tidy(name), aisle: guessAisle(name), qty: whole ? q.qty : 1, price: whole ? q.unit : cents, ...(q && !Number.isInteger(q.qty) ? { kg: q.unit } : null) }); sub = false;
  };
  for (const row of rows) {
    const a = amount(row);
    // "2 @ 21.99" with nothing else describes the product above or below it.
    const alone = QTY.exec(row);
    if (alone && !named(alone[1])) {
      const q = { qty: +alone[2].replace(',', '.'), unit: Math.round(+alone[4].replace(',', '.') * 100) }, last = lines[lines.length - 1];
      if (same(last, q)) { if (Number.isInteger(q.qty)) { last.qty = q.qty; last.price = q.unit; } else last.kg = q.unit; } else if (named(before) && !SKIP.test(before)) { put(before, Math.round(q.qty * q.unit), q); before = ''; } else held = q;
      continue;
    }
    if (!a) { before = row; continue; }
    if (TOTAL.test(a.left)) { sum = Math.abs(a.cents); if (lines.length) break; early = true; continue; }
    if (lines.length && (a.cents < 0 || (a.cents > 0 && LESS.test(a.left) && /^(smartbuy )?(discount|savings?)\b/i.test(a.left)))) { less(lines, a.left, Math.abs(a.cents), sub); continue; }
    if (SKIP.test(a.left) || a.cents <= 0) { sub ||= /^sub/i.test(a.left); before = ''; continue; }
    const part = QTY.exec(a.left), lead = /^(\d{1,2})\s?[xX×]\s+(.*)$/.exec(a.left);
    if (part) {
      const q = { qty: +part[2].replace(',', '.'), unit: Math.round(+part[4].replace(',', '.') * 100) }, name = named(part[1]) ? part[1] : before;
      if (named(name)) put(name, a.cents, q);
    } else if (lead && a.cents % +lead[1] === 0) put(lead[2], a.cents, { qty: +lead[1], unit: a.cents / +lead[1] });
    else if (named(a.left)) put(a.left, a.cents, held && Math.round(held.qty * held.unit) === a.cents ? held : null);
    held = null; before = '';
  }
  // What follows a total is mostly the payment. It only counts as products when they add up to that total.
  return { rows, sum, lines: early && !(lines.length > 1 && worth(lines) === sum) ? [] : lines };
}
export function readSlip(text: string, today: string): ReadSlip {
  const raw = text.split(/\r?\n/).map((r) => r.replace(/\t/g, ' ').replace(/ {2,}/g, ' ').trim()).filter(Boolean), proven = (r: ReturnType<typeof parse>) => r.lines.length > 0 && r.sum === worth(r.lines);
  let got = parse(joinColumns(raw)); if (!proven(got)) { const again = parse(joinColumns(raw.map(mend))); if (proven(again)) got = again; }
  const head = heading(got.rows);
  return { store: findStore(text), branch: findBranch(head) ?? newBranch(head), date: findDate(text, today), time: findTime(text.split(/\r?\n/)), lines: got.lines, total: got.sum };
}
