/* ── 《毒花危機》2D 動畫（2026-10-26）──
   畫角色、花、介面的函式來自 ../kf.html（build.py 會接在前面）；這裡只管「每一秒畫什麼、鏡頭在哪」。
   用法：anim.html?t=秒（抽查）；&render=1&from=格&to=格（整段輸出到 frame_server）
   時間表來自 timeline.json（lines.py＋vo/meta.json 產生）。註解一律用區塊註解。 */
const Q = new URLSearchParams(location.search);
const FPS = 30;
const TL = await (await fetch('timeline.json')).json();
const T_END = TL.T_END, ROUNDS = TL.rounds, PHS = TL.ph;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eseg = (t, a, b) => ease(seg(t, a, b));
const backOut = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

/* 品牌 logo 內嵌成 data URI（SVG 當圖片時不能讀外部檔）*/
const LOGO = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(await (await fetch('../../品牌/logo-simple-color-whitevisor.svg')).text())));

const DEFS = `
  <radialGradient id="head" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#f9c4de"/><stop offset="1" stop-color="${PINK2}"/></radialGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#dff3ff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#cfc6ff" stop-opacity="0.18"/><stop offset="1" stop-color="#b9a8ff" stop-opacity="0.32"/></linearGradient>
  <radialGradient id="iris" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#b08cff"/><stop offset="0.55" stop-color="#6a3fd8"/><stop offset="1" stop-color="#2a1570"/></radialGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#fff6c0" stop-opacity="0.9"/><stop offset="0.5" stop-color="#ffe9a8" stop-opacity="0.35"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
  <radialGradient id="orb" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#bff6ff"/><stop offset="1" stop-color="#8b9cff"/></radialGradient>
  <linearGradient id="barg" x1="0" x2="1"><stop offset="0" stop-color="#7fe9ff"/><stop offset="1" stop-color="#c9a2ff"/></linearGradient>
  <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#bff6ff" stop-opacity="0.2"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>
  <radialGradient id="scope"><stop offset="0.42" stop-color="#000" stop-opacity="0"/><stop offset="0.5" stop-color="#000" stop-opacity="0.75"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>
  <radialGradient id="vign"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>
  <filter id="softglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.8" fill="#c94f12" opacity="0.55"/></pattern>
  <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#a259ff"/></marker>`;

/* ── 狀態（全片共用）── */
const FL = [[180, 700, 1], [380, 760, 1.1], [600, 690, 0.9], [1320, 700, 0.9], [1540, 760, 1.1], [1760, 690, 1], [260, 900, 1.2], [1660, 910, 1.2]];
const FCOL = ['#ff9ccf', '#ffd36b', '#9fd8ff', '#c9a2ff'], FCOL2 = ['#ffb0d0', '#ffe08a', '#bfe6ff', '#e0c8ff'];
const G1 = [2, 1, 0, 6], G2 = [3, 4, 7, 5];
function lit(t) {
  const a = FL.map(() => 0);
  if (t >= 105) return a.map(() => (t < 165 ? 0.6 : 0.8));
  G1.forEach((k, i) => { a[k] = clamp((t - (55 + i * 0.9)) / 0.6); });
  G2.forEach((k, i) => { a[k] = clamp((t - (78 + i * 0.9)) / 0.6); });
  return a;
}
function energy(t) {
  if (t < 55) return 0; if (t < 59) return 0.30 * eseg(t, 55, 59); if (t < 61) return 0.30; if (t < 67) return lerp(0.30, 0.35, seg(t, 61, 67));
  if (t < 78) return 0.35; if (t < 82) return lerp(0.35, 0.85, eseg(t, 78, 82)); if (t < 84) return 0.85; if (t < 90) return lerp(0.85, 1, seg(t, 84, 90)); return 1;
}
function repair(t) {
  if (t < 130) return 0; if (t < 136) return 0.25 * seg(t, 130, 136);
  if (t < 144) return 0.25 + 0.25 * eseg(t, 137, 138) + 0.25 * eseg(t, 139.6, 140.6);
  if (t < 165) return 0.75; if (t < 177) return lerp(0.75, 1, eseg(t, 165, 177)); return 1;
}
function phase(t) {
  for (let r = 0; r < ROUNDS.length; r++) { let s = ROUNDS[r];
    for (let k = 0; k < 3; k++) { const d = PHS[k]; if (t >= s && t < s + d) return { r, name: ['in', 'hold', 'out'][k], el: t - s, d }; s += d; } }
  return null;
}
const awaEye = (t, def = 'in') => { const p = phase(t); return p ? p.name : def; };
const flowers = (t, l = lit(t), col = FCOL) => FL.map(([x, y, s], i) => flower(x, y, s, col[i % 4], l[i])).join('');
const mark = (x, y, t, t0) => t < t0 ? '' : `<g transform="translate(${x},${y - 60 - 10 * Math.abs(Math.sin((t - t0) * 6))})">${T(0, 0, '▼', 44, '#ffe36b', INK, 7)}</g>`;
/* 光點流：從多個來源點流向目標 */
function flow(t, srcs, to, n, speed = 0.7, col = '#fff3a8') {
  let s = '';
  for (let i = 0; i < n; i++) { const [sx, sy] = srcs[i % srcs.length], u = ((t * speed + hash(i)) % 1), e = u * u;
    const x = lerp(sx, to[0], e) + Math.sin(i + t * 3) * 14 * (1 - e), y = lerp(sy, to[1], e) - Math.sin(Math.PI * u) * 60;
    s += `<circle cx="${x}" cy="${y}" r="${4 + hash(i + 7) * 5}" fill="${col}" opacity="${0.9 * Math.sin(Math.PI * u)}"/>`; }
  return s;
}
function swirl(t, cx, cy, R, n, col = '#bff6ff', speed = 1) {
  let s = '';
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + t * speed, h = ((t * 0.4 + i / n) % 1);
    s += `<circle cx="${cx + Math.cos(a) * R}" cy="${cy + 40 - h * 260 + Math.sin(a) * R * 0.25}" r="${5 + (i % 3) * 2}" fill="${col}" opacity="${0.85 * Math.sin(Math.PI * h)}"/>`; }
  return s;
}
function petals(t, n = 16) {
  let s = '';
  for (let i = 0; i < n; i++) { const u = ((t * 0.05 + hash(i)) % 1), x = (hash(i + 3) * 1.3 - 0.15) * W + u * 500, y = -40 + u * 1150 + Math.sin(t * 0.8 + i) * 20;
    s += `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="${['#ffb0d0', '#ffe08a', '#fff'][i % 3]}" opacity="0.85" transform="rotate(${(t * 40 + i * 50) % 360} ${x} ${y})"/>`; }
  return s;
}
const pop = (t, t0, x, y, txt, size, fill, st) => { const u = (t - t0); if (u < 0 || u > 1.6) return ''; const k = 0.6 + 0.4 * backOut(clamp(u / 0.18));
  return `<g opacity="${clamp((1.6 - u) / 0.3)}" transform="translate(${x},${y - u * 30}) scale(${k})">${T(0, 0, txt, size, fill, st, 10)}</g>`; };
