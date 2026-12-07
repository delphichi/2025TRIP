// 纏繞畫呼吸 EP03 長版（16:9，20 口氣 吸4吐8，約 4 分 20 秒）：月亮分 8 段紋路，貓／尾巴／星星／蝴蝶／珠串各自一口。
// 幾何沿用 frames03.js（CUTS 改成 8 段後重算），播放器 DoodleSteps.tsx。配樂 StLouisBlues-靜心lofi拉丁-長版（AB C 兩輪）。
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(__dirname + '/frames03.js', 'utf8'); src = src.slice(0, src.indexOf('const FR = ['));
const CUT8 = Array.from({ length: 9 }, (_, i) => +(0.05 + i * 0.1125).toFixed(4));
src = src.replace('const CUTS = [0.06, 0.29, 0.5, 0.71, 0.94];', `const CUTS = ${JSON.stringify(CUT8)};`);
src = src.replace(/const BANDS = \[[\s\S]*?\];\n/, 'const BANDS = [];\n');
const G = new Function('require', '__dirname', src + `;return {MOON,CAT,TAIL,SEPS,CUTS,guide,at,thAt,rIn,R,BEADS,STIPPLE,STARS,BFLY,STAFF,NOTES,one,circ,almond,spiralPts,poly,PAPER,INK,DASH,star,pack,flower,leaf,egg,arches,inBand,rnd,TAIL_STR,stY}`)(require, __dirname);
const r1 = p => p.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
const S = (d, w = 2.8) => G.one(d, 'solid', w), Dd = (d, w = 2.8) => G.one(d, 'dash', w);
const el = (u, ds, w = 2.8) => { ds = Array.isArray(ds) ? ds : [ds]; return { u: Math.round(u * 1000) / 1000, s: ds.map(d => S(d, w)).join(''), d: ds.map(d => Dd(d, w)).join('') }; };
const dot = (u, [x, y], r = 2.2) => ({ u, s: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${G.INK}"/>`, d: '' });
const CU = G.CUTS, bandU = (k, f) => (f - CU[k]) / (CU[k + 1] - CU[k]);
// ── 8 段月亮紋路 ──
const KINDS = ['arches', 'flowers', 'rays', 'leaves', 'eggs', 'scales', 'dots', 'weave'];
const NM = { arches: ['彩虹拱', 'arches', 'arcos'], flowers: ['小花', 'flowers', 'flores'], rays: ['放射線', 'rays', 'rayos'], leaves: ['葉片', 'leaves', 'hojas'],
  eggs: ['黑底白蛋', 'eggs on black', 'huevos en negro'], scales: ['魚鱗', 'scales', 'escamas'], dots: ['點描', 'dots', 'puntos'], weave: ['編織', 'weave', 'tejido'] };
function band(k, kind) {
  const E = [], f0 = CU[k], f1 = CU[k + 1];
  if (kind === 'arches') G.pack(k, 120, 11, 120000).forEach(e => E.push(el(bandU(k, e.f), G.arches(e))));
  if (kind === 'flowers') G.pack(k, 120, 13, 120000).forEach(e => E.push(el(bandU(k, e.f), G.flower(e))));
  if (kind === 'leaves') G.pack(k, 120, 14, 120000).forEach(e => E.push(el(bandU(k, e.f), G.leaf(e))));
  if (kind === 'rays') for (let i = 0; i <= 40; i++) { const f = f0 + 0.006 + (f1 - f0 - 0.012) * i / 40, th = G.thAt(f); E.push(el(i / 40, G.poly([G.at(th, G.rIn(th) + 6), G.at(th, G.R - 6)]), 2.2)); }
  if (kind === 'eggs') { // 先塗黑（一片一片），再放白蛋
    for (let i = 0; i < 30; i++) { const a = f0 + (f1 - f0) * i / 30, b = f0 + (f1 - f0) * (i + 1.08) / 30, P = [];
      for (let j = 0; j <= 4; j++) { const th = G.thAt(a + (b - a) * j / 4); P.push(G.at(th, G.R)); } for (let j = 4; j >= 0; j--) { const th = G.thAt(a + (b - a) * j / 4); P.push(G.at(th, G.rIn(th))); }
      E.push({ u: i / 30, s: `<path d="${G.poly(P)} Z" fill="${G.INK}"/>`, d: '' }); }
    G.pack(k, 120, 13, 80000).forEach(e => { const rot = `rotate(${(e.th / Math.PI * 180 + 90).toFixed(0)} ${e.x.toFixed(1)} ${e.y.toFixed(1)})`;
      E.push({ u: bandU(k, e.f) + 0.02, s: `<g transform="${rot}"><ellipse cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" rx="${(e.s * 0.72).toFixed(1)}" ry="${e.s.toFixed(1)}" fill="${G.PAPER}"/><ellipse cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" rx="${(e.s * 0.3).toFixed(1)}" ry="${(e.s * 0.42).toFixed(1)}" fill="${G.INK}"/></g>`, d: G.egg(e).map(o => G.one(o, 'dash', 2.8)).join('') }); }); }
  if (kind === 'scales') for (let i = 0; i < 22; i++) { const f = f0 + (f1 - f0) * (i + 0.5) / 22, th = G.thAt(f), ri = G.rIn(th);
    for (let r = ri + 14 + (i % 2) * 9; r < G.R - 10; r += 18) { const [x, y] = G.at(th, r), ux = Math.cos(th), uy = Math.sin(th), vx = -uy * 9, vy = ux * 9;
      E.push(el(i / 22, `M${(x - vx).toFixed(1)},${(y - vy).toFixed(1)} Q${(x + ux * 12).toFixed(1)},${(y + uy * 12).toFixed(1)} ${(x + vx).toFixed(1)},${(y + vy).toFixed(1)}`, 2.2)); } }
  if (kind === 'dots') for (let i = 0; i < 20000 && E.length < 380; i++) { const f = f0 + G.rnd() * (f1 - f0), th = G.thAt(f), ri = G.rIn(th), q = G.rnd(), r = ri + q * (G.R - ri);
    if (G.rnd() > 0.15 + q ** 2) continue; const [x, y] = G.at(th, r); if (!G.inBand(k, x, y, 3)) continue; E.push(dot(bandU(k, f), [x, y])); }
  if (kind === 'weave') for (let i = 0; i < 18; i++) { const f = f0 + (f1 - f0) * (i + 0.5) / 18, th = G.thAt(f), ri = G.rIn(th), cell = 34;
    for (let r = ri + cell * 0.6; r < G.R - cell * 0.5; r += cell) { const [x, y] = G.at(th, r); if (!G.inBand(k, x, y, 6)) continue;
      const odd = (i + Math.round((r - ri) / cell)) % 2, u = odd ? [Math.cos(th), Math.sin(th)] : [-Math.sin(th), Math.cos(th)], v = [-u[1], u[0]];
      E.push(el(i / 18, [-8, 0, 8].map(o => G.poly([[x + v[0] * o - u[0] * 12, y + v[1] * o - u[1] * 12], [x + v[0] * o + u[0] * 12, y + v[1] * o + u[1] * 12]])), 2.4)); } }
  return E;
}
// 尾巴：做成帶子（中心線＋寬度 30）
const TL = G.TAIL, TN = TL.map((p, i) => { const q = TL[Math.min(TL.length - 1, i + 1)], o = TL[Math.max(0, i - 1)], d = Math.atan2(q[1] - o[1], q[0] - o[0]); return [-Math.sin(d), Math.cos(d)]; });
const tw = i => 16 - 8 * i / TL.length, tLeft = TL.map((p, i) => [p[0] + TN[i][0] * tw(i), p[1] + TN[i][1] * tw(i)]), tRight = TL.map((p, i) => [p[0] - TN[i][0] * tw(i), p[1] - TN[i][1] * tw(i)]);
const tailBand = [...tLeft, ...tRight.slice().reverse()];
const stripes = []; for (let i = 5; i < TL.length - 4; i += 5) stripes.push(el(i / TL.length, G.poly([tLeft[i], tRight[i]])));
// ── 步驟 ──
const steps = [], cap = [];
steps.push({ paths: [{ id: 'moon', pts: r1(G.MOON), closed: true, z: 5 }], els: G.SEPS.map(d => ({ ...el(0.95, d, 4), z: 5 })) }); cap.push(['一彎月亮', 'a crescent moon', 'una luna']);
steps.push({ paths: [{ id: 'cat', pts: r1(G.CAT), closed: true, fill: true, z: 10 }], els: [] }); cap.push(['貓的背影', 'a cat, from behind', 'un gato de espaldas']);
steps.push({ paths: [{ id: 'tail', walk: r1(TL), edges: [r1(tLeft), r1(tRight)], band: r1(tailBand), fill: true, z: 9 }], els: [] }); cap.push(['長長的尾巴', 'a long tail', 'una cola larga']);
KINDS.forEach((kind, k) => { steps.push({ paths: [{ id: 'g' + k, walk: r1(G.guide(k)), z: 4 }], els: band(k, kind).map(e => ({ ...e, clip: 'moon', z: 4 })) });
  cap.push([`月亮第 ${k + 1} 段：${NM[kind][0]}`, `moon part ${k + 1}: ${NM[kind][1]}`, `luna ${k + 1}: ${NM[kind][2]}`]); });
const eyes = [[562, 1062], [638, 1062]].map(([x, y]) => el(0.3, [G.almond(x, y, 30, 26), G.circ(x, y, 9), G.circ(x, y, 3)], 3)).concat([1010, 1100, 1140, 1180].map(y => el((y - 990) / 220, G.circ(600, y, 6), 3)));
steps.push({ paths: [{ id: 'spine', walk: [[600, 995], [600, 1200]], z: 11 }], els: eyes.map(e => ({ ...e, clip: 'cat', z: 11 })) }); cap.push(['貓背上一對眼睛', 'a pair of eyes on its back', 'ojos en la espalda']);
const spir = [[538, 1150, 30, 0], [662, 1150, 30, Math.PI]].map(([x, y, r, rot]) => el((x - 480) / 260, G.poly(G.spiralPts(x, y, r, 2.4, rot)), 3))
  .concat([[520, 1100], [680, 1100], [560, 1195], [640, 1195], [586, 1000], [614, 1000]].map(([x, y]) => el((x - 480) / 260, G.circ(x, y, 5), 3)));
steps.push({ paths: [{ id: 'hips', walk: [[500, 1190], [550, 1135], [600, 1125], [650, 1135], [700, 1190]], z: 11 }], els: spir.map(e => ({ ...e, clip: 'cat', z: 11 })) }); cap.push(['兩個螺旋', 'two spirals', 'dos espirales']);
steps.push({ paths: [{ id: 'stip', walk: [[490, 1205], [710, 1205]], z: 11 }], els: G.STIPPLE.map(p => ({ ...dot((p[0] - 480) / 260, p), clip: 'cat', z: 11 })) }); cap.push(['點點，越往下越密', 'dots, thicker toward the bottom', 'puntos']);
steps.push({ paths: [{ id: 'tailw', walk: r1(TL), z: 9 }], els: stripes.map(e => ({ ...e, clip: 'tail', z: 9 })) }); cap.push(['尾巴的條紋', 'stripes on the tail', 'rayas en la cola']);
// 貓頭：耳朵裡的線＋頭頂小魚鱗
const headEls = [[[548, 830], [556, 868], [580, 872]], [[652, 830], [644, 868], [620, 872]]].map((p, i) => el(i ? 0.9 : 0.1, G.poly(p), 2.4));
for (let y = 890, row = 0; y < 960; y += 16, row++) for (let x = 548 + (row % 2) * 9; x < 655; x += 18) if (Math.hypot(x - 600, y - 928) < 58) headEls.push(el((x - 540) / 120, `M${x - 8},${y} A8,8 0 0 0 ${x + 8},${y}`, 2));
steps.push({ paths: [{ id: 'headw', walk: [[540, 900], [600, 870], [660, 900]], z: 11 }], els: headEls.map(e => ({ ...e, clip: 'cat', z: 11 })) }); cap.push(['貓頭上的小魚鱗', 'tiny scales on its head', 'escamas en la cabeza']);
const hang = G.STARS.map(([x, y, r]) => el((x - 170) / 760, [G.poly([[x, 420], [x, y - r]]), G.star(x, y, r), G.circ(x, y, r * 0.18)], 3));
steps.push({ paths: [{ id: 'sky', walk: [[180, 440], [920, 440]], z: 20 }], els: hang.map(e => ({ ...e, z: 20 })) }); cap.push(['掛上星星', 'hang the stars', 'cuelga estrellas']);
const bf = []; for (let i = 0; i < G.BFLY.length; i += 2) bf.push({ u: i < 2 ? 0.1 : 0.5, s: [G.BFLY[i], G.BFLY[i + 1]].map(d => G.one(d, 'solid', 3)).join(''), d: [G.BFLY[i], G.BFLY[i + 1]].map(d => G.one(d, 'dash', 3)).join('') });
G.STAFF.forEach(d => bf.push(el(0.75, d, 2))); bf.push({ u: 0.85, s: G.NOTES, d: '' });
steps.push({ paths: [{ id: 'bf', walk: [[240, 880], [700, 800], [960, 720]], z: 20 }], els: bf.map(e => ({ ...e, z: 20 })) }); cap.push(['蝴蝶和音符', 'butterflies and notes', 'mariposas y notas']);
steps.push({ paths: [{ id: 'beads', walk: r1(G.BEADS), z: 6 }], els: G.BEADS.map((p, i) => ({ ...dot(i / G.BEADS.length, p, 5), z: 6 })) }); cap.push(['月亮的珠串邊', 'beads along the moon', 'cuentas en la luna']);
// 紙上的小星光（空白處）
const spark = []; for (let i = 0; i < 4000 && spark.length < 34; i++) { const x = 130 + G.rnd() * 820, y = 450 + G.rnd() * 1000;
  if (Math.hypot(x - 500, y - 1060) < 360 || (x > 470 && x < 900 && y > 780 && y < 1440) || (y < 800 && G.STARS.some(([sx, sy]) => Math.abs(sx - x) < 40)) || (x > 680 && y > 640 && y < 860) || spark.some(q => Math.hypot(q[0] - x, q[1] - y) < 70)) continue; spark.push([x, y]); }
const sparkEls = spark.map(([x, y]) => { const r = 7 + G.rnd() * 7; return el((x - 130) / 820, `M${x - r},${y} L${x + r},${y} M${x},${y - r} L${x},${y + r} M${x - r * 0.45},${y - r * 0.45} L${x + r * 0.45},${y + r * 0.45} M${x - r * 0.45},${y + r * 0.45} L${x + r * 0.45},${y - r * 0.45}`, 2); });
steps.push({ paths: [{ id: 'spark', walk: [[140, 1460], [540, 460], [940, 1460]], z: 20 }], els: sparkEls.map(e => ({ ...e, z: 20 })) }); cap.push(['紙上撒一點星光', 'sprinkle a little starlight', 'polvo de estrellas']);
// ── 時間（stlouis_breaths_long.json）──
const music = JSON.parse(fs.readFileSync(__dirname + '/../music/stlouis_breaths_long.json')), B = music.breaths;
if (B.length !== steps.length) throw new Error(`breaths ${B.length} vs steps ${steps.length}`);
const breaths = B.map(b => ({ i: b.i, a: b.a, m: b.m, b: b.b })), REVEAL = B[B.length - 1].b, END = REVEAL + 3.5, TOTAL = music.total;
const C = [[0.5, B[0].a - 0.3, '拿紙筆，跟章魚畫 4 分鐘', 'Grab a pen. Four minutes of doodling', 'Toma un lápiz: cuatro minutos']];
B.forEach((b, i) => { const [zh, en, es] = cap[i], quiet = i >= 4 && i < 16;
  C.push([b.a, b.m, `吸——${zh}`, `In — ${en}`, `Inhala: ${es}`]);
  C.push([b.m, b.b, quiet ? '吐——慢慢吐完' : i === 0 ? '吐——比吸氣長一倍' : '吐——走過去，變成墨水', quiet ? 'Out — slowly, all the way' : i === 0 ? 'Out — twice as long as the in-breath' : 'Out — walk it into ink', quiet ? 'Exhala despacio' : 'Exhala: se vuelve tinta']); });
C.push([REVEAL, END, '上陰影。晚安 🌙', 'Add shadow. Good night 🌙', 'Sombrea. Buenas noches 🌙'], [END, TOTAL, '下次換一個圖案，一起畫', 'New pattern next time. Draw with us', 'Otro dibujo la próxima vez']);
const captions = C.map(([a, b, zh, en, es]) => ({ a, b, zh, en, es }));
for (const c of captions) if ([...c.en].length > 48 || [...c.zh].length > 22) throw new Error(c.en + ' / ' + c.zh);
const titles = { zh: '4 分鐘睡前呼吸｜吸4吐8 靜心畫畫・跟小章魚畫月亮上的貓 🐙 FeelFul',
  en: '4-Min Sleep Breathing | 4-8 Breath — Doodle a Moon Cat with a Tiny Octopus 🐙 FeelFul',
  es: 'Respiración para dormir 4 min | 4-8: dibuja un gato lunar con un pulpito 🐙 FeelFul' };
for (const [k, v] of Object.entries(titles)) if ([...v].length > 100) throw k;
const shade = [{ d: G.poly(r1(G.MOON.slice(161))), w: 90, o: 0.6, clip: 'moon' }, ...G.SEPS.map(d => ({ d, w: 30, o: 0.35, clip: 'moon' })),
  { d: G.poly(r1(G.CAT)) + ' Z', w: 36, o: 0.35, clip: 'cat' }, { d: G.poly(r1(G.CAT.slice(-40))), w: 40, o: 0.4, clip: 'cat' }, { d: G.poly(r1(tRight)), w: 16, o: 0.5, clip: 'tail' }];
const out = { ep: 3, tag: '-long', long: true, name: ['月亮上的貓 長版', 'Moon Cat (long)', 'Gato lunar (largo)'], inout: [4, 8], total: TOTAL, intro: B[0].a, reveal: REVEAL, end: END, breaths, steps, shade, captions, titles,
  music: 'StLouisBlues-靜心lofi拉丁-長版.wav',
  theme: { ink: G.INK, dash: G.DASH, paper: G.PAPER, bg0: '#2c2d52', bg1: '#1b1c36', inCol: '#6a3fd8', outCol: '#28a8d8', soft: '#cfc6f2', sub: '#e6e0fa' },
  intro_txt: { zh: ['吐一口氣，畫一筆', 'EP3 長版 · 月亮上的貓', '吸 4 秒・吐 8 秒・20 口氣・4 分鐘'], en: ['Breathe out, draw a line', 'EP3 LONG · MOON CAT', 'In 4 · Out 8 · 20 breaths · 4 minutes'] },
  final: { octo: [640, 600], sign: [210, 1440] } };
const p = path.resolve(__dirname, '../ad/src/levels/doodle03L.json'); fs.writeFileSync(p, JSON.stringify(out));
console.log('ok', TOTAL, steps.length, steps.map(s => s.els.length).join(' '), (fs.statSync(p).size / 1024).toFixed(0) + 'KB');
