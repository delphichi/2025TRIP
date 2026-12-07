// FeelFul 滑板長征（3 分鐘 16:9 長片）v2：靜態畫面＋總表
// node frames.js → f0_開場DropIn f1_平台吸氣 f2_扶手滑行吐氣 f3_飛出坡頂停氣 f4_關卡地圖 ＋ 總表.png
// 玩法（用戶 10/30）：一直往右；平台＝吸、往下滑＝吐、往上衝＝停。
// v2 參考（10/30 用戶給的圖＋EA《skate.》試玩）：
//   ① 低角度 drop-in 開場（站在 U 型坡邊緣往下看）② 真的滑板場零件：平台＋護欄＋金屬邊（coping）、樓梯扶手、四分之一 U 型坡
//   ③ 半管連續殘影＝空中軌跡 → 「停」＝衝上坡飛出去的空中時間 ④ skate. 介面：招式名稱跳字、分數×連擊、空中高度
const fs = require('fs'), { execFileSync } = require('child_process');
const { awaluz7, tween } = require('../品牌/角色標準/awaluz7.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1920, H = 1080, INK = '#3b2466';
const SANS = `"PingFang TC","Noto Sans TC",sans-serif`, RND = `Montserrat,"Arial Rounded MT Bold",Arial,sans-serif`;
const COL = { in: '#2fc4ae', out: '#5b8cff', hold: '#ff9f43' };
const ZH = { in: '吸', out: '吐', hold: '停' }, EN = { in: 'INHALE', out: 'EXHALE', hold: 'HOLD' };
const TRICK = { in: 'STAR CATCH', out: 'BUBBLE GRIND', hold: 'OCTO AIR' };

// ── 一個循環（世界座標 x）：平台 → 落坡 → 樓梯扶手 → 坡底 → 四分之一坡往上 → 空中 → 下一個平台 ──
const TOP = 500, MID = 620, LOW = 900, LIP = 470;
const SEG = { deck: 520, drop: 170, rail: 640, flat: 90, qp: 380, air: 300 };
const X = {}; { let a = 0; for (const k of Object.keys(SEG)) { X[k] = [a, a + SEG[k]]; a += SEG[k]; } }
const L = X.air[1];
const sin = u => Math.sin(Math.PI / 2 * u), cosU = u => 1 - Math.cos(Math.PI / 2 * u);
const RAIL_LIFT = 78;
function seg(k) { for (const n in X) if (k >= X[n][0] && k < X[n][1]) return [n, (k - X[n][0]) / SEG[n]]; return ['deck', 0]; }
function groundAt(x) { // 地面（樓梯是階梯、空中段沒有地面）
  const [n, u] = seg(((x % L) + L) % L);
  if (n === 'deck') return TOP;
  if (n === 'drop') return TOP + (MID - TOP) * sin(u);
  if (n === 'rail') return MID + (LOW - MID) * (Math.floor(u * 9) / 8.0 > 1 ? 1 : Math.floor(u * 9) / 8);
  if (n === 'flat') return LOW;
  if (n === 'qp') return LOW - (LOW - LIP) * cosU(u);
  return null;
}
function riderAt(x) { // 角色路線 {y, ph, ang}
  const k = ((x % L) + L) % L, [n, u] = seg(k);
  let y, ph;
  if (n === 'deck') { y = TOP; ph = 'in'; }
  else if (n === 'drop') { y = TOP + (MID - TOP) * sin(u) - RAIL_LIFT * u; ph = 'out'; }
  else if (n === 'rail') { y = MID - RAIL_LIFT + (LOW - MID) * u; ph = 'out'; }
  else if (n === 'flat') { y = LOW; ph = 'out'; }
  else if (n === 'qp') { y = LOW - (LOW - LIP) * cosU(u); ph = 'hold'; }
  else { y = LIP + (TOP - LIP) * u - 170 * 4 * u * (1 - u); ph = 'hold'; }
  return { y, ph, n, u };
}
const angAt = x => Math.atan2(riderAt(x + 6).y - riderAt(x - 6).y, 12) * 180 / Math.PI;

const STAGE = [
  { sky: ['#8fd3ff', '#e4f5ff'], far: '#b9c9f2', near: '#c9b8f0', deck: '#ece6f6', side: '#b9a6e6', name: '城市滑板場' },
  { sky: ['#5fc8ff', '#d8fbff'], far: '#7fd6d0', near: '#f5d9a8', deck: '#f3e3c4', side: '#d9b47a', name: '海邊木棧道' },
  { sky: ['#ff9a8b', '#ffd59e'], far: '#b57ad8', near: '#7a5bc4', deck: '#efd9f2', side: '#a77fc9', name: '夕陽屋頂' },
];

function backdrop(camX, st) {
  const S = STAGE[st];
  let g = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.sky[0]}"/><stop offset="1" stop-color="${S.sky[1]}"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffe98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    <circle cx="1560" cy="${st === 2 ? 560 : 230}" r="170" fill="url(#sun)"/><circle cx="1560" cy="${st === 2 ? 560 : 230}" r="64" fill="#fff6c0"/>`;
  for (let i = 0; i < 5; i++) { const x = ((i * 470 - camX * 0.05) % 2400 + 2400) % 2400 - 240, y = 110 + (i * 83) % 170;
    g += `<g transform="translate(${x},${y})">${[[-60, 10, 46], [0, -14, 60], [60, 8, 44], [10, 22, 50]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" opacity=".9"/>`).join('')}</g>`; }
  for (let i = 0; i < 18; i++) { const w = 110 + (i * 37) % 80, hh = 200 + (i * 89) % 260, x = ((i * 150 - camX * 0.18) % 2700 + 2700) % 2700 - 300;
    g += st === 1 ? `<path d="M${x},800 Q${x + w / 2},${800 - hh * 0.5} ${x + w * 1.6},800 Z" fill="${S.far}" opacity=".7"/>`
      : `<rect x="${x}" y="${820 - hh}" width="${w}" height="${hh + 300}" rx="8" fill="${i % 2 ? S.far : S.near}" opacity="${st === 2 ? 0.9 : 1}"/>` +
        Array.from({ length: Math.floor(hh / 55) }, (_, j) => `<rect x="${x + 16}" y="${820 - hh + 22 + j * 55}" width="${w - 32}" height="16" rx="4" fill="#fff" opacity="${st === 2 ? 0.35 : 0.5}"/>`).join(''); }
  if (st === 1) g += `<rect y="800" width="${W}" height="400" fill="#7fd0f0"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${((i * 160 - camX * 0.3) % 2240 + 2240) % 2240 - 160},${840 + (i % 4) * 50} q30,-12 60,0 t60,0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>`).join('');
  return g;
}

function park(camX, st, hx) {
  const S = STAGE[st], sx = wx => wx - camX + hx;
  let g = '';
  const first = Math.floor((camX - hx) / L) - 1;
  for (let c = first; c <= first + 3; c++) {
    const o = c * L; if (sx(o) > W + 50 || sx(o + L) < -50) continue;
    // 地面輪廓（平台起點 → 四分之一坡頂），空中段留空
    const pts = []; for (let wx = o; wx < o + X.qp[1]; wx += 6) pts.push([sx(wx), groundAt(wx)]); pts.push([sx(o + X.qp[1]), LIP]);
    const x0 = sx(o), x1 = sx(o + X.qp[1]);
    g += `<path d="M${x0},${H + 600} L${x0},${TOP} ${pts.map(p => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} L${x1},${H + 600} Z" fill="${S.deck}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    g += `<rect x="${x0}" y="${TOP + 40}" width="${SEG.deck - 20}" height="${H}" fill="${S.side}" opacity=".35"/>`;
    // 平台護欄（後方）
    for (let i = 0; i < 6; i++) g += `<line x1="${x0 + 30 + i * 90}" y1="${TOP}" x2="${x0 + 30 + i * 90}" y2="${TOP - 70}" stroke="${INK}" stroke-width="7"/>`;
    g += `<line x1="${x0 + 20}" y1="${TOP - 70}" x2="${x0 + SEG.deck - 40}" y2="${TOP - 70}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
    // 金屬邊（coping）：平台邊緣、坡頂
    g += `<circle cx="${sx(o + X.drop[0])}" cy="${TOP}" r="11" fill="#cfd6e4" stroke="${INK}" stroke-width="5"/><circle cx="${x1}" cy="${LIP}" r="11" fill="#cfd6e4" stroke="${INK}" stroke-width="5"/>`;
    // 樓梯扶手
    const rx0 = sx(o + X.rail[0]), rx1 = sx(o + X.rail[1]);
    g += `<line x1="${rx0}" y1="${MID - RAIL_LIFT + 12}" x2="${rx1}" y2="${LOW - RAIL_LIFT + 12}" stroke="#f2c84b" stroke-width="12" stroke-linecap="round"/>
      <line x1="${rx0}" y1="${MID - RAIL_LIFT + 12}" x2="${rx1}" y2="${LOW - RAIL_LIFT + 12}" stroke="${INK}" stroke-width="3" opacity=".5"/>`;
    for (let i = 0; i <= 4; i++) { const u = i / 4, x = rx0 + (rx1 - rx0) * u, yr = MID - RAIL_LIFT + 12 + (LOW - MID) * u;
      g += `<line x1="${x}" y1="${yr}" x2="${x}" y2="${groundAt(o + X.rail[0] + SEG.rail * Math.min(u, 0.999))}" stroke="${INK}" stroke-width="7"/>`; }
    // 四分之一坡塗鴉＋側牆
    g += `<path d="M${x1},${LIP} L${x1 + 22},${LIP + 20} L${x1 + 22},${H + 600}" fill="none" stroke="${INK}" stroke-width="6"/>`;
    g += `<path d="M${sx(o + X.qp[0] + 120)},${LOW - 10} q60,-40 120,-30 q40,-60 90,-50" stroke="${COL.hold}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>`;
    // 呼吸旗
    for (const [wx, ph] of [[o + 40, 'in'], [o + X.drop[0] + 40, 'out'], [o + X.qp[0] + 20, 'hold']]) {
      const x = sx(wx), y = Math.min(groundAt(wx), H - 20);
      g += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 130}" stroke="${INK}" stroke-width="6"/>
        <path d="M${x},${y - 130} h86 l-16,26 l16,26 h-86 Z" fill="${COL[ph]}" stroke="${INK}" stroke-width="5"/>
        <text x="${x + 36}" y="${y - 92}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="34" fill="#fff">${ZH[ph]}</text>`;
    }
  }
  return g;
}

