// node tools/serve.mjs [port]   Serves dist on this Mac and the same Wi-Fi, compressed like a real host would.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
const dist = join(import.meta.dirname, '..', 'dist'), port = Number(process.argv[2] ?? 8098), kept = new Map();
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };
const pack = (file, how) => {
  const key = `${file}|${how}|${statSync(file).mtimeMs}`;
  if (!kept.has(key)) { const raw = readFileSync(file); kept.set(key, how === 'br' ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }) : how === 'gzip' ? gzipSync(raw) : raw); }
  return kept.get(key);
};
const say = (what) => {
  console.log(`${what}: http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat()) if (n?.family === 'IPv4' && !n.internal) console.log(`On this Wi-Fi: http://${n.address}:${port}`);
};
if (!existsSync(join(dist, 'sw.js'))) { console.error('Nothing to serve yet. Run: npm run build:web'); process.exit(1); }
createServer((req, res) => {
  let path; try { path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { res.writeHead(400).end(); return; }
  let file = join(dist, path);
  if (!file.startsWith(dist + sep) || !existsSync(file) || !statSync(file).isFile()) {
    if (extname(path)) { res.writeHead(404).end('Not found'); return; }
    file = join(dist, 'index.html'); // every other address is a page inside the app
  }
  const ext = extname(file), accept = req.headers['accept-encoding'] ?? '', how = /\.(html|js|json|webmanifest|ttf)$/.test(file) ? (accept.includes('br') ? 'br' : accept.includes('gzip') ? 'gzip' : '') : '';
  const named = /\/(_expo\/static|assets)\//.test(file.slice(dist.length));
  res.writeHead(200, { 'content-type': TYPE[ext] ?? 'application/octet-stream', 'cache-control': named ? 'public, max-age=31536000, immutable' : 'no-cache', 'x-content-type-options': 'nosniff', vary: 'accept-encoding', ...(how ? { 'content-encoding': how } : {}) });
  res.end(req.method === 'HEAD' ? undefined : pack(file, how));
}).on('error', async (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  const ours = await fetch(`http://127.0.0.1:${port}/manifest.webmanifest`, { signal: AbortSignal.timeout(3000) }).then((r) => r.json()).then((m) => m.name === 'SmartBuy').catch(() => false);
  if (ours) { say('SmartBuy is already running'); return; }
  console.error(`Another program is using port ${port}. Try: npm run pwa -- ${port + 1}`);
  process.exitCode = 1;
}).listen(port, '0.0.0.0', () => say('SmartBuy'));
