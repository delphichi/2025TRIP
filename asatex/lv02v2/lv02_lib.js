/* LV02 2.0 剪紙深海共用元件（2026-11-28，從 lv02_2.html 抽出）：濾鏡 DEFS、紙海、石頭＋圖示、生物、鯨魚、太陽、深度計、字卡、聳肩小人、動作小卡。需先有 W、H、FONT、rr、seed 與 awaluz7.js */
const DEFS = `
<filter id="cut" x="-20%" y="-20%" width="140%" height="150%">
  <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="g"/>
  <feGaussianBlur in="g" stdDeviation="0.4" result="gs"/>
  <feOffset in="gs" dx="5" dy="8" result="o"/><feGaussianBlur in="o" stdDeviation="2.6" result="ob"/>
  <feColorMatrix in="ob" type="matrix" values="0 0 0 0 .02  0 0 0 0 .03  0 0 0 0 .08  0 0 0 .6 0" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="g"/></feMerge>
</filter>
<filter id="tear" x="-10%" y="-20%" width="120%" height="150%">
  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="9" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="12" result="g"/>
  <feMorphology in="g" operator="dilate" radius="4" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="21" result="n2"/>
  <feDisplacementMap in="d" in2="n2" scale="9" result="dd"/>
  <feFlood flood-color="#eef4f6"/><feComposite in2="dd" operator="in" result="core"/>
  <feOffset in="dd" dx="6" dy="10" result="o"/><feGaussianBlur in="o" stdDeviation="3.2" result="ob"/>
  <feColorMatrix in="ob" type="matrix" values="0 0 0 0 .02  0 0 0 0 .03  0 0 0 0 .08  0 0 0 .55 0" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="core"/><feMergeNode in="g"/></feMerge>
</filter>
<filter id="piece" x="-30%" y="-30%" width="160%" height="170%">
  <feOffset in="SourceAlpha" dx="4" dy="7" result="o"/><feGaussianBlur in="o" stdDeviation="2" result="ob"/>
  <feColorMatrix in="ob" type="matrix" values="0 0 0 0 .02  0 0 0 0 .03  0 0 0 0 .1  0 0 0 .55 0" result="sh"/>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="fiber" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" result="a"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.02 0.12" numOctaves="2" seed="8" result="b"/>
  <feComposite in="a" in2="b" operator="arithmetic" k2="0.8" k3="0.3" result="m"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .36  -1.4 0 0 0 .78"/>
</filter>
<radialGradient id="light" cx="0.5" cy="0" r="1.1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000814" stop-opacity=".35"/></radialGradient>`;

let out = [];
const P = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ' Z';
const wavy = (y0, amp, freq, ph, bottom) => { const pts = [[-60, bottom]]; for (let x = -60; x <= W + 60; x += 14) pts.push([x, y0 - amp * Math.sin(x * freq + ph) - amp * .35 * Math.sin(x * freq * 2.7 + ph * 2)]); pts.push([W + 60, bottom]); return P(pts); };
// 8 層海的紙色（深→淺）與深度
const SEA = ['#0b1630', '#141f48', '#262a6a', '#1d3c86', '#1c5ca4', '#1d83a6', '#29a298', '#5cc6b0'];
const DEPTH = [1000, 800, 600, 400, 200, 100, 50, 10];
const ICON = ['clock', 'mail', 'phone', 'todo', 'ask', 'coin', 'talk', 'coffee'];
const LABEL = ['截止時間', '信箱', '通知', '待辦', '擔心', '錢', '吵架的話', '好累'];

