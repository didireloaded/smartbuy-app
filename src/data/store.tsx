import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { money, product, type ProductId } from './catalogue';
import { branchOf } from './branches';
import { fit } from './fit';
import { load, onOther, save, wipe } from './vault';
import { levelFor, missions } from './loyalty';
import { MOST, NO_LIST, without, type Extra, type List } from './list';
import { inRange, isOver, wentOver } from './budget';
import { greeting, specialsEnd, START_DAY, thisMonth, today } from './calendar';
import { accountOf, newCard, NOBODY, START, suggested, type Me } from './member';
import { online, onNetwork } from './network';
import { arrivedSince, coming, lifetime, memberPoints, noPoints, settle, upgraded, type Points } from './points';
import type { Used } from './offers';
import { scannedKey, slipsWith, type OwnSlip, type Slip } from './slips';

export type Preview = 'normal' | 'loading' | 'offline' | 'error' | 'new';
export type { Entry } from './points';
/** `seen` is the level the member has been shown, and `told` the day up to which arriving points have been. `linked` is the day the card was linked. The history it brings along runs up to that day. */
type Saved = { me: Me; home: string | null; hearts: ProductId[]; scanned: string[]; budget: number; hidden: boolean; own: OwnSlip[]; points: Points; linked: string; seen: number; told: string; list: List; wish: Wish; used: Used[];
  /** Another branch for one day. */ away: { name: string; day: string } | null; /** What the points are being kept for. */ aim: Aim | null; /** Slips kept for a return, and the last day. */ keep: Record<string, string>;
  /** Months with every mission done. */ medals: string[]; /** Specials that ever had a heart, and the round they last had it in. */ watch: Partial<Record<ProductId, string>>; prefs: Prefs;
  /** Alerts that were looked at. */ read: string[]; /** Something was on the list at least once. */ listed: boolean; /** The first steps are finished, or were put away. */ settled: boolean };
export type Aim = { name: string; cents: number };
export type Prefs = { large: boolean; light: boolean; payday: number; mute: Topic[]; /** Reminders from the phone itself. */ phone: boolean };
/** The kinds of alert that can be turned off. */
export type Topic = 'budget' | 'specials' | 'points' | 'slips';
/** Specials saved this month, and the most saved at once. Finishing a shop clears the hearts, and shouldn't undo a mission or badge. */
type Wish = { month: string; ids: ProductId[]; most: number };
/** The answers so far, and the step to come back to. The password is never part of it. */
export type Draft = Me & { step: number; home: string | null; budget: number | null };

const EMPTY: Saved = { me: NOBODY, home: null, hearts: [], scanned: [], budget: START, hidden: false, own: [], points: noPoints(START_DAY), linked: START_DAY, seen: 0, told: '', list: NO_LIST, wish: { month: '', ids: [], most: 0 }, used: [], away: null, aim: null, keep: {}, medals: [], watch: {}, prefs: { large: false, light: false, payday: 0, mute: [], phone: false }, read: [], listed: false, settled: false };
const levelOf = (p: Points) => levelFor(lifetime(p)).n;
/** An account as it should be today: without damaged parts or things that are gone, older ones brought to the current shape, and the points moved on. */
const current = ({ points: was, ...rest }: Partial<Saved>): Saved => {
  const all: Saved = fit(rest, EMPTY), known = (id: string) => !!product(id), log = fit(was?.log, EMPTY.points.log);
  const points = upgraded(was && 'months' in was ? { ...was, log } : { ...fit(was, EMPTY.points), log }, today());
  const own = all.own.filter((o) => typeof o.id === 'string' && typeof o.date === 'string' && Array.isArray(o.lines) && o.lines.every((l) => typeof l?.name === 'string' && typeof l.price === 'number' && typeof l.qty === 'number'));
  const hearts = all.hearts.filter(known), watch = Object.fromEntries(Object.entries(all.watch).filter(([id]) => known(id))), list = { ...all.list, extras: all.list.extras.filter((x) => typeof x.name === 'string') };
  return { ...all, own, hearts, watch, list, listed: all.listed || hearts.length + list.extras.length + Object.keys(watch).length > 0, seen: all.seen || levelOf(points), told: all.told || points.on, points: settle(points, today()) };
};
const savedThisMonth = (s: Saved) => new Set([...s.hearts, ...(s.wish.month === thisMonth() ? s.wish.ids : [])]).size;
const slipsOf = (s: Saved) => slipsWith(s.scanned, s.own, s.me.joined === 'new' ? null : s.linked);
/** The month's medal, given the moment its last mission is done, and never taken back. */
const award = (s: Saved): Saved => (!s.medals.includes(thisMonth()) && missions(slipsOf(s), savedThisMonth(s)).every((m) => m.have >= m.need) ? { ...s, medals: [...s.medals, thisMonth()] } : s);
// Joining used to have nine steps. A sign-up left half done then goes on at the same question.
const NOW_AT: Record<number, number> = { 3: 2, 4: 3, 5: 4, 6: 5, 8: 9, 9: 10 };
export const BLANK: Draft = { ...NOBODY, step: 1, home: null, budget: null };
// One entry per account, so two people can use the same phone. BEFORE is where the app kept things before it had accounts.
const LIGHT = 'smartbuy:light', WHO = 'smartbuy:who', DRAFT = 'smartbuy:draft', INTRO = 'smartbuy:intro', BEFORE = 'smartbuy-concept', at = (email: string) => `smartbuy:member:${email}`;
const get = async <V,>(key: string): Promise<V | null> => { try { const raw = await AsyncStorage.getItem(key); return raw ? (JSON.parse(raw) as V) : null; } catch { return null; } };
const put = (key: string, value: unknown) => { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); };

