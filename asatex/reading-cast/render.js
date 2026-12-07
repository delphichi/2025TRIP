// 產出 8 張鏡頭樣張＋一張總表：node render.js
const fs = require('fs'), { execFileSync } = require('child_process');
const { castShot } = require('../品牌/角色標準/readingcast.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = fs.mkdtempSync(require('os').tmpdir() + '/cast_');
const list = [['yuting','S1','listen'],['yuting','S2','smile'],['yuting','S3','think'],['yuting','S4','smile'],
              ['ajian','S1','worried'],['ajian','S2','listen'],['ajian','S3','worried'],['ajian','S4','listen'],
              ['both','T1',''],['both','O1',''],['both','O2','']];
const only = process.argv.slice(2);
for (const [who, shot, mood] of list) {
  const name = who === 'both' ? shot : `${who}_${shot}`;
  if (only.length && !only.includes(name)) continue;
  const html = `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:#000}</style>${castShot({ who, shot, mood })}`;
  fs.writeFileSync(`${tmp}/${name}.html`, html);
  execFileSync(CH, ['--headless=new','--disable-gpu','--hide-scrollbars','--window-size=1920,1080',`--screenshot=${__dirname}/${name}.png`,`file://${tmp}/${name}.html`], { stdio: 'ignore' });
  console.log(name);
}
