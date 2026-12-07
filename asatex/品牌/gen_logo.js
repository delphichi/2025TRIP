// FeelFul 徽章 logo 產生器（2026-10-23）：照用戶提供的單色線稿重畫成乾淨向量。
// 輸出：logo-line.svg（單色線稿）、logo-simple.svg（簡化小圖，無字、少吸盤）、logo-color.svg（彩色版）
// 標語：BREATHE IN · DREAM OUT（用戶定；改自 breathe in, breathe out）
// 用法：node gen_logo.js
const fs = require("fs");
const path = require("path");
const INK = "#3b2466";
const OUT = __dirname;
// 上方 FeelFul 字體（10/23 用戶：換字體、大一點）；可用環境變數試別的：TOP_FONT TOP_WEIGHT TOP_SIZE SUFFIX
const TOP_FONT = process.env.TOP_FONT || "'Chalkboard SE', 'Comic Sans MS', Arial, sans-serif"; // 10/23 用戶選 C 手寫感
const TOP_WEIGHT = process.env.TOP_WEIGHT || "700";
const TOP_SIZE = process.env.TOP_SIZE || "110";
const SUFFIX = process.env.SUFFIX || "";

// Awaluz7 觸手（同 ad/src/OctoV2.tsx 的 tentacle 算法）
function tentacle(bx, side, a0, curl, len, wig, w0 = 52, w1 = 14, sk = { every: 4, from: 0.45, scale: 0.17 }) {
  const n = 36, ds = len / n, pts = [];
  let x = bx, y = 150;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = side * (a0 + curl * Math.pow(s, 2.3)) + wig * s, w = w0 * (1 - s) + w1;
    pts.push({ x, y, a, w });
    x += Math.sin((a * Math.PI) / 180) * ds;
    y += Math.cos((a * Math.PI) / 180) * ds;
  }
  const off = (p, k) => { const r = (p.a * Math.PI) / 180; return [p.x + Math.cos(r) * k, p.y - Math.sin(r) * k]; };
  const L = pts.map((p) => off(p, p.w / 2)), R = pts.map((p) => off(p, -p.w / 2)), tip = pts[n];
  const f = ([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`;
  const d = `M${L.map(f).join(" L")} A${(tip.w / 2).toFixed(1)},${(tip.w / 2).toFixed(1)} 0 0 1 ${f(R[n])} L${R.slice().reverse().map(f).join(" L")} Z`;
  const suckers = pts.filter((_, i) => i > n * sk.from && i % sk.every === 0).map((p, j) => { const [sx, sy] = off(p, side * p.w * (sk.off ?? 0.18)); return { x: sx, y: sy, r: Math.max(5, p.w * sk.scale * (sk.vary && j % 2 ? 0.68 : 1)) }; });
  return { d, suckers };
}

const HEAD = "M-235,40 C-268,-110 -205,-298 0,-298 C205,-298 268,-110 235,40 C228,170 130,212 0,212 C-130,212 -228,170 -235,40 Z";
// 10/24 Vision Pro 風曲面面罩（鵝卵石形、兩端圓、上緣微拱、鼻樑凹口）；同 品牌/breathring/breathring.html
const VISOR = "M-150,0 C-150,-56 -116,-80 -60,-84 C-20,-87 20,-87 60,-84 C116,-80 150,-56 150,0 C150,48 122,68 80,68 C50,68 36,56 22,42 C12,32 -12,32 -22,42 C-36,56 -50,68 -80,68 C-122,68 -150,48 -150,0 Z";
const LENS = "M-214,-20 Q-218,-80 -150,-84 Q0,-96 150,-84 Q218,-80 214,-20 L210,52 Q206,104 150,106 L60,106 Q30,106 16,86 Q0,68 -16,86 Q-30,106 -60,106 L-150,106 Q-206,104 -210,52 Z";

function octopus({ color, simple, whiteVisor = false }) {
  const C = color
    ? { head: "#f6b6d8", leg: "#f2a9cf", sucker: "#fde3f0", lensFill: "#d9ccff", rim: "#ffffff", eye: "#4c3aa8" }
    : { head: "#ffffff", leg: "#ffffff", sucker: "#ffffff", lensFill: "#ffffff", rim: "#ffffff", eye: INK };
  const sw = simple ? 14 : 9; // 線寬：簡化版加粗
  const VT = "translate(0,12) scale(1.6,1.42)", NS = 'vector-effect="non-scaling-stroke"'; // 面罩位置（simple 版）
  if (color && simple) C.eye = "url(#iris)"; // 10/24 彩色 simple：星星眼用紫色漸層
  const legs = simple
    ? [{ bx: -120, side: -1, k: 2 }, { bx: -45, side: -1, k: 0 }, { bx: 45, side: 1, k: 0 }, { bx: 120, side: 1, k: 2 }]
    : [{ bx: -150, side: -1, k: 2 }, { bx: -92, side: -1, k: 1 }, { bx: -32, side: -1, k: 0 }, { bx: 32, side: 1, k: 0 }, { bx: 92, side: 1, k: 1 }, { bx: 150, side: 1, k: 2 }];
  let s = "";
  for (const { bx, side, k } of legs) {
    const sk = simple && color ? { every: 4, from: 0.3, scale: 0.27, off: 0.06, vary: true } : undefined; // 10/24 彩色 simple：吸盤多、大小隨觸手粗細變化
    const t = tentacle(bx, side, 8 + k * 22, 160 + k * 30, (250 + (2 - k) * 16) * 0.9, 0, simple ? 70 : 52, simple ? 26 : 14, sk);
    s += `<path d="${t.d}" fill="${C.leg}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    if (!simple) for (const u of t.suckers) s += `<circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${u.r.toFixed(1)}" fill="${C.sucker}" stroke="${INK}" stroke-width="4"/>`;
    if (simple && color) for (const u of t.suckers) s += `<circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${u.r.toFixed(1)}" fill="${C.sucker}" stroke="${INK}" stroke-width="5"/><circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="${(u.r * 0.42).toFixed(1)}" fill="#f4bcd6"/>`;
  }
  s += `<path d="${HEAD}" fill="${C.head}" stroke="${INK}" stroke-width="${sw + 2}"/>`;
  if (color) s += `<ellipse cx="-96" cy="-196" rx="66" ry="28" fill="#fff" opacity="0.7" transform="rotate(-28,-96,-196)"/>`;
  // 彩色 simple：先鋪面罩底（銀色外框＋臉色鏡片底），眼睛畫在上面，最後蓋透亮玻璃
  // 11/07 用戶：面罩框改細（內緣 0.89,0.86→0.95,0.93；外框描邊 34/20→22/12）
  const VS = "0.95,0.93";
  if (color && simple) {
    s += `<path d="${VISOR}" transform="${VT}" fill="#ffffff"/>`;
    s += `<path d="${VISOR}" transform="${VT} scale(${VS})" fill="${C.head}"/>`;
  }
  // 眼睛（星空大眼＋睫毛）
  for (const x of [-98, 98]) {
    const o = x > 0 ? 1 : -1;
    s += `<ellipse cx="${x}" cy="12" rx="62" ry="66" fill="${C.eye}" stroke="${INK}" stroke-width="6"/>`;
    s += `<ellipse cx="${x - 22 * o}" cy="-18" rx="20" ry="17" fill="#fff"/>`;
    s += `<path d="M${x + 22 * o},-14 l5,16 l16,5 l-16,5 l-5,16 l-5,-16 l-16,-5 l16,-5 Z" fill="#fff"/>`;
    if (!simple) for (const [sx, sy, r] of [[-26, 24, 3.5], [16, 40, 3], [-6, 50, 2.6], [32, 22, 2.4], [-34, 44, 2.2]]) s += `<circle cx="${x + sx * o}" cy="${sy}" r="${r}" fill="#fff"/>`;
    if (!simple) for (let j = 0; j < 3; j++) s += `<path d="M${x + o * (46 + j * 10)},${-34 + j * 14} q${o * 16},-4 ${o * 24},${-16 + j * 3}" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  if (simple) {
    // 10/24 用戶：simple 版改戴 Vision Pro 風曲面面罩，鏡片透亮（不填黑），兩層框＋虛線反光
    const T = VT;
    if (color) s += `<path d="${VISOR}" transform="${T} scale(${VS})" fill="url(#glass)"/>`; // 透亮玻璃（淡藍紫，看得到眼睛）
    // 11/06 用戶規則（固定，不准再改回）：Vision Pro 面罩外框永遠白色＝粗白框＋細深紫輪廓；框內反光用灰色 #9a98a8
    for (const o of [-1, 1]) s += `<rect x="${o > 0 ? 236 : -262}" y="-22" width="26" height="62" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="10"/>`;
    s += `<path d="${VISOR}" transform="${T}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round" ${NS}/>`;
    s += `<path d="${VISOR}" transform="${T}" fill="none" stroke="#ffffff" stroke-width="12" stroke-linejoin="round" ${NS}/>`;
    s += `<path d="${VISOR}" transform="${T} scale(${VS})" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" ${NS}/>`;
    s += `<path d="M-136,-72 C-55,-82 55,-82 132,-72" fill="none" stroke="#9a98a8" stroke-width="7" stroke-linecap="round" stroke-dasharray="140 20 16 20"/>`;
    s += `<path d="M-188,-30 C-191,-10 -189,10 -184,26" fill="none" stroke="#9a98a8" stroke-width="6" stroke-linecap="round"/>`;
    s += `<rect x="-212" y="-118" width="46" height="22" rx="11" fill="#ffffff" stroke="${INK}" stroke-width="6" transform="rotate(-26 -189 -107)"/>`;
  } else {
    // 潛水鏡：側扣帶＋鏡框（line、color 版暫時保留）
    for (const o of [-1, 1]) s += `<rect x="${o > 0 ? 220 : -260}" y="-34" width="40" height="96" rx="14" fill="${C.rim}" stroke="${INK}" stroke-width="${sw - 2}"/>`;
    s += `<path d="${LENS}" fill="none" stroke="${INK}" stroke-width="${simple ? 40 : 32}" stroke-linejoin="round"/>`;
    s += `<path d="${LENS}" fill="none" stroke="${C.rim}" stroke-width="${simple ? 20 : 18}" stroke-linejoin="round"/>`;
    if (color) s += `<path d="${LENS}" fill="${C.lensFill}" opacity="0.25"/>`;
  }
  s += `<path d="M-24,150 Q0,170 24,150" stroke="${INK}" stroke-width="${sw - 1}" fill="none" stroke-linecap="round"/>`;
  if (color) s += `<ellipse cx="-130" cy="140" rx="30" ry="13" fill="#ff86b6" opacity="0.45"/><ellipse cx="130" cy="140" rx="30" ry="13" fill="#ff86b6" opacity="0.45"/>`;
  return s;
}

