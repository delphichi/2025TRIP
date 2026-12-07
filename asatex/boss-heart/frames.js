// 《身體裡的魔王》EP1 心跳魔王：3 張關鍵靜態畫面（9:16 Shorts）＋總表
// node frames.js   → f1_錯誤示範.png f2_吐氣光束.png f3_抱住小心臟.png ＋ 總表
// Awaluz7 用固定 IP 函式（品牌/角色標準/awaluz7.js），魔王、場景、介面都在這支裡畫。
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { awaluz7 } = require('../品牌/角色標準/awaluz7.js');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1080, H = 1920, INK = '#2a1235';
const SANS = `"PingFang TC","Noto Sans TC",sans-serif`, RND = `Montserrat,"Arial Rounded MT Bold",Arial,sans-serif`;

// ── 場景：身體裡的競技場（心室形狀的拱壁、血管光脈、地面心電圖線）──
function arena(mood) { // mood 0＝最緊張（紅）、1＝平靜（藍紫）
  const top = mood < 0.5 ? '#3a0a24' : '#141a44', mid = mood < 0.5 ? '#6e1236' : '#2a2a6e', low = mood < 0.5 ? '#2a0718' : '#0d1030';
  const vein = mood < 0.5 ? '#ff4d6d' : '#8fb4ff';
  let g = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
    <radialGradient id="spot" cx="0.5" cy="0.42" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity="${mood < 0.5 ? 0.10 : 0.07}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#spot)"/>`;
  // 拱壁（兩側肉壁，像在心室裡）
  g += `<path d="M0,0 L230,0 C150,300 120,700 170,1100 C200,1350 120,1560 0,1640 Z" fill="${low}" opacity="0.75"/>
        <path d="M${W},0 L${W - 230},0 C${W - 150},300 ${W - 120},700 ${W - 170},1100 C${W - 200},1350 ${W - 120},1560 ${W},1640 Z" fill="${low}" opacity="0.75"/>`;
  // 血管光脈（分岔的發光線）
  const veins = [[60, 120, 200, 420, 150, 760], [40, 900, 180, 1050, 120, 1380], [W - 60, 160, W - 210, 470, W - 140, 820], [W - 40, 980, W - 190, 1120, W - 120, 1420]];
  veins.forEach(([a, b, c, d, e, h], i) => {
    g += `<path d="M${a},${b} Q${c},${d} ${e},${h}" stroke="${vein}" stroke-width="10" fill="none" opacity="0.18" stroke-linecap="round"/>
          <path d="M${a},${b} Q${c},${d} ${e},${h}" stroke="${vein}" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>
          <path d="M${(a + c) / 2},${(b + d) / 2} q${i % 2 ? -50 : 50},40 ${i % 2 ? -30 : 30},110" stroke="${vein}" stroke-width="2.5" fill="none" opacity="0.4"/>`;
  });
  // 地面：競技場圓台＋心電圖紋
  g += `<ellipse cx="540" cy="1440" rx="470" ry="90" fill="#000" opacity="0.28"/>
        <ellipse cx="540" cy="1420" rx="450" ry="80" fill="none" stroke="${vein}" stroke-width="4" opacity="0.45"/>
        <path d="M110,1420 L360,1420 L390,1380 L420,1470 L455,1330 L490,1420 L970,1420" stroke="${vein}" stroke-width="5" fill="none" opacity="0.7" stroke-linejoin="round"/>`;
  // 漂浮的小光點（紅血球般的圓餅）
  for (let i = 0; i < 18; i++) {
    const x = (i * 263) % 1000 + 40, y = (i * 541) % 1300 + 260, r = 8 + (i * 7) % 12;
    g += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="${mood < 0.5 ? '#ff6b88' : '#a9c2ff'}" opacity="0.22"/>`;
  }
  return g;
}

