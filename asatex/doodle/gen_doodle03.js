// 纏繞畫呼吸 EP03 月亮上的貓：把 frames03.js 的幾何（同一份亂數）匯出成影片資料 ad/src/levels/doodle03.json
// 時間軸＝music/stlouis_breaths.json（St. Louis Blues 80 BPM，10 口氣 吸4吐8）
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(__dirname + '/frames03.js', 'utf8'); src = src.slice(0, src.indexOf('const FR = ['));
const G = new Function('require', '__dirname', src + `;return {MOON,CAT,TAIL,SEPS,BANDS,CUTS,guide,bandPoly,at,thAt,rIn,R,BEADS,STIPPLE,CAT_EYES,CAT_SPIR,TAIL_STR,STARS,HANG,BFLY,STAFF,NOTES,one,circ,almond,spiralPts,poly,PAPER,INK,DASH,star,stY}`)(require, __dirname);
const r1 = p => p.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
const S = (d, w = 3) => G.one(d, 'solid', w), Dd = (d, w = 3) => G.one(d, 'dash', w);
const dot = ([x, y], r = 2.2) => ({ s: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${G.INK}"/>`, d: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="none" stroke="${G.DASH}" stroke-width="1.5" opacity="0.6"/>` });
const el = (u, d, w = 3) => { const ds = Array.isArray(d) ? d : [d]; return { u, s: ds.map(x => S(x, w)).join(''), d: ds.map(x => Dd(x, w)).join('') }; };
const music = JSON.parse(fs.readFileSync(__dirname + '/../music/stlouis_breaths.json'));
const B = music.breaths;
// 每一口氣的步驟
const steps = [];
steps.push({ k: 'moon', walk: r1(G.MOON), clip: null, els: [] });
steps.push({ k: 'cat', walk: r1([...G.CAT, ...G.TAIL]), catN: G.CAT.length, clip: null, els: [] });
const NAMES = [['彩虹拱', 'arches', 'arcos'], ['小花', 'flowers', 'flores'], ['葉片', 'leaves', 'hojas'], ['黑底白蛋', 'eggs on black', 'huevos en negro']];
for (let k = 0; k < 4; k++) {
  const f0 = G.CUTS[k], f1 = G.CUTS[k + 1];
  const els = G.BANDS[k].map(e => k === 3
    ? { u: (e.f - f0) / (f1 - f0), s: `<g transform="${e.ds[0].rot}"><ellipse cx="${e.e.x.toFixed(1)}" cy="${e.e.y.toFixed(1)}" rx="${(e.e.s * 0.72).toFixed(1)}" ry="${e.e.s.toFixed(1)}" fill="${G.PAPER}"/><ellipse cx="${e.e.x.toFixed(1)}" cy="${e.e.y.toFixed(1)}" rx="${(e.e.s * 0.3).toFixed(1)}" ry="${(e.e.s * 0.42).toFixed(1)}" fill="${G.INK}"/></g>`, d: e.ds.map(x => Dd(x, 2.8)).join('') }
    : { u: (e.f - f0) / (f1 - f0), s: e.ds.map(x => S(x, 2.8)).join(''), d: e.ds.map(x => Dd(x, 2.8)).join('') });
  const st = { k: 'band' + k, walk: r1(G.guide(k)), clip: 'moon', els };
  if (k === 3) { const o = [], n = []; for (let i = 0; i <= 40; i++) { const th = G.thAt(f0 + (f1 - f0) * i / 40); o.push(G.at(th, G.R)); n.push(G.at(th, G.rIn(th))); } st.fillO = r1(o); st.fillI = r1(n); }
  steps.push(st);
}
// 貓背：脊椎往下走，眼睛＋脊椎點
const eyes = [[562, 1062], [638, 1062]].map(([x, y]) => el(0.3, [G.almond(x, y, 30, 26), G.circ(x, y, 9), G.circ(x, y, 3)]))
  .concat([1010, 1100, 1140, 1180].map(y => el((y - 990) / 220, G.circ(600, y, 6))));
steps.push({ k: 'eyes', walk: [[600, 995], [600, 1200]], clip: 'cat', els: eyes });
// 臀部：左→右，螺旋＋小圓＋點描
const spir = [[538, 1150, 30, 0], [662, 1150, 30, Math.PI]].map(([x, y, r, rot]) => el((x - 480) / 260, G.poly(G.spiralPts(x, y, r, 2.4, rot))))
  .concat([[520, 1100], [680, 1100], [560, 1195], [640, 1195], [586, 1000], [614, 1000]].map(([x, y]) => el((x - 480) / 260, G.circ(x, y, 5))))
  .concat(G.STIPPLE.map(p => ({ u: (p[0] - 480) / 260, ...dot(p) })));
steps.push({ k: 'hips', walk: r1(G.spiralPts(600, 1150, 0, 0).length ? [[500, 1190], [550, 1135], [600, 1125], [650, 1135], [700, 1190]] : []), clip: 'cat', els: spir });
steps.push({ k: 'tail', walk: r1(G.TAIL), clip: null, els: G.TAIL_STR.map((d, i) => el(i / G.TAIL_STR.length, d)) });
// 天空：沿紙頂走，星星、蝴蝶、五線譜、月亮珠串
const sky = [];
G.STARS.forEach(([x, y, r]) => sky.push(el((x - 170) / 760, [G.poly([[x, 420], [x, y - r]]), G.star(x, y, r), G.circ(x, y, r * 0.18)])));
for (let i = 0; i < G.BFLY.length; i += 2) { const x = i < 2 ? 240 : 880; sky.push({ u: (x - 170) / 760, s: [G.BFLY[i], G.BFLY[i + 1]].map(d => S(d)).join(''), d: [G.BFLY[i], G.BFLY[i + 1]].map(d => Dd(d)).join('') }); }
G.STAFF.forEach(d => sky.push(el(0.72, d, 2))); sky.push({ u: 0.8, s: G.NOTES, d: '' });
G.BEADS.forEach(p => sky.push({ u: Math.min(0.98, (p[0] - 170) / 760), ...dot(p, 5) }));
steps.push({ k: 'sky', walk: [[180, 440], [920, 440]], clip: null, els: sky });
// 時間
const TOTAL = music.total, REVEAL = B[9].b, END = REVEAL + 3.5;
const breaths = B.map((b, i) => ({ i, a: b.a, m: b.m, b: b.b, sec: b.sec }));
const C = [[0.5, B[0].a - 0.3, '拿紙筆，跟章魚畫月亮上的貓', 'Grab a pen. Let\'s doodle a moon cat', 'Toma un lápiz: dibujemos un gato lunar'],
  [B[0].a, B[0].m, '吸——一彎月亮浮出來', 'In — a crescent moon appears', 'Inhala: aparece la luna'], [B[0].m, B[0].b, '吐——慢慢走，月亮變成墨水', 'Out — walk slowly, the moon turns to ink', 'Exhala: la luna se vuelve tinta'],
  [B[1].a, B[1].m, '吸——一隻貓的背影', 'In — a cat, seen from behind', 'Inhala: un gato de espaldas'], [B[1].m, B[1].b, '吐——吐得比吸的長一倍', 'Out — twice as long as the in-breath', 'Exhala: el doble de largo'],
];
for (let k = 0; k < 4; k++) { const b = B[2 + k], n = NAMES[k];
  C.push([b.a, b.m, `吸——月亮第 ${k + 1} 段：${n[0]}`, `In — moon part ${k + 1}: ${n[1]}`, `Inhala: parte ${k + 1}, ${n[2]}`], [b.m, b.b, k === 1 ? '吐——音樂換探戈，月亮開花' : '吐——走過去，紋路變深', k === 1 ? 'Out — tango time, the moon blooms' : 'Out — walk it, the pattern turns to ink', k === 1 ? 'Exhala: tango, la luna florece' : 'Exhala: el patrón se vuelve tinta']); }
C.push([B[6].a, B[6].m, '吸——貓背上一對眼睛', 'In — a pair of eyes on its back', 'Inhala: ojos en la espalda'], [B[6].m, B[6].b, '吐——沿著背脊往下走', 'Out — walk down the spine', 'Exhala: baja por la espalda'],
  [B[7].a, B[7].m, '吸——兩個螺旋', 'In — two spirals', 'Inhala: dos espirales'], [B[7].m, B[7].b, '吐——點點越往下越密', 'Out — dots, thicker toward the bottom', 'Exhala: puntos, más abajo más densos'],
  [B[8].a, B[8].m, '吸——尾巴的條紋', 'In — stripes on the tail', 'Inhala: rayas en la cola'], [B[8].m, B[8].b, '吐——走過尾巴，一條一條', 'Out — along the tail, stripe by stripe', 'Exhala: raya por raya'],
  [B[9].a, B[9].m, '吸——最後一口：星星', 'In — last breath: the stars', 'Inhala: última, las estrellas'], [B[9].m, B[9].b, '吐——掛上星星、蝴蝶、音符', 'Out — hang stars, butterflies, notes', 'Exhala: estrellas, mariposas, notas'],
  [REVEAL, END, '上陰影。留言你畫的月亮 🌙', 'Add shadow. Show us your moon 🌙', 'Sombrea. Muéstranos tu luna 🌙'], [END, TOTAL, '下次換一個圖案，一起畫', 'New pattern next time. Draw with us', 'Otro dibujo la próxima vez']);
const titles = { zh: '睡前放鬆呼吸｜吸4吐8 吐一口氣畫一筆・跟小章魚畫月亮上的貓 🐙 FeelFul',
  en: 'Sleep Breathing | 4-8 Breath — Doodle a Moon Cat with a Tiny Octopus 🐙 FeelFul',
  es: 'Respiración para dormir | 4-8: dibuja un gato lunar con un pulpito 🐙 FeelFul' };
for (const [k, v] of Object.entries(titles)) if ([...v].length > 100) throw k;
const captions = C.map(([a, b, zh, en, es]) => ({ a, b, zh, en, es }));
for (const c of captions) if ([...c.en].length > 48 || [...c.zh].length > 22) throw new Error(c.en + ' / ' + c.zh);
const out = { ep: 3, name: ['月亮上的貓', 'Moon Cat', 'Gato lunar'], inout: [4, 8], total: TOTAL, intro: B[0].a, reveal: REVEAL, end: END, breaths, steps,
  moon: r1(G.MOON), cat: r1(G.CAT), tail: r1(G.TAIL), seps: G.SEPS, music: 'StLouisBlues-靜心lofi拉丁.wav', captions, titles,
  colors: { ink: G.INK, dash: G.DASH, paper: G.PAPER } };
const p = path.resolve(__dirname, '../ad/src/levels/doodle03.json'); fs.writeFileSync(p, JSON.stringify(out));
console.log('ok', TOTAL, REVEAL, END, steps.map(s => s.k + ':' + s.els.length).join(' '), (fs.statSync(p).size / 1024).toFixed(0) + 'KB');
