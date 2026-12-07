// @ts-nocheck
// 章魚樂園 EP2 摩天輪（共振 5-5）長片 9:06。大綱 park/park02-大綱.md，台詞 levels/park02.json（gen_park02_lines.py）。
// 沿用 EP1：園區 park01world.ts、2.5D 做法（3D 園區＋2D 標準 Awaluz7 照 3D 位置投影）、鏡頭與介面寫法同 Park01.tsx。
// 本集新東西：
//   呼吸光：一道光繞摩天輪一圈＝一口氣（右邊往上＝吸 5、左邊往下＝吐 5），輪子本身慢慢轉。
//   念頭泡泡：繞著章魚頭轉；每吐完一口，一顆泡泡飄上天變成星星；24 顆連成「章魚座」。
//   反轉：第二趟卡在最高點（295–315），大泡泡「萬一明天搞砸了？」轉回來 → 照光繼續 5-5 → 變成最亮的星（眼睛）。
//   收尾：潮池海龜一直繞圈 → 餵牠時慢慢吐氣 → 停下來睡著。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park02.json";
import durs from "./park02.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { buildPark } from "./park01world";

let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", out: "#5b8cff" };
const ZH = { in: "吸", out: "吐" }, EN = { in: "INHALE", out: "EXHALE" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
const TR: number[] = V.trips, IN = 5, OUT = 5, RL = 10, NB = 8, TOTAL = V.total, NSTAR = 24;
export const park02Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const between = (t: number, a: number, b: number) => t >= a && t < b;

// ── 世界：EP1 園區＋本集加的東西（主角車廂放大、每顆燈泡獨立材質、海龜）──
const C = v3(-3, 6.6, -10.5), R = 5.2, A0 = 0.13, CAB_DY = -0.95;
let WORLD: any = null;
const world = () => {
  if (WORLD) return WORLD;
  const w = buildPark();
  const cabs = w.ferris.children.filter((c) => c.userData.cab);
  // 主角車廂改成開口的碗形（章魚坐在碗口，看得到上半身）
  cabs[0].children.slice(1).forEach((c) => (c.visible = false));
  const bowlM = new THREE.MeshStandardMaterial({ color: 0xff8fb1, roughness: 0.3, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.66, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bowlM); bowl.position.set(0, CAB_DY, 0); bowl.castShadow = true; cabs[0].add(bowl);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); lip.rotation.x = Math.PI / 2; lip.position.set(0, CAB_DY, 0); cabs[0].add(lip);
  const hang = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 6, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xffffff })); hang.position.set(0, CAB_DY, 0); cabs[0].add(hang);
  const bulbs = [];
  w.ferris.children.forEach((c) => { if (c.isMesh && c.material === w.ferrisBulbs) { c.material = w.ferrisBulbs.clone(); bulbs.push({ m: c.material, a: Math.atan2(c.position.y, c.position.x) }); } });
  // 海龜（潮池）
  const turtle = new THREE.Group(); w.g.add(turtle);
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, flatShading: true });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3f8f55)); shell.scale.y = 0.6; shell.castShadow = true; turtle.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 20), mat(0xc9b26a)); rim.rotation.x = Math.PI / 2; turtle.add(rim);
  const head = new THREE.Group(); head.position.set(0.5, 0.06, 0); turtle.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(0x9fd27a)); head.add(hd);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), mat(0x222222)); e.position.set(0.1, 0.05, s * 0.07); head.add(e); }
  const flips = [];
  for (const [x, z] of [[0.25, 0.38], [0.25, -0.38], [-0.28, 0.32], [-0.28, -0.32]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0x9fd27a)); f.scale.set(1.4, 0.3, 0.7); f.position.set(x, 0.0, z); turtle.add(f); flips.push(f); }
  turtle.scale.setScalar(1.7);
  // EP1 潮池裡的綠色圓頂石（像海龜）收起來，免得跟真海龜搞混
  w.g.traverse((o) => { if (o.isMesh && o !== shell && o.position.distanceTo(v3(13.2, 0.1, 10.6)) < 3 && o.material?.color && [0x4fa36a, 0x8fcf6a].includes(o.material.color.getHex())) o.visible = false; });
  // 殼上的花紋（淺色六角片）
  for (const [x, z, r] of [[0, 0, 0.13], [0.2, 0.12, 0.09], [0.2, -0.12, 0.09], [-0.2, 0.12, 0.09], [-0.2, -0.12, 0.09]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.02, 6), mat(0x8fd47a)); p.position.set(x, 0.24 - Math.hypot(x, z) * 0.35, z); p.rotation.set(z * 1.6, 0, -x * 1.6); turtle.add(p); }
  WORLD = { ...w, cab: cabs[0], bulbs, turtle, turtleHead: head, flips };
  return WORLD;
};

// ── 呼吸時鐘（5-5，三趟各 8 口）──
type B = { phase: "in" | "out"; k: number; j: number; n: number; idx: number; s0: number; len: number };
const breathAt = (t: number): B | null => {
  for (let j = 0; j < 3; j++) {
    const w = t - TR[j];
    if (w < 0 || w >= NB * RL) continue;
    const n = Math.floor(w / RL), x = w - n * RL, s = TR[j] + n * RL;
    return x < IN ? { phase: "in", k: x / IN, j, n, idx: j * NB + n, s0: s, len: IN } : { phase: "out", k: (x - IN) / OUT, j, n, idx: j * NB + n, s0: s + IN, len: OUT };
  }
  return null;
};
const RS = TR.flatMap((s) => Array.from({ length: NB }, (_, k) => s + k * RL)); // 24 口起點
const released = (t: number) => RS.filter((s) => t >= s + RL).length;          // 已送上天幾顆
/** 呼吸光的角度（世界座標，0＝右、π/2＝頂）：吸＝右邊往上、吐＝左邊往下；教學段 140–160 示範兩圈 */
const lightAt = (t: number): { ang: number; ph: "in" | "out" } | null => {
  const b = breathAt(t);
  if (b) return { ang: -Math.PI / 2 + (b.phase === "in" ? b.k : 1 + b.k) * Math.PI, ph: b.phase };
  if (between(t, 140, 160)) { const x = (t - 140) % RL; return { ang: -Math.PI / 2 + (x / 5) * Math.PI, ph: x < 5 ? "in" : "out" }; }
  return null;
};

