/* 《身體裡的魔王》EP1 心跳魔王：場景、魔王、介面的畫圖函式（回傳 SVG 字串）。
   影片（Boss01.tsx）和靜態圖（asatex/boss-heart/frames.js）共用這一份；Awaluz7 另用 品牌/角色標準/awaluz7.js。
   calm：0＝最緊張（紅）… 1＝平靜（藍紫），顏色連續變化。 */
const INK = '#2a1235';
const SANS = '"PingFang TC","Noto Sans TC",sans-serif', RND = 'Montserrat,"Arial Rounded MT Bold",Arial,sans-serif';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * Math.max(0, Math.min(1, u))).toString(16).padStart(2, '0')).join(''); };
const mix3 = (a, b, c, u) => (u < 0.5 ? mix(a, b, u * 2) : mix(b, c, (u - 0.5) * 2));

function arena(W, H, calm, f = 0) {
  const top = mix3('#3a0a24', '#3a1240', '#141a44', calm), mid = mix3('#6e1236', '#5a1e5e', '#2a2a6e', calm), low = mix3('#2a0718', '#250a2e', '#0d1030', calm);
  const vein = mix3('#ff4d6d', '#ff7ab0', '#8fb4ff', calm), cell = mix3('#ff6b88', '#e58ad0', '#a9c2ff', calm);
  const land = W > H, wall = land ? 0.13 : 0.21;
  let g = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
    <radialGradient id="spot" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity="0.09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#spot)"/>`;
  const a = W * wall;
  g += `<path d="M0,0 L${a},0 C${a * 0.65},${H * 0.16} ${a * 0.52},${H * 0.36} ${a * 0.74},${H * 0.57} C${a * 0.87},${H * 0.7} ${a * 0.52},${H * 0.81} 0,${H * 0.85} Z" fill="${low}" opacity="0.75"/>
        <path d="M${W},0 L${W - a},0 C${W - a * 0.65},${H * 0.16} ${W - a * 0.52},${H * 0.36} ${W - a * 0.74},${H * 0.57} C${W - a * 0.87},${H * 0.7} ${W - a * 0.52},${H * 0.81} ${W},${H * 0.85} Z" fill="${low}" opacity="0.75"/>`;
  // 血管光脈：亮度隨時間慢慢流動
  const veins = [[0.055, 0.06, 0.18, 0.22, 0.14, 0.4], [0.04, 0.47, 0.17, 0.55, 0.11, 0.72], [0.945, 0.08, 0.81, 0.25, 0.87, 0.43], [0.96, 0.51, 0.82, 0.58, 0.89, 0.74]];
  veins.forEach(([x1, y1, x2, y2, x3, y3], i) => {
    const d = `M${x1 * W},${y1 * H} Q${x2 * W},${y2 * H} ${x3 * W},${y3 * H}`, glow = 0.45 + 0.2 * Math.sin(f / 20 + i);
    g += `<path d="${d}" stroke="${vein}" stroke-width="10" fill="none" opacity="0.16" stroke-linecap="round"/><path d="${d}" stroke="${vein}" stroke-width="3" fill="none" opacity="${glow}" stroke-linecap="round"/>`;
  });
  // 競技台＋心電圖紋
  const cx = W / 2, cy = land ? H * 0.86 : H * 0.74, rx = land ? W * 0.36 : W * 0.42, ry = land ? H * 0.07 : H * 0.042;
  g += `<ellipse cx="${cx}" cy="${cy + ry * 0.25}" rx="${rx * 1.04}" ry="${ry * 1.12}" fill="#000" opacity="0.28"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${vein}" stroke-width="4" opacity="0.45"/>
        <path d="M${cx - rx * 0.95},${cy} L${cx - rx * 0.4},${cy} L${cx - rx * 0.33},${cy - ry * 0.5} L${cx - rx * 0.27},${cy + ry * 0.62} L${cx - rx * 0.19},${cy - ry * 1.12} L${cx - rx * 0.11},${cy} L${cx + rx * 0.95},${cy}" stroke="${vein}" stroke-width="5" fill="none" opacity="0.7" stroke-linejoin="round"/>`;
  // 紅血球圓餅：慢慢往上飄
  for (let i = 0; i < 20; i++) {
    const x = ((i * 263) % 1000) / 1000 * W, y0 = ((i * 541) % 1000) / 1000 * H, r = 8 + (i * 7) % 12;
    const y = ((y0 - f * (0.4 + (i % 3) * 0.2)) % H + H) % H;
    g += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="${cell}" opacity="0.2"/>`;
  }
  return g;
}