const sparkleBurst = (t, t0, x, y, col = '#ffe36b') => { const u = (t - t0) / 0.8; if (u < 0 || u > 1) return '';
  return `<g transform="translate(${x},${y})" opacity="${1 - u}">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M0,0 L${Math.cos(i * 0.785) * (30 + u * 110)},${Math.sin(i * 0.785) * (30 + u * 110)}" stroke="${col}" stroke-width="${10 - u * 6}" stroke-linecap="round"/>`).join('')}</g>`; };
function potAnim(x, y, u) {   /* u: 0 正面 → 1 轉 180° 看到背面標籤 */
  const sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * u)));
  return `<g transform="translate(${x},0) scale(${sx},1) translate(${-x},0)">${pot(x, y, 1.0, u > 0.5)}</g>`;
}
const checkpoint = (x, y, glow) => `<g transform="translate(${x},${y})"><circle cy="-60" r="${70 + glow * 30}" fill="url(#halo)" opacity="${0.6 + glow * 0.4}"/><rect x="-40" y="-120" width="80" height="150" rx="14" fill="#7fe9ff" stroke="${INK}" stroke-width="7"/><circle cy="-60" r="26" fill="#fff" opacity="0.85"/>${T(0, 50, 'SAVE', 24, '#fff', INK, 6, 900, 'Avenir Next')}</g>`;
const statusIcon = (x, y, s, col) => `<g transform="translate(${x},${y}) scale(${s})"><circle r="90" fill="${col}" stroke="${INK}" stroke-width="10"/><path d="M0,0 m0,-46 a46,46 0 1,1 -2,0 m2,22 a24,24 0 1,0 2,0" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/></g>`;

/* ── 段落（每段回傳 world 畫面與鏡頭 cam=[cx,cy,倍率,傾斜]）── */
const DUCK_L2 = () => duck(1360, 830, 0.7, 'down', -82);
const S = [];
const add = (a, b, f) => S.push([a, b, f]);
const POIS = () => flower(1180, 650, 1.1, '#a259ff', 0, 'poison');
/* L1 毒花陷阱 */
add(0, 6, t => { const x = lerp(-160, 700, eseg(t, 0.2, 5.6)), cs = [[280, 560], [450, 540], [620, 560]];
  let w = bg() + flowers(t) + POIS() + `<circle cx="1180" cy="650" r="${90 + 40 * Math.max(0, Math.sin((t - 1.2) * 3))}" fill="url(#halo)" opacity="${t > 1.2 && t < 2.4 ? 0.9 : 0.25}"/>`;
  cs.forEach(([cx, cy], i) => { if (x < cx - 30) w += coins(cx, cy + Math.sin(t * 4 + i) * 6); else w += pop(t, 0.2 + (cx + 160) / 860 * 5.4 * 0.62, cx, cy - 40, '+10 COINS', 40, '#ffe36b', INK); });
  w += duck(x, 640 - Math.abs(Math.sin(t * 7)) * 14, 1, 'happy', -6);
  return { w, cam: [lerp(960, 900, eseg(t, 0, 6)), lerp(540, 560, eseg(t, 0, 6)), lerp(1, 1.15, eseg(t, 0, 6)), 0] }; });
add(6, 9, t => ({ w: bg() + flowers(t) + POIS() + duck(760, 640, 1, 'happy', lerp(-6, 4, eseg(t, 6, 6.4))) + pop(t, 6.3, 1190, 470, 'ITEM FOUND!', 50, '#fff', '#a259ff'),
  cam: [880, 560, 1.75, 0] }));
add(9, 12, t => ({ w: bg() + flowers(t) + POIS() + duck(lerp(760, 960, eseg(t, 9.6, 11.8)), 640 - Math.abs(Math.sin(t * 6)) * 8, 1, 'happy', 4) + sparkleBurst(t, 10.4, 1180, 620, '#fff36b'),
  cam: [1180, 600, lerp(2.8, 3.1, seg(t, 9, 12)), 0] }));
add(12, 15, t => { const bite = t > 12.4;
  return { w: bg() + flowers(t) + POIS() + (bite ? `<circle cx="1150" cy="625" r="30" fill="#e8d6ff"/>` : '') + duck(1000, 690, 1, t < 13.6 ? 'happy' : 'dizzy', lerp(4, 16, eseg(t, 12, 12.4)), false, t < 12.4 ? lerp(0, 0.6, eseg(t, 12, 12.4)) : 0.6) ,
    cam: [1110, 540, lerp(3.6, 3.9, seg(t, 12, 15)), 0], snap: ['NOM!', 12.4, 1350, 300] }; });
add(15, 19, t => { const r = 60 + ((t - 15) % 1.3) / 1.3 * 380;
  return { w: bg('rgba(140,60,220,.18)') + flowers(t) + POIS() + ripple(1000, 650, [r, r * 0.7, r * 0.45]) + duck(1000, 700, 1, 'dizzy', -16 + Math.sin(t * 5) * 12),
    cam: [990, 580, 2.1, lerp(0, -12, eseg(t, 15, 17))], tint: 'rgba(140,60,220,.12)' }; });
add(19, 23, t => { const a = t * 260;
  return { w: bg('rgba(140,60,220,.2)') + flowers(t) + POIS() + duck(1000, 700, 1, 'dizzy', Math.sin(t * 6) * 22) +
      `<g transform="translate(1040,430) rotate(${a})">${[0, 1, 2].map(i => `<path d="M0,0 m-44,0 a44,44 0 1,1 88,0" transform="rotate(${i * 120})" fill="none" stroke="#a259ff" stroke-width="9" marker-end="url(#arr)"/>`).join('')}</g>`,
    cam: [1000, 560, 2.3, -12 + Math.sin(t * 2.5) * 3], tint: 'rgba(140,60,220,.14)' }; });
add(23, 27, t => { const u = eseg(t, 23, 24.1);
  return { w: bg('rgba(140,60,220,.16)') + flowers(t) + POIS() + duck(lerp(1000, 1050, u), lerp(700, 800, u), 0.95, 'down', lerp(-20, -82, u)),
    cam: [lerp(1000, 980, u), lerp(580, 640, u), lerp(1.8, 1.25, eseg(t, 23.6, 26)), lerp(-8, 0, u)] }; });
/* Awaluz7 英雄進場 */
add(27, 31, t => { const x = lerp(-260, 680, eseg(t, 27.2, 29.4)), moving = t < 29.4;
  const lines = moving ? Array.from({ length: 7 }, (_, i) => `<path d="M${x - 260 - hash(i) * 200},${520 + i * 34} l${-180 - hash(i + 2) * 160},0" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`).join('') : '';
  return { w: bg() + flowers(t) + POIS() + duck(1050, 800, 0.95, 'down', -82) + lines + awa(x, 620, 0.85, 'in', TENTS_IDLE, 'o'),
    cam: [clamp(x + 60, 560, 1360), 640, 1.6, 0] }; });
const L1two = (t, extra = '') => bg() + flowers(t) + POIS() + duck(1050, 800, 0.95, 'down', -82) + awa(700, 620, 0.85, 'in', TENTS_IDLE, t > 31.2 && t < 34.8 ? 'grin' : 'smile') + extra;
add(31, 35, t => ({ w: L1two(t), cam: [880, 640, 1.25, 0] }));
add(35, 40, t => ({ w: L1two(t, ORB(790, 470, 16 * eseg(t, 35.4, 36.4) * (1 + 0.08 * Math.sin(t * 6))) + sparkleBurst(t, 39.5, 790, 470, '#b6ffda')), cam: [760, 520, 2.6, 0] }));
add(40, 45, t => ({ w: L1two(t, ORB(790, 470, 16) + G1.map((k, i) => mark(FL[k][0], FL[k][1], t, 40.4 + i * 0.5)).join('')), cam: [960, 540, 1, 0] }));
/* L2 花園蓄能 */
const L2base = (t, eye, tents, mouth = 'smile', orbR = 18 + 50 * energy(t), extra = '') => bg() + flowers(t) + DUCK_L2() + awa(860, 640, 0.95, eye, tents, mouth) + extra + ORB(860, 470 - (orbR - 18) * 0.6, orbR, t >= 90.3);
add(45, 50, t => ({ w: L2base(t, 'in', t < 46 ? TENTS_IDLE : TENTS_RING, 'smile', 18 * eseg(t, 45.8, 46.6)), cam: [860, 560, 1.5, 0] }));
add(50, 55, t => ({ w: L2base(t, 'in', TENTS_RING, 'smile', 18 * (0.85 + 0.15 * Math.abs(Math.sin(t * 4)))), cam: [860, 520, 2.0, lerp(0, 5, seg(t, 50, 55))] }));
const breathCam = (t, a, cx, cy, z0, z1) => { const p = phase(t); if (!p) return [cx, cy, z0, 0];
  const z = p.name === 'in' ? lerp(z0, z1, ease(p.el / p.d)) : p.name === 'hold' ? z1 : lerp(z1, z0, ease(p.el / p.d)); return [cx, cy, z, 0]; };
add(55, 67, t => { const p = phase(t), on = p && p.name === 'in', srcs = G1.map(k => [FL[k][0], FL[k][1]]);
  return { w: L2base(t, awaEye(t), TENTS_RING, 'smile', undefined, (on ? flow(t, srcs, [860, 450], 26, 0.8) : p && p.name === 'out' ? swirl(t, 860, 430, 110, 14, '#fff3a8', 0.8) : '')),
    cam: breathCam(t, 55, 860, 560, 1.15, 1.45) }; });
add(67, 72, t => ({ w: L2base(t, 'out', TENTS_RING), cam: [860, 560, 1.3, 0], dim: 0.45, big: { label: 'ENERGY', v: energy(t), blink: t > 68 } }));
add(72, 75, t => ({ w: L2base(t, 'hold', TENTS_IDLE, 'o'), cam: [860, 520, 2.5, 0] }));
add(75, 78, t => ({ w: L2base(t, 'in', TENTS_IDLE) + G2.map((k, i) => mark(FL[k][0], FL[k][1], t, 75.4 + i * 0.4)).join(''), cam: [lerp(1150, 1450, eseg(t, 75, 77.8)), 700, 1.45, 0] }));
add(78, 90, t => { const p = phase(t), on = p && p.name === 'in', srcs = G2.map(k => [FL[k][0], FL[k][1]]);
  return { w: L2base(t, awaEye(t), TENTS_RING, 'smile', undefined, on ? flow(t, srcs, [860, 440], 30, 0.8) : p && p.name === 'out' ? swirl(t, 860, 420, 130, 16, '#fff3a8', 0.8) : ''),
    cam: breathCam(t, 78, 1080, 600, 1.0, 1.25) }; });
add(90, 95, t => ({ w: L2base(t, 'out', TENTS_RING, 'grin') + sparkleBurst(t, 90.3, 860, 410, '#ffd84a'), cam: [860, 410, lerp(3.6, 4.0, seg(t, 90, 95)), 0] }));
add(95, 100, t => ({ w: bg() + flowers(t) + DUCK_L2() + awa(860, 660, 0.95, 'out', TENTS_RING, 'grin') + ORB(860, 360, 70, true), cam: [860, 580, 1.65, 0] }));
add(100, 105, t => ({ w: bg() + flowers(t) + DUCK_L2() + awa(860, 660, 0.95, 'out', TENTS_RING, 'grin') + ORB(860, 360, 70, true) + (Math.floor(t * 2) % 2 ? `<g transform="translate(1440,690)"><rect x="-90" y="-28" width="180" height="56" rx="12" fill="#2a2b33" stroke="${INK}" stroke-width="5"/>${T(0, 0, 'STANDBY…', 26, '#7fe9ff', INK, 0, 900, 'Avenir Next')}</g>` : ''),
  cam: [1380, 780, 2.5, 0] }));
/* L3 鎖定目標 */
const DUCK_L3 = (state = 'down') => duck(1300, 720, 1, state, -40);
const L3base = (t, eye, orb, extra = '', state = 'down', mouth = 'smile') => bg() + flowers(t) + awa(560, 640, 0.9, eye, TENTS_PUSH, mouth) + DUCK_L3(state) + extra + orb;
add(105, 112, t => { const rx = 1300 + Math.sin(t * 1.7) * 70, ry = 650 + Math.cos(t * 2.3) * 50;
  return { w: L3base(t, 'in', ORB(840, 600, 60, true), reticle(rx, ry, 130, '#ff5a6a')), cam: [1290, 650, 1.9, 0], scope: true }; });
add(112, 118, t => ({ w: L3base(t, 'in', ORB(840 + Math.sin(t * 40) * 6, 600 + Math.cos(t * 33) * 5, 60, true), '', 'down', 'o'), cam: [820, 610, 1.5, 0] }));
add(118, 124, t => t < 120.8 ? { w: L3base(t, 'in', ORB(840, 600, 60, true)), cam: [1270, 600, 2.3, 0] }
  : { w: L3base(t, 'in', ORB(840, 600, 60, true), reticle(1300, 650, 200, '#ff5a6a')), cam: [960, 620, 1.3, 0], bullet: eseg(t, 122.6, 123.4) });
add(124, 130, t => { const p = phase(t), u = p.name === 'in' ? ease(p.el / p.d) : 1, locked = p.name === 'hold';
  return { w: L3base(t, awaEye(t), ORB(840, 600, 60 + 8 * u, true), reticle(1300, 650, lerp(200, 110, u), locked ? '#5dff9e' : u > 0.6 ? '#ffd23f' : '#ff5a6a') + (locked ? pop(t, 128.05, 1300, 480, 'TARGET LOCKED', 52, '#b6ffda', '#0f4a38') : '')),
    cam: [lerp(1050, 1250, u), lerp(630, 640, u), lerp(1.3, 1.9, u), 0], bullet: 1 }; });
add(130, 136, t => { const u = eseg(t, 130.1, 135.6), ox = lerp(840, 1290, u), oy = lerp(600, 650, u) - Math.sin(Math.PI * u) * 70;
  const beam = `<path d="M840,600 Q${(840 + ox) / 2},${Math.min(600, oy) - 90} ${ox},${oy}" stroke="url(#beam)" stroke-width="${46 + 20 * u}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  return { w: L3base(t, 'out', beam + ORB(ox, oy, 60, true), '', 'down', 'o'), cam: [lerp(900, 1180, u), lerp(600, 640, u), lerp(2.0, 1.35, u), 0], bullet: 1 - eseg(t, 130, 132) }; });
