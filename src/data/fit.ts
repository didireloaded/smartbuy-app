// What a phone kept can be damaged, or come from an older version. This keeps what is right and fills in the rest, so one bad part can't stop the app or take the others with it.
const plain = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** `v` in the shape of `like`. A null in `like` stands for anything, lists lose their empty places, and keys that `like` doesn't have are kept. */
export function fit<V>(v: unknown, like: V): V {
  if (like === null) return (v === undefined ? like : v) as V;
  if (Array.isArray(like)) return (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined) : like) as V;
  if (plain(like)) return (plain(v) ? { ...v, ...Object.fromEntries(Object.entries(like).map(([k, e]) => [k, fit(v[k], e)])) } : like) as V;
  return (typeof v === typeof like ? v : like) as V;
}