const HEART = 'M0,-40 C-20,-95 -115,-95 -115,-18 C-115,45 -45,88 0,128 C45,88 115,45 115,-18 C115,-95 20,-95 0,-40 Z';
let bid = 0;
/* 魔王：s＝縮放（1≈寬 530）、mood＝angry|hurt|scared、beat 0–1＝心跳鼓動（剛跳完最大）、hit 0–1 被光束打中的藍光、crown 0–1 王冠角掉落進度 */
function boss({ x, y, s, mood = 'angry', beat = 0, hit = 0, crown = 0, rings = null, tear = 1 }) {
  const id = 'bh' + (bid++), k = s * 2.3 * (1 + 0.05 * beat);
  const scared = mood === 'scared';
  const body = scared ? '#ff8fa8' : '#e8334f', dark = scared ? '#e0607e' : '#9e1230';
  let g = `<g transform="translate(${x},${y}) scale(${k})"><defs><radialGradient id="${id}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffb3c0"/><stop offset="0.35" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>`;
  const R = rings || (mood === 'angry' ? 3 : mood === 'hurt' ? 2 : 1);
  for (let i = 0; i < R; i++) { const r = 1.12 + i * 0.17 + 0.12 * beat; g += `<path d="${HEART}" transform="scale(${r})" fill="none" stroke="${body}" stroke-width="${3 / r}" opacity="${(0.5 - i * 0.14) * (0.6 + 0.4 * beat)}"/>`; }
  if (crown < 1 && !scared) {
    const dy = 260 * crown * crown, o = 1 - crown;
    g += `<g opacity="${o}" transform="translate(${-40 * crown},${dy}) rotate(${-40 * crown})"><path d="M-70,-66 C-96,-96 -104,-118 -92,-132" stroke="${dark}" stroke-width="18" fill="none" stroke-linecap="round"/></g>
          <g opacity="${o}" transform="translate(${50 * crown},${dy * 1.1}) rotate(${50 * crown})"><path d="M72,-64 C98,-92 108,-112 98,-128" stroke="#7a5cff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.9"/></g>
          <g opacity="${o}" transform="translate(${10 * crown},${dy * 1.3}) rotate(${25 * crown})"><path d="M-46,-94 L-34,-128 L-16,-102 L0,-136 L16,-102 L34,-128 L46,-94 Z" fill="#ffd166" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
  }
  g += `<path d="${HEART}" fill="url(#${id})" stroke="${INK}" stroke-width="5"/><path d="M-80,-50 C-70,-72 -48,-78 -32,-70" stroke="#fff" stroke-width="7" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  if (scared) {
    g += `<ellipse cx="-34" cy="6" rx="15" ry="19" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="34" cy="6" rx="15" ry="19" fill="#fff" stroke="${INK}" stroke-width="3"/>
          <circle cx="-32" cy="10" r="8" fill="${INK}"/><circle cx="36" cy="10" r="8" fill="${INK}"/><circle cx="-29" cy="6" r="3" fill="#fff"/><circle cx="39" cy="6" r="3" fill="#fff"/>
          <path d="M-52,-18 Q-38,-28 -22,-20 M22,-20 Q38,-28 52,-18" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-14,46 Q0,${38 + 10 * (1 - tear)} 14,46" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-46,28 q-4,14 2,22" stroke="#9ad7ff" stroke-width="5" fill="none" stroke-linecap="round" opacity="${tear}"/>
          <ellipse cx="-62" cy="34" rx="13" ry="6" fill="#ff5d86" opacity="0.5"/><ellipse cx="62" cy="34" rx="13" ry="6" fill="#ff5d86" opacity="0.5"/>`;
  } else {
    const sq = mood === 'hurt';
    g += `<ellipse cx="-38" cy="4" rx="22" ry="${sq ? 12 : 22}" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="38" cy="4" rx="22" ry="${sq ? 12 : 22}" fill="#fff" stroke="${INK}" stroke-width="4"/>
          <circle cx="-34" cy="7" r="${sq ? 6 : 9}" fill="#ffd166"/><circle cx="34" cy="7" r="${sq ? 6 : 9}" fill="#ffd166"/><circle cx="-34" cy="7" r="${sq ? 3 : 4.5}" fill="${INK}"/><circle cx="34" cy="7" r="${sq ? 3 : 4.5}" fill="${INK}"/>
          <path d="M-66,-26 L-16,-10 M66,-26 L16,-10" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
          <path d="M-38,48 L-24,38 L-10,50 L4,38 L18,50 L32,38 L40,46 Q0,${sq ? 62 : 74} -38,48 Z" fill="${INK}"/><path d="M-24,40 L-20,48 M4,40 L8,48" stroke="#fff" stroke-width="4"/>`;
  }
  if (hit > 0) g += `<path d="${HEART}" fill="#bff3ff" opacity="${0.45 * hit}"/>`;
  return g + '</g>';
}

/* 血條：長度＝BPM／140；條內心電圖波距＝60／BPM（心跳快波就密）；scroll＝波往左流的距離 */
function bossBar({ x, y, w = 760, bpm, label, scroll = 0, plus = 0, o = 1 }) {
  const color = bpm >= 100 ? '#ff3355' : bpm >= 78 ? mix('#ff8a3d', '#ff3355', (bpm - 78) / 22) : mix('#4cc38a', '#ff8a3d', (bpm - 62) / 16);
  const fw = Math.max(30, w * Math.min(1, bpm / 140));
  const beat = 60 / bpm * 90; let ecg = 'M0,30', px = -(scroll % beat);
  while (px < w) { ecg += ` L${px + beat * 0.45},30 L${px + beat * 0.55},4 L${px + beat * 0.62},52 L${px + beat * 0.7},30`; px += beat; }
  const id = 'bc' + (bid++);
  return `<g transform="translate(${x},${y})" opacity="${o}">
    <text x="0" y="-14" font-family='${SANS}' font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${label}</text>
    <text x="${w}" y="-14" text-anchor="end" font-family='${RND}' font-weight="900" font-size="44" fill="${color}" stroke="#fff" stroke-width="8" paint-order="stroke">♥ ${Math.round(bpm)} BPM</text>
    ${plus > 0 ? `<text x="${w + 18}" y="44" font-family='${RND}' font-weight="900" font-size="34" fill="#d9d2ea" stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${plus}">+2</text>` : ''}
    <rect x="0" y="0" width="${w}" height="60" rx="30" fill="#1a0a20" stroke="#fff" stroke-width="5"/>
    <clipPath id="${id}"><rect x="4" y="4" width="${fw - 8}" height="52" rx="26"/></clipPath>
    <rect x="4" y="4" width="${fw - 8}" height="52" rx="26" fill="${color}"/>
    <g clip-path="url(#${id})"><path d="${ecg}" stroke="#fff" stroke-width="4" fill="none" opacity="0.85" transform="translate(4,4)"/></g></g>`;
}

/* 吐氣光束：從 (x1,y1) 打到 (x2,y2)，len 0–1＝伸出去多遠，power 粗細，f 閃星流動 */
function beam({ x1, y1, x2, y2, len, power = 1, f = 0 }) {
  if (len <= 0) return '';
  const mx = (x1 + x2) / 2 - (y2 - y1) * 0.12, my = (y1 + y2) / 2 + (x2 - x1) * 0.12;
  const id = 'bm' + (bid++);
  const d = `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  const dash = `stroke-dasharray="${len * 1600} 4000"`;
  let g = `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <path d="${d}" stroke="#5fe3ff" stroke-width="${70 * power}" fill="none" stroke-linecap="round" opacity="0.7" filter="url(#${id})" ${dash}/>
    <path d="${d}" stroke="#9ff0ff" stroke-width="${34 * power}" fill="none" stroke-linecap="round" opacity="0.9" ${dash}/>
    <path d="${d}" stroke="#fff" stroke-width="${12 * power}" fill="none" stroke-linecap="round" ${dash}/>`;
  for (let i = 0; i < 7; i++) {
    const u = ((i / 7 + f / 45) % 1) * len, q = 1 - u;
    const px = q * q * x1 + 2 * q * u * mx + u * u * x2, py = q * q * y1 + 2 * q * u * my + u * u * y2 + Math.sin(f / 6 + i * 2) * 18;
    g += `<path d="M${px},${py - 14} l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 l10,-4 Z" fill="#fff" opacity="0.85"/>`;
  }
  return g;
}

/* 吸氣集氣：光點從四周往 (x,y) 收；k 0–1 */
function charge({ x, y, k, f = 0 }) {
  let g = '';
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + f / 40, p = ((k * 1.6 + i / 16) % 1), r = 320 * (1 - p);
    g += `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r * 0.8}" r="${4 + 6 * (1 - p)}" fill="${i % 3 ? '#bfefff' : '#ffffff'}" opacity="${0.15 + 0.7 * p}"/>`;
  }
  return g;
}