function board(ang, sparks) {
  return `<g transform="rotate(${ang.toFixed(1)})">${sparks ? [0, 1, 2, 3, 4].map(i => `<line x1="${-110 - i * 14}" y1="-6" x2="${-150 - i * 30}" y2="${-20 - (i % 3) * 16}" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/>`).join('') : ''}
    <rect x="-120" y="-34" width="240" height="22" rx="11" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/>
    <circle cx="-74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`;
}
function riderSVG(x, y, ang, ph, t, extraRot = 0, op = 1) {
  const pose = ph === 'in' ? 'stretch' : ph === 'out' ? tween('idle', 'crouch', 0.5) : 'jump';
  const fill = ph === 'in' ? 0.85 : ph === 'hold' ? 1 : 0.25;
  return `<g opacity="${op}" transform="translate(${x},${y}) rotate(${extraRot})">${board(ang, ph === 'out')}` +
    `<g transform="rotate(${(ang * 0.6).toFixed(1)})">${awaluz7({ state: ph, x: 0, y: -165, s: 0.36, f: t * 30, fill, pose })}</g></g>`;
}
function rider(camX, hx, t, ghosts) {
  const r = riderAt(camX), ang = angAt(camX);
  let g = '';
  if (ghosts) for (let i = ghosts; i >= 1; i--) { const wx = camX - i * 70, rr = riderAt(wx); g += riderSVG(hx - i * 70, rr.y, angAt(wx), 'hold', t - i * 0.1, -i * 12, 0.22); }
  if (r.ph === 'out') g += [[-150, -170, 22], [-230, -210, 16], [-300, -150, 12], [-370, -200, 9]].map(([a, b, rr]) => `<circle cx="${hx + a}" cy="${r.y + b}" r="${rr}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity=".9"/>`).join('');
  if (r.ph === 'hold') g += `<ellipse cx="${hx}" cy="${r.y - 150}" rx="190" ry="210" fill="${COL.hold}" opacity=".18"/>`;
  g += riderSVG(hx, r.y, ang, r.ph, t, r.n === 'air' ? -18 : 0);
  if (r.ph === 'in') g += [[hx + 250, r.y - 330], [hx + 370, r.y - 260], [hx + 170, r.y - 420]].map(([x, yy], i) => `<path transform="translate(${x},${yy}) scale(${1 - i * 0.2})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>`).join('');
  return { g, r };
}

