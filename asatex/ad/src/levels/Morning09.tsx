// @ts-nocheck
// EP9 早晨呼吸 30 分鐘（11/11）。底子＝LV6 公園靜坐（Meditate.tsx 的 ParkScene／Birds／Bowl），改成橫式 30 分鐘。
// 時間表 levels/morning09.json（morning/gen_morning09.py），聲音同一份表產生，保證對齊。整支吸 4 吐 6，沒有口令。
//   看：吸＝金色光點飄向章魚、太陽微亮、肚子鼓起；吐＝拇指琴響、飄出音符、草地開一朵花（數花＝數呼吸）。
//   聽到的都看得到：琴聲＝拇指琴鍵震動、飄音符（11/11 用戶：早晨不要頌缽，換輕快樂器）；鳥叫＝那隻鳥張嘴、冒音符；哼聲（第二段）＝章魚身邊一圈圈聲波。
//   三段：天快亮（星星退、1→2 隻鳥）→ 太陽探頭＋哼聲呼吸 → 太陽升起、鳥越來越多；最後章魚張眼伸懶腰「早安」。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS } from "../kit/BreathKit";
import data from "./morning09.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";

type L = "zh" | "en" | "es" | "none";
const TOTAL: number = data.total, BR: number[][] = data.breaths as any, CAP = data.captions as any[];
const SEG2: number = data.seg2, SEG3: number = data.seg3, ARR: number[] = data.birds, CH = data.chirps as any[], DEMO: number[] = data.humDemo;
export const morning09Dur = () => Math.round(TOTAL * FPS);
const W = 1920, H = 1080, INK = "#3b2466";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const mix = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
/** 依時間在幾個關鍵色之間平滑內插：keys＝[[秒, 色], …] */
const keyed = (keys: [number, string][], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return mix(keys[i][1], keys[i + 1][1], ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return keys[keys.length - 1][1];
};

const idxAt = (t: number) => { let lo = 0, hi = BR.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (BR[m][0] <= t) { i = m; lo = m + 1; } else hi = m - 1; } return i; };
const breath = (t: number) => {
  const i = idxAt(t); if (i < 0) return { i, lv: 0, phase: "pre", k: 0, x: 0 };
  const [s, a, e] = BR[i], x = t - s;
  if (x < a) return { i, lv: ease(x / a), phase: "in", k: x / a, x };
  if (x < a + e) return { i, lv: 1 - ease((x - a) / e), phase: "out", k: (x - a) / e, x: x - a };
  return { i, lv: 0, phase: "gap", k: 0, x: 0 };
};
const exStart = (i: number) => BR[i][0] + BR[i][1];

// ── 天色：0 分深藍 → 10 分粉紫 → 20 分清晨 → 30 分明亮 ──
const SKY_TOP: [number, string][] = [[0, "#141a44"], [420, "#3c3a7a"], [700, "#7a78c0"], [1150, "#8fc4f0"], [1800, "#a9d8ff"]];
const SKY_MID: [number, string][] = [[0, "#3a2f66"], [420, "#8a5f9a"], [700, "#e8a8c0"], [1150, "#ffd8cf"], [1800, "#ffe9dc"]];
const SKY_LOW: [number, string][] = [[0, "#5a3f70"], [420, "#c07a8a"], [700, "#ffb89a"], [1150, "#ffd0b0"], [1800, "#fff0d8"]];
const HILL1: [number, string][] = [[0, "#2a2550"], [700, "#8a76b8"], [1300, "#c9b6e6"]];
const HILL2: [number, string][] = [[0, "#221f45"], [700, "#7a68ac"], [1300, "#b2a3dc"]];
const GR_TOP: [number, string][] = [[0, "#24403f"], [700, "#6fa878"], [1300, "#a6dd8f"]];
const GR_LOW: [number, string][] = [[0, "#1a3133"], [700, "#4f9560"], [1300, "#6fbf6a"]];
const DARK: [number, number][] = [[0, 0.5], [600, 0.22], [1200, 0.04], [1800, 0]]; // 景物上的暗色罩（越早越暗）
const keyedN = (keys: [number, number][], t: number) => { for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))); return keys[keys.length - 1][1]; };
const sunY = (t: number) => t < SEG2 ? lerp(800, 690, ease(t / SEG2)) : lerp(690, 300, ease((t - SEG2) / (TOTAL - SEG2 - 40)));
const SUN_X = 1180;

