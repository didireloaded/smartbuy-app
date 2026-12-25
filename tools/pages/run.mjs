// npm run test:pages: opens the built app in headless Chrome and uses it like a member would.
// Needs Google Chrome, and `npm run build:web` served on 8098 (or BASE=...). DIST=/path/to/dist tests a built folder without any server. Name tests to run only those: npm run test:pages -- list ocr
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), out = mkdtempSync(join(tmpdir(), 'smartbuy-pages-')), start = readFileSync(join(here, 'start.mjs'), 'utf8');
const WHOLE = ['last', 'pwa', 'motion'], dist = process.env.DIST && resolve(process.env.DIST), base = dist ? 'http://smartbuy.localhost' : process.env.BASE ?? 'http://127.0.0.1:8098';
const folder = `await (await import(${JSON.stringify(pathToFileURL(join(here, 'folder.mjs')).href)})).answer(port,${JSON.stringify(dist)},B);`, READY = "await send('Page.enable');";
const big = ['393', '852'], small = ['320', '640'];
// Test, normal or reduced motion, then its own arguments.
const ALL = [
  ['ocr', 'normal', '1-clean,2-tilt,3-shadow'], ['ocr', 'normal', '4-faded,5-sideways,6-white-table'], ['ocr', 'normal', '7-far,8-lean'], ['ocr', 'normal', '9-lowres,a-upside,z-nothing'], ['ocr2', 'normal', 'x'],
  ...['a', 'b', 'c'].flatMap((part) => [['more', 'normal', ...big, part], ['more', 'reduce', ...small, part]]),
  ['smart', 'normal', ...big], ['smart', 'reduce', ...small], ['find', 'normal', ...big], ['find', 'reduce', ...small], ['specials', 'normal', ...big], ['specials', 'reduce', ...small], ...['a', 'b', 'c', 'd'].flatMap((part) => [['spacing', 'normal', ...big, part], ['spacing', 'reduce', ...small, part]]), ...['a', 'b'].flatMap((part) => [['shop', 'normal', ...big, part], ['shop', 'reduce', ...small, part]]),
  ['join', 'normal'], ['join', 'reduce'], ['ten', 'normal'], ['feat', 'normal'], ['list', 'normal'], ['new', 'normal'], ['last', 'normal'], ['photo', 'normal'], ['stamps', 'normal'], ['pwa', 'normal'],
  ['walk', 'normal', 'large', '0'], ['walk', 'normal', 'large', '1'], ['walk', 'normal', 'large', '2'], ['walk', 'normal', 'member', '0'], ['walk', 'normal', 'member', '1'], ['walk', 'normal', 'member', '2'], ['walk', 'normal', 'new', '0'], ['walk', 'normal', 'new', '1'], ['walk', 'normal', 'out', '0'],
  ['contrast', 'normal', '0'], ['contrast', 'normal', '1'], ['contrast', 'normal', '2'], ['contrast', 'normal', '3'],
  ['first', 'normal', 'a'], ['first', 'normal', 'b'], ['first', 'normal', 'c'], ['first', 'normal', 'd'], ['midnight', 'normal'], ['dates', 'normal', '2026-12-23'], ['dates', 'normal', '2027-01-15'], ['arr', 'normal', '2027-01-15'],
  ...[big, small].flatMap((s) => [['warn', 'normal', ...s], ['off', 'normal', ...s], ['con', 'normal', ...s], ['pull', 'normal', ...s]]),
  ...['a', 'b', 'c', 'd'].flatMap((part) => [['over', 'normal', ...big, part], ['over', 'reduce', ...small, part]]),
  // Alone and last: it times frames, so nothing else may be busy.
  ['motion', 'normal'],
];
// Two runs side by side each get their own Chrome ports.
const pick = process.argv.slice(2), jobs = ALL.filter(([n]) => (!pick.length || pick.includes(n)) && !(dist && n === 'pwa')); let port = 9400 + (process.pid % 40) * 100, bad = 0;
if (dist) { if (!existsSync(join(dist, 'index.html'))) { console.error(`There is no built app in ${dist}.`); process.exit(1); } console.log('Without a server. The installed web app (pwa) needs a real address, so it is left out.'); }
else if (!(await fetch(base).catch(() => null))?.ok) { console.error(`Nothing is served at ${base}. Run: npm run build:web, then serve it.`); process.exit(1); }
// Chrome leaves some 60 MB behind for every test. Only the pictures and results are worth keeping.
const tidy = (dir) => { for (const d of readdirSync(dir)) if (d.startsWith('prof-')) try { rmSync(join(dir, d), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
const run = ([name, mode, ...rest]) => new Promise((done) => {
  const id = [name, mode, ...rest].join('-').replace(/[^\w.-]/g, '_'), dir = join(out, id), file = join(out, `${id}.mjs`), t = Date.now(); mkdirSync(dir); for (const d of ['h', 'r', 'o']) mkdirSync(join(dir, d));
  const own = readFileSync(join(here, `${name}.mjs`), 'utf8'), all = WHOLE.includes(name) ? own : `${start}\n${own}`; writeFileSync(file, dist ? all.replace(READY, folder + READY) : all);
  const p = spawn(process.execPath, [file, dir, mode, ...rest], { cwd: here, env: { ...process.env, PORT: `${port++}`, BASE: base }, detached: true }); let said = ''; p.stdout.on('data', (d) => { said += d; }); p.stderr.on('data', (d) => { said += d; });
  // The whole group, so the Chrome it started goes with it.
  const stop = () => { try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, late = setTimeout(stop, 100000);
  p.on('exit', () => { clearTimeout(late); stop(); writeFileSync(join(dir, 'result.txt'), said); tidy(dir); const ok = /"errors":\s*\[\]/.test(said) && !/"ERR |undefined is not/.test(said); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${((Date.now() - t) / 1000).toFixed(0)}s${ok ? '' : `\n     ${said.match(/"[^"]*":\s*"ERR [^"]{0,200}/g)?.join('\n     ') ?? said.slice(-400)}`}`); done(); });
});
const queue = jobs.filter(([n]) => n !== 'motion'); await Promise.all(Array.from({ length: Math.min(7, Math.max(2, cpus().length - 3)) }, async () => { while (queue.length) await run(queue.shift()); })); for (const j of jobs.filter(([n]) => n === 'motion')) await run(j);
console.log(`${jobs.length - bad} of ${jobs.length} passed. Pictures and results: ${out}`); process.exit(bad ? 1 : 0);