add(136, 144, t => ({ w: L3base(t, 'out', '', swirl(t, 1300, 640, 150, 20, '#bff6ff', 1.4) + `<circle cx="1300" cy="650" r="${170 + Math.sin(t * 3) * 10}" fill="none" stroke="#ffd84a" stroke-width="10" opacity="0.6"/>`), cam: [1150, 640, 1.4, 0] }));
add(144, 150, t => ({ w: L3base(t, 'out', '', '', t < 144.3 ? 'down' : 'half'), cam: [1263, 522, 4.0, 0] }));
add(150, 158, t => ({ w: L3base(t, 'in', '', '', 'half'), cam: [560, 540 + Math.sin(t * 3) * 6, 2.3, 0] }));
add(158, 165, t => ({ w: L3base(t, 'in', '', '', 'half'), cam: [1000, 620, 1.2, 0], dim: 0.45, big: { label: 'REPAIR', v: repair(t), blink: true } }));
/* L4 修復完成 */
add(165, 177, t => ({ w: bg() + flowers(t) + awa(560, 640, 0.9, awaEye(t), TENTS_PUSH) + DUCK_L3(t < 176 ? 'half' : 'recover') + swirl(t, 1300, 650, 160, 24, '#bff6ff', phase(t) && phase(t).name === 'hold' ? 0.3 : 1.2),
  cam: breathCam(t, 165, 930, 620, 1.15, 1.4) }));
