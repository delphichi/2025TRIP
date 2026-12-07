// 單格測試：node shot_t.js page.html t1,t2,... 名字前綴
const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('LOG', m.text().slice(0, 300)));
  await p.goto(process.argv[2].startsWith('/') ? 'file://' + process.argv[2] : 'file:///Volumes/Crucial X6/claudecode/2025TRIP/asatex/lowpoly/' + process.argv[2]); await p.waitForFunction(() => window.done, null, { timeout: 300000 });
  for (const t of process.argv[3].split(',')) { await p.evaluate((t) => window.renderAt(t), +t); await p.screenshot({ path: `/private/tmp/claude-501/s/865116705079/scratchpad/${process.argv[4] || 'tt'}-${t}.jpg`, type: 'jpeg', quality: 85 }); }
  await b.close(); })();
