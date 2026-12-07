// FeelFul 滑板長征（3 分鐘 16:9 長片）：4 張關鍵靜態畫面＋總表
// node frames.js → f1_平台吸氣 f2_下坡吐氣 f3_上坡停氣衝 f4_關卡地圖 ＋ 總表.png
// 玩法：畫面一直往右捲；地形決定呼吸——平台＝吸、下坡＝吐、上坡＝停（衝上去）。Awaluz7 用固定 IP 函式。
const fs = require('fs'), { execFileSync } = require('child_process');
const { awaluz7, tween } = require('../品牌/角色標準/awaluz7.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1920, H = 1080, INK = '#3b2466';
const SANS = `"PingFang TC","Noto Sans TC",sans-serif`, RND = `Montserrat,"Arial Rounded MT Bold",Arial,sans-serif`;
const COL = { in: '#2fc4ae', out: '#5b8cff', hold: '#ff9f43' };
const ZH = { in: '吸', out: '吐', hold: '停' }, EN = { in: 'INHALE', out: 'EXHALE', hold: 'HOLD' };

// ── 地形：一個循環＝平台 P → 下坡 D → 上坡 U（世界座標，單位 px）──
const P = 560, D = 900, U = 460, L = P + D + U, TOP = 560, LOW = 900;
const ease = u => 0.5 - 0.5 * Math.cos(Math.PI * u);
function ground(x) { // 回傳 {y, phase}
  const k = ((x % L) + L) % L;
  if (k < P) return { y: TOP, ph: 'in' };
  if (k < P + D) return { y: TOP + (LOW - TOP) * ease((k - P) / D), ph: 'out' };
  return { y: LOW - (LOW - TOP) * Math.pow(ease((k - P - D) / U), 1.0), ph: 'hold' };
}
const slope = x => Math.atan2(ground(x + 4).y - ground(x - 4).y, 8) * 180 / Math.PI;

const STAGE = [ // 三段景色，越後面越晚
  { sky: ['#8fd3ff', '#e4f5ff'], far: '#b9c9f2', near: '#c9b8f0', deck: '#ece6f6', name: '城市早晨' },
  { sky: ['#5fc8ff', '#d8fbff'], far: '#7fd6d0', near: '#f5d9a8', deck: '#f3e3c4', name: '海邊木棧道' },
  { sky: ['#ff9a8b', '#ffd59e'], far: '#b57ad8', near: '#7a5bc4', deck: '#e8d4f0', name: '夕陽山路' },
];

function scene(camX, st, t) {
  const S = STAGE[st], hx = 760;
  let g = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.sky[0]}"/><stop offset="1" stop-color="${S.sky[1]}"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffe98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    <circle cx="1560" cy="${st === 2 ? 520 : 220}" r="170" fill="url(#sun)"/><circle cx="1560" cy="${st === 2 ? 520 : 220}" r="64" fill="#fff6c0"/>`;
  // 雲（慢）
  for (let i = 0; i < 5; i++) { const x = ((i * 470 - camX * 0.05) % 2400 + 2400) % 2400 - 240, y = 120 + (i * 83) % 180;
    g += `<g transform="translate(${x},${y})">${[[-60, 10, 46], [0, -14, 60], [60, 8, 44], [10, 22, 50]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" opacity=".9"/>`).join('')}</g>`; }
  // 遠景
  for (let i = 0; i < 18; i++) { const w = 110 + (i * 37) % 80, hh = 160 + (i * 89) % 220, x = ((i * 150 - camX * 0.18) % 2700 + 2700) % 2700 - 300;
    g += st === 1 ? `<path d="M${x},760 Q${x + w / 2},${760 - hh * 0.6} ${x + w * 1.6},760 Z" fill="${S.far}" opacity=".7"/>`
      : st === 2 ? `<path d="M${x - 80},780 L${x + w / 2},${780 - hh} L${x + w + 80},780 Z" fill="${S.far}" opacity=".75"/>`
      : `<rect x="${x}" y="${760 - hh}" width="${w}" height="${hh + 300}" rx="8" fill="${i % 2 ? S.far : S.near}"/>` +
        Array.from({ length: Math.floor(hh / 55) }, (_, j) => `<rect x="${x + 16}" y="${760 - hh + 22 + j * 55}" width="${w - 32}" height="16" rx="4" fill="#fff" opacity=".5"/>`).join(''); }
  if (st === 1) g += `<rect y="760" width="${W}" height="400" fill="#7fd0f0"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${((i * 160 - camX * 0.3) % 2240 + 2240) % 2240 - 160},${800 + (i % 4) * 40} q30,-12 60,0 t60,0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>`).join('');
  // 地形
  const pts = []; for (let sx = -20; sx <= W + 20; sx += 10) pts.push([sx, ground(camX + sx - hx).y]);
  g += `<path d="M-20,${H} ${pts.map(p => `L${p[0]},${p[1].toFixed(1)}`).join(' ')} L${W + 20},${H} Z" fill="${S.deck}" stroke="${INK}" stroke-width="6"/>`;
  // 彩色邊條（吸綠／吐藍／停橘）
  for (let i = 0; i < pts.length - 1; i++) { const ph = ground(camX + pts[i][0] - hx).ph;
    g += `<line x1="${pts[i][0]}" y1="${pts[i][1] + 14}" x2="${pts[i + 1][0]}" y2="${pts[i + 1][1] + 14}" stroke="${COL[ph]}" stroke-width="18" stroke-linecap="round"/>`; }
  // 地上標牌：每段開頭插旗
  const first = Math.floor((camX - hx - 200) / L) - 1;
  for (let c = first; c < first + 4; c++) for (const [off, ph] of [[0, 'in'], [P, 'out'], [P + D, 'hold']]) {
    const wx = c * L + off + 40, sx = wx - camX + hx; if (sx < -100 || sx > W + 100) continue;
    const y = ground(wx).y;
    g += `<line x1="${sx}" y1="${y}" x2="${sx}" y2="${y - 120}" stroke="${INK}" stroke-width="6"/>
      <path d="M${sx},${y - 120} h86 l-16,26 l16,26 h-86 Z" fill="${COL[ph]}" stroke="${INK}" stroke-width="5"/>
      <text x="${sx + 36}" y="${y - 82}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="34" fill="#fff">${ZH[ph]}</text>`;
  }
  return { g, hx };
}

