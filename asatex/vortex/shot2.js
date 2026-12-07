const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const [f, v] of [['index', 'in'], ['index', 'out'], ['funnel', 'in'], ['funnel', 'hold'], ['funnel', 'out']]) { await p.goto(`file://${__dirname}/${f}.html?v=${v}`); await p.waitForFunction(() => window.done, null, { timeout: 30000 }); await p.screenshot({ path: `${__dirname}/試畫-${f === 'index' ? '' : '漏斗-'}${v}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