function hud(ph, n, of, st, prog, combo, score, sub, airM) {
  const c = COL[ph], r = 70, circ = 2 * Math.PI * r;
  return `<g font-family="${SANS}">
    <rect x="40" y="36" width="330" height="70" rx="35" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
    <text x="205" y="83" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="${INK}">FeelFul · 滑板長征</text>
    <g transform="translate(960,150)">
      <circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
      <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * n / of).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
      <text y="22" text-anchor="middle" font-weight="900" font-size="66" fill="${c}">${n}</text>
      <text x="-130" y="24" text-anchor="end" font-weight="900" font-size="78" fill="#fff" stroke="${c}" stroke-width="14" paint-order="stroke">${ZH[ph]}</text>
      <text x="130" y="20" font-family="${RND}" font-weight="900" font-size="40" letter-spacing="3" fill="#fff" stroke="${c}" stroke-width="9" paint-order="stroke">${EN[ph]}</text></g>
    <g transform="translate(1480,56)">
      <rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
      <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${c}"/>
      ${[0, 1, 2].map(i => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${i <= st ? INK : '#fff'}" stroke="${INK}" stroke-width="3"/>`).join('')}
      <text x="200" y="68" text-anchor="middle" font-weight="800" font-size="26" fill="${INK}">第 ${st + 1} 段：${STAGE[st].name}</text></g>
    <!-- skate. 風格招式跳字：招式名＋連擊倍數＋分數 -->
    <g transform="translate(60,860)">
      <circle cx="60" cy="60" r="56" fill="${c}" stroke="#fff" stroke-width="7"/>
      <text x="60" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="48" fill="#fff">×${combo}</text>
      <text x="136" y="40" font-family="${RND}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${TRICK[ph]}</text>
      <text x="136" y="92" font-family="${RND}" font-weight="900" font-size="46" fill="#ffd84a" stroke="${INK}" stroke-width="9" paint-order="stroke">${score.toLocaleString('en')}</text>
      <text x="136" y="130" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">BREATHS: ${combo}</text></g>
    ${airM ? `<g transform="translate(1690,330)"><rect width="190" height="96" rx="20" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
      <text x="95" y="44" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="24" fill="${INK}">AIR</text>
      <text x="95" y="82" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="40" fill="${COL.hold}">${airM} m</text></g>` : ''}
    <text x="1060" y="1040" text-anchor="middle" font-weight="900" font-size="44" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke">${sub}</text></g>`;
}

