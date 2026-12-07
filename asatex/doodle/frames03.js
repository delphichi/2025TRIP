// 纏繞畫呼吸 EP03「月亮上的貓」靜態畫面（9:16）＋總表
// 配樂：St. Louis Blues 靜心 lo-fi 拉丁（80 BPM，10 口氣，吸4吐8，前奏 12.5 秒）
// 10 口氣：1 月亮外框 2 貓外框 3–6 月亮四段紋路 7 背上眼睛 8 臀部螺旋 9 尾巴條紋 10 星星蝴蝶 → 陰影
// node frames03.js [f1 …]
const fs = require('fs'), { execFileSync } = require('child_process');
const { awaluz7 } = require('../品牌/角色標準/awaluz7.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1080, H = 1920;
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const INK = '#26202e', DASH = '#8e83b0', PAPER = '#f7f2e8';
const poly = p => 'M' + p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
const D2R = Math.PI / 180;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function partial(pts, f) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let need = L * f, out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (need <= seg[i - 1]) { const r = need / seg[i - 1];
    const q = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]; out.push(q); return { d: poly(out), at: q }; }
    need -= seg[i - 1]; out.push(pts[i]); } return { d: poly(out), at: pts[pts.length - 1] }; }
const cubic = (a, b, c, d, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
  return [u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]]; });
const spiralPts = (x, y, r, turns = 2.6, rot = 0) => Array.from({ length: 101 }, (_, i) => { const th = rot + i / 100 * turns * Math.PI * 2, rr = r * (1 - i / 100 * 0.9); return [x + rr * Math.cos(th), y + rr * Math.sin(th)]; });

// ── 彎月：以外圓心 C 為極座標，r ∈ [rIn(θ), R] ──
const C = [500, 1060], R = 330, C2 = [605, 925], R2 = 285;
const rIn = th => { const u = [Math.cos(th), Math.sin(th)], dx = C[0] - C2[0], dy = C[1] - C2[1], b = u[0] * dx + u[1] * dy, c = dx * dx + dy * dy - R2 * R2; return -b + Math.sqrt(b * b - c); };
const at = (th, r) => [C[0] + r * Math.cos(th), C[1] + r * Math.sin(th)];
let TH0, TH1; { const ok = []; for (let d = 0; d < 360; d += 0.25) ok.push(rIn(d * D2R) < R - 2);
  // 找連續區段（從 false→true 開始）
  let s = ok.findIndex((v, i) => v && !ok[(i + ok.length - 1) % ok.length]); let e = s; while (ok[(e + 1) % ok.length]) e++;
  TH0 = s * 0.25 * D2R; TH1 = e * 0.25 * D2R; if (TH1 < TH0) TH1 += 2 * Math.PI; }
const thAt = f => TH0 + (TH1 - TH0) * f;
const MOON = (() => { const p = []; for (let i = 0; i <= 160; i++) p.push(at(thAt(i / 160), R)); for (let i = 160; i >= 0; i--) p.push(at(thAt(i / 160), rIn(thAt(i / 160)))); p.push(p[0]); return p; })();
const inMoon = (x, y) => { const r = Math.hypot(x - C[0], y - C[1]); let th = Math.atan2(y - C[1], x - C[0]); while (th < TH0) th += 2 * Math.PI; return th <= TH1 && r < R && r > rIn(th); };
const polar = (x, y) => { let th = Math.atan2(y - C[1], x - C[0]); while (th < TH0) th += 2 * Math.PI; return (th - TH0) / (TH1 - TH0); };
// 四段（端點兩小段留白不畫紋路，留給月尖）
const CUTS = [0.06, 0.29, 0.5, 0.71, 0.94];
const SEPS = CUTS.map(f => poly([at(thAt(f), rIn(thAt(f))), at(thAt(f), R)]));
const guide = k => Array.from({ length: 61 }, (_, i) => { const th = thAt(CUTS[k] + (CUTS[k + 1] - CUTS[k]) * i / 60); return at(th, (R + rIn(th)) / 2); });
const inBand = (k, x, y, m = 0) => { if (!inMoon(x, y)) return false; const f = polar(x, y), th = thAt(f), r = Math.hypot(x - C[0], y - C[1]);
  return f > CUTS[k] + 0.012 && f < CUTS[k + 1] - 0.012 && r < R - m && r > rIn(th) + m; };
