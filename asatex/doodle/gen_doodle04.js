// 纏繞畫呼吸 EP04 章魚觸手（11/14 用戶）：靈感＝長髮側臉（頭髮流成紋路帶）→ 品牌版：Awaluz7 頭像的 8 條觸手像頭髮一樣飄開，每條一種紋路。
// 配樂：茉莉花-倒過來-靜心lofi拉丁-每小節倒（60 BPM，前奏 10 秒，6 口氣 吸4吐6）。
// 輸出 ad/src/levels/doodle04.json（通用 steps 格式，給 DoodleSteps.tsx）。node gen_doodle04.js
const fs = require('fs'), path = require('path');
const INK = '#26202e', DASH = '#7aa6a3', PAPER = '#f7f2e8';
const r1 = p => p.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
const poly = p => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
let seed = 4; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cubic = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
  return [u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]]; });
const S = (d, w = 2.8, fill = false) => `<path d="${d}" fill="${fill ? INK : 'none'}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const Dd = (d, w = 2.8) => `<path d="${d}" fill="none" stroke="${DASH}" stroke-width="${Math.max(2.2, w * 0.7)}" stroke-dasharray="6 8" stroke-linecap="round"/>`;
const circ = (x, y, r) => `M${(x - r).toFixed(1)},${y.toFixed(1)} a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)},0 a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)},0`;
const el = (u, d, w = 2.8, fill = false) => ({ u: Math.round(u * 1000) / 1000, s: S(d, w, fill), d: Dd(d, w) });

// ── 觸手：中心線＝貝茲曲線＋尖端捲起 ──
const TS = [
  { k: 'L1', c: [[432, 836], [330, 870], [170, 830], [178, 1010]], curl: -1, pat: 'suckers' },
  { k: 'R1', c: [[648, 836], [760, 870], [910, 820], [902, 1000]], curl: 1, pat: 'stripes' },
  { k: 'L2', c: [[462, 846], [400, 960], [220, 1050], [250, 1260]], curl: -1, pat: 'scales' },
  { k: 'R2', c: [[618, 846], [690, 960], [870, 1060], [830, 1270]], curl: 1, pat: 'waves' },
  { k: 'L3', c: [[492, 852], [470, 1010], [320, 1200], [400, 1410]], curl: -1, pat: 'spirals' },
  { k: 'R3', c: [[590, 852], [620, 1010], [770, 1180], [700, 1400]], curl: 1, pat: 'checker' },
  { k: 'L4', c: [[522, 856], [540, 1060], [440, 1250], [490, 1425]], curl: 1, pat: 'drops' },
  { k: 'R4', c: [[558, 856], [590, 1060], [670, 1250], [630, 1435]], curl: -1, pat: 'stipple' },
];
const W0 = 46;
function tentacle(T) {
  const base = cubic(...T.c, 90); const [a, b] = [base[base.length - 2], base[base.length - 1]];
  const tg = Math.atan2(b[1] - a[1], b[0] - a[0]), rC = 26, nAng = tg + T.curl * Math.PI / 2, cc = [b[0] + rC * Math.cos(nAng), b[1] + rC * Math.sin(nAng)];
  const a0 = Math.atan2(b[1] - cc[1], b[0] - cc[0]), curl = [];
  for (let i = 1; i <= 40; i++) { const th = a0 + T.curl * i / 40 * Math.PI * 1.5, r = rC * (1 - i / 40 * 0.6); curl.push([cc[0] + r * Math.cos(th), cc[1] + r * Math.sin(th)]); }
  const C = [...base, ...curl], cum = [0]; for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const Ltot = cum[cum.length - 1], sArr = cum.map(c => c / Ltot), wOf = s => 6 + (W0 - 6) * Math.pow(1 - s, 0.9);
  const N = C.map((p, i) => { const q = C[Math.min(C.length - 1, i + 1)], o = C[Math.max(0, i - 1)], d = Math.atan2(q[1] - o[1], q[0] - o[0]); return [-Math.sin(d), Math.cos(d)]; });
  const at = (s, v) => { let i = 1; while (i < C.length - 1 && sArr[i] < s) i++; const f = (s - sArr[i - 1]) / Math.max(1e-6, sArr[i] - sArr[i - 1]);
    const p = [C[i - 1][0] + (C[i][0] - C[i - 1][0]) * f, C[i - 1][1] + (C[i][1] - C[i - 1][1]) * f], n = N[i], w = wOf(s) / 2; return [p[0] + n[0] * v * w, p[1] + n[1] * v * w]; };
  const left = C.map((p, i) => [p[0] + N[i][0] * wOf(sArr[i]) / 2, p[1] + N[i][1] * wOf(sArr[i]) / 2]);
  const right = C.map((p, i) => [p[0] - N[i][0] * wOf(sArr[i]) / 2, p[1] - N[i][1] * wOf(sArr[i]) / 2]);
  return { C, left, right, band: [...left, ...right.slice().reverse()], at, wOf, Ltot };
}
// 紋路：在觸手局部座標 (s 沿著, v 橫向 -1..1) 裡生成，u＝s（走到哪、長到哪）
function pattern(kind, t) {
  const E = [], step = px => px / t.Ltot, SM = 0.86;
  if (kind === 'suckers') for (let s = 0.03; s < SM; s += step(t.wOf(s) * 0.62)) { const [x, y] = t.at(s, 0.42), r = t.wOf(s) * 0.2; E.push(el(s, circ(x, y, r))); if (r > 5) E.push(el(s, circ(x, y, r * 0.42))); }
  if (kind === 'stripes') for (let s = 0.03; s < 0.97; s += step(Math.max(7, t.wOf(s) * 0.3))) E.push(el(s, poly([t.at(s, -1), t.at(s, 1)])));
  if (kind === 'scales') for (let s = 0.03, row = 0; s < SM; s += step(t.wOf(s) * 0.3), row++) for (const v of (row % 2 ? [-0.5, 0.5] : [-0.75, 0, 0.75])) {
    const a = t.at(s, v - 0.24), b = t.at(s, v + 0.24), c = t.at(s + step(t.wOf(s) * 0.34), v); E.push(el(s, `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`)); }
  if (kind === 'waves') for (let s0 = 0.02; s0 < 0.95; s0 += 0.06) for (const v0 of [-0.55, 0, 0.55]) { const p = []; for (let s = s0; s <= Math.min(0.97, s0 + 0.065); s += 0.005) p.push(t.at(s, v0 + 0.22 * Math.sin(s * t.Ltot / 9))); E.push(el(s0, poly(p), 2.4)); }
  if (kind === 'spirals') for (let s = 0.04; s < SM; s += step(t.wOf(s) * 0.85)) { const [x, y] = t.at(s, 0), r = t.wOf(s) * 0.36, p = [];
    for (let i = 0; i <= 60; i++) { const th = i / 60 * 2.4 * Math.PI * 2 + s * 20, rr = r * (1 - i / 60 * 0.9); p.push([x + rr * Math.cos(th), y + rr * Math.sin(th)]); } E.push(el(s, poly(p), 2.4)); }
  if (kind === 'checker') for (let s = 0.02, k = 0; s < 0.9; k++) { const ds = step(Math.max(8, t.wOf(s) * 0.45));
    for (let j = 0; j < 3; j++) if ((k + j) % 2 === 0) { const v0 = -1 + j * 2 / 3, v1 = v0 + 2 / 3; E.push(el(s, poly([t.at(s, v0), t.at(s + ds, v0), t.at(s + ds, v1), t.at(s, v1)]) + ' Z', 1.5, true)); }
    s += ds; }
  if (kind === 'drops') for (let s = 0.04, k = 0; s < SM; k++) { const w = t.wOf(s), ds = step(w * 0.8), a = t.at(s, 0), b = t.at(s + ds * 0.85, 0), l = t.at(s + ds * 0.35, -0.55), r = t.at(s + ds * 0.35, 0.55);
    E.push(el(s, `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${l[0].toFixed(1)},${l[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} Q${r[0].toFixed(1)},${r[1].toFixed(1)} ${a[0].toFixed(1)},${a[1].toFixed(1)} Z`));
    if (w > 18) for (const v of [-0.75, 0.75]) { const [x, y] = t.at(s + ds * 0.4, v); E.push({ u: s, s: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${INK}"/>`, d: '' }); }
    s += ds; }
  if (kind === 'stipple') for (let i = 0; i < 9000 && E.length < 420; i++) { const s = rnd() * 0.95, v = rnd() * 2 - 1; if (rnd() > Math.abs(v) ** 1.6 + 0.08) continue;
    const [x, y] = t.at(s, v * 0.92); E.push({ u: Math.round(s * 1000) / 1000, s: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="${INK}"/>`, d: '' }); }
  return E;
}
const TT = TS.map(T => ({ ...T, g: tentacle(T) }));
// ── 頭（Awaluz7 頭像線稿：圓頂＋面罩＋星星眼）──
const HC = [540, 700], HR = 150;
const head = [...Array.from({ length: 61 }, (_, i) => { const a = Math.PI + i / 60 * Math.PI; return [HC[0] + HR * Math.cos(a), HC[1] + HR * Math.sin(a)]; }),
  ...cubic([690, 700], [692, 790], [680, 840], [655, 862], 16).slice(1), ...cubic([655, 862], [600, 878], [480, 878], [425, 862], 16).slice(1), ...cubic([425, 862], [400, 840], [388, 790], [390, 700], 16).slice(1)];
const rr = (x0, y0, x1, y1, r) => `M${x0 + r},${y0} H${x1 - r} A${r},${r} 0 0 1 ${x1},${y0 + r} V${y1 - r} A${r},${r} 0 0 1 ${x1 - r},${y1} H${x0 + r} A${r},${r} 0 0 1 ${x0},${y1 - r} V${y0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} Z`;
const star = (x, y, r) => poly(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; })) + ' Z';
const VISOR = rr(425, 690, 655, 790, 44);
const headEls = [el(0.86, VISOR, 5), el(0.9, rr(437, 702, 643, 778, 34), 2), el(0.94, star(492, 740, 22), 3), el(0.96, star(588, 740, 22), 3), el(0.98, 'M520,826 Q540,842 560,826', 3.5)];
// 第 6 口：頭頂魚鱗＋泡泡
const domeEls = []; for (let y = 572, row = 0; y < 680; y += 20, row++) for (let x = 400 + (row % 2) * 14; x < 690; x += 28) {
  if (Math.hypot(x - HC[0], y - HC[1]) > HR - 16) continue; domeEls.push(el((x - 390) / 300 * 0.7, `M${x - 13},${y} A13,13 0 0 0 ${x + 13},${y}`, 2.4)); }
const BUB = [[160, 560, 22], [215, 470, 14], [880, 600, 24], [945, 500, 15], [150, 1330, 18], [945, 1340, 20], [905, 1250, 11], [300, 1460, 12], [800, 1465, 13]];
const bubEls = BUB.map(([x, y, r]) => el(0.72 + (x / 1080) * 0.25, circ(x, y, r) + ` M${x - r * 0.45},${y - r * 0.2} a${r * 0.5},${r * 0.5} 0 0 1 ${r * 0.4},${-r * 0.35}`, 2.6));
// ── 步驟 ──
const NAMES = { suckers: ['吸盤', 'suckers', 'ventosas'], stripes: ['條紋', 'stripes', 'rayas'], scales: ['魚鱗', 'scales', 'escamas'], waves: ['波浪', 'waves', 'olas'],
  spirals: ['螺旋', 'spirals', 'espirales'], checker: ['格子', 'checks', 'cuadros'], drops: ['水滴', 'drops', 'gotas'], stipple: ['點描', 'dots', 'puntos'] };
const steps = [{ paths: [{ id: 'head', pts: r1(head), closed: true, fill: true, z: 20 }], els: headEls.map(e => ({ ...e, z: 20 })) }];
for (let p = 0; p < 4; p++) {
  const L = TT[p * 2], R = TT[p * 2 + 1];
  const mk = (T, i) => ({ id: 't' + T.k, walk: r1(T.g.C), edges: [r1(T.g.left), r1(T.g.right)], band: r1(T.g.band), fill: true, z: 1 + p * 2 + i });
  steps.push({ paths: [mk(L, 0), mk(R, 1)], els: [...pattern(L.pat, L.g).map(e => ({ ...e, u: e.u / 2, clip: 't' + L.k, z: 1 + p * 2 })), ...pattern(R.pat, R.g).map(e => ({ ...e, u: 0.5 + e.u / 2, clip: 't' + R.k, z: 2 + p * 2 }))], pair: [L.pat, R.pat] });
}
steps.push({ paths: [{ id: 'dome', walk: r1(Array.from({ length: 41 }, (_, i) => { const a = Math.PI * 1.1 + i / 40 * Math.PI * 0.8; return [HC[0] + (HR + 2) * Math.cos(a), HC[1] + (HR + 2) * Math.sin(a)]; })), z: 21 }],
  els: [...domeEls.map(e => ({ ...e, clip: 'head', z: 21 })), ...bubEls.map(e => ({ ...e, z: 30 }))] });
// 陰影（揭曉時）：每條觸手靠下那一側一條軟灰、頭的下緣
const shade = [...TT.map(T => ({ d: poly(r1(T.g.right.slice(0, 80))), w: 30, o: 0.6, clip: 't' + T.k })), { d: poly(r1(head.slice(61))), w: 60, o: 0.55, clip: 'head' },
  { d: poly(r1(head.slice(0, 61))), w: 40, o: 0.35, clip: 'head' }];
// ── 時間（對齊音樂：t0 0.5＋前奏 10 拍；每口 10 秒）──
const T0 = 0.5, INTRO = 10, IN = 4, OUT = 6;
const breaths = steps.map((_, i) => { const a = T0 + INTRO + i * (IN + OUT); return { i, a, m: a + IN, b: a + IN + OUT }; });
const REVEAL = breaths[breaths.length - 1].b, END = REVEAL + 4, TOTAL = 78;
const B = breaths;
const C = [[0.5, B[0].a - 0.3, '拿紙筆，跟章魚畫八條觸手', 'Grab a pen. Doodle eight tentacles', 'Toma un lápiz: ocho tentáculos'],
  [B[0].a, B[0].m, '吸——章魚的頭浮出來', 'In — the octopus head appears', 'Inhala: aparece la cabeza'], [B[0].m, B[0].b, '吐——走一圈，戴上面罩', 'Out — walk around, add the visor', 'Exhala: recorre y pon la visera']];
for (let p = 0; p < 4; p++) { const [l, r] = steps[p + 1].pair, b = B[p + 1];
  C.push([b.a, b.m, `吸——第 ${p * 2 + 1}、${p * 2 + 2} 條觸手：${NAMES[l][0]}｜${NAMES[r][0]}`, `In — tentacles ${p * 2 + 1}-${p * 2 + 2}: ${NAMES[l][1]} | ${NAMES[r][1]}`, `Inhala: tentáculos ${p * 2 + 1}-${p * 2 + 2}`],
    [b.m, b.b, p === 0 ? '吐——像頭髮一樣，飄出去' : '吐——走到尖端，捲起來', p === 0 ? 'Out — let it flow out like hair' : 'Out — walk to the tip, let it curl', p === 0 ? 'Exhala: fluye como cabello' : 'Exhala: hasta la punta']); }
C.push([B[5].a, B[5].m, '吸——頭頂的魚鱗', 'In — scales on the head', 'Inhala: escamas en la cabeza'], [B[5].m, B[5].b, '吐——冒出幾顆泡泡', 'Out — a few bubbles float up', 'Exhala: suben burbujas'],
  [REVEAL, END, '上陰影。留言你最喜歡哪一條 🐙', 'Add shadow. Which tentacle is your favorite? 🐙', 'Sombrea. ¿Cuál es tu favorito? 🐙'], [END, TOTAL, '下次換一個圖案，一起畫', 'New pattern next time. Draw with us', 'Otro dibujo la próxima vez']);
const captions = C.map(([a, b, zh, en, es]) => ({ a, b, zh, en, es }));
for (const c of captions) if ([...c.en].length > 48 || [...c.zh].length > 22) throw new Error(c.en + ' / ' + c.zh + ' ' + [...c.zh].length);
const titles = { zh: '放鬆呼吸｜吸4吐6 吐一口氣畫一筆・跟小章魚畫八條觸手纏繞畫 🐙 FeelFul',
  en: 'Relaxing Breath | 4-6 Breathing — Doodle Eight Tentacles with a Tiny Octopus 🐙 FeelFul',
  es: 'Respiración relajante | 4-6: dibuja ocho tentáculos doodle con un pulpito 🐙 FeelFul' };
for (const [k, v] of Object.entries(titles)) if ([...v].length > 100) throw k;
const out = { ep: 4, name: ['章魚觸手', 'Tentacles', 'Tentáculos'], inout: [IN, OUT], total: TOTAL, intro: B[0].a, reveal: REVEAL, end: END, breaths, steps, shade, captions, titles,
  music: '茉莉花-倒過來-靜心lofi拉丁-每小節倒.wav', musicCredit: ['〈茉莉花〉中國江蘇民歌（公有領域），每小節倒過來，FeelFul 改編靜心 lo-fi 拉丁版', '"Mo Li Hua (Jasmine Flower)", Chinese folk song (public domain), each bar reversed, calm lo-fi Latin arrangement by FeelFul', '"Mo Li Hua", canción popular china (dominio público), cada compás al revés, arreglo lo-fi latino de FeelFul'],
  theme: { ink: INK, dash: DASH, paper: PAPER, bg0: '#14444c', bg1: '#0b2a32', inCol: '#2f8f8a', outCol: '#28a8d8', soft: '#a8d8d2', sub: '#d9f1ee' },
  intro_txt: { zh: ['吐一口氣，畫一筆', 'EP4 · 章魚觸手', '吸 4 秒・吐 6 秒・六口氣'], en: ['Breathe out, draw a line', 'EP4 · TENTACLES', 'In 4 · Out 6 · six breaths'] },
  final: { octo: [830, 520], sign: [150, 1440] } };
const p = path.resolve(__dirname, '../ad/src/levels/doodle04.json'); fs.writeFileSync(p, JSON.stringify(out));
console.log('ok', TOTAL, steps.map(s => s.els.length).join(' '), (fs.statSync(p).size / 1024).toFixed(0) + 'KB');