// ── 心跳魔王：一顆會跳的心臟鼓（size 1＝寬約 520）──
const HEART = 'M0,-40 C-20,-95 -115,-95 -115,-18 C-115,45 -45,88 0,128 C45,88 115,45 115,-18 C115,-95 20,-95 0,-40 Z';
function boss({ x, y, s, mood = 'angry', hit = 0, shake = 0 }) {
  const k = s * 2.3;
  const body = mood === 'scared' ? '#ff8fa8' : '#e8334f', dark = mood === 'scared' ? '#e0607e' : '#9e1230';
  let g = `<g transform="translate(${x + shake},${y}) scale(${k})"><defs>
    <radialGradient id="bh" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffb3c0"/><stop offset="0.35" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>`;
  // 脈動光圈（越緊張圈越多）
  const rings = mood === 'angry' ? [1.5, 1.32, 1.16] : mood === 'hurt' ? [1.22, 1.1] : [1.1];
  rings.forEach((r, i) => g += `<path d="${HEART}" transform="scale(${r})" fill="none" stroke="${body}" stroke-width="${3 / r}" opacity="${0.5 - i * 0.14}"/>`);
  // 頂上的血管管子（像兩根短號角）
  if (mood !== 'scared') g += `<path d="M-70,-66 C-96,-96 -104,-118 -92,-132" stroke="${dark}" stroke-width="18" fill="none" stroke-linecap="round"/>
       <path d="M72,-64 C98,-92 108,-112 98,-128" stroke="#7a5cff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  g += `<path d="${HEART}" fill="url(#bh)" stroke="${INK}" stroke-width="5"/>
        <path d="M-80,-50 C-70,-72 -48,-78 -32,-70" stroke="#fff" stroke-width="7" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  // 小金冠（魔王的標記）；害怕時不見
  if (mood !== 'scared') g += `<path d="M-46,-88 L-34,-122 L-16,-96 L0,-130 L16,-96 L34,-122 L46,-88 Z" fill="#ffd166" stroke="${INK}" stroke-width="4" stroke-linejoin="round" transform="translate(0,-6)"/>`;
  // 臉
  if (mood === 'scared') {
    g += `<ellipse cx="-34" cy="6" rx="15" ry="19" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="34" cy="6" rx="15" ry="19" fill="#fff" stroke="${INK}" stroke-width="3"/>
          <circle cx="-32" cy="10" r="8" fill="${INK}"/><circle cx="36" cy="10" r="8" fill="${INK}"/><circle cx="-29" cy="6" r="3" fill="#fff"/><circle cx="39" cy="6" r="3" fill="#fff"/>
          <path d="M-52,-18 Q-38,-28 -22,-20 M22,-20 Q38,-28 52,-18" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-14,46 Q0,38 14,46" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-46,28 q-4,14 2,22" stroke="#9ad7ff" stroke-width="5" fill="none" stroke-linecap="round"/>
          <ellipse cx="-62" cy="34" rx="13" ry="6" fill="#ff5d86" opacity="0.5"/><ellipse cx="62" cy="34" rx="13" ry="6" fill="#ff5d86" opacity="0.5"/>`;
  } else {
    const squint = mood === 'hurt';
    g += `<ellipse cx="-38" cy="4" rx="22" ry="${squint ? 12 : 22}" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="38" cy="4" rx="22" ry="${squint ? 12 : 22}" fill="#fff" stroke="${INK}" stroke-width="4"/>
          <circle cx="-34" cy="7" r="${squint ? 6 : 9}" fill="#ffd166"/><circle cx="34" cy="7" r="${squint ? 6 : 9}" fill="#ffd166"/><circle cx="-34" cy="7" r="${squint ? 3 : 4.5}" fill="${INK}"/><circle cx="34" cy="7" r="${squint ? 3 : 4.5}" fill="${INK}"/>
          <path d="M-66,-26 L-16,-10 M66,-26 L16,-10" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
          <path d="M-38,48 L-24,38 L-10,50 L4,38 L18,50 L32,38 L40,46 Q0,${squint ? 62 : 74} -38,48 Z" fill="${INK}"/>
          <path d="M-24,40 L-20,48 M4,40 L8,48" stroke="#fff" stroke-width="4"/>`;
  }
  if (hit) g += `<path d="${HEART}" fill="#bff3ff" opacity="${0.35 * hit}"/>`;
  return g + '</g>';
}