function rider(camX, hx, st, t) {
  const gnd = ground(camX), ang = slope(camX), ph = gnd.ph, y = gnd.y;
  const pose = ph === 'in' ? 'stretch' : ph === 'out' ? tween('idle', 'crouch', 0.4) : 'crouch';
  const fill = ph === 'in' ? 0.85 : ph === 'hold' ? 1 : 0.25;
  let g = `<g transform="translate(${hx},${y}) rotate(${ang.toFixed(1)})">`;
  // 尾跡：吐＝泡泡、停＝速度線＋光、吸＝星星吸進來
  if (ph === 'out') g += [[-150, -170, 22], [-230, -210, 16], [-300, -150, 12], [-370, -200, 9]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity=".9"/>`).join('');
  if (ph === 'hold') g += [0, 1, 2, 3, 4].map(i => `<line x1="${-140 - i * 20}" y1="${-200 + i * 38}" x2="${-380 - i * 40}" y2="${-200 + i * 38}" stroke="${COL.hold}" stroke-width="10" stroke-linecap="round" opacity="${0.9 - i * 0.12}"/>`).join('') +
      `<ellipse cx="0" cy="-140" rx="190" ry="210" fill="${COL.hold}" opacity=".18"/>`;
  // 滑板
  g += `<rect x="-120" y="-34" width="240" height="22" rx="11" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/>
    <circle cx="-74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`;
  g += `<g transform="translate(${hx},${y}) rotate(${(ang * 0.6).toFixed(1)})">` + awaluz7({ state: ph, x: 0, y: -165, s: 0.36, f: t * 30, fill, pose }) + `</g>`;
  if (ph === 'in') g += [[hx + 260, y - 330], [hx + 380, y - 260], [hx + 180, y - 420]].map(([x, yy], i) => `<path transform="translate(${x},${yy}) scale(${1 - i * 0.2})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>`).join('');
  return g;
}

function hud(ph, n, of, st, prog, sub) {
  const c = COL[ph], r = 70, circ = 2 * Math.PI * r;
  return `<g font-family="${SANS}">
    <rect x="40" y="36" width="330" height="70" rx="35" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
    <text x="205" y="83" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="${INK}">FeelFul · 滑板長征</text>
    <g transform="translate(960,150)">
      <circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
      <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * n / of).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
      <text y="22" text-anchor="middle" font-weight="900" font-size="66" fill="${c}">${n}</text>
      <text x="-130" y="24" text-anchor="end" font-weight="900" font-size="78" fill="#fff" stroke="${c}" stroke-width="14" paint-order="stroke">${ZH[ph]}</text>
      <text x="130" y="20" font-family="${RND}" font-weight="900" font-size="40" letter-spacing="3" fill="#fff" stroke="${c}" stroke-width="9" paint-order="stroke">${EN[ph]}</text>
    </g>
    <g transform="translate(1480,56)">
      <rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
      <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${c}"/>
      ${[0, 1, 2].map(i => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${i <= st ? INK : '#fff'}" stroke="${INK}" stroke-width="3"/>`).join('')}
      <text x="200" y="68" text-anchor="middle" font-weight="800" font-size="26" fill="${INK}">第 ${st + 1} 段：${STAGE[st].name}</text>
    </g>
    <text x="960" y="1030" text-anchor="middle" font-weight="900" font-size="46" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke">${sub}</text></g>`;
}

