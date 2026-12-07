const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('LOG', m.text().slice(0, 200)));
  for (const [name, q] of [['iq-wide', 'k=520&x=-60&z=80'], ['iq-plaza', 'k=170&x=-40&z=20']]) { await p.goto('file://' + __dirname + '/iquique.html?' + q); await p.waitForFunction(() => window.done, null, { timeout: 180000 }); console.log(name, JSON.stringify(await p.evaluate(() => window.info))); await p.screenshot({ path: `${__dirname}/${name}.png` }); }
  await b.close(); })();