// ── 摩天輪：主角車廂的角度 φ(t)（−π/2＝最下面上車處）──
const BOT = -Math.PI / 2, P2 = Math.PI * 2;
const PHI: [number, number][] = [
  [0, BOT - 1.4], [86, BOT], [91, BOT],                       // 走路時慢慢轉、上車
  [160, BOT + P2], [165, BOT + P2],                           // 第一次亂坐＋教學：轉一圈回到最下面
  [245, BOT + 2 * P2],                                        // 第一趟：一圈
  [275, BOT + 2 * P2 + Math.PI / 2],                          // 休息：轉到右邊
  [295, BOT + 2 * P2 + Math.PI], [315, BOT + 2 * P2 + Math.PI], // 第二趟：到頂 → 卡住 20 秒
  [363, BOT + 3 * P2 + Math.PI], [385, BOT + 3 * P2 + Math.PI], // 重新開動 → 再到頂（休息從最上面看）
  [465, BOT + 4 * P2 + Math.PI], [476, BOT + 4 * P2 + 2 * Math.PI], // 第三趟一圈 → 下來
];
const phiAt = (t: number) => {
  let i = 0; while (i < PHI.length - 2 && t >= PHI[i + 1][0]) i++;
  const a = PHI[i], b = PHI[i + 1]; if (t >= b[0]) return b[1];
  const u = clamp((t - a[0]) / (b[0] - a[0])), sm = b[1] === a[1] ? 0 : u;   // 等速，開動和停下時兩秒緩衝
  const d = b[0] - a[0], e = Math.min(2, d / 3) / d;
  const eu = u < e ? (u * u) / (2 * e) / (1 - e) : u > 1 - e ? 1 - ((1 - u) * (1 - u)) / (2 * e) / (1 - e) : (u - e / 2) / (1 - e);
  return lerp(a[1], b[1], sm ? eu : 0);
};
const wheelRot = (t: number) => phiAt(t) - A0;
const cabBody = (t: number) => { const p = phiAt(t); return C.clone().add(v3(R * Math.cos(p), R * Math.sin(p) + CAB_DY, 0)); };
const rock = (t: number) => (between(t, 96, 114) ? 0.16 * Math.sin(t * 6.5) * ease((t - 96) / 2) * (1 - ease((t - 112) / 2)) : 0) + (between(t, 295, 305) ? 0.05 * Math.sin(t * 9) : 0);