// ── 章魚、缽、樹、鳥的位置 ──
const OCT = { x: 960, y: 792, s: 0.46 };
const BOWL = { x: 1262, y: 942, s: 0.62 };
const TREE_L = { x: 250, y: 735 }, TREE_R = { x: 1690, y: 728 };
const PERCH = [[1530, 506, 1], [1590, 512, 1], [395, 520, -1], [338, 526, -1], [1640, 238, 1], [1772, 268, 1], [190, 270, -1]];
const BIRD_C = [["#8fd0ff", "#6bb8f0"], ["#ffcf6e", "#f5b54a"], ["#ffb3c9", "#f08fae"], ["#b9f0a8", "#8fd681"], ["#d8c4ff", "#b49cf0"], ["#ffd9a8", "#f5b97a"], ["#a8ecec", "#7fd1d1"]];

// 花：每吐一口開一朵（向日葵排列，繞開章魚和缽；越近越大）
const flowerPos = (i: number) => {
  const a = i * 2.39996 + 0.4, u = Math.sqrt((i + 6) / (BR.length + 6));
  return { x: 960 + Math.cos(a) * (400 + 500 * u), y: 915 + Math.sin(a) * (80 + 88 * u) };
};
const FCOL = [["#ffb3d1", "#ff8fbb"], ["#fff3a0", "#ffd84a"], ["#d8c4ff", "#b49cf0"], ["#ffffff", "#ffe6f0"], ["#ffc9a0", "#ff9f6e"]];

const stars = () => { let s = ""; for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 99) * 520, r = 1 + hash(i + 7) * 2.2; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff"/>`; } return s; };
const STARS = stars();

const tree = (x: number, y: number, side: number, t: number, i: number) => {
  const sw = Math.sin(t / 4.3 + i) * 1.2;
  return `<g transform="translate(${x},${y})"><rect x="-20" y="-330" width="40" height="340" rx="12" fill="#8a5f3c"/>
    <path d="M0,-210 Q${-side * 90},-232 ${-side * 230},-224" stroke="#8a5f3c" stroke-width="18" fill="none" stroke-linecap="round"/>
    <g transform="rotate(${sw.toFixed(2)},0,-300)"><circle cy="-390" r="170" fill="#5fbf7e"/><circle cx="-110" cy="-320" r="120" fill="#4eae6c"/><circle cx="110" cy="-330" r="128" fill="#72cf8e"/>
    <circle cx="-40" cy="-470" r="70" fill="#8fe0a6" opacity="0.7"/></g></g>`;
};

