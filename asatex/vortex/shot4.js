const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const v of ['star', 'family', 'skill']) { await p.goto(`file://${__dirname}/hud3.html?v=${v}`); await p.waitForFunction(() => window.done, null, { timeout: 30000 }); await p.screenshot({ path: `${__dirname}/試畫-${v}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
