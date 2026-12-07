// 分鏡用截圖：node shot_sb.js "page?query=>outname;..."
const { chromium } = require('/Volumes/Crucial X6/claudecode/2025TRIP/asatex/octo-drama/node_modules/playwright');
(async () => { const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const it of process.argv[2].split(';')) { const [q, out] = it.split('=>'); await p.goto(`file://${__dirname}/${q}`); await p.waitForFunction(() => window.done, null, { timeout: 30000 }); await p.screenshot({ path: `${__dirname}/sb/${out}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); })();
