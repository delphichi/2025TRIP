const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const v of (process.argv[2] || 'aerial,path,gate,atrium,top,end').split(',')) { await p.goto(`file://${__dirname}/index.html?v=${v}&skin=shell`); await p.waitForFunction(() => window.done, null, { timeout: 180000 }); await p.screenshot({ path: `${__dirname}/扇貝-${v}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