const pack = (k, n, rr, tries = 20000) => { const out = []; for (let t = 0; t < tries && out.length < n; t++) { const f = CUTS[k] + rnd() * (CUTS[k + 1] - CUTS[k]), th = thAt(f), ri = rIn(th);
  const r = ri + rnd() * (R - ri), [x, y] = at(th, r), s = rr * (0.75 + rnd() * 0.5); if (!inBand(k, x, y, s)) continue;
  if (out.some(o => Math.hypot(o.x - x, o.y - y) < o.s + s + 3)) continue; out.push({ x, y, s, f, th }); } return out.sort((a, b) => a.f - b.f); };
// 紋路元件（回傳 path d 字串陣列）
const flower = e => Array.from({ length: 5 }, (_, i) => { const a = e.th + i * 72 * D2R, px = e.x + Math.cos(a) * e.s * 0.55, py = e.y + Math.sin(a) * e.s * 0.55;
  return `M${(e.x).toFixed(1)},${e.y.toFixed(1)} Q${(px + Math.cos(a + 1.2) * e.s * 0.55).toFixed(1)},${(py + Math.sin(a + 1.2) * e.s * 0.55).toFixed(1)} ${(e.x + Math.cos(a) * e.s).toFixed(1)},${(e.y + Math.sin(a) * e.s).toFixed(1)} Q${(px + Math.cos(a - 1.2) * e.s * 0.55).toFixed(1)},${(py + Math.sin(a - 1.2) * e.s * 0.55).toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}`; })
  .concat([`M${e.x - e.s * 0.16},${e.y} a${e.s * 0.16},${e.s * 0.16} 0 1 0 ${e.s * 0.32},0 a${e.s * 0.16},${e.s * 0.16} 0 1 0 ${-e.s * 0.32},0`]);
const leaf = e => { const a = e.th + 0.6 + (rnd() - 0.5) * 0.6, ux = Math.cos(a) * e.s, uy = Math.sin(a) * e.s, vx = -uy * 0.62, vy = ux * 0.62;
  const p0 = [e.x - ux, e.y - uy], p1 = [e.x + ux, e.y + uy];
  return [`M${p0} Q${e.x + vx},${e.y + vy} ${p1} Q${e.x - vx},${e.y - vy} ${p0} Z`.replace(/(\d+\.\d)\d+/g, '$1'), poly([p0, p1]),
    ...[-0.4, 0, 0.4].map(t => poly([[e.x + ux * t, e.y + uy * t], [e.x + ux * (t + 0.3) + vx * 0.6, e.y + uy * (t + 0.3) + vy * 0.6]]))]; };
const egg = e => { const a = (e.th / D2R + 90).toFixed(0), rx = e.s * 0.72, ry = e.s;
  const el = (k) => `M${e.x - rx * k},${e.y} a${rx * k},${ry * k} 0 1 0 ${2 * rx * k},0 a${rx * k},${ry * k} 0 1 0 ${-2 * rx * k},0`;
  return [el(1), el(0.55), el(0.12)].map(d => ({ d, rot: `rotate(${a} ${e.x.toFixed(1)} ${e.y.toFixed(1)})` })); };
// 編織格：極座標格子，每格交錯三條短線
const WEAVE = (() => { const out = []; for (let i = 0; i < 26; i++) { const f = CUTS[0] + (CUTS[1] - CUTS[0]) * (i + 0.5) / 26, th = thAt(f), ri = rIn(th), cell = 36;
  for (let r = ri + cell * 0.6; r < R - cell * 0.5; r += cell) { const [x, y] = at(th, r); if (!inBand(0, x, y, 6)) continue;
    const odd = (i + Math.round((r - ri) / cell)) % 2, u = odd ? [Math.cos(th), Math.sin(th)] : [-Math.sin(th), Math.cos(th)], v = [-u[1], u[0]];
    out.push({ f, ds: [-8, 0, 8].map(o => poly([[x + v[0] * o - u[0] * 12, y + v[1] * o - u[1] * 12], [x + v[0] * o + u[0] * 12, y + v[1] * o + u[1] * 12]])) }); } } return out; })();
