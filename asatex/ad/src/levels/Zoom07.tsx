// @ts-nocheck
// FeelFul EP7「吐一口氣，世界大十倍」（2026-11-09 用戶：「忘了遊樂園、所有流程，真正的自由發揮，讓世界驚艷」）
// 從肺泡（0.2 mm）到可觀測宇宙（930 億光年），每吐一口氣往外拉一個數量級（長片 31 口；Shorts 6 口、一口 5 個數量級）。
// 全部用真實尺度（公尺）畫在同一個座標系：螢幕高度＝10^z 公尺；中心在章魚 → 太陽 → 銀河中心 → 本星系群之間平滑移動。
// 2D canvas（底層：組織／海／島／地球／太空）＋ Awaluz7 SVG（標準角色）＋上層 canvas（雲、肺泡光）＋ SVG 介面。
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, Lang, Line, VoTrack, EndLogo } from "../kit/BreathKit";
import data from "./zoom07.json";
import durs from "./zoom07.durs.json";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";

const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const LINES = data.lines as Line[];
const DURS = durs as Record<string, number>;
const VL = data.versions.long as any, VS = data.versions.short as any;
export const zoom07Dur = (ver: "long" | "short") => Math.round((ver === "long" ? VL.total : VS.total) * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const sm = (x: number, a: number, b: number) => ease((x - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const vis = (z: number, a: number, b: number, f = 0.5) => sm(z, a - f, a) * (1 - sm(z, b, b + f));
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

// ── 尺度常數（公尺）──
const LY = 9.461e15, AU = 1.496e11;
const dir = (deg: number) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const add = (p: number[], d: number[], k: number) => [p[0] + d[0] * k, p[1] + d[1] * k];
const SUN = add([0, 0], dir(216), AU);                       // 太陽在左下（y 向上）
const GAL = add(SUN, dir(38), 26000 * LY);                    // 銀河中心
const AND = add(GAL, dir(128), 2.5e6 * LY);                   // 仙女座
const LGC = [(GAL[0] + AND[0]) / 2, (GAL[1] + AND[1]) / 2];   // 本星系群
const R_OBS = 46.5e9 * LY;
const centerAt = (z: number) => {
  let c = [0, 0];
  const mix = (p: number[], u: number) => { c = [lerp(c[0], p[0], u), lerp(c[1], p[1], u)]; };
  mix(SUN, sm(z, 10.2, 12.2)); mix(GAL, sm(z, 18.8, 21.6)); mix(LGC, sm(z, 22.2, 23.8));
  return c;
};

// ── 時間 → 縮放 z（log10 螢幕高度公尺）＋呼吸狀態 ──
type BS = { ph: "in" | "out"; k: number; n: number; of: number; home?: boolean } | null;
const longZ = (t: number): [number, BS] => {
  const [T0, BL, NB] = VL.out;
  if (t < T0) return [-3.75 + 0.15 * ease(t / T0), null];
  if (t < T0 + BL * NB) { const b = Math.floor((t - T0) / BL), w = t - T0 - b * BL, z0 = -3.6 + b;
    if (w < 4) return [z0 - 0.06 * ease(w / 4), { ph: "in", k: w / 4, n: b, of: NB }];
    return [z0 - 0.06 + 1.06 * ease((w - 4) / 6), { ph: "out", k: (w - 4) / 6, n: b, of: NB }]; }
  const zE = -3.6 + NB;
  if (t < VL.edge[1]) return [zE - 0.12 * ease((t - VL.edge[0]) / 9) - 0.03 * ease((t - VL.edge[0] - 9) / 21), null];
  const [H0, HB, HN] = VL.home, zH = zE - 0.15, step = zH / HN;
  if (t < H0 + HB * HN) { const b = Math.floor((t - H0) / HB), w = t - H0 - b * HB, z0 = zH - step * b;
    if (w < 4) return [z0, { ph: "in", k: w / 4, n: b, of: HN, home: true }];
    return [z0 - step * ease((w - 4) / 6), { ph: "out", k: (w - 4) / 6, n: b, of: HN, home: true }]; }
  return [-0.35 * ease((t - H0 - HB * HN) / 30), null];
};
const shortZ = (t: number): [number, BS] => {
  const [T0, BL, NB] = VS.out, step = 31 / NB;
  if (t < T0) return [-3.75 + 0.15 * ease(t / T0), null];
  if (t < T0 + BL * NB) { const b = Math.floor((t - T0) / BL), w = t - T0 - b * BL, z0 = -3.6 + step * b;
    if (w < 3) return [z0 - 0.06 * ease(w / 3), { ph: "in", k: w / 3, n: b, of: NB }];
    return [z0 - 0.06 + (step + 0.06) * ease((w - 3) / 5), { ph: "out", k: (w - 3) / 5, n: b, of: NB }]; }
  return [-3.6 + 31 - 0.12 * ease((t - T0 - BL * NB) / 3), null];
};

// ── 雜訊 ──
const hash3 = (x: number, y: number, z: number) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a: number, b: number, k: number) => a + (b - a) * k;
  const c = (i: number, j: number, k: number) => hash3(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
};
const fbm = (x: number, y: number, z: number, o = 5) => { let a = 0, f = 1, amp = 0.5; for (let i = 0; i < o; i++) { a += amp * vnoise(x * f, y * f, z * f); f *= 2.03; amp *= 0.5; } return a; };

// ── 預先算好的素材（每個分頁算一次）──
const mkCanvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const LIGHT = (() => { const v = [-0.78, 0.5, -0.32], n = Math.hypot(...v); return v.map((x) => x / n); })();   // 螢幕座標（y 向下），z 朝觀眾
let C: any = null;
const assets = () => {
  if (C) return C;
  C = {};
  // 地球
  { const N = 900, cv = mkCanvas(N, N), g = cv.getContext("2d")!, im = g.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, rr = x * x + y * y; if (rr > 1) continue;
      const zz = Math.sqrt(1 - rr), ct = 0.96, st = 0.28, py = y * ct - zz * st, pz = y * st + zz * ct, px = x;
      const land = fbm(px * 1.6 + 7, py * 1.6 + 3, pz * 1.6 + 11, 6) - 0.5, ice = Math.abs(py) > 0.86;
      const cl = fbm(px * 3.1 + 40, py * 5.2 + 9, pz * 3.1, 5);
      const ndl = x * LIGHT[0] + y * LIGHT[1] + zz * LIGHT[2], day = clamp((ndl + 0.08) / 0.3);
      let r, gg, b;
      if (ice) { r = 235; gg = 240; b = 250; } else if (land > 0.02) { const k = clamp(land * 6); r = lerp(70, 150, k); gg = lerp(110, 125, k); b = lerp(55, 80, k); } else { r = 12; gg = 52; b = 120; }
      const cloud = clamp((cl - 0.55) * 3.2); r = lerp(r, 245, cloud * 0.85); gg = lerp(gg, 248, cloud * 0.85); b = lerp(b, 255, cloud * 0.85);
      let R = r * (0.06 + 0.94 * day), G = gg * (0.07 + 0.93 * day), B = b * (0.12 + 0.88 * day);
      if (land > 0.03 && !ice && day < 0.4) { const c2 = fbm(px * 40, py * 40, pz * 40, 3); if (c2 > 0.6) { const k = (c2 - 0.6) * 4 * (1 - day / 0.4); R += 255 * k; G += 190 * k; B += 90 * k; } }
      if (land <= 0.02 && !ice && day > 0) { const h = [LIGHT[0], LIGHT[1], LIGHT[2] + 1], hn = Math.hypot(...h), sp = Math.pow(Math.max(0, (x * h[0] + y * h[1] + zz * h[2]) / hn), 60); R += 200 * sp * day; G += 200 * sp * day; B += 220 * sp * day; }
      const rim = Math.pow(1 - zz, 3); B += 90 * rim * (0.3 + day); G += 40 * rim * day;
      const o = (j * N + i) * 4; d[o] = Math.min(255, R); d[o + 1] = Math.min(255, G); d[o + 2] = Math.min(255, B); d[o + 3] = rr > 0.995 ? 255 * (1 - rr) / 0.005 : 255; }
    g.putImageData(im, 0, 0); C.earth = cv; }
  // 月亮
  { const N = 256, cv = mkCanvas(N, N), g = cv.getContext("2d")!, im = g.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, rr = x * x + y * y; if (rr > 1) continue;
      const zz = Math.sqrt(1 - rr), ndl = clamp(x * LIGHT[0] + y * LIGHT[1] + zz * LIGHT[2] + 0.05), m = 0.55 + 0.45 * fbm(x * 4 + 5, y * 4, zz * 4, 5) - 0.25 * clamp((fbm(x * 2, y * 2 + 9, zz * 2, 3) - 0.55) * 4);
      const v = 255 * m * (0.03 + 0.97 * ndl), o = (j * N + i) * 4; d[o] = v; d[o + 1] = v * 0.98; d[o + 2] = v * 0.95; d[o + 3] = 255; }
    g.putImageData(im, 0, 0); C.moon = cv; }
  // 小島（2400 m 見方，中心 ISL）
  { const N = 1400, M = 2400, cv = mkCanvas(N, N), g = cv.getContext("2d")!, im = g.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N - 0.5) * M, y = ((j + 0.5) / N - 0.5) * M, r = Math.hypot(x, y), a = Math.atan2(y, x);
      const R = 640 * (1 + 0.32 * (fbm(Math.cos(a) * 1.3 + 3, Math.sin(a) * 1.3, 2, 4) - 0.5) * 2) + 40 * (fbm(x / 90, y / 90, 5, 3) - 0.5);
      const o = (j * N + i) * 4; let col = null, al = 255;
      if (r < R - 28) { const f = fbm(x / 140, y / 140, 9, 5); col = [lerp(18, 40, f), lerp(42, 70, f), lerp(40, 52, f)]; }
      else if (r < R) col = [96, 92, 104];
      else if (r < R + 30) { const k = (r - R) / 30, foam = fbm(x / 12, y / 12, 3, 3); col = [200, 220, 240]; al = 255 * (1 - k) * clamp(foam * 1.6 - 0.2) * 0.8; }
      else if (r < R + 260) { col = [10, 36, 70]; al = 255 * (1 - (r - R - 30) / 230) * 0.6; }
      if (!col) continue; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = al; }
    g.putImageData(im, 0, 0);
    const rr = rng(77); g.globalCompositeOperation = "lighter";
    for (let k = 0; k < 160; k++) { const a = 2.3 + gauss(rr) * 0.16, r = 560 + gauss(rr) * 60, x = Math.cos(a) * r, y = Math.sin(a) * r, px = (x / M + 0.5) * N, py = (y / M + 0.5) * N;
      const gr = g.createRadialGradient(px, py, 0, px, py, 7); gr.addColorStop(0, "rgba(255,210,140,.95)"); gr.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = gr; g.fillRect(px - 7, py - 7, 14, 14); }
    C.island = cv; C.islandM = M; }
  // 海岸＋群島（3,000 km 見方）
  { const N = 1200, M = 3.0e6, cv = mkCanvas(N, N), g = cv.getContext("2d")!, im = g.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N - 0.5) * M, y = ((j + 0.5) / N - 0.5) * M;
      const coast = x - 4.5e5 + 2.6e5 * (fbm(y / 4e5, 1, 2, 5) - 0.5) * 2, isl = fbm(x / 9e4 + 30, y / 9e4, 4, 5) - 0.66 + (Math.hypot(x, y) < 8e3 ? -1 : 0);
      const o = (j * N + i) * 4;
      if (coast > 0 || isl > 0) { const f = fbm(x / 6e4, y / 6e4, 7, 4); d[o] = lerp(22, 52, f); d[o + 1] = lerp(40, 66, f); d[o + 2] = lerp(38, 50, f); d[o + 3] = 255;
        const c2 = fbm(x / 2.2e4, y / 2.2e4, 1, 3); if (coast > 0 && c2 > 0.62 && coast < 7e5) { const k = (c2 - 0.62) * 5; d[o] += 230 * k; d[o + 1] += 170 * k; d[o + 2] += 80 * k; } }
      else if (coast > -1.2e4 || isl > -0.025) { d[o] = 120; d[o + 1] = 150; d[o + 2] = 190; d[o + 3] = 60; } }
    g.putImageData(im, 0, 0); C.coast = cv; C.coastM = M; }
  // 宇宙微波背景（邊緣殼）
  { const N = 900, cv = mkCanvas(N, N), g = cv.getContext("2d")!, im = g.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r = Math.hypot(x, y); if (r > 1 || r < 0.86) continue;
      const a = Math.atan2(y, x), n = fbm(Math.cos(a) * 6 + 2, Math.sin(a) * 6, r * 9, 5), k = clamp((r - 0.86) / 0.1) * clamp((1 - r) / 0.03);
      const o = (j * N + i) * 4; d[o] = lerp(40, 255, n); d[o + 1] = lerp(80, 150, n) * (0.6 + 0.4 * (1 - Math.abs(n - 0.5) * 2)); d[o + 2] = lerp(255, 40, n); d[o + 3] = 255 * k * 0.9; }
    g.putImageData(im, 0, 0); C.cmb = cv; }
  // 肺泡串
  { const r = rng(5), al: any[] = [{ x: 0, y: 0, R: 1.25e-4 }];
    for (let k = 0; al.length < 90 && k < 4000; k++) { const a = r() * 6.283, d = 1.2e-4 + r() * 1.6e-3, R = (0.8 + r() * 0.7) * 1.1e-4, x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (al.every((q) => Math.hypot(q.x - x, q.y - y) > (q.R + R) * 0.92)) al.push({ x, y, R, caps: [...Array(4)].map(() => [r() * 6.28, r() * 6.28, 0.3 + r() * 0.5]) }); }
    al[0].caps = [...Array(7)].map(() => [r() * 6.28, r() * 6.28, 0.3 + r() * 0.5]); C.alv = al;
    C.bron = []; const br = (x: number, y: number, a: number, len: number, w: number, d: number) => { const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len; C.bron.push([x, y, x1, y1, w]); if (d > 0) { br(x1, y1, a - 0.45 - r() * 0.3, len * 0.72, w * 0.7, d - 1); br(x1, y1, a + 0.45 + r() * 0.3, len * 0.72, w * 0.7, d - 1); } };
    br(0, -6e-3, Math.PI / 2, 2.6e-3, 6e-4, 5);
    C.o2 = [...Array(260)].map(() => ({ a: r() * 6.28, d: r() * 2e-3, s: r() })); }
  // 海面亮點（每個數量級一組，任何縮放都有剛好大小的閃光）
  { const r = rng(9); C.spark = []; for (let dd = -2; dd <= 5; dd++) for (let k = 0; k < 520; k++) { const rad = Math.pow(10, dd + 1.7) * Math.sqrt(r()), a = r() * 6.28; C.spark.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad, s: Math.pow(10, dd) * (0.04 + 0.08 * r()), ph: r() * 6.28 }); } }
  // 浮游生物
  { const r = rng(11); C.plank = [...Array(2600)].map(() => ({ r: Math.pow(10, -0.45 + r() * 2.4), a: r() * 6.28, s: 0.008 + r() * 0.02, ph: r() * 6.28, c: r() < 0.7 ? [80, 255, 220] : [90, 180, 255] })); }
  // 雲
  { const r = rng(13); C.clouds = [...Array(260)].map(() => { const rad = 2e3 + Math.pow(r(), 0.7) * 7.5e5, a = r() * 6.28; return { x: Math.cos(a) * rad, y: Math.sin(a) * rad, R: 1.5e3 + Math.pow(r(), 2) * 3.2e4, v: 2 + r() * 6 }; }); }
  // 行星
  C.planets = [["水星", "Mercury", 0.387, 2.44e6, "#b8a99a", 40], ["金星", "Venus", 0.723, 6.05e6, "#e8c98a", 160], ["地球", "Earth", 1, 6.37e6, "#5fa8ff", 36], ["火星", "Mars", 1.524, 3.39e6, "#e07a50", 280],
    ["木星", "Jupiter", 5.2, 6.99e7, "#e2b98a", 110], ["土星", "Saturn", 9.58, 5.82e7, "#e8d29a", 205], ["天王星", "Uranus", 19.2, 2.54e7, "#9fe0e8", 320], ["海王星", "Neptune", 30.1, 2.46e7, "#6f8fff", 70]];
  { const r = rng(17); C.kuiper = [...Array(2600)].map(() => { const a = r() * 6.28, d = (30 + 20 * r() + 3 * gauss(r)) * AU; return [SUN[0] + Math.cos(a) * d, SUN[1] + Math.sin(a) * d]; });
    C.oort = [...Array(4200)].map(() => { const a = r() * 6.28, d = Math.pow(10, 3.3 + 1.7 * r()) * AU * Math.sqrt(r()); return [SUN[0] + Math.cos(a) * d, SUN[1] + Math.sin(a) * d]; });
    C.field = [...Array(7000)].map(() => { const a = r() * 6.28, d = 4.5e3 * LY * Math.sqrt(r()), w = r(); return [SUN[0] + Math.cos(a) * d, SUN[1] + Math.sin(a) * d, w]; }); }
  C.stars = [["南門二", "Alpha Centauri", 4.37, 20, "#fff4d6", 1.4], ["巴納德星", "Barnard's Star", 5.96, 95, "#ffb38a", 0.6], ["天狼星", "Sirius", 8.6, 230, "#cfe0ff", 2.2], ["沃夫 359", "Wolf 359", 7.9, 150, "#ff9a7a", 0.5],
    ["天苑四", "Epsilon Eridani", 10.5, 300, "#ffd9a0", 0.8], ["南河三", "Procyon", 11.5, 255, "#fff2d0", 1.5], ["天倉五", "Tau Ceti", 11.9, 330, "#ffe8b0", 0.9], ["天鵝座 61", "61 Cygni", 11.4, 60, "#ffbe8a", 0.7],
    ["牛郎星", "Altair", 16.7, 120, "#ffffff", 1.6], ["織女星", "Vega", 25, 75, "#dfe8ff", 2], ["北落師門", "Fomalhaut", 25, 280, "#e8f0ff", 1.6], ["大角星", "Arcturus", 37, 170, "#ffc27a", 2.1],
    ["五車二", "Capella", 43, 10, "#ffe6a0", 2], ["畢宿五", "Aldebaran", 65, 200, "#ff9a5a", 2.2], ["北極星", "Polaris", 433, 100, "#fff4d0", 2.5], ["參宿四", "Betelgeuse", 548, 230, "#ff7a4a", 3.2], ["參宿七", "Rigel", 860, 250, "#b8d0ff", 3.2], ["天津四", "Deneb", 2600, 40, "#f0f4ff", 3.4]];
  // 銀河系（以 GAL 為中心）
  { const r = rng(21), P: number[] = [], Cc: number[] = [];
    const push = (x: number, y: number, c: number) => { P.push(GAL[0] + x, GAL[1] + y); Cc.push(c); };
    for (let k = 0; k < 64000; k++) { const arm = k % 4, rad = (2500 + 13000 * -Math.log(1 - r() * 0.985)) * LY; if (rad > 55000 * LY) continue;
      const th = Math.log(rad / (2500 * LY)) / 0.24 + arm * Math.PI / 2 + gauss(r) * (0.22 + 0.15 * r()), x = Math.cos(th) * rad, y = Math.sin(th) * rad;
      push(x + gauss(r) * 600 * LY, y + gauss(r) * 600 * LY, r() < 0.04 ? 2 : r() < 0.5 ? 0 : 1); }
    for (let k = 0; k < 16000; k++) push(gauss(r) * 3500 * LY, gauss(r) * 2600 * LY, 3);
    C.mw = { P, C: Cc }; }
  // 仙女座＋衛星星系
  { const r = rng(23), P: number[] = [], inc = 0.24, rot = 0.66;
    const put = (x: number, y: number, cx: number[], s: number) => { const yy = y * inc, xr = x * Math.cos(rot) - yy * Math.sin(rot), yr = x * Math.sin(rot) + yy * Math.cos(rot); P.push(cx[0] + xr * s, cx[1] + yr * s); };
    for (let k = 0; k < 30000; k++) { const rad = (3000 + 20000 * -Math.log(1 - r() * 0.98)) * LY; if (rad > 1.1e5 * LY) continue; const th = Math.log(rad / (3000 * LY)) / 0.18 + (k % 2) * Math.PI + gauss(r) * 0.4; put(Math.cos(th) * rad, Math.sin(th) * rad, AND, 1); }
    for (let k = 0; k < 9000; k++) put(gauss(r) * 6000 * LY, gauss(r) * 6000 * LY, AND, 1);
    const sat: any[] = [["大麥哲倫雲", "Large Magellanic Cloud", add(GAL, dir(240), 1.6e5 * LY), 7000 * LY, 2500], ["小麥哲倫雲", "Small Magellanic Cloud", add(GAL, dir(255), 2.0e5 * LY), 3500 * LY, 1200], ["三角座星系", "Triangulum (M33)", add(AND, dir(300), 7.5e5 * LY), 3e4 * LY, 4000]];
    for (const [, , c, s, n] of sat) for (let k = 0; k < n; k++) P.push(c[0] + gauss(r) * s, c[1] + gauss(r) * s * 0.7);
    for (let k = 0; k < 50; k++) { const c = add(LGC, dir(r() * 360), 3e6 * LY * Math.sqrt(r())); for (let q = 0; q < 60; q++) P.push(c[0] + gauss(r) * 2500 * LY, c[1] + gauss(r) * 2500 * LY); }
    C.lg = { P, sat }; }
  // 宇宙網（三層：近 3 億光年、中 30 億、全部 465 億）
  C.web = [[3.0e8, 70, 26000, 31], [3.2e9, 110, 30000, 33], [4.65e10, 170, 42000, 35]].map(([R, nN, nP, sd]) => {
    const r = rng(sd), Rm = R * LY, nodes = [[0, 0]]; while (nodes.length < nN) { const a = r() * 6.28, d = Rm * Math.sqrt(r()); nodes.push([Math.cos(a) * d, Math.sin(a) * d]); }
    const P: number[] = [], edges: number[][] = [];
    nodes.forEach((p, i) => { const nb = nodes.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 4); nb.forEach(([, j]) => { if (i < j) edges.push([i, j]); }); });
    const per = Math.floor((nP * 0.7) / edges.length), sp = Rm * 0.012;
    for (const [i, j] of edges) for (let k = 0; k < per; k++) { const u = r(); P.push(LGC[0] + lerp(nodes[i][0], nodes[j][0], u) + gauss(r) * sp, LGC[1] + lerp(nodes[i][1], nodes[j][1], u) + gauss(r) * sp); }
    const pn = Math.floor((nP * 0.3) / nN); for (const n of nodes) for (let k = 0; k < pn; k++) P.push(LGC[0] + n[0] + gauss(r) * sp * 1.6, LGC[1] + n[1] + gauss(r) * sp * 1.6);
    return { P, Rm }; });
  // 背景星空（螢幕座標）
  { const r = rng(31); C.sky = [...Array(1100)].map(() => [r(), r(), Math.pow(r(), 3), r() * 6.28]); }
  return C;
};

