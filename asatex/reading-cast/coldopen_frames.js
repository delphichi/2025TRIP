// EP03 v1.2 冷開場關鍵畫面（人物鏡頭＋字幕）：node coldopen_frames.js
const fs = require('fs'), { execFileSync } = require('child_process');
const { castShot } = require('../品牌/角色標準/readingcast.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = fs.mkdtempSync(require('os').tmpdir() + '/co_');
const set = { window: 'rain', props: ['mug', 'bill', 'calc', 'phone'] };
const F = [
  ['EP03_co1_0m02', { who: 'ajian', shot: 'S1', mood: 'worried', set }, '阿健', '我明明還沒被裁員……', '0:02'],
  ['EP03_co2_0m15', { who: 'both', shot: 'T1', moodY: 'listen', moodA: 'worried', set }, '雨婷', '你今天上班八個小時，回家又在腦子裡，被裁員了三個小時。', '0:15'],
  ['EP03_co3_0m28', { who: 'yuting', shot: 'S1', mood: 'listen', set, name: false }, '雨婷', '你現在做的事，是在準備面對失業，還是在反覆經歷失業？', '0:28'],
  ['EP03_co4_0m32', { who: 'ajian', shot: 'S3', mood: 'think', set }, '', '', '0:32 停 1.5 秒'],
];
for (const [name, o, who, line, t] of F) {
  const col = who === '雨婷' ? '#ffd9a8' : '#bcd3ff';
  const html = `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'PingFang TC',sans-serif}
  .sub{position:absolute;left:0;right:0;bottom:70px;text-align:center}.sub span{display:inline-block;background:rgba(5,8,18,.62);padding:14px 34px;border-radius:12px;color:#fff;font-size:46px;font-weight:600;line-height:1.4;max-width:1500px}
  .sub b{color:${col};font-weight:600;margin-right:16px}.t{position:absolute;top:30px;right:40px;color:#ffffff80;font:500 26px Menlo}</style>
  ${castShot(o)}${line ? `<div class="sub"><span><b>${who}</b>${line}</span></div>` : ''}<div class="t">${t}</div>`;
  fs.writeFileSync(`${tmp}/${name}.html`, html);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080', `--screenshot=${__dirname}/${name}.png`, `file://${tmp}/${name}.html`], { stdio: 'ignore' });
  console.log(name);
}
