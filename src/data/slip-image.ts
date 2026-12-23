// Gets a photo of a slip ready for reading: finds the paper, then evens out shadows. It works on plain arrays, so it can be tested without a browser.
export type Grey = { data: Uint8ClampedArray; w: number; h: number };
export type Box = { x: number; y: number; w: number; h: number };

export function grey(rgba: Uint8ClampedArray, w: number, h: number): Grey {
  const data = new Uint8ClampedArray(w * h);
  for (let i = 0; i < data.length; i++) data[i] = (rgba[i * 4] * 77 + rgba[i * 4 + 1] * 150 + rgba[i * 4 + 2] * 29) >> 8;
  return { data, w, h };
}
/** The brightness that best splits the picture into dark and light (Otsu). */
function split({ data }: Grey, below = 256) {
  const n = new Array<number>(256).fill(0); let all = 0, many = 0, dark = 0, low = 0, best = 0, at = 127;
  for (const v of data) if (v < below) { n[v]++; all += v; many++; }
  for (let t = 0; t < 256; t++) {
    dark += n[t]; low += t * n[t]; const light = many - dark; if (!dark || !light) continue;
    const gap = low / dark - (all - low) / light, score = dark * light * gap * gap;
    if (score > best) { best = score; at = t; }
  }
  return at;
}
/** The largest bright patch of a small copy of the photo. `shaded` also counts paper that lies in a shadow. Null when nothing stands out as paper, and then the whole photo is read. */
export function paper(g: Grey, shaded = false): Box | null {
  const { data, w, h } = g, first = split(g), cut = shaded ? split(g, first + 1) : first, seen = new Uint8Array(w * h), todo = new Int32Array(w * h);
  let best: (Box & { n: number }) | null = null, light = 0, lights = 0, darkSum = 0;
  for (const v of data) if (v > cut) { light += v; lights++; } else darkSum += v;
  if (!lights || lights === data.length || light / lights - darkSum / (data.length - lights) < 40) return null;
  for (let s = 0; s < data.length; s++) {
    if (seen[s] || data[s] <= cut) continue;
    let a = 0, b = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; todo[b++] = s; seen[s] = 1;
    while (a < b) {
      const i = todo[a++], x = i % w, y = (i - x) / w; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !seen[j] && data[j] > cut) { seen[j] = 1; todo[b++] = j; }
    }
    if (!best || n > best.n) best = { n, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  if (!best || best.n < data.length * 0.06 || best.n < best.w * best.h * 0.45) return null;
  const m = Math.round(Math.max(w, h) * 0.01), x = Math.max(0, best.x - m), y = Math.max(0, best.y - m);
  return { x, y, w: Math.min(w, best.x + best.w + m) - x, h: Math.min(h, best.y + best.h + m) - y };
}
/** Each point against the brightness around it, so a shadow or a dim corner reads like the rest. */
export function even({ data, w, h }: Grey): Grey {
  const sum = new Float64Array((w + 1) * (h + 1)), out = new Uint8ClampedArray(w * h), r = Math.max(12, Math.round(w / 28));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += data[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    const mean = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    out[y * w + x] = ((data[y * w + x] / Math.max(1, mean) - 0.5) / 0.42) * 255;
  }
  return { data: out, w, h };
}
/** How far the lines of print lean, in degrees. Print that lies level piles up in rows with clear gaps between them. */
export function lean({ data, w, h }: Grey): number {
  const ink: number[] = []; for (let i = 0; i < data.length; i++) if (data[i] < 110) ink.push(i);
  if (ink.length < 200) return 0;
  const sharp = (deg: number) => {
    const t = Math.tan((deg * Math.PI) / 180), off = Math.ceil(Math.abs(t) * w), rows = new Float64Array(h + off * 2 + 1); let s = 0;
    for (const i of ink) { const x = i % w; rows[Math.round((i - x) / w - x * t) + off]++; }
    for (let i = 1; i < rows.length; i++) s += (rows[i] - rows[i - 1]) ** 2;
    return s;
  };
  const best = (all: number[]) => all.map((d) => [sharp(d), d]).reduce((a, b) => (b[0] > a[0] ? b : a))[1];
  const near = best(Array.from({ length: 31 }, (_, i) => i - 15));
  return best(Array.from({ length: 9 }, (_, i) => near + (i - 4) * 0.25));
}
/** Wipes dark patches far too big to be a letter: the table around the paper, a thumb, a ruled line. Changes `g` and gives it back. */
export function clear(g: Grey): Grey {
  const { data, w, h } = g, seen = new Uint8Array(w * h), todo = new Int32Array(w * h);
  for (let s = 0; s < data.length; s++) {
    if (seen[s] || data[s] > 170) continue;
    let a = 0, b = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; todo[b++] = s; seen[s] = 1;
    while (a < b) {
      const i = todo[a++], x = i % w, y = (i - x) / w;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x && !seen[i - 1] && data[i - 1] <= 170) { seen[i - 1] = 1; todo[b++] = i - 1; }
      if (x < w - 1 && !seen[i + 1] && data[i + 1] <= 170) { seen[i + 1] = 1; todo[b++] = i + 1; }
      if (y && !seen[i - w] && data[i - w] <= 170) { seen[i - w] = 1; todo[b++] = i - w; }
      if (y < h - 1 && !seen[i + w] && data[i + w] <= 170) { seen[i + w] = 1; todo[b++] = i + w; }
    }
    if (x1 - x0 < w * 0.3 && y1 - y0 < w * 0.12) continue;
    // Its soft edge goes too.
    for (let k = 0; k < b; k++) { const x = todo[k] % w, y = (todo[k] - x) / w; for (let q = Math.max(0, y - 2); q <= Math.min(h - 1, y + 2); q++) data.fill(255, q * w + Math.max(0, x - 2), q * w + Math.min(w, x + 3)); }
  }
  return g;
}
