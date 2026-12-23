// node tools/ocr.mjs   Copies the slip reader (Tesseract) into public/ocr, so the app serves it itself and no photo or request goes to another site.
import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const at = (...p) => join(import.meta.dirname, '..', ...p), out = at('public', 'ocr'), core = 'node_modules/tesseract.js-core';
mkdirSync(out, { recursive: true });
const files = [['node_modules/tesseract.js/dist/worker.min.js', 'worker.min.js'], ['node_modules/tesseract.js/LICENSE.md', 'LICENSE-tesseract.js.txt'], [`${core}/LICENSE`, 'LICENSE-tesseract-core.txt'], ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'eng.traineddata.gz'],
  // The phone picks one of these three, whichever its browser runs fastest.
  ...['-lstm', '-simd-lstm', '-relaxedsimd-lstm'].map((k) => [`${core}/tesseract-core${k}.wasm.js`, `tesseract-core${k}.wasm.js`])];
for (const [from, to] of files) copyFileSync(at(from), join(out, to));
console.log(`Slip reader copied: ${files.length} files, ${(files.reduce((n, [, to]) => n + statSync(join(out, to)).size, 0) / 1e6).toFixed(1)} MB. A phone fetches about half.`);