const HX = 820;
function shot(cyc, segName, u, st, t, h) {
  const camX = cyc * L + X[segName][0] + SEG[segName] * u;
  const rr = rider(camX, HX, t, h.ghosts), dy = Math.max(0, 470 - rr.r.y); // 鏡頭跟著往上：角色太高就把場景整個往下移
  return backdrop(camX, st) + `<g transform="translate(0,${dy})">` + park(camX, st, HX) + rr.g + '</g>' + hud(rr.r.ph, h.n, h.of, st, h.prog, h.combo, h.score, h.sub, h.air);
}

// 開場：低角度看 U 型坡邊緣（參考圖①的構圖，自己重畫）
function dropIn() {
  let g = `<defs><linearGradient id="sk0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient>
    <linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b79cf5"/><stop offset="1" stop-color="#6e4fc4"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sk0)"/>`;
  for (let i = 0; i < 9; i++) { const x = i * 230 - 40, hh = 240 + (i * 97) % 300; g += `<rect x="${x}" y="${1080 - hh}" width="170" height="${hh}" rx="10" fill="${i % 2 ? '#c9b8f0' : '#b6c8f2'}" opacity=".7"/>`; }
  g += `<path d="M560,1080 L760,560 L1180,640 Q1260,900 1920,1080 Z" fill="url(#face)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M300,1080 L760,560 L560,1080 Z" fill="#3b2466"/>
    <path d="M760,560 L1180,640" stroke="#dfe5f0" stroke-width="22" stroke-linecap="round"/><path d="M760,560 L1180,640" stroke="${INK}" stroke-width="5" opacity=".5"/>
    <path d="M1000,780 q120,-30 230,40 q60,50 160,40" stroke="${COL.hold}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".6"/>`;
  g += `<g transform="translate(980,560) rotate(-58)">${board(0, false)}</g>`;
  g += awaluz7({ state: 'shock', x: 840, y: 330, s: 0.62, f: 3, pose: tween('crouch', 'idle', 0.5) });
  g += `<g font-family="${SANS}"><text x="1430" y="250" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="110" fill="#fff" stroke="${INK}" stroke-width="16" paint-order="stroke">DROP IN?</text>
    <text x="1430" y="350" text-anchor="middle" font-weight="900" font-size="58" fill="#fff" stroke="${COL.out}" stroke-width="12" paint-order="stroke">先吐一口氣，再往下</text>
    <text x="1430" y="420" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">3-MIN BREATHING GAME</text>
    <rect x="40" y="36" width="330" height="70" rx="35" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
    <text x="205" y="83" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="${INK}">FeelFul · 滑板長征</text></g>`;
  return g;
}

