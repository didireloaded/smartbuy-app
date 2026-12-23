// node tools/pwa.mjs   Run after `expo export --platform web`. Writes dist/sw.js and finishes dist/index.html.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const dist = join(import.meta.dirname, '..', 'dist');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
const files = walk(dist).map((f) => '/' + relative(dist, f).split('\\').join('/')).filter((p) => !/\.map$|^\/(sw\.js|metadata\.json)$|\.DS_Store$/.test(p)).sort();
const size = (list) => list.reduce((n, p) => n + statSync(join(dist, p)).size, 0);

const fonts = files.filter((p) => /Manrope_[^/]+\.ttf$/.test(p));
let html = readFileSync(join(dist, 'index.html'), 'utf8');
const start = `<script>
      if ('serviceWorker' in navigator) window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
          var c = navigator.connection; if (c && c.saveData || localStorage.getItem('smartbuy:light') === 'true') return;
          (window.requestIdleCallback || function (f) { setTimeout(f, 4000); })(function () { r.active && r.active.postMessage('rest'); });
        }).catch(function () {});
      });
    </script>`;
if (!html.includes('serviceWorker')) {
  const soon = files.filter((p) => /\/_expo\/static\/js\/web\/_layout-[^/]+\.js$/.test(p));
  html = html.replace('</head>', `${soon.map((f) => `<link rel="preload" href="${f}" as="script" />`).join('')}${fonts.map((f) => `<link rel="preload" href="${f}" as="font" type="font/ttf" crossorigin />`).join('')}</head>`).replace('</body>', `${start}</body>`);
  writeFileSync(join(dist, 'index.html'), html);
}
const core = files.filter((p) => p === '/index.html' || p === '/manifest.webmanifest' || p.startsWith('/icons/') || p.startsWith('/_expo/static/') || fonts.includes(p));
// The router's own pictures are for pages this app doesn't have.
const rest = files.filter((p) => !core.includes(p) && !p.includes('/expo-router/') && /\.(webp|png|ico|ttf)$/.test(p));
const version = createHash('sha256').update(core.map((p) => p + createHash('sha256').update(readFileSync(join(dist, p))).digest('hex')).join()).digest('hex').slice(0, 12);
writeFileSync(join(dist, 'sw.js'), readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8').replace("__VERSION__", version).replace('__CORE__', JSON.stringify(core)).replace('__REST__', JSON.stringify(rest)));
console.log(`Version ${version}. ${core.length} files to open the app (${(size(core) / 1e6).toFixed(1)} MB), ${rest.length} pictures after that (${(size(rest) / 1e6).toFixed(1)} MB).`);