function badge({ color = false, simple = false, whiteVisor = false } = {}) {
  const bg = color ? "#fff6fb" : "#ffffff";
  const ring = color ? "#7a55d6" : INK;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">`;
  if (color && simple) s += `<defs><radialGradient id="iris" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#b08cff"/><stop offset="0.55" stop-color="#6a3fd8"/><stop offset="1" stop-color="#2a1570"/></radialGradient><linearGradient id="glass" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#dff3ff" stop-opacity="0.6"/><stop offset="0.5" stop-color="#cfc6ff" stop-opacity="0.16"/><stop offset="1" stop-color="#b9a8ff" stop-opacity="0.3"/></linearGradient></defs>`;
  s += `<circle cx="500" cy="500" r="478" fill="${bg}" stroke="${ring}" stroke-width="${simple ? 30 : 18}"/>`;
  if (!simple) s += `<circle cx="500" cy="500" r="448" fill="none" stroke="${ring}" stroke-width="5"/>`;
  // 泡泡（呼吸）
  for (const [x, y, r] of (simple ? [[178, 300, 24], [222, 352, 11], [168, 400, 32]] : [[196, 360, 22], [236, 408, 10], [190, 452, 28]])) {
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color ? "#cfe9ff" : INK}" stroke="${INK}" stroke-width="${color ? 6 : 0}"/>`;
    s += `<circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff"/>`;
  }
  s += `<g transform="translate(500,${simple ? 455 : 452}) scale(${simple ? 1.0 : 0.8})">${octopus({ color, simple, whiteVisor })}</g>`;
  if (!simple) {
    // 下方弧形標語
    s += `<defs><path id="arc" d="M 128,500 A 372,372 0 0 0 872,500"/><path id="arcTop" d="M 140,500 A 360,360 0 0 1 860,500"/></defs>`;
    // 上方弧形品牌名
    s += `<text font-family="${TOP_FONT}" font-weight="${TOP_WEIGHT}" font-size="${TOP_SIZE}" letter-spacing="8" fill="${color ? "#d0549b" : ring}"><textPath href="#arcTop" startOffset="50%" text-anchor="middle">FeelFul</textPath></text>`;
    s += `<text font-family="Montserrat, 'Avenir Next', Arial, sans-serif" font-weight="800" font-size="54" letter-spacing="6" fill="${ring}"><textPath href="#arc" startOffset="50%" text-anchor="middle">BREATHE IN · DREAM OUT</textPath></text>`;
  }
  return s + `</svg>\n`;
}

const files = { "logo-line.svg": badge(), "logo-simple.svg": badge({ simple: true }), "logo-color.svg": badge({ color: true }), "logo-simple-color.svg": badge({ simple: true, color: true }), "logo-simple-color-whitevisor.svg": badge({ simple: true, color: true, whiteVisor: true }) };
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n.replace(".svg", SUFFIX + ".svg")), c);
console.log("ok", Object.keys(files).join(" "));