const bird = (k: number, t: number) => {
  const at = ARR[k]; if (t < at - 6) return "";
  const [px, py, d] = PERCH[k], u = ease((t - at + 6) / 6), fly = t < at;
  const sx = d > 0 ? W + 140 : -140, x = lerp(sx, px, u), y = lerp(140 + 60 * k % 120, py, u) - (fly ? Math.sin(Math.PI * u) * 120 : 0);
  // 鳥叫：張嘴＋身體一抬
  let sing = 0; for (const c of CH) { if (c.b !== k) continue; const x0 = t - c.t; if (x0 < -0.1) break; if (x0 < 0.7) sing = Math.max(sing, Math.sin(Math.PI * clamp(x0 / 0.7))); }
  const hop = fly ? 0 : Math.max(0, Math.sin(t * 0.9 + k * 2.1)) ** 6 * 6 + sing * 5;
  const flap = fly ? Math.sin(t * 22) * 40 : 0;
  const [c1, c2] = BIRD_C[k], dir = fly ? (d > 0 ? -1 : 1) : -d;
  const beak = sing > 0.05 ? `<path d="M26,-4 l15,${(-3 - 5 * sing).toFixed(1)} l-15,4 Z M26,0 l14,${(4 + 5 * sing).toFixed(1)} l-14,0 Z" fill="#ff9a4a"/>` : `<path d="M26,-2 l14,4 l-14,4 Z" fill="#ff9a4a"/>`;
  return `<g transform="translate(${x.toFixed(1)},${(y - hop).toFixed(1)}) scale(${dir},1)">
    <ellipse cx="0" cy="0" rx="30" ry="25" fill="${c1}" stroke="${INK}" stroke-width="4"/>
    <g transform="rotate(${flap.toFixed(1)},-6,0)"><path d="M-6,2 Q-26,-6 -30,8 Q-16,16 -6,2 Z" fill="${c2}"/></g>
    <circle cx="12" cy="-6" r="4" fill="${INK}"/>${beak}
    ${fly ? "" : `<path d="M-8,23 l-4,10 M6,23 l2,10" stroke="${INK}" stroke-width="3"/>`}</g>`;
};
const notes = (t: number) => {
  let s = "";
  for (const c of CH) { const x0 = t - c.t; if (x0 < 0) break; if (x0 > 2.6) continue;
    const [px, py] = PERCH[c.b], p = x0 / 2.6, o = Math.sin(Math.PI * clamp(p * 1.15)) * 0.9;
    s += `<text x="${(px + 20 + p * 50 + c.v * 6).toFixed(1)}" y="${(py - 40 - p * 130).toFixed(1)}" font-size="${40 + c.v * 4}" fill="#7a4fe0" stroke="#fff" stroke-width="3" paint-order="stroke" opacity="${o.toFixed(3)}" font-family="Arial">${c.v % 2 ? "♪" : "♫"}</text>`; }
  return s;
};

const flowers = (t: number) => {
  const b = breath(t), n = b.i < 0 ? 0 : b.phase === "in" || b.phase === "pre" ? b.i : b.i + 1; // 吐氣一開始就開
  const list: any[] = [];
  for (let i = 0; i < n; i++) list.push([i, flowerPos(i)]);
  list.sort((a, b) => a[1].y - b[1].y);
  let s = "";
  for (const [i, p] of list) {
    const x0 = t - exStart(i), g = x0 < 3 ? ease(x0 / 2.2) * (1 + 0.12 * Math.sin(Math.PI * clamp(x0 / 3))) : 1;
    const sc = (0.55 + 0.75 * (p.y - 740) / 330) * g, sway = Math.sin(t * 0.8 + i) * 4, [c1, c2] = FCOL[i % 5];
    const glow = x0 < 8 ? `<circle cx="0" cy="-36" r="46" fill="url(#fg)" opacity="${(0.8 * Math.sin(Math.PI * clamp(x0 / 8))).toFixed(3)}"/>` : "";
    s += `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${sc.toFixed(3)})">${glow}<path d="M0,0 Q${sway / 2},-18 ${sway},-34" stroke="#3f9a52" stroke-width="5" fill="none"/>
      <path d="M0,-8 q-16,-6 -20,-18 q14,0 20,12 Z" fill="#4fae62"/>
      <g transform="translate(${sway},-38)">${[0, 1, 2, 3, 4].map((k) => `<circle cx="${(Math.sin(k * 1.2566) * 11).toFixed(1)}" cy="${(Math.cos(k * 1.2566) * 11).toFixed(1)}" r="9" fill="${c1}"/>`).join("")}<circle r="6.5" fill="${c2}"/></g></g>`;
  }
  return s;
};

const motes = (t: number) => {
  const b = breath(t); if (b.phase !== "in") return "";
  let s = ""; const cx = OCT.x, cy = OCT.y - 10;
  for (let i = 0; i < 12; i++) { const a = i * 0.5236 + b.i * 0.7, kk = clamp(b.k * 1.1 - (i % 3) * 0.05), d = lerp(760, 140, ease(kk)), o = Math.sin(Math.PI * kk) * 0.85;
    s += `<g transform="translate(${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d * 0.55).toFixed(1)})" opacity="${o.toFixed(3)}"><circle r="26" fill="#fff1a8" opacity="0.4"/><path d="M0,-17 L5,-5 L17,0 L5,5 L0,17 L-5,5 L-17,0 L-5,-5 Z" fill="#ffd84a" stroke="#c98a12" stroke-width="2"/></g>`; }
  return s;
};

