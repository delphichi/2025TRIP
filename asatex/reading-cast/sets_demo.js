// 場景變換示範：node sets_demo.js → set_*.png
const fs = require('fs'), { execFileSync } = require('child_process');
const { castShot } = require('../品牌/角色標準/readingcast.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = fs.mkdtempSync(require('os').tmpdir() + '/set_');
const demos = {
  set_EP03_rain: { shot: 'T1', set: { window: 'rain', props: ['mug', 'bill', 'calc', 'phone'] } },
  set_EP02_morning: { shot: 'T1', set: 'morning', moodY: 'smile', moodA: 'listen' },
  set_EP04_city: { shot: 'T1', set: 'city', moodY: 'listen', moodA: 'think' },
};
for (const [name, o] of Object.entries(demos)) {
  fs.writeFileSync(`${tmp}/${name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{overflow:hidden}</style>${castShot(o)}`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080', `--screenshot=${__dirname}/${name}.png`, `file://${tmp}/${name}.html`], { stdio: 'ignore' });
  console.log(name);
}
