<!doctype html>
<html><head><meta charset="utf-8">
<!-- 範本：python3 build_lv01_video.py → lv01_video.html（底圖筆觸取自分鏡頁 lv01_2.html 的「夜空…坐墊」段，分鏡跟影片共用同一份畫法）
     〈CalmQuest LV01 2.0〉睡前呼吸 4-7-8｜每吐一口點亮一顆星 —— 影片頁（2026-11-27）
     ?ver=main|long|short&lang=zh|en；window.TOTAL、window.setFrame(t)、window.CAPS、window.CUES（給配樂：每口氣起點、星星完成、圖示飄走、極光、流星）
       main  16:9 約 3:36：開場 31 秒 → 章魚座 8 口（每口 19 秒＝吸4停7吐8）→ 極光 → 片尾
       long  16:9 約 9:53：開場 → 章魚座 → 流星＋休息 → 海龜座 → 流星＋休息 → 鯨魚座 → 極光 → 30 秒沒有口令 → 片尾
       short 9:16 60 秒：鉤子 → 完整第 1 口 → 其餘 7 顆快轉 → 極光 → 號召
     做法：底圖、每顆星、每條連線、星座輪廓、雲、極光各自先畫在離屏畫布；每格只合成＋鏡頭裁切＋SVG 疊層（HUD、泡泡、筆刷、字幕）。 -->
