const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('LOG', m.text().slice(0, 200)));
  const [page, views] = [process.argv[2], process.argv[3]];
  for (const v of views.split(',')) { await p.goto('file://' + __dirname + '/' + page + '?v=' + v); await p.waitForFunction(() => window.done, null, { timeout: 120000 }); await p.screenshot({ path: `${__dirname}/sb-${v}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
