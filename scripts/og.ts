// Share images, one per language: serves the built site (dist/), and in one headless Chrome
// visits each language's page with ?og (where the page draws the 1200×630 card itself), saving
// a screenshot to dist/og/<code>.png. Chrome is driven over its DevTools protocol. Run after a build:
//   bun run og                    → build, then the images (open dist/og/ to look at them)
//   bun scripts/og.ts [outDir]    → the images only, from the current dist/
// The deploy runs it too, so the live images always match the page.
import { LANGS, pathOf } from '../src/i18n/core';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dist = resolve(import.meta.dir, '../dist');
const out = resolve(process.argv[2] ?? join(dist, 'og'));
if (!existsSync(join(dist, 'index.html'))) {
  console.error('No dist/: run `bun run build` first.');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const chrome = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  Bun.which('google-chrome'),
  Bun.which('chromium'),
  Bun.which('chromium-browser'),
].find((c) => c && existsSync(c));
if (!chrome) {
  console.error('No Chrome found; set CHROME to its path.');
  process.exit(1);
}

// The built site, as GitHub Pages would serve it.
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const path = decodeURIComponent(new URL(req.url).pathname);
    const file = Bun.file(join(dist, path.endsWith('/') ? `${path}index.html` : path));
    return (await file.exists()) ? new Response(file) : new Response('Not found', { status: 404 });
  },
});

const langs = LANGS.filter((l) => existsSync(join(dist, pathOf(l.code), 'index.html')));

// One Chrome, its DevTools address read from what it prints on start.
const profile = mkdtempSync(join(tmpdir(), 'og-chrome-'));
const proc = Bun.spawn([
  chrome, '--headless=new', '--no-sandbox', '--hide-scrollbars', '--no-first-run',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdout: 'ignore', stderr: 'pipe' });
const done = () => { proc.kill(); server.stop(true); rmSync(profile, { recursive: true, force: true }); };
const fail = (why: string) => { console.error(why); done(); process.exit(1); };
const timer = setTimeout(() => fail('Timed out.'), 60_000);

let log = '';
const reader = proc.stderr.getReader();
while (!/DevTools listening on ws:\/\/[^/]+/.test(log)) {
  const { value, done } = await reader.read();
  if (done) fail(`Chrome didn't start:\n${log}`);
  log += new TextDecoder().decode(value);
}
const host = log.match(/DevTools listening on ws:\/\/([^/]+)/)![1];
const page = (await (await fetch(`http://${host}/json/list`)).json()).find((t: { type: string }) => t.type === 'page');

// The protocol: numbered calls, answered by id; events by method.
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let nextId = 0;
const calls = new Map<number, (m: any) => void>();
const waiting = new Map<string, () => void>();
ws.onmessage = (e) => {
  const m = JSON.parse(String(e.data));
  if (m.id) calls.get(m.id)?.(m);
  else waiting.get(m.method)?.();
};
const send = (method: string, params = {}, orElse: (why: string) => unknown = (why) => fail(`${method}: ${why}`)) => new Promise<any>((res) => {
  const id = ++nextId;
  calls.set(id, (m) => (m.error ? res(orElse(m.error.message)) : res(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
const event = (method: string) => new Promise<void>((r) => waiting.set(method, r));

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });

const open = async (code: string) => {
  const loaded = event('Page.loadEventFired');
  await send('Page.navigate', { url: `${server.url.origin}${pathOf(code)}?og` });
  await loaded;
  // Web fonts (Hebrew), then two frames, so the page is painted with them.
  await send('Runtime.evaluate', {
    expression: 'document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))',
    awaitPromise: true,
  });
};
// A fresh Chrome paints its first page late (a blank first image); warm it up on one page.
await open(langs[0].code);

for (const { code } of langs) {
  await open(code);
  // Chrome sometimes has no frame ready yet; ask again a moment later.
  let shot;
  for (let i = 0; i < 20 && !shot; i++) {
    shot = await send('Page.captureScreenshot', { format: 'png' }, () => null);
    if (!shot) await Bun.sleep(100);
  }
  if (!shot) fail(`${code}: no screenshot`);
  const { data } = shot;
  await Bun.write(join(out, `${code}.png`), Buffer.from(data, 'base64'));
  console.log(`og/${code}.png`);
}
clearTimeout(timer);
done();