// ── 畫 ──
type V = { W: number; H: number; z: number; c: number[]; s: number; t: number; br: BS; lang: Lang };
const X = (v: V, x: number) => v.W / 2 + (x - v.c[0]) * v.s;
const Y = (v: V, y: number) => v.H / 2 - (y - v.c[1]) * v.s;
const glow = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) => {
  if (a <= 0.003 || r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c.replace("A", String(a))); gr.addColorStop(1, c.replace("A", "0")); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const img = (g: CanvasRenderingContext2D, v: V, cv: HTMLCanvasElement, cx: number, cy: number, size: number, a: number) => {
  const px = size * v.s; if (a <= 0.003 || px < 1) return; const x = X(v, cx), y = Y(v, cy);
  if (x + px / 2 < -50 || x - px / 2 > v.W + 50 || y + px / 2 < -50 || y - px / 2 > v.H + 50) return;
  g.globalAlpha = a; g.drawImage(cv, x - px / 2, y - px / 2, px, px); g.globalAlpha = 1; };
const dots = (g: CanvasRenderingContext2D, v: V, P: number[], col: string, a: number, sz = 1.3, every = 1) => {
  if (a <= 0.003) return; g.fillStyle = col; g.globalAlpha = a; const h = sz / 2;
  for (let i = 0; i < P.length; i += 2 * every) { const x = X(v, P[i]), y = Y(v, P[i + 1]); if (x < -2 || y < -2 || x > v.W + 2 || y > v.H + 2) continue; g.fillRect(x - h, y - h, sz, sz); }
  g.globalAlpha = 1; };
const label = (g: CanvasRenderingContext2D, v: V, x: number, y: number, zh: string, en: string, a: number, col = "#dfe6ff", dy = -16, size = 22) => {
  if (a <= 0.01) return; const px = X(v, x), py = Y(v, y); if (px < -200 || px > v.W + 200 || py < -50 || py > v.H + 50) return;
  g.globalAlpha = a; g.font = `700 ${size}px ${v.lang === "en" ? RND : SANS}`; g.textAlign = "center"; g.fillStyle = col; g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 6; g.fillText(v.lang === "en" ? en : zh, px, py + dy); g.shadowBlur = 0; g.globalAlpha = 1; };

const drawBottom = (g: CanvasRenderingContext2D, v: V) => {
  const A = assets(), { z, t, W, H } = v, fill = v.br ? (v.br.ph === "in" ? ease(v.br.k) : 1 - ease(v.br.k)) : 0.5;
  g.globalCompositeOperation = "source-over"; g.fillStyle = "#02030a"; g.fillRect(0, 0, W, H);
  // 背景星空
  const sa = vis(z, 6.6, 19.6, 0.8); if (sa > 0) { g.fillStyle = "#fff"; for (const [x, y, m, ph] of A.sky) { g.globalAlpha = sa * (0.25 + 0.75 * m) * (0.75 + 0.25 * Math.sin(t * 1.3 + ph)); const r = 0.6 + 1.6 * m; g.fillRect(x * W - r / 2, y * H - r / 2, r, r); } g.globalAlpha = 1; }
  // 海
  const oa = 1 - sm(z, 6.1, 6.9);
  if (oa > 0) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#0a1f45"); gr.addColorStop(1, "#04112a"); g.globalAlpha = oa; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    // 月光亮點
    g.globalCompositeOperation = "lighter";
    for (const p of A.spark) { const px = p.s * v.s; if (px < 0.7 || px > 14) continue; const x = X(v, p.x), y = Y(v, p.y); if (x < 0 || y < 0 || x > W || y > H) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + p.ph); g.globalAlpha = oa * tw * 0.55 * clamp((14 - px) / 6); g.fillStyle = "#cfe4ff"; g.fillRect(x - px / 2, y - px * 0.15, px, px * 0.3); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    // 漣漪
    const ra = vis(z, -1.2, 1.6, 0.4) * oa; if (ra > 0) { g.strokeStyle = "rgba(160,200,255,1)"; for (let i = 0; i < 6; i++) { const rr = (0.45 + ((i * 0.5 + t * 0.12) % 3)) * v.s; g.globalAlpha = ra * 0.25 * (1 - ((i * 0.5 + t * 0.12) % 3) / 3); g.lineWidth = Math.max(1, 0.012 * v.s); g.beginPath(); g.arc(X(v, 0), Y(v, 0), rr, 0, 6.283); g.stroke(); } g.globalAlpha = 1; }
    // 浮游生物
    const pa = vis(z, -1.1, 3.0, 0.4) * oa;
    if (pa > 0) { g.globalCompositeOperation = "lighter";
      for (const p of A.plank) { const a = p.a + t * 0.05 / Math.sqrt(p.r), x = X(v, Math.cos(a) * p.r), y = Y(v, Math.sin(a) * p.r), px = Math.max(1.4, p.s * v.s); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
        const k = pa * (0.35 + 0.65 * (1 - fill)) * (0.6 + 0.4 * Math.sin(t * 3 + p.ph)); glow(g, x, y, Math.min(px * 3, 26), `rgba(${p.c[0]},${p.c[1]},${p.c[2]},A)`, k); }
      g.globalCompositeOperation = "source-over"; }
    // 島、海岸
    img(g, v, A.island, 520, -300, A.islandM, vis(z, 1.9, 6.0, 0.5) * oa);
    img(g, v, A.coast, 0, 0, A.coastM, vis(z, 3.9, 6.4, 0.5) * oa);
  }
  // 地球
  const ea = sm(z, 6.0, 6.8); if (ea > 0 && z < 12.6) { const R = 6.371e6, px = R * v.s, x = X(v, 0), y = Y(v, 0);
    if (px > 1.5) { glow(g, x, y, px * 1.12, "rgba(90,160,255,A)", 0.35 * ea); img(g, v, A.earth, 0, 0, 2 * R, ea); }
    else { glow(g, x, y, 5, "rgba(120,180,255,A)", ea * 0.9); }
    label(g, v, 0, 0, "地球 · 你在這裡", "Earth · you are here", vis(z, 10.4, 12.4, 0.4), "#9fd0ff", -14, 20);
    // 月亮
    const M = add([0, 0], dir(52), 3.844e8), ma = vis(z, 7.4, 11.4, 0.5);
    if (ma > 0) { g.strokeStyle = "rgba(170,190,255,1)"; g.globalAlpha = vis(z, 8.3, 11.2, 0.4) * 0.3; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 3.844e8 * v.s, 0, 6.283); g.stroke(); g.globalAlpha = 1;
      const mp = 1.737e6 * v.s; glow(g, X(v, M[0]), Y(v, M[1]), Math.max(11, mp * 2.2), "rgba(230,230,240,A)", ma * 0.8); if (mp > 1.2) img(g, v, A.moon, M[0], M[1], 3.474e6, ma);
      label(g, v, M[0], M[1], "月球", "Moon", vis(z, 8.4, 10.6, 0.3), "#e8e8f0", -Math.max(14, mp + 10), 20); } }
  // 太陽與行星
  if (z > 8.8 && z < 21) { const sx = X(v, SUN[0]), sy = Y(v, SUN[1]), sp = 6.96e8 * v.s, sa2 = sm(z, 9.0, 10.0) * (1 - sm(z, 19.8, 20.8));
    g.globalCompositeOperation = "lighter"; glow(g, sx, sy, Math.max(sp * 6, 26), "rgba(255,200,120,A)", 0.55 * sa2); glow(g, sx, sy, Math.max(sp * 1.6, 6), "rgba(255,250,220,A)", sa2); g.globalCompositeOperation = "source-over";
    label(g, v, SUN[0], SUN[1], "太陽", "The Sun", vis(z, 10.6, 13.6, 0.4), "#ffe2a0", -Math.max(22, sp * 1.7 + 8), 24);
    const pa = vis(z, 10.4, 15.4, 0.6);
    if (pa > 0) A.planets.forEach(([zh, en, au, rad, col, ang]: any) => { const d = au * AU, isE = en === "Earth"; const pos = isE ? [0, 0] : add(SUN, dir(ang), d), ro = d * v.s; if (ro < 6) return;
      g.strokeStyle = col; g.globalAlpha = pa * 0.35 * clamp((ro - 6) / 30); g.lineWidth = isE ? 1.6 : 1.1; g.beginPath(); g.arc(sx, sy, ro, 0, 6.283); g.stroke(); g.globalAlpha = 1;
      const px = X(v, pos[0]), py = Y(v, pos[1]); if (!isE || z > 10.8) { glow(g, px, py, Math.max(rad * v.s * 2, 5), `rgba(255,255,255,A)`, pa * 0.4); g.fillStyle = col; g.globalAlpha = pa; g.beginPath(); g.arc(px, py, Math.max(rad * v.s, 2.4), 0, 6.283); g.fill(); g.globalAlpha = 1; }
      if (ro > 40 && ro < 2.8 * H && !isE) label(g, v, pos[0], pos[1], zh, en, pa * clamp((ro - 40) / 40), col, -12, 19); });
    dots(g, v, A.kuiper.flat(), "#a9b8d8", vis(z, 12.4, 15.4, 0.6) * 0.55, 1.2);
    dots(g, v, A.oort.flat(), "#8fa0c8", vis(z, 14.5, 17.4, 0.6) * 0.45, 1.2);
    label(g, v, SUN[0] + 40 * AU, SUN[1] - 46 * AU, "古柏帶", "Kuiper Belt", vis(z, 13.2, 14.6, 0.3), "#b8c4e0", 0, 18);
    label(g, v, SUN[0], SUN[1] - 5e4 * AU, "歐特雲", "Oort Cloud", vis(z, 15.6, 16.8, 0.3), "#a8b4d8", 0, 18);
  }
  { const ra = vis(z, 15.6, 17.4, 0.4); if (ra > 0) { const R = LY * v.s; g.setLineDash([8, 10]); g.strokeStyle = "#9fd0ff"; g.globalAlpha = ra * 0.6; g.lineWidth = 1.5; g.beginPath(); g.arc(X(v, SUN[0]), Y(v, SUN[1]), R, 0, 6.283); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    label(g, v, SUN[0], SUN[1] + LY, "1 光年：光走一整年", "1 light-year: a full year of light", ra, "#9fd0ff", -10, 20); } }
  // 近鄰恆星＋局部星場
  const fa = vis(z, 16.2, 20.2, 0.7);
  if (fa > 0) { g.globalCompositeOperation = "lighter";
    for (const [x, y, w] of A.field) { const px = X(v, x), py = Y(v, y); if (px < 0 || py < 0 || px > W || py > H) continue; g.globalAlpha = fa * (0.25 + 0.6 * w); g.fillStyle = w > 0.9 ? "#ffd2a0" : w < 0.15 ? "#bcd4ff" : "#fff"; const s = 0.8 + 1.4 * w * w; g.fillRect(px - s / 2, py - s / 2, s, s); }
    g.globalAlpha = 1;
    for (const [zh, en, d, ang, col, mag] of A.stars) { const p = add(SUN, dir(ang), d * LY), px = X(v, p[0]), py = Y(v, p[1]); if (px < -40 || py < -40 || px > W + 40 || py > H + 40) continue;
      glow(g, px, py, 6 + 5 * mag, col.replace("#", "") && `rgba(${parseInt(col.slice(1, 3), 16)},${parseInt(col.slice(3, 5), 16)},${parseInt(col.slice(5, 7), 16)},A)`, fa); }
    g.globalCompositeOperation = "source-over";
    for (const [zh, en, d, ang, col] of A.stars) { const p = add(SUN, dir(ang), d * LY), r = d * LY * v.s; if (r > 30 && r < H * 0.9) label(g, v, p[0], p[1], zh, en, fa * clamp((r - 30) / 40) * vis(z, 16.3, 19.6, 0.3), "#e8ecff", -16, 19); } }
  // 銀河系
  const ga = vis(z, 19.0, 25.4, 0.7);
  if (ga > 0) { const P = A.mw.P, Cc = A.mw.C, cols = ["#a8c8ff", "#e8eeff", "#ff86b8", "#ffe2b0"]; g.globalCompositeOperation = "lighter";
    const gx = X(v, GAL[0]), gy = Y(v, GAL[1]), gp = 5e4 * LY * v.s; glow(g, gx, gy, Math.max(gp * 0.35, 4), "rgba(255,226,170,A)", 0.5 * ga); glow(g, gx, gy, Math.max(gp * 1.1, 6), "rgba(150,170,255,A)", 0.18 * ga);
    if (gp < 120) { glow(g, gx, gy, Math.max(gp * 0.9, 14), "rgba(230,225,255,A)", ga * 0.85 * clamp((120 - gp) / 60)); }
    const every = gp < 60 ? 6 : gp < 200 ? 3 : 1, sz = gp > 2000 ? 1.8 : 1.3, al = ga * (gp > 400 ? 0.55 : 0.4);
    for (let c = 0; c < 4; c++) { g.fillStyle = cols[c]; g.globalAlpha = al * (c === 2 ? 1 : 0.8); for (let i = 0; i < Cc.length; i += every) { if (Cc[i] !== c) continue; const x = X(v, P[2 * i]), y = Y(v, P[2 * i + 1]); if (x < 0 || y < 0 || x > W || y > H) continue; g.fillRect(x, y, sz, sz); } }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    const ya = vis(z, 20.2, 22.6, 0.4); if (ya > 0) { const sx = X(v, SUN[0]), sy = Y(v, SUN[1]), pul = 1 + 0.25 * Math.sin(t * 4); g.strokeStyle = "#ffd84a"; g.globalAlpha = ya; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, 16 * pul, 0, 6.283); g.stroke(); g.globalAlpha = 1;
      label(g, v, SUN[0], SUN[1], "我們在這裡", "We are here", ya, "#ffd84a", -30, 24); }
    label(g, v, GAL[0], GAL[1] - 6.5e4 * LY, "銀河系", "The Milky Way", vis(z, 21.0, 23.4, 0.4), "#dfe6ff", 0, 26); }
  // 仙女座＋本星系群
  const la = vis(z, 21.4, 25.6, 0.7);
  if (la > 0) { g.globalCompositeOperation = "lighter"; const ap = 1.1e5 * LY * v.s; glow(g, X(v, AND[0]), Y(v, AND[1]), Math.max(ap * 0.3, 4), "rgba(255,230,190,A)", 0.5 * la);
    if (ap < 150) glow(g, X(v, AND[0]), Y(v, AND[1]), Math.max(ap * 0.8, 8), "rgba(255,235,210,A)", la * 0.85 * clamp((150 - ap) / 70));
    for (const [, , c3, s3] of A.lg.sat) glow(g, X(v, c3[0]), Y(v, c3[1]), Math.max(s3 * v.s * 2, 3), "rgba(210,220,255,A)", la * 0.6);
    dots(g, v, A.lg.P, "#dfe4ff", la * (ap > 300 ? 0.5 : 0.35), ap > 1500 ? 1.7 : 1.2, ap < 40 ? 4 : 1); g.globalCompositeOperation = "source-over";
    label(g, v, AND[0], AND[1] - 1.3e5 * LY, "仙女座星系", "Andromeda Galaxy", vis(z, 22.4, 24.4, 0.3), "#ffe8c8", 0, 24);
    for (const [zh, en, c, s] of A.lg.sat) label(g, v, c[0], c[1] - s * 2.2, zh, en, vis(z, 22.0, 23.3, 0.3), "#c8d0ff", 0, 17);
    label(g, v, LGC[0], LGC[1] - 3.4e6 * LY, "本星系群", "The Local Group", vis(z, 23.0, 24.4, 0.3), "#dfe6ff", 0, 26); }
  // 宇宙網
  A.web.forEach((w: any, i: number) => { const [a, b] = [[23.4, 25.6], [24.4, 26.6], [25.3, 28.5]][i], wa = vis(z, a, b, 0.7); if (wa <= 0) return;
    g.globalCompositeOperation = "lighter"; dots(g, v, w.P, i === 2 ? "#cfd8ff" : "#e8dcff", wa * 0.5, 1.4); g.globalCompositeOperation = "source-over"; });
  label(g, v, LGC[0], LGC[1] - 5.5e8 * LY, "宇宙網：每個光點都是一個星系", "The cosmic web: every dot is a galaxy", vis(z, 24.6, 25.9, 0.3), "#e8dcff", 0, 24);
  // 宇宙邊緣
  const ca = sm(z, 25.4, 26.4); if (ca > 0) { const x = X(v, LGC[0]), y = Y(v, LGC[1]), R = R_OBS * v.s; g.globalCompositeOperation = "lighter"; glow(g, x, y, R * 1.12, "rgba(255,140,80,A)", 0.12 * ca);
    g.globalAlpha = ca; g.drawImage(A.cmb, x - R, y - R, 2 * R, 2 * R); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    label(g, v, LGC[0], LGC[1] - R_OBS * 1.04, "可觀測宇宙的邊緣", "The edge of the observable universe", vis(z, 26.6, 30, 0.4), "#ffd2b0", 0, 28); }
  // 組織（肺泡背景）
  const ta = 1 - sm(z, -2.1, -1.3);
  if (ta > 0) { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75); gr.addColorStop(0, "#3a0f26"); gr.addColorStop(1, "#14040d"); g.globalAlpha = ta; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    // 小支氣管（分支管，從畫面下方接進肺泡串）
    g.lineCap = "round";
    for (const [x0, y0, x1, y1, w] of A.bron) { g.strokeStyle = "rgba(190,80,120,.55)"; g.globalAlpha = ta; g.lineWidth = Math.max(1.5, w * v.s); g.beginPath(); g.moveTo(X(v, x0), Y(v, y0)); g.lineTo(X(v, x1), Y(v, y1)); g.stroke();
      g.strokeStyle = "rgba(255,170,200,.35)"; g.lineWidth = Math.max(1, w * v.s * 0.35); g.beginPath(); g.moveTo(X(v, x0), Y(v, y0)); g.lineTo(X(v, x1), Y(v, y1)); g.stroke(); }
    g.globalAlpha = 1;
    // 肺泡
    for (const a of A.alv) { const R = a.R * (1 + 0.07 * fill) * v.s, x = X(v, a.x), y = Y(v, a.y); if (R < 1 || x + R < 0 || x - R > W || y + R < 0 || y - R > H) continue;
      const gr2 = g.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R); gr2.addColorStop(0, "rgba(255,210,226,.55)"); gr2.addColorStop(0.7, "rgba(230,110,150,.38)"); gr2.addColorStop(1, "rgba(255,150,190,.75)");
      g.globalAlpha = ta; g.fillStyle = gr2; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill();
      g.strokeStyle = "rgba(200,40,70,.7)"; g.lineWidth = Math.max(1, R * 0.045);
      for (const [p, q, w] of a.caps) { g.beginPath(); g.moveTo(x + Math.cos(p) * R * 0.98, y + Math.sin(p) * R * 0.98); g.quadraticCurveTo(x + Math.cos((p + q) / 2) * R * w, y + Math.sin((p + q) / 2) * R * w, x + Math.cos(q) * R * 0.98, y + Math.sin(q) * R * 0.98); g.stroke(); }
      g.strokeStyle = "rgba(255,200,220,.85)"; g.lineWidth = Math.max(1, R * 0.03); g.beginPath(); g.arc(x, y, R, 0, 6.283); g.stroke(); g.globalAlpha = 1; }
    // 氧氣：吸氣時藍色光點往氣泡裡流
    g.globalCompositeOperation = "lighter";
    for (const o of A.o2) { const k = ((t * 0.12 + o.s) % 1), d = o.d * (1 - (v.br && v.br.ph === "in" ? 0.6 * k : 0.2 * k)), x = X(v, Math.cos(o.a) * d), y = Y(v, Math.sin(o.a) * d); glow(g, x, y, Math.min(16, Math.max(2, 1.2e-5 * v.s)), "rgba(130,200,255,A)", ta * 0.6 * Math.sin(Math.PI * k)); }
    g.globalCompositeOperation = "source-over"; }
};
const drawTop = (g: CanvasRenderingContext2D, v: V) => {
  const A = assets(), { z, t, W, H } = v; g.clearRect(0, 0, W, H);
  // 從章魚肺裡出來：粉紅光
  const la = vis(z, -1.9, -0.8, 0.4); if (la > 0) { g.globalCompositeOperation = "lighter"; glow(g, X(v, 0), Y(v, 0), 0.35 * v.s, "rgba(255,120,170,A)", 0.35 * la); g.globalCompositeOperation = "source-over"; }
  // 雲
  const ca = vis(z, 3.7, 6.7, 0.6);
  if (ca > 0) for (const c of A.clouds) { const x = X(v, c.x + c.v * t * 20), y = Y(v, c.y), R = c.R * v.s; if (R < 2 || x + R < 0 || x - R > W || y + R < 0 || y - R > H) continue; glow(g, x, y, R, "rgba(200,212,240,A)", ca * 0.22); }
};