const arches = e => [1, 0.68, 0.36].map(k => { const a0 = e.th - Math.PI / 2, r = e.s * k;
  return `M${(e.x + r * Math.cos(a0)).toFixed(1)},${(e.y + r * Math.sin(a0)).toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${(e.x - r * Math.cos(a0)).toFixed(1)},${(e.y - r * Math.sin(a0)).toFixed(1)}`; });
const BANDS = [
  pack(0, 90, 18, 80000).map(e => ({ f: e.f, ds: arches(e) })),
  pack(1, 90, 19, 80000).map(e => ({ f: e.f, ds: flower(e) })),
  pack(2, 90, 22, 80000).map(e => ({ f: e.f, ds: leaf(e) })),
  pack(3, 120, 14, 80000).map(e => ({ f: e.f, ds: egg(e), e })),
];
const bandPoly = (k, w = 1) => { const f0 = CUTS[k], f1 = CUTS[k] + (CUTS[k + 1] - CUTS[k]) * Math.min(1, w), p = [];
  for (let i = 0; i <= 40; i++) p.push(at(thAt(f0 + (f1 - f0) * i / 40), R)); for (let i = 40; i >= 0; i--) { const th = thAt(f0 + (f1 - f0) * i / 40); p.push(at(th, rIn(th))); } return poly(p) + ' Z'; };
// 珠串邊框（月亮外緣內側）＋點描
const BEADS = Array.from({ length: 70 }, (_, i) => { const th = thAt(0.02 + 0.96 * i / 69); return at(th, R - 14); });

// ── 貓（背影） ──
const HEAD = [600, 928], HR = 72;
const headPts = (() => { const p = []; for (let d = 125; d <= 415; d += 2) { const a = d % 360, tri = Math.max(0, 1 - Math.abs(a - 232) / 22) + Math.max(0, 1 - Math.abs(a - 308) / 22);
  const r = HR + 62 * tri; p.push([HEAD[0] + r * Math.cos(d * D2R), HEAD[1] + r * Math.sin(d * D2R)]); } return p; })();
const nL = headPts[0], nR = headPts[headPts.length - 1];
const CAT = [...cubic([506, 1203], [462, 1120], [500, 1030], nL), ...headPts, ...cubic(nR, [700, 1030], [738, 1120], [694, 1203]), ...cubic([694, 1203], [660, 1216], [540, 1216], [506, 1203], 12)];
const TAIL = [...cubic([684, 1190], [790, 1200], [880, 1270], [858, 1360], 40), ...spiralPts(820, 1370, 38, 0.9, 0).slice(0, 60)];
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const circ = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0`;
const almond = (x, y, w, h) => `M${x - w},${y} Q${x},${y - h} ${x + w},${y} Q${x},${y + h} ${x - w},${y} Z`;
const CAT_EYES = [[562, 1062], [638, 1062]].flatMap(([x, y]) => [almond(x, y, 30, 26), circ(x, y, 9), circ(x, y, 3)])
  .concat([1010, 1100, 1140, 1180].map(y => circ(600, y, 6)));
const CAT_SPIR = [[538, 1150, 30, 0], [662, 1150, 30, Math.PI]].map(([x, y, r, rot]) => poly(spiralPts(x, y, r, 2.4, rot)))
  .concat([[520, 1100], [680, 1100], [560, 1195], [640, 1195], [586, 1000], [614, 1000]].map(([x, y]) => circ(x, y, 5)));
const STIPPLE = (() => { const o = []; for (let k = 0; k < 9000 && o.length < 260; k++) { const x = 480 + rnd() * 260, y = 1080 + rnd() * 140;
  if (!inPoly(CAT, x, y) || rnd() > (y - 1080) / 140) continue; if (Math.hypot(x - 538, y - 1150) < 36 || Math.hypot(x - 662, y - 1150) < 36) continue; o.push([x, y]); } return o; })();
const dots = (pts, r = 2.2) => pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${INK}"/>`).join('');
const TAIL_STR = (() => { const out = []; for (let i = 6; i < TAIL.length - 8; i += 6) { const [x, y] = TAIL[i], [x2, y2] = TAIL[i + 1], L = Math.hypot(x2 - x, y2 - y), nx = -(y2 - y) / L, ny = (x2 - x) / L;
  out.push(poly([[x - nx * 13, y - ny * 13], [x + nx * 13, y + ny * 13]])); } return out; })();

