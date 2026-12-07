// @ts-nocheck
// 章魚樂園 EP1 雲霄飛車（4-7-8）長片 8:50。企劃 asatex/FeelFul-章魚樂園-企劃-20261107.md，大綱 park/park01-大綱.md，台詞 levels/park01.json。
// 2.5D：3D 園區（park01world.ts）＋2D 標準 Awaluz7 疊在畫面上（照 3D 位置投影，同 Surf02 做法）。
// 鏡頭：開場全景俯衝 → 男友視角跟在背後走 → 有時回頭 → 坐上車：吸＝爬坡、停＝頂點、吐＝衝下（第一人稱短切）。
// 三趟各 4 輪（165／271／377 起），趟間休息 30 秒；黃昏 → 夕陽 → 夜晚；每輪點亮夜光軌道一段，共 12 段。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park01.json";
import durs from "./park01.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { buildPark, SECTIONS } from "./park01world";

// 直式 Shorts：Park01 帶 vert 時改成 1080×1920（同一份程式，只換版面）
let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", hold: "#ff9f43", out: "#5b8cff" };
const ZH = { in: "吸", hold: "停", out: "吐" }, EN = { in: "INHALE", hold: "HOLD", out: "EXHALE" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
const TR: number[] = V.trips, IN = 4, HOLD = 7, OUT = 8, RL = 19, TOTAL = V.total;
export const park01Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const mod1 = (u: number) => ((u % 1) + 1) % 1;

let WORLD: any = null;
const world = () => (WORLD ??= buildPark());

// ── 呼吸時鐘（只在三趟裡）──
type B = { phase: "in" | "hold" | "out"; k: number; j: number; n: number; s0: number; len: number };
const breathAt = (t: number): B | null => {
  for (let j = 0; j < 3; j++) {
    const w = t - TR[j];
    if (w < 0 || w >= 4 * RL) continue;
    const n = Math.floor(w / RL), x = w - n * RL, s = TR[j] + n * RL;
    if (x < IN) return { phase: "in", k: x / IN, j, n, s0: s, len: IN };
    if (x < IN + HOLD) return { phase: "hold", k: (x - IN) / HOLD, j, n, s0: s + IN, len: HOLD };
    return { phase: "out", k: (x - IN - HOLD) / OUT, j, n, s0: s + IN + HOLD, len: OUT };
  }
  return null;
};
/** 已點亮幾段（每輪吐完亮一段） */
const ROUND_ENDS = TR.flatMap((s) => [1, 2, 3, 4].map((n) => s + n * RL));
const litCount = (t: number) => ROUND_ENDS.filter((e) => t >= e).length;
/** 第二趟的轉折：燈變暗 → 吐長一點 → 回來而且更亮 */
const DIM0 = 296.5, DIM1 = 301.15, DIM2 = 307.8;
const glowFactor = (t: number) => {
  if (t < DIM0) return 1;
  if (t < DIM1) return 1 - 0.85 * ease((t - DIM0) / 0.8) + 0.08 * Math.sin(t * 37) * ease((t - DIM0) / 0.8);
  if (t < DIM2) return lerp(0.15, 1.35, ease((t - DIM1) / (DIM2 - DIM1)));
  return 1.35 - 0.15 * ease((t - DIM2) / 4);
};

// ── 車廂在軌道上的位置 u（0＝車站，0.19 爬坡起點，0.43 頂點）──
const U_ST = 0.03, U_CL = 0.19, U_TOP = 0.43;
const dropEase = (k: number) => 1 - Math.pow(1 - clamp(k), 1.8);
const carU = (t: number) => {
  if (t < 91) return U_ST;
  if (t < 93) return lerp(U_ST, U_CL, ease((t - 91) / 2));
  if (t < 103.5) return lerp(U_CL, U_TOP, (t - 93) / 10.5);
  if (t < 106.3) return lerp(U_TOP, U_TOP + 0.008, (t - 103.5) / 2.8);
  if (t < 114) return lerp(U_TOP + 0.008, 1 + U_ST, dropEase((t - 106.3) / 7.7));
  for (let j = 0; j < 3; j++) if (t >= TR[j] - 5 && t < TR[j]) return lerp(U_ST, U_CL, ease((t - TR[j] + 5) / 5));
  const b = breathAt(t);
  if (!b) return U_ST;
  if (b.phase === "in") return lerp(U_CL, U_TOP, b.k);
  if (b.phase === "hold") return U_TOP;
  return lerp(U_TOP, b.n === 3 ? 1 + U_ST : 1 + U_CL, dropEase(b.k));
};
const trackP = (u: number) => { const w = world(); return w.c1.getPointAt(mod1(u)).lerp(w.c2.getPointAt(mod1(u)), 0.5); };
const trackT = (u: number) => { const w = world(); return w.c1.getTangentAt(mod1(u - 0.012)).add(w.c1.getTangentAt(mod1(u + 0.012))).normalize(); };
const carPos = (u: number) => trackP(u).add(v3(0, 0.3, 0));

// ── 走路路線（男友視角：鏡頭在背後 1.7 公尺，沿同一條路）──
type Walk = { pts: [number, number][]; keys: [number, number][] }; // keys：[秒, 走到第幾公尺]
const mkWalk = (pts: [number, number][], times: [number, number | "end"][]): Walk => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, keys: times.map(([t, s]) => [t, s === "end" ? L[L.length - 1] : s]) as [number, number][] };
};
const walkAt = (w: Walk, s: number) => {
  const p = w.pts; let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (s <= acc + d || i === p.length - 1) { const u = (s - acc) / d; return v3(lerp(p[i - 1][0], p[i][0], u), 0, lerp(p[i - 1][1], p[i][1], u)); }
    acc += d;
  }
  return v3(p[0][0], 0, p[0][1]);
};
const walkS = (w: Walk, t: number) => {
  const k = w.keys; if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
const moving = (w: Walk, t: number) => Math.abs(walkS(w, t + 0.05) - walkS(w, t - 0.05)) > 0.005;
// 去程：大門 → 噴水池（回頭說「那是我」）→ 雲霄飛車
const WALK1 = mkWalk([[0, 18.9], [0, 17], [0, 10.4], [2.9, 8.0], [3.1, 7.6], [4.2, 4.3], [6.4, 1.7], [9.5, -1.0]],
  [[30, 1.9], [35, 1.9], [44, 8.5], [51, 12.2], [52, 12.6], [57.5, 12.6], [62, 16.1], [74, 19.5]]);
// 回程：車站 → 潮池
const WALK2 = mkWalk([[11.0, -2.0], [9.6, -0.6], [6.4, 1.7], [4.2, 4.3], [3.6, 6.3], [4.2, 8.1], [9, 10.5], [10.5, 11.7]], [[461, 2.0], [478, "end"]]);
const TURN = [[31, 35], [52.2, 57.5]];

// ── 一天的光（下午 → 夕陽 → 夜）──
const SKY: [number, string, string, number, number, string, number][] = [
  // 秒, 天頂, 地平線, 太陽, 天光, 太陽色, 太陽高度
  [0, "#8fd3ff", "#e6f7ff", 2.3, 1.35, "#fff2dc", 40],
  [150, "#8fd3ff", "#e6f7ff", 2.3, 1.35, "#fff2dc", 36],
  [200, "#ffb36b", "#ffe6b8", 2.0, 1.15, "#ffc58a", 20],
  [245, "#ff7f7a", "#ffc890", 1.5, 0.95, "#ff9a6a", 10],
  [300, "#5b4ab8", "#ff9db0", 0.7, 0.62, "#ff8fa8", 6],
  [352, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
  [999, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
];
const skyAt = (t: number) => {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString();
  return { top: c(a[1], b[1]), bot: c(a[2], b[2]), sun: lerp(a[3], b[3], u), hemi: lerp(a[4], b[4], u), sunC: c(a[5], b[5]), sunY: lerp(a[6], b[6], u) };
};
const night = (t: number) => ease((t - 290) / 60);

// ── 鏡頭＋角色（每格算一次，3D 和 2D 用同一份）──
type Spr = { foot: THREE.Vector3; H: number; o: any } | null;
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; spr: Spr; tag?: string };
const PANO = { pos: v3(0, 39, 51), look: v3(0, 0.5, -2.5), fov: 36 };
const between = (t: number, a: number, b: number) => t >= a && t < b;

const walkShot = (wk: Walk, t: number, turn: boolean): Shot => {
  const s = walkS(wk, t), foot = walkAt(wk, s), mv = moving(wk, t), T = t;
  // 鏡頭方向＝從「背後 2 公尺的路」看向章魚，章魚永遠在畫面中間（轉彎不會跑到邊邊）
  let dir = foot.clone().sub(walkAt(wk, Math.max(0, s - 2)));
  if (dir.length() < 0.3) dir = walkAt(wk, 0.5).sub(walkAt(wk, 0));
  dir.y = 0; dir.normalize();
  const back = foot.clone().addScaledVector(dir, -1.7), ahead = foot.clone().addScaledVector(dir, 2.8);
  const bob = mv ? Math.abs(Math.sin(T * Math.PI * 2.2)) * 0.06 : 0;
  const pose = mv ? aw.tween("idle", "crouch", 0.5 + 0.5 * Math.cos(T * Math.PI * 4.4)) : "idle";
  const o = turn ? { state: "happy", pose: "wave", f: T * 30 } : { state: "rest", pose, f: T * 30, lively: 1.5, view: "back" };
  return { pos: back.add(v3(0, 0.6, 0)), look: ahead.add(v3(0, 0.8, 0)), fov: 50, spr: { foot: foot.add(v3(0, bob, 0)), H: 0.75, o } };
};
/** 坐在車上的四種機位 */
const COVER_T = 316; let COVER_CAM = [-3.2, 2.0, 0.1, 0.6, 0.9, -1.6, 55]; // 夕陽、夜光軌道在坡頂（11/07 從 14 個機位挑的）
const rideShot = (t: number, kind: "cover" | "behind" | "front" | "side" | "low" | "pov" | "chase", o: any, push = 0): Shot => {
  const u = carU(t), p = carPos(u), tg = trackT(u), top = p.clone().add(v3(0, 0.22, 0)), sd = v3(-tg.z, 0, tg.x).normalize();
  const foot = top.clone().add(v3(0, 0.12, 0));
  // 封面機位：車停在坡頂，從側前方微仰拍，章魚偏左、右邊留給標題
  if (kind === "cover") return { pos: top.clone().addScaledVector(sd, COVER_CAM[0]).addScaledVector(tg, COVER_CAM[1]).add(v3(0, COVER_CAM[2], 0)), look: top.clone().addScaledVector(sd, -COVER_CAM[3]).addScaledVector(tg, COVER_CAM[5] || 0).add(v3(0, COVER_CAM[4], 0)), fov: COVER_CAM[6] || 50, spr: { foot, H: 1.2, o } };
  if (kind === "behind") { const b = carPos(u - 0.06); return { pos: b.add(v3(0.15, 1.55, 0)), look: top.clone().addScaledVector(tg, 2.5).add(v3(0, 0.55, 0)), fov: 50, spr: { foot: top.clone().add(v3(0, 0.1, 0)), H: 0.75, o: { ...o, view: "back", pose: "sit" } } }; }
  if (kind === "front") return { pos: p.clone().addScaledVector(tg, 2.4 - push).add(v3(0, 1.3, 0)), look: top.clone().add(v3(0, 0.5, 0)), fov: 52, spr: { foot, H: 0.95, o } };
  if (kind === "side") return { pos: p.clone().addScaledVector(sd, 2.3 - push).addScaledVector(tg, 0.9).add(v3(0, 0.75, 0)), look: top.clone().add(v3(0, 0.45, 0)), fov: 50, spr: { foot, H: 0.95, o } };
  if (kind === "low") return { pos: p.clone().addScaledVector(sd, 4.0).add(v3(0, -1.6 + push, 0)), look: top.clone().add(v3(0, 0.9, 0)), fov: 55, spr: { foot, H: 0.95, o } };
  if (kind === "pov") return { pos: p.clone().addScaledVector(tg, VERT ? 1.35 : 0.95).add(v3(0, VERT ? 0.7 : 0.62, 0)), look: p.clone().addScaledVector(trackT(u + 0.03), 6).add(v3(0, 0.3, 0)), fov: 72, spr: null };
  const b = carPos(u - 0.05); return { pos: b.add(v3(0, 1.6, 0)), look: p.clone().addScaledVector(tg, 3).add(v3(0, 0.6, 0)), fov: 55, spr: { foot: top.clone().add(v3(0, 0.1, 0)), H: 0.85, o: { ...o, view: "back", pose: "sit" } } };
};
const breathFace = (b: B, t: number) => {
  const f = t * 30;
  if (b.phase === "in") return { state: "in", pose: aw.tween("idle", "stretch", ease(b.k)), fill: 0.3 + 0.7 * ease(b.k), f };
  if (b.phase === "hold") return { state: "hold", pose: aw.tween("stretch", "crouch", ease(b.k * 7 / 0.8)), fill: 1, f };
  return { state: "out", pose: aw.tween("crouch", "stretch", ease(b.k * 2)), fill: 1 - 0.8 * ease(b.k), lively: 1.8, f };
};
/** 繞著停在車站的車慢慢轉 */
const orbitCar = (t: number, t0: number, o: any, r = 2.6): Shot => {
  const p = carPos(U_ST), a = 0.9 + (t - t0) * 0.03;
  return { pos: p.clone().add(v3(Math.cos(a) * r, 1.25, Math.sin(a) * r)), look: p.clone().add(v3(0, 0.75, 0)), fov: 48, spr: { foot: p.clone().add(v3(0, 0.34, 0)), H: 0.95, o } };
};
const mixShot = (a: Shot, b: Shot, u: number): Shot => ({ pos: a.pos.clone().lerp(b.pos, u), look: a.look.clone().lerp(b.look, u), fov: lerp(a.fov, b.fov, u), spr: u < 0.5 ? a.spr : b.spr });
const pano = (spr: Spr = null): Shot => ({ pos: PANO.pos.clone(), look: PANO.look.clone(), fov: PANO.fov, spr });
const WIDE = (t: number, t0: number, ferris = false): Shot => ferris
  ? { pos: v3(3 + (t - t0) * 0.08, 7.5, 13), look: v3(4, 5, -9), fov: 55, spr: null }
  : { pos: v3(1 + (t - t0) * 0.1, 6.5, 8.5), look: v3(12, 4.5, -8), fov: 46, spr: null };

const shotAt = (t: number): Shot => {
  const f = t * 30;
  // 開場：全景慢轉 → 看雲霄飛車 → 俯衝到大門
  if (t < 13) { const a = 0.32 - 0.3 * ease(t / 13), R = 63; return { pos: v3(Math.sin(a) * R, 39 - t * 0.3, Math.cos(a) * R - 12), look: PANO.look.clone(), fov: 36, spr: null, tag: "labels" }; }
  if (t < 22) { const u = ease((t - 13) / 9); return { pos: v3(lerp(27, 19, u), lerp(15, 6.5, u), lerp(20, 7, u)), look: v3(12, 5, -8), fov: 42, spr: null }; }
  if (t < 30) { const u = ease((t - 22) / 8), w = walkShot(WALK1, 30, false); return { pos: v3(0, 24, 42).lerp(w.pos, u), look: v3(0, 3, 6).lerp(w.look, u), fov: lerp(42, 50, u), spr: t > 25 ? w.spr : null }; }
  // 走進園區（地圖：你在這裡）
  if (between(t, 44.5, 51)) { const w = walkShot(WALK1, t, false); return { ...pano({ ...w.spr, H: 2.6, o: { ...w.spr.o, view: "front", state: "happy" } }), tag: "here" }; }
  if (t < 74) return walkShot(WALK1, t, TURN.some(([a, b]) => t >= a && t < b));
  if (t < 86) { const foot = walkAt(WALK1, walkS(WALK1, 74)), hop = between(t, 78, 79.2) ? Math.sin(Math.PI * (t - 78) / 1.2) * 0.35 : 0;
    return { pos: foot.clone().add(v3(-2.3, 0.95, 2.3)), look: v3(12, 0.9 + 1.4 * ease((t - 74) / 8), -5), fov: 50, spr: { foot: foot.clone().add(v3(0, hop, 0)), H: 0.75, o: { state: "rest", view: "back", pose: hop > 0 ? "jump" : "idle", f } } }; }
  // 第一次亂坐：一直吸、忘了吐
  if (t < 97) return rideShot(t, "behind", { state: "happy", f });
  if (t < 103.5) return rideShot(t, "front", { state: "in", pose: "stretch", fill: 1, lively: 2.2, f }, (t - 97) * 0.08);
  if (t < 106.3) return rideShot(t, "side", { state: "shock", pose: "stretch", fill: 1, lively: 2.5, f });
  if (t < 109.5) return rideShot(t, "pov", {});
  if (t < 114) return rideShot(t, "front", { state: "shock", pose: "jump", fill: 1, lively: 3, f });
  // 頭暈 → 教學
  if (t < 135) return orbitCar(t, 114, { state: t < 119 ? "shock" : t < 127 ? "rest" : "hold", pose: t < 119 ? aw.tween("idle", "crouch", 0.5 + 0.5 * Math.sin(t * 5)) : "sit", f, lively: t < 119 ? 2 : 1 });
  if (t < 160) return orbitCar(t, 135, { state: t < 148 ? "happy" : t < 153.5 ? "out" : "rest", pose: "idle", f, fill: 0.4 }, 2.9);
  // 三趟之間：出發／休息／夜光大景
  const b = breathAt(t);
  if (!b) {
    for (let j = 0; j < 3; j++) if (t >= TR[j] - 5 && t < TR[j]) return rideShot(t, "behind", { state: "happy", f });
    if (between(t, 241, 252)) return WIDE(t, 241);
    if (between(t, 347, 358)) return WIDE(t, 347, true);
    if (t < 266) return orbitCar(t, 252, { state: "rest", pose: "sit", f });
    if (t < 372 && t >= 358) return orbitCar(t, 358, { state: "rest", pose: "sit", f });
    if (t < 461) return WIDE(t, 453, true);
    return endShot(t);
  }
  const o = breathFace(b, t), alt = (b.n + b.j) % 2;
  if (b.phase === "in") return b.n === 0 ? rideShot(t, "behind", o) : rideShot(t, "front", o, b.k * 0.3);
  if (b.phase === "hold") return alt ? rideShot(t, "low", o, b.k * 0.6) : rideShot(t, "side", o, b.k * 0.5);
  const x = b.k * OUT;
  if (alt === 0 && x < 2.2) return rideShot(t, "pov", o);
  if (alt === 1 && x < 3.5) return rideShot(t, "chase", o);
  return rideShot(t, "front", { ...o }, -0.9);
};
// 收尾：走去潮池 → 餵海豹慢吐 → 拉回全景（存檔）→ 推向摩天輪
const FEED0 = 479.5, FEED1 = 487.5;
const feedCam = { pos: v3(12.3, 1.55, 10.0), look: v3(10.5, 0.45, 11.7) };
const endShot = (t: number): Shot => {
  const f = t * 30;
  if (t < 478) return walkShot(WALK2, t, false);
  const foot = v3(10.5, 0, 11.7);
  const feedO = between(t, FEED0, FEED1) ? { state: "out", pose: aw.tween("idle", "push", ease(((t - FEED0) % 4) / 1.2)), fill: 1 - 0.8 * ease((t - FEED0) / 8), f, lively: 1.4 }
    : t < FEED0 ? { state: "happy", pose: "idle", f } : { state: t < 491 ? "happy" : "rest", pose: t < 491 ? "wave" : "sit", f };
  const feed: Shot = { pos: feedCam.pos.clone(), look: feedCam.look.clone(), fov: 50, spr: { foot, H: 0.75, o: feedO } };
  if (t < 496) return feed;
  if (t < 506) { const u = ease((t - 496) / 10), s = mixShot(feed, pano(), u); return { ...s, spr: u < 0.35 ? feed.spr : null }; }
  if (t < 521) return { ...pano(), tag: "stamp" };
  const u = ease((t - 521) / 8); return { pos: PANO.pos.clone().lerp(v3(-2, 7.5, 9), u), look: PANO.look.clone().lerp(v3(-3, 6.4, -10.5), u), fov: lerp(36, 48, u), spr: null, tag: "next" };
};

const makeCam = (s: Shot) => { const c = new THREE.PerspectiveCamera(s.fov * FOVK, W / HH, 0.05, 500); c.position.copy(s.pos); c.lookAt(s.look); c.updateMatrixWorld(); return c; };

// ── 3D ──
const World: React.FC<{ t: number; s: Shot }> = ({ t, s }) => {
  const camera = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  const scene = useThree((x) => x.scene);
  const w = useMemo(world, []);
  camera.fov = s.fov * FOVK; camera.near = 0.05; camera.far = 500; camera.updateProjectionMatrix();
  camera.position.copy(s.pos); camera.lookAt(s.look); camera.updateMatrixWorld();
  const sk = skyAt(t), nf = night(t);
  if (!scene.fog) scene.fog = new THREE.Fog(sk.bot, 80, 170); else (scene.fog as THREE.Fog).color.set(sk.bot);
  w.hemi.intensity = sk.hemi; w.hemi.color.set(nf > 0.5 ? "#a9b8ff" : "#ffffff"); w.hemi.groundColor.set(new THREE.Color("#8fb46a").lerp(new THREE.Color("#2a3060"), nf));
  w.sun.intensity = sk.sun; w.sun.color.set(sk.sunC); w.sun.position.set(-30, sk.sunY, 14); w.sun.target.position.set(0, 0, 0); w.sun.target.updateMatrixWorld();
  w.seaMat.color.set(new THREE.Color("#56c3e3").lerp(new THREE.Color("#1d2c66"), nf));
  w.cloudMat.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color(sk.top), 0.25 + 0.4 * nf));
  w.starMat.opacity = ease((t - 330) / 30);
  w.lampMat.emissiveIntensity = 2.2 * ease((t - 300) / 30);
  w.ferrisBulbs.emissiveIntensity = t < 354 ? 0 : 2.6 * (0.85 + 0.15 * Math.sin(t * 3));
  w.ferris.rotation.z = t * 0.06; w.ferris.children.forEach((c) => { if (c.userData.cab) c.rotation.z = -t * 0.06; });
  w.carousel.rotation.y = t * 0.35; w.pirate.rotation.z = 0.42 * Math.sin(t * 0.9);
  w.drops.forEach((d) => { const { a, i } = d.userData, q = ((i / 9 + t * 0.6) % 1), r = 0.6 + q * 1.3; d.position.set(Math.cos(a) * r, 2.0 + q * 1.6 - q * q * 2.6, 5 + Math.sin(a) * r); });
  w.guests.forEach((g) => { g.visible = g.userData.leave > 0.75 * nf && g.position.distanceTo(s.pos) > 3.2; });   // 鏡頭附近的遊客藏起來（貼太近會變大色塊）
  // 夜光軌道
  const lit = litCount(t), gf = glowFactor(t);
  w.glow.forEach((m, k) => {
    const on = k < lit, flash = on ? Math.max(0, 1 - (t - ROUND_ENDS[k]) / 1.2) : 0;
    m.emissiveIntensity = on ? (1.6 + 2.4 * flash) * gf * (t >= 453 ? 1.3 + 0.2 * Math.sin(t * 4 + k) : 1) : 0;
    m.color.set(on ? "#e8fdff" : "#55507a");
  });
  // 車
  const u = carU(t); w.car.position.copy(carPos(u)); w.car.lookAt(carPos(u).add(trackT(u)));
  // 海豹：吃到魚抬頭，最後睡著（低頭）
  const sleepy = ease((t - 489) / 2);
  w.seals.forEach((s2, i) => { s2.hd.rotation.z = (i === 0 ? 0.25 * Math.sin(t * 2) * (1 - sleepy) : 0.1 * Math.sin(t + i)) - 0.5 * sleepy * (i === 0 ? 1 : 0.6); });
  w.fish.forEach((fi) => { const { x, z, ph } = fi.userData; fi.position.set(x + 0.3 * Math.sin(t * 0.8 + ph), 0.15, z + 0.2 * Math.cos(t * 0.8 + ph)); fi.rotation.y = -t * 0.8 - ph; });
  const throwK = [FEED0 + 1.0, FEED0 + 5.0].map((a) => (t - a) / 1.1).find((k) => k >= 0 && k < 1);
  w.feed.visible = throwK !== undefined;
  if (throwK !== undefined) { const a = v3(10.7, 0.9, 11.4), bb = v3(11.8, 0.7, 10.0), p = a.clone().lerp(bb, throwK); p.y += Math.sin(Math.PI * throwK) * 0.8; w.feed.position.copy(p); w.feed.rotation.z = t * 9; }
  return <primitive object={w.g} />;
};