/** A copy can come from anywhere, so its shape is checked before it is trusted. */
function readCopy(text: string): Saved | null {
  try {
    const f = JSON.parse(text) as { app?: string; saved?: Partial<Saved> }, s = f.saved, list = (v: unknown) => v === undefined || Array.isArray(v), plain = (v: unknown) => v === undefined || (typeof v === 'object' && v !== null && !Array.isArray(v));
    if (f.app !== 'smartbuy' || !s || !plain(s.me) || !s.me?.email || typeof s.me.email !== 'string' || typeof s.me.first !== 'string' || typeof s.me.card !== 'string') return null;
    if (![s.hearts, s.scanned, s.own, s.used, s.medals, s.read].every(list) || ![s.points, s.list, s.wish, s.keep, s.watch, s.prefs].every(plain) || typeof s.budget !== 'number' || typeof s.points?.on !== 'string' || !s.points.by || !Array.isArray(s.points.log) || !Array.isArray(s.list?.extras)) return null;
    current(s as Saved); return s as Saved;
  } catch { return null; }
}

function useValue() {
  const [ready, setReady] = useState(false), [who, setWho] = useState<string | null>(null), [saved, setSaved] = useState(EMPTY), [draft, setDraftOnly] = useState(BLANK), [met, setMet] = useState(true);
  const [preview, setPreview] = useState<Preview>('normal'), [day, setDay] = useState(today), [hello, setHello] = useState(greeting), [net, setNet] = useState(online), [dropped, setDropped] = useState<(Pick<Saved, 'hearts' | 'list'> & { done: number }) | null>(null), [full, setFull] = useState(false), loaded = useRef(false);

  useEffect(() => {
    (async () => {
      const [email, half, seen] = await Promise.all([get<string>(WHO), load<{ me?: Draft }>(DRAFT).then((d) => d?.me ?? (d as Draft | null)), get<boolean>(INTRO)]), mine = email ? await load<Saved>(at(email)) : null;
      setMet(!!seen);
      if (half) setDraftOnly({ ...BLANK, ...half, step: half.rhythm === undefined ? (NOW_AT[half.step] ?? half.step) : half.step });
      if (email && mine?.me) { setSaved(current(mine)); setWho(email); }
    })().catch(() => {}).finally(() => { loaded.current = true; setReady(true); });
    return onNetwork(setNet);
  }, []);
  // An app left open overnight wakes up on the new day. One that couldn't save tries again, in case there is room now.
  useEffect(() => {
    const on = AppState.addEventListener('change', (state) => { if (state !== 'active') return; setDay(today()); setHello(greeting()); setSaved((s) => { const points = settle(s.points, today()); return points === s.points && !full ? s : { ...s, points }; }); });
    return () => on.remove();
  }, [full]);
  useEffect(() => { if (loaded.current && who) save(at(who), saved).then((ok) => setFull(!ok)); }, [saved, who]);
  useEffect(() => (who ? onOther(at(who), (gone) => { if (gone) { setWho(null); setSaved(EMPTY); } else load<Saved>(at(who)).then((s) => { if (s?.me) setSaved(current(s)); }); }) : undefined), [who]);

  const away = saved.away && saved.away.day >= day ? saved.away.name : null, home = away ?? saved.home;
  const fresh = saved.me.joined === 'new' || preview === 'new', kept = preview === 'new' ? noPoints(day) : saved.points, next = coming(kept)[0];
  // `pending` is the next amount to arrive, and `arrives` its day.
  const points = { ...kept, pending: next?.cents ?? 0, arrives: next?.date ?? '' };
  const setPoints = (f: (p: Points) => Points) => setSaved((s) => ({ ...s, points: f(s.points) }));
  const [crossed, setCrossed] = useState(false), shown = (s: Saved) => slipsWith(s.scanned, s.own, fresh ? null : s.linked), slips = shown(saved);
  /** Adding or mending a slip. The one that takes this month over its budget calls for the alert, unless the member turned that kind off. */
  const setSlips = (f: (s: Saved) => Saved) => { if (!saved.prefs.mute.includes('budget') && wentOver(slips, shown(f(saved)), saved.budget, today())) setCrossed(true); setSaved(f); };
  const setDraft = (d: Draft) => { setDraftOnly(d); save(DRAFT, { me: d }); };
  const enter = (email: string, s: Saved) => { setDropped(null); setSaved(s); setPreview('normal'); setWho(email); put(WHO, email); save(at(email), s); setDraftOnly(BLANK); wipe(DRAFT); };
  return {
    ready, met,
    /** Today, and the word to greet with. Both move on when the member comes back to the app. */
    day, hello,
    /** The opening has played. It is for the first time only. */
    meet: () => { setMet(true); put(INTRO, true); },
    ...saved, points, draft,
    /** The phone has no room left, so the latest changes are only on screen. */
    full,
    /** An amount, or dots while amounts are hidden. */
    cash: (cents: number) => (saved.hidden ? 'N$ ••••' : money(cents)),
    /** The alerts there are now have been looked at. */
    readNews: (ids: string[]) => setSaved((s) => (ids.length === s.read.length && ids.every((i) => s.read.includes(i)) ? s : { ...s, read: ids })),
    /** Puts the first steps away for good. */
    putAway: () => setSaved((s) => ({ ...s, settled: true })),
    /** The branch that counts today, and the one that is really theirs. */
    home, mine: saved.home, away,
    setAway: (name: string | null) => setSaved((s) => ({ ...s, away: name && name !== s.home ? { name, day: today() } : null })),
    setAim: (aim: Aim | null) => setSaved((s) => ({ ...s, aim })),
    setKeep: (id: string, by: string | null) => setSaved((s) => { const { [id]: _, ...rest } = s.keep; return { ...s, keep: by ? { ...rest, [id]: by } : rest }; }),
    setPrefs: (patch: Partial<Prefs>) => { if (patch.light !== undefined) put(LIGHT, patch.light); setSaved((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })); },
    setDraft, fresh, balance: points.earned + points.bonus + points.bought,
    /** Without a connection the pages say so by themselves. */
    preview: preview === 'normal' && !net ? 'offline' as const : preview,
    member: who !== null,
    /** The kind of store the member's branch is. It decides which specials apply. */
    shop: branchOf(home)?.kind ?? null,
    /** Points earned over time. It sets the level and never goes down. */
    lifetime: lifetime(kept),
    /** Points became usable that the member hasn't been shown. Home opens /arrived for them once. */
    landed: who !== null && saved.told !== '' && arrivedSince(kept, saved.told).length > 0, sawArrival: () => setSaved((s) => (s.told === s.points.on ? s : { ...s, told: s.points.on })),
    /** A level was reached that the member hasn't been shown. Home celebrates it once. */
    risen: who !== null && preview !== 'new' && levelOf(saved.points) > saved.seen, sawRise: () => setSaved((s) => ({ ...s, seen: levelOf(s.points) })),
    slips,
    /** This month's spending is over the budget. Every page asks this, so they turn red, and white again, together. */
    over: isOver(slips, saved.budget, day),
    /** A slip just took the month over. ui/over.tsx opens the alert for it once. */
    crossed, sawCrossing: () => setCrossed(false),
    /** Any password works for now. An address this phone knows opens its account, a new one starts the steps. */
    signIn: async (email: string) => {
      const id = accountOf(email), mine = await load<Saved>(at(id));
      if (mine?.me) { enter(id, current(mine)); return true; }
      setDraft({ ...BLANK, email: id, step: 2 }); return false;
    },
    signOut: () => { setWho(null); setSaved(EMPTY); setPreview('normal'); AsyncStorage.removeItem(WHO).catch(() => {}); },
    /** The last answer. Joining again with the same address keeps that account's slips and saved specials. */
    join: async (d: Draft) => {
      const { step: _, home, budget, ...me } = d, was = await load<Saved>(at(me.email)), before = was ? null : await get<Partial<Saved>>(BEFORE);
      if (before) AsyncStorage.removeItem(BEFORE).catch(() => {});
      const day = today(), fresh = me.joined === 'new' ? noPoints(day) : memberPoints(day), old = was?.me?.joined === me.joined ? current(was) : null;
      const linkedPoints = old ? { points: old.points, seen: old.seen, told: old.told, linked: old.linked } : { points: fresh, seen: levelOf(fresh), told: day, linked: day };
      enter(me.email, { ...EMPTY, hearts: before?.hearts ?? [], own: before?.own ?? [], ...was, me: { ...me, card: me.card || newCard() }, home, budget: budget ?? suggested(me.house), ...linkedPoints });
    },
    update: (patch: Partial<Me>) => setSaved((s) => ({ ...s, me: { ...s.me, ...patch } })),
    setHome: (home: string | null) => setSaved((s) => ({ ...s, home, away: null })),
    addSlip: (slip: Slip) => { setDropped(null); setSlips((s) => (s.scanned.some((x) => x.split('@')[0] === slip.id) ? s : award({ ...s, scanned: [...s.scanned, scannedKey(slip)] }))); },
    addOwn: (slip: OwnSlip) => { setDropped(null); setSlips((s) => (s.own.some((o) => o.id === slip.id) ? s : award({ ...s, own: [...s.own, slip] }))); },
    /** A slip that was read wrong. Its number comes from what is on it, so a return date moves along to the new one. */
    fixOwn: (id: string, slip: OwnSlip) => setSlips((s) => { const { [id]: by, ...keep } = s.keep; return { ...s, own: s.own.map((o) => (o.id === id ? slip : o)), keep: by ? { ...keep, [slip.id]: by } : keep }; }),
    removeOwn: (id: string) => setSaved((s) => ({ ...s, own: s.own.filter((o) => o.id !== id) })),
    setBudget: (budget: number) => setSaved((s) => ({ ...s, budget: inRange(budget) })),
    /** Handed in at the till, or not after all. */
    markUsed: (key: string) => setSaved((s) => (s.used.some((u) => u.key === key && !key.startsWith('stamps:')) ? s : { ...s, used: [...s.used, { key, on: today() }] })),
    undoUsed: (key: string) => setSaved((s) => { const i = s.used.map((u) => u.key).lastIndexOf(key); return i < 0 ? s : { ...s, used: s.used.filter((_, k) => k !== i) }; }),
    hide: () => setSaved((s) => ({ ...s, hidden: !s.hidden })),
    /** What the missions and badges count. */
    savedNow: savedThisMonth(saved), savedMost: Math.max(saved.wish.most, saved.hearts.length),
    heart: (id: ProductId) => setSaved((s) => {
      if (s.hearts.includes(id)) return { ...s, hearts: s.hearts.filter((x) => x !== id), list: without(s.list, [id]) };
      const month = thisMonth(), ids = s.wish.month === month ? s.wish.ids : [];
      return award({ ...s, listed: true, hearts: [...s.hearts, id], watch: { ...s.watch, [id]: specialsEnd() }, wish: { month, ids: ids.includes(id) ? ids : [...ids, id], most: Math.max(s.wish.most, s.hearts.length + 1) } });
    }),
    tick: (id: string) => setSaved((s) => ({ ...s, list: { ...s.list, got: s.list.got.includes(id) ? s.list.got.filter((x) => x !== id) : [...s.list.got, id] } })),
    setQty: (id: string, n: number) => setSaved((s) => ({ ...s, list: { ...s.list, qty: { ...s.list.qty, [id]: Math.min(99, Math.max(1, n)) } } })),
    /** Typing something that is already there adds to it. */
    addExtra: ({ qty, ...e }: Omit<Extra, 'id'> & { qty: number }) => { setDropped(null); setSaved((s) => {
      const same = s.list.extras.find((x) => x.name.toLowerCase() === e.name.toLowerCase()), id = same?.id ?? `own-${Date.now()}-${s.list.extras.length}`;
      return { ...s, listed: true, list: { got: s.list.got.filter((x) => x !== id), extras: same ? s.list.extras : [...s.list.extras, { ...e, id }], qty: { ...s.list.qty, [id]: Math.min(99, (same ? s.list.qty[id] ?? 1 : 0) + qty) } } };
    }); },
    /** Several things at once: a usual shop, a braai, a list someone sent. What is already there keeps the larger number. */
    addMany: (things: { id?: ProductId; name: string; aisle: Extra['aisle']; qty: number }[]) => { setDropped(null); setSaved((s) => {
      const hearts = [...s.hearts], extras = [...s.list.extras], qty = { ...s.list.qty }, got = new Set(s.list.got), watch = { ...s.watch };
      things.forEach((t, i) => {
        let id: string | undefined = t.id;
        if (t.id) { if (!hearts.includes(t.id)) hearts.push(t.id); watch[t.id] = specialsEnd(); }
        else { const same = extras.find((x) => x.name.toLowerCase() === t.name.toLowerCase()); id = same?.id; if (!same && extras.length < MOST) { id = `own-${Date.now()}-${extras.length}-${i}`; extras.push({ id, name: t.name, aisle: t.aisle }); } }
        if (id) { got.delete(id); const n = Math.min(99, Math.max(t.qty, qty[id] ?? 1)); if (n > 1) qty[id] = n; }
      });
      const month = thisMonth(), ids = [...new Set([...(s.wish.month === month ? s.wish.ids : []), ...hearts])];
      return award({ ...s, listed: true, hearts, watch, list: { extras, qty, got: [...got] }, wish: { month, ids, most: Math.max(s.wish.most, hearts.length) } });
    }); },
    /** Everything this phone keeps about the member, to save somewhere safe. */
    copy: () => JSON.stringify({ app: 'smartbuy', version: 1, saved }),
    /** Puts a saved copy back, and signs in to its account. False when the file is something else. */
    restore: (text: string) => { const s = readCopy(text); if (!s) return false; enter(accountOf(s.me.email), current(s)); return true; },
    /** Takes the account and everything in it off this phone. */
    erase: async () => { const id = who; setWho(null); setSaved(EMPTY); setPreview('normal'); setDraftOnly(BLANK); await Promise.all([...[WHO, LIGHT].map((k) => AsyncStorage.removeItem(k).catch(() => {})), wipe(DRAFT), ...(id ? [wipe(at(id))] : [])]); },
    /** How many things the last finished shop took off the list. Known until a slip is added or the next list is started. */
    finished: dropped?.done ?? 0,
    /** `done` is given when a shop ends: how many of them were in the trolley. */
    drop: (ids: string[], done = 0) => { setDropped({ hearts: saved.hearts, list: saved.list, done }); setSaved((s) => ({ ...s, hearts: s.hearts.filter((x) => !ids.includes(x)), list: without(s.list, ids) })); },
    undoDrop: () => { if (dropped) setSaved((s) => ({ ...s, hearts: [...new Set([...dropped.hearts, ...s.hearts])], list: { extras: [...dropped.list.extras, ...s.list.extras.filter((e) => !dropped.list.extras.some((d) => d.id === e.id))], got: [...new Set([...dropped.list.got, ...s.list.got])], qty: { ...dropped.list.qty, ...s.list.qty } } })); setDropped(null); },
    setPreview,
    send: (cents: number, fee: number, to: string) => setPoints((p) => {
      // The points that end first go first.
      const total = cents + fee, bonus = Math.min(p.bonus, total), earned = Math.min(p.earned, total - bonus);
      return { ...p, bonus: p.bonus - bonus, earned: p.earned - earned, bought: p.bought - (total - bonus - earned), log: [{ date: today(), what: `Sent to ${to}`, cents: -total }, ...p.log] };
    }),
    /** For testing: jumps to the day the next points arrive. */
    arrive: () => setPoints((p) => { const c = coming(p)[0]; return c ? settle(p, c.date) : p; }),
    reset: () => setSaved((s) => { const points = s.me.joined === 'new' ? noPoints(today()) : settle(memberPoints(s.linked), today()); return { ...EMPTY, me: s.me, home: s.home, budget: s.budget, linked: s.linked, points, seen: levelOf(points), told: points.on }; }),
  };
}
const Store = createContext<ReturnType<typeof useValue> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) { return <Store value={useValue()}>{children}</Store>; }
export function useStore() { const s = use(Store); if (!s) throw new Error('useStore needs StoreProvider'); return s; }