// ── 掛星星＋蝴蝶 ──
const star = (x, y, r) => poly(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; return [x + rr * Math.cos(a), y + rr * Math.sin(a)]; }));
const STARS = [[190, 600, 34], [300, 700, 26], [400, 560, 20], [800, 640, 30], [905, 760, 24]];
const HANG = STARS.flatMap(([x, y, r]) => [poly([[x, 420], [x, y - r]]), star(x, y, r), circ(x, y, r * 0.18)]);
const bfly = (x, y, s, a) => [`M${x},${y} C${x - 30 * s},${y - 34 * s} ${x - 44 * s},${y - 4 * s} ${x},${y} C${x - 34 * s},${y + 8 * s} ${x - 20 * s},${y + 34 * s} ${x},${y} C${x + 30 * s},${y - 34 * s} ${x + 44 * s},${y - 4 * s} ${x},${y} C${x + 34 * s},${y + 8 * s} ${x + 20 * s},${y + 34 * s} ${x},${y}`,
  poly([[x, y - 14 * s], [x, y + 16 * s]])].map(d => ({ d, rot: `rotate(${a} ${x} ${y})` }));
const stY = (t, j) => 830 - t * 110 + 18 * Math.sin(t * 6) - j * 10;
const STAFF = [0, 1, 2, 3, 4].map(j => poly(Array.from({ length: 41 }, (_, i) => [700 + i * 6.5, stY(i / 40, j)])));
const NOTES = [[0.15, 1], [0.38, 3], [0.6, 2], [0.82, 4]].map(([t, j]) => { const x = 700 + t * 260, y = stY(t, j);
  return `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${INK}" transform="rotate(-25 ${x} ${y})"/><path d="M${x + 7},${y - 2} V${y - 36}" stroke="${INK}" stroke-width="2.5"/>`; }).join('');
const BFLY = [...bfly(240, 860, 1.7, -20), ...bfly(880, 1070, 1.4, 18)];

// ── 圖層 ──
const defs = `<defs><clipPath id="moon"><path d="${poly(MOON)} Z"/></clipPath><clipPath id="cat"><path d="${poly(CAT)} Z"/></clipPath>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="paper"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.05 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2d52"/><stop offset="1" stop-color="#1b1c36"/></linearGradient></defs>`;
const desk = () => `<rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${[[80, 200], [990, 150], [60, 1650], [1010, 1560], [150, 1820], [940, 1840], [520, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}" fill="#fff" opacity="0.5"/>`).join('')}
  <rect x="96" y="414" width="888" height="1100" rx="40" fill="#000" opacity="0.35" filter="url(#soft)"/>
  <rect x="90" y="400" width="900" height="1100" rx="40" fill="${PAPER}"/><rect x="90" y="400" width="900" height="1100" rx="40" fill="#fff" filter="url(#paper)"/>`;
const one = (d, mode, w) => { const o = typeof d === 'string' ? { d } : d, tr = o.rot ? ` transform="${o.rot}"` : '';
  return mode === 'dash' ? `<path d="${o.d}"${tr} fill="none" stroke="${DASH}" stroke-width="${Math.max(2.5, w * 0.7)}" stroke-dasharray="7 8" opacity="0.7" stroke-linecap="round"/>`
    : `<path d="${o.d}"${tr} fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const many = (ds, mode, w = 3) => ds.map(d => one(d, mode, w)).join('');
