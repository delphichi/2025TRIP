// 纏繞畫呼吸 EP04 長版（16:9，約 4 分 18 秒，24 口氣 吸4吐6）：沿用 gen_doodle04.js 的幾何與紋路（同一份亂數），
// 每條觸手分兩口氣（左右兩半各一種紋路），再加海草、泡泡、邊框珠串、水面波浪。配樂：茉莉花每小節倒 長版x4。
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(__dirname + '/gen_doodle04.js', 'utf8'); src = src.slice(0, src.indexOf('const steps = ['));
const G = new Function('require', '__dirname', src + ';return {INK,DASH,PAPER,r1,poly,rnd,cubic,S,Dd,circ,el,tentacle,pattern,TT,HC,HR,head,rr,star,VISOR,headEls,domeEls,BUB,bubEls,NAMES}')(require, __dirname);
const { r1, poly, el, circ, tentacle, pattern, TT, head, NAMES } = G;
const half = (t, c) => ({ at: (s, v) => t.at(s, c + v * 0.5), wOf: s => t.wOf(s) * 0.5, Ltot: t.Ltot });
const centerEls = (t) => { const out = []; for (let i = 0; i < t.C.length - 8; i += 6) out.push(el(i / t.C.length, poly(t.C.slice(i, i + 7)), 2.2)); return out; };
const PAIRS = { L1: ['suckers', 'stripes'], R1: ['scales', 'waves'], L2: ['spirals', 'checker'], R2: ['drops', 'stipple'],
  L3: ['stripes', 'scales'], R3: ['waves', 'suckers'], L4: ['checker', 'drops'], R4: ['stipple', 'spirals'] };
const ORD = ['L1', 'R1', 'L2', 'R2', 'L3', 'R3', 'L4', 'R4'];
const steps = [], cap = [];
steps.push({ paths: [{ id: 'head', pts: r1(head), closed: true, fill: true, z: 20 }], els: [] }); cap.push(['章魚的頭', 'the head', 'la cabeza']);
const visorWalk = [[469, 690], [611, 690], [655, 734], [611, 790], [469, 790], [425, 746], [469, 690]];
steps.push({ paths: [{ id: 'visorw', walk: visorWalk, z: 20 }], els: G.headEls.map((e, i) => ({ ...e, u: [0.1, 0.5, 0.7, 0.85, 0.95][i], z: 20 })) }); cap.push(['面罩和星星眼', 'visor and star eyes', 'visera y ojos']);
ORD.forEach((k, idx) => {
  const T = TT.find(x => x.k === k), t = T.g, z = 1 + idx, [pa, pb] = PAIRS[k];
  steps.push({ paths: [{ id: 't' + k, walk: r1(t.C), edges: [r1(t.left), r1(t.right)], band: r1(t.band), fill: true, z }],
    els: [...pattern(pa, half(t, -0.5)), ...centerEls(t)].map(e => ({ ...e, clip: 't' + k, z })) });
  cap.push([`第 ${idx + 1} 條觸手・左半：${NAMES[pa][0]}`, `tentacle ${idx + 1}, half A: ${NAMES[pa][1]}`, `tentáculo ${idx + 1}: ${NAMES[pa][2]}`]);
  steps.push({ paths: [{ id: 'w' + k, walk: r1(t.C), z }], els: pattern(pb, half(t, 0.5)).map(e => ({ ...e, clip: 't' + k, z })) });
  cap.push([`第 ${idx + 1} 條觸手・右半：${NAMES[pb][0]}`, `tentacle ${idx + 1}, half B: ${NAMES[pb][1]}`, `tentáculo ${idx + 1}: ${NAMES[pb][2]}`]);
});
steps.push({ paths: [{ id: 'dome', walk: r1(Array.from({ length: 41 }, (_, i) => { const a = Math.PI * 1.1 + i / 40 * Math.PI * 0.8; return [G.HC[0] + (G.HR + 2) * Math.cos(a), G.HC[1] + (G.HR + 2) * Math.sin(a)]; })), z: 21 }],
  els: G.domeEls.map(e => ({ ...e, clip: 'head', z: 21 })) }); cap.push(['頭頂的魚鱗', 'scales on the head', 'escamas']);
// 海草（從紙底往上長的帶子）
const weeds = [{ k: 'WL', c: [[180, 1470], [140, 1380], [215, 1300], [170, 1160]], curl: 1 }, { k: 'WR', c: [[905, 1470], [945, 1390], [870, 1300], [915, 1170]], curl: -1 }];
weeds.forEach((T, i) => { const t = tentacle(T);
  steps.push({ paths: [{ id: 't' + T.k, walk: r1(t.C), edges: [r1(t.left), r1(t.right)], band: r1(t.band), fill: true, z: 0 }],
    els: [...pattern('drops', half(t, -0.5)), ...pattern('stripes', half(t, 0.5)), ...centerEls(t)].map(e => ({ ...e, clip: 't' + T.k, z: 0 })) });
  cap.push([i ? '右邊的海草' : '左邊的海草', i ? 'seaweed, right' : 'seaweed, left', i ? 'alga derecha' : 'alga izquierda']); weeds[i].g = t; });