// ── 介面 ──
const fmtScale = (n: number, lang: Lang) => {
  const en = lang === "en", m = Math.pow(10, n);
  if (n < -2) return en ? `${(m * 1000).toFixed(m < 1e-3 ? 1 : 0)} mm` : `${(m * 1000).toFixed(m < 1e-3 ? 1 : 0)} 毫米`;
  if (n < 0) return en ? `${m * 100} cm` : `${m * 100} 公分`;
  if (n < 3) return en ? `${m} m` : `${m} 公尺`;
  if (n < 16) { const km = m / 1000; const zh = km >= 1e8 ? `${km / 1e8} 億公里` : km >= 1e4 ? `${km / 1e4} 萬公里` : `${km} 公里`; return en ? `${km.toLocaleString("en-US")} km` : zh; }
  const ly = m / LY, r = (x: number) => Number(x.toPrecision(1));
  if (en) return ly >= 1e9 ? `${r(ly / 1e9)} billion light-years` : ly >= 1e6 ? `${r(ly / 1e6)} million light-years` : `${r(ly).toLocaleString("en-US")} light-years`;
  return ly >= 1e8 ? `${r(ly / 1e8)} 億光年` : ly >= 1e4 ? `${r(ly / 1e4)} 萬光年` : `${r(ly)} 光年`;
};
const NAMES: Record<number, [string, string]> = { [-4]: ["一個肺泡", "an air sac in your lung"], [-3]: ["一串肺泡", "a cluster of air sacs"], [-2]: ["章魚的肺裡", "inside an octopus"], [-1]: ["Awaluz7 的臉", "Awaluz7's face"],
  0: ["Awaluz7", "Awaluz7"], 1: ["發光的浮游生物", "glowing plankton"], 2: ["夜晚的海", "the night sea"], 3: ["一座小島", "a small island"], 4: ["海灣", "the bay"], 5: ["雲", "clouds"], 6: ["海岸與群島", "coast and islands"],
  7: ["地球", "Earth"], 8: ["地球與月亮之間", "between Earth and the Moon"], 9: ["月亮的軌道", "the Moon's orbit"], 10: ["地球的軌道附近", "near Earth's orbit"], 11: ["太陽", "the Sun"], 12: ["內太陽系", "the inner solar system"],
  13: ["太陽系", "the solar system"], 14: ["古柏帶", "the Kuiper Belt"], 15: ["歐特雲", "the Oort Cloud"], 16: ["一光年", "one light-year"], 17: ["最近的恆星", "the nearest stars"], 18: ["太陽的鄰居", "the Sun's neighbors"],
  19: ["銀河的一角", "a corner of the galaxy"], 20: ["銀河旋臂", "a spiral arm"], 21: ["銀河系", "the Milky Way"], 22: ["銀河與衛星星系", "the Milky Way and its satellites"], 23: ["本星系群", "the Local Group"],
  24: ["鄰近的星系團", "nearby galaxy clusters"], 25: ["宇宙網", "the cosmic web"], 26: ["可觀測宇宙", "the observable universe"], 27: ["可觀測宇宙", "the observable universe"] };