const dashedBig = d => `<path d="${d}" fill="none" stroke="${DASH}" stroke-width="16" opacity="0.18" stroke-linecap="round" filter="url(#soft)"/>` + one(d, 'dash', 5);
// 帶狀：走到 w 之前實線，之後虛線（吸氣時 w=0 全虛）；w=null 不畫
const band = (k, w) => { const els = BANDS[k], f0 = CUTS[k], f1 = CUTS[k + 1];
  if (k === 3) { const done = w >= 1; // 黑底白蛋：走過的地方塗黑、蛋留白
    return `<g clip-path="url(#moon)">${w > 0 ? `<path d="${bandPoly(3, w)}" fill="${INK}"/>` : ''}${els.map(e => (e.f - f0) / (f1 - f0) < w
      ? `<g transform="${e.ds[0].rot}"><ellipse cx="${e.e.x.toFixed(1)}" cy="${e.e.y.toFixed(1)}" rx="${(e.e.s * 0.72).toFixed(1)}" ry="${e.e.s.toFixed(1)}" fill="${PAPER}"/><ellipse cx="${e.e.x.toFixed(1)}" cy="${e.e.y.toFixed(1)}" rx="${(e.e.s * 0.3).toFixed(1)}" ry="${(e.e.s * 0.42).toFixed(1)}" fill="${INK}"/></g>`
      : many(e.ds, 'dash', 2.8)).join('')}</g>`; }
  return `<g clip-path="url(#moon)">${els.map(e => many(e.ds, (e.f - f0) / (f1 - f0) < w ? 'solid' : 'dash', 2.8)).join('')}</g>`; };
const bandDone = k => band(k, 2);
const tailShape = (mode) => mode === 'dash' ? dashedBig(poly(TAIL)) : `<path d="${poly(TAIL)}" fill="none" stroke="${INK}" stroke-width="36" stroke-linecap="round"/><path d="${poly(TAIL)}" fill="none" stroke="${PAPER}" stroke-width="26" stroke-linecap="round"/>`;
const moonSolid = () => one(poly(MOON), 'solid', 7) + many(SEPS, 'solid', 4);
const catSolid = () => tailShape('solid') + `<path d="${poly(CAT)} Z" fill="${PAPER}"/>` + one(poly(CAT) + ' Z', 'solid', 6);
const octo = (p, state, f = 0, s = 0.1) => awaluz7({ state, x: p[0], y: p[1] - 360 * s * 0.92, s, fill: state === 'in' ? 0.9 : 0.35, pose: 'idle', f });
const glowDot = p => `<circle cx="${p[0]}" cy="${p[1]}" r="18" fill="#6a3fd8" opacity="0.25"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${INK}"/>`;
const title = (zh, en, color) => `<text x="540" y="230" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="84" fill="#fff" stroke="${color}" stroke-width="14" paint-order="stroke">${zh}</text>
  <text x="540" y="305" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="34" letter-spacing="4" fill="#cfc6f2">${en}</text>`;
