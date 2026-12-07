// node spot.js 01 3,12,15.5,… → spot/01-t.jpg（抽查用）
const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright'); const fs = require('fs');
(async () => { const [k, ts] = process.argv.slice(2); fs.mkdirSync(__dirname + '/spot', { recursive: true });
  const b = await chromium.launch({ headless: true, args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text()));
  await p.goto('file://' + __dirname + '/vid.html?k=' + k); await p.waitForFunction(() => window.done, null, { timeout: 60000 });
  for (const t of ts.split(',')) { const s = Date.now(); await p.evaluate((t) => window.renderAt(t), +t); await p.screenshot({ path: `${__dirname}/spot/${k}-${t}.jpg`, type: 'jpeg', quality: 80 }); console.log(k, t, Date.now() - s, 'ms'); }
  await b.close(); })();
