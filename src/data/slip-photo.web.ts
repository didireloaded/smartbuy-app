import { clear, even, grey, lean, paper, type Box, type Grey } from './slip-image';
export const canRead = true;
let picked: Blob | null = null;
/** The phone's own chooser: camera or photo library. True once a photo was chosen. It waits here for the next page. */
export const pickSlip = () => new Promise<boolean>((done) => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.addEventListener('cancel', () => done(false));
  input.addEventListener('change', () => { picked = input.files?.[0] ?? null; done(!!picked); });
  input.click();
});
export const takeSlip = () => { const p = picked; picked = null; return p; };

const load = (blob: Blob) => new Promise<HTMLImageElement>((done, fail) => {
  const url = URL.createObjectURL(blob), img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); done(img); };
  img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('photo')); };
  img.src = url;
});
/** Part of the photo, made larger or smaller, turned by quarter turns and then by a few degrees. */
function draw(img: HTMLImageElement, box: Box, scale: number, turn = 0, deg = 0) {
  const c = document.createElement('canvas'), w = Math.max(1, Math.round(box.w * scale)), h = Math.max(1, Math.round(box.h * scale)), pen = c.getContext('2d', { willReadFrequently: true });
  if (!pen) throw new Error('canvas');
  [c.width, c.height] = turn % 2 ? [h, w] : [w, h];
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height);
  pen.translate(c.width / 2, c.height / 2); pen.rotate(((turn * 90 - deg) * Math.PI) / 180);
  pen.drawImage(img, box.x, box.y, box.w, box.h, -w / 2, -h / 2, w, h);
  return { c, pen };
}
const greyOf = ({ c, pen }: ReturnType<typeof draw>) => grey(pen.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
function show(g: Grey) {
  const c = document.createElement('canvas'), pen = c.getContext('2d'); c.width = g.w; c.height = g.h;
  const rgba = new ImageData(g.w, g.h);
  for (let i = 0; i < g.data.length; i++) { rgba.data[i * 4] = rgba.data[i * 4 + 1] = rgba.data[i * 4 + 2] = g.data[i]; rgba.data[i * 4 + 3] = 255; }
  pen?.putImageData(rgba, 0, 0); return c;
}
// Wide enough for small print, and small enough for a phone's memory.
const MOST = 5e6;
export type Stage = 'ready' | 'reading';
// The reader takes longer to start than to read, so the scan page starts it early and it is kept for the next slip.
type Reader = Awaited<ReturnType<typeof import('tesseract.js')['createWorker']>>;
let reader: Promise<Reader> | null = null, hear: (part: number) => void = () => {}, rest: ReturnType<typeof setTimeout> | undefined;
const drop = () => { clearTimeout(rest); const r = reader; reader = null; r?.then((w) => w.terminate()).catch(() => {}); };
export function warmUp() {
  clearTimeout(rest); rest = setTimeout(drop, 120000);
  if (!reader) {
    reader = import('tesseract.js').then(({ createWorker }) => createWorker('eng', 1, { workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr', workerBlobURL: false, logger: (m) => { if (m.status === 'recognizing text') hear(m.progress); } }));
    // A failed start, such as no connection on the very first use, is tried again next time.
    reader.catch(() => { reader = null; });
  }
  return reader;
}
/** Reads the words in a photo of a slip, on this phone. `score` is 2 when a text adds up to its own total, and less the more is missing. */
export async function readPhoto(blob: Blob, on: (stage: Stage, part: number) => void, stop: AbortSignal, score: (text: string) => number): Promise<string> {
  const halt = () => { if (stop.aborted) throw new Error('stopped'); };
  const img = await load(blob), W = img.naturalWidth, H = img.naturalHeight, small = 240 / Math.max(W, H), all: Box = { x: 0, y: 0, w: W, h: H }; halt();
  const tiny = greyOf(draw(img, all, small)), full = (p: Box | null) => (p ? { x: p.x / small, y: p.y / small, w: Math.min(W, p.w / small), h: Math.min(H, p.h / small) } : null);
  const slip = full(paper(tiny)) ?? all, shaded = full(paper(tiny, true));
  on('ready', 0);
  const worker = await warmUp(), { PSM } = await import('tesseract.js'); halt();
  // Most photos need one try. The bar gives half of what is left to each.
  let base = 0, share = 0.6, best = '', top = -1, last: [Box, number] = [slip, 0];
  hear = (part) => on('reading', base + share * part);
  // Stopping half way is the one time the reader is thrown away.
  stop.addEventListener('abort', drop);
  const tryOne = async (box: Box, turn: number, wide: number) => {
    const bw = turn % 2 ? box.h : box.w, area = box.w * box.h, scale = Math.min(2, wide / bw, Math.sqrt(MOST / area));
    const deg = lean(clear(even(greyOf(draw(img, box, 520 / bw, turn))))), { data } = await worker.recognize(show(clear(even(greyOf(draw(img, box, scale, turn, deg)))))); halt();
    base += share; share = (1 - base) / 2;
    const s = score(data.text); if (s > top) { top = s; best = data.text; last = [box, turn]; }
  };
  try {
    halt();
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK, preserve_interword_spaces: '1' });
    // Paper wider than it is tall is a slip on its side. When nothing at all can be read, it is most likely the other way up.
    const lying = slip.w > slip.h * 1.1, first = lying ? 1 : 0;
    await tryOne(slip, first, 1300);
    if (top < 0.1) await tryOne(slip, first + 2, 1300);
    // A shadow can hide part of the paper, so look wider.
    if (top < 2 && shaded && shaded.w * shaded.h > slip.w * slip.h * 1.1) await tryOne(shaded, top < 0.1 ? 0 : last[1], 1300);
    // Close, but the sum is off. Cutting the page into lines another way often finds the missing one.
    const again = async (boxes: Box[]) => {
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN });
      for (const x of boxes) { await tryOne(x, last[1], x === all ? 1900 : 1600); if (top === 2) break; }
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    };
    const near = last[0];
    if (top >= 0.5 && top < 2) await again([near]);
    if (top < 2 && slip !== all) await tryOne(all, top < 0.1 ? 0 : last[1], 1900);
    if (top < 0.5) for (const t of [0, 1, 2, 3]) { if (t === first || t === first + 2) continue; await tryOne(slip, t, 1300); if (top >= 0.5) break; }
    if (top >= 0.5 && top < 2) await again([slip, shaded, all].filter((x, i, l): x is Box => !!x && x !== near && l.indexOf(x) === i));
    return best;
  } finally { stop.removeEventListener('abort', drop); hear = () => {}; if (reader) warmUp(); }
}