/* ── 元件 ── */
function seaBack(layers, topCol) {   // 背景：一大張底色＋往上疊撕邊紙帶
  out.push(`<rect width="${W}" height="${H}" fill="${topCol}"/>`);
  layers.forEach(([y, col, amp], i) => out.push(`<path d="${wavy(y, amp ?? 14, .004 + i * .0013, i * 1.7, H + 60)}" fill="${col}" filter="url(#tear)"/>`));
}
function rays(n, x0, spread, col = '#bfe9ff', op = .16) {   // 光：半透明描圖紙條
  for (let i = 0; i < n; i++) { const x = x0 + (i - n / 2) * spread + rr(-30, 30), w = rr(50, 120), sk = rr(-160, 60);
    out.push(`<path d="${P([[x, -20], [x + w, -20], [x + w * 2.4 + sk, H + 20], [x + sk, H + 20]])}" fill="${col}" opacity="${op}" filter="url(#piece)"/>`); }
}
function bubbles(list, col = '#e8f7ff') { list.forEach(([x, y, r]) => out.push(`<g filter="url(#cut)"><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity=".9"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .28}" fill="#fff"/></g>`)); }
function icon(kind, x, y, s) {   // 壓力石上的白紙圖示
  const c = '#2b2420', g = [];
  if (kind === 'clock') g.push(`<circle cx="0" cy="0" r="26" fill="#fffaf0"/><circle cx="0" cy="0" r="26" fill="none" stroke="${c}" stroke-width="5"/><path d="M0,0 L0,-15 M0,0 L11,6" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`);
  if (kind === 'mail') g.push(`<rect x="-30" y="-20" width="60" height="40" rx="4" fill="#fffaf0"/><path d="M-30,-18 L0,6 L30,-18" fill="none" stroke="${c}" stroke-width="5"/>`);
  if (kind === 'phone') g.push(`<rect x="-18" y="-30" width="36" height="60" rx="7" fill="#fffaf0"/><rect x="-12" y="-22" width="24" height="38" fill="#cfe3ee"/><circle cx="16" cy="-28" r="9" fill="#e5533c"/>`);
  if (kind === 'todo') g.push(`<rect x="-24" y="-30" width="48" height="60" rx="4" fill="#fffaf0"/>${[-16, 0, 16].map(yy => `<rect x="-16" y="${yy - 4}" width="8" height="8" fill="none" stroke="${c}" stroke-width="3"/><rect x="-3" y="${yy - 2}" width="20" height="4" fill="${c}"/>`).join('')}`);
  if (kind === 'ask') g.push(`<circle cx="0" cy="0" r="27" fill="#fffaf0"/><text x="0" y="16" text-anchor="middle" font-family="${FONT}" font-size="46" font-weight="700" fill="${c}">?</text>`);
  if (kind === 'coin') g.push(`<circle cx="0" cy="0" r="27" fill="#f3c74b"/><circle cx="0" cy="0" r="20" fill="none" stroke="#b8891f" stroke-width="4"/><text x="0" y="12" text-anchor="middle" font-family="${FONT}" font-size="32" font-weight="700" fill="#8a5f10">$</text>`);
  if (kind === 'talk') g.push(`<path d="M-30,-20 h60 v32 h-36 l-14,12 v-12 h-10 z" fill="#fffaf0"/><path d="M-18,-6 h36 M-18,4 h22" stroke="${c}" stroke-width="4"/>`);
  if (kind === 'coffee') g.push(`<path d="M-22,-14 h40 v22 a20,20 0 0 1 -40,0 z" fill="#fffaf0"/><path d="M18,-6 a9,9 0 0 1 0,16" fill="none" stroke="#fffaf0" stroke-width="5"/><path d="M-8,-30 q6,8 0,12 M6,-30 q6,8 0,12" stroke="#fffaf0" stroke-width="4" fill="none"/>`);
  return `<g transform="translate(${x},${y}) scale(${s})" filter="url(#piece)">${g.join('')}</g>`;
}
function stone(x, y, r, k, rot = 0, opt = {}) {   // 壓力石：灰黑撕邊紙塊＋圖示
  const pts = []; seed = 50 + k * 7; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rad = r * rr(.82, 1.08); pts.push([Math.cos(a) * rad * 1.15, Math.sin(a) * rad * .85]); }
  out.push(`<g transform="translate(${x},${y}) rotate(${rot})" opacity="${opt.op ?? 1}"><path d="${P(pts)}" fill="${opt.col || ['#4a5360', '#3d4550', '#565f6b'][k % 3]}" filter="url(#tear)"/>${icon(ICON[k], 0, 0, r / 46)}</g>`);
}
function rope(x1, y1, x2, y2) { out.push(`<path d="M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + 30} ${x2},${y2}" stroke="#c9b48a" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#piece)"/>`); }
function card(x, y, w, h, text, size, rot, sub) {
  out.push(`<g transform="rotate(${rot},${x + w / 2},${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffaf0" filter="url(#cut)"/>
    <rect x="${x + w / 2 - 50}" y="${y - 16}" width="100" height="30" fill="#f3d98b" opacity=".85" transform="rotate(-4,${x + w / 2},${y})"/>
    <text x="${x + w / 2}" y="${y + (sub ? h * .36 : h / 2) + size * .36}" text-anchor="middle" font-family="${FONT}" font-size="${size}" font-weight="700" fill="#2b2420">${text}</text>
    ${sub ? `<text x="${x + w / 2}" y="${y + h * .84}" text-anchor="middle" font-family="${FONT}" font-size="${size * .5}" fill="#5a4d44">${sub}</text>` : ''}</g>`);
}
function lanternFish(x, y, s, flip = 1) {
  out.push(`<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M-60,0 Q-20,-38 40,-18 Q60,-8 62,6 Q40,30 -20,26 Q-50,20 -60,0 Z" fill="#1e2a44" filter="url(#cut)"/><path d="M-60,0 L-92,-22 L-88,22 Z" fill="#18223a" filter="url(#cut)"/>
    <path d="M40,-16 Q66,-60 92,-46" stroke="#2c3a5a" stroke-width="5" fill="none"/><circle cx="92" cy="-46" r="11" fill="#fff3b0" filter="url(#glow)"/>
    <path d="M30,4 l14,6 l14,-6" fill="#e8f2ff" filter="url(#piece)"/><circle cx="34" cy="-8" r="6" fill="#fffaf0"/><circle cx="35" cy="-8" r="3" fill="#0b1020"/></g>`);
}
function jelly(x, y, s, col = '#c9a6ff') {
  let g = `<path d="M-50,0 Q-50,-56 0,-58 Q50,-56 50,0 Q25,-8 0,0 Q-25,-8 -50,0 Z" fill="${col}" opacity=".85" filter="url(#cut)"/>`;
  for (let i = 0; i < 6; i++) { const xx = -38 + i * 15; g += `<path d="M${xx},0 q${rr(-12, 12)},40 ${rr(-8, 8)},${rr(70, 120)}" stroke="${col}" stroke-width="5" fill="none" opacity=".7"/>`; }
  out.push(`<g transform="translate(${x},${y}) scale(${s})" filter="url(#glow)">${g}</g>`);
}
function fish(x, y, s, col, flip = 1) { out.push(`<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M-30,0 Q0,-18 30,0 Q0,18 -30,0 Z M-30,0 L-46,-12 L-46,12 Z" fill="${col}" filter="url(#piece)"/><circle cx="18" cy="-3" r="3.5" fill="#0b1020"/></g>`); }
function whale(x, y, s, opt = {}) {   // 剪紙鯨魚（朝右）
  const dark = opt.shadow;
  const body = 'M-420,10 Q-300,-120 20,-120 Q300,-120 420,-20 Q450,10 410,50 Q260,120 -40,110 Q-300,100 -420,10 Z';
  const tail = 'M-400,10 Q-520,-10 -600,-110 Q-560,-20 -640,30 Q-560,40 -600,130 Q-520,40 -400,30 Z';
  let g = `<path d="${tail}" fill="${dark ? '#05081a' : '#3f6fa8'}" filter="url(#cut)"/><path d="${body}" fill="${dark ? '#070b22' : '#4a80bd'}" filter="url(#cut)"/>`;
  if (!dark) {
    g += `<path d="M-300,60 Q0,150 360,40 Q300,90 -40,110 Q-260,104 -300,60 Z" fill="#dbe9f2" filter="url(#piece)"/>`;
    for (let i = 0; i < 7; i++) g += `<path d="M${-220 + i * 70},${86 + Math.sin(i) * 4} q30,10 60,0" stroke="#a9c3d6" stroke-width="5" fill="none"/>`;
    g += `<path d="M40,60 Q80,150 10,190 Q20,120 -30,70 Z" fill="#3f6fa8" filter="url(#cut)"/>`;
    g += `<circle cx="300" cy="-10" r="20" fill="#fffaf0" filter="url(#piece)"/><circle cx="305" cy="-10" r="11" fill="#0b1020"/><circle cx="300" cy="-15" r="4" fill="#fff"/>`;
    g += `<path d="M285,-38 q18,-12 36,0" stroke="#2c4f7a" stroke-width="5" fill="none"/><path d="M330,40 q30,14 60,-4" stroke="#2c4f7a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 8; i++) g += `<circle cx="${-180 + rr(-120, 300)}" cy="${-60 + rr(-40, 50)}" r="${rr(5, 12)}" fill="#cfe0ee" opacity=".8"/>`;
  } else g += `<circle cx="300" cy="-10" r="9" fill="#2a3a66" opacity=".6"/>`;
  out.push(`<g transform="translate(${x},${y}) scale(${s * (opt.flip || 1)},${s})" opacity="${opt.op ?? 1}">${g}</g>`);
}
function sun(x, y, r) {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r1 = r * (1.6 + (i % 2) * .25);
    out.push(`<path d="${P([[x + Math.cos(a - .08) * r, y + Math.sin(a - .08) * r], [x + Math.cos(a) * r1, y + Math.sin(a) * r1], [x + Math.cos(a + .08) * r, y + Math.sin(a + .08) * r]])}" fill="${i % 2 ? '#f6a531' : '#f8c03c'}" filter="url(#cut)"/>`); }
  out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#f9b934" filter="url(#cut)"/><circle cx="${x - 6}" cy="${y - 6}" r="${r * .74}" fill="#fcd04f" filter="url(#cut)"/>`);
}
function depthMeter(x, y, h, cur) {   // 左邊深度計（紙條＋夾子）
  out.push(`<rect x="${x}" y="${y}" width="70" height="${h}" rx="12" fill="#fffaf0" filter="url(#cut)"/>`);
  SEA.forEach((c, i) => out.push(`<rect x="${x + 14}" y="${y + 18 + (7 - i) * (h - 36) / 8}" width="42" height="${(h - 36) / 8 - 4}" fill="${c}"/>`));
  const yy = y + 18 + (7 - cur) * (h - 36) / 8 + (h - 36) / 16;
  out.push(`<path d="M${x + 70},${yy} l26,-16 v32 z" fill="#e5533c" filter="url(#piece)"/><text x="${x + 104}" y="${yy + 12}" font-family="${FONT}" font-size="34" font-weight="700" fill="#fffaf0">${DEPTH[cur]}m</text>`);
}
let OCTO = [];   // Awaluz7 最後畫（在紙纖維上面，保持乾淨）
function octo(x, y, s, o = {}) { OCTO.push(`<g transform="translate(${x},${y}) scale(${s})" style="filter:drop-shadow(6px 12px 8px rgba(0,5,20,.45))">${awaluz7({ state: 'in', pose: 'idle', x: 0, y: 0, s: 1, f: 0, fill: .7, lively: .6, ...o })}</g>`); }
function finish(dark = .0) {
  out.push(`<rect width="${W}" height="${H}" filter="url(#fiber)" style="mix-blend-mode:multiply" opacity=".5"/>`);
  out.push(`<rect width="${W}" height="${H}" fill="url(#light)"/>`);
  if (dark) out.push(`<rect width="${W}" height="${H}" fill="#000814" opacity="${dark}"/>`);
  out.push(...OCTO);
}

