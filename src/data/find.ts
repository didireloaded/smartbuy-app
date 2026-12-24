// One search for every page. It takes words the way people type them: in any order, run together, in Afrikaans or German, or with a letter wrong.

/** Words that mean the same. The Afrikaans and German still have to be checked by someone who speaks them. */
const SAME = [
  'bread loaf loaves brood brot', 'eggs eiers', 'boerewors wors sausages wurst', 'coffee koffie kaffee koffiebone kaffeebohnen', 'tomatoes tamaties tomaten', 'bananas piesangs bananen', 'apples appels apfel', 'avocados avos avokados', 'rice rys reis',
  'peanut_butter grondboontjiebotter erdnussbutter', 'toilet_paper loo tissues toiletpapier toiletrolle klopapier', 'butchery meat vleis fleisch braai', 'household cleaning toiletries', 'wb woermann brock', 'windhoek windhuk whk', 'outapi uutapi', 'oshifo ruacana', 'walvis_bay walvisbaai', 'henties_bay hentiesbaai',
  'january januarie januar', 'february februarie februar', 'march maart marz', 'may mei mai', 'june junie juni', 'july julie juli', 'august augustus', 'october oktober', 'december desember dezember',
].map((g) => g.split(' '));
/** A kind of food finds the things of that kind, and a region its towns. Not the other way round. */
const KINDS = [
  ['fruits vrugte obst', 'apples bananas avocados oranges naartjies grapes pears peaches plums mangoes lemons melons watermelons pineapples strawberries'],
  ['vegetables veggies groente gemuse', 'tomatoes potatoes onions carrots cabbage spinach pumpkins butternuts lettuce cucumbers peppers beetroot mushrooms broccoli'],
  ['erongo', 'swakopmund walvis_bay henties_bay arandis karibib omaruru'], ['oshana', 'oshakati ongwediva ondangwa'], ['ohangwena', 'eenhana oshikango ondobe okongo'], ['omusati', 'outapi okahao tsandi okalongo oshifo'], ['oshikoto', 'tsumeb omuthiya oshivelo onayena onyaanya'], ['otjozondjupa', 'otjiwarongo okahandja grootfontein otavi'],
  ['omaheke', 'gobabis otjinene'], ['hardap', 'mariental rehoboth maltahohe kalkrand'], ['karas kharas', 'keetmanshoop'], ['kunene', 'opuwo outjo'], ['kavango', 'rundu nkurenkuru'],
].map((k) => k.map((w) => w.split(' ')));
/** Afrikaans and German write a kind of thing as one word that ends in the thing: witbrood is bread, hoendereiers are eggs. A price (prys, Preis) isn't rice. */
const ENDING = /.{2}(brood|brot|eiers?|wors|wurst|koffie|kaffee)$|.[^gkp](rys|reis)$/;
/** Things people do buy that begin like, or nearly spell, something else here. They only find themselves. */
const REAL = new Set('meal meals pap pan pans pie pies peas pear pears lard broom brooms botter peper wortel wortels plant plants grove'.split(' '));
/** Words that say nothing about what is looked for. */
const SMALL = new Set('a an the of and en n van die some my me for on in at to near nearest closest special specials deal deals cheap cheapest pack packs packet packets bag bags tray'.split(' '));

/** Small letters without accents, clicks or punctuation, and numbers apart from letters. "N$1,234.50" becomes 1234.50, and "2kg" becomes 2 kg. */
const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/n?\$|[ǀ-ǃ]/g, ' ').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d\d(?!\d))/g, '$1.').replace(/\.(?!\d)|[^\p{L}\p{N}.]+/gu, ' ')
  .replace(/(\d)(?=\p{L})/gu, '$1 ').replace(/(\p{L})(?=\d)/gu, '$1 ').replace(/\s+/g, ' ').trim().replace(/(\d) (?:pack|rolls?)\b/g, '$1').replace(/\b(?:toilet|loo) (?:paper|r(?:o(?:ll?s?)?)?)(?= |$)/g, 'toilet paper');

/** Whether these words hold this one, or its singular. A pair has to stand together. */
const holds = (words: string[], x: string) => (x.includes('_') ? ` ${words.join(' ')} `.includes(` ${x.replace('_', ' ')} `) : words.some((w) => w === x || (w.length > 2 && x.startsWith(w) && x.length - w.length < 3)));
type Bag = { own: string[]; more: string[]; glue: string; starts: Set<number> };
function bag(text: string): Bag {
  const own = plain(text).split(' '), starts = new Set<number>(); let at = 0; for (const w of own) { starts.add(at); at += w.length; }
  const more = [...SAME.filter((g) => g.some((x) => holds(own, x))).flat(), ...KINDS.filter(([, things]) => things.some((x) => holds(own, x))).flatMap(([names]) => names)].flatMap((x) => x.split('_'));
  return { own, more, glue: own.join(''), starts };
}
const kept = new Map<string, Bag>();
/** Someone with hundreds of slips searches all of them with every letter, so each is taken apart once. */
function bagOf(text: string) { const had = kept.get(text) ?? bag(text); kept.set(text, had); return had; }
/** Words typed as one, from where one of its own words begins. */
function runs({ glue, starts }: Bag, w: string) { for (let i = w.length > 4 ? glue.indexOf(w) : -1; i >= 0; i = glue.indexOf(w, i + 1)) if (starts.has(i)) return true; return false; }
/** A word counts from its first letters on, and a day or a size only in full. */
const fits = (b: Bag, w: string) => {
  const full = REAL.has(w) || /^\d{1,2}$/.test(w), one = w.length > 3 ? w.replace(/s$/, '') : w, is = (x: string) => x === w || x === one || (!full && x.startsWith(w));
  return b.own.some(is) || (!/^\d/.test(w) && b.more.some(is)) || (!full && runs(b, w));
};