add(177, 182, t => ({ w: bg() + flowers(t) + awa(560, 640, 0.9, 'out', TENTS_IDLE, 'grin') + DUCK_L3('recover'), cam: [1000, 620, 1.2, 0], dim: 0.5,
  icon: { s: t < 179.4 ? 1 : 1 - eseg(t, 179.4, 180.2), col: t < 178.2 ? '#8a3fd8' : '#9a96a8' } }));
add(182, 188, t => ({ w: bg() + flowers(t) + awa(560, 640, 0.9, 'out', TENTS_IDLE, 'grin') + duck(1300, 720, 1, 'recover', -40 + (Math.abs(t - 183) < 0.15 || Math.abs(t - 184.6) < 0.15 ? 8 : 0)), cam: [1290, 600, 2.2, 0] }));
add(188, 196, t => { const up = eseg(t, 188.3, 189.6), hop = t > 191.4 && t < 192.2 ? Math.sin(Math.PI * (t - 191.4) / 0.8) * 70 : 0;
  return { w: bg() + flowers(t) + awa(560, 640, 0.9, 'out', TENTS_IDLE, 'grin') + duck(1300, lerp(720, 700, up) - hop, 1, 'recover', lerp(-40, 0, up), false, eseg(t, 193, 193.8)) + sparkleBurst(t, 193.2, 1380, 420, '#ffe36b') + sparkleBurst(t, 193.5, 1200, 460, '#7fe9ff'),
    cam: [lerp(1150, 1300, eseg(t, 188, 194)), lerp(640, 560, eseg(t, 188, 194)), lerp(1.35, 1.8, eseg(t, 188, 194)), 0] }; });