<style>html,body{margin:0;background:#000;overflow:hidden}canvas,svg{display:block;position:absolute;left:0;top:0}</style>
<script src="../品牌/角色標準/awaluz7.js"></script>
</head><body>
<canvas id="C"></canvas>
<svg id="ov" xmlns="http://www.w3.org/2000/svg"></svg>
<script>
(async () => {
const Q = new URLSearchParams(location.search), VER = Q.get('ver') || 'main', EN = Q.get('lang') === 'en', SHORT = VER === 'short';
const W = SHORT ? 1080 : 1920, H = SHORT ? 1920 : 1080;
document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
const CV = document.getElementById('C'); CV.width = W; CV.height = H; const MC = CV.getContext('2d');
{ const ov = document.getElementById('ov'); ov.setAttribute('width', W); ov.setAttribute('height', H); ov.setAttribute('viewBox', `0 0 ${W} ${H}`); }
const SC = 1.6, mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w * SC; cv.height = h * SC; return cv; };
const WV = mk(2400, 1350); let c = WV.getContext('2d'); c.setTransform(SC, 0, 0, SC, 240 * SC, 270 * SC);
let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const LIGHT = [1280, 220];
const nz = (x, y) => .5 + .25 * Math.sin(x * .011 + y * .007) + .15 * Math.sin(x * .027 - y * .019 + 2) + .1 * Math.sin(x * .061 + y * .043);
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${Math.max(0, Math.min(100, l))}%,${a})`;
function brush(x, y, col, L, w, ang, bend = .3) { const ctx = c;
  const [h, s, l] = col, dx = Math.cos(ang) * L / 2, dy = Math.sin(ang) * L / 2, b = (R() - .4) * L * bend;
  const lx = LIGHT[0] - x, ly = LIGHT[1] - y, ln = Math.hypot(lx, ly) || 1, ox = lx / ln * w * .28, oy = ly / ln * w * .28;
  const path = (sx, sy) => { ctx.beginPath(); ctx.moveTo(x - dx + sx, y - dy + sy); ctx.quadraticCurveTo(x - Math.sin(ang) * b + sx, y + Math.cos(ang) * b + sy, x + dx + sx, y + dy + sy) };
  ctx.lineCap = 'round';
  ctx.strokeStyle = hsl(h, s, l - 12, .7); ctx.lineWidth = w * .9; path(-ox, -oy); ctx.stroke();
  ctx.strokeStyle = hsl(h, s, l, .95); ctx.lineWidth = w; path(0, 0); ctx.stroke();
  ctx.strokeStyle = hsl(h - 4, s - 5, l + 11, .75); ctx.lineWidth = w * .3; path(ox * 1.3, oy * 1.3); ctx.stroke();
}
const jit = ([h, s, l], dh = 6, dl = 8) => [h + (R() - .5) * dh, s + (R() - .5) * 10, l + (R() - .5) * dl];
function region(n, pick, col, size, ang, dens = 1, bend, lenK = 2.6) {
  for (let i = 0; i < n; i++) { const p = pick(); if (!p) continue; const [x, y] = p;
    if (R() > Math.min(1, dens * (.35 + nz(x, y) * .9))) continue;
    const sz = size(x, y) * (.5 + nz(x * 1.7, y * 1.3) * .9) * (.6 + R() * .8) * (R() < .05 ? 1.8 : 1);
    brush(x, y, jit(col(x, y)), sz * lenK, sz, ang(x, y), bend); }
}
const H0 = 1080, HOR = 760;
{ const W = 1920, H = H0;   // 底圖段落沿用分鏡頁的座標
/*__BASE__*/
}
const ROOF = 820;
// ── 星座（世界座標）──
const DX = SHORT ? -250 : 0;
const CONS = [
  { zh: '章魚座', en: 'Octopus', ST: [[1180, 150], [1060, 250], [1300, 250], [980, 430], [1110, 480], [1250, 480], [1380, 430], [1180, 320]].map(([x, y]) => [x + DX, y]),
    LINES: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [7, 1], [7, 2]],
    outline(ctx, ST) { ctx.beginPath(); ctx.moveTo(ST[1][0], ST[1][1] + 20); ctx.bezierCurveTo(ST[1][0] - 60, ST[0][1] - 70, ST[2][0] + 60, ST[0][1] - 70, ST[2][0], ST[2][1] + 20); ctx.stroke();
      [[3, -1], [4, -1], [5, 1], [6, 1]].forEach(([i, s2]) => { const [x, y] = ST[i]; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + s2 * 10, y + 70, x - s2 * 70, y + 90, x - s2 * 60, y + 45); ctx.bezierCurveTo(x - s2 * 55, y + 20, x - s2 * 30, y + 25, x - s2 * 34, y + 45); ctx.stroke(); });
      ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ST[1][0] - 10, ST[7][1]); ctx.quadraticCurveTo(ST[7][0], ST[7][1] + 26, ST[2][0] + 10, ST[7][1]); ctx.stroke(); ctx.restore(); } },
  { zh: '海龜座', en: 'Sea Turtle', ST: [[300, 120], [300, 190], [195, 255], [405, 255], [300, 330], [300, 400], [150, 180], [450, 180]],
    LINES: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [2, 6], [3, 7]],
    outline(ctx, ST) { ctx.beginPath(); ctx.ellipse(300, 262, 125, 92, 0, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.arc(300, 112, 30, 0, 6.283); ctx.stroke();
      [[150, 180, -1], [450, 180, 1]].forEach(([x, y, s2]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - s2 * 30, y - 40, x - s2 * 70, y - 20); ctx.stroke(); }); } },
  { zh: '鯨魚座', en: 'Whale', ST: [[1700, 160], [1760, 230], [1850, 250], [1950, 245], [2050, 280], [1990, 345], [1870, 345], [2060, 160]],
    LINES: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [4, 7]],
    outline(ctx, ST) { ctx.beginPath(); ctx.moveTo(1760, 230); ctx.bezierCurveTo(1820, 190, 2010, 190, 2080, 290); ctx.bezierCurveTo(2060, 370, 1870, 380, 1760, 230); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1700, 160); ctx.quadraticCurveTo(1690, 230, 1760, 230); ctx.quadraticCurveTo(1660, 250, 1640, 200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2060, 160); ctx.quadraticCurveTo(2040, 120, 2075, 100); ctx.stroke(); } },
];
// 每顆星、每條線、每個輪廓各自一張離屏畫布（世界座標同底圖，直接疊）
function layer(paint) { const cv = mk(2400, 1350), ctx = cv.getContext('2d'); ctx.setTransform(SC, 0, 0, SC, 240 * SC, 270 * SC); const keep = c; c = ctx; paint(ctx); c = keep; return cv; }
function starPaint(x, y, k) { const gl = c.createRadialGradient(x, y, 0, x, y, 60 * k); gl.addColorStop(0, 'rgba(255,236,170,.55)'); gl.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, 60 * k, 0, 7); c.fill();
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, r = R() * 10 * k; brush(x + Math.cos(a) * r, y + Math.sin(a) * r, jit([48, 90, 84], 6, 8), 12 * k, 8 * k, a, .1); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + R() * .1, L = (i % 2 ? 14 : 26) * k; brush(x + Math.cos(a) * (14 + L / 2) * k, y + Math.sin(a) * (14 + L / 2) * k, jit([46, 85, 78], 4, 6), L, 5 * k, a, .05); } }
const ncons = VER === 'long' ? 3 : 1;
for (let ci = 0; ci < ncons; ci++) { const C = CONS[ci];
  C.starL = C.ST.map(([x, y], i) => layer(() => starPaint(x, y, i === C.ST.length - 1 && ci === 0 ? 1.25 : 1)));
  C.lineL = C.LINES.map(([a, b]) => layer(() => { const [x1, y1] = C.ST[a], [x2, y2] = C.ST[b], d = Math.hypot(x2 - x1, y2 - y1), n = d / 14;
    for (let k = 0; k < n; k++) { const u = k / n, bow = Math.sin(u * Math.PI) * 18 * (ci === 0 && (a === 1 || a === 2) ? -1 : 1); brush(x1 + (x2 - x1) * u + (y2 - y1) / d * bow, y1 + (y2 - y1) * u - (x2 - x1) / d * bow, jit([44, 80, 70], 4, 6), 14, 4, Math.atan2(y2 - y1, x2 - x1), .05); } }));
  C.outL = layer(ctx => { ctx.strokeStyle = 'rgba(255,226,150,.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([2, 11]); C.outline(ctx, C.ST); });
  C.cx = C.ST.reduce((a, p) => a + p[0], 0) / 8; C.cy = C.ST.reduce((a, p) => a + p[1], 0) / 8; }
const CLOUD = layer(() => { const cx = 0, cy = 0, cw = 230; const inside = (x, y) => [[0, 0, 1], [-cw * .4, cw * .08, .7], [cw * .42, cw * .06, .7]].some(([bx, by, k]) => ((x - cx - bx) / (cw * .5 * k)) ** 2 + ((y - cy - by) / (cw * .2 * k)) ** 2 < 1);
  region(1500, () => { const x = cx + (R() - .5) * cw * 1.8, y = cy + (R() - .5) * cw * .6; return inside(x, y) ? [x, y] : null }, (x, y) => [262, 18, 40 + (cy - y) * .06], () => 6, () => (R() - .5) * .3, 1.6, .4, 3.2); });
const AUR = layer(ctx => { ctx.globalAlpha = .16; for (let r2 = 0; r2 < 3; r2++) { const base = x => -170 + r2 * 70 + 70 * Math.sin(x * .0035 + r2 * 1.9) + 30 * Math.sin(x * .011 + r2), Hh = 190 - r2 * 30;
  region(2600, () => { const x = -240 + R() * 2400, t = R() ** 1.6; return [x, base(x) + t * Hh] }, (x, y) => { const t = (y - base(x)) / Hh; return [285 - t * 120, 55, 50 + t * 12] }, () => 5, () => Math.PI / 2 + (R() - .5) * .12, 1.6, .2, 5); } });
// ── 時間軸（秒）──
const BR = 19, INTRO = 31;
const PLAN = [];   // 每個星座段落：{ci, s}
let TOTAL, FIN, ENDC, QUIET = null;
if (VER === 'main') { PLAN.push({ ci: 0, s: INTRO }); FIN = INTRO + 8 * BR; ENDC = FIN + 15; TOTAL = ENDC + 18; }
else if (VER === 'long') { let s = INTRO; for (let ci = 0; ci < 3; ci++) { PLAN.push({ ci, s }); s += 8 * BR + (ci < 2 ? 20 : 0); } FIN = INTRO + 24 * BR + 40; QUIET = [FIN + 15, FIN + 45]; ENDC = FIN + 45; TOTAL = ENDC + 18; }
else { PLAN.push({ ci: 0, s: 8 }); FIN = 33; ENDC = 44; TOTAL = 60; }
window.TOTAL = TOTAL;
// 星星完成時間（ci, k）：main/long＝每口吐氣結束；short＝第 1 口照常、其餘 27–33 秒快轉
const doneAt = (ci, k) => { const P = PLAN.find(p => p.ci === ci); if (SHORT) return k === 0 ? 8 + BR : 27 + (k - 1) * .8 + .8; return P.s + k * BR + BR; };
const outStart = (ci, k) => SHORT && k > 0 ? doneAt(ci, k) - .8 : doneAt(ci, k) - 8;
// 呼吸狀態
function breathAt(t) { for (const P of PLAN) { const n = SHORT ? 1 : 8; if (t >= P.s && t < P.s + n * BR) { const k = Math.floor((t - P.s) / BR), u = t - P.s - k * BR; return { ci: P.ci, k, u, ph: u < 4 ? 'in' : u < 11 ? 'hold' : 'out', left: u < 4 ? 4 - u : u < 11 ? 11 - u : 19 - u }; } } return null; }
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => (u = cl(u), u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2), lerp = (a, b, u) => a + (b - a) * u;
const win = (t, a, b, fi = .6, fo = .6) => cl((t - a) / fi) * cl((b - t) / fo);
// 鏡頭：回傳 { cam:[cx,cy,z], mode:'world'|'visor'|'back' }
function shotAt(t) {
  if (SHORT) {
    const K = [[0, 700, 560, 2.0], [3, 820, 540, 1.42], [8, 880, 470, 1.5], [12, 880, 300, 1.9], [19, 880, 470, 1.5], [27, 860, 470, 1.42], [33, 860, 540, 1.42], [60, 860, 560, 1.48]];
    let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [t0, ...a] = K[i], [t1, ...b2] = K[i + 1], u = ease((t - t0) / Math.min(2.5, t1 - t0));
    return { cam: a.map((v, j) => lerp(v, b2[j], u)), mode: 'world' };
  }
  if (t < 4) return { cam: [960, 560 - t * 4, 1 + t * .01], mode: 'world' };
  if (t < 9) return { cam: [660, 545, 2.3 + (t - 4) * .02], mode: 'world' };
  if (t < 23) return { cam: [960, 560, 1.0], mode: 'world' };
  if (t < 29.5) return { cam: [1120 - (t - 23) * 4, 380, 1.15], mode: 'back' };
  const B = breathAt(t);
  if (B) { const C = CONS[B.ci], [sx, sy] = C.ST[B.k], base = [C.cx, C.cy + 80, 1.2];
    if (B.ph === 'in') return { cam: [lerp(base[0], sx, .15), base[1], base[2] + B.u * .01], mode: 'visor' };
    if (B.ph === 'hold') { const u = ease((B.u - 4) / 1.5); return { cam: [lerp(base[0], sx, u), lerp(base[1], sy, u), lerp(base[2], 2.2, u)], mode: 'visor' }; }
    if (B.k % 2 === 1) return { cam: [C.cx - 60 + (B.u - 11) * 3, C.cy + 230, 1.1], mode: 'back' };
    const u = ease((B.u - 11) / 1.5); return { cam: [lerp(sx, base[0], u), lerp(sy, base[1], u), lerp(2.2, base[2], u)], mode: 'visor' }; }
  // 星座之間：流星＋鏡頭慢慢移到下一片天空
  for (let i = 0; i < PLAN.length - 1; i++) { const e = PLAN[i].s + 8 * BR, n = PLAN[i + 1].s; if (t >= e && t < n) { const A = CONS[PLAN[i].ci], Bc = CONS[PLAN[i + 1].ci], u = ease((t - e) / (n - e));
    return { cam: [lerp(A.cx, Bc.cx, u), lerp(A.cy + 160, Bc.cy + 160, u) - Math.sin(u * Math.PI) * 60, lerp(1.0, 1.0, u) - Math.sin(u * Math.PI) * .12], mode: 'world' }; } }
  if (t >= FIN) { const u = ease((t - FIN) / 6); return { cam: [lerp(VER === 'long' ? 1100 : 1180, 960, u), lerp(400, 392, u), lerp(1.2, .82, u)], mode: 'world' }; }
  return { cam: [960, 560, 1], mode: 'world' };
}
// ── 文字 ──
const TX = EN ? {
  hook: 'Mind racing at bedtime?', head: 'Your head is full of tomorrow', look: ['Look up — the sky is empty', "Let's paint a constellation"],
  card: ['Bedtime breathing 4-7-8', 'IN 4', 'Breathe in through your nose, count to 4', 'HOLD 7', 'Gently pause — no straining; shorter is fine', 'OUT 8', 'Breathe out slowly, like cooling soup', 'Go at your own comfortable pace; return to normal breathing anytime', 'You are safe. Play at your own pace.'],
  IN: 'IN 4', HOLD: 'HOLD 7', OUT: 'OUT 8', ph: { in: 'Brush dipped in gold', hold: 'Brush tip rests — light gathers', out: 'Paint the star' }, fly: 'One worry floats away', cloud: 'A cloud drifts over…',
  done: ['The constellation is done', 'Good night'], next: ['A shooting star…', "Let's paint one more — slowly"], quiet: 'Now breathe at your own pace',
  end: ['How many breaths tonight?', 'Comment your city and say good night', 'Next time, no video needed — just count 4, 7, 8', 'Next: LV02 2.0 · Paper Deep Sea'], shortMore: 'The full 8 breaths are in the long video', ui: 'AWALUZ7 · STAR PAINT'
} : {
  hook: '睡前腦袋停不下來？', head: '腦袋裡，塞滿了明天的事', look: ['抬頭看，夜空是空的', '我們來畫一個星座'],
  card: ['睡前呼吸 4-7-8', '吸 4', '用鼻子慢慢吸，數到 4', '停 7', '輕輕停住，不用力憋；停不到就停短一點', '吐 8', '嘴巴慢慢吐，像吹涼一碗湯', '照自己舒服的速度，不舒服就恢復平常呼吸', 'You are safe. Play at your own pace.'],
  IN: '吸 4', HOLD: '停 7', OUT: '吐 8', ph: { in: '筆刷蘸滿金色', hold: '筆尖輕輕停住，光慢慢聚起來', out: '畫出一顆星' }, fly: '腦袋裡的事，飄走一件', cloud: '一朵雲，飄過來了……',
  done: ['星座畫好了', '晚安'], next: ['一顆流星……', '再畫一個，慢慢來'], quiet: '接下來，用你自己的速度呼吸',
  end: ['今晚吐了幾口氣？', '留言你的城市，跟大家說一聲晚安', '下次不用看片，自己數 4、7、8', '下一集：LV02 2.0　剪紙深海'], shortMore: '完整 8 口氣在長片', ui: 'AWALUZ7 · STAR PAINT'
};
// 字幕清單（畫面字＝字幕）
const CAPS = [], CUES = { breaths: [], stars: [], flies: [], aurora: FIN, shooting: [], end: ENDC, total: TOTAL, quiet: QUIET };
const cap = (a, b, x, y = '') => CAPS.push([a, b, x, y]);
if (SHORT) { cap(0, 3, TX.hook); cap(3, 8, TX.card[0], `${TX.IN} · ${TX.HOLD} · ${TX.OUT}`); cap(8, 12, TX.ph.in); cap(12, 19, TX.ph.hold); cap(19, 27, TX.ph.out, TX.fly); cap(27, 33, TX.shortMore); cap(33, 43, TX.done[0], TX.done[1]); }
else { cap(0, 4, TX.hook); cap(4, 9, TX.head); cap(23, 29.5, TX.look[0], TX.look[1]);
  for (const P of PLAN) { const C = CONS[P.ci]; for (let k = 0; k < 8; k++) { const s = P.s + k * BR; CUES.breaths.push(s);
      if (k === 0 && P.ci === 0) { cap(s, s + 4, TX.ph.in); cap(s + 4, s + 11, TX.ph.hold); cap(s + 11, s + 19, TX.ph.out, TX.fly); }
      if (k === 4 && P.ci === 0) cap(s, s + 8, TX.cloud); }
    cap(P.s + 8 * BR - 1, P.s + 8 * BR + 6, `${EN ? C.en : C.zh}${EN ? ' — done' : '，畫好了'}`); }
  for (let i = 0; i < PLAN.length - 1; i++) { const e = PLAN[i].s + 8 * BR; cap(e + 7, e + 18, TX.next[0], TX.next[1]); CUES.shooting.push(e + 8); }
  cap(FIN + 3, FIN + 13, TX.done[0], TX.done[1]); if (QUIET) cap(QUIET[0], QUIET[0] + 8, TX.quiet); }
for (const P of PLAN) for (let k = 0; k < 8; k++) { CUES.stars.push(doneAt(P.ci, k)); if (P.ci === 0) CUES.flies.push(doneAt(P.ci, k)); }
if (SHORT) CUES.breaths.push(8);
window.CAPS = CAPS.map(([a, b, x, y]) => [a, b, y ? `${x}${EN ? ' ' : ''}${y}` : x]); window.CUES = CUES;
// ── 疊層小工具 ──
const SANS = 'PingFang TC, sans-serif', HUDC = '#8cf0ff', HUDB = 'rgba(8,30,70,.55)';
const t2 = (x, y, s, size, col = '#fff', a = 'middle', wt = 800, extra = '') => `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="${wt}" fill="${col}" text-anchor="${a}" ${extra}>${s}</text>`;
const ICONS = [
  (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="#3b2466" stroke-width="3.5"/><path d="M${x},${y - 10} V${y} H${x + 8}" stroke="#3b2466" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  (x, y) => `<rect x="${x - 19}" y="${y - 13}" width="38" height="26" rx="3" fill="#fff" stroke="#3b2466" stroke-width="3.5"/><path d="M${x - 19},${y - 13} L${x},${y + 2} L${x + 19},${y - 13}" stroke="#3b2466" stroke-width="3.5" fill="none"/>`,
  (x, y) => `<rect x="${x - 12}" y="${y - 19}" width="24" height="38" rx="5" fill="#fff" stroke="#3b2466" stroke-width="3.5"/><circle cx="${x}" cy="${y + 12}" r="2.5" fill="#3b2466"/><circle cx="${x + 9}" cy="${y - 16}" r="6" fill="#e8402f"/>`,
  (x, y) => `<rect x="${x - 15}" y="${y - 19}" width="30" height="38" rx="3" fill="#fff" stroke="#3b2466" stroke-width="3.5"/>${[-8, 0, 8].map(d => `<path d="M${x - 9},${y + d} h4 M${x - 1},${y + d} h11" stroke="#3b2466" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
  (x, y) => `<text x="${x}" y="${y + 15}" font-size="44" font-weight="900" fill="#7a4ab0" text-anchor="middle" font-family="sans-serif">?</text>`,
  (x, y) => `<path d="M${x - 14},${y - 12} h26 v16 a13,13 0 0 1 -26,0 Z" fill="#fff" stroke="#3b2466" stroke-width="3.5"/><path d="M${x + 12},${y - 6} a7,7 0 0 1 0,12" stroke="#3b2466" stroke-width="3.5" fill="none"/>`,
  (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="#ffd77a" stroke="#3b2466" stroke-width="3.5"/><text x="${x}" y="${y + 7}" font-size="20" font-weight="900" fill="#3b2466" text-anchor="middle" font-family="sans-serif">$</text>`,
  (x, y) => `<path d="M${x - 20},${y - 14} h40 v22 h-24 l-10,9 v-9 h-6 Z" fill="#fff" stroke="#3b2466" stroke-width="3.5" stroke-linejoin="round"/>`];
const IPOS = [[-110, -30], [-40, -50], [30, -45], [100, -25], [-95, 40], [-25, 30], [45, 35], [110, 40]], BX = 690, BY = 420;
const VO = 'M70,210 C70,74 220,40 960,40 C1700,40 1850,74 1850,210 L1850,860 C1850,1000 1770,1044 1560,1044 C1320,1044 1200,1010 1110,968 C1040,936 880,936 810,968 C720,1010 600,1044 360,1044 C150,1044 70,1000 70,860 Z';
const svgImg = inner => new Promise(res => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-350 -330 700 760" width="700" height="760">${inner}</svg>`); });
const SCR = document.createElement('canvas'); SCR.width = WV.width; SCR.height = WV.height; const SX = SCR.getContext('2d');
// ── 每一格 ──
window.setFrame = async (t) => {
  const B = breathAt(t), sh = shotAt(t), [cx, cy, z] = sh.cam;
  // 1) 合成世界（底圖→極光→連線→輪廓→星→雲）
  SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalAlpha = 1; SX.drawImage(WV, 0, 0);
  const aur = t >= FIN ? ease((t - FIN) / 3) * (.75 + .25 * Math.sin((t - FIN) * .5)) : 0; if (aur > 0) { SX.globalAlpha = Math.min(1, aur * 1.3); SX.drawImage(AUR, 0, 0); SX.globalAlpha = 1; }
  for (const P of PLAN) { const C = CONS[P.ci], lit = C.ST.map((_, k) => cl((t - outStart(P.ci, k)) / (doneAt(P.ci, k) - outStart(P.ci, k))));
    C.LINES.forEach(([a, b], i) => { const u = Math.min(lit[a], lit[b]); if (u >= 1) { const f = cl((t - Math.max(doneAt(P.ci, a), doneAt(P.ci, b))) / 1.2); if (f > 0) { SX.globalAlpha = f; SX.drawImage(C.lineL[i], 0, 0); } } });
    const allDone = doneAt(P.ci, 7); if (t > allDone) { SX.globalAlpha = cl((t - allDone) / 2); SX.drawImage(C.outL, 0, 0); }
    C.ST.forEach(([x, y], k) => { const u = lit[k]; if (u <= 0) return; SX.globalAlpha = Math.min(1, u * 1.4); const s = .3 + .7 * ease(u) + (u >= 1 ? .06 * Math.sin(t * 2 + k) * 0 : 0);
      const px = (x + 240) * SC, py = (y + 270) * SC; SX.setTransform(s, 0, 0, s, px * (1 - s), py * (1 - s)); SX.drawImage(C.starL[k], 0, 0); SX.setTransform(1, 0, 0, 1, 0, 0); });
    SX.globalAlpha = 1; }
  // 雲（章魚座第 5 口飄來，最後一口吹開）
  if (PLAN[0].ci === 0) { const s5 = SHORT ? 1e9 : PLAN[0].s + 4 * BR, s8 = SHORT ? 1e9 : PLAN[0].s + 7 * BR + 11; let x = null, a = 1;
    if (t >= s5 && t < s8) x = lerp(1720 + DX, CONS[0].ST[7][0] + 40, ease((t - s5) / (s8 - s5 - 4)));
    else if (t >= s8 && t < s8 + 10) { x = lerp(CONS[0].ST[7][0] + 40, 1900 + DX, ease((t - s8) / 8)); a = 1 - cl((t - s8 - 4) / 6); }
    if (x !== null) { SX.globalAlpha = a * cl((t - s5) / 2); SX.drawImage(CLOUD, x * SC, (CONS[0].ST[7][1] + 10) * SC); SX.globalAlpha = 1; } }
  // 世界裡的章魚（主觀／過肩時不畫）
  const sleepy = t >= (SHORT ? FIN : PLAN[0].s + 8 * BR), st = sleepy ? 'rest' : B ? (B.ph === 'hold' ? 'hold' : B.ph) : 'in', fill = !B ? .4 : B.ph === 'in' ? .3 + .7 * ease(B.u / 4) : B.ph === 'hold' ? 1 : 1 - .7 * ease((B.u - 11) / 8);
  if (sh.mode === 'world') { const img = await svgImg(window.awaluz7({ state: st, pose: 'sit', f: t * 3, fill, lively: .4 })); SX.setTransform(SC, 0, 0, SC, 240 * SC, 270 * SC); SX.drawImage(img, 640 - 150, ROOF + 92 - 326 + (B ? -3 * fill : 0), 300, 326); SX.setTransform(1, 0, 0, 1, 0, 0); }
  // 2) 鏡頭裁切
  const vw = W / z, vh = H / z; MC.drawImage(SCR, (cx - vw / 2 + 240) * SC, (cy - vh / 2 + 270) * SC, vw * SC, vh * SC, 0, 0, W, H);
  if (sh.mode === 'back') { const img = await svgImg(window.awaluz7({ view: 'back', state: st, pose: 'sit', f: t * 3, fill, lively: .4 })); MC.drawImage(img, 70, 600 - 6 * fill, 460, 500); }
  // 3) 疊層
  const CAMT = `translate(${W / 2},${H / 2}) scale(${z}) translate(${-cx},${-cy})`;
  let o = '';
  // 想法泡泡（章魚座期間；主觀不畫）
  const icDone = CONS[0].ST.map((_, k) => doneAt(0, k)), icons = 8 - icDone.filter(d => t >= d + 1.2).length;
  if (sh.mode !== 'visor' && icons + icDone.filter(d => t >= d && t < d + 1.2).length > 0 && !sleepy) {
    let bub = `<g opacity=".96"><circle cx="${BX - 80}" cy="${BY + 150}" r="9" fill="#fff8ec" stroke="#3b2466" stroke-width="3"/><circle cx="${BX - 60}" cy="${BY + 118}" r="15" fill="#fff8ec" stroke="#3b2466" stroke-width="3"/>
      <path d="M${BX - 150},${BY + 20} q-40,-70 30,-90 q30,-50 100,-30 q60,-40 110,10 q70,0 60,70 q30,60 -40,80 q-30,40 -100,20 q-70,30 -110,-10 q-60,0 -50,-50 Z" fill="#fff8ec" stroke="#3b2466" stroke-width="4"/></g>`;
    icDone.forEach((d, i) => { const ix = BX + IPOS[i][0] * .9, iy = BY + IPOS[i][1] * .9; if (t < d) bub += ICONS[i](ix, iy); else if (t < d + 1.2) { const u = (t - d) / 1.2; bub += `<g opacity="${1 - u}" transform="translate(${ix + 60 * u},${iy - 160 * u}) rotate(${-15 * u})">${ICONS[i](0, 0)}</g>`; } });
    o += `<g transform="${CAMT}">${bub}</g>`; }
  // 筆刷（呼吸中、主觀／過肩）＋停住的光
  if (B && sh.mode !== 'world' || (SHORT && B)) { const C = CONS[B.ci], [tx, ty] = C.ST[B.k], wob = B.ph === 'out' ? 16 : 0, ax = tx + Math.cos(t * 5) * wob - 6, ay = ty + Math.sin(t * 5) * wob + 6;
    const bx = SHORT ? ax + 300 : ax - 260, by = ay + 520, ang = Math.atan2(ay - by, ax - bx) * 180 / Math.PI, paint = B.ph === 'in' ? .2 + .8 * ease(B.u / 4) : B.ph === 'hold' ? 1 : 1 - .7 * ease((B.u - 11) / 8);
    o += `<g transform="${CAMT}">`;
    if (B.ph === 'hold') { const u = ease((B.u - 4) / 7); o += `<circle cx="${tx}" cy="${ty}" r="${50 - 30 * u}" fill="none" stroke="#ffe9a0" stroke-width="3" stroke-dasharray="5 7" opacity=".9"/><circle cx="${tx}" cy="${ty}" r="${4 + 14 * u}" fill="#fff6d0" opacity="${.5 + .4 * u}"/>`; }
    o += `<g transform="translate(${bx},${by}) rotate(${ang})"><rect x="-40" y="-14" width="420" height="28" rx="12" fill="#8a5a32" stroke="#2b2030" stroke-width="5"/><rect x="380" y="-18" width="70" height="36" rx="6" fill="#c9ccd6" stroke="#2b2030" stroke-width="5"/>
      <path d="M450,-16 Q520,-12 560,0 Q520,12 450,16 Z" fill="#3b2e2a" stroke="#2b2030" stroke-width="4"/><path d="M${560 - 70 * paint},-9 Q560,-4 566,0 Q560,4 ${560 - 70 * paint},9 Z" fill="#ffd77a"/></g>`;
    if (sh.mode === 'visor') C.ST.forEach(([x, y], k) => { if (t < outStart(B.ci, k) && k !== B.k) o += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="rgba(255,240,200,.45)" stroke-width="2" stroke-dasharray="3 5"/>`; });
    o += '</g>'; }
  // 流星（星座之間）
  for (const s of CUES.shooting) if (t >= s && t < s + 1.6) { const u = (t - s) / 1.6; o += `<path d="M${W * .85 - u * 900},${120 + u * 260} l${170},${-50}" stroke="#fff6d0" stroke-width="5" stroke-linecap="round" opacity="${1 - u}"/><circle cx="${W * .85 - u * 900}" cy="${120 + u * 260}" r="6" fill="#fff" opacity="${1 - u}"/>`; }
  // 面罩＋HUD
  if (sh.mode === 'visor' && !SHORT) { o += `<defs><pattern id="knit" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#b9b2d6"/><path d="M0,7 L7,0 M7,14 L14,7" stroke="#d6d1ea" stroke-width="3"/></pattern><clipPath id="op"><path d="${VO}"/></clipPath></defs>
      <g clip-path="url(#op)"><path d="M260,0 L560,0 L200,1080 L-100,1080 Z" fill="#c9cbd6" opacity=".07"/><path d="M640,0 L720,0 L360,1080 L280,1080 Z" fill="#c9cbd6" opacity=".05"/></g>
      <path d="M-200,-200 H2120 V1280 H-200 Z ${VO}" fill="url(#knit)" fill-rule="evenodd"/><path d="${VO}" fill="none" stroke="#fff" stroke-width="26"/><path d="${VO}" fill="none" stroke="#3b2466" stroke-width="4"/>`;
    const C = CONS[B.ci], doneN = C.ST.filter((_, k) => t >= doneAt(B.ci, k)).length;
    o += `<g><rect x="200" y="86" width="430" height="50" rx="25" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".6" stroke-width="2"/><circle cx="228" cy="111" r="8" fill="${B.ph === 'in' ? '#7dd3ff' : B.ph === 'hold' ? '#c9a0ff' : '#ffb86b'}"/>${t2(248, 120, TX.ui, 20, 'rgba(255,255,255,.85)', 'start', 800, 'letter-spacing="2"')}</g>`;
    o += `<g><rect x="1390" y="80" width="340" height="110" rx="24" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".6" stroke-width="2"/>${t2(1414, 116, EN ? C.en : C.zh, 22, 'rgba(255,255,255,.85)', 'start')}${t2(1706, 118, `${doneN}/8`, 28, '#ffd77a', 'end', 900)}`;
    const mx0 = Math.min(...C.ST.map(p => p[0])), mx1 = Math.max(...C.ST.map(p => p[0])), my0 = Math.min(...C.ST.map(p => p[1])), my1 = Math.max(...C.ST.map(p => p[1]));
    C.ST.forEach(([x, y], k) => o += `<circle cx="${1420 + (x - mx0) / (mx1 - mx0 || 1) * 280}" cy="${140 + (y - my0) / (my1 - my0 || 1) * 40}" r="5" fill="${t >= doneAt(B.ci, k) ? '#ffd77a' : 'rgba(255,255,255,.18)'}"/>`); o += '</g>';
    const y0 = 800; o += `<g><rect x="610" y="${y0}" width="700" height="120" rx="40" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".7" stroke-width="3"/>`;
    [['in', 720, TX.IN, '#7dd3ff'], ['hold', 960, TX.HOLD, '#c9a0ff'], ['out', 1200, TX.OUT, '#ffb86b']].forEach(([k, x, l, col]) => { const on = B.ph === k; o += `<rect x="${x - 90}" y="${y0 + 24}" width="180" height="72" rx="36" fill="${on ? col : 'rgba(255,255,255,.06)'}" stroke="${col}" stroke-width="3"/>${t2(x, y0 + 72, on ? `${l.split(' ')[0]} ${Math.ceil(B.left)}` : l, 32, on ? '#1c2540' : col, 'middle', 900)}`; });
    o += '</g>'; }
  // 沒有面罩時的小呼吸提示（過肩、Short）
  if (B && (sh.mode === 'back' || SHORT)) { const y0 = SHORT ? 1400 : 950, x0 = W / 2; o += `<g><rect x="${x0 - 260}" y="${y0}" width="520" height="80" rx="40" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".5" stroke-width="2"/>`;
    [['in', -170, TX.IN, '#7dd3ff'], ['hold', 0, TX.HOLD, '#c9a0ff'], ['out', 170, TX.OUT, '#ffb86b']].forEach(([k, dx, l, col]) => { const on = B.ph === k; o += `<rect x="${x0 + dx - 75}" y="${y0 + 14}" width="150" height="52" rx="26" fill="${on ? col : 'rgba(255,255,255,.06)'}" stroke="${col}" stroke-width="2"/>${t2(x0 + dx, y0 + 50, on ? `${l.split(' ')[0]} ${Math.ceil(B.left)}` : l, 26, on ? '#1c2540' : col, 'middle', 900)}`; }); o += '</g>'; }
  // 字幕
  for (const [a, b, x, y] of CAPS) { const op = win(t, a, b); if (op <= 0) continue; const visorCap = sh.mode === 'visor', yy = SHORT ? 300 : visorCap ? 690 : 930, w2 = SHORT ? 900 : 800;
    o += `<g opacity="${op}"><rect x="${W / 2 - w2 / 2}" y="${yy}" width="${w2}" height="${y ? 96 : 66}" rx="26" fill="rgba(255,250,240,.9)"/>${t2(W / 2, yy + 44, x, SHORT ? 38 : 34, '#2b2150', 'middle', 900)}${y ? t2(W / 2, yy + 82, y, SHORT ? 26 : 24, '#b8312a', 'middle', 800) : ''}</g>`; }
  // 呼吸法說明卡
  const cardA = SHORT ? 0 : win(t, 9, 23, .8, .8);
  if (cardA > 0) { const K = TX.card; o += `<g opacity="${cardA}"><rect width="${W}" height="${H}" fill="rgba(10,12,30,.45)"/><rect x="510" y="190" width="900" height="620" rx="40" fill="rgba(255,250,240,.95)"/>${t2(960, 280, K[0], 52, '#2b2150', 'middle', 900)}
    ${[[K[1], K[2], '#2f7fc0'], [K[3], K[4], '#7a4ab0'], [K[5], K[6], '#d0662a']].map(([k, d, col], i) => `<rect x="560" y="${340 + i * 110}" width="170" height="80" rx="40" fill="${col}"/>${t2(645, 393 + i * 110, k, EN ? 28 : 34, '#fff', 'middle', 900)}${t2(760, 393 + i * 110, d, EN ? 24 : 28, '#2b2150', 'start', 700)}`).join('')}
    ${t2(960, 720, K[7], EN ? 22 : 26, '#5a4e44', 'middle', 600)}${t2(960, 770, K[8], 28, '#b8312a', 'middle', 800)}</g>`; }
  // 片尾
  const endA = cl((t - ENDC) / 1.5);
  if (endA > 0) { const E = TX.end, y0 = SHORT ? 520 : 220; o += `<g opacity="${endA}"><rect width="${W}" height="${H}" fill="rgba(10,12,30,.5)"/>
    ${t2(W / 2, y0, E[0], SHORT ? 60 : 64, '#fff6d0', 'middle', 900)}${t2(W / 2, y0 + 70, E[1], SHORT ? 30 : 34, '#fff', 'middle', 700)}${t2(W / 2, y0 + 160, SHORT ? TX.shortMore : E[2], SHORT ? 34 : 34, '#ffd77a', 'middle', 800)}
    ${SHORT ? '' : `<rect x="${W / 2 - 300}" y="${y0 + 220}" width="600" height="80" rx="40" fill="rgba(8,30,70,.6)" stroke="#8cf0ff" stroke-opacity=".6" stroke-width="2"/>${t2(W / 2, y0 + 272, E[3], EN ? 26 : 30, '#8cf0ff', 'middle', 800)}`}
    <image href="../品牌/logo-simple-color-whitevisor.svg" x="${W / 2 - 190}" y="${y0 + (SHORT ? 260 : 360)}" width="180" height="180"/>${t2(W / 2 + 20, y0 + (SHORT ? 350 : 450), 'FeelFul', 64, '#fff', 'start', 900)}${t2(W / 2 + 24, y0 + (SHORT ? 395 : 495), 'A Little Game. A Better Moment.', 22, '#d6d1ea', 'start', 700)}</g>`; }
  const fade = Math.max(1 - cl(t / 1.2), cl((t - (TOTAL - 2)) / 2));
  o += `<rect width="${W}" height="${H}" fill="#000" opacity="${fade}"/>`;
  document.getElementById('ov').innerHTML = o;
};
await window.setFrame(+(Q.get('t') || 0));
window.ready = true;
})();
</script></body></html>
