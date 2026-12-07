// @ts-nocheck
// EP10 自律神經呼吸 15 分鐘（11/11 企劃，先出靜態圖）。身體＝品牌粉紅不變；「緊繃→休息」用紅斑＋光暈＋觸手鬆緊表現。
//   t：秒。0–340 循環嘆息（紅斑一塊塊退）｜340–640 吸4吐6（觸手鬆開、光暈轉藍紫）｜640–860 吸4吐8（漂起、海變暗）｜860–900 結尾
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
const W = 1920, H = 1080, INK = "#3b2466";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const hex = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
const keyed = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return mix(keys[i][1], keys[i + 1][1], ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))); return keys[keys.length - 1][1]; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// 紅斑（角色座標，頭頂＋臉頰），依序退掉
const SPOTS = [[-150, -205, 36], [95, -235, 32], [-40, -262, 24], [175, -150, 26], [-205, -135, 22], [35, -175, 24], [-185, 168, 24], [188, 160, 22], [-95, -150, 18], [140, -270, 16]];
const TXT = {
  zh: { s1: "鼻子吸 → 再補吸一小口 → 嘴巴長長吐", s2: "吸 4 秒 · 吐 6 秒", s3: "你的身體，也是這樣慢慢換檔的", tense: "緊繃", rest: "休息", st: ["第一段 · 循環嘆息", "第二段 · 長吐氣", "第三段 · 慢下來"] },
  en: { s1: "Inhale through the nose → sip in a little more → long exhale", s2: "Inhale 4 · Exhale 6", s3: "Your body shifts gears like this too — slowly", tense: "Tense", rest: "Rest", st: ["Part 1 · Cyclic Sigh", "Part 2 · Long Exhale", "Part 3 · Slow Down"] },
};