// ── 介面 ──
function bossBar({ bpm, max = 140, color, label }) {
  const w = 760, fillW = Math.max(30, w * bpm / max);
  let ecg = '', x = 0; const beat = 60 / bpm * 90; // 越快波越密
  ecg += `M0,30`; while (x < w) { ecg += ` L${x + beat * 0.45},30 L${x + beat * 0.55},4 L${x + beat * 0.62},52 L${x + beat * 0.7},30`; x += beat; }
  return `<g transform="translate(160,320)">
    <text x="0" y="-14" font-family="${SANS}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${label}</text>
    <text x="${w}" y="-14" text-anchor="end" font-family="${RND}" font-weight="900" font-size="44" fill="${color}" stroke="#fff" stroke-width="8" paint-order="stroke">♥ ${bpm} BPM</text>
    <rect x="0" y="0" width="${w}" height="60" rx="30" fill="#1a0a20" stroke="#fff" stroke-width="5"/>
    <clipPath id="barc"><rect x="4" y="4" width="${fillW - 8}" height="52" rx="26"/></clipPath>
    <rect x="4" y="4" width="${fillW - 8}" height="52" rx="26" fill="${color}"/>
    <g clip-path="url(#barc)"><path d="${ecg}" stroke="#fff" stroke-width="4" fill="none" opacity="0.85" transform="translate(4,4)"/></g>
  </g>`;
}
function hud(score) {
  return `<text x="44" y="200" font-family="${RND}" font-weight="900" font-size="58" fill="#ffd6f0" stroke="#6a3fd8" stroke-width="3">FeelFul</text>
    <text x="46" y="238" font-family="${RND}" font-weight="800" font-size="22" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">🎮 CalmQuest · 身體裡的魔王 EP1</text>
    <text x="${W - 150}" y="176" text-anchor="end" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="#3b2466" stroke-width="5" paint-order="stroke" letter-spacing="2">Awaluz7</text>
    <text x="${W - 150}" y="212" text-anchor="end" font-family="${RND}" font-weight="900" font-size="34" fill="#fff" stroke="#3b2466" stroke-width="7" paint-order="stroke">★ ${String(score).padStart(4, '0')}</text>`;
}
const big = (zh, en, c, top = 560) => `<text x="540" y="${top}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="150" fill="${c}" stroke="#fff" stroke-width="16" paint-order="stroke">${zh}</text>
  <text x="540" y="${top + 66}" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="36" letter-spacing="5" fill="#fff" stroke="${c}" stroke-width="7" paint-order="stroke">${en}</text>`;
const banner = (txt, c) => `<g transform="translate(540,760)"><rect x="-330" y="-46" width="660" height="80" rx="18" fill="${c}" stroke="#fff" stroke-width="5"/>
  <text x="0" y="10" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="40" fill="#fff">${txt}</text></g>`;
const small = (txt, y = 1452) => `<text x="540" y="${y}" text-anchor="middle" font-family="${SANS}" font-size="24" fill="#fff" opacity="0.6">${txt}</text>`;
const sub = (txt, y = 1380, c = INK) => `<text x="540" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="50" fill="#fff" stroke="${c}" stroke-width="10" paint-order="stroke">${txt}</text>`;