const SUP = (n: number) => String(n).split("").map((c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"[c === "-" ? 0 : +c + 1]).join("");
const scaleSVG = (z: number, lang: Lang, W: number, H: number, vert: boolean, o: number) => {
  if (o <= 0.01) return ""; const n = Math.round(z), u = 1 - Math.abs(z - n) * 1.6, op = o * clamp(0.35 + u);
  const name = NAMES[Math.max(-4, Math.min(27, n))] || ["", ""], en = lang === "en", x = vert ? 60 : 64, y = vert ? H - 360 : H - 150;
  return `<g transform="translate(${x},${y})" opacity="${op.toFixed(2)}"><text font-family="${RND}" font-weight="800" font-size="${vert ? 84 : 72}" fill="#fff" style="text-shadow:0 2px 12px rgba(0,0,0,.6)">10${SUP(n)}<tspan font-size="${vert ? 40 : 34}" dx="10">m</tspan></text>
    <text y="${vert ? 56 : 48}" font-family="${en ? RND : SANS}" font-weight="700" font-size="${vert ? 36 : 30}" fill="#cfd8ff">${fmtScale(n, lang)} · ${en ? name[1] : name[0]}</text></g>`;
};
const breathSVG = (br: BS, lang: Lang, W: number, H: number, vert: boolean) => {
  if (!br) return ""; const en = lang === "en", k = br.ph === "in" ? ease(br.k) : 1 - ease(br.k), R = 34 + 30 * k, cx = vert ? W / 2 : W - 140, cy = vert ? H - 230 : H - 140;
  const col = br.ph === "in" ? "#8ff0e0" : "#c9b8ff", word = br.ph === "in" ? (en ? "in" : "吸") : (en ? "out" : "吐");
  return `<g transform="translate(${cx},${cy})"><circle r="68" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/><circle r="${R.toFixed(1)}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="3"/>
    <text y="10" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="700" font-size="30" fill="#fff">${word}</text>
    <text y="${vert ? -88 : -84}" text-anchor="middle" font-family="${RND}" font-weight="700" font-size="20" fill="rgba(255,255,255,.7)" letter-spacing="2">${br.home ? (en ? "HOME " : "回程 ") : ""}${br.n + 1} / ${br.of}</text></g>`;
};

const Canvas: React.FC<{ draw: (g: CanvasRenderingContext2D) => void; W: number; H: number; dep: any }> = ({ draw, W, H, dep }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const g = ref.current!.getContext("2d")!; draw(g); }, [dep]);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
};