export const nerveScene = (t, lang = "zh", f = 0, o = {}) => {
  // o（家族版用）：back＝角色後面插入的 SVG、front＝角色前面、cap3＝第三段字幕、oy3＝第三段章魚漂到的高度
  const L = TXT[lang] || TXT.zh;
  const calmU = t < 340 ? 0.55 * (t / 340) : t < 640 ? 0.55 + 0.3 * ((t - 340) / 300) : Math.min(1, 0.85 + 0.15 * ((t - 640) / 220));
  const seg = t < 340 ? 0 : t < 640 ? 1 : 2;
  // 海：傍晚藍綠 → 深藍紫
  const top = keyed([[0, "#2f6f8f"], [640, "#2a4f84"], [900, "#1c2556"]], t), bot = keyed([[0, "#123a4f"], [640, "#14284f"], [900, "#0c1233"]], t);
  let s = `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <radialGradient id="aura"><stop offset="0" stop-color="${mix("#ff5a5a", "#8f86ff", calmU)}" stop-opacity="${lerp(0.55, 0.5, calmU)}"/><stop offset="1" stop-color="${mix("#ff5a5a", "#8f86ff", calmU)}" stop-opacity="0"/></radialGradient>
    <radialGradient id="spot"><stop offset="0" stop-color="#e2363f" stop-opacity="0.85"/><stop offset="0.7" stop-color="#e2363f" stop-opacity="0.55"/><stop offset="1" stop-color="#e2363f" stop-opacity="0"/></radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.22"/><stop offset="1" stop-color="#e8fbff" stop-opacity="0"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sea)"/>`;
  // 光束（越後面越淡）
  const rayA = lerp(1, 0.25, ease((t - 500) / 400));
  [[520, 160], [880, 220], [1290, 180], [1600, 120]].forEach(([x, w], i) => { s += `<path d="M${x - w / 2},0 L${x + w / 2},0 L${x + w * 1.6 + 120},${H} L${x - w * 0.4 + 120},${H} Z" fill="url(#ray)" opacity="${rayA * (0.7 + 0.3 * Math.sin(f / 50 + i))}"/>`; });
  // 沙地、海草、石頭
  s += `<path d="M0,900 C300,860 620,920 960,895 C1300,870 1600,915 1920,880 L1920,1080 L0,1080 Z" fill="${keyed([[0, "#c9b48a"], [900, "#3d3a5c"]], t)}"/>`;
  [[150, 320, 0], [260, 240, 1], [1680, 300, 2], [1790, 380, 3], [1560, 210, 4]].forEach(([x, h, i]) => { const sw = Math.sin(f / 40 + i) * 18; s += `<path d="M${x},905 C${x - 30 + sw},${905 - h * 0.4} ${x + 30 + sw},${905 - h * 0.7} ${x + sw * 1.6},${905 - h}" stroke="${keyed([[0, "#3f9b7a"], [900, "#2b4a5e"]], t)}" stroke-width="18" fill="none" stroke-linecap="round"/>`; });
  s += `<ellipse cx="420" cy="905" rx="120" ry="44" fill="${keyed([[0, "#7d8a98"], [900, "#2e3352"]], t)}"/><ellipse cx="1470" cy="912" rx="90" ry="34" fill="${keyed([[0, "#6f7c8c"], [900, "#2a2f4d"]], t)}"/>`;
  // 第三段：發光浮游生物
  const glowN = Math.round(40 * ease((t - 600) / 250));
  for (let i = 0; i < glowN; i++) { const x = hash(i) * W, y = 120 + hash(i + 50) * 700 + Math.sin(f / 60 + i) * 10; s += `<circle cx="${x}" cy="${y}" r="${2 + hash(i + 9) * 3}" fill="#bfe9ff" opacity="${0.4 + 0.4 * hash(i + 3)}"/>`; }
  // 章魚
  const ox = 960, oy = lerp(585, o.oy3 ?? 470, ease((t - 640) / 200)), os = 0.62;
  if (o.back) s += typeof o.back === "function" ? o.back({ ox, oy, calmU, seg }) : o.back;
  const pose = t < 340 ? aw.POSES.crouch : t < 640 ? aw.tween("crouch", "sit", (t - 340) / 300) : aw.tween("sit", "stretch", (t - 640) / 200);
  const state = o.state ? o.state({ seg, calmU }) : seg === 0 ? "hold" : seg === 1 ? "out" : "rest"; // 11/12 家族版傳入：表情跟著每一口氣變
  const lively = lerp(2.4, 0.5, calmU);
  s += `<ellipse cx="${ox}" cy="${oy}" rx="${lerp(330, 420, calmU)}" ry="${lerp(330, 420, calmU)}" fill="url(#aura)"/>`;
  // 緊繃：鋸齒光圈；休息：柔和圓環
  if (calmU < 0.5) { const r = 300, n = 28; let d = ""; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = r + (i % 2 ? 22 : -10) * (1 - calmU * 2); d += `${i ? "L" : "M"}${(ox + Math.cos(a) * rr).toFixed(1)},${(oy + Math.sin(a) * rr).toFixed(1)}`; } s += `<path d="${d}Z" fill="none" stroke="#ff7a7a" stroke-width="4" opacity="${0.6 * (1 - calmU * 2)}"/>`; }
  else [0, 1, 2].forEach((k) => { s += `<circle cx="${ox}" cy="${oy}" r="${300 + k * 60}" fill="none" stroke="#b9b2ff" stroke-width="3" opacity="${0.35 * (calmU - 0.4) / (k + 1)}"/>`; });
  s += aw.awaluz7({ x: ox, y: oy, s: os, state, pose, f, fill: o.br ? 0.2 + 0.7 * o.br.lv : seg === 0 ? 0.35 : 0.55, lively });
  // 紅斑：跟角色同一個座標系
  const P = pose, sq = P.sq;
  const left = Math.round(SPOTS.length * (1 - calmU / 0.85));
  s += `<g transform="translate(${ox},${oy}) scale(${os}) translate(0,${P.dy}) rotate(${P.rot}) scale(${1 + (1 - sq) * 0.5},${sq})">` +
    SPOTS.slice(0, Math.max(0, left)).map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.2}" ry="${r}" fill="url(#spot)"/>`).join("") + `</g>`;
  // 緊張符號（第一段）
  if (seg === 0) { const ax = ox + 175, ay = oy - 215; s += `<g transform="translate(${ax},${ay}) rotate(12)" stroke="#ff5a5a" stroke-width="8" stroke-linecap="round" opacity="${1 - t / 340}"><path d="M-22,-8 Q0,-2 22,-8 M-22,8 Q0,2 22,8 M-8,-22 Q-2,0 -8,22 M8,-22 Q2,0 8,22"/></g>`; }
  // 吐氣泡泡
  const exM = o.br ? o.br.ex : seg >= 1 ? 1 : 0;   // 有時間表：只在吐氣時冒泡（聽到泡泡聲＝看到泡泡）
  if (exM > 0.01) for (let i = 0; i < 7; i++) { const u = ((f / 90 + i / 7) % 1); s += `<circle cx="${ox + 40 + Math.sin(u * 9 + i) * 26}" cy="${oy + 40 - u * 380}" r="${6 + i % 3 * 4}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="${(1 - u) * 0.8 * exM}"/>`; }
  if (o.front) s += typeof o.front === "function" ? o.front({ ox, oy, calmU, seg }) : o.front;
  if (o.noHud) return s;
  // HUD：緊繃 ←→ 休息
  const hx = 1440, hy = 90, hw = 380;
  s += `<g font-family="Noto Sans TC, PingFang TC, sans-serif"><rect x="${hx}" y="${hy}" width="${hw}" height="16" rx="8" fill="url(#hud)"/>
    <defs><linearGradient id="hud"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#8f86ff"/></linearGradient></defs>
    <circle cx="${hx + hw * calmU}" cy="${hy + 8}" r="17" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text x="${hx}" y="${hy + 52}" font-size="26" fill="#ffd2d2" font-weight="700">${L.tense}</text><text x="${hx + hw}" y="${hy + 52}" font-size="26" fill="#d8d4ff" font-weight="700" text-anchor="end">${L.rest}</text>
    <text x="100" y="110" font-size="32" fill="#ffffff" opacity="0.85" font-weight="700">${L.st[seg]}</text>`;
  // 字幕
  if (o.noCap) return s + `</g>`;
  const cap = seg === 0 ? L.s1 : seg === 1 ? L.s2 : (o.cap3?.[lang] ?? L.s3);
  s += `<rect x="${W / 2 - 520}" y="975" width="1040" height="64" rx="32" fill="#0b1030" opacity="0.55"/><text x="${W / 2}" y="1019" font-size="34" fill="#fff" text-anchor="middle" font-weight="700">${cap}</text></g>`;
  return s;
};

export const Nerve10: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(); const t = at ?? frame / 30;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: nerveScene(t, lang, Math.round(t * 30)) }} /></AbsoluteFill>;
};