// ── 三格 ──
const FR = [
  { name: 'f1_錯誤示範', t: '0:05', svg: () => arena(0) + boss({ x: 610, y: 1010, s: 0.95, mood: 'angry', shake: 10 }) +
      // 猛吸：Awaluz7 鼓脹、驚訝；吸進來的亂流線
      [0, 1, 2, 3, 4].map(i => `<path d="M${120 + i * 40},${1060 - i * 30} q60,-30 120,10" stroke="#fff" stroke-width="6" fill="none" opacity="${0.5 - i * 0.07}" stroke-linecap="round"/>`).join('') +
      awaluz7({ state: 'shock', x: 250, y: 1180, s: 0.36, fill: 1, pose: 'stretch', f: 3 }) +
      bossBar({ bpm: 130, color: '#ff3355', label: '心跳魔王' }) + hud(0) + banner('⚠ 錯誤示範：吸太猛', '#ff3355').replace('translate(540,760)','translate(540,740)') +
      big('更喘了！', 'TOO MUCH, TOO FAST', '#ff3355', 600) + small('遊戲數字，不是你的真實心率') },
  { name: 'f2_吐氣光束', t: '0:30', svg: () => arena(0.3) +
      `<defs><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9fbff" stop-opacity="0.95"/><stop offset="1" stop-color="#7fe0ff" stop-opacity="0.55"/></linearGradient></defs>
       <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
       <path d="M300,1250 C430,1170 520,1050 620,960" stroke="#5fe3ff" stroke-width="70" fill="none" stroke-linecap="round" opacity="0.7" filter="url(#glow)"/>
       <path d="M300,1250 C430,1170 520,1050 620,960" stroke="#9ff0ff" stroke-width="34" fill="none" stroke-linecap="round" opacity="0.9"/>
       <path d="M300,1250 C430,1170 520,1050 620,960" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>
       ${[[380, 1140], [450, 1080], [520, 1020], [575, 975], [420, 1170], [500, 1110]].map(([a, b], i) => `<path d="M${a},${b - 14} l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 l10,-4 Z" fill="#fff" opacity="${0.6 + i * 0.06}"/>`).join('')}
       <circle cx="625" cy="945" r="70" fill="#bff3ff" opacity="0.35"/>` +
      boss({ x: 680, y: 900, s: 0.82, mood: 'hurt', hit: 1 }) +
      `<text x="820" y="760" font-family="${RND}" font-weight="900" font-size="64" fill="#7fe0ff" stroke="#fff" stroke-width="8" paint-order="stroke">-15</text>` +
      awaluz7({ state: 'out', x: 230, y: 1200, s: 0.36, fill: 0.4, pose: 'push', f: 12 }) +
      bossBar({ bpm: 85, color: '#ff8a3d', label: '心跳魔王' }) + hud(1250) + big('吐 6', 'EXHALE · 慢慢放出光束', '#28a8d8', 560) +
      sub('吸 4 集氣 → 吐 6 放光束', 1380, '#1c6e9a') + small('遊戲數字，不是你的真實心率') },
  { name: 'f3_抱住小心臟', t: '0:50', svg: () => arena(1) +
      `<circle cx="540" cy="1120" r="300" fill="#ffd6f0" opacity="0.08"/><circle cx="540" cy="1120" r="190" fill="#ffd6f0" opacity="0.08"/>` +
      awaluz7({ state: 'rest', x: 540, y: 1000, s: 0.62, fill: 0.2, pose: 'sit', f: 0 }) +
      boss({ x: 540, y: 1230, s: 0.3, mood: 'scared' }) +
      // 兩隻觸手從兩側抱住小心臟
      `<path d="M380,1170 C420,1300 520,1320 560,1270" stroke="#f0a6d0" stroke-width="40" fill="none" stroke-linecap="round"/>
       <path d="M700,1170 C660,1300 560,1330 520,1280" stroke="#e992c4" stroke-width="40" fill="none" stroke-linecap="round"/>
       <path d="M380,1170 C420,1300 520,1320 560,1270" stroke="#3b2466" stroke-width="4" fill="none" opacity="0.4"/>` +
      bossBar({ bpm: 64, color: '#4cc38a', label: '心跳魔王 → 小心臟' }) + hud(2400) +
      `<text x="540" y="560" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="68" fill="#fff" stroke="#6a3fd8" stroke-width="12" paint-order="stroke">它不是敵人</text>
       <text x="540" y="650" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="68" fill="#fff" stroke="#6a3fd8" stroke-width="12" paint-order="stroke">只是太害怕</text>
       <text x="540" y="720" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" letter-spacing="3" fill="#fff" stroke="#6a3fd8" stroke-width="6" paint-order="stroke">IT WAS NEVER YOUR ENEMY</text>` +
      sub('完整 10 分鐘魔王戰 ▶ 長片', 1460, '#6a3fd8') },
];

const out = __dirname, tmp = fs.mkdtempSync(require('os').tmpdir() + '/boss_');
const only = process.argv.slice(2);
for (const fr of FR) {
  if (only.length && !only.includes(fr.name)) continue;
  const html = `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden;background:#000}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${fr.svg()}
    <rect x="0" y="0" width="${W}" height="${H}" fill="none"/></svg>`;
  fs.writeFileSync(`${tmp}/${fr.name}.html`, html);
  execFileSync(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}/${fr.name}.png`, `file://${tmp}/${fr.name}.html`], { stdio: 'ignore' });
  console.log(fr.name, fr.t);
}