// ── 2D：角色投影 ──
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return "";
  const { foot, H, o } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return "";
  const sx = ((a.x + 1) / 2) * W, sy = ((1 - a.y) / 2) * HH, k = Math.abs(((b.y - a.y) / 2) * HH) / 760;
  return `<g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${k.toFixed(4)}) translate(0,-430)">${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o)}</g>`;
};
/** 吸：星星往身上飛；吐：吹泡泡 */
const fxSVG = (o: any) => {
  const t = (o.f || 0) / 30;
  if (o.state === "out") return [0, 1, 2, 3].map((i) => { const u = (t * 1.1 + i * 0.25) % 1; return `<circle cx="${-120 - u * 220}" cy="${-150 - u * 80 + Math.sin(i * 2 + t * 3) * 20}" r="${24 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.state === "in" && o.view !== "back") return [0, 1, 2].map((i) => { const u = (t * 0.9 + i * 0.33) % 1; return `<path transform="translate(${300 - u * 250 + i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  return "";
};

// ── 2D：介面 ──
const LABELS: [string, string, string, string, string, number[]][] = [
  ["R", "Roller coaster", "雲霄飛車", "4-7-8", "#ef5b6b", [12.6, 10.4, -12.8]],
  ["F", "Ferris wheel", "摩天輪", "5-5", "#7a55d6", [-3, 12.6, -10.5]],
  ["C", "Carousel", "海馬旋轉木馬", "4-4-4-4", "#e0559a", [-9.5, 5.4, 7.6]],
  ["P", "Pirate ship", "海盜船", "", "#a0663a", [13.2, 6.6, 3.3]],
  ["S", "Shell cups", "貝殼咖啡杯", "", "#3fa9c9", [-16.2, 1.8, 2.2]],
  ["L", "Log flume", "激流泛舟", "", "#2f9d8f", [-15.5, 4.8, -8.2]],
  ["D", "Drop tower", "燈塔自由落體", "", "#ef5b6b", [-19, 14.6, -12.6]],
  ["T", "Tide pool", "潮池餵食區", "", "#4fa36a", [13.2, 1.6, 10.6]],
];
const proj = (p: number[] | THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = (Array.isArray(p) ? v3(p[0], p[1], p[2]) : p.clone()).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };
const labelsSVG = (cam: THREE.PerspectiveCamera, lang: Lang, o: number, mode: "intro" | "stamp" | "next", t: number) => LABELS.map(([ch, en, zh, br, c, p], i) => {
  const [x, y, z] = proj(p, cam); if (z > 1) return "";
  const u = mode === "intro" ? ease((t - 1.5 - i * 0.35) / 0.5) : 1, tx = lang === "en" ? en : zh, wd = 64 + tx.length * (lang === "en" ? 15 : 24) + (br ? 80 : 0);
  const stamp = mode === "stamp" && i === 0 ? ease((t - 505) / 0.4) : 0, next = (mode === "stamp" && t > 514) || mode === "next" ? (i === 1 ? 1 : 0) : 0;
  const sc = 1 + 0.25 * next * (0.5 + 0.5 * Math.sin(t * 4));
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(o * u).toFixed(2)}">
    <rect x="${-wd / 2}" y="-74" width="${wd}" height="52" rx="16" fill="#fff" stroke="${next ? "#ffd84a" : "none"}" stroke-width="5"/>
    <circle cx="${-wd / 2 + 28}" cy="-48" r="17" fill="${c}"/><text x="${-wd / 2 + 28}" y="-42" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="18" fill="#fff">${ch}</text>
    <text x="${-wd / 2 + 54}" y="-39" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="24" fill="#2b2150">${tx}</text>
    ${br ? `<rect x="${wd / 2 - 82}" y="-64" width="72" height="32" rx="9" fill="#efe8ff"/><text x="${wd / 2 - 46}" y="-41" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="17" fill="#5a3fc0">${br}</text>` : ""}
    <rect x="-1.5" y="-22" width="3" height="16" fill="#fff"/><circle r="5" fill="#fff" stroke="#2b2150" stroke-width="2"/>
    ${stamp ? `<g transform="translate(${wd / 2 - 10},-90) rotate(-14) scale(${(2.2 - 1.2 * stamp).toFixed(2)})" opacity="${stamp.toFixed(2)}"><rect x="-70" y="-26" width="140" height="52" rx="10" fill="none" stroke="#ef5b6b" stroke-width="6"/><text y="12" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="#ef5b6b">CLEAR ✓</text></g>` : ""}
    ${next ? `<g transform="translate(0,-100)"><rect x="-60" y="-24" width="120" height="40" rx="12" fill="#ffd84a" stroke="${INK}" stroke-width="4"/><text y="4" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="22" fill="${INK}">${lang === "en" ? "NEXT" : "下一集"}</text></g>` : ""}
  </g>`;
}).join("");

const glowBar = (t: number, lang: Lang) => {
  if (t < 39) return "";
  const lit = litCount(t), gf = glowFactor(t), o = ease((t - 39) / 0.6);
  const pills = Array.from({ length: SECTIONS }, (_, k) => { const on = k < lit, fl = on ? Math.max(0, 1 - (t - ROUND_ENDS[k]) / 1.2) : 0;
    return `<rect x="${k * 30}" y="0" width="24" height="24" rx="7" fill="${on ? "#7ff6ff" : "#3d3766"}" opacity="${on ? Math.min(1, 0.35 + 0.65 * gf) : 0.85}" stroke="${on ? "#fff" : "#6b6290"}" stroke-width="${2 + 4 * fl}"/>`; }).join("");
  return `<g transform="translate(40,38)" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${SECTIONS * 30 + 150}" height="92" rx="22" fill="#241a4a" opacity=".82"/>
    <text x="0" y="16" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="22" fill="#cfc6ff">${lang === "en" ? "GLOW TRACK" : "夜光軌道"}</text>
    <g transform="translate(0,30)">${pills}</g><text x="${SECTIONS * 30 + 12}" y="52" font-family="${RND}" font-weight="900" font-size="30" fill="#fff">${lit}/${SECTIONS}</text></g>`;
};
const ringSVG = (t: number, lang: Lang) => {
  const b = breathAt(t); if (!b) return "";
  const c = COL[b.phase], r = 62, circ = 2 * Math.PI * r, remain = Math.max(1, Math.ceil(b.len * (1 - b.k) - 1e-6)), en = lang === "en";
  const pop = ease(((t - b.s0) / 0.35)), sc = 0.85 + 0.15 * pop;
  const round = en ? `RIDE ${b.j + 1} · ${b.n + 1}/4` : `第 ${b.j + 1} 趟 · ${b.n + 1}/4`;
  const segs: [string, number][] = [["in", IN], ["hold", HOLD], ["out", OUT]], Wd = 240, off = b.phase === "in" ? 0 : b.phase === "hold" ? IN : IN + HOLD, uu = (off + b.k * b.len) / 19;
  let x = 0;
  const bars = segs.map(([ph, d]) => { const w = (Wd * d) / 19, cur = ph === b.phase, s = `<rect x="${(x + 2).toFixed(1)}" y="0" width="${(w - 4).toFixed(1)}" height="24" rx="12" fill="${COL[ph]}" opacity="${cur ? 1 : 0.3}"/><text x="${(x + w / 2).toFixed(1)}" y="58" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${cur ? COL[ph] : "#b8b0c8"}">${d}</text>`; x += w; return s; }).join("");
  return `<g transform="translate(${W / 2},${VERT ? 300 : 150}) scale(${sc.toFixed(3)})"><circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
    <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * b.k).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text y="24" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="68" fill="${c}">${remain}</text>
    <text x="-110" y="20" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 48 : 64}" fill="#fff" stroke="${c}" stroke-width="10" paint-order="stroke">${en ? EN[b.phase] : ZH[b.phase]}</text>
    <text x="110" y="16" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${round}</text></g>
    <g transform="translate(${VERT ? W / 2 - Wd / 2 : 1630},${VERT ? 440 : 48})"><rect x="-20" y="-22" width="${Wd + 40}" height="132" rx="22" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>${bars}
    <circle cx="${(uu * Wd).toFixed(1)}" cy="12" r="15" fill="#fff" stroke="${c}" stroke-width="8"/><text x="${Wd / 2}" y="96" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="21" fill="${INK}">4 · 7 · 8 BREATH</text></g>`;
};
/** 餵海豹：一個 8 秒慢吐的條 */
const feedSVG = (t: number, lang: Lang) => {
  if (!between(t, FEED0 - 0.3, FEED1 + 0.6)) return "";
  const k = clamp((t - FEED0) / 8), o = ease((t - FEED0 + 0.3) / 0.3) * (1 - ease((t - FEED1) / 0.6)), remain = Math.max(1, Math.ceil(8 * (1 - k)));
  return `<g transform="translate(${W / 2},${VERT ? 300 : 150})" opacity="${o.toFixed(2)}"><rect x="-300" y="-40" width="600" height="80" rx="40" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <rect x="-280" y="-20" width="${(560 * (1 - k)).toFixed(1)}" height="40" rx="20" fill="${COL.out}"/>
    <text x="0" y="14" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="36" fill="${INK}">${lang === "en" ? "SLOW EXHALE" : "慢慢吐"} · ${remain}</text></g>`;
};
const hereSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number, lang: Lang) => {
  if (s.tag !== "here" || !s.spr) return "";
  const [x, y] = proj(s.spr.foot, cam), p = 0.5 + 0.5 * Math.sin(t * 6), o = ease((t - 44.5) / 0.4);
  return `<g opacity="${o.toFixed(2)}"><circle cx="${x}" cy="${y}" r="${30 + 26 * p}" fill="none" stroke="#ffd84a" stroke-width="6" opacity="${(1 - p).toFixed(2)}"/>
    <g transform="translate(${x + 40},${y - 120})"><rect x="0" y="-36" width="${lang === "en" ? 250 : 190}" height="58" rx="18" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>
    <text x="${lang === "en" ? 125 : 95}" y="5" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="30" fill="${INK}">${lang === "en" ? "YOU ARE HERE" : "你在這裡"}</text></g></g>`;
};

// ── 封面：左上品牌章、右上標題、下方大字（長片鉤子放封面）──
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["RIDE A COASTER", "FALL ASLEEP"] : ["坐雲霄飛車", "慢慢入睡"];
  const fs1 = en ? 96 : 150, cw = en ? fs1 * 0.64 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 4 → HOLD 7 → EXHALE 8　×12" : "吸 4 → 停 7 → 吐 8　點亮 12 段夜光軌道";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#ff5fa2"];
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140c32" stop-opacity=".75"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${HH}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1235,190)">
      <text x="6" y="6" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="${INK}">OCTOPUS</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" stroke="${INK}" stroke-width="7" paint-order="stroke">${"OCTOPUS".split("").map((ch, i) => `<tspan fill="${cols[i]}">${ch}</tspan>`).join("")}</text>
      <text x="6" y="116" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="${INK}">PARK</text>
      <text x="0" y="110" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="#ffd84a" stroke="${INK}" stroke-width="7" paint-order="stroke">PARK</text>
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">ROLLER COASTER · EP1</text></g>
    <g transform="translate(1150,520) rotate(-2)"><rect width="720" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="360" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="1010" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="${50 + w0}" y="${1010 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.out}"/>
      <text x="${50 + w0 + 30}" y="1010" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const Pill: React.FC<{ c: string; txt: string; o: number; lang: Lang; size?: number }> = ({ c, txt, o, lang, size = 46 }) => (
  <div style={{ opacity: o, transform: `translateX(${(1 - o) * 60}px)`, marginBottom: 22 }}>
    <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: c, border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: lang === "en" ? size * 0.8 : size, color: "#fff" }}>{txt}</span>
  </div>
);
const Cards: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  const en = lang === "en";
  const out: React.ReactNode[] = [];
  if (t < 13) { const u = ease(t / 0.8) * (1 - ease((t - 12) / 1));
    out.push(<div key="ti" style={{ position: "absolute", top: 60, width: W, textAlign: "center", opacity: u }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 110, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>OCTOPUS PARK</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 46, color: "#fff", WebkitTextStroke: `10px #ef5b6b`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP1 Roller Coaster · 4-7-8 Breathing Game" : "章魚樂園 EP1 雲霄飛車 · 4-7-8 呼吸練習電玩"}</div>
    </div>); }
  if (between(t, 39, 44.6)) { const u = ease((t - 39) / 0.5) * (1 - ease((t - 44) / 0.5));
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: 300, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Light up the whole Glow Track before closing" : "關門前，點亮整條夜光軌道"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#7ff6ff", marginTop: 10 }}>0 / 12 ✦ ✦ ✦</div>
    </div>); }
  if (between(t, 135.3, 165)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 164.3) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 1150, top: VERT ? 1180 : 250 }}>
      <Pill c={COL.in} txt={en ? "CLIMB → INHALE 4" : "爬坡 → 吸 4"} o={o(137)} lang={lang} />
      <Pill c={COL.hold} txt={en ? "TOP → HOLD 7" : "頂點 → 停 7"} o={o(139.5)} lang={lang} />
      <Pill c={COL.out} txt={en ? "DROP → EXHALE 8" : "衝下 → 吐 8"} o={o(142)} lang={lang} />
      <Pill c="#8a7fb8" txt={en ? "Can't hold? Just breathe normally." : "停不住 → 自然呼吸就好"} o={o(153.5)} lang={lang} size={36} />
    </div>); }
  for (const [a, msg] of [[241.3, en ? "RIDE 1 CLEAR · 4/12" : "第一趟完成 · 4/12"], [347.3, en ? "RIDE 2 CLEAR · 8/12" : "第二趟完成 · 8/12"], [453.5, en ? "GLOW TRACK COMPLETE!" : "夜光軌道 全部點亮！"]] as [number, string][]) {
    if (!between(t, a, a + 6)) continue; const u = ease((t - a) / 0.6) * (1 - ease((t - a - 5.2) / 0.8));
    out.push(<div key={msg} style={{ position: "absolute", top: 380, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 66 : 96, color: "#7ff6ff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{msg}</span></div>);
  }
  if (between(t, 252, 266) || between(t, 358, 372)) { const a = t < 300 ? 252 : 358, u = ease((t - a) / 0.6) * (1 - ease((t - a - 13) / 0.8));
    out.push(<div key="rest" style={{ position: "absolute", left: 60, top: 200, opacity: u }}><Pill c="#8a7fb8" txt={en ? "REST · breathe normally" : "休息 · 正常呼吸"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 504.5, 521)) { const u = ease((t - 504.5) / 0.5);
    out.push(<div key="sv" style={{ position: "absolute", right: 60, top: 60, opacity: u, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>); }
  return <>{out}</>;
};

export const Park01: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cc?: number[] }> = ({ lang, vert = false, noEnd = false, cover = false, cc }) => {
  if (cc) COVER_CAM = cc;
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1;
  const fr = useCurrentFrame(), t = cover ? COVER_T : fr / FPS;
  const s = cover ? rideShot(t, "cover", { state: "happy", pose: "idle", f: 0 }) : shotAt(t), cam = makeCam(s), sk = skyAt(t);
  const labO = s.tag === "labels" ? 1 - ease((t - 12) / 1) : s.tag === "stamp" ? ease((t - 505) / 0.6) : s.tag === "next" ? 1 - ease((t - 524) / 1.5) : 0;
  const svg = cover ? spriteSVG(s, cam) + coverSVG(lang) : spriteSVG(s, cam) + hereSVG(s, cam, t, lang) + (labO > 0.01 ? labelsSVG(cam, lang, labO, s.tag === "labels" ? "intro" : s.tag === "stamp" ? "stamp" : "next", t) : "")
    + (t < 461 ? glowBar(t, lang) : "") + ringSVG(t, lang) + feedSVG(t, lang);
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 39, 51], near: 0.05, far: 500 }}>
        <World t={t} s={s} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 524 && !noEnd ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 524) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park01" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