// ── 走路路線 ──
type Walk = { pts: [number, number][]; keys: [number, number][] };
const mkWalk = (pts: [number, number][], times: [number, number | "end"][]): Walk => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, keys: times.map(([t, s]) => [t, s === "end" ? L[L.length - 1] : s]) as [number, number][] };
};
const walkAt = (w: Walk, s: number) => {
  const p = w.pts; let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (s <= acc + d || i === p.length - 1) { const u = Math.min(1, (s - acc) / d); return v3(lerp(p[i - 1][0], p[i][0], u), 0, lerp(p[i - 1][1], p[i][1], u)); }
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
// 去程：大門 → 噴水池左邊 → 往北到摩天輪
const WALK1 = mkWalk([[0, 18.9], [0, 17], [0, 10.4], [-2.9, 8.0], [-3.1, 7.6], [-4.2, 4.3], [-3.2, 1.5], [-3, -4.6], [-3, -7.4]],
  [[30, 1.9], [35, 1.9], [44, 8.5], [51, 12.2], [52, 12.6], [57.5, 12.6], [62, 16.1], [74, "end"]]);
// 回程：（剪接）從東邊步道 → 潮池
const FOOT_FEED = v3(11.6, 0, 13.1);
const WALK2 = mkWalk([[9.6, -0.6], [6.4, 1.7], [4.2, 4.3], [3.6, 6.3], [4.2, 8.1], [7.6, 10.4], [9.4, 11.6], [11.6, 13.1]], [[476, 0], [492, "end"]]);
const TURN = [[31, 35], [52.2, 57.5]];

// ── 天色：黃昏 → 晚霞 → 深夜 ──
const SKY: [number, string, string, number, number, string, number][] = [
  [0, "#ffb36b", "#ffe6b8", 2.0, 1.15, "#ffc58a", 20],
  [120, "#ff9a7a", "#ffd0a0", 1.7, 1.05, "#ffab7a", 14],
  [200, "#ff7f7a", "#ffc890", 1.5, 0.95, "#ff9a6a", 10],
  [262, "#5b4ab8", "#ff9db0", 0.7, 0.62, "#ff8fa8", 6],
  [325, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
  [999, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
];
const skyAt = (t: number) => {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString();
  return { top: c(a[1], b[1]), bot: c(a[2], b[2]), sun: lerp(a[3], b[3], u), hemi: lerp(a[4], b[4], u), sunC: c(a[5], b[5]), sunY: lerp(a[6], b[6], u) };
};
const night = (t: number) => ease((t - 240) / 75);

// ── 章魚座：24 顆星（3D，摩天輪正上方的天空）＋連線 ──
const SKYC = v3(-15, 26, -34), SS = 2.4;   // 摩天輪左上方的空天空（不壓在輪子上）
const STARS: [number, number][] = (() => {
  const arc = Array.from({ length: 11 }, (_, i) => { const a = (-20 + i * 22) * Math.PI / 180; return [Math.cos(a) * 3, 2.6 + Math.sin(a) * 3] as [number, number]; });
  const xs = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5], ten = xs.flatMap((x) => [[x * 1.15, 0.6], [x * 1.55 + (x < 0 ? -0.4 : 0.4), -1.3]] as [number, number][]);
  const eye: [number, number] = [-1.0, 3.3];
  return [...arc, ten[0], ten[1], ten[2], eye, ...ten.slice(3)];   // 第 15 顆（index 14）＝眼睛＝反轉那顆大泡泡
})();
const BIG = 14;
const starW = (i: number) => SKYC.clone().add(v3(STARS[i][0] * SS, STARS[i][1] * SS, 0));
const ARC_LINES: [number, number][] = [...Array.from({ length: 10 }, (_, i) => [i, i + 1] as [number, number]), [0, 10]];   // 頭的弧線＋底邊
// 觸手的星星編號：t0=(11,12) t1=(13,15) t2..t5=(16,17)(18,19)(20,21)(22,23)
const TENT: [number, number][] = [[11, 12], [13, 15], [16, 17], [18, 19], [20, 21], [22, 23]];

// ── 念頭泡泡（繞章魚的頭）──
const THOUGHTS = { zh: ["報告", "說錯話？", "信沒回", "帳單", "明天", "鬧鐘", "那件事", "等一下", "考試", "群組", "還沒做"], en: ["report", "wrong words?", "emails", "bills", "tomorrow", "alarm", "that thing", "later", "exam", "group chat", "to-do"] };
const bubbleCount = (t: number) => {
  if (t < 96.8) return 6; if (t < 101.8) return 7; if (t < 107) return 8; if (t < 165) return 11;
  return Math.min(8, NSTAR - released(t));
};
const spinW = (t: number) => t < 96 ? 0.6 : t < 114 ? lerp(0.9, 3.2, ease((t - 96) / 16)) : t < 140 ? lerp(3.2, 0.6, ease((t - 114) / 14)) : t < 165 ? 0.6 : lerp(0.55, 0.22, clamp((t - 165) / 300));
let SPIN_CACHE: number[] = [];
const spinAng = (t: number) => { // 角速度積分（每 0.1 秒一格，第一次用時算好）
  if (!SPIN_CACHE.length) { let a = 0; for (let i = 0; i <= TOTAL * 10 + 10; i++) { SPIN_CACHE.push(a); a += spinW(i / 10) * 0.1; } }
  const i = Math.min(SPIN_CACHE.length - 2, Math.floor(t * 10)), u = t * 10 - i; return lerp(SPIN_CACHE[i], SPIN_CACHE[i + 1], u);
};
const BIGB0 = 296.5, BIGB1 = 320, BIGB2 = 325;  // 大泡泡：出現 → 開始飛 → 變成星星

// ── 鏡頭 ──
type Spr = { foot: THREE.Vector3; H: number; o: any; bub?: boolean } | null;
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; spr: Spr; tag?: string };
const PANO = { pos: v3(0, 39, 51), look: v3(0, 0.5, -2.5), fov: 36 };
const pano = (spr: Spr = null): Shot => ({ pos: PANO.pos.clone(), look: PANO.look.clone(), fov: PANO.fov, spr });
const mixShot = (a: Shot, b: Shot, u: number): Shot => ({ pos: a.pos.clone().lerp(b.pos, u), look: a.look.clone().lerp(b.look, u), fov: lerp(a.fov, b.fov, u), spr: u < 0.5 ? a.spr : b.spr });

const walkShot = (wk: Walk, t: number, turn: boolean): Shot => {
  const s = walkS(wk, t), foot = walkAt(wk, s), mv = moving(wk, t), T = t;
  let dir = foot.clone().sub(walkAt(wk, Math.max(0, s - 2)));
  if (dir.length() < 0.3) dir = walkAt(wk, 0.5).sub(walkAt(wk, 0));
  dir.y = 0; dir.normalize();
  const back = foot.clone().addScaledVector(dir, -1.7), ahead = foot.clone().addScaledVector(dir, 2.8);
  const bob = mv ? Math.abs(Math.sin(T * Math.PI * 2.2)) * 0.06 : 0;
  const pose = mv ? aw.tween("idle", "crouch", 0.5 + 0.5 * Math.cos(T * Math.PI * 4.4)) : "idle";
  const o = turn ? { state: "rest", pose: "idle", f: T * 30 } : { state: "rest", pose, f: T * 30, lively: 1.5, view: "back" };
  return { pos: back.add(v3(0, 0.6, 0)), look: ahead.add(v3(0, 0.8, 0)), fov: 50, spr: { foot: foot.add(v3(0, bob, 0)), H: 0.75, o, bub: true } };
};
/** 坐在車廂裡的機位 */
const cabFoot = (t: number) => cabBody(t).add(v3(0, -0.02, 0.12));
const cabShot = (t: number, kind: "front" | "close" | "up" | "wide" | "out" | "sky", o: any, push = 0): Shot => {
  const b = cabBody(t), foot = cabFoot(t), spr = { foot, H: 0.75, o, bub: true };
  if (kind === "front") return { pos: b.clone().add(v3(0.35, 0.55, 2.9 - push)), look: b.clone().add(v3(0, 0.4, 0)), fov: 50, spr };
  if (kind === "close") return { pos: b.clone().add(v3(-0.55, 0.5, 2.15 - push)), look: b.clone().add(v3(0, 0.42, 0)), fov: 48, spr };
  if (kind === "up") return { pos: b.clone().add(v3(2.2, -1.5, 2.6)), look: b.clone().add(v3(-0.5, 1.2, 0)), fov: 55, spr };
  if (kind === "wide") return { pos: C.clone().add(v3(0.5 + push, -3.2, 15.5)), look: C.clone().add(v3(0, -0.2, 0)), fov: 52, spr: { ...spr, H: 0.75 } };
  if (kind === "sky") return { pos: C.clone().add(v3(7.5, -5.4, 13)), look: C.clone().add(v3(-1, 7.5, -12)), fov: 56, spr };
  return { pos: b.clone().add(v3(0.3, 1.5, -2.0)), look: b.clone().add(v3(0, -3.5, 9)), fov: 58, spr: { foot, H: 0.75, o: { ...o, view: "back" }, bub: true } };  // out：從背後看出去
};
const breathFace = (b: B, t: number) => {
  const f = t * 30;
  if (b.phase === "in") return { state: "in", pose: aw.tween("idle", "stretch", ease(b.k)), fill: 0.3 + 0.7 * ease(b.k), f };
  return { state: "out", pose: aw.tween("stretch", "idle", ease(b.k)), fill: 1 - 0.75 * ease(b.k), lively: 1.4, f };
};

const shotAt = (t: number): Shot => {
  const f = t * 30;
  // 開場：大門前，章魚背影頭上泡泡一直繞 → 回頭 → 拉到全景（雲霄飛車已蓋章、摩天輪＝今天）→ 飛向摩天輪 → 降到章魚背後
  if (t < 9) { const foot = v3(0, 0, 15.6), turn = t > 3.2, o = turn ? { state: "rest", pose: "idle", f } : { state: "rest", pose: "idle", view: "back", f };
    return { pos: v3(0.35, 1.05, 17.9 - t * 0.05), look: v3(0, 1.0, 14.8), fov: 46, spr: { foot, H: 0.75, o, bub: true } }; }
  if (t < 14) { const u = ease((t - 9) / 5), a: Shot = { pos: v3(0.35, 1.05, 17.45), look: v3(0, 1.0, 14.8), fov: 46, spr: null }; const s = mixShot(a, pano(), u); return { ...s, tag: "labels" }; }
  if (t < 22) { const u = ease((t - 14) / 8); return { pos: PANO.pos.clone().lerp(v3(4, 7.5, 6), u), look: PANO.look.clone().lerp(C.clone(), u), fov: lerp(36, 48, u), spr: null, tag: t < 15 ? "labels" : undefined }; }
  if (t < 30) { const u = ease((t - 22) / 8), w = walkShot(WALK1, 30, false); return { pos: v3(4, 7.5, 6).lerp(w.pos, u), look: C.clone().lerp(w.look, u), fov: lerp(48, 50, u), spr: t > 25 ? w.spr : null }; }
  // 走進園區（地圖：你在這裡）
  if (between(t, 44.5, 51)) { const w = walkShot(WALK1, t, false); return { ...pano({ ...w.spr, H: 2.6, o: { ...w.spr.o, view: "front", state: "happy" }, bub: false }), tag: "here" }; }
  if (t < 74) return walkShot(WALK1, t, TURN.some(([a, b]) => t >= a && t < b));
  // 抬頭看摩天輪 → 上車
  if (t < 86) { const foot = walkAt(WALK1, 99), hop = between(t, 74, 75.2) ? Math.sin(Math.PI * (t - 74) / 1.2) * 0.35 : 0;
    return { pos: foot.clone().add(v3(1.3, 0.7, 3.0)), look: foot.clone().add(v3(0, 0.9, -2)).lerp(C, ease((t - 76) / 8) * 0.85), fov: 54, spr: { foot: foot.clone().add(v3(0, hop, 0)), H: 0.75, o: { state: "happy", view: "back", pose: hop > 0 ? "jump" : "idle", f }, bub: true } }; }
  if (t < 91) return cabShot(t, "front", { state: "happy", pose: "sit", f }, -0.6);
  // 第一次亂坐：對泡泡大喊 → 越來越多、越轉越快
  if (t < 107) return cabShot(t, between(t, 101, 104) ? "close" : "front", { state: between(t, 96.5, 99) || between(t, 101.5, 104) ? "shock" : "in", pose: between(t, 96.5, 99) || between(t, 101.5, 104) ? "stretch" : "sit", fill: 1, lively: 2.2, f }, (t - 91) * 0.04);
  if (t < 114) return cabShot(t, "wide", { state: "shock", pose: "sit", f }, 0);
  if (t < 135) return cabShot(t, t < 119 ? "up" : "front", { state: t < 119 ? "shock" : t < 126 ? "rest" : "hold", pose: "sit", f, lively: t < 119 ? 2 : 1 }, t < 119 ? 0 : (t - 119) * 0.04);
  // 教學：全景看光繞輪子
  if (t < 160) return cabShot(t, "wide", { state: t < 147 ? "happy" : "rest", pose: "sit", f }, -1 + (t - 135) * 0.04);
  if (t < 165) return cabShot(t, "front", { state: "happy", pose: "sit", f });
  const b = breathAt(t);
  if (!b) {
    if (between(t, 245, 256)) return cabShot(t, "sky", { state: "happy", pose: "sit", f });
    if (t < 275) return cabShot(t, "front", { state: "rest", pose: "sit", f }, 0.3);
    if (between(t, 355, 362)) return cabShot(t, "wide", { state: "rest", pose: "sit", f });
    if (t < 385) return cabShot(t, "out", { state: "rest", pose: "sit", f });
    if (t < 476) { const u = ease((t - 465) / 6); return { pos: v3(-3.5, lerp(1.6, 3.5, u), lerp(9.0, 2.0, u)), look: SKYC.clone().add(v3(0, lerp(1.0, 3.5, u), 0)), fov: lerp(64, 50, u), spr: null }; }
    return endShot(t);
  }
  const o = breathFace(b, t);
  // 反轉：卡在最高點，大泡泡回來
  if (between(t, 295, 315)) {
    const panic = t < 305;
    const oo = panic ? { state: "shock", pose: aw.tween("idle", "stretch", 0.5 + 0.5 * Math.sin(t * 9)), fill: 0.6 + 0.3 * Math.sin(t * 9), lively: 2.5, f } : o;
    return t < 300 ? cabShot(t, "wide", oo, 4) : cabShot(t, panic ? "close" : "front", oo, panic ? 0.2 : 0);
  }
  // 一般：每口氣換機位，同一機位不連三次
  const m = (b.idx + b.j) % 4;
  if (b.j === 2 && b.n >= 4) return cabShot(t, b.n % 2 ? "sky" : "front", o, b.k * 0.2);
  if (m === 0) return cabShot(t, "front", o, (b.phase === "in" ? b.k : 1 + b.k) * 0.15);
  if (m === 1) return cabShot(t, "wide", o, 0);
  if (m === 2) return cabShot(t, b.phase === "in" ? "up" : "front", o);
  return cabShot(t, b.phase === "in" ? "close" : "sky", o);
};
// 收尾：走到潮池 → 餵海龜慢吐 → 拉回全景（摩天輪蓋章）→ 推向旋轉木馬（下一集）
const FEED0 = 495, FEED1 = 505;
const feedCam = { pos: v3(13.2, 1.7, 15.2), look: v3(12.3, 0.35, 11.2) };
const turtleAt = (t: number) => {   // 繞圈游 → 越游越慢 → 停
  const sp = t < 497 ? 0.9 : t < 506 ? lerp(0.9, 0, ease((t - 497) / 9)) : 0;
  let a = 0; const t0 = 470; // 用解析式：速度在 497–506 線性降到 0
  if (t < 497) a = (t - t0) * 0.9; else if (t < 506) a = 27 * 0.9 + 0.9 * (t - 497) - 0.9 * (t - 497) ** 2 / 18; else a = 27 * 0.9 + 0.9 * 4.5;
  return { pos: v3(12.6 + Math.cos(a) * 1.4, 0.12, 10.7 + Math.sin(a) * 0.85), dir: a + Math.PI / 2, sp };
};
const endShot = (t: number): Shot => {
  const f = t * 30;
  if (t < 492) return walkShot(WALK2, t, false);
  const foot = FOOT_FEED.clone();
  const feedO = between(t, FEED0, FEED1) ? { ...(((t - FEED0) % 10) < 5 ? { state: "in", fill: 0.3 + 0.7 * ease(((t - FEED0) % 10) / 5) } : { state: "out", fill: 1 - 0.75 * ease((((t - FEED0) % 10) - 5) / 5) }), pose: aw.tween("idle", "push", ease(((t - FEED0) % 5) / 1.2)), f, lively: 1.3 }
    : t < FEED0 ? { state: "happy", pose: "idle", f } : { state: t < 507 ? "happy" : "rest", pose: t < 507 ? "wave" : "sit", f };
  const feed: Shot = { pos: feedCam.pos.clone(), look: feedCam.look.clone(), fov: 50, spr: { foot, H: 0.75, o: feedO, bub: false } };
  if (t < 516) return feed;
  if (t < 521) { const u = ease((t - 516) / 5), s = mixShot(feed, pano(), u); return { ...s, spr: u < 0.35 ? feed.spr : null }; }
  if (t < 524) return { ...pano(), tag: "stamp" };
  const u = ease((t - 524) / 10); return { pos: PANO.pos.clone().lerp(v3(-6.5, 6.5, 17.5), u), look: PANO.look.clone().lerp(v3(-9.5, 2.2, 7.6), u), fov: lerp(36, 48, u), spr: null, tag: "next" };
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
  w.starMat.opacity = ease((t - 290) / 30) * 0.8;
  w.lampMat.emissiveIntensity = 2.2 * ease((t - 230) / 30);
  // 雲霄飛車：夜光軌道昨天已全亮（EP1 完成），車停在站
  w.glow.forEach((m) => { m.emissiveIntensity = 1.4 * ease((t - 250) / 40); m.color.set("#e8fdff"); });
  // 摩天輪＋呼吸光
  const th = wheelRot(t); w.ferris.rotation.z = th;
  w.ferris.children.forEach((c) => { if (c.userData.cab) c.rotation.z = -th + (c === w.cab ? rock(t) : 0); });
  const L = lightAt(t), base = 0.25 + 0.9 * ease((t - 200) / 60);
  w.bulbs.forEach(({ m, a }) => {
    let e = base, col = "#ffd36b";
    if (L) {
      let d = L.ang - (a + th); d = Math.atan2(Math.sin(d), Math.cos(d));        // 光在燈泡前面多少（>0＝燈泡在光後面＝尾巴）
      const head = Math.exp(-(d * d) / 0.012), tail = d > 0 && d < 1.2 ? (1 - d / 1.2) ** 2 : 0;
      e = base + 5.5 * head + 2.4 * tail; col = L.ph === "in" ? (head + tail > 0.05 ? COL.in : "#ffd36b") : (head + tail > 0.05 ? COL.out : "#ffd36b");
    }
    m.emissiveIntensity = e; m.emissive.set(col);
  });
  w.carousel.rotation.y = t * 0.35; w.pirate.rotation.z = 0.42 * Math.sin(t * 0.9);
  w.drops.forEach((d) => { const { a, i } = d.userData, q = ((i / 9 + t * 0.6) % 1), r = 0.6 + q * 1.3; d.position.set(Math.cos(a) * r, 2.0 + q * 1.6 - q * q * 2.6, 5 + Math.sin(a) * r); });
  w.guests.forEach((g) => { g.visible = g.userData.leave > 0.75 * nf && g.position.distanceTo(s.pos) > 3.2; });
  w.car.position.set(0, -50, 0);   // 本集雲霄飛車不動，車廂收起來（避免卡在奇怪位置）
  // 海龜＋海豹（海豹睡在旁邊）
  const tu = turtleAt(t); w.turtle.position.copy(tu.pos); w.turtle.rotation.y = -tu.dir;
  const sleepy = ease((t - 506) / 2.5);
  w.flips.forEach((fl, i) => { fl.rotation.y = (i % 2 ? 1 : -1) * 0.5 * Math.sin(t * 5 + i) * tu.sp; });
  w.turtleHead.position.set(0.5 - 0.18 * sleepy, 0.06 - 0.08 * sleepy, 0); w.turtleHead.rotation.z = -0.4 * sleepy;
  w.seals.forEach((s2, i) => { s2.hd.rotation.z = -0.45 + 0.05 * Math.sin(t * 0.7 + i); });
  w.fish.forEach((fi) => { const { x, z, ph } = fi.userData; fi.position.set(x + 0.3 * Math.sin(t * 0.8 + ph), 0.15, z + 0.2 * Math.cos(t * 0.8 + ph)); fi.rotation.y = -t * 0.8 - ph; });
  const throwK = [FEED0 + 1.0, FEED0 + 6.0].map((a) => (t - a) / 1.1).find((k) => k >= 0 && k < 1);
  w.feed.visible = throwK !== undefined;
  if (throwK !== undefined) { const a = FOOT_FEED.clone().add(v3(0.3, 0.9, -0.2)), bb = tu.pos.clone().add(v3(0.3, 0.3, 0)), p = a.clone().lerp(bb, throwK); p.y += Math.sin(Math.PI * throwK) * 0.8; w.feed.position.copy(p); w.feed.rotation.z = t * 9; }
  return <primitive object={w.g} />;
};

// ── 2D：角色＋泡泡 ──
let LANG: Lang = "zh";
const bubbleSVG = (t: number, front: boolean) => {
  const n = bubbleCount(t), ang = spinAng(t), txt = THOUGHTS[LANG], out: string[] = [];
  // 正在飛走的那顆（吐氣中）從環上脫離 → 由 flyingSVG 畫
  const b = breathAt(t), leaving = b && b.phase === "out" && b.idx !== BIG ? 1 : 0;
  const shown = Math.max(0, n - leaving);
  for (let i = 0; i < shown; i++) {
    const a = ang + (i / Math.max(n, 1)) * Math.PI * 2, s = Math.sin(a);
    if ((s > 0) !== front) continue;
    const x = Math.cos(a) * 560, y = -300 + s * 120, sc = 0.85 + 0.2 * s;
    const label = txt[(i + released(t)) % txt.length];
    out.push(`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(0.75 + 0.25 * s).toFixed(2)}">
      <ellipse rx="${70 + label.length * (LANG === "en" ? 15 : 28)}" ry="68" fill="#ffffff" fill-opacity=".9" stroke="#9a8cd8" stroke-width="7"/>
      <text y="16" text-anchor="middle" font-family="${LANG === "en" ? RND : SANS}" font-weight="800" font-size="${LANG === "en" ? 40 : 48}" fill="#5a4a9a">${label}</text></g>`);
  }
  // 反轉的大泡泡：轉得飛快、慢慢變小
  if (front && between(t, BIGB0, BIGB1)) {
    const app = ease((t - BIGB0) / 0.8), shrink = 1 - 0.55 * ease((t - 305) / 15), a = t * (t < 305 ? 6 : lerp(6, 1.2, ease((t - 305) / 8)));
    const x = Math.cos(a) * 300, y = -560 + Math.sin(a) * 60, label = LANG === "en" ? "What if I mess up tomorrow?" : "萬一明天搞砸了？";
    out.push(`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${(app * shrink * 1.25).toFixed(2)})">
      <ellipse rx="${LANG === "en" ? 300 : 230}" ry="80" fill="#fff4f4" stroke="#ef5b6b" stroke-width="8"/>
      <text y="14" text-anchor="middle" font-family="${LANG === "en" ? RND : SANS}" font-weight="900" font-size="${LANG === "en" ? 36 : 44}" fill="#c2384a">${label}</text></g>`);
  }
  return out.join("");
};
const spriteXf = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return null;
  const { foot, H } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return null;
  return { sx: ((a.x + 1) / 2) * W, sy: ((1 - a.y) / 2) * HH, k: Math.abs(((b.y - a.y) / 2) * HH) / 760 };
};
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const x = spriteXf(s, cam); if (!x) return "";
  const o = s.spr.o, bub = s.spr.bub && t < 476;
  return `<g transform="translate(${x.sx.toFixed(1)},${x.sy.toFixed(1)}) scale(${x.k.toFixed(4)}) translate(0,-430)">${bub ? bubbleSVG(t, false) : ""}${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o)}${bub ? bubbleSVG(t, true) : ""}</g>`;
};
const fxSVG = (o: any) => {
  const t = (o.f || 0) / 30;
  if (o.state === "out") return [0, 1, 2, 3].map((i) => { const u = (t * 1.1 + i * 0.25) % 1; return `<circle cx="${-120 - u * 220}" cy="${-150 - u * 80 + Math.sin(i * 2 + t * 3) * 20}" r="${24 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.state === "in" && o.view !== "back") return [0, 1, 2].map((i) => { const u = (t * 0.9 + i * 0.33) % 1; return `<path transform="translate(${300 - u * 250 + i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  return "";
};
const proj = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };

// ── 2D：星星＋章魚座連線＋飛走的泡泡 ──
const starsSVG = (t: number, s: Shot, cam: THREE.PerspectiveCamera) => {
  const rel = released(t), out: string[] = [];
  const done = ease((t - 465) / 3.5);
  const P = STARS.map((_, i) => proj(starW(i), cam));
  if (done > 0) for (const [a, b] of [...ARC_LINES, ...TENT]) {
    if (P[a][2] > 1 || P[b][2] > 1) continue;
    out.push(`<line x1="${P[a][0].toFixed(0)}" y1="${P[a][1].toFixed(0)}" x2="${P[b][0].toFixed(0)}" y2="${P[b][1].toFixed(0)}" stroke="#bfe9ff" stroke-width="5" stroke-dasharray="${(done * 400).toFixed(0)} 400" opacity="${(0.8 * done).toFixed(2)}"/>`);
  }
  for (let i = 0; i < NSTAR; i++) {
    const [x, y, z] = P[i]; if (z > 1 || i >= rel) continue;
    const born = RS[i] + RL, fl = Math.max(0, 1 - (t - born) / 1.4), big = i === BIG ? 1.8 : 1, tw = 0.85 + 0.15 * Math.sin(t * 2.3 + i * 1.7);
    const r = (14 + 26 * fl) * big * tw;
    out.push(`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><circle r="${(r * 2.2).toFixed(1)}" fill="#fff6c8" opacity="${(0.18 + 0.3 * fl).toFixed(2)}"/>
      <path transform="scale(${(r / 20).toFixed(2)})" d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5 Z" fill="#fff8d0"/></g>`);
  }
  // 吐氣中：一顆泡泡從章魚頭上飛向它的星星
  const b = breathAt(t), xf = spriteXf(s, cam);
  if (b && b.phase === "out") {
    const i = b.idx, k = ease(b.k), [tx, ty, tz] = P[i];
    const sx = xf ? xf.sx : W / 2, sy = xf ? xf.sy - 700 * xf.k : HH / 2;
    const ex = tz <= 1 ? tx : sx + 200, ey = tz <= 1 ? ty : -120;
    const x = lerp(sx, ex, k) + Math.sin(k * 6) * 30 * (1 - k), y = lerp(sy, ey, k), sc = (i === BIG ? 1.6 : 1) * (1 - 0.7 * k) * (xf ? Math.max(0.5, Math.min(1.4, xf.k * 2.2)) : 1);
    out.push(`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(1 - 0.4 * k).toFixed(2)}"><circle r="46" fill="#ffffff" fill-opacity=".85" stroke="${i === BIG ? "#ef5b6b" : "#9a8cd8"}" stroke-width="5"/><circle r="${(46 * k).toFixed(0)}" fill="#fff6c8" opacity="${k.toFixed(2)}"/></g>`);
  }
  return out.join("");
};

/** 呼吸光（2D 疊在輪框上，一定看得到）：亮點＋拖尾 */
const lightSVG = (t: number, cam: THREE.PerspectiveCamera) => {
  const L = lightAt(t); if (!L) return "";
  const c = COL[L.ph], out: string[] = [];
  const at = (ang: number) => { const p = C.clone().add(v3(R * Math.cos(ang), R * Math.sin(ang), 0.6)); const [x, y, z] = proj(p, cam), [, y2] = proj(p.clone().add(v3(0, 0.35, 0)), cam); return { x, y, z, r: Math.abs(y2 - y) }; };
  for (let i = 18; i >= 0; i--) {
    const q = at(L.ang - i * 0.07); if (q.z > 1 || q.r < 0.5) continue;
    const u = 1 - i / 18, r = Math.min(16, Math.max(4, q.r)) * (0.5 + 0.9 * u);
    out.push(`<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${(0.15 + 0.6 * u * u).toFixed(2)}"/>`);
  }
  const h = at(L.ang); if (h.z <= 1) { const r = Math.min(22, Math.max(7, h.r * 1.6)); out.push(`<circle cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="${(r * 2.2).toFixed(1)}" fill="${c}" opacity=".25"/><circle cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffffff" stroke="${c}" stroke-width="${(r * 0.35).toFixed(1)}"/>`); }
  return out.join("");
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
/** cleared：已蓋章的設施；hi：發亮的那個（今天／下一集） */
const labelsSVG = (cam: THREE.PerspectiveCamera, lang: Lang, o: number, mode: "intro" | "stamp" | "next", t: number) => LABELS.map(([ch, en, zh, br, c, p], i) => {
  const [x, y, z] = proj(v3(p[0], p[1], p[2]), cam); if (z > 1) return "";
  const u = mode === "intro" ? ease((t - 9.6 - i * 0.3) / 0.5) : 1, tx = lang === "en" ? en : zh, wd = 64 + tx.length * (lang === "en" ? 15 : 24) + (br ? 80 : 0);
  const stampOld = i === 0 ? 1 : 0, stampNew = i === 1 && mode !== "intro" ? ease((t - 521.3) / 0.4) : 0, stamp = Math.max(stampOld, stampNew);
  const hiIdx = mode === "intro" ? 1 : mode === "next" || t > 523 ? 2 : -1, hi = i === hiIdx ? 1 : 0;
  const sc = 1 + 0.25 * hi * (0.5 + 0.5 * Math.sin(t * 4));
  const tag = mode === "intro" ? (lang === "en" ? "TODAY" : "今天") : (lang === "en" ? "NEXT" : "下一集");
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(o * u).toFixed(2)}">
    <rect x="${-wd / 2}" y="-74" width="${wd}" height="52" rx="16" fill="#fff" stroke="${hi ? "#ffd84a" : "none"}" stroke-width="5"/>
    <circle cx="${-wd / 2 + 28}" cy="-48" r="17" fill="${c}"/><text x="${-wd / 2 + 28}" y="-42" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="18" fill="#fff">${ch}</text>
    <text x="${-wd / 2 + 54}" y="-39" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="24" fill="#2b2150">${tx}</text>
    ${br ? `<rect x="${wd / 2 - 82}" y="-64" width="72" height="32" rx="9" fill="#efe8ff"/><text x="${wd / 2 - 46}" y="-41" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="17" fill="#5a3fc0">${br}</text>` : ""}
    <rect x="-1.5" y="-22" width="3" height="16" fill="#fff"/><circle r="5" fill="#fff" stroke="#2b2150" stroke-width="2"/>
    ${stamp ? `<g transform="translate(${wd / 2 - 10},-90) rotate(-14) scale(${(2.2 - 1.2 * stamp).toFixed(2)})" opacity="${stamp.toFixed(2)}"><rect x="-70" y="-26" width="140" height="52" rx="10" fill="none" stroke="#ef5b6b" stroke-width="6"/><text y="12" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="#ef5b6b">CLEAR ✓</text></g>` : ""}
    ${hi ? `<g transform="translate(0,-100)"><rect x="-64" y="-24" width="128" height="40" rx="12" fill="#ffd84a" stroke="${INK}" stroke-width="4"/><text y="4" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="22" fill="${INK}">${tag}</text></g>` : ""}
  </g>`;
}).join("");

const starBar = (t: number, lang: Lang) => {
  if (t < 39 || t > 476) return "";
  const n = released(t), o = ease((t - 39) / 0.6) * (1 - ease((t - 474) / 1));
  const pills = Array.from({ length: NSTAR }, (_, k) => { const on = k < n, fl = on ? Math.max(0, 1 - (t - RS[k] - RL) / 1.2) : 0;
    return `<path transform="translate(${(k % 12) * 30 + 12},${Math.floor(k / 12) * 30 + 12}) scale(${(0.5 + 0.25 * fl).toFixed(2)})" d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5 Z" fill="${on ? (k === BIG ? "#ffd84a" : "#fff6c8") : "#4d4680"}"/>`; }).join("");
  return `<g transform="translate(${VERT ? 40 : 40},${VERT ? 38 : 38})" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${12 * 30 + 150}" height="112" rx="22" fill="#241a4a" opacity=".82"/>
    <text x="0" y="16" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="22" fill="#cfc6ff">${lang === "en" ? "THOUGHTS → STARS" : "念頭 → 星星"}</text>
    <g transform="translate(0,28)">${pills}</g><text x="${12 * 30 + 14}" y="66" font-family="${RND}" font-weight="900" font-size="30" fill="#fff">${n}/${NSTAR}</text></g>`;
};
const ringSVG = (t: number, lang: Lang) => {
  const b = breathAt(t); if (!b) return "";
  const c = COL[b.phase], r = 62, circ = 2 * Math.PI * r, remain = Math.max(1, Math.ceil(b.len * (1 - b.k) - 1e-6)), en = lang === "en";
  const pop = ease((t - b.s0) / 0.35), sc = 0.85 + 0.15 * pop;
  const round = en ? `RIDE ${b.j + 1} · ${b.n + 1}/${NB}` : `第 ${b.j + 1} 趟 · ${b.n + 1}/${NB}`;
  const Wd = 240, uu = ((b.phase === "in" ? 0 : IN) + b.k * b.len) / RL;
  const bars = [["in", IN], ["out", OUT]].map(([ph, d], i) => { const w = (Wd * d) / RL, cur = ph === b.phase, x = i * w; return `<rect x="${(x + 2).toFixed(1)}" y="0" width="${(w - 4).toFixed(1)}" height="24" rx="12" fill="${COL[ph]}" opacity="${cur ? 1 : 0.3}"/><text x="${(x + w / 2).toFixed(1)}" y="58" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${cur ? COL[ph] : "#b8b0c8"}">${d}</text>`; }).join("");
  return `<g transform="translate(${W / 2},${VERT ? 300 : 150}) scale(${sc.toFixed(3)})"><circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
    <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * b.k).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text y="24" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="68" fill="${c}">${remain}</text>
    <text x="-110" y="20" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 48 : 64}" fill="#fff" stroke="${c}" stroke-width="10" paint-order="stroke">${en ? EN[b.phase] : ZH[b.phase]}</text>
    <text x="110" y="16" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${round}</text></g>
    <g transform="translate(${VERT ? W / 2 - Wd / 2 : 1630},${VERT ? 440 : 48})"><rect x="-20" y="-22" width="${Wd + 40}" height="132" rx="22" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>${bars}
    <circle cx="${(uu * Wd).toFixed(1)}" cy="12" r="15" fill="#fff" stroke="${c}" stroke-width="8"/><text x="${Wd / 2}" y="96" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="21" fill="${INK}">5 · 5 BREATH</text></g>`;
};
/** 餵海龜：兩口 5-5 的小條 */
const feedSVG = (t: number, lang: Lang) => {
  if (!between(t, FEED0 - 0.3, FEED1 + 0.6)) return "";
  const x = (t - FEED0) % 10, ph = x < 5 ? "in" : "out", k = clamp((x % 5) / 5), o = ease((t - FEED0 + 0.3) / 0.3) * (1 - ease((t - FEED1) / 0.6)), remain = Math.max(1, Math.ceil(5 * (1 - k)));
  const txt = lang === "en" ? (ph === "in" ? "SLOW INHALE" : "SLOW EXHALE") : (ph === "in" ? "慢慢吸" : "慢慢吐");
  return `<g transform="translate(${W / 2},${VERT ? 300 : 150})" opacity="${o.toFixed(2)}"><rect x="-300" y="-40" width="600" height="80" rx="40" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <rect x="-280" y="-20" width="${(560 * (ph === "in" ? k : 1 - k)).toFixed(1)}" height="40" rx="20" fill="${COL[ph]}"/>
    <text x="0" y="14" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="36" fill="${INK}">${txt} · ${remain}</text></g>`;
};
const hereSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number, lang: Lang) => {
  if (s.tag !== "here" || !s.spr) return "";
  const [x, y] = proj(s.spr.foot, cam), p = 0.5 + 0.5 * Math.sin(t * 6), o = ease((t - 44.5) / 0.4);
  return `<g opacity="${o.toFixed(2)}"><circle cx="${x}" cy="${y}" r="${30 + 26 * p}" fill="none" stroke="#ffd84a" stroke-width="6" opacity="${(1 - p).toFixed(2)}"/>
    <g transform="translate(${x + 40},${y - 120})"><rect x="0" y="-36" width="${lang === "en" ? 250 : 190}" height="58" rx="18" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>
    <text x="${lang === "en" ? 125 : 95}" y="5" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="30" fill="${INK}">${lang === "en" ? "YOU ARE HERE" : "你在這裡"}</text></g></g>`;
};

// ── 封面（11/07）：左上品牌章、右上標題、下方大字 ──
let COVER = { t: 310, k: "front", push: 0.25, H: 0.9, lx: 0.62, ly: -0.1 };
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["THOUGHTS SPINNING?", "BREATHE OUT"] : ["念頭轉圈圈", "吐氣送走"];
  const fs1 = en ? 92 : 150, cw = en ? fs1 * 0.64 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 5 → EXHALE 5　×24 thoughts → stars" : "吸 5 → 吐 5　把 24 個念頭送上夜空";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#ff5fa2"];
  const y0 = en ? 900 : 860, y1 = en ? 1010 : 1030;
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140c32" stop-opacity=".8"/></linearGradient>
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
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">FERRIS WHEEL · EP2</text></g>
    <g transform="translate(1150,520) rotate(-2)"><rect width="720" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="360" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 25 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="${y0}" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="50" y="${y1 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.out}"/>
      <text x="80" y="${y1}" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const Pill: React.FC<{ c: string; txt: string; o: number; lang: Lang; size?: number }> = ({ c, txt, o, lang, size = 46 }) => (
  <div style={{ opacity: o, transform: `translateX(${(1 - o) * 60}px)`, marginBottom: 22 }}>
    <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: c, border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: lang === "en" ? size * 0.8 : size, color: "#fff" }}>{txt}</span>
  </div>
);
const Cards: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  const en = lang === "en";
  const out: React.ReactNode[] = [];
  if (between(t, 9.5, 14.5)) { const u = ease((t - 9.5) / 0.8) * (1 - ease((t - 13.5) / 1));
    out.push(<div key="ti" style={{ position: "absolute", top: 60, width: W, textAlign: "center", opacity: u }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: VERT ? 80 : 110, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>OCTOPUS PARK</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 36 : 46, color: "#fff", WebkitTextStroke: `10px #7a55d6`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP2 Ferris Wheel · 5-5 Breathing Game" : "章魚樂園 EP2 摩天輪 · 共振呼吸 5-5 電玩"}</div>
    </div>); }
  if (between(t, 39, 44.6)) { const u = ease((t - 39) / 0.5) * (1 - ease((t - 44) / 0.5));
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: 300, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Send 24 thoughts up into the night sky" : "把 24 個念頭，送上夜空"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#fff6c8", marginTop: 10 }}>0 / 24 ✦ ✦ ✦</div>
    </div>); }
  if (between(t, 135.3, 165)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 164.3) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 1150, top: VERT ? 1180 : 250 }}>
      <Pill c={COL.in} txt={en ? "LIGHT GOES UP → INHALE 5" : "光往上 → 吸 5"} o={o(138)} lang={lang} />
      <Pill c={COL.out} txt={en ? "LIGHT COMES DOWN → EXHALE 5" : "光往下 → 吐 5"} o={o(142.5)} lang={lang} />
      <Pill c="#7a55d6" txt={en ? "No holding · like a swing" : "不用憋氣 · 像盪鞦韆"} o={o(147.5)} lang={lang} size={38} />
      <Pill c="#8a7fb8" txt={en ? "Dizzy? Just breathe normally." : "頭暈 → 自然呼吸就好"} o={o(159)} lang={lang} size={36} />
    </div>); }
  for (const [a, msg] of [[245.3, en ? "RIDE 1 CLEAR · 8/24" : "第一趟完成 · 8/24"], [355.3, en ? "RIDE 2 CLEAR · 16/24" : "第二趟完成 · 16/24"], [465.3, en ? "OCTOPUS CONSTELLATION!" : "章魚座 完成！"]] as [number, string][]) {
    if (!between(t, a, a + 6)) continue; const u = ease((t - a) / 0.6) * (1 - ease((t - a - 5.2) / 0.8));
    out.push(<div key={msg} style={{ position: "absolute", top: VERT ? 700 : (t > 465 ? 760 : 380), width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 66 : 96, color: "#fff6c8", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{msg}</span></div>);
  }
  if (between(t, 295.4, 315.5)) { const u = ease((t - 295.4) / 0.4) * (1 - ease((t - 315) / 0.5)), blink = 0.75 + 0.25 * Math.sin(t * 8);
    out.push(<div key="pause" style={{ position: "absolute", left: 60, top: VERT ? 620 : 190, opacity: u * blink }}><Pill c="#ef5b6b" txt={en ? "⚠ WHEEL PAUSED" : "⚠ 摩天輪暫停中"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 315, 319)) { const u = ease((t - 315) / 0.4) * (1 - ease((t - 318.4) / 0.6));
    out.push(<div key="go" style={{ position: "absolute", left: 60, top: VERT ? 620 : 190, opacity: u }}><Pill c="#2fc4ae" txt={en ? "▶ RUNNING AGAIN" : "▶ 重新開動"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 253, 268)) { const u = ease((t - 253) / 0.6) * (1 - ease((t - 267) / 0.8));
    out.push(<div key="rest" style={{ position: "absolute", left: 60, top: 200, opacity: u }}><Pill c="#8a7fb8" txt={en ? "REST · breathe normally" : "休息 · 正常呼吸"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 521, 537)) { const u = ease((t - 521) / 0.5);
    out.push(<div key="sv" style={{ position: "absolute", right: 60, top: 60, opacity: u, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>); }
  return <>{out}</>;
};

export const Park02: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cv?: any }> = ({ lang, vert = false, noEnd = false, cover = false, cv }) => {
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1; LANG = lang;
  if (cv) COVER = { ...COVER, ...cv };
  const fr = useCurrentFrame(), t = cover ? COVER.t : fr / FPS;
  let s = shotAt(t);
  if (cover) { const b = breathAt(t); const c = cabShot(t, COVER.k as any, b ? breathFace(b, t) : { state: "happy", pose: "sit", f: 0 }, COVER.push); c.look.add(v3(COVER.lx, COVER.ly, 0)); s = { ...c, spr: c.spr ? { ...c.spr, H: COVER.H, o: { ...c.spr.o, state: "happy" } } : null }; }
  const cam = makeCam(s), sk = skyAt(t);
  const labO = s.tag === "labels" ? (t < 14 ? ease((t - 9.5) / 1) : 1 - ease((t - 14) / 1)) : s.tag === "stamp" ? ease((t - 521) / 0.6) : s.tag === "next" ? 1 - ease((t - 538) / 1.5) : 0;
  const svg = starsSVG(t, s, cam) + lightSVG(t, cam) + spriteSVG(s, cam, t) + hereSVG(s, cam, t, lang) + (labO > 0.01 ? labelsSVG(cam, lang, labO, s.tag === "labels" ? "intro" : s.tag === "stamp" ? "stamp" : "next", t) : "")
    + (cover ? coverSVG(lang) : starBar(t, lang) + ringSVG(t, lang) + feedSVG(t, lang));
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 39, 51], near: 0.05, far: 500 }}>
        <World t={t} s={s} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 540 && !noEnd ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 540) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park02" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
