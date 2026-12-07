/* 〈美人魚〉共用畫法（2026-11-28）：天空／海／沙／浪、卡通向量人物 drawWoman、Awaluz7 放置、泛光收尾。mermaid.html（分鏡）與 orbit.html（繞圈）共用 */
const W = 1920, H = 1080, C = document.getElementById('c'), X = C.getContext('2d');
const SHOT = +(new URLSearchParams(location.search).get('shot') || 4);
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, RR = (a, b) => a + (b - a) * R();
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const lerp = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (c1, c2, u) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(c1), B = p(c2); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`; };

/* ───────── 天空、海、沙 ───────── */
function sky(g, y0, sx, sy, warm = 1) {
  const gr = g.createLinearGradient(0, 0, 0, y0);
  gr.addColorStop(0, warm > .5 ? '#3d5a86' : '#5d8fc4'); gr.addColorStop(.45, warm > .5 ? '#9a8fa8' : '#9cc3e0');
  gr.addColorStop(.8, warm > .5 ? '#f2b98a' : '#f3dcb8'); gr.addColorStop(1, warm > .5 ? '#ffd9a0' : '#fff0cf');
  g.fillStyle = gr; g.fillRect(0, 0, W, y0 + 2);
  // 雲：一層層低透明橢圓＋模糊
  const cc = mk(); const q = cc.getContext('2d'); q.filter = 'blur(6px)';
  for (let i = 0; i < 160; i++) {
    const y = RR(y0 * .12, y0 * .85), x = RR(-200, W + 200), w = RR(120, 520) * (1 - y / y0 * .4), h = w * RR(.04, .09);
    const near = Math.hypot(x - sx, (y - sy) * 2) < 600;
    q.fillStyle = near ? `rgba(255,${200 + RR(0, 40) | 0},150,${RR(.08, .22)})` : `rgba(${RR(200, 250) | 0},${RR(170, 200) | 0},${RR(170, 200) | 0},${RR(.05, .16)})`;
    q.beginPath(); q.ellipse(x, y, w, h, 0, 0, 7); q.fill();
    q.fillStyle = `rgba(90,80,120,${RR(.03, .08)})`; q.beginPath(); q.ellipse(x + 10, y + h * .8, w * .9, h * .6, 0, 0, 7); q.fill();
  }
  g.drawImage(cc, 0, 0);
  // 太陽＋光暈
  for (const [r, a] of [[620, .18], [300, .28], [120, .5], [46, 1]]) {
    const s = g.createRadialGradient(sx, sy, 0, sx, sy, r);
    s.addColorStop(0, `rgba(255,248,225,${a})`); s.addColorStop(.35, `rgba(255,214,150,${a * .6})`); s.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = s; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill();
  }
}
function sea(g, y0, y1, sx, opt = {}) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#b9a79a'); gr.addColorStop(.06, '#4e7f8e'); gr.addColorStop(.5, '#2f7f8a'); gr.addColorStop(1, '#3fa6a3');
  g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0);
  // 浪紋：越近越大
  for (let i = 0; i < 9000; i++) {
    const u = R() ** 1.7, y = y0 + (y1 - y0) * u, p = .05 + u, x = RR(-50, W + 50);
    const len = RR(8, 40) * p * 3, th = Math.max(.6, 2.4 * p);
    const dx = Math.abs(x - sx) / (180 + 900 * u), glint = Math.exp(-dx * dx);
    const lit = R() < .5;
    g.strokeStyle = lit ? `rgba(255,${(215 + 40 * glint) | 0},${(170 + 70 * glint) | 0},${(.08 + .75 * glint * R()).toFixed(3)})` : `rgba(18,60,72,${(.12 + .2 * p).toFixed(3)})`;
    g.lineWidth = th; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - th * 1.2, x + len, y); g.stroke();
  }
  // 太陽直射的光柱
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2600; i++) {
    const u = R() ** 1.3, y = y0 + (y1 - y0) * u, x = sx + (R() - .5) * (40 + 520 * u) * (R() + R()) / 2;
    g.fillStyle = `rgba(255,${200 + RR(0, 55) | 0},150,${RR(.05, .35) * (1 - u * .6)})`;
    g.fillRect(x, y, RR(2, 14) * (.3 + u), Math.max(1, 2 * u));
  }
  g.globalCompositeOperation = 'source-over';
}
// 一道碎浪（白浪線）：y 起伏的曲線，上面堆白沫
function surfLine(g0, y, amp, thick, alpha = 1) {
  const L0 = mk(); const g = L0.getContext('2d');
  const pts = []; for (let x = -40; x <= W + 40; x += 8) pts.push([x, y + Math.sin(x * .004 + y) * amp + Math.sin(x * .013) * amp * .4]);
  // 浪壁下緣陰影
  g.strokeStyle = `rgba(20,70,80,${.35 * alpha})`; g.lineWidth = thick * .5; g.beginPath(); pts.forEach(([x, yy], i) => i ? g.lineTo(x, yy - thick * .7) : g.moveTo(x, yy - thick * .7)); g.stroke();
  for (const [x, yy] of pts)
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,${240 + RR(0, 15) | 0},${225 + RR(0, 30) | 0},${RR(.25, .7) * alpha})`; g.beginPath(); g.ellipse(x + RR(-6, 6), yy + RR(-thick * .6, thick * .4), RR(6, 18), RR(2, thick * .5), 0, 0, 7); g.fill(); }
  g0.save(); g0.filter = 'blur(1.5px)'; g0.drawImage(L0, 0, 0); g0.restore();
}
function beach(g, yShore, ySwash, sx, sy) {
  // 濕沙＝反射天空的鏡面；乾沙＝顆粒
  const gr = g.createLinearGradient(0, yShore, 0, H);
  gr.addColorStop(0, '#c9a07c'); gr.addColorStop(.25, '#a97f62'); gr.addColorStop(1, '#6e523f');
  g.fillStyle = gr; g.fillRect(0, yShore, W, H - yShore);
  // 天空倒影（太陽那條）
  g.save(); g.globalCompositeOperation = 'screen';
  const rf = g.createRadialGradient(sx, yShore + (yShore - sy) * .25, 10, sx, yShore + 120, 520); rf.addColorStop(0, 'rgba(255,215,160,.75)'); rf.addColorStop(1, 'rgba(255,190,140,0)');
  g.fillStyle = rf; g.fillRect(0, yShore, W, H - yShore);
  g.restore();
  // 沙紋與顆粒
  for (let i = 0; i < 26000; i++) { const y = RR(yShore, H), p = (y - yShore) / (H - yShore); g.fillStyle = R() < .5 ? `rgba(255,230,200,${RR(.02, .1)})` : `rgba(60,40,30,${RR(.03, .12)})`; g.fillRect(RR(0, W), y, 1 + p * 2.5, 1 + p * 1.5); }
  // 一層薄薄的退浪水膜＋花邊白沫
  g.save(); g.beginPath(); g.moveTo(0, yShore);
  for (let x = 0; x <= W; x += 20) g.lineTo(x, ySwash + Math.sin(x * .006) * 18 + Math.sin(x * .021) * 6); g.lineTo(W, yShore); g.closePath();
  const sw = g.createLinearGradient(0, yShore, 0, ySwash + 20); sw.addColorStop(0, 'rgba(150,200,195,.55)'); sw.addColorStop(1, 'rgba(230,220,200,.2)');
  g.fillStyle = sw; g.fill(); g.restore();
  { const L1 = mk(); const gg = L1.getContext('2d'); const g0 = g; { const g = gg;
  for (let x = 0; x <= W; x += 3) { const y = ySwash + Math.sin(x * .006) * 18 + Math.sin(x * .021) * 6; g.fillStyle = `rgba(255,248,235,${RR(.3, .8)})`; g.fillRect(x, y + RR(-3, 2), RR(2, 6), RR(1.5, 3.5)); if (R() < .3) { g.fillRect(x + RR(-8, 8), y - RR(4, 30), RR(1, 3), 1.5); } }
  } g0.save(); g0.filter = 'blur(.8px)'; g0.drawImage(L1, 0, 0); g0.restore(); }
}