const FR = [
  { name: 'f0_開場DropIn', t: '開場低角度：站在坡邊，先吐氣再下去', svg: dropIn },
  { name: 'f1_平台吸氣', t: '平台：吸 4 收星星', svg: () => shot(3, 'deck', 0.45, 0, 20, { n: 3, of: 4, prog: 0.2, combo: 3, score: 1240, sub: '平台上，慢慢吸飽 —— 吸氣 4 秒' }) },
  { name: 'f2_扶手滑行吐氣', t: '樓梯扶手：吐 6 一路滑下去', svg: () => shot(9, 'rail', 0.45, 1, 80, { n: 4, of: 6, prog: 0.52, combo: 9, score: 6830, sub: '沿著扶手滑下去，長長吐氣 —— 吐越慢滑越穩' }) },
  { name: 'f3_飛出坡頂停氣', t: '衝上坡、飛出去：停 4（殘影＝空中軌跡）', svg: () => shot(14, 'air', 0.48, 2, 150, { n: 2, of: 4, prog: 0.84, combo: 14, score: 15420, sub: '衝上去，在空中輕輕停住 —— 不舒服就跳過停氣', ghosts: 5, air: '2.4' }) },
];
FR.push({ name: 'f4_關卡地圖', t: '3 分鐘關卡地圖', svg: () => {
  let g = `<rect width="${W}" height="${H}" fill="#f6f1ff"/><text x="960" y="100" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="62" fill="${INK}">滑板長征 · 3 分鐘關卡地圖</text>
    <text x="960" y="152" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" fill="${INK}" opacity=".7">平台＝吸 ・ 往下滑＝吐 ・ 衝上去飛＝停</text>`;
  const segs = [['開場', 15, '#c9b8f0', 'Drop in 教 3 動作'], ['第1段 城市', 48, COL.in, '吸4 吐6 停2 ×4'], ['第2段 海邊', 52, COL.out, '吸4 吐6 停3 ×4'], ['第3段 夕陽屋頂', 56, COL.hold, '吸4 吐6 停4 ×4'], ['收操', 9, '#c9b8f0', '落地、分數結算']];
  let x = 120; const sc = 1680 / 180;
  segs.forEach(([lab, s, c, d]) => { const w = s * sc;
    g += `<rect x="${x}" y="230" width="${w - 6}" height="120" rx="20" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <text x="${x + w / 2}" y="285" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="30" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">${lab}</text>
      <text x="${x + w / 2}" y="328" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="24" fill="${INK}">${s} 秒</text>
      <text x="${x + w / 2}" y="390" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="24" fill="${INK}">${d}</text>`; x += w; });
  // 一個循環的路線示意（角色路線上色）
  const ox = 170, oy = 600, k = 0.78; let prev = null;
  for (let wx = 0; wx <= L; wx += 8) { const r = riderAt(wx), p = [ox + wx * k, oy + (r.y - TOP) * 0.85];
    if (prev) g += `<line x1="${prev[0]}" y1="${prev[1]}" x2="${p[0]}" y2="${p[1]}" stroke="${COL[r.ph]}" stroke-width="20" stroke-linecap="round" ${r.n === 'air' ? 'stroke-dasharray="2 26"' : ''}/>`; prev = p; }
  [[X.deck[0] + 260, 'in', '平台 → 吸 4'], [X.rail[0] + 200, 'out', '落坡＋扶手 → 吐 6'], [X.qp[0] + 340, 'hold', '衝上坡＋飛 → 停 2～4']].forEach(([wx, ph, txt]) => {
    const yy = oy + (riderAt(wx).y - TOP) * 0.85;
    g += `<text x="${ox + wx * k}" y="${yy - (ph === 'hold' ? 80 : 50)}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="38" fill="${COL[ph]}" stroke="#fff" stroke-width="8" paint-order="stroke">${txt}</text>`; });
  g += `<text x="960" y="980" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="30" fill="${INK}">每圈換一種障礙（扶手／斜坡／跳箱／碗池），停氣 2 → 3 → 4 秒慢慢加</text>
    <text x="960" y="1030" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="30" fill="${INK}">遊戲介面：招式名稱＋分數×連擊（連擊＝完成幾口呼吸）＋空中高度</text>`;
  return g; } });

const out = __dirname, tmp = fs.mkdtempSync(require('os').tmpdir() + '/skate_');
const only = process.argv.slice(2);
for (const fr of FR) {
  if (only.length && !only.includes(fr.name)) continue;
  fs.writeFileSync(`${tmp}/${fr.name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${fr.svg()}</svg>`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}/${fr.name}.png`, `file://${tmp}/${fr.name}.html`], { stdio: 'ignore' });
  console.log(fr.name, fr.t);
}
execFileSync('ffmpeg', ['-v', 'error', '-y', ...FR.flatMap(f => ['-i', `${out}/${f.name}.png`]), '-f', 'lavfi', '-i', `color=c=#f6f1ff:s=${W}x${H}`,
  '-filter_complex', '[5]trim=end_frame=1[e];[0][1][2]hstack=3[a];[3][4][e]hstack=3[b];[a][b]vstack,scale=2880:-1', '-frames:v', '1', `${out}/總表.png`]);
console.log('總表.png');