/* 胡思亂想泡泡（長片第二階段）：o 透明度、s 縮放 */
function bubble({ x, y, s, o, text, lang = 'zh', wob = 0 }) {
  if (o <= 0 || s <= 0) return '';
  const w = Math.max(220, text.length * (lang === 'en' ? 21 : 38) + 70);
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${wob})" opacity="${o}">
    <ellipse cx="0" cy="0" rx="${w / 2}" ry="62" fill="#8c7bb0" fill-opacity="0.55" stroke="#e8dcff" stroke-width="5"/>
    <ellipse cx="${-w * 0.28}" cy="-30" rx="26" ry="11" fill="#fff" opacity="0.5" transform="rotate(-18 ${-w * 0.28} -30)"/>
    <circle cx="${-w * 0.38}" cy="66" r="14" fill="#8c7bb0" fill-opacity="0.55" stroke="#e8dcff" stroke-width="4"/>
    <text x="0" y="${lang === 'en' ? 11 : 14}" text-anchor="middle" font-family='${lang === 'en' ? RND : SANS}' font-weight="800" font-size="${lang === 'en' ? 32 : 38}" fill="#fff">${text}</text></g>`;
}

/* 擁抱的兩隻觸手（畫在小心臟前面）；位置相對 Awaluz7，sc＝Awaluz7 的 s */
function hugArms({ x, y, sc, k = 1 }) {
  const u = sc / 0.62, o = Math.max(0, Math.min(1, k));
  const P = (dx, dy) => `${x + dx * u},${y + dy * u}`;
  return `<g opacity="${o}"><path d="M${P(-160, 170)} C${P(-120, 300)} ${P(-20, 320)} ${P(20, 270)}" stroke="#f0a6d0" stroke-width="${40 * u}" fill="none" stroke-linecap="round"/>
    <path d="M${P(160, 170)} C${P(120, 300)} ${P(20, 330)} ${P(-20, 280)}" stroke="#e992c4" stroke-width="${40 * u}" fill="none" stroke-linecap="round"/>
    <path d="M${P(-160, 170)} C${P(-120, 300)} ${P(-20, 320)} ${P(20, 270)}" stroke="#3b2466" stroke-width="4" fill="none" opacity="0.35"/></g>`;
}

/* 下一集預告：失眠夜鬼的剪影 */
function nightGhost({ x, y, s, o }) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M-120,120 C-130,-40 -80,-150 0,-150 C80,-150 130,-40 120,120 L80,90 L40,130 L0,90 L-40,130 L-80,90 Z" fill="#0a0820"/>
    <ellipse cx="-38" cy="-40" rx="16" ry="10" fill="#c9b8ff"/><ellipse cx="38" cy="-40" rx="16" ry="10" fill="#c9b8ff"/></g>`;
}

module.exports = { arena, boss, bossBar, beam, charge, bubble, hugArms, nightGhost, mix, INK, SANS, RND };
