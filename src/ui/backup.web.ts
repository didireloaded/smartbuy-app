import { today } from '@/data/calendar';
export const canCopy = true;
/** Hands the file to the browser's own downloads. Nothing is uploaded. */
export function saveCopy(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = `smartbuy-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** The text of a file the member chooses, or null when nothing was chosen. A copy is never larger than a few hundred kB. */
export const openCopy = () => new Promise<string | null>((done) => {
  const input = document.createElement('input'); input.type = 'file'; input.accept = '.json,application/json';
  input.addEventListener('cancel', () => done(null));
  input.addEventListener('change', () => { const f = input.files?.[0]; if (!f) done(null); else if (f.size > 4e6) done(''); else f.text().then(done, () => done('')); });
  input.click();
});
