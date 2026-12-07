const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const sk of ['shell', 'jelly', 'coral']) for (const v of ['aerial', 'path']) { await p.goto(`file://${__dirname}/index.html?v=${v}&skin=${sk}`); await p.waitForFunction(() => window.done, null, { timeout: 120000 }); await p.screenshot({ path: `${__dirname}/外牆-${sk}-${v}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