const bowl = (t: number) => {   // 11/11 改成拇指琴（kalimba）：吐氣時琴鍵震動、飄出音符
  const b = breath(t); let s = "", vib = 0, notes = "";
  if (b.i >= 0 && (b.phase === "out" || b.phase === "gap")) { const x0 = t - exStart(b.i);
    vib = Math.exp(-((x0 % 2) / 0.6)) * (x0 < 6.5 ? 1 : 0);
    for (let k = 0; k < 3; k++) { const p = clamp((x0 - k * 2) / 3.2); if (p <= 0 || p >= 1) continue;
      const nx = -30 + k * 40 + Math.sin(p * 6 + k) * 22, ny = -120 - p * 260;
      notes += `<g transform="translate(${nx.toFixed(1)},${ny.toFixed(1)}) scale(${(0.9 + 0.3 * p).toFixed(2)})" opacity="${(Math.sin(Math.PI * p) * 0.95).toFixed(3)}"><ellipse cx="0" cy="18" rx="15" ry="11" fill="${["#ff9ec7", "#ffd84a", "#9fd8ff"][k]}" stroke="${INK}" stroke-width="4" transform="rotate(-20 0 18)"/><path d="M13,14 L13,-28 Q26,-22 30,-10" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`; }
    for (let k = 0; k < 2; k++) { const p = clamp((x0 - k * 2) / 3.5); if (p <= 0 || p >= 1) continue;
      s += `<ellipse cx="0" cy="-10" rx="${(110 + p * 200).toFixed(1)}" ry="${(40 + p * 70).toFixed(1)}" fill="none" stroke="#ffe08a" stroke-width="5" opacity="${((1 - p) * 0.6).toFixed(3)}"/>`; } }
  const tines = [-60, -40, -20, 0, 20, 40, 60].map((x, k) => { const len = 70 - Math.abs(x) * 0.45, w = vib * 3 * Math.sin(t * 40 + k); return `<rect x="${(x - 5 + w).toFixed(1)}" y="${(-58 - len + 70).toFixed(1)}" width="10" height="${len.toFixed(1)}" rx="5" fill="#e9edf5" stroke="${INK}" stroke-width="3"/>`; }).join("");
  return `<g transform="translate(${BOWL.x},${BOWL.y}) scale(${BOWL.s})">${s}
    <ellipse cx="0" cy="48" rx="120" ry="18" fill="#3b2466" opacity="0.18"/>
    <path d="M-110,-40 Q-114,40 -80,44 L80,44 Q114,40 110,-40 Q0,-70 -110,-40 Z" fill="#d9a05b" stroke="${INK}" stroke-width="6"/>
    <path d="M-92,-28 Q0,-52 92,-28" stroke="#f3c98b" stroke-width="6" fill="none" opacity="0.8"/>
    <circle cx="0" cy="14" r="17" fill="#7a4a22" stroke="${INK}" stroke-width="4"/>
    <rect x="-78" y="-20" width="156" height="12" rx="6" fill="#8a5a2b" stroke="${INK}" stroke-width="3"/>
    ${tines}${notes}</g>`;
};

const hum = (t: number, lang: L) => {
  const b = breath(t); if (t < SEG2 || t >= SEG3 || b.phase !== "out") return "";
  const env = Math.sin(Math.PI * clamp(b.k * 1.05)); let s = "";
  for (let k = 0; k < 4; k++) { const p = (b.x / 2.2 + k / 4) % 1;
    s += `<circle cx="${OCT.x}" cy="${OCT.y - 20}" r="${(130 + p * 300).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${(7 - 5 * p).toFixed(1)}" opacity="${(env * (1 - p) * 0.6).toFixed(3)}"/>`; }
  if (lang !== "none" && DEMO.includes(b.i)) { const word = lang === "zh" ? "嗯～" : "mmm～";
    s += `<text x="${OCT.x + 150 + b.k * 40}" y="${OCT.y - 150 - b.k * 70}" font-size="54" font-weight="900" font-family="'PingFang TC',Montserrat,sans-serif" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${(env * 0.95).toFixed(3)}">${word}</text>`; }
  return s;
};