export const Zoom07: React.FC<{ lang: Lang; ver?: "long" | "short"; cover?: boolean; coverT?: number }> = ({ lang, ver = "long", cover = false, coverT }) => {
  const fr = useCurrentFrame(), vert = ver === "short", W = vert ? 1080 : 1920, H = vert ? 1920 : 1080, en = lang === "en";
  const t = cover ? (coverT ?? 271.6) : fr / FPS, [z, br] = vert ? shortZ(t) : longZ(t), c0 = centerAt(z), s = H / Math.pow(10, z);
  const sh = vert ? 0 : sm(z, 26.4, 27.1) * (1 - sm(t, VL.edge[1], VL.edge[1] + 8)), c = [c0[0] - sh * 0.27 * W / s, c0[1]];
  const v: V = { W, H, z, c, s, t, br, lang };
  // 章魚（標準角色；身高 0.62 m，頭中心在原點）
  const oa = vis(z, -1.7, 2.3, 0.5); let octo = "";
  if (oa > 0.01) { const k = (0.62 * s) / 760, x = X(v, 0), y = Y(v, 0), end = !vert && t > VL.home[0] + VL.home[1] * VL.home[2] - 6;
    const st = end ? { state: "rest", pose: "sit" } : br ? (br.ph === "in" ? { state: "in", fill: 0.3 + 0.6 * ease(br.k), pose: aw.tween("idle", "stretch", ease(br.k) * 0.4) } : { state: "out", fill: 0.9 - 0.6 * ease(br.k), pose: "idle" }) : { state: "rest", pose: "idle" };
    octo = `<g opacity="${oa.toFixed(2)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(4 * Math.sin(t * 0.4)).toFixed(2)}) scale(${k.toFixed(5)})">${aw.awaluz7({ x: 0, y: 0, f: t * 30, lively: 0.6, ...st })}</g>`; }
  const coverUI = !cover ? "" : `<defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05030f" stop-opacity=".85"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sh)"/>
    <g transform="translate(40,34)"><rect width="300" height="64" rx="32" fill="rgba(255,255,255,.92)"/><text x="150" y="43" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="30" fill="#3b2466">FeelFul</text></g>
    <g transform="translate(${W - 60},70)"><text text-anchor="end" font-family="${RND}" font-weight="800" font-size="34" fill="#ffd84a" letter-spacing="3">${en ? "31 BREATHS" : "31 口氣"}</text><text y="44" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="700" font-size="28" fill="#dfe6ff">${en ? "your lung → the edge of the universe" : "從你的肺 → 宇宙邊緣"}</text></g>
    <text x="60" y="${H - 190}" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 120 : 130}" fill="#fff" style="paint-order:stroke" stroke="#05030f" stroke-width="10">${en ? "BREATHE OUT." : "吐一口氣"}</text>
    <text x="60" y="${H - 60}" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 120 : 130}" fill="#ffd2b0" style="paint-order:stroke" stroke="#05030f" stroke-width="10">${en ? "WORLD ×10" : "世界大十倍"}</text>`;
  const ui = cover ? coverUI : scaleSVG(z, lang, W, H, vert, vert ? (t > 6.5 && t < 55 ? 1 : 0) : (t > 23 && t < VL.edge[0] + 2 ? 1 : 0)) + breathSVG(br, lang, W, H, vert);
  const cur = cover ? null : LINES.filter((l) => l.v === ver && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || 2.5) + 0.5).pop();
  const fade = (a: number, b: number, fi = 0.6, fo = 0.8) => ease((t - a) / fi) * (1 - ease((t - b + fo) / fo));
  const Q = !vert ? fade(17.3, 23.6) : 0, ANS = !vert ? fade(343.3, 357.5) : 0, PAY = !vert ? fade(348, 357.5) : 0, SUBo = !vert ? fade(444.2, 460, 0.6, 0.01) : 0;
  const hook = vert ? fade(0, 6.8, 0.3) : 0, outro = vert ? fade(54.8, 59.5, 0.5, 0.01) : 0;
  const big = (txt: string, top: number, size: number, o: number, col = "#fff") => o > 0.01 ? (
    <div style={{ position: "absolute", top, width: W, textAlign: "center", opacity: o, transform: `scale(${0.92 + 0.08 * o})`, fontFamily: en ? RND : SANS, fontWeight: 800, fontSize: size, color: col, textShadow: "0 4px 24px rgba(0,0,0,.7)", padding: "0 40px", boxSizing: "border-box" }}>{txt}</div>) : null;
  return (
    <AbsoluteFill style={{ background: "#02030a" }}>
      <Canvas W={W} H={H} dep={`${fr}${cover}`} draw={(g) => drawBottom(g, v)} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: octo }} />
      <Canvas W={W} H={H} dep={`${fr}${cover}t`} draw={(g) => drawTop(g, v)} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: ui }} />
      {/* 小品牌 */}
      {!cover ? <div style={{ position: "absolute", left: vert ? 50 : 56, top: vert ? 70 : 44, fontFamily: RND, fontWeight: 800, fontSize: vert ? 30 : 24, letterSpacing: 4, color: "rgba(255,255,255,.75)" }}>FEELFUL · {en ? "BREATHE OUT, ZOOM OUT" : "吐一口氣，世界大十倍"}</div> : null}
      {big(en ? "How many breaths out until we see the whole universe?" : "要吐幾口氣，才看得到整個宇宙？", H * 0.36, en ? 64 : 72, Q)}
      {ANS > 0.01 ? <div style={{ position: "absolute", top: H * 0.18, left: 0, width: W * 0.46, textAlign: "center", opacity: ANS, fontFamily: RND, fontWeight: 800, color: "#fff", textShadow: "0 6px 40px rgba(255,180,120,.6)" }}>
        <div style={{ fontSize: 210, lineHeight: 1 }}>31</div><div style={{ fontSize: 38, letterSpacing: 6, fontFamily: en ? RND : SANS }}>{en ? "BREATHS" : "口氣"}</div></div> : null}
      {PAY > 0.01 ? <div style={{ position: "absolute", top: H * 0.56, left: 70, width: W * 0.4, textAlign: "center", opacity: PAY, fontFamily: en ? RND : SANS, fontWeight: 700, fontSize: en ? 44 : 50, lineHeight: 1.4, color: "#ffe2c8", textShadow: "0 4px 24px rgba(0,0,0,.7)" }}>{en ? <>Your worries didn't shrink.<br />The world you can see got bigger.</> : <>煩惱沒有變小。<br />是你看見的世界，變大了。</>}</div> : null}
      {SUBo > 0.01 ? <div style={{ position: "absolute", top: H * 0.3, width: W, textAlign: "center", opacity: SUBo }}>
        <span style={{ display: "inline-block", padding: "20px 46px", borderRadius: 40, background: "rgba(239,59,59,.92)", fontFamily: en ? RND : SANS, fontWeight: 800, fontSize: 46, color: "#fff" }}>🔔 {en ? "Subscribe · next: smaller than an atom" : "訂閱 · 下一趟：比原子還小"}</span></div> : null}
      {hook > 0.01 ? <div style={{ position: "absolute", top: 360, width: W, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 800, color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,.8)", padding: "0 50px", boxSizing: "border-box" }}>
        <div style={{ fontSize: en ? 76 : 88, lineHeight: 1.15 }}>{en ? "6 breaths out" : "吐 6 口氣"}</div><div style={{ fontSize: en ? 52 : 60, color: "#ffd2b0", marginTop: 14 }}>{en ? "→ the whole universe" : "→ 整個宇宙"}</div></div> : null}
      {outro > 0.01 ? <div style={{ position: "absolute", top: 1440, width: W, textAlign: "center", opacity: outro }}><EndLogo x={W / 2} y={0} size={220} o={1} /></div> : null}
      {cur ? <div style={{ position: "absolute", left: vert ? 60 : 260, right: vert ? 60 : 260, bottom: vert ? (t > 54 ? H - 420 : 470) : 64, textAlign: "center", fontFamily: en ? RND : SANS, fontWeight: 600, fontSize: vert ? 46 : 40, lineHeight: 1.35, color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.7)" }}>{(cur as any)[lang]}</div> : null}
      {!vert && !cover && t > 450 ? <EndLogo x={W - 170} y={H - 300} size={240} o={ease((t - 450) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="zoom07" ver={ver} v={(ver === "long" ? VL : VS) as any} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