add(196, 205, t => ({ w: bg() + flowers(t) + awa(640, 650, 0.9, 'out', TENTS_IDLE, 'grin') + duck(1180, 710, 0.95, 'recover', -4, true), cam: [930, 640, 1.3, 0], badge: t >= 199.5 && t < 202.8 ? t : 0 }));
/* 冷卻區（無介面）*/
const SUN = (t, extra = '') => bg('', 'sunset') + flowers(t, FL.map(() => 0.5), FCOL2) + extra;
add(205, 225, t => ({ w: SUN(t, checkpoint(1320, 690, 0.3 + 0.2 * Math.sin(t))) + awa(760, 700, 0.8, 'rest', TENTS_SIT) + duck(1060, 720, 0.85, 'recover', -4, true) + petals(t),
  cam: [lerp(1040, 960, eseg(t, 205, 225)), lerp(640, 540, eseg(t, 205, 225)), lerp(1.35, 1.0, eseg(t, 205, 225)), 0], calm: true }));
add(225, 232, t => ({ w: SUN(t, checkpoint(1320, 690, t > 226 ? 1 : 0.4)) + awa(760, 700, 0.8, 'out', TENTS_SIT, 'grin') + duck(1060, 720, 0.85, 'recover', -4, true, t > 225.3 && t < 226.4 ? 0.5 : 0) + sparkleBurst(t, 225.7, 905, 560, '#fff36b') + petals(t),
  cam: [910, 640, 1.45, 0] }));