/* ───────── 人體：管狀球串 ───────── */
function cr(P, n) { // Catmull-Rom 補點 [x,y,r]
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(P[P.length - 1]); return out;
}
const SKIN = { deep: '#45261d', dark: '#7a4733', mid: '#b06d4c', lit: '#eaa577' };
// 一個部位＝一串圓的「聯集」路徑（一次填滿，不會有一圈圈條紋）
function partPath(P, S, ox, oy, n = 16) { const p = new Path2D(); for (const [x, y, r] of cr(P, n)) { p.moveTo(ox + x * S + r * S, oy + y * S); p.arc(ox + x * S, oy + y * S, r * S, 0, 7); } return p; }
function smoothPath(pts, S, ox, oy) { const P = pts.map(([x, y]) => [x, y, 0]); const Q = cr([...P, P[0], P[1], P[2]], 10).slice(10, -10 * 1); const p = new Path2D(); Q.forEach(([x, y], i) => i ? p.lineTo(ox + x * S, oy + y * S) : p.moveTo(ox + x * S, oy + y * S)); p.closePath(); return p; }
// 打光：暗底 → 模糊的中間色（邊緣自然變暗＝圓柱感）→ 往光源偏移的亮色 → 邊緣壓暗
function shade(g, path, soft, L, pal = SKIN) {
  g.save(); g.clip(path);
  g.fillStyle = pal.deep; g.fill(path);
  g.filter = `blur(${soft}px)`; g.fillStyle = pal.dark; g.fill(path);
  g.translate(L[0] * soft * .5, L[1] * soft * .5); g.fillStyle = pal.mid; g.globalAlpha = .9; g.fill(path);
  g.translate(L[0] * soft * .5, L[1] * soft * .5); g.filter = `blur(${soft * 1.3}px)`; g.fillStyle = pal.lit; g.globalAlpha = .35; g.fill(path);
  g.restore();
}
/* ── 卡通向量版人物（參考：彩色海灘女孩向量插畫）：平塗膚色＋一層陰影＋亮面；正臉大眼；金髮被風吹 ── */
const BODY = [
  [-.13, .9], [-.15, 1.3], [-.5, 1.45], [-.82, 1.58], [-.95, 1.85], [-1.01, 2.3], [-1.1, 2.78], [-1.09, 2.96], [-.9, 3.28], [-.73, 3.52], [-.62, 3.66], [-.56, 3.78],
  [-.7, 3.92], [-.8, 4.22], [-.68, 4.8], [-.52, 5.4], [-.45, 5.85], [-.48, 6.3], [-.42, 6.9], [-.31, 7.55], [-.36, 7.9], [-.2, 8.0], [-.13, 7.9], [-.19, 7.55],
  [-.18, 6.8], [-.22, 6.3], [-.14, 5.85], [-.1, 5.2], [-.05, 4.62], [.02, 4.36], [.3, 4.55], [.6, 4.45], [.82, 4.1], [.74, 3.72], [.5, 3.15], [.54, 2.6], [.59, 2.15],
  [.64, 1.95], [.8, 1.6], [.5, 1.45], [.15, 1.3], [.13, .9],
];
// 交叉在前面的右腿（重心在左腳、右膝往內收、踮腳）
const LEG_R = [[.2, 3.95], [.6, 3.85], [.84, 4.1], [.74, 4.7], [.5, 5.3], [.24, 5.85], [.2, 6.3], [.08, 6.9], [-.04, 7.5], [-.02, 7.8], [-.1, 8.0], [-.25, 7.98], [-.2, 7.82], [-.2, 7.5], [-.17, 6.95], [-.13, 6.35], [-.1, 5.85], [.02, 5.3], [.08, 4.75], [.1, 4.4]];
// 揮手的右手
const ARM_WAVE = [[.6, 1.5], [.9, 1.45], [1.12, 1.1], [1.26, .6], [1.36, .2], [1.42, -.12], [1.34, -.18], [1.26, .12], [1.16, .55], [1.02, .98], [.84, 1.28], [.62, 1.75]];
// 魚尾（從腰到尾鰭）
const TAIL = [[-.76, 3.75], [-.8, 4.3], [-.72, 4.9], [-.52, 5.7], [-.32, 6.5], [-.16, 7.1], [-.62, 7.6], [-.86, 8.35], [-.36, 8.05], [0, 7.62], [.36, 8.08], [.88, 8.45], [.66, 7.65], [.18, 7.1], [.34, 6.5], [.56, 5.7], [.76, 4.9], [.84, 4.3], [.8, 3.75]];
const ARMHOLE = [[-.62, 1.98], [-.8, 2.36], [-.9, 2.8], [-.76, 3.2], [-.6, 3.42], [-.48, 3.2], [-.46, 2.8], [-.53, 2.32]];
const ARM_R = [[.6, 1.5], [.9, 1.6], [1.0, 1.95], [1.0, 2.4], [1.0, 2.85], [.99, 3.3], [.98, 3.72], [1.03, 3.95], [1.0, 4.26], [.92, 4.32], [.87, 4.1], [.85, 3.75], [.81, 3.3], [.75, 2.85], [.67, 2.4], [.6, 2.0]];
const HEAD = [[0, -.47], [.26, -.41], [.36, -.13], [.35, .12], [.28, .32], [.14, .47], [0, .53], [-.14, .47], [-.28, .32], [-.35, .12], [-.36, -.13], [-.26, -.41]];
const SK = { base: '#f3b98c', shade: '#d98c62', deep: '#b9694a', hi: '#ffdcc0' };
function closedPath(pts, S, ox, oy, p = new Path2D()) {
  const n = pts.length, P = i => pts[(i + n) % n], t = 1 / 6;
  p.moveTo(ox + P(0)[0] * S, oy + P(0)[1] * S);
  for (let i = 0; i < n; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); p.bezierCurveTo(ox + (p1[0] + (p2[0] - p0[0]) * t) * S, oy + (p1[1] + (p2[1] - p0[1]) * t) * S, ox + (p2[0] - (p3[0] - p1[0]) * t) * S, oy + (p2[1] - (p3[1] - p1[1]) * t) * S, ox + p2[0] * S, oy + p2[1] * S); }
  p.closePath(); return p;
}
// 卡通陰影：把形狀往光的方向挪一點再挖掉 → 背光那一側留下一條清楚的陰影帶
function celShade(g, path, S, L, col, d, rule = 'nonzero', blur = .006) {
  const c = mk(); const q = c.getContext('2d'); q.fillStyle = col; q.fill(path, rule);
  q.globalCompositeOperation = 'destination-out'; q.translate(L[0] * -d * S * -1, L[1] * -d * S * -1); q.fill(path, rule);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = `blur(${S * blur}px)`; g.drawImage(c, 0, 0); g.restore();
}
function rimHi(g, path, S, L, col, d, rule = 'nonzero', a = .8) {
  const c = mk(); const q = c.getContext('2d'); q.fillStyle = col; q.fill(path, rule);
  q.globalCompositeOperation = 'destination-out'; q.translate(-L[0] * d * S, -L[1] * d * S); q.fill(path, rule);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.filter = `blur(${S * .012}px)`; g.drawImage(c, 0, 0); g.restore();
}
function drawWoman(S, ox, oy, opt = {}) {
  const L = opt.light || [-.9, -.35], wind = opt.wind ?? 1, suit = opt.suit || '#2fb7b0', tailMix = opt.tail || 0;
  const HS = 1.36; const ly = mk(); const g = ly.getContext('2d'); const top = oy - 8 * S, HX = ox, HY = top + (1.05 - .53 * HS) * S;
  const B = (x, y) => [ox + x * S, top + y * S], H_ = (x, y) => [HX + x * S * HS, HY + y * S * HS], SH = S * HS;
  const HC = { base: '#eab552', shade: '#b97f2e', deep: '#8a5a22', hi: '#ffe49a' };
  // ── 後面那大片頭髮（被風往右吹）──
  // 髮片＝沿曲線的長條，根部寬、尾端尖，邊緣帶一點波浪
  const ribbon = (pts, w0) => { const C = cr(pts.map(p => [...p, 0]), 14), up = [], dn = []; C.forEach(([x, y], i) => { const [x2, y2] = C[Math.min(C.length - 1, i + 1)], [x1, y1] = C[Math.max(0, i - 1)]; let nx = -(y2 - y1), ny = x2 - x1; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; const u = i / (C.length - 1), w = w0 * (1 - u) ** .7 * (1 + .18 * Math.sin(u * 9)); up.push(H_(x + nx * w, y + ny * w)); dn.push(H_(x - nx * w, y - ny * w)); }); const p = new Path2D(); up.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); dn.reverse().forEach(q => p.lineTo(...q)); p.closePath(); return { p, C }; };
  const hl = mk(); const h = hl.getContext('2d');
  const locks = [];
  for (let k = 0; k < 13; k++) {
    const u = k / 12, sx0 = lerp(-.05, .42, u), sy0 = lerp(-.5, .45, u), wv = RR(-.15, .15);
    const len = RR(.8, 1.3);
    const hr = opt.hairRot || 0, RT = ([dx, dy]) => [sx0 + dx * Math.cos(hr) - dy * Math.sin(hr), sy0 + dx * Math.sin(hr) + dy * Math.cos(hr)];
    locks.push(ribbon([[0, 0], [.45 + wind * .2, .05 + wv], [(.9 + wind * .45) * len, .25 - wv + u * .3], [(1.35 + wind * .6) * len, .45 + u * .6 + wv]].map(RT), RR(.14, .22)));
  }
  locks.forEach(({ p }, k) => { h.fillStyle = k % 3 === 0 ? HC.shade : HC.base; h.fill(p); });
  const hairAll = new Path2D(); locks.forEach(({ p }) => hairAll.addPath(p));
  celShade(h, hairAll, SH, L, HC.shade, .05);
  h.lineCap = 'round';
  locks.forEach(({ C }, k) => { h.strokeStyle = k % 2 ? HC.hi : HC.deep; h.globalAlpha = .55; h.lineWidth = SH * .012; h.beginPath(); C.slice(2, -3).forEach(([x, y], i) => i ? h.lineTo(...H_(x, y + .02)) : h.moveTo(...H_(x, y + .02))); h.stroke(); });
  h.globalAlpha = 1;
  g.drawImage(hl, 0, 0);
  // ── 身體 ──
  const body = closedPath(BODY, S, ox, top); closedPath(ARMHOLE, S, ox, top, body);
  const bl = mk(); const b = bl.getContext('2d');
  if (opt.mermaid) { b.save(); b.beginPath(); b.rect(0, 0, W, top + 4.5 * S); b.clip(); }
  b.fillStyle = SK.base; b.fill(body, 'evenodd');
  celShade(b, body, S, L, SK.shade, .1, 'evenodd');
  rimHi(b, body, S, L, SK.hi, .03, 'evenodd', .7);
  // 固定的卡通陰影：下巴下方、鎖骨、胸下、肚臍、膝蓋、大腿內側
  b.save(); b.globalCompositeOperation = 'source-atop'; b.fillStyle = SK.shade;
  b.beginPath(); b.ellipse(...B(0, 1.08), .2 * S, .14 * S, 0, 0, 7); b.fill();
  b.strokeStyle = SK.shade; b.lineCap = 'round'; b.lineWidth = S * .02;
  b.beginPath(); b.moveTo(...B(-.42, 1.55)); b.quadraticCurveTo(...B(-.22, 1.5), ...B(-.08, 1.6)); b.moveTo(...B(.4, 1.54)); b.quadraticCurveTo(...B(.2, 1.5), ...B(.07, 1.6)); b.stroke();
  b.globalAlpha = .55; b.beginPath(); b.ellipse(...B(.02, 3.3), .018 * S, .04 * S, 0, 0, 7); b.fill();
  b.lineWidth = S * .014; b.beginPath(); b.moveTo(...B(-.06, 2.75)); b.quadraticCurveTo(...B(.0, 3.0), ...B(-.03, 3.15)); b.stroke();
  b.globalAlpha = .45; b.lineWidth = S * .018; for (const [x, y] of [[-.3, 5.8]]) { b.beginPath(); b.arc(...B(x, y), S * .06, .3, 2.6); b.stroke(); }
  b.globalAlpha = .6; b.beginPath(); b.moveTo(...B(-.02, 4.4)); b.quadraticCurveTo(...B(-.08, 4.9), ...B(-.12, 5.3)); b.lineTo(...B(-.04, 5.3)); b.quadraticCurveTo(...B(0, 4.9), ...B(.04, 4.45)); b.fill();
  b.restore();
  if (opt.mermaid) b.restore();
  if (!opt.mermaid) {   // 交叉的右腿：先在後面那條腿上投一點影子
    const leg = closedPath(LEG_R, S, ox, top);
    b.save(); b.globalCompositeOperation = 'source-atop'; b.fillStyle = SK.shade; b.filter = `blur(${S * .02}px)`; b.translate(-S * .05, S * .02); b.fill(leg); b.restore();
    b.fillStyle = SK.base; b.fill(leg); celShade(b, leg, S, L, SK.shade, .09); rimHi(b, leg, S, L, SK.hi, .03);
    b.save(); b.globalCompositeOperation = 'source-atop'; b.strokeStyle = SK.shade; b.globalAlpha = .5; b.lineWidth = S * .018; b.beginPath(); b.arc(...B(.08, 5.82), S * .06, .2, 2.4); b.stroke(); b.restore();
  } else {               // 魚尾：漸層＋鱗片＋尾鰭條紋
    const tail = closedPath(TAIL, S, ox, top);
    const tg = b.createLinearGradient(0, top + 3.8 * S, 0, top + 8.4 * S); tg.addColorStop(0, '#46d0c0'); tg.addColorStop(.6, '#1f9fb0'); tg.addColorStop(1, '#5a7fd8');
    b.fillStyle = tg; b.fill(tail);
    b.save(); b.clip(tail); b.strokeStyle = 'rgba(210,255,250,.45)'; b.lineWidth = S * .014;
    for (let yy = 4.0; yy < 7.2; yy += .16) for (let xx = -.9; xx < .9; xx += .16) { const [X1, Y1] = B(xx + ((yy * 6.25 | 0) % 2) * .08, yy); b.beginPath(); b.arc(X1, Y1, S * .08, .25, Math.PI - .25); b.stroke(); }
    b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = S * .012; for (let k = -5; k <= 5; k++) { if (!k) continue; b.beginPath(); b.moveTo(...B(k * .02, 7.3)); b.quadraticCurveTo(...B(k * .07, 7.8), ...B(k * .16, 8.3)); b.stroke(); }
    b.restore(); celShade(b, tail, S, L, 'rgba(10,60,90,.55)', .1); rimHi(b, tail, S, L, '#c8fff6', .03);
    b.save(); b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 40; k++) { const [X1, Y1] = B(RR(-.6, .6), RR(3.85, 4.05)); b.beginPath(); b.arc(X1, Y1, S * RR(.008, .02), 0, 7); b.fill(); } b.restore();
  }
  // 右手（自然垂下或揮手）
  const arm = closedPath(opt.waveArm ? ARM_WAVE : ARM_R, S, ox, top); b.fillStyle = SK.base; b.fill(arm); celShade(b, arm, S, L, SK.shade, .06); rimHi(b, arm, S, L, SK.hi, .025);
  // ── 泳裝 ──
  const sl = mk(); const s = sl.getContext('2d');
  const cupL = new Path2D(), cupR = new Path2D(), bottom = new Path2D();
  const cup = (p, a, b2, c) => { p.moveTo(...B(...a)); p.quadraticCurveTo(...B((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2 + .13), ...B(...b2)); p.quadraticCurveTo(...B((b2[0] + c[0]) / 2 + .06, (b2[1] + c[1]) / 2), ...B(...c)); p.quadraticCurveTo(...B((a[0] + c[0]) / 2 - .08, (a[1] + c[1]) / 2), ...B(...a)); };
  cup(cupL, [-.52, 2.34], [-.04, 2.4], [-.27, 1.86]); cup(cupR, [.03, 2.4], [.52, 2.32], [.28, 1.86]);
  bottom.moveTo(...B(-.67, 3.8)); bottom.quadraticCurveTo(...B(.05, 3.98), ...B(.75, 3.82)); bottom.quadraticCurveTo(...B(.42, 4.04), ...B(.05, 4.36)); bottom.quadraticCurveTo(...B(-.32, 4.04), ...B(-.67, 3.8));
  // 胸下陰影先畫（在泳裝底下）
  b.save(); b.globalCompositeOperation = 'source-atop'; b.fillStyle = SK.shade; b.globalAlpha = .8; b.translate(0, .07 * S); b.fill(cupL); b.fill(cupR); b.restore();
  for (const p of (opt.mermaid ? [cupL, cupR] : [cupL, cupR, bottom])) { s.fillStyle = suit; s.fill(p); }
  const all = new Path2D(); [cupL, cupR, bottom].forEach(p => all.addPath(p));
  celShade(s, all, S, L, mix(suit, '#06343a', .45), .05);
  s.save(); s.globalCompositeOperation = 'source-atop'; s.fillStyle = 'rgba(255,255,255,.55)'; s.filter = `blur(${S * .01}px)`;
  for (const [x, y] of [[-.34, 2.08], [.14, 2.08]]) { s.beginPath(); s.ellipse(...B(x, y), .07 * S, .035 * S, -.5, 0, 7); s.fill(); }
  s.beginPath(); s.ellipse(...B(-.3, 3.88), .1 * S, .025 * S, .15, 0, 7); s.fill(); s.restore();
  s.strokeStyle = mix(suit, '#06343a', .3); s.lineWidth = S * .022; s.lineCap = 'round';
  s.beginPath(); s.moveTo(...B(-.27, 1.88)); s.lineTo(...B(-.12, 1.28)); s.moveTo(...B(.28, 1.88)); s.lineTo(...B(.13, 1.28)); s.moveTo(...B(-.52, 2.33)); s.lineTo(...B(-.62, 2.31)); s.moveTo(...B(.52, 2.31)); s.lineTo(...B(.6, 2.29)); s.moveTo(...B(-.04, 2.33)); s.lineTo(...B(.03, 2.33)); s.moveTo(...B(-.67, 3.8)); s.lineTo(...B(-.72, 3.78)); s.moveTo(...B(.75, 3.82)); s.lineTo(...B(.79, 3.8)); s.stroke();
  b.drawImage(sl, 0, 0);
  // 魚尾殘留（變身用）
  if (tailMix > 0) {
    const tc = mk(); const t = tc.getContext('2d');
    for (let i = 0; i < 1800; i++) { const y = RR(4.4, 8), x = RR(-.6, .6); const [X1, Y1] = B(x, y); const a = cl((y - 4.4) / 1.4) * tailMix; t.strokeStyle = `rgba(${RR(40, 110) | 0},${RR(190, 240) | 0},${RR(200, 230) | 0},${a * RR(.5, 1)})`; t.lineWidth = S * .014; t.beginPath(); t.arc(X1, Y1, S * .05, .2, Math.PI - .2); t.stroke(); }
    b.save(); b.globalCompositeOperation = 'source-atop'; b.drawImage(tc, 0, 0); b.restore();
  }
  g.drawImage(bl, 0, 0);
  // ── 頭 ──
  const head = closedPath(HEAD, SH, HX, HY);
  const hd = mk(); const d = hd.getContext('2d'); d.fillStyle = SK.base; d.fill(head); celShade(d, head, SH, L, SK.shade, .06); rimHi(d, head, SH, L, SK.hi, .025);
  d.save(); d.globalCompositeOperation = 'source-atop';
  // 腮紅
  d.fillStyle = 'rgba(240,110,110,.28)'; d.filter = `blur(${SH * .03}px)`; for (const x of [-.2, .2]) { d.beginPath(); d.ellipse(...H_(x, .2), .08 * SH, .045 * SH, 0, 0, 7); d.fill(); } d.filter = 'none';
  // 眼睛：眼白、虹膜、瞳孔、高光、睫毛
  for (const sd of [-1, 1]) {
    const ex = sd * .15, ey = .05, HE = (x, y) => H_(ex + (x - ex) * 1.4, ey + (y - ey) * 1.4);
    const eye = new Path2D(); eye.moveTo(...HE(ex - .085, ey)); eye.quadraticCurveTo(...HE(ex - .01, ey - .075), ...HE(ex + .085, ey - .005)); eye.quadraticCurveTo(...HE(ex, ey + .05), ...HE(ex - .085, ey));
    d.fillStyle = '#fffaf4'; d.fill(eye);
    d.save(); d.clip(eye); d.fillStyle = '#3f8f6e'; d.beginPath(); d.arc(...HE(ex + .005, ey - .005), .042 * SH * 1.4, 0, 7); d.fill(); d.fillStyle = '#16231d'; d.beginPath(); d.arc(...HE(ex + .005, ey - .005), .02 * SH * 1.4, 0, 7); d.fill();
    d.fillStyle = '#fff'; d.beginPath(); d.arc(...HE(ex - .012, ey - .02), .015 * SH, 0, 7); d.fill(); d.restore();
    d.strokeStyle = '#2a1610'; d.lineCap = 'round'; d.lineWidth = SH * .016; d.beginPath(); d.moveTo(...HE(ex - .09, ey + .005)); d.quadraticCurveTo(...HE(ex - .01, ey - .085), ...HE(ex + .095, ey - .01)); d.stroke();
    d.lineWidth = SH * .016; const oc = sd < 0 ? ex - .088 : ex + .09; d.beginPath(); d.moveTo(...HE(oc, ey - .012)); d.quadraticCurveTo(...HE(oc + sd * .025, ey - .03), ...HE(oc + sd * .04, ey - .06)); d.stroke();
    // 眉毛
    d.strokeStyle = '#8a5a2a'; d.lineWidth = SH * .016; d.beginPath(); d.moveTo(...H_(ex - sd * .09, ey - .13)); d.quadraticCurveTo(...H_(ex + sd * .01, ey - .19), ...H_(ex + sd * .1, ey - .15)); d.stroke();
  }
  // 鼻子、嘴
  d.strokeStyle = SK.deep; d.lineWidth = SH * .012; d.beginPath(); d.moveTo(...H_(.02, .1)); d.quadraticCurveTo(...H_(.045, .2), ...H_(.0, .225)); d.stroke();
  d.fillStyle = '#d9576a'; d.beginPath(); d.moveTo(...H_(-.085, .315)); d.quadraticCurveTo(...H_(0, .29), ...H_(.085, .315)); d.quadraticCurveTo(...H_(0, .4), ...H_(-.085, .315)); d.fill();
  d.fillStyle = '#fff'; d.beginPath(); d.moveTo(...H_(-.06, .318)); d.quadraticCurveTo(...H_(0, .31), ...H_(.06, .318)); d.quadraticCurveTo(...H_(0, .345), ...H_(-.06, .318)); d.fill();
  d.fillStyle = 'rgba(255,255,255,.5)'; d.beginPath(); d.ellipse(...H_(.02, .37), .025 * SH, .008 * SH, 0, 0, 7); d.fill();
  d.restore();
  g.drawImage(hd, 0, 0);
  // ── 前面的頭髮：瀏海＋從左側垂下的一束（蓋在肩膀上）──
  const fringe = closedPath([[-.42, .35], [-.47, -.1], [-.38, -.5], [-.05, -.66], [.32, -.6], [.5, -.35], [.52, .05], [.47, .45], [.38, .2], [.3, -.15], [.12, -.33], [-.08, -.3], [-.24, -.2], [-.32, .0], [-.36, .35]], SH, HX, HY);
  const lock = closedPath([[-.38, -.05], [-.48, .3], [-.52, .7], [-.6, 1.05], [-.56, 1.35], [-.46, 1.55], [-.44, 1.3], [-.36, 1.0], [-.32, .55], [-.3, .2]], SH, HX, HY);
  const fl = mk(); const f = fl.getContext('2d'); f.fillStyle = HC.base; f.fill(fringe); f.fill(lock);
  const both = new Path2D(); both.addPath(fringe); both.addPath(lock); celShade(f, both, SH, L, HC.shade, .06); rimHi(f, both, SH, L, HC.hi, .03);
  f.save(); f.clip(both); f.lineCap = 'round'; for (let i = 0; i < 40; i++) { f.strokeStyle = R() < .5 ? HC.shade : HC.hi; f.globalAlpha = RR(.4, .8); f.lineWidth = S * RR(.006, .012); const x0 = RR(-.35, .45); f.beginPath(); f.moveTo(...H_(x0 * .4, -.55)); f.quadraticCurveTo(...H_(x0, -.4), ...H_(x0 * 1.15 + (x0 < -.25 ? -.1 : .05), RR(-.1, x0 < -.25 ? 1.7 : .4))); f.stroke(); } f.restore();
  g.drawImage(fl, 0, 0);
  // 太陽眼鏡架在頭上（參考二）
  g.save(); g.strokeStyle = '#d23b3b'; g.lineWidth = SH * .022; for (const sd of [-1, 1]) { g.fillStyle = 'rgba(40,120,140,.85)'; g.beginPath(); g.ellipse(...H_(sd * .13, -.42), .1 * SH, .055 * SH, sd * .08, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(...H_(-.03, -.43)); g.lineTo(...H_(.03, -.43)); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(...H_(sd * .13 - .03, -.44), .025 * SH, .012 * SH, -.4, 0, 7); g.fill(); } g.restore();
  // ── 夕陽在身上的暖色邊光（跟背景同一個光）──
  const sil = mk(); const q = sil.getContext('2d'); q.drawImage(ly, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffd59a'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out'; q.drawImage(ly, -L[0] * S * .02, -L[1] * S * .02);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .7; g.drawImage(sil, 0, 0); g.restore();
  return ly;
}
// 椰子樹：葉子是實心的長葉片＋鋸齒
function palm(g, x, y, h, lean, col = '#3a2a1c', leaf = '#2f5a3a') {
  g.save(); g.lineCap = 'round';
  const tx = x + lean * h, ty = y - h;
  for (let i = 0; i < 40; i++) { const u = i / 40, u2 = (i + 1) / 40; g.strokeStyle = i % 3 ? col : mix(col, '#000000', .3); g.lineWidth = h * lerp(.06, .032, u); g.beginPath(); g.moveTo(lerp(x, tx, u) + Math.sin(u * 3) * h * .06, lerp(y, ty, u)); g.lineTo(lerp(x, tx, u2) + Math.sin(u2 * 3) * h * .06, lerp(y, ty, u2)); g.stroke(); }
  const cx = tx + Math.sin(3) * h * .06;
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k - 4) * .45 + RR(-.1, .1), len = h * RR(.45, .62), droop = h * RR(.2, .35);
    const ex = cx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .45 + droop, mx = cx + Math.cos(a) * len * .55, my = ty + Math.sin(a) * len * .5 - h * .08;
    const Q = u => [(1 - u) ** 2 * cx + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) ** 2 * ty + 2 * (1 - u) * u * my + u * u * ey];
    const up = [], dn = [];
    for (let j = 0; j <= 24; j++) { const u = j / 24, [px, py] = Q(u), [qx, qy] = Q(Math.min(1, u + .01)); const nx = -(qy - py), ny = qx - px, nl = Math.hypot(nx, ny) || 1; const w = h * .075 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (j % 2 ? .55 : 1); up.push([px + nx / nl * w, py + ny / nl * w]); dn.push([px - nx / nl * w * .8, py - ny / nl * w * .8]); }
    g.fillStyle = k % 2 ? leaf : mix(leaf, '#000000', .25); g.beginPath(); up.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); dn.reverse().forEach(p => g.lineTo(...p)); g.fill();
  }
  g.fillStyle = '#4a3320'; for (const [dx, dy] of [[-8, 6], [8, 8], [0, 14]]) { g.beginPath(); g.arc(cx + dx * h / 300, ty + dy * h / 300 + h * .02, h * .028, 0, 7); g.fill(); }
  g.restore();
}
function birds(g, list) { g.save(); g.strokeStyle = '#4a3a44'; g.lineCap = 'round'; for (const [x, y, s] of list) { g.lineWidth = s * .12; g.beginPath(); g.moveTo(x - s, y - s * .2); g.quadraticCurveTo(x - s * .5, y - s * .55, x, y); g.quadraticCurveTo(x + s * .5, y - s * .55, x + s, y - s * .2); g.stroke(); } g.restore(); }
// 影子＋濕沙倒影
function groundFx(g, fig, oy, S, opt = {}) {
  // 倒影：上下翻轉、往下壓扁、模糊、淡
  g.save(); g.globalAlpha = opt.refl ?? .35; g.filter = `blur(${S * .02}px)`;
  g.translate(0, oy * 2); g.scale(1, -1); g.drawImage(fig, 0, 0); g.restore();
  // 長影子：往右前方斜躺
  const sh = mk(); const s = sh.getContext('2d'); s.drawImage(fig, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#2a1a14'; s.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = opt.shadow ?? .45; g.filter = `blur(${S * .04}px)`; g.setTransform(1, 0, opt.skew ?? -1.6, -(opt.flat ?? .28), 0, oy * (1 + (opt.flat ?? .28))); g.translate(-(opt.skew ?? -1.6) * 0, 0);
  g.drawImage(sh, 0, 0); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
}

/* ───────── Awaluz7（固定 IP，用 awaluz7.js） ───────── */
function aw7Img(o) {
  return new Promise(res => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="900" viewBox="-400 -380 800 900">${awaluz7(Object.assign({ x: 0, y: 0, s: 1 }, o))}</svg>`;
    const im = new Image(); im.onload = () => res(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
// 卡通角色放進寫實場景：加暖色輪廓光＋整體壓暗一點
function placeAw(g, im, cx, foot, h, opt = {}) {
  const w = h * 800 / 900, x = cx - w / 2, y = foot - h * 740 / 900; opt.shadowY = opt.shadowY && foot - h * .1;
  const c = mk(); const q = c.getContext('2d'); q.drawImage(im, x, y, w, h);
  const sh = mk(); const s = sh.getContext('2d'); s.drawImage(c, 0, 0);
  s.globalCompositeOperation = 'source-atop';
  const gr = s.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,190,120,.22)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,30,70,.32)');
  s.fillStyle = gr; s.fillRect(0, 0, W, H);
  // 輪廓光
  const rim = mk(); const r = rim.getContext('2d'); r.drawImage(c, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#ffe0b0'; r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'destination-out'; r.drawImage(c, h * .018, h * .008);
  s.globalCompositeOperation = 'lighter'; s.filter = 'blur(1.5px)'; s.globalAlpha = .8; s.drawImage(rim, 0, 0);
  if (opt.shadowY) { g.save(); g.fillStyle = 'rgba(40,25,18,.45)'; g.filter = `blur(${h * .03}px)`; g.beginPath(); g.ellipse(cx + h * .1, opt.shadowY, w * .42, h * .05, 0, 0, 7); g.fill(); g.restore(); }
  if (opt.refl) { g.save(); g.globalAlpha = opt.refl; g.filter = `blur(${h * .01}px)`; g.translate(0, opt.shadowY * 2); g.scale(1, -1); g.drawImage(sh, 0, 0); g.restore(); }
  g.drawImage(sh, 0, 0);
}

/* ───────── 收尾：泛光＋調色＋顆粒＋暗角 ───────── */
function post(g, opt = {}) {
  const b = mk(W / 4, H / 4); const q = b.getContext('2d'); q.filter = 'blur(10px) brightness(1.1)'; q.drawImage(C, 0, 0, W / 4, H / 4);
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = opt.bloom ?? .35; g.drawImage(b, 0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = opt.grade || 'rgba(255,170,100,.35)'; g.fillRect(0, 0, W, H); g.restore();
  const v = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,15,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const n = g.getImageData(0, 0, W, H), d = n.data; for (let i = 0; i < d.length; i += 4) { const k = (Math.random() - .5) * 14; d[i] += k; d[i + 1] += k; d[i + 2] += k; } g.putImageData(n, 0, 0);
}

