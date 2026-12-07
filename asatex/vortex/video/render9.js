// 逐格輸出：node render.js page.html t0 t1 outdir（30fps，JPEG；已存在的格跳過，可中斷續跑）
const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright'); const fs = require('fs');
(async () => { const [page, t0, t1, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(page.startsWith('/') ? 'file://' + page : 'file:///Volumes/Crucial X6/claudecode/2025TRIP/asatex/vortex/video/' + page); await p.waitForFunction(() => window.done, null, { timeout: 300000 });
  const f0 = Math.round(+t0 * 30), f1 = Math.round(+t1 * 30), st = Date.now();
  for (let f = f0; f < f1; f++) { const fn = `${out}/f${String(f).padStart(5, '0')}.jpg`; if (fs.existsSync(fn)) continue;
    await p.evaluate((t) => window.renderAt(t), f / 30); await p.screenshot({ path: fn, type: 'jpeg', quality: 92 });
    if (f % 60 === 0) console.log(f, ((Date.now() - st) / (f - f0 + 1)).toFixed(0), 'ms/格'); }
  await b.close(); console.log('done'); })();