const sub = t => `<text x="540" y="1620" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="44" fill="#e6e0fa">${t}</text>`;
const count = (n, sec) => `<text x="540" y="1720" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="700" fill="#a99be0">第 ${n} / 10 口氣　${sec}</text>`;
const bubbles = (x, y) => [[0, 0, 8], [16, -26, 5], [-5, -50, 3.5]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="none" stroke="#7fb8e8" stroke-width="2.5"/>`).join('');
const shade = () => `<g clip-path="url(#moon)"><path d="${poly(MOON.slice(161))}" fill="none" stroke="#8d877f" stroke-width="90" opacity="0.6" filter="url(#soft)"/>${SEPS.map(d => `<path d="${d}" stroke="#8d877f" stroke-width="30" opacity="0.35" filter="url(#soft)"/>`).join('')}</g>
  <path d="${poly(CAT.slice(-40))}" fill="none" stroke="#5a544c" stroke-width="40" opacity="0.35" filter="url(#soft)" transform="translate(0,14)"/>
  <g clip-path="url(#cat)"><path d="${poly(CAT)} Z" fill="none" stroke="#8d877f" stroke-width="70" opacity="0.55" filter="url(#soft)"/></g>`;

const FR = [
  { name: 'f1_吸氣浮出月亮', t: '0:14', svg: () => desk() + dashedBig(poly(MOON)) + glowDot(MOON[0]) + octo(MOON[0], 'in') +
      title('吸 4・看月亮', 'INHALE · A MOON APPEARS', '#6a3fd8') + sub('紙上淡淡浮出一彎月亮') + count(1, 'A 段') },
  { name: 'f2_吐氣畫出貓', t: '0:32', svg: () => { const p = partial(CAT, 0.55);
      return desk() + moonSolid() + dashedBig(poly(CAT) + ' Z') + tailShape('dash') + one(p.d, 'solid', 6) + octo(p.at, 'out', 10) + bubbles(p.at[0] + 36, p.at[1] - 100) +
      title('吐 8・慢慢走', 'EXHALE · WALK THE LINE', '#28a8d8') + sub('吐氣比吸氣長一倍，章魚走得很慢') + count(2, 'A 段'); } },
  { name: 'f3_探戈段畫花', t: '0:58', svg: () => { const g = guide(1), p = partial(g, 0.5);
      return desk() + moonSolid() + catSolid() + bandDone(0) + band(1, 0.5) + octo(p.at, 'out', 16, 0.085) +
      title('一段月亮・一種花紋', 'ONE BREATH · ONE PATTERN', '#28a8d8') + sub('音樂換成探戈，月亮開滿小花') + count(4, 'B 段・探戈'); } },
  { name: 'f4_尾巴條紋', t: '1:56', svg: () => { const p = partial(TAIL, 0.6), n = Math.round(TAIL_STR.length * 0.6);
      return desk() + moonSolid() + [0, 1, 2, 3].map(bandDone).join('') + catSolid() + many(CAT_EYES, 'solid', 3) + many(CAT_SPIR, 'solid', 3) + dots(STIPPLE) +
      many(TAIL_STR.slice(0, n), 'solid', 3) + many(TAIL_STR.slice(n), 'dash', 3) + octo(p.at, 'out', 24, 0.085) +
      title('貓背上，換你的呼吸', 'PATTERNS ON THE CAT', '#6a3fd8') + sub('走過尾巴，一條一條變深') + count(9, 'C 段'); } },
  { name: 'f5_星星掛好上陰影', t: '2:15', svg: () => desk() + shade() + moonSolid() + [0, 1, 2, 3].map(bandDone).join('') + catSolid() +
      many(CAT_EYES, 'solid', 3) + many(CAT_SPIR, 'solid', 3) + many(TAIL_STR, 'solid', 3) + dots(STIPPLE) + dots(BEADS, 5) + many(STAFF, 'solid', 2) + NOTES + many(HANG, 'solid', 3) + many(BFLY, 'solid', 3) +
      `<text x="210" y="1440" font-family="Snell Roundhand,cursive" font-size="34" fill="${INK}" transform="rotate(-10 210 1440)">A7</text>` +
      awaluz7({ state: 'happy', x: 640, y: 560, s: 0.16, fill: 0.3, pose: 'wave', f: 0 }) +
      title('掛上星星・晚安', 'HANG THE STARS · GOOD NIGHT', '#6a3fd8') + sub('十口氣，畫完一幅月亮。留言你的感覺 🌙') + count(10, '尾聲') },
];

const out = __dirname + '/ep03', tmp = fs.mkdtempSync(require('os').tmpdir() + '/doodle03_'), only = process.argv.slice(2);
for (const fr of FR) {
  if (only.length && !only.some(o => fr.name.startsWith(o))) continue;
  fs.writeFileSync(`${tmp}/${fr.name}.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}${fr.svg()}</svg>`);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}/${fr.name}.png`, `file://${tmp}/${fr.name}.html`], { stdio: 'ignore' });
  console.log(fr.name, fr.t);
}
const imgs = FR.map(f => `<div><img src="file://${out}/${f.name}.png"><p>${f.t}　${f.name.slice(3)}</p></div>`).join('');
fs.writeFileSync(`${tmp}/sheet.html`, `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:2760px;height:1060px;background:#1d1a26;display:flex;gap:20px;padding:30px;font:28px "PingFang TC";color:#ddd}img{width:520px;border-radius:12px}p{margin-top:10px;text-align:center}</style>${imgs}`);
execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=2760,1060', `--screenshot=${out}/總表.png`, `file://${tmp}/sheet.html`], { stdio: 'ignore' });
console.log('總表', TH0 / D2R, TH1 / D2R, BANDS.map(b => b.length));
