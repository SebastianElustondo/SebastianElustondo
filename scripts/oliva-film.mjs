// Films the day behind the "Oliva" window: every frame is rendered by the real game in its deterministic
// mode (?det), then ffmpeg turns the frames into the videos in public/film.
//
//   node scripts/oliva-film.mjs [path to the oliva repo] [frames folder]
//
// Needs the game's own node_modules (vite, playwright) and ffmpeg with libx264 and libwebp.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const here = path.resolve(import.meta.dirname, '..');
const game = path.resolve(process.argv[2] || path.join(here, '../juegos/oliva'));
const work = path.resolve(process.argv[3] || path.join(here, '.film'));
const out = path.join(here, 'public/film');
const { chromium } = createRequire(path.join(game, 'package.json'))('playwright');
const FPS = 24, OPEN = 8, HOURS = 16, N = FPS * HOURS; // one second of film = one hour of the day

execFileSync('npx', ['vite', 'build', '--base=./', '--outDir', path.join(work, 'game'), '--emptyOutDir'], { cwd: game, stdio: 'inherit' });
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname, f = path.join(work, 'game', p === '/' ? 'index.html' : p);
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

async function film(browser, name, weather) {
  const dir = path.join(work, name);
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(`http://127.0.0.1:${server.address().port}/?det&scene=demo&nosave&lang=en&time=8&noui&quality=high`);
  await page.waitForFunction(() => window.__GAME__?.ready && window.__GAME__.loop);
  await page.evaluate(async (weather) => {
    const G = window.__GAME__;
    await G.ready;
    G.sim.populate(0.6);
    G.setTime(12);
    for (let i = 0; i < 30; i++) { if (i % 6 === 0) G.spawnCustomers(3); G.ff(2); await new Promise((r) => setTimeout(r)); }
    G.env.setWeather(weather, true);
    G.camera.set({ zoom: G.camera.get().zoom * 0.9 });
    await G.frames(30);
  }, weather);
  const cdp = await page.context().newCDPSession(page);
  for (let i = 0; i < N; i++) {
    await page.evaluate(([hour, i]) => new Promise((r) => requestAnimationFrame(() => {
      const G = window.__GAME__;
      if (i % 28 === 0) G.spawnCustomers(2);
      G.setTime(hour);
      G.loop.renderOnce(1 / 20);
      requestAnimationFrame(r);
    })), [OPEN + i / FPS, i]);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true });
    fs.writeFileSync(path.join(dir, String(i).padStart(4, '0') + '.jpg'), Buffer.from(data, 'base64'));
  }
  await page.close();
}

const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all([film(browser, 'day', 'clear'), film(browser, 'rain', 'rain')]);
await browser.close();
server.close();

fs.mkdirSync(out, { recursive: true });
const ff = (...a) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...a], { stdio: 'inherit' });
for (const name of ['day', 'rain']) {
  for (const [suffix, width, crf] of [['', 1280, 32], ['-s', 640, 29]]) {
    // a key frame every hour of the day, so dragging the slider never waits
    ff('-framerate', String(FPS), '-i', path.join(work, name, '%04d.jpg'), '-vf', `scale=${width}:-2:flags=lanczos,hqdn3d=2:1.5:3:3`, '-c:v', 'libx264', '-preset', 'slow',
      '-crf', String(crf), '-g', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(out, `oliva-${name}${suffix}.mp4`));
  }
}
ff('-i', path.join(work, 'day', String((18 - OPEN) * FPS).padStart(4, '0') + '.jpg'), '-vf', 'scale=1280:-2', '-quality', '72', path.join(out, 'oliva.webp'));
