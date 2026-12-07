// 精修版試作：node dev_render.js → _dev_*.png
const fs = require('fs'), { execFileSync } = require('child_process');
const { figureQ } = require('./dev_head.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp = fs.mkdtempSync(require('os').tmpdir() + '/dev_');
const W = 1920, H = 1080;
const defs = `<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
<filter id="bb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter></defs>`;
const lamp = `<g filter="url(#bb)"><ellipse cx="250" cy="200" rx="520" ry="460" fill="url(#lg)"/><path d="M60,250 L120,-20 L400,-20 L460,250 Z" fill="#f7ead2"/><rect x="250" y="250" width="16" height="900" fill="#b8925a"/></g>`;
const bok = [[900,120,40],[1500,260,30],[1720,560,46],[700,600,30],[1820,140,24]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc27a" opacity=".22" filter="url(#bb)"/>`).join('');
const shots = {
  _dev_ajian_S1: figureQ({ who: 'ajian', mood: 'worried', x: 1320, y: 470, s: 1.25 }),
  _dev_ajian_S3: figureQ({ who: 'ajian', mood: 'listen', x: 1100, y: 600, s: 2.5 }),
  _dev_yuting_S1: figureQ({ who: 'yuting', mood: 'smile', x: 1320, y: 470, s: 1.25, tilt: -3 }),
};
for (const [name, fig] of Object.entries(shots)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}<rect width="${W}" height="${H}" fill="#12151f"/>${bok}${fig}${lamp}<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
  fs.writeFileSync(`${tmp}/${name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{overflow:hidden}</style>${svg}`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${__dirname}/${name}.png`, `file://${tmp}/${name}.html`], { stdio: 'ignore' });
}
console.log('ok');