/* 紙做的上半身小人（示範聳肩／放下） */
function person(x, y, s, up) {
  const sh = up ? -95 : 25, g = [];
  g.push(`<path d="M-150,${170} Q-150,${40 + sh} -70,${20 + sh} L70,${20 + sh} Q150,${40 + sh} 150,${170} Z" fill="#f2b98a" filter="url(#cut)"/>`);   // 肩膀＋身體
  g.push(`<path d="M-150,${170} Q-150,${60 + sh} -70,${44 + sh} L70,${44 + sh} Q150,${60 + sh} 150,${170} Z" fill="#5b7fb8" filter="url(#piece)"/>`);   // 上衣
  if (!up) g.push(`<rect x="-26" y="-20" width="52" height="${70 + sh}" fill="#f2b98a" filter="url(#piece)"/>`);
  g.push(`<circle cx="0" cy="-70" r="62" fill="#f2b98a" filter="url(#cut)"/><path d="M-62,-80 Q-60,-140 0,-138 Q60,-140 62,-80 Q30,-110 -62,-80 Z" fill="#3a2a22" filter="url(#piece)"/>`);
  g.push(up ? `<path d="M-22,-66 q8,-6 16,0 M8,-66 q8,-6 16,0" stroke="#2b2420" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-36" rx="10" ry="8" fill="#9a4a4a"/>`
            : `<path d="M-22,-62 q8,6 16,0 M8,-62 q8,6 16,0" stroke="#2b2420" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-12,-38 q12,8 24,0" stroke="#9a4a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  return `<g transform="translate(${x},${y}) scale(${s})">${g.join('')}</g>`;
}
function arrow(x, y, dir, col) { out.push(`<path d="M${x},${y} l0,${dir * 90} M${x - 26},${y + dir * 60} L${x},${y + dir * 92} L${x + 26},${y + dir * 60}" stroke="${col}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#piece)"/>`); }
function actBadge(x, y, up) {
  const col = up ? '#5a9ee0' : '#e0a23a', txt = up ? '聳肩吸 4' : '放下吐 8';
  out.push(`<g transform="rotate(${up ? -2 : 2},${x + 150},${y + 150})"><rect x="${x}" y="${y}" width="300" height="340" rx="28" fill="#fffaf0" filter="url(#cut)"/>
    <rect x="${x + 100}" y="${y - 14}" width="100" height="28" fill="#f3d98b" opacity=".85"/>
    <g transform="translate(${x + 150},${y + 140}) scale(.44)">${person(0, 0, 1, up).replace(/^<g transform="translate\(0,0\) scale\(1\)">/, '<g>')}</g>
    <path d="M${x + 40},${y + (up ? 150 : 90)} l0,${up ? -60 : 60} M${x + 22},${y + (up ? 110 : 130)} L${x + 40},${y + (up ? 88 : 152)} L${x + 58},${y + (up ? 110 : 130)}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${x + 260},${y + (up ? 150 : 90)} l0,${up ? -60 : 60} M${x + 242},${y + (up ? 110 : 130)} L${x + 260},${y + (up ? 88 : 152)} L${x + 278},${y + (up ? 110 : 130)}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${x + 150}" y="${y + 312}" text-anchor="middle" font-family="${FONT}" font-size="46" font-weight="700" fill="${col}">${txt}</text></g>`);
}