steps.push({ paths: [{ id: 'bub', walk: [[160, 1250], [160, 520]], z: 30 }], els: G.bubEls.map(e => ({ ...e, u: Math.random() * 0 + e.u * 0 + (G.bubEls.indexOf(e) / G.bubEls.length), z: 30 })) }); cap.push(['冒泡泡', 'bubbles', 'burbujas']);
// 水面波浪（紙頂）
const waveEls = []; for (let j = 0; j < 3; j++) for (let x0 = 120; x0 < 960; x0 += 60) { const p = []; for (let x = x0; x <= Math.min(960, x0 + 62); x += 4) p.push([x, 470 + j * 16 + 6 * Math.sin(x / 22 + j)]); waveEls.push(el((x0 - 120) / 840, poly(p), 2.4)); }
steps.push({ paths: [{ id: 'surf', walk: [[120, 440], [960, 440]], z: 30 }], els: waveEls.map(e => ({ ...e, z: 30 })) }); cap.push(['水面的波浪', 'waves on the surface', 'olas']);
// 邊框珠串（沿紙內緣一圈）
const frame = []; for (let i = 0; i <= 200; i++) { const f = i / 200, per = 2 * (800 + 1000); let d = f * per, x, y;
  if (d < 800) { x = 125 + d; y = 432; } else if ((d -= 800) < 1000) { x = 925 + 30; y = 432 + d; } else if ((d -= 1000) < 800) { x = 955 - d; y = 1468; } else { d -= 800; x = 125; y = 1468 - d * 1.036; } frame.push([x, y]); }
const beadEls = frame.filter((_, i) => i % 3 === 0).map((p, i, a) => ({ u: i / a.length, s: `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${G.INK}"/>`, d: `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="none" stroke="${G.DASH}" stroke-width="1.5"/>`, z: 31 }));
steps.push({ paths: [{ id: 'frame', walk: r1(frame), z: 31 }], els: beadEls }); cap.push(['一圈珠串邊框', 'a frame of beads', 'marco de cuentas']);
// 時間
const T0 = 0.5, INTRO = 10, IN = 4, OUT = 6, N = steps.length;
if (N !== 24) throw new Error('steps ' + N);
const breaths = steps.map((_, i) => { const a = T0 + INTRO + i * (IN + OUT); return { i, a, m: a + IN, b: a + IN + OUT }; });
const REVEAL = breaths[N - 1].b, END = REVEAL + 4, TOTAL = REVEAL + 7.5;
const C = [[0.5, breaths[0].a - 0.3, '拿紙筆，跟章魚畫 4 分鐘', 'Grab a pen. Four minutes of doodling', 'Toma un lápiz: cuatro minutos']];
breaths.forEach((b, i) => { const [zh, en, es] = cap[i];
  C.push([b.a, b.m, `吸——${zh}`, `In — ${en}`, `Inhala: ${es}`]);
  const quiet = i >= 4 && i < 20;  // 中段字幕少一點，讓人放空
  C.push([b.m, b.b, quiet ? '吐——慢慢吐完' : i === 0 ? '吐——慢慢走一圈' : '吐——走過去，變成墨水', quiet ? 'Out — slowly, all the way' : i === 0 ? 'Out — walk slowly around' : 'Out — walk it into ink', quiet ? 'Exhala despacio' : 'Exhala: se vuelve tinta']); });
C.push([REVEAL, END, '上陰影。留言你最喜歡哪一條 🐙', 'Add shadow. Which tentacle is your favorite? 🐙', 'Sombrea. ¿Cuál es tu favorito? 🐙'], [END, TOTAL, '下次換一個圖案，一起畫', 'New pattern next time. Draw with us', 'Otro dibujo la próxima vez']);
const captions = C.map(([a, b, zh, en, es]) => ({ a, b, zh, en, es }));
for (const c of captions) if ([...c.en].length > 48 || [...c.zh].length > 22) throw new Error(c.en + ' / ' + c.zh);
const titles = { zh: '4 分鐘放鬆呼吸｜吸4吐6 靜心畫畫・跟小章魚畫八條觸手纏繞畫 🐙 FeelFul',
  en: '4-Min Relaxing Breath | 4-6 Breathing — Doodle Eight Tentacles with a Tiny Octopus 🐙 FeelFul',
  es: 'Respiración relajante 4 min | 4-6: dibuja ocho tentáculos con un pulpito 🐙 FeelFul' };
for (const [k, v] of Object.entries(titles)) if ([...v].length > 100) throw k;
const shade = [...TT.map(T => ({ d: poly(r1(T.g.right.slice(0, 80))), w: 30, o: 0.6, clip: 't' + T.k })), ...weeds.map(T => ({ d: poly(r1(T.g.right.slice(0, 80))), w: 30, o: 0.5, clip: 't' + T.k })),
  { d: poly(r1(head.slice(61))), w: 60, o: 0.55, clip: 'head' }, { d: poly(r1(head.slice(0, 61))), w: 40, o: 0.35, clip: 'head' }];
const out = { ep: 4, tag: '-long', long: true, name: ['章魚觸手 長版', 'Tentacles (long)', 'Tentáculos (largo)'], inout: [IN, OUT], total: TOTAL, intro: breaths[0].a, reveal: REVEAL, end: END, breaths, steps, shade, captions, titles,
  music: '茉莉花-倒過來-靜心lofi拉丁-每小節倒-長版x4.wav',
  theme: { ink: G.INK, dash: G.DASH, paper: G.PAPER, bg0: '#14444c', bg1: '#0b2a32', inCol: '#2f8f8a', outCol: '#28a8d8', soft: '#a8d8d2', sub: '#d9f1ee' },
  intro_txt: { zh: ['吐一口氣，畫一筆', 'EP4 長版 · 章魚觸手', '吸 4 秒・吐 6 秒・24 口氣・4 分鐘'], en: ['Breathe out, draw a line', 'EP4 LONG · TENTACLES', 'In 4 · Out 6 · 24 breaths · 4 minutes'] },
  final: { octo: [830, 560], sign: [250, 660] } };
const p = path.resolve(__dirname, '../ad/src/levels/doodle04L.json'); fs.writeFileSync(p, JSON.stringify(out));
console.log('ok', TOTAL, N, steps.map(s => s.els.length).join(' '), (fs.statSync(p).size / 1024).toFixed(0) + 'KB');
