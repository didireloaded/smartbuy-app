// Answers a test browser straight from a built folder, so the page tests need no server: DIST=/path/to/dist npm run test:pages
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.wasm': 'application/wasm' };
const WATCH = { autoAttach: true, waitForDebuggerOnStart: true, flatten: true };
export async function answer(port, dist, base) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(), ws = new WebSocket(webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(), send = (method, params, sessionId) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); }), kept = new Map(), ready = [];
  // The same rules as tools/serve.mjs: a missing file is a 404, and every other address is a page inside the app.
  const find = (url) => {
    const path = normalize(decodeURIComponent(new URL(url).pathname)), own = join(dist, path), there = own.startsWith(dist + sep) && existsSync(own) && statSync(own).isFile(); if (!there && extname(path)) return null;
    const file = there ? own : join(dist, 'index.html'); if (!kept.has(file)) kept.set(file, readFileSync(file).toString('base64')); return [TYPE[extname(file)] ?? 'application/octet-stream', kept.get(file)];
  };
  // Pages, and the workers they start, wait until their requests come here. A page that has left the app and comes back waits again, without a word, so it is told to go on at every load.
  const take = async (s) => { await Promise.all([send('Fetch.enable', { patterns: [{ urlPattern: `${base}/*` }] }, s), send('Target.setAutoAttach', WATCH, s)]); await send('Page.enable', {}, s); await send('Runtime.runIfWaitingForDebugger', {}, s); };
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { open.get(d.id)?.(d); open.delete(d.id); }
    else if (d.method === 'Target.attachedToTarget') ready.push(take(d.params.sessionId));
    else if (d.method === 'Page.frameStartedNavigating') send('Runtime.runIfWaitingForDebugger', {}, d.sessionId);
    else if (d.method === 'Fetch.requestPaused') { const hit = find(d.params.request.url); send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: hit ? 200 : 404, responseHeaders: hit ? [{ name: 'content-type', value: hit[0] }] : [], body: hit?.[1] ?? '' }, d.sessionId); }
  };
  await send('Target.setAutoAttach', WATCH); await Promise.all(ready);
}
