// 〈浪之試煉〉影片逐格：node render.js <outDir> <fps> [秒,秒,…]   （playwright 借 octo-drama 的 node_modules）
const { chromium } = require('../octo-drama/node_modules/playwright');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
(async () => {
  const [out, fpsS, only] = process.argv.slice(2), fps = +fpsS;
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(pathToFileURL(path.join(__dirname, 'surf_video.html')).href + (process.env.LANG2 ? '?lang=' + process.env.LANG2 : ''));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  const total = await page.evaluate(() => window.TOTAL);
  const times = only ? only.split(',').map(Number) : [...Array(Math.round(total * fps)).keys()].map(i => i / fps);
  const t0 = Date.now();
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.renderAt(t), times[i]);
    await page.screenshot({ path: `${out}/${only ? 's' + times[i].toFixed(1) : 'f' + String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    if (i % 150 === 0) console.log(`frame ${i}/${times.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  console.log(`done ${times.length} frames ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  await browser.close();
})();
