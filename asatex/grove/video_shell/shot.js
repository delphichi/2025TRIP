// 抽格檢查：node shot.js "path:12,25;gate:35" outdir
const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('LOG', m.text().slice(0, 200)));
  for (const part of process.argv[2].split(';')) { const [v, ts] = part.split(':'); await p.goto('file://' + __dirname + '/../shell_video.html?v=' + v); await p.waitForFunction(() => window.done, null, { timeout: 180000 });
    for (const t of ts.split(',')) { await p.evaluate((t) => window.renderAt(t), +t); await p.screenshot({ path: `${process.argv[3]}/${v}-${t}.jpg`, type: 'jpeg', quality: 85 }); } }
  await b.close(); })();