const at = (cyc, frac) => cyc * L + frac; // 世界座標
const FR = [
  { name: 'f1_平台吸氣', t: '平台上：吸氣 4 秒，收星星', svg: () => { const cx = at(3, 300), s = scene(cx, 0, 20); return s.g + rider(cx, s.hx, 0, 20) + hud('in', 3, 4, 0, 0.2, '平台上，慢慢吸飽 —— 吸氣 4 秒'); } },
  { name: 'f2_下坡吐氣', t: '下坡：吐氣 6 秒，吹泡泡加速', svg: () => { const cx = at(9, P + 420), s = scene(cx, 1, 80); return s.g + rider(cx, s.hx, 1, 80) + hud('out', 4, 6, 1, 0.52, '往下滑，長長吐氣 —— 吐越慢滑越穩'); } },
  { name: 'f3_上坡停氣衝', t: '上坡：停 4 秒衝上去', svg: () => { const cx = at(14, P + D + 260), s = scene(cx, 2, 150); return s.g + rider(cx, s.hx, 2, 150) + hud('hold', 2, 4, 2, 0.84, '輕輕停住，衝上去 —— 不舒服就跳過停氣'); } },
];

// 關卡地圖（資訊圖）
FR.push({ name: 'f4_關卡地圖', t: '3 分鐘關卡地圖', svg: () => {
  let g = `<rect width="${W}" height="${H}" fill="#f6f1ff"/><text x="960" y="110" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="64" fill="${INK}">滑板長征 · 3 分鐘關卡地圖</text>
    <text x="960" y="165" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" fill="${INK}" opacity=".7">平台＝吸 ・ 下坡＝吐 ・ 上坡＝停</text>`;
  const segs = [ // [標籤, 秒, 顏色, 說明]
    ['開場', 15, '#c9b8f0', '教 3 個動作'], ['第1段 城市', 48, COL.in, '吸4 吐6 停2 ×4'], ['第2段 海邊', 52, COL.out, '吸4 吐6 停3 ×4'],
    ['第3段 夕陽', 56, COL.hold, '吸4 吐6 停4 ×4'], ['收操', 9, '#c9b8f0', '滑進終點'],
  ];
  let x = 120; const sc = 1680 / 180;
  segs.forEach(([lab, s, c, d]) => { const w = s * sc;
    g += `<rect x="${x}" y="260" width="${w - 6}" height="120" rx="20" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <text x="${x + w / 2}" y="315" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="30" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">${lab}</text>
      <text x="${x + w / 2}" y="358" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="24" fill="${INK}">${s} 秒</text>
      <text x="${x + w / 2}" y="420" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="24" fill="${INK}">${d}</text>`; x += w; });
  // 一個循環的地形示意
  const ox = 260, oy = 560, k = 0.75; let p = [];
  for (let wx = 0; wx <= L * 1.6; wx += 10) p.push([ox + wx * k, oy + (ground(wx).y - TOP) * 0.9]);
  for (let i = 0; i < p.length - 1; i++) g += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[i + 1][0]}" y2="${p[i + 1][1]}" stroke="${COL[ground((p[i][0] - ox) / k).ph]}" stroke-width="22" stroke-linecap="round"/>`;
  [[P / 2, 'in', '平台 → 吸 4'], [P + D / 2 - 230, 'out', '下坡 → 吐 6'], [P + D + U / 2, 'hold', '上坡 → 停 2～4']].forEach(([wx, ph, txt]) => {
    const yy = oy + (ground(wx).y - TOP) * 0.9;
    g += `<text x="${ox + wx * k}" y="${yy - 40}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="38" fill="${COL[ph]}" stroke="#fff" stroke-width="8" paint-order="stroke">${txt}</text>`; });
  g += `<text x="960" y="1010" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="30" fill="${INK}">停氣從 2 → 3 → 4 秒慢慢加，一段比一段難；畫面上一律提示「不舒服就跳過停氣」</text>`;
  return g; } });

const out = __dirname, tmp = fs.mkdtempSync(require('os').tmpdir() + '/skate_');
const only = process.argv.slice(2);
for (const fr of FR) {
  if (only.length && !only.includes(fr.name)) continue;
  fs.writeFileSync(`${tmp}/${fr.name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${fr.svg()}</svg>`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}/${fr.name}.png`, `file://${tmp}/${fr.name}.html`], { stdio: 'ignore' });
  console.log(fr.name, fr.t);
}
// 總表 2×2
execFileSync('ffmpeg', ['-v', 'error', '-y', ...FR.flatMap(f => ['-i', `${out}/${f.name}.png`]), '-filter_complex', '[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack,scale=1920:-1', `${out}/總表.png`]);
console.log('總表.png');