/** How many letters are missing, extra, wrong or swapped. */
function apart(a: string, b: string) {
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + Number(a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? before[j - 2] + 1 : 99);
    before = last; last = row;
  }
  return last[b.length];
}
type Word = { w: string; show: string; own?: boolean };
/** One letter may be wrong, or two in a long word, and never the first. What is still being typed may be wrong too, when it is clear enough where it is going. */
function off(w: string, v: Word) {
  if (v.w[0] !== w[0]) return 9;
  const more = v.w.length - w.length, n = Math.abs(more) < 3 ? apart(w, v.w) : 9; if (n <= (w.length > 7 ? 2 : 1)) return n;
  return v.own && more < 3 && [-1, 0, 1].some((k) => k < more && apart(w, v.w.slice(0, w.length + k)) < 2) ? 1.5 : 9;
}

export type Found<T> = { hits: T[]; /** Nothing in it said what to look for, so this is everything. */ any?: boolean; /** What a misspelt word was taken for. */ meant: string; /** When nothing fits: what comes near, like the farm loaf for "brown bread". */ close: T[] };
export function find<T>(q: string, items: readonly T[], text: (x: T) => string): Found<T> {
  const bags = items.map((x) => bagOf(text(x))), run = (words: string[]) => items.filter((_, i) => words.every((w) => fits(bags[i], w)) || (words.length > 1 && (runs(bags[i], words.join('')) || bags[i].more.includes(words.join('')))));
  let known: Word[] | null = null;
  // Every word, and every two that stand together, once each and as they are written.
  const words = () => {
    const all = new Map<string, Word>(), add = (show: string, own: boolean, w = plain(show)) => { if (!all.has(w) || (own && !all.get(w)!.own)) all.set(w, { w, show, own }); }, seen = new Set<string>();
    items.forEach((x, i) => { const own = text(x).split(/[^\p{L}\p{M}]+/u).filter(Boolean); own.forEach((a, k) => { if (!seen.has(a)) { seen.add(a); add(a, true); } const two = k ? `${own[k - 1]} ${a}` : ''; if (two && !seen.has(two)) { seen.add(two); add(two, false, plain(two).replace(' ', '')); } }); bags[i].more.forEach((m) => add(m, false, m)); });
    return [...all.values()];
  };
  // Of two that are as near, the one that is written there comes before a word that only means the same.
  const nearest = (w: string): Word | null => {
    if (w.length < 4 || REAL.has(w) || !/^\p{L}+$/u.test(w)) return null;
    known ??= words();
    return known.reduce<[Word | null, number]>((best, v) => { const n = off(w, v); return n < best[1] || (n === best[1] && n < 9 && v.own && !best[0]?.own) ? [v, n] : best; }, [null, 9])[0];
  };
  const look = (t: string): Omit<Found<T>, 'close'> => {
    const all = plain(t).split(' ').filter(Boolean), words = all.filter((w) => !SMALL.has(w));
    // "to" is the start of tomatoes before it is a small word.
    if (!words.length) { const hits = run(all); return { hits: hits.length ? hits : [...items], any: !hits.length || !all.length, meant: '' }; }
    const hits = run(words); if (hits.length) return { hits, meant: '' };
    const right = words.map((w) => (bags.some((b) => fits(b, w)) ? { w, show: w } : nearest(w))); if (right.some((r) => !r)) return { hits, meant: '' };
    const again = run(right.map((r) => r!.w)); return { hits: again, meant: again.length ? right.map((r) => r!.show).join(' ') : '' };
  };
  const whole = look(q), parts = q.split(/\s+(?:and|en|und|or)\s+|[&+;]|,(?!\d)/i).filter((p) => plain(p)); if (whole.hits.length) return { ...whole, close: [] };
  // "Bread and eggs" is two things. Of "brown bread" it is the bread that comes near.
  const each = parts.map((p) => { const own = look(p), words = plain(p).split(' '), name = SAME.flat().find((x) => holds(words.slice(x.includes('_') ? -2 : -1), x)) ?? ENDING.exec(words[words.length - 1])?.slice(1).find(Boolean); return { p, own, near: own.hits.length || !name ? own.hits : look(name.replace('_', ' ')).hits }; }), union = (l: T[][]) => items.filter((x) => l.some((h) => h.includes(x)));
  if (parts.length > 1 && each.every((e) => e.own.hits.length)) return { hits: union(each.map((e) => e.own.hits)), meant: each.some((e) => e.own.meant) ? each.map((e) => e.own.meant || e.p.trim()).join(' and ') : '', close: [] };
  return { hits: [], meant: '', close: union(each.map((e) => e.near)) };
}
