// Records assets/portfolio.gif: a Playwright function that walks sebastian.quovra.com and
// dumps one JPEG per frame into a folder; then ffmpeg assembles the GIF.
//
//   node -e "require('playwright').chromium.launch().then(async b=>{const p=await b.newPage();console.log(await require('./scripts/record.js')(p,'/tmp/frames'));await b.close();})"
//   ffmpeg -framerate 8 -i /tmp/frames/f%04d.jpg -vf "scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" -loop 0 assets/portfolio.gif
//
// (The same function body runs as-is inside the Playwright MCP `browser_run_code_unsafe` tool.)
module.exports = async (page, dir, base = 'https://sebastian.quovra.com') => {
  let i = 0;
  const snap = async () => { await page.screenshot({ path: `${dir}/f${String(i++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 82 }); };
  const burst = async (n, ms) => { for (let k = 0; k < n; k++) { await snap(); await page.waitForTimeout(ms); } };
  const go = async (sel) => { await page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ behavior: 'smooth', block: 'start' }), sel); await burst(9, 90); await page.waitForTimeout(300); await snap(); };
  await page.setViewportSize({ width: 1200, height: 760 });
  await page.goto(base + '/?ba=22', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await burst(6, 150);
  for (const k of ['oliva', 'nutremis', 'trazo', 'quovra']) { await page.hover(`#block [data-win=${k}]`); await burst(3, 130); }
  await page.click('#block [data-win=oliva]'); await burst(8, 90); await page.waitForTimeout(400);
  await page.click('.ol-open'); await snap();
  await page.waitForSelector('.ol-view[data-phase=open]', { timeout: 60000 }); await page.waitForTimeout(900);
  await page.evaluate(() => document.querySelector('.ol-view').scrollIntoView({ block: 'center', behavior: 'instant' })); await burst(6, 120);
  await page.click('.ol-crowd');
  for (let h = 20.5; h >= 11; h -= 0.5) { await page.locator('.ol-range').fill(String(h)); await snap(); }
  await burst(6, 120); await page.click('.ol-turn'); await burst(10, 110);
  await go('#nutremis');
  for (const a of ['carlos', 'sofia', 'otra']) { await page.click(`[data-as=${a}]`); await burst(6, 120); }
  await go('#quovra');
  for (const m of ['turnos', 'tienda', 'resenas', 'sitio']) { await page.click(`#quovra .qv-sw[data-mod=${m}]`); await burst(5, 130); }
  await go('#cobro');
  await page.locator('#cobro-rate-r').focus();
  for (let t = 0; t < 12; t++) { await page.keyboard.press('ArrowRight'); await burst(1, 90); }
  await burst(8, 150);
  await go('section.contact');
  await burst(4, 150);
  return { frames: i };
};