add(232, 240.5, t => ({ w: SUN(t, checkpoint(1320, 690, 0.6)) + awa(760, 700, 0.8, 'out', TENTS_SIT, 'grin') + duck(1060, 720, 0.85, 'recover', -4, true) + petals(t), cam: [lerp(910, 960, eseg(t, 232, 236)), lerp(640, 540, eseg(t, 232, 236)), lerp(1.45, 1.0, eseg(t, 232, 236)), 0], end: t }));
/* 彩蛋 */
const EGG = (t, duckSvg, potU, extra = '', awaSvg = awa(560, 700, 0.8, 'rest', TENTS_SIT)) => SUN(t) + awaSvg + duckSvg + potAnim(1460, 760, potU) + extra;
add(240.5, 243.4, t => ({ w: EGG(t, duck(960, 700, 0.9, 'sneak', 0, true), 0) + (t > 242 ? T(1180, 470, '？', 90, '#fff', INK, 10) : ''),
  cam: t < 241.3 ? [1460, 640, 2.4, 0] : [lerp(1460, 960, eseg(t, 241.3, 241.9)), lerp(640, 560, eseg(t, 241.3, 241.9)), lerp(2.4, 1.9, eseg(t, 241.3, 241.9)), 0], savedGhost: true }));
add(243.4, 246.5, t => { const tx = lerp(520, 0, eseg(t, 244.2, 244.7));
  return { w: EGG(t, duck(960, 720, 0.9, 'happy', 6, false, eseg(t, 243.6, 244.4) * 1.5), eseg(t, 244.8, 245.6), `<g transform="translate(${tx},0)">${tentacle('M1960,560 C1800,520 1640,560 1560,640 C1530,670 1540,700 1530,720')}</g>`,
    awa(420, 700, 0.75, 'in', TENTS_SIT, 'o')), cam: [1150, 640, 1.3, 0], tint: 'rgba(200,20,40,.08)' }; });
add(246.5, 251, t => t < 247.4 ? { w: EGG(t, duck(960, 720, 0.9, 'frozen', 0, false, 1.5), 1), cam: [1460, 820, 3.0, 0] }
  : { w: EGG(t, duck(980, 720, 0.9, 'frozen', -4, true), 1, fruit(lerp(760, 840, eseg(t, 247.6, 248.3)), 660, 1.0) + pop(t, 249.0, 1120, 430, 'DING!', 90, '#fff36b', '#e8467a'), awa(640, 700, 0.8, 'out', TENTS_PUSH, 'grin')),
      cam: [1000, 620, 1.6, 0], black: eseg(t, 250.2, 250.6), ach: t >= 249.0 });

