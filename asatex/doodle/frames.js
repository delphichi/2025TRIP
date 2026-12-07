// 纏繞畫呼吸（Doodle Breath）4 張關鍵靜態畫面（9:16）＋總表
// 規則（用戶 11/14）：吸氣＝紙上淡淡浮出虛線；吐氣＝章魚走在線上，走過的地方變深實線。
// node frames.js [f1 f2 …]
const fs = require('fs'), { execFileSync } = require('child_process');
const { awaluz7 } = require('../品牌/角色標準/awaluz7.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1080, H = 1920, CX = 540, CY = 960, K = 22;
const SANS = `"PingFang TC","Noto Sans TC",sans-serif`, RND = `Montserrat,"Arial Rounded MT Bold",Arial,sans-serif`;
const INK = '#26202e', DASH = '#8e83b0';

// ── 幾何 ──
const heartPts = (() => { const p = []; for (let i = 0; i <= 400; i++) { const t = i / 400 * Math.PI * 2;
  p.push([CX + K * 16 * Math.sin(t) ** 3, CY - K * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return p; })();
const poly = p => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
const HEART = poly(heartPts) + ' Z';
const TOP = CY - K * 5, TIP = CY + K * 17;
const DIV = `M${CX},${TOP} C${CX - 120},${TOP + 130} ${CX + 120},${TOP + 260} ${CX - 10},${TIP}`;
const bez = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
const divX = y => { let best = CX, bd = 1e9; for (let i = 0; i <= 200; i++) { const t = i / 200, by = bez(t, TOP, TOP + 130, TOP + 260, TIP);
  if (Math.abs(by - y) < bd) { bd = Math.abs(by - y); best = bez(t, CX, CX - 120, CX + 120, CX - 10); } } return best; };
const inHeart = (x, y) => { let c = false; for (let i = 0, j = heartPts.length - 1; i < heartPts.length; j = i++) { const [xi, yi] = heartPts[i], [xj, yj] = heartPts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
// 部分路徑（0..1）與該點座標
function partial(pts, f) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let need = L * f, out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (need <= seg[i - 1]) { const r = need / seg[i - 1];
    const q = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]; out.push(q); return { d: poly(out), at: q }; }
    need -= seg[i - 1]; out.push(pts[i]); } return { d: poly(out), at: pts[pts.length - 1] }; }
const spiralPts = (x, y, r, turns = 3) => { const p = [], n = 120; for (let i = 0; i <= n; i++) { const th = i / n * turns * Math.PI * 2, rr = r * (1 - i / n * 0.92);
  p.push([x + rr * Math.cos(th), y + rr * Math.sin(th)]); } return p; };

// 右區螺旋（固定亂數，四張圖一致）
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SP = []; for (let k = 0; k < 30000 && SP.length < 90; k++) { const r = 22 + rnd() * 28 * (1 - k / 40000), x = CX - 60 + rnd() * 440, y = 620 + rnd() * 720;
  if (x - r * 0.5 < divX(y) || !inHeart(x, y)) continue; if (SP.some(s => Math.hypot(s.x - x, s.y - y) < s.r + r + 4)) continue; SP.push({ x, y, r }); }
SP.sort((a, b) => a.y - b.y || a.x - b.x);
// 左區：三條波浪＋小捲鬚
const WAVES = [-250, -165, -80].map((dx, j) => { const p = []; for (let y = TOP - 200; y <= TIP; y += 6) p.push([CX + dx + 22 * Math.sin(y / 70 + j * 1.3) + (y - TOP) * 0.12, y]); return p; });
const curl = (x, y, s, dir) => poly(spiralPts(x, y, 13 * s, 1.6).map(([a, b]) => [x + (a - x) * dir, b]));

// ── 圖層 ──
const defs = `<defs><clipPath id="hc"><path d="${HEART}"/></clipPath>
  <clipPath id="L"><path d="M${CX},${TOP - 300} L${CX},${TOP} ${DIV.slice(DIV.indexOf('C'))} L${CX - 20},${TIP + 40} L80,${TIP + 40} L80,${TOP - 300} Z"/></clipPath>
  <clipPath id="R"><path d="M${CX},${TOP - 300} L${CX},${TOP} ${DIV.slice(DIV.indexOf('C'))} L${CX},${TIP + 40} L1000,${TIP + 40} L1000,${TOP - 300} Z"/></clipPath>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="paper"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.05 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e4f4"/><stop offset="1" stop-color="#d6dcef"/></linearGradient></defs>`;
const desk = () => `<rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="104" y="${CY - 446}" width="880" height="880" rx="44" fill="#000" opacity="0.10" filter="url(#soft)"/>
  <rect x="100" y="${CY - 460}" width="880" height="880" rx="44" fill="#f7f2e8"/><rect x="100" y="${CY - 460}" width="880" height="880" rx="44" fill="#fff" filter="url(#paper)"/>`;
const dashed = d => `<path d="${d}" fill="none" stroke="${DASH}" stroke-width="16" opacity="0.18" stroke-linecap="round" filter="url(#soft)"/>
  <path d="${d}" fill="none" stroke="${DASH}" stroke-width="4" stroke-dasharray="12 14" opacity="0.75" stroke-linecap="round"/>`;
const solid = (d, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const octo = (at, state, f = 0, s = 0.13, pose = 'idle') => awaluz7({ state, x: at[0], y: at[1] - 360 * s * 0.92, s, fill: state === 'in' ? 0.9 : 0.35, pose, f });
const glowDot = at => `<circle cx="${at[0]}" cy="${at[1]}" r="18" fill="#6a3fd8" opacity="0.25"/><circle cx="${at[0]}" cy="${at[1]}" r="7" fill="${INK}"/>`;
const title = (zh, en, color) => `<text x="540" y="250" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="84" fill="#fff" stroke="${color}" stroke-width="14" paint-order="stroke">${zh}</text>
  <text x="540" y="320" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="34" letter-spacing="4" fill="${color}">${en}</text>`;
const sub = (t, y = 1600) => `<text x="540" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="44" fill="#4a3f66">${t}</text>`;
const count = n => `<text x="540" y="1720" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="700" fill="#6a5a90">第 ${n} 口氣</text>`;
const bubbles = (x, y) => [[0, 0, 9], [18, -30, 6], [-6, -58, 4]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="none" stroke="#7fb8e8" stroke-width="2.5"/>`).join('');

const leftDone = () => `<g clip-path="url(#hc)"><g clip-path="url(#L)">${WAVES.map((w, j) => solid(poly(w), 4.5) +
  w.filter((_, i) => i % 16 === 8).map(([x, y], i) => curl(x + (i % 2 ? 22 : -22), y, 1 + (i % 3) * 0.25, i % 2 ? 1 : -1)).map(d => solid(d, 3.5)).join('')).join('')}</g></g>`;
const spiralsDone = (n, filled) => `<g clip-path="url(#hc)"><g clip-path="url(#R)">${filled ? `<rect x="0" y="0" width="${W}" height="${H}" fill="${INK}"/>` : ''}
  ${SP.slice(0, n).map(s => (filled ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 2}" fill="#f7f2e8"/><path d="M${s.x - s.r * 0.9},${s.y} A${s.r},${s.r} 0 0 0 ${s.x + s.r * 0.9},${s.y}" stroke="#9a948c" stroke-width="${s.r * 0.35}" fill="none" opacity="0.45" filter="url(#soft)"/>` : '') + solid(poly(spiralPts(s.x, s.y, s.r)), 3.5)).join('')}</g></g>`;

const FR = [
  { name: 'f1_吸氣虛線浮出', t: '0:08', svg: () => desk() + dashed(HEART) + glowDot(heartPts[0]) + octo(heartPts[0], 'in', 0) +
      title('吸 4・想一想', 'INHALE · SEE THE NEXT LINE', '#6a3fd8') + sub('紙上淡淡浮出一條虛線') + count(1) },
  { name: 'f2_吐氣走過變實線', t: '0:12', svg: () => { const p = partial(heartPts, 0.42);
      return desk() + dashed(HEART) + solid(p.d, 7) + octo(p.at, 'out', 10) + bubbles(p.at[0] + 40, p.at[1] - 120) +
      title('吐 6・畫一筆', 'EXHALE · WALK THE LINE', '#28a8d8') + sub('章魚走過的地方，變成深色的線') + count(1); } },
  { name: 'f3_一口氣一個螺旋', t: '2:40', svg: () => { const cur = SP[24], sp = spiralPts(cur.x, cur.y, cur.r + 26), p = partial(sp, 0.55);
      return desk() + solid(HEART, 7) + solid(DIV, 5) + leftDone() + spiralsDone(24, false) + dashed(poly(sp)) + solid(p.d, 4) +
      octo(p.at, 'out', 22, 0.085) + title('一口氣・一個螺旋', 'ONE BREATH · ONE SPIRAL', '#28a8d8') + sub('數一數紙上的螺旋，就是你呼吸了幾口') + count(16); } },
  { name: 'f4_上陰影完成', t: '4:50', svg: () => desk() +
      `<g clip-path="url(#hc)"><path d="${HEART}" fill="none" stroke="#8d877f" stroke-width="70" opacity="0.5" filter="url(#soft)"/><path d="${DIV}" fill="none" stroke="#8d877f" stroke-width="50" opacity="0.45" filter="url(#soft)"/></g>` +
      spiralsDone(SP.length, true) + leftDone() + solid(HEART, 7) + solid(DIV, 5) +
      `<text x="${CX - 170}" y="${TIP - 70}" font-family="Snell Roundhand,cursive" font-size="34" fill="${INK}" transform="rotate(-12 ${CX - 170} ${TIP - 70})">A7</text>` +
      awaluz7({ state: 'happy', x: 880, y: 1330, s: 0.2, fill: 0.3, pose: 'wave', f: 0 }) +
      title('最後幾口・上陰影', 'LONG EXHALES · ADD THE SHADOW', '#6a3fd8') + sub('吐完，圖就立體了。留言你畫的 ✍️') + count(29) },
];

const out = __dirname, tmp = fs.mkdtempSync(require('os').tmpdir() + '/doodle_'), only = process.argv.slice(2);
for (const fr of FR) {
  if (only.length && !only.some(o => fr.name.startsWith(o))) continue;
  fs.writeFileSync(`${tmp}/${fr.name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}${fr.svg()}</svg>`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}/${fr.name}.png`, `file://${tmp}/${fr.name}.html`], { stdio: 'ignore' });
  console.log(fr.name, fr.t);
}
// 總表
const imgs = FR.map(f => `<div><img src="file://${out}/${f.name}.png"><p>${f.t}　${f.name.slice(3)}</p></div>`).join('');
fs.writeFileSync(`${tmp}/sheet.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:2200px;height:1060px;background:#1d1a26;display:flex;gap:20px;padding:30px;font:28px "PingFang TC";color:#ddd}img{width:520px;border-radius:12px}p{margin-top:10px;text-align:center}</style>${imgs}`);
execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=2200,1060', `--screenshot=${out}/總表.png`, `file://${tmp}/sheet.html`], { stdio: 'ignore' });
console.log('總表');