const octo = (t: number) => {
  const b = breath(t), end = TOTAL - 16; // 1784 起：張眼、伸懶腰、揮手
  let state = "rest", pose: any = "sit", fill = 0.3 + 0.4 * b.lv, sy = 1 + 0.03 * b.lv;
  if (t >= end) {
    const u = t - end;
    pose = aw.poseAt([[0, "sit"], [3, "sit"], [5.5, "stretch"], [8.5, "stretch"], [10.5, "wave"]], u);
    state = u < 3 ? "rest" : u < 8.5 ? "in" : "happy"; fill = lerp(0.3, 0.8, ease((u - 3) / 2.5)); sy = 1;
  }
  return `<g transform="translate(${OCT.x},${OCT.y}) scale(1,${sy.toFixed(4)})">${aw.awaluz7({ x: 0, y: 0, s: OCT.s, state, pose, f: t * 6, fill, lively: 0.15 })}</g>`;
};

const scene = (t: number, lang: L) => {
  const b = breath(t), lv = b.lv, sy = sunY(t), dark = keyedN(DARK, t), starO = 1 - ease(t / 500);
  const rays = ease((t - SEG3 + 100) / 300);
  return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${keyed(SKY_TOP, t)}"/><stop offset="0.55" stop-color="${keyed(SKY_MID, t)}"/><stop offset="1" stop-color="${keyed(SKY_LOW, t)}"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fff7d6"/><stop offset="0.4" stop-color="#ffd9a0" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${keyed(GR_TOP, t)}"/><stop offset="1" stop-color="${keyed(GR_LOW, t)}"/></linearGradient>
    <radialGradient id="fg"><stop offset="0" stop-color="#fff6c8" stop-opacity="1"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e0ff" stop-opacity="0"/><stop offset="0.5" stop-color="#e8e0ff" stop-opacity="0.55"/><stop offset="1" stop-color="#e8e0ff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g opacity="${starO.toFixed(3)}">${STARS}</g>
  <circle cx="${SUN_X}" cy="${sy.toFixed(1)}" r="${(300 + 50 * lv + 120 * ease(t / 1500)).toFixed(1)}" fill="url(#sun)" opacity="${(0.55 + 0.35 * ease(t / 900) + 0.12 * lv).toFixed(3)}"/>
  <circle cx="${SUN_X}" cy="${sy.toFixed(1)}" r="88" fill="#fff4cf"/>
  ${rays > 0 ? `<g opacity="${(0.16 * rays * (0.8 + 0.2 * lv)).toFixed(3)}">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = -2.6 + k * 0.32 + Math.sin(t / 20) * 0.02; return `<path d="M${SUN_X},${sy.toFixed(0)} L${(SUN_X + Math.cos(a - 0.05) * 1600).toFixed(0)},${(sy + Math.sin(a - 0.05) * 1600).toFixed(0)} L${(SUN_X + Math.cos(a + 0.05) * 1600).toFixed(0)},${(sy + Math.sin(a + 0.05) * 1600).toFixed(0)} Z" fill="#fff6d8"/>`; }).join("")}</g>` : ""}
  <path d="M-40,700 Q240,520 560,640 Q820,540 1080,620 Q1360,520 1600,610 Q1800,560 1960,640 L1960,800 L-40,800 Z" fill="${keyed(HILL1, t)}"/>
  <path d="M-40,720 Q320,610 700,690 Q1060,610 1400,680 Q1700,630 1960,690 L1960,800 L-40,800 Z" fill="${keyed(HILL2, t)}"/>
  <path d="M-40,735 Q960,676 1960,735 L1960,1100 L-40,1100 Z" fill="url(#gr)"/>
  <rect x="0" y="650" width="${W}" height="160" fill="url(#mist)" opacity="${(0.4 * (1 - ease(t / 900))).toFixed(3)}"/>
  ${tree(TREE_L.x, TREE_L.y, -1, t, 0)}${tree(TREE_R.x, TREE_R.y, 1, t, 1)}
  ${flowers(t)}
  <rect width="${W}" height="${H}" fill="#151540" opacity="${(dark * 0.75).toFixed(3)}"/>
  <ellipse cx="${OCT.x}" cy="${OCT.y + 108}" rx="215" ry="46" fill="#9a7be8" stroke="${INK}" stroke-width="6"/><ellipse cx="${OCT.x}" cy="${OCT.y + 96}" rx="186" ry="32" fill="#b79cf5"/>
  ${hum(t, lang)}${octo(t)}${bowl(t)}
  ${ARR.map((_, k) => bird(k, t)).join("")}${notes(t)}${motes(t)}
  <rect width="${W}" height="${H}" fill="#151540" opacity="${(dark * 0.3).toFixed(3)}"/>`;
};

const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;

export const Morning09: React.FC<{ lang: L; still?: number; cover?: boolean }> = ({ lang, still, cover }) => {
  if (cover) return <Morning09Cover lang={lang} />;
  const fr = useCurrentFrame(), t = still ?? fr / FPS;
  const fade = ease(t / 5) * (1 - ease((t - TOTAL + 3) / 3));
  const cap = lang === "none" ? null : CAP.find((c) => !c.pos && t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 1.5) * (1 - ease((t - cap.b + 1.8) / 1.8)) : 0;
  const mc = lang === "none" ? null : CAP.find((c) => c.pos === "mid" && t >= c.a && t < c.b);
  const mo = mc ? ease((t - mc.a) / 0.7) * (1 - ease((t - mc.b + 0.9) / 0.9)) * (mc.id === "gm" ? 1 : 0.9 - 0.09 * mc.k) : 0;
  const gm = mc && mc.id === "gm";
  return (
    <AbsoluteFill style={{ background: "#0d1030" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: scene(t, lang) }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, textAlign: "center", opacity: co * 0.92, fontFamily: lang === "zh" ? SANS : RND, fontWeight: 500, fontSize: 34, letterSpacing: lang === "zh" ? 2 : 0.5, color: "#fffaf0", textShadow: "0 2px 10px rgba(40,20,70,.85), 0 0 3px rgba(40,20,70,.9)", padding: "0 220px" }}>{cap[lang]}</div> : null}
      {mc && mo > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: gm ? 150 : 170, textAlign: "center", opacity: mo, fontFamily: lang === "zh" ? SANS : RND, fontWeight: gm ? 800 : 400, fontSize: gm ? 110 : 56, letterSpacing: lang === "zh" ? 14 : 3, color: "#fffaf0", textShadow: "0 0 22px rgba(255,210,150,.55), 0 2px 12px rgba(40,20,70,.75)" }}>{mc[lang]}</div> : null}
    </AbsoluteFill>
  );
};

/** 封面：暖色、太陽剛升、花開一片＋2–3 個大字（學 Moksha） */
const Morning09Cover: React.FC<{ lang: L }> = ({ lang }) => {
  const en = lang === "en";
  return (
    <AbsoluteFill>
      <Morning09 lang="none" still={1560} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,244,228,.88) 0%, rgba(255,244,228,.55) 34%, rgba(255,244,228,0) 52%)" }} />
      <div style={{ position: "absolute", left: 96, top: 210, fontFamily: en ? RND : SANS, color: INK }}>
        <div style={{ fontSize: en ? 112 : 128, fontWeight: 800, lineHeight: 1.1, letterSpacing: en ? 0 : 10 }}>{en ? <>Gentle<br />Morning</> : <>溫柔<br />醒來</>}</div>
        <div style={{ marginTop: 36, fontSize: en ? 38 : 42, fontWeight: 600, letterSpacing: en ? 1 : 4, color: "#c2603a" }}>{en ? "30 min · Birdsong · Kalimba" : "30 分鐘 · 鳥叫 · 拇指琴"}</div>
        <div style={{ marginTop: 14, fontSize: en ? 30 : 32, fontWeight: 500, letterSpacing: en ? 1 : 3, color: "#6a5a80" }}>{en ? "In 4, Out 6 · No talking" : "吸 4 吐 6 · 沒有口令"}</div>
      </div>
      <div style={{ position: "absolute", left: 100, bottom: 64, fontFamily: RND, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: "rgba(59,36,102,.6)" }}>FEELFUL</div>
    </AbsoluteFill>
  );
};