/* ── 介面 ── */
const LEVELS = [[0.8, 'LEVEL 1', '毒花陷阱'], [45, 'LEVEL 2', '花園蓄能'], [105, 'LEVEL 3', '鎖定目標'], [165, 'LEVEL 4', '修復完成']];
const UI = [[47.0, 2.4, 'CHARGE MODE ACTIVATED', ''], [75.6, 2.2, 'BONUS ENERGY ZONE DETECTED', ''], [119.6, 1.2, 'AIM ASSIST ACTIVATED', ''],
  [130.1, 2.4, 'HEALING BURST!', '', 'burst'], [136.6, 2.6, 'REPAIR IN PROGRESS…', ''], [205.2, 2.6, 'COOLDOWN', '', 'soft']];
const NAME = { duck: ['小鴨', '#ff8a3d'], awa: ['Awaluz7', '#ff7ab8'] };
function sysText(main, sub, a, kind) {
  const warn = /WARNING|SECRET|ERROR/.test(main);
  const [col, st] = kind === 'burst' ? ['#fff36b', '#e8467a'] : kind === 'soft' ? ['#fff', '#8b5cf6'] : warn ? ['#ffd23f', '#a3122e'] : ['#b6ffda', '#2c6a58'];
  return `<g opacity="${a}">${T(W / 2, 300, main, kind === 'burst' ? 84 : 64, col, st, 12)}${sub ? T(W / 2, 372, sub, 44, '#fff', st, 8, 800, 'PingFang TC') : ''}</g>`;
}
function hud(t, f) {
  let h = '';
  const fade = (a, b, fi = 0.2, fo = 0.3) => clamp((t - a) / fi) * clamp((b - t) / fo);
  if (f.calm || f.end) { /* 冷卻區只留對白 */ }
  else {
    for (const [a, lv, nm] of LEVELS) if (t >= a && t < a + 2.8) h += `<g opacity="${fade(a, a + 2.8)}">${level(lv, nm)}</g>`;
    if (t >= 23.6 && t < 40) h += `<g opacity="${fade(23.6, 40)}">${pill(60, 140, 'STATUS: POISONED', '#8a3fd8', 380)}${pill(60, 210, 'TEAMMATE DOWN', '#d6336c', 380)}</g>`;
    if (t >= 35.0 && t < 45) h += `<g opacity="${fade(35, 45)}">${quest('NEW QUEST', ['RESTORE 小鴨', `ENERGY ${Math.round(energy(t) * 100)}%`, 'TARGET: 小鴨'])}</g>`;
    if (t >= 40 && t < 105 && !f.big) h += bar('ENERGY', energy(t));
    if (t >= 130 && t < 182 && !f.big) h += bar('REPAIR', repair(t));
    const p = phase(t);
    if (p) { const nm = { in: 'CHARGE', hold: 'FOCUS', out: 'RELEASE' }[p.name]; h += cue(nm, Math.ceil(p.d - p.el - 1e-6), p.el / p.d, p.d); }
    else if (t >= 52 && t < 55) h += `<g opacity="${fade(52, 55, 0.3, 0.05)}"><circle cx="1700" cy="560" r="150" fill="rgba(24,16,56,.55)"/>${T(1700, 545, 'READY', 54, '#fff', INK, 0, 900, 'Avenir Next')}${T(1700, 610, 'HOLD TO CHARGE', 28, '#7fe9ff', INK, 0, 800, 'Avenir Next')}</g>`;
    if (t >= 59 && t < 67) h += `<g opacity="${fade(59, 67, 0.4, 0.6)}">${T(60, 1000, '停不住就自然呼吸', 30, 'rgba(255,255,255,.9)', INK, 6, 700, 'PingFang TC', 'start')}</g>`;
    for (const [a, d, main, sub, kind] of UI) if (t >= a && t < a + d) h += sysText(main, sub, fade(a, a + d, 0.12, 0.35), kind);
    for (const L of TL.lines) if (L.spk === 'sys') { const d = Math.max(2.2, (L.dur || 1) + 1.2); if (t >= L.t && t < L.t + d) { const [m, s2] = L.zh.split('：'); h += sysText(m.replace(/！/g, '!'), s2 || '', fade(L.t, L.t + d, 0.12, 0.35)); } }
    if (f.badge) { const u = clamp((t - 199.5) / 0.25); h += `<g opacity="${fade(199.5, 202.8)}" transform="translate(960,560) scale(${0.6 + 0.4 * backOut(u)})"><circle r="120" fill="#ffd84a" stroke="${INK}" stroke-width="10"/>${T(0, -10, '🏆', 90, '#fff', INK, 0)}${T(0, 170, 'TEAM RESCUE', 48, '#fff36b', INK, 10)}</g>`; }
    if (f.ach) h += `<g opacity="${clamp((t - 249) / 0.2)}">${pill(410, 200, '🏆 ACHIEVEMENT UNLOCKED: LEARNED SOMETHING', '#8b5cf6', 1100)}</g>`;
  }
  if (f.savedGhost) h += `<g opacity="0.75">${T(W / 2, 150, 'GAME SAVED', 52, '#fff', INK, 9)}</g>`;
  /* 對白框：配音長度＋0.4 秒 */
  let cur = null; for (const L of TL.lines) if ((L.spk === 'duck' || L.spk === 'awa') && t >= L.t - 0.05 && t < L.t + (L.dur || 2) + 0.4) cur = L;
  if (cur) { const [nm, col] = NAME[cur.spk]; h += `<g opacity="${fade(cur.t - 0.05, cur.t + (cur.dur || 2) + 0.4, 0.1, 0.2)}">${dialog(cur.id === 'd15' ? '小鴨（小聲）' : nm, col, cur.zh)}</g>`; }
  if (!f.end && !f.black) h += T(48, H - 44, 'FeelFul', 30, 'rgba(255,255,255,.8)', INK, 0, 700, 'Avenir Next', 'start');
  return h;
}
function overlays(t, f) {
  let o = '';
  if (f.tint) o += `<rect width="${W}" height="${H}" fill="${f.tint}"/>`;
  if (f.bullet) o += `<rect width="${W}" height="${H}" fill="rgba(40,70,110,${0.28 * f.bullet})"/><rect width="${W}" height="${H}" fill="url(#vign)" opacity="${f.bullet}"/>`;
  if (f.scope) o += `<rect width="${W}" height="${H}" fill="url(#scope)"/>`;
  if (f.dim) o += `<rect width="${W}" height="${H}" fill="rgba(16,10,40,${f.dim})"/>`;
  if (f.big) { const bw = 1100, bh = 80, x = (W - bw) / 2, y = 500, on = !f.big.blink || Math.floor(t * 3) % 2 === 0;
    o += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="40" fill="rgba(30,20,70,.7)" stroke="#fff" stroke-width="6"/><rect x="${x + 8}" y="${y + 8}" width="${(bw - 16) * f.big.v}" height="${bh - 16}" rx="32" fill="url(#barg)" opacity="${on ? 1 : 0.55}"/>${T(W / 2, y + 150, `${f.big.label} ${Math.round(f.big.v * 100)}%`, 72, '#fff', INK, 12)}`; }
  if (f.icon) o += statusIcon(960, 540, f.icon.s, f.icon.col);
  if (f.end) { const a = eseg(t, 234, 235.5);
    o += `<rect width="${W}" height="${H}" fill="rgba(24,16,56,${0.85 * a})"/><g opacity="${a}"><image href="${LOGO}" x="${960 - 230}" y="170" width="460" height="460"/>
      ${T(W / 2, 700, 'GAME SAVED.', 64, '#fff', INK, 0, 900, 'Avenir Next')}${T(W / 2, 790, '給自己一分鐘，好好呼吸。', 50, '#fff', INK, 0, 700, 'PingFang TC')}${T(W / 2, 860, 'FeelFul｜隨時歡迎回來存檔。', 38, 'rgba(220,210,255,.95)', INK, 0, 600, 'PingFang TC')}</g>`; }
  if (f.snap && t >= f.snap[1]) { const u = clamp((t - f.snap[1]) / 0.15); o += `<g transform="translate(${f.snap[2]},${f.snap[3]}) rotate(-10) scale(${0.6 + 0.4 * backOut(u)})">${T(0, 0, f.snap[0], 150, '#fff', '#e8467a', 16)}</g>`; }
  if (f.black) o += `<rect width="${W}" height="${H}" fill="#000" opacity="${f.black}"/>`;
  return o;
}
function clampCam([cx, cy, z, r]) { if (r) return [cx, cy, z, r]; const hw = W / 2 / z, hh = H / 2 / z; return [clamp(cx, hw, W - hw), clamp(cy, hh, H - hh), z, r]; }
function svgAt(t) {
  const sg = S.find(([a, b]) => t >= a && t < b) || S[S.length - 1];
  const f = sg[2](t); const [cx, cy, z, r] = clampCam(f.cam);
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs>${DEFS}</defs>
    <rect width="${W}" height="${H}" fill="#9fdcff"/>
    <g transform="translate(${W / 2},${H / 2}) rotate(${r}) scale(${z}) translate(${-cx},${-cy})">${f.w}</g>${overlays(t, f)}${hud(t, f)}</svg>`;
}

/* ── 輸出 ── */
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const cx2 = cv.getContext('2d');
async function draw(t) {
  const url = URL.createObjectURL(new Blob([svgAt(t)], { type: 'image/svg+xml' }));
  const img = new Image(); img.src = url; await img.decode(); cx2.drawImage(img, 0, 0); URL.revokeObjectURL(url);
}
if (Q.get('render')) {
  const total = Math.round(T_END * FPS), from = +(Q.get('from') || 0), to = Math.min(total, +(Q.get('to') || total));
  for (let fr = from; fr < to; fr++) {
    await draw(fr / FPS);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
    await fetch('/frame?i=' + fr, { method: 'POST', body: blob });
    document.title = `frame ${fr}/${total}`;
  }
  await fetch('/done', { method: 'POST' });
} else { await draw(+(Q.get('t') || 10)); document.title = 'READY'; }
