// @ts-nocheck
// 章魚樂園 EP5 貝殼咖啡杯（交替鼻孔 4-6）長片 9:06。大綱 park/park05-大綱.md，台詞 levels/park05.json（gen_park05_lines.py）。
// 骨架沿用 Park04.tsx（園區 park01world.ts、2.5D：3D 園區＋2D 標準 Awaluz7 照 3D 位置投影）。
// 本集新東西：
//   咖啡杯跟著呼吸轉：一邊吸 4＝杯子往那邊轉過去、換邊吐 6＝長長轉回來。第 k 口：偶數＝左吸右吐、奇數＝右吸左吐。
//   鼻子指示（上方）：用的那邊亮、被按住的那邊蓋著一個觸手點；章魚用觸手輕按面罩一側（畫面＝鏡子，左邊就是觀眾的左邊）。
//   杯緣兩隻貝殼精：左粉「吃一點啦！」右藍「不要吃！」（吃不吃宵夜）。字泡越說越小聲；杯裡的咖啡＝波紋計（park05.json 的 wave）。
//   亂坐：狂轉轉盤想甩掉聲音 → 越轉越暈（漩渦眼）。反轉：第二趟炸雞香味 → 想馬上決定、兩邊都按住 →「先不用決定，換邊就好」。
//   收尾：波紋歸零 → 咖啡平成鏡子映出月亮（月光杯章），兩隻貝殼靠著睡；潮池小螃蟹左走走右走走 → 停在中間睡著。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park05.json";
import durs from "./park05.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { buildPark } from "./park01world";

let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", out: "#5b8cff" };
const PINK = "#ff8fb1", BLUE = "#7fc8ff";
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
const TR: number[] = V.trips, BL = 10, NB = 8, TOTAL = V.total;
const WAVEK: [number, number][] = (V as any).wave;
export const park05Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const between = (t: number, a: number, b: number) => t >= a && t < b;
const R = (i: number) => TR[Math.floor(i / NB)] + (i % NB) * BL;
const SMELL = R(9) + 4.6, PANIC = R(10);          // 炸雞香味、兩邊都按住的那口
const REFLECT = TR[2] + 80.6, OPEN = TR[2] + 83.3; // 月亮倒影出現、月光杯章

// ── 波紋（平滑過渡 1.2 秒）──
const waveAt = (t: number) => { let v = WAVEK[0][1], prev = v, t0 = -9;
  for (const [a, b] of WAVEK) if (t >= a) { prev = v; v = b; t0 = a; }
  return lerp(prev, v, ease((t - t0) / 1.2)); };

// ── 交替鼻孔時鐘（三趟各 8 口，一口 10 秒：吸 4、吐 6）──
type B = { phase: "in" | "out"; k: number; j: number; n: number; idx: number; s0: number; u: number; side: "L" | "R"; demo?: boolean };
const mkB = (x: number, j: number, n: number, idx: number, base: number, demo = false): B => {
  const p = x < 4 ? "in" : "out", k = p === "in" ? x / 4 : (x - 4) / 6;
  return { phase: p, k, j, n, idx, s0: base + (p === "in" ? 0 : 4), u: x / BL, side: n % 2 === 0 ? "L" : "R", demo };
};
const DEMO0 = 145;
const nadiAt = (t: number): B | null => {
  for (let j = 0; j < 3; j++) { const w = t - TR[j]; if (w < 0 || w >= NB * BL) continue;
    const n = Math.floor(w / BL); return mkB(w - n * BL, j, n, j * NB + n, TR[j] + n * BL); }
  if (between(t, DEMO0, DEMO0 + BL)) return mkB(t - DEMO0, -1, 0, -1, DEMO0, true);
  return null;
};
const other = (s: string) => (s === "L" ? "R" : "L");
/** 這一刻：用哪邊、按住哪邊 */
const nose = (b: B) => b.phase === "in" ? { use: b.side, press: other(b.side) } : { use: other(b.side), press: b.side };

// ── 咖啡杯：轉盤＋我們這杯的轉向 ──
const CUPC = v3(-16.2, 0, 2.2);
const SEAT = v3(0, 0.95, -0.38);                  // 章魚坐在杯子後半（杯子座標）
const turnY = (t: number) => 0.12 * t;
let SPIN: number[] = [];
const spinAt = (t: number) => {                   // 亂坐：狂轉（速度 0 → 7 rad/s → 0）的累積角度
  if (t < 90) return 0;
  if (!SPIN.length) { let a = 0; for (let x = 90; x <= 132; x += 0.05) { const sp = x < 126 ? 7 * ease((x - 91) / 7) : 7 * (1 - ease((x - 126) / 5)); a += sp * 0.05; SPIN.push(a); } }
  return SPIN[Math.min(SPIN.length - 1, Math.floor((Math.min(t, 132) - 90) / 0.05))];
};
const cupYaw = (t: number) => {
  let y = spinAt(t);
  const b = nadiAt(t);
  if (b) {
    if (b.idx === 10 && t - PANIC < 7.4) return y + 0.03 * Math.sin(t * 30);     // 兩邊按住：卡住發抖
    const sg = b.side === "L" ? 1 : -1;
    y += b.phase === "in" ? sg * 0.55 * ease(b.k) : sg * 0.55 * (1 - ease(b.k));
  } else if (t > 165 && t < 476) y += 0.15 * Math.sin(t * 0.4);
  return y;
};
const cupM = (t: number) => new THREE.Matrix4().makeTranslation(CUPC.x, CUPC.y, CUPC.z).multiply(new THREE.Matrix4().makeRotationY(turnY(t) + cupYaw(t)));
const onCup = (t: number, p: THREE.Vector3) => p.clone().applyMatrix4(cupM(t));
const seatW = (t: number) => onCup(t, SEAT);
const SHELL_L = v3(-0.64, 1.12, 0.32), SHELL_R = v3(0.64, 1.12, 0.32);
const COFFEE_Y = 0.72;

// ── 誰在說話（貝殼字泡）：回傳 0..1.3 的大聲程度 ──
const loudAt = (t: number, side: "L" | "R") => {
  const alt = (per: number, off = 0) => (Math.floor((t + off) / per) % 2 === 0 ? "L" : "R") === side;
  if (between(t, 80, 90)) return alt(1.1) ? 0.8 : 0;
  if (between(t, 90, 131)) { const k = 0.7 + 0.5 * ease((t - 92) / 14); return alt(0.6) ? k : 0; }
  if (between(t, SMELL - 0.2, PANIC + 7.4)) return alt(0.35) ? 1.3 : 0.9;
  const b = nadiAt(t);
  if (b && b.phase === "in" && b.k < 0.8 && b.side === side) return 0.25 + 0.65 * waveAt(t) / 100;
  return 0;
};

// ── 世界 ──
const WORLDS: Record<string, any> = {};
const world = (lang: Lang) => {
  if (WORLDS[lang]) return WORLDS[lang];
  const w = buildPark();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true, ...o });
  const cup = w.cupList[0];
  // 咖啡（液面＝波紋）
  const cg = new THREE.RingGeometry(0.001, 0.7, 48, 14); const base = cg.attributes.position.array.slice();
  const coffee = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0x7a4a28, emissive: 0x3a1e0c, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.15, side: THREE.DoubleSide }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = COFFEE_Y; cup.add(coffee);
  // 月亮倒影
  const refl = new THREE.Mesh(new THREE.CircleGeometry(0.18, 28), new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0 }));
  refl.rotation.x = -Math.PI / 2; refl.position.set(0.16, COFFEE_Y + 0.012, 0.22); cup.add(refl);
  const reflHalo = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 28), new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0 }));
  reflHalo.rotation.x = -Math.PI / 2; reflHalo.position.copy(refl.position); reflHalo.position.y += 0.002; cup.add(reflHalo);
  // 兩隻貝殼精（扇貝：半圓扇＋放射紋＋眼睛）
  const mkShell = (c: number, p: THREE.Vector3) => {
    const g = new THREE.Group(); g.position.copy(p); cup.add(g);
    const body = new THREE.Group(); g.add(body);
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: c, emissiveIntensity: 0, side: THREE.DoubleSide });
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14, 0, Math.PI), m); body.add(fan);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14, 0, Math.PI), m); back.position.z = -0.03; body.add(back);
    for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, r = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.19, 0.012), mat(0xffffff)); r.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.006); r.rotation.z = a - Math.PI / 2; body.add(r); }
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.05), m); hinge.position.y = -0.01; body.add(hinge);
    const eyes = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), mat(0x1d1a2e)); e.position.set(s * 0.055, 0.1, 0.02); body.add(e);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.01, 0.012, 0.024); e.add(hl); return e; });
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mat(0x8a2b4a)); mouth.scale.set(1.3, 0.4, 0.4); mouth.position.set(0, 0.055, 0.022); body.add(mouth);
    g.scale.setScalar(1.15);
    return { g, body, m, eyes, mouth };
  };
  const shells = { L: mkShell(0xff8fb1, SHELL_L), R: mkShell(0x7fc8ff, SHELL_R) };
  // 月亮
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8, fog: false })); w.g.add(moon);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0.15, fog: false })); moon.add(halo);
  // 潮池小螃蟹（左走走、右走走 → 停在中間睡）
  const crab = new THREE.Group(); w.g.add(crab);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(0xef5b4b)); body.scale.set(1.3, 0.6, 1); body.position.y = 0.16; crab.add(body);
  const claws = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), mat(0xef5b4b)); c.scale.set(1.4, 0.8, 1); c.position.set(s * 0.36, 0.16, 0.2); crab.add(c); return c; });
  const legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.28, 5), mat(0xd94a3b)); l.position.set(s * (0.27 + i * 0.02), 0.08, -0.1 + i * 0.1); l.rotation.z = s * 1.0; crab.add(l); legs.push(l); }
  const ceyes = [-1, 1].map((s) => { const st = new THREE.Group(); st.position.set(s * 0.07, 0.24, 0.12); crab.add(st);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 5), mat(0xd94a3b)); stalk.position.y = 0.07; st.add(stalk);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x1d1a2e)); e.position.y = 0.15; st.add(e); return e; });
  const rocks = [-1, 1].map((s) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mat(0x8c8a9e)); r.scale.set(1, 0.55, 0.8); r.position.copy(CRAB).add(v3(s * 1.3, 0.12, -0.2)); w.g.add(r); return r; });
  crab.scale.setScalar(1.5);
  // 咖啡杯周圍清空（環繞鏡頭不會卡進樹裡）
  const TREE = [0x8a6a4f, 0xf6b8d0, 0x6fbf5a, 0x4fa36a, 0x3f8f55, 0xb08355, 0x3f9a4a];
  w.g.children.forEach((o) => { if (!o.isMesh || !o.material?.color || !TREE.includes(o.material.color.getHex())) return;
    let p = o.position; if (p.lengthSq() < 1e-6) { o.geometry.computeBoundingSphere(); p = o.geometry.boundingSphere.center; }
    if (Math.hypot(p.x - CUPC.x, p.z - CUPC.z) < 7.5 || Math.hypot(p.x + 12.0, p.z - 6.2) < 3.2) o.visible = false; });
  w.g.traverse((o) => { if (o.isMesh && o.position.distanceTo(v3(13.2, 0.1, 10.6)) < 3 && o.material?.color && [0x4fa36a, 0x8fcf6a].includes(o.material.color.getHex())) o.visible = false; });
  WORLDS[lang] = { ...w, cup, coffee, cbase: base, refl, reflHalo, shells, moon, crab, claws, legs, ceyes, rocks };
  return WORLDS[lang];
};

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
// 去程：大門 → 噴水池廣場 → 往西到咖啡杯
const WALK1 = mkWalk([[0, 18.9], [0, 17], [0, 9.6], [-3.5, 6.2], [-9, 7.5], [-13.0, 4.7]], [[38, 1.9], [44.5, 5.0], [51, 6.4], [52, 6.6], [58.5, 6.6], [66, 14], [72, "end"]]);
const FOOT_FEED = v3(11.6, 0, 13.1);
const WALK2 = mkWalk([[-13.0, 4.7], [-9, 7.5], [-3.5, 6.2], [-1, 9.0], [3, 7.8], [9, 10.5], [11.6, 13.1]], [[476, 0], [494, "end"]]);
const TURN = [[52.2, 58.5]];

// ── 天色：晚霞 → 入夜（月亮升起）→ 深夜 ──
const SKY: [number, string, string, number, number, string, number][] = [
  [0, "#ff9a7a", "#ffd0a0", 1.8, 1.1, "#ffab7a", 14],
  [180, "#ff7f7a", "#ffc890", 1.5, 0.95, "#ff9a6a", 10],
  [255, "#5b4ab8", "#ff9db0", 0.7, 0.62, "#ff8fa8", 6],
  [300, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
  [400, "#121a46", "#2a2d6e", 0.4, 0.8, "#9fb4ff", 30],
  [999, "#121a46", "#2a2d6e", 0.4, 0.8, "#9fb4ff", 30],
];
const skyAt = (t: number) => {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString();
  return { top: c(a[1], b[1]), bot: c(a[2], b[2]), sun: lerp(a[3], b[3], u), hemi: lerp(a[4], b[4], u), sunC: c(a[5], b[5]), sunY: lerp(a[6], b[6], u) };
};
const night = (t: number) => ease((t - 230) / 70);
const MOON = (t: number) => v3(-60, lerp(-14, 26, ease((t - 300) / 80)), -40);

// ── 鏡頭 ──
type Spr = { foot: THREE.Vector3; H: number; o: any } | null;
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; spr: Spr; up?: THREE.Vector3; tag?: string };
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
  return { pos: back.add(v3(0, 0.6, 0)), look: ahead.add(v3(0, 0.8, 0)), fov: 50, spr: { foot: foot.add(v3(0, bob, 0)), H: 0.75, o } };
};
/** 杯子上的機位。front/close/top 跟著杯子一起轉（背景會轉）；side/wide/low/sky 架在地上 */
type RK = "front" | "close" | "top" | "side" | "wide" | "low" | "sky";
const cupShot = (t: number, kind: RK, o: any, push = 0): Shot => {
  const seat = seatW(t), spr = { foot: seat, H: 0.75, o };
  const M = cupM(t), L = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(M), C = (x: number, y: number, z: number) => CUPC.clone().add(v3(x, y, z));
  if (kind === "front") return { pos: L(0, 1.75 - push * 0.2, 1.95 - push * 0.4), look: L(0, 1.18, -0.3), fov: 50, spr };
  if (kind === "close") return { pos: L(0.22, 1.5, 1.0 - push * 0.2), look: L(0, 1.35, -0.38), fov: 44, spr };
  if (kind === "top") return { pos: L(0, 2.75, 1.7 - push * 0.2), look: L(0, 0.9, -0.15), fov: 54, spr };
  if (kind === "side") return { pos: C(4.8 - push, 2.4, 5.2 - push), look: C(0, 1.1, 0), fov: 46, spr };
  if (kind === "wide") return { pos: C(-2, 4.2, 8.5 - push), look: C(0, 0.8, 0), fov: 52, spr };
  if (kind === "low") return { pos: C(3.0, 0.75, 3.4), look: seat.clone().add(v3(0, 0.75, 0)), fov: 44, spr };
  return { pos: C(1.5, 0.95, 2.3), look: C(-4, 5.2, -3.6), fov: 62, spr };   // sky：低角度往上，月亮在杯子上方
};
/** 呼吸時的表情：吸＝伸展、吐＝放鬆；press＝觸手按住哪邊 */
const nadiFace = (b: B, t: number) => {
  const f = t * 30, n = nose(b);
  if (b.phase === "in") return { state: "in", pose: aw.tween("sit", "stretch", ease(b.k) * 0.5), fill: 0.3 + 0.6 * ease(b.k), f, press: n.press };
  return { state: "out", pose: aw.tween("stretch", "sit", ease(b.k) * 0.8 + 0.2), fill: 0.9 - 0.7 * ease(b.k), lively: 1.3, f, press: n.press };
};

const shotAt = (t: number): Shot => {
  const f = t * 30;
  // 開場：大門前，兩個小聲音左右輪流冒出來 → 回頭
  if (t < 22.8) { const foot = v3(0, 0, 15.6), turn = t > 12.8;
    const o = turn ? { state: t < 20.5 ? "hold" : "happy", pose: t < 20.5 ? aw.tween("idle", "crouch", 0.3 + 0.2 * Math.sin(t * 3)) : "wave", f, lively: 1 } : { state: "rest", pose: aw.tween("idle", "crouch", 0.25 + 0.15 * Math.sin(t * 2)), view: "back", f };
    const dn = ease((t - 12.3) / 1.2) * 0.5; return { pos: v3(0.35, 1.05 - dn * 0.2, 17.9 - Math.min(t, 22) * 0.04), look: v3(0, 1.0 - dn, 14.8), fov: 46, spr: { foot, H: 0.75, o } }; }
  if (t < 27) { const u = ease((t - 22.8) / 4), a: Shot = { pos: v3(0.35, 1.05, 17.0), look: v3(0, 1.0, 14.8), fov: 46, spr: null }; return { ...mixShot(a, pano(), u), tag: "labels" }; }
  if (t < 36) return { ...pano(), tag: "labels" };
  if (t < 44.5) { const u = ease((t - 36) / 8), w = walkShot(WALK1, t, false); return { ...mixShot(pano(), w, u), spr: u > 0.6 ? w.spr : null, tag: u < 0.15 ? "labels" : undefined }; }
  if (t < 51) { const w = walkShot(WALK1, t, false); return { ...pano({ ...w.spr, H: 2.6, o: { ...w.spr.o, view: "front", state: "happy" } }), tag: "here" }; }
  if (t < 72) return walkShot(WALK1, t, TURN.some(([a, b]) => t >= a && t < b));
  // 看到咖啡杯（兩隻貝殼在吵）→ 跳進杯子
  if (t < 86) { const foot = walkAt(WALK1, 99), hop = between(t, 74, 75.2) ? Math.sin(Math.PI * (t - 74) / 1.2) * 0.35 : 0;
    const look = foot.clone().add(v3(0, 1.0, 0)).lerp(CUPC.clone().add(v3(0, 1.1, 0)), 0.15 + 0.45 * ease((t - 75) / 5));
    return { pos: foot.clone().add(v3(0.4, 0.9, 2.8)), look, fov: 54, spr: { foot: foot.clone().add(v3(0, hop, 0)), H: 0.75, o: { state: t > 80 ? "shock" : "happy", view: t > 80 ? "front" : "back", pose: hop > 0 ? "jump" : "idle", f } } }; }
  if (t < 90) return cupShot(t, "front", { state: "happy", pose: "sit", f });
  // 第一次亂坐：狂轉 → 越轉越暈 → 問觀眾 → 放開轉盤
  if (t < 100.5) return cupShot(t, "front", { state: "shock", pose: aw.tween("sit", "push", 0.5 + 0.5 * Math.sin(t * 8)), f, lively: 2 }, (t - 90) * 0.03);
  if (t < 106.5) return cupShot(t, "wide", { state: "shock", pose: aw.tween("sit", "push", 0.5 + 0.5 * Math.sin(t * 9)), f, lively: 2.2 });
  if (t < 113.5) return cupShot(t, "close", { state: "shock", dizzy: ease((t - 108) / 2), pose: aw.tween("sit", "crouch", 0.5 + 0.3 * Math.sin(t * 5)), f, lively: 1 });
  if (t < 119) return cupShot(t, "side", { state: "shock", dizzy: 1, pose: "sit", f }, 1.0);
  if (t < 131) return cupShot(t, "close", { state: t < 124.5 ? "shock" : "rest", dizzy: t < 124.5 ? 1 : 1 - ease((t - 124.5) / 4), pose: "sit", f }, -0.2);
  if (t < 135) return cupShot(t, "top", { state: "rest", pose: "sit", f });
  // 教學：全景 → 示範一口
  if (t < DEMO0) return cupShot(t, "wide", { state: "happy", pose: "sit", f }, (t - 135) * 0.15);
  const b = nadiAt(t);
  if (b && b.demo) return cupShot(t, "front", nadiFace(b, t), 0.6);
  if (t < 165) return cupShot(t, "front", { state: "happy", pose: "sit", f });
  if (!b) {
    if (t < 256) return cupShot(t, "wide", { state: "rest", pose: "sit", f });
    if (t < 275) return cupShot(t, "low", { state: "rest", pose: "sit", f });
    if (t < 361) return cupShot(t, "sky", { state: "rest", pose: "sit", f });
    if (between(t, 361, 372)) return cupShot(t, "top", { state: "happy", pose: "sit", f });
    if (t < 385) return cupShot(t, "sky", { state: "happy", pose: "sit", f });
    if (t < 476) {
      if (t < 471) return cupShot(t, "top", { state: t > OPEN ? "happy" : "rest", pose: "sit", f }, ease((t - 465) / 6));
      return cupShot(t, "front", { state: "rest", pose: "sit", f });
    }
    return endShot(t);
  }
  const o = nadiFace(b, t);
  // 反轉：炸雞香味 → 想馬上決定、兩邊都按住
  if (between(t, SMELL - 3.5, PANIC + BL)) {
    if (t < SMELL + 2.5) return cupShot(t, "wide", t > SMELL ? { state: "shock", pose: "sit", f, lively: 2 } : o, 2.5);
    if (t < PANIC) return cupShot(t, "close", { state: "shock", pose: "sit", f, lively: 2 });
    const x = t - PANIC;
    if (x < 4.2) return cupShot(t, "close", { state: "hold", puff: ease(x / 2), press: "B", pose: aw.tween("sit", "crouch", 0.4), fill: 1, f, lively: 0.4 });
    if (x < 6.9) return cupShot(t, "front", { state: "hold", puff: 1, press: "B", pose: "crouch", fill: 1, f, lively: 0.3 });
    return cupShot(t, "close", { state: "rest", pose: "sit", f });
  }
  if (between(t, R(20) + 4.4, R(20) + 7)) return cupShot(t, "close", { state: "out", pose: "stretch", fill: 1, f });   // 打哈欠
  const m = (b.idx + b.j) % 4;
  if (m === 0) return cupShot(t, "front", o, b.u * 0.6);
  if (m === 1) return cupShot(t, "side", o, b.u * 1.5);
  if (m === 2) return cupShot(t, b.phase === "out" ? "top" : "close", o);
  return cupShot(t, b.phase === "out" ? "low" : "wide", o, b.u);
};
// 收尾：走到潮池 → 餵小螃蟹慢吐 → 拉回全景（咖啡杯蓋章）→ 推向激流泛舟（下一集）
const FEED0 = 495, FEED1 = 505;
const feedCam = { pos: v3(13.2, 1.7, 15.2), look: v3(12.3, 0.35, 11.2) };
const CRAB = v3(12.5, 0.08, 11.0);
const endShot = (t: number): Shot => {
  const f = t * 30;
  if (t < 494) return walkShot(WALK2, t, false);
  const foot = FOOT_FEED.clone();
  const feedO = between(t, FEED0, FEED1) ? { ...(((t - FEED0) % 10) < 5 ? { state: "in", fill: 0.3 + 0.7 * ease(((t - FEED0) % 10) / 5) } : { state: "out", fill: 1 - 0.75 * ease((((t - FEED0) % 10) - 5) / 5) }), pose: aw.tween("idle", "push", ease(((t - FEED0) % 5) / 1.2)), f, lively: 1.3 }
    : t < FEED0 ? { state: "shock", pose: "idle", f } : { state: t < 507 ? "happy" : "rest", pose: t < 507 ? "wave" : "sit", f };
  const feed: Shot = { pos: feedCam.pos.clone(), look: feedCam.look.clone(), fov: 50, spr: { foot, H: 0.75, o: feedO } };
  if (t < 516) return feed;
  if (t < 521) { const u = ease((t - 516) / 5), s = mixShot(feed, pano(), u); return { ...s, spr: u < 0.35 ? feed.spr : null }; }
  if (t < 524) return { ...pano(), tag: "stamp" };
  const u = ease((t - 524) / 10); return { pos: PANO.pos.clone().lerp(v3(-9.5, 7.5, 2), u), look: PANO.look.clone().lerp(v3(-15.5, 2.5, -8.2), u), fov: lerp(36, 48, u), spr: null, tag: "next" };
};
const crabX = (t: number) => { const amp = t < FEED0 ? 0.55 : 0.55 * (1 - ease((t - FEED0) / 11)); return amp * Math.sin(t * 1.5); };

const makeCam = (s: Shot) => { const c = new THREE.PerspectiveCamera(s.fov * FOVK, W / HH, 0.05, 500); c.position.copy(s.pos); if (s.up) c.up.copy(s.up); c.lookAt(s.look); c.updateMatrixWorld(); return c; };

// ── 3D ──
const World: React.FC<{ t: number; s: Shot; lang: Lang }> = ({ t, s, lang }) => {
  const camera = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  const scene = useThree((x) => x.scene);
  const w = useMemo(() => world(lang), [lang]);
  camera.fov = s.fov * FOVK; camera.near = 0.05; camera.far = 500; camera.updateProjectionMatrix();
  camera.position.copy(s.pos); camera.up.copy(s.up || UP); camera.lookAt(s.look); camera.updateMatrixWorld();
  const sk = skyAt(t), nf = night(t);
  if (!scene.fog) scene.fog = new THREE.Fog(sk.bot, 80, 170); else (scene.fog as THREE.Fog).color.set(sk.bot);
  w.hemi.intensity = sk.hemi; w.hemi.color.set(nf > 0.5 ? "#a9b8ff" : "#ffffff"); w.hemi.groundColor.set(new THREE.Color("#8fb46a").lerp(new THREE.Color("#2a3060"), nf));
  w.sun.intensity = sk.sun; w.sun.color.set(sk.sunC); w.sun.position.set(-30, sk.sunY, 14); w.sun.target.position.set(0, 0, 0); w.sun.target.updateMatrixWorld();
  w.seaMat.color.set(new THREE.Color("#56c3e3").lerp(new THREE.Color("#1d2c66"), nf));
  w.cloudMat.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color(sk.top), 0.25 + 0.4 * nf));
  w.starMat.opacity = ease((t - 280) / 30) * 0.8;
  w.lampMat.emissiveIntensity = 2.2 * ease((t - 220) / 30);
  // 前四集已完成：夜光軌道、摩天輪、旋轉木馬、海盜船
  w.glow.forEach((m) => { m.emissiveIntensity = 1.4 * ease((t - 240) / 40); m.color.set("#e8fdff"); });
  w.car.position.set(0, -50, 0);
  w.ferris.rotation.z = t * 0.04; w.ferrisBulbs.emissiveIntensity = 0.3 + 1.6 * ease((t - 220) / 40);
  w.carousel.rotation.y = t * 0.2;
  w.pirate.rotation.z = 0.12 * Math.sin(t * 0.63);
  w.moon.position.copy(MOON(t)); w.moon.visible = t > 290;
  // 咖啡杯：轉盤慢慢轉、我們這杯跟著呼吸轉
  w.cupsTurn.rotation.y = turnY(t);
  w.cupList.forEach((c, i) => { c.rotation.y = i === 0 ? cupYaw(t) : t * (0.6 + 0.2 * i); });
  // 咖啡液面：波紋大小＝波紋計；亂坐時大晃；最後平成鏡子
  const wv = waveAt(t) / 100, messy = between(t, 90, 133) ? ease((t - 92) / 6) * (1 - ease((t - 127) / 5)) : 0;
  const amp = 0.028 * wv + 0.05 * messy, tilt = 0.06 * messy + 0.012 * wv;
  const pa = w.coffee.geometry.attributes.position, ba = w.cbase;
  for (let i = 0; i < pa.count; i++) { const x = ba[i * 3], y = ba[i * 3 + 1], r = Math.hypot(x, y);
    pa.array[i * 3 + 2] = amp * Math.sin(r * 24 - t * 6) * (0.4 + r) + tilt * x * Math.sin(t * 3.1) + tilt * 0.6 * y * Math.cos(t * 2.3); }
  pa.needsUpdate = true; w.coffee.geometry.computeVertexNormals();
  const ro = ease((t - REFLECT) / 2.5) * (t < 476 + 40 ? 1 : 0);
  w.refl.material.opacity = 0.95 * ro; w.reflHalo.material.opacity = 0.3 * ro * (0.8 + 0.2 * Math.sin(t * 3));
  w.coffee.material.roughness = lerp(0.25, 0.05, ro); w.coffee.material.metalness = lerp(0.15, 0.4, ro);
  // 貝殼精：說話時跳＋亮；最後靠著睡
  const sleep = ease((t - OPEN - 1) / 3);
  for (const side of ["L", "R"] as const) { const sh = w.shells[side], ld = loudAt(t, side), sg = side === "L" ? 1 : -1;
    sh.body.position.y = ld > 0 ? Math.abs(Math.sin(t * 14)) * 0.03 * ld : 0; sh.body.scale.setScalar(1 + 0.12 * ld);
    sh.m.emissiveIntensity = 0.5 * ld; sh.mouth.scale.set(1.3, ld > 0 ? 0.4 + 0.9 * Math.abs(Math.sin(t * 16)) : 0.4, 0.4);
    sh.g.rotation.z = -sg * 0.35 * sleep; sh.g.position.x = (side === "L" ? SHELL_L.x : SHELL_R.x) + sg * 0.14 * sleep;
    sh.eyes.forEach((e) => e.scale.set(1, lerp(1, 0.15, sleep), 1)); }
  w.guests.forEach((gg) => { gg.visible = gg.userData.leave > 0.75 * nf && gg.position.distanceTo(s.pos) > 3.2; });
  // 小螃蟹：左走走右走走 → 停在中間 → 睡
  const cx = crabX(t); w.crab.position.copy(CRAB).add(v3(cx, 0, 0)); w.crab.rotation.y = 0.15 * Math.sin(t * 0.5);
  w.legs.forEach((l, i) => { l.rotation.x = (t < FEED1 ? 0.3 : 0.05) * Math.sin(t * 9 + i); });
  const cs = ease((t - 507) / 2); w.ceyes.forEach((e) => e.scale.set(1, lerp(1, 0.2, cs), 1));
  w.claws.forEach((c, i) => { c.rotation.y = (t < FEED0 ? 0.4 : 0.1) * Math.sin(t * (t < FEED0 ? 6 : 2) + i); });
  w.seals.forEach((s2, i) => { s2.hd.rotation.z = -0.45 + 0.05 * Math.sin(t * 0.7 + i); });
  w.fish.forEach((fi) => { const { x, z, ph } = fi.userData; fi.position.set(x + 0.3 * Math.sin(t * 0.8 + ph), 0.15, z + 0.2 * Math.cos(t * 0.8 + ph)); fi.rotation.y = -t * 0.8 - ph; });
  w.drops.forEach((d) => { const { a, i } = d.userData, q = ((i / 9 + t * 0.6) % 1), r = 0.6 + q * 1.3; d.position.set(Math.cos(a) * r, 2.0 + q * 1.6 - q * q * 2.6, 5 + Math.sin(a) * r); });
  const throwK = [FEED0 + 1.0, FEED0 + 6.0].map((a) => (t - a) / 1.1).find((k) => k >= 0 && k < 1);
  w.feed.visible = throwK !== undefined;
  if (throwK !== undefined) { const a = FOOT_FEED.clone().add(v3(0.3, 0.9, -0.2)), bb = CRAB.clone().add(v3(cx, 0.3, 0.2)), p = a.clone().lerp(bb, throwK); p.y += Math.sin(Math.PI * throwK) * 0.8; w.feed.position.copy(p); w.feed.rotation.z = t * 9; }
  return <primitive object={w.g} />;
};

// ── 2D：角色 ──
const spriteXf = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return null;
  const { foot, H } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return null;
  return { sx: ((a.x + 1) / 2) * W, sy: ((1 - a.y) / 2) * HH, k: Math.hypot(((b.x - a.x) / 2) * W, ((b.y - a.y) / 2) * HH) / 760 };
};
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const x = spriteXf(s, cam); if (!x) return "";
  const o = s.spr.o;
  return `<g transform="translate(${x.sx.toFixed(1)},${x.sy.toFixed(1)}) scale(${x.k.toFixed(4)}) translate(0,-430)">${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o, t)}</g>`;
};
const STAR = "M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z";
/** 觸手輕按面罩一側（d＝-1 畫面左、1 畫面右） */
const pressSVG = (d: number, T: number) => {
  const wob = 4 * Math.sin(T * 3 + d);
  return `<path d="M${d * 250},330 C${d * 330},220 ${d * 300},80 ${d * 214},${28 + wob}" stroke="${INK}" stroke-width="54" fill="none" stroke-linecap="round"/>
    <path d="M${d * 250},330 C${d * 330},220 ${d * 300},80 ${d * 214},${28 + wob}" stroke="#f3a9cf" stroke-width="40" fill="none" stroke-linecap="round"/>
    ${[0.35, 0.55, 0.75].map((u) => { const x = d * (250 + (330 - 250) * u * 0.6 - 60 * u * u), y = 330 - 290 * u; return `<circle cx="${(x - d * 10).toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="#ffd6ea"/>`; }).join("")}
    <circle cx="${d * 212}" cy="${28 + wob}" r="26" fill="#f3a9cf" stroke="${INK}" stroke-width="7"/>`;
};
const fxSVG = (o: any, T: number) => {
  const t = (o.f || 0) / 30;
  let s = "";
  if (o.press === "L" || o.press === "B") s += pressSVG(-1, T);
  if (o.press === "R" || o.press === "B") s += pressSVG(1, T);
  if (o.puff) { const p = o.puff, r = 46 * p;
    s += [-1, 1].map((d) => `<ellipse cx="${d * 168}" cy="70" rx="${(r * 1.1).toFixed(1)}" ry="${r.toFixed(1)}" fill="#ff6f9a" opacity="${(0.55 * Math.min(1, p)).toFixed(2)}"/>`).join("");
    s += `<path transform="translate(${190 + 10 * Math.sin(T * 7)},-260) scale(${(0.9 * Math.min(1, p)).toFixed(2)})" d="M0,-40 C14,-14 22,0 22,12 A22,22 0 0 1 -22,12 C-22,0 -14,-14 0,-40 Z" fill="#9fe6ff" stroke="${INK}" stroke-width="5"/>`; }
  // 暈：漩渦眼＋頭上轉圈的星星
  if (o.dizzy) { const k = o.dizzy;
    s += [-98, 98].map((x) => { const pts: string[] = []; for (let i = 0; i <= 60; i++) { const a = i * 0.32 + T * 8 * (x > 0 ? 1 : -1), r = 4 + i * 0.95; pts.push(`${(x + Math.cos(a) * r).toFixed(1)},${(10 + Math.sin(a) * r).toFixed(1)}`); }
      return `<g opacity="${k.toFixed(2)}"><ellipse cx="${x}" cy="10" rx="70" ry="76" fill="#fff" stroke="${INK}" stroke-width="6"/><polyline points="${pts.join(" ")}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`; }).join("");
    s += [0, 1, 2].map((i) => { const a = T * 4 + i * 2.09; return `<path transform="translate(${(Math.cos(a) * 170).toFixed(0)},${(-300 + Math.sin(a) * 40).toFixed(0)}) scale(.6)" d="${STAR}" fill="#ffd84a" stroke="${INK}" stroke-width="6" opacity="${k.toFixed(2)}"/>`; }).join(""); }
  if (o.state === "out") s += [0, 1, 2, 3].map((i) => { const u = (t * 1.1 + i * 0.25) % 1; return `<circle cx="${-120 - u * 220}" cy="${-150 - u * 80 + Math.sin(i * 2 + t * 3) * 20}" r="${24 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.state === "in" && o.view !== "back") s += [0, 1, 2].map((i) => { const u = (t * 0.9 + i * 0.33) % 1; return `<path transform="translate(${300 - u * 250 + i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="${STAR}" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  return s;
};
const proj = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };
const SAY = { zh: { L: "吃一點啦！", R: "不要吃！" }, en: { L: "Just one bite!", R: "Don't eat!" } };
const bubble = (x: number, y: number, txt: string, c: string, sc: number, o: number, lang: Lang, tail = 1) => {
  const en = lang === "en", fs = 34, wd = (en ? 17 : 34) * txt.length + 50;
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${o.toFixed(2)}"><path d="M${-tail * 10},28 L${tail * 6},56 L${tail * 26},28 Z" fill="#fff" stroke="${c}" stroke-width="6"/>
    <rect x="${-wd / 2}" y="-34" width="${wd}" height="66" rx="24" fill="#fff" stroke="${c}" stroke-width="6"/><text y="11" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${fs}" fill="${INK}">${txt}</text></g>`;
};
/** 開場：兩個小聲音在章魚頭的左右輪流冒出來，越來越快 */
const voicesSVG = (t: number, lang: Lang) => {
  if (t > 14.2) return "";
  const out: string[] = [], L = lang === "en" ? { L: "Eat!", R: "Don't!" } : { L: "吃啦", R: "不要吃" };
  let a = 0.8, i = 0;
  while (a < 13.6) { const u = t - a, side = i % 2 ? "R" : "L"; if (u >= 0 && u < 1.6) {
      const pop = ease(u / 0.2), fade = 1 - ease((u - 1.2) / 0.4), x = W / 2 + (side === "L" ? -1 : 1) * (W * 0.16 + (i % 3) * 40), y = HH * ((VERT ? 0.42 : 0.3) + 0.06 * ((i * 7) % 3));
      out.push(bubble(x, y, L[side], side === "L" ? PINK : BLUE, 0.9 + 0.3 * pop + 0.04 * i, pop * fade, lang, side === "L" ? 1 : -1)); }
    a += Math.max(0.45, 1.25 - i * 0.07); i++; }
  return out.join("");
};
/** 杯緣貝殼的字泡（3D 位置投影） */
const shellSVG = (cam: THREE.PerspectiveCamera, t: number, lang: Lang) => {
  if (t < 79 || t > 476) return "";
  const out: string[] = [];
  for (const side of ["L", "R"] as const) {
    const ld = loudAt(t, side), p = onCup(t, (side === "L" ? SHELL_L : SHELL_R).clone().add(v3(0, 0.32, 0)));
    const [x, y, z] = proj(p, cam); if (z > 1) continue;
    if (ld > 0) out.push(bubble(x, y - 30, SAY[lang][side], side === "L" ? PINK : BLUE, 0.45 + 0.6 * ld, Math.min(1, 0.5 + ld), lang, side === "L" ? 1 : -1));
    if (t > OPEN + 2) { const zz = (t * 0.6 + (side === "L" ? 0 : 0.5)) % 1;
      out.push(`<text x="${(x + 20 + 30 * zz).toFixed(0)}" y="${(y - 20 - 60 * zz).toFixed(0)}" font-family="${RND}" font-weight="900" font-size="${26 + 14 * zz}" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${(1 - zz).toFixed(2)}">z</text>`); }
  }
  return out.join("");
};
/** 炸雞香味：從畫面右邊飄進來的波浪線＋雞腿 */
const smellSVG = (t: number) => {
  if (!between(t, SMELL - 1.5, PANIC + 4)) return "";
  const o = ease((t - SMELL + 1.5) / 1) * (1 - ease((t - PANIC - 3) / 1));
  const wis = [0, 1, 2].map((i) => { const y = HH * (0.35 + i * 0.12), ph = t * 3 + i, pts: string[] = [];
    for (let k = 0; k <= 24; k++) { const x = W - k * (W * 0.022); pts.push(`${x.toFixed(0)},${(y + 26 * Math.sin(ph + k * 0.6)).toFixed(0)}`); }
    return `<polyline points="${pts.join(" ")}" fill="none" stroke="#ffcf7a" stroke-width="14" stroke-linecap="round" opacity=".75"/>`; }).join("");
  const leg = `<g transform="translate(${W - 150},${HH * 0.3 + 10 * Math.sin(t * 4)}) rotate(${-20 + 8 * Math.sin(t * 3)})"><ellipse cx="0" cy="0" rx="58" ry="46" fill="#d98a3a" stroke="${INK}" stroke-width="7"/><rect x="40" y="-10" width="60" height="20" rx="10" fill="#fff5e0" stroke="${INK}" stroke-width="6"/><circle cx="104" cy="-12" r="14" fill="#fff5e0" stroke="${INK}" stroke-width="6"/><circle cx="104" cy="12" r="14" fill="#fff5e0" stroke="${INK}" stroke-width="6"/><ellipse cx="-14" cy="-14" rx="18" ry="10" fill="#f2b56a"/></g>`;
  return `<g opacity="${o.toFixed(2)}">${wis}${leg}</g>`;
};
/** 卡住暈影：開場、亂坐、兩邊按住那口 */
const vignetteSVG = (t: number) => {
  const k = between(t, 92, 131) ? ease((t - 100) / 4) * (1 - ease((t - 128) / 2)) : between(t, PANIC + 1, PANIC + 7.4) ? ease((t - PANIC - 1) / 1) * (1 - ease((t - PANIC - 6.6) / 0.8)) : 0;
  if (k < 0.01) return "";
  const p = 0.5 + 0.5 * Math.sin(t * 5);
  return `<defs><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#b03a8a" stop-opacity="0"/><stop offset="1" stop-color="#b03a8a" stop-opacity="1"/></radialGradient></defs>
    <rect width="${W}" height="${HH}" fill="url(#vig)" opacity="${(k * (0.25 + 0.35 * p)).toFixed(2)}"/>`;
};
/** 月光杯章（獎勵） */
const rewardSVG = (cam: THREE.PerspectiveCamera, t: number) => {
  if (!between(t, OPEN, 476)) return "";
  const [x, y, z] = proj(onCup(t, v3(0.16, COFFEE_Y + 0.05, 0.22)), cam); if (z > 1) return "";
  const u = ease((t - OPEN) / 0.8);
  return `<g transform="translate(${x.toFixed(0)},${(y - 170 * u).toFixed(0)}) scale(${(0.4 + 0.8 * u).toFixed(2)})">${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047 + t; return `<path transform="translate(${(Math.cos(a) * 110).toFixed(0)},${(Math.sin(a) * 110).toFixed(0)}) scale(.5)" d="${STAR}" fill="#fff4c8"/>`; }).join("")}
    <circle r="70" fill="#3fa9c9" stroke="${INK}" stroke-width="7"/><path d="M-38,-6 h76 a38,30 0 0 1 -76,0 Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M38,4 a14,12 0 1 1 0,22" fill="none" stroke="${INK}" stroke-width="5"/>
    <circle cx="6" cy="-34" r="16" fill="#fff4c8"/><circle cx="14" cy="-40" r="14" fill="#3fa9c9"/></g>`;
};

// ── 2D：介面 ──
const LABELS: [string, string, string, string, string, number[]][] = [
  ["R", "Roller coaster", "雲霄飛車", "4-7-8", "#ef5b6b", [12.6, 10.4, -12.8]],
  ["F", "Ferris wheel", "摩天輪", "5-5", "#7a55d6", [-3, 12.6, -10.5]],
  ["C", "Carousel", "海馬旋轉木馬", "4-4-4-4", "#e0559a", [-9.5, 5.4, 7.6]],
  ["P", "Pirate ship", "海盜船", "SIGH", "#a0663a", [13.2, 6.6, 3.3]],
  ["S", "Shell cups", "貝殼咖啡杯", "4-6", "#3fa9c9", [-16.2, 1.8, 2.2]],
  ["L", "Log flume", "激流泛舟", "", "#2f9d8f", [-15.5, 4.8, -8.2]],
  ["D", "Drop tower", "燈塔自由落體", "", "#ef5b6b", [-19, 14.6, -12.6]],
  ["T", "Tide pool", "潮池餵食區", "", "#4fa36a", [13.2, 1.6, 10.6]],
];
const labelsSVG = (cam: THREE.PerspectiveCamera, lang: Lang, o: number, mode: "intro" | "stamp" | "next", t: number) => LABELS.map(([ch, en, zh, br, c, p], i) => {
  const [x, y, z] = proj(v3(p[0], p[1], p[2]), cam); if (z > 1) return "";
  const u = mode === "intro" ? ease((t - 23.5 - i * 0.3) / 0.5) : 1, tx = lang === "en" ? en : zh, showBr = i !== 4 || mode !== "intro" ? br : "", wd = 64 + tx.length * (lang === "en" ? 15 : 24) + (showBr ? 80 : 0);
  const stampOld = i <= 3 ? 1 : 0, stampNew = i === 4 && mode !== "intro" ? ease((t - 521.3) / 0.4) : 0, stamp = Math.max(stampOld, stampNew);
  const hiIdx = mode === "intro" ? 4 : mode === "next" || t > 523 ? 5 : -1, hi = i === hiIdx ? 1 : 0;
  const sc = 1 + 0.25 * hi * (0.5 + 0.5 * Math.sin(t * 4));
  const tag = mode === "intro" ? (lang === "en" ? "TODAY" : "今天") : (lang === "en" ? "NEXT" : "下一集");
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(o * u).toFixed(2)}">
    <rect x="${-wd / 2}" y="-74" width="${wd}" height="52" rx="16" fill="#fff" stroke="${hi ? "#ffd84a" : "none"}" stroke-width="5"/>
    <circle cx="${-wd / 2 + 28}" cy="-48" r="17" fill="${c}"/><text x="${-wd / 2 + 28}" y="-42" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="18" fill="#fff">${ch}</text>
    <text x="${-wd / 2 + 54}" y="-39" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="24" fill="#2b2150">${tx}</text>
    ${showBr ? `<rect x="${wd / 2 - 82}" y="-64" width="72" height="32" rx="9" fill="#efe8ff"/><text x="${wd / 2 - 46}" y="-41" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="17" fill="#5a3fc0">${showBr}</text>` : ""}
    <rect x="-1.5" y="-22" width="3" height="16" fill="#fff"/><circle r="5" fill="#fff" stroke="#2b2150" stroke-width="2"/>
    ${stamp ? `<g transform="translate(${wd / 2 - 10},-90) rotate(-14) scale(${(2.2 - 1.2 * stamp).toFixed(2)})" opacity="${stamp.toFixed(2)}"><rect x="-70" y="-26" width="140" height="52" rx="10" fill="none" stroke="#ef5b6b" stroke-width="6"/><text y="12" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="#ef5b6b">CLEAR ✓</text></g>` : ""}
    ${hi ? `<g transform="translate(0,-100)"><rect x="-64" y="-24" width="128" height="40" rx="12" fill="#ffd84a" stroke="${INK}" stroke-width="4"/><text y="4" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="22" fill="${INK}">${tag}</text></g>` : ""}
  </g>`;
}).join("");

/** 波紋計（左上）：三圈波紋圖示＋數字＋目標 0 */
const waveSVG = (t: number, lang: Lang) => {
  if (t < 39 || t > 476) return "";
  const o = ease((t - 39) / 0.6) * (1 - ease((t - 474) / 1)), n = Math.round(waveAt(t)), en = lang === "en";
  const flash = between(t, SMELL, SMELL + 3) ? 1 - ease((t - SMELL) / 3) : 0;
  const pw = 250, done = clamp(1 - n / 100), wob = n / 100;
  const ring = (r: number, i: number) => `<path d="M${-r},0 ${Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (k + 1) / 9; return `L${(-r * Math.cos(a)).toFixed(1)},${(-r * Math.sin(a) * 0.5 + wob * 5 * Math.sin(t * 6 + k + i)).toFixed(1)}`; }).join(" ")}" fill="none" stroke="#7fe0ff" stroke-width="5" stroke-linecap="round"/>`;
  return `<g transform="translate(40,${VERT ? 60 : 38})" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${pw + 196}" height="128" rx="24" fill="#241a4a" opacity=".85" stroke="${flash > 0 ? "#ffcf7a" : "none"}" stroke-width="${(8 * flash).toFixed(1)}"/>
    <g transform="translate(62,70)"><ellipse rx="44" ry="18" fill="#6b3f22" stroke="#fff" stroke-width="5"/>${ring(16, 0)}${ring(28, 1)}${ring(40, 2)}</g>
    <text x="134" y="66" font-family="${RND}" font-weight="900" font-size="64" fill="${flash > 0.3 ? "#ffcf7a" : "#fff"}">${n}</text>
    <text x="${n >= 100 ? 250 : n >= 10 ? 214 : 178}" y="66" font-family="${en ? RND : SANS}" font-weight="900" font-size="24" fill="#cfc6ff">${en ? "RIPPLES" : "波紋"}</text>
    <text x="${pw + 120}" y="40" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="20" fill="#cfc6ff">${en ? "GOAL" : "目標"}</text>
    <text x="${pw + 120}" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="38" fill="${n === 0 ? "#7ff6ff" : "#fff"}">0</text>
    <rect x="134" y="84" width="${pw - 4}" height="16" rx="8" fill="#4d4680"/><rect x="134" y="84" width="${Math.max(16, (pw - 4) * done).toFixed(1)}" height="16" rx="8" fill="#2fc4ae"/></g>`;
};
/** 鼻子指示（上方中央）：左右兩個鼻孔，用的那邊亮＋箭頭，按住的那邊蓋著觸手點 */
const nadiSVG = (t: number, lang: Lang) => {
  const b = nadiAt(t); if (!b) return "";
  const en = lang === "en", n = nose(b), c = COL[b.phase], panic = b.idx === 10 && t - PANIC < 7.4;
  const pop = ease((t - b.s0) / 0.3), sc = 0.9 + 0.1 * pop, k = ease(b.k);
  const remain = String(Math.max(1, Math.ceil((b.phase === "in" ? 4 : 6) * (1 - b.k) - 1e-6)));
  const sideTxt = (s: string) => (en ? (s === "L" ? "LEFT" : "RIGHT") : s === "L" ? "左" : "右");
  const word = en ? `${b.phase === "in" ? "IN" : "OUT"} · ${sideTxt(n.use)}` : `${sideTxt(n.use)}邊${b.phase === "in" ? "吸" : "吐"}`;
  const nost = (s: "L" | "R") => { const x = s === "L" ? -62 : 62, use = !panic && n.use === s, pressed = panic || n.press === s;
    const arrow = use ? (b.phase === "in" ? `<path transform="translate(${x},${58 - 40 * k})" d="M0,-18 L16,4 L6,4 L6,22 L-6,22 L-6,4 L-16,4 Z" fill="${c}"/>` : `<path transform="translate(${x},${40 + 46 * k})" d="M0,18 L16,-4 L6,-4 L6,-22 L-6,-22 L-6,-4 L-16,-4 Z" fill="${c}"/>`) : "";
    return `<ellipse cx="${x}" cy="0" rx="30" ry="22" fill="${use ? c : "#e9e3f7"}" stroke="${INK}" stroke-width="6"/>${arrow}
      ${pressed ? `<circle cx="${x}" cy="0" r="30" fill="#f3a9cf" stroke="${INK}" stroke-width="6"/><circle cx="${x - 8}" cy="-6" r="6" fill="#ffd6ea"/>` : ""}
      <text x="${x}" y="-36" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 20 : 26}" fill="${use ? c : "#8a7fb8"}">${sideTxt(s)}</text>`; };
  const round = b.demo ? (en ? "DEMO" : "示範") : en ? `RIDE ${b.j + 1} · ${b.n + 1}/${NB}` : `第 ${b.j + 1} 趟 · ${b.n + 1}/${NB}`;
  return `<g transform="translate(${W / 2},${VERT ? 330 : 150}) scale(${sc.toFixed(3)})">
    <rect x="-210" y="-92" width="420" height="176" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <path d="M-12,-70 C-20,-30 -40,-10 -100,-12 M12,-70 C20,-30 40,-10 100,-12" fill="none" stroke="#d9cff0" stroke-width="8" stroke-linecap="round"/>
    ${nost("L")}${nost("R")}
    <text x="0" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="30" fill="${panic ? "#ef5b6b" : c}">${panic ? "✕" : remain}</text>
    <text x="-240" y="20" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 44 : 60}" fill="#fff" stroke="${panic ? "#ef5b6b" : c}" stroke-width="10" paint-order="stroke">${panic ? (en ? "STUCK!" : "卡住了") : word}</text>
    <text x="240" y="14" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${round}</text></g>`;
};
/** 餵小螃蟹：兩口 5-5 的小條 */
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

// ── 封面 ──
let COVER = { t: R(2) + 2.6, k: "front" as RK, push: 0.4, H: 0.62, lx: 0, ly: 0 };
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["EAT? DON'T EAT?", "IN LEFT, OUT RIGHT"] : ["吃？不吃？腦中吵不停", "左吸 右吐"];
  const fs1 = en ? 92 : 120, cw = en ? fs1 * 0.64 : fs1, w1 = big[1].length * cw + 60;
  const ev = en ? "IN ONE SIDE 4 → OUT THE OTHER 6" : "一邊鼻子吸 4 → 換另一邊吐 6";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#ff5fa2"];
  const y0 = en ? 900 : 880, y1 = en ? 1010 : 1030;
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
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">SHELL CUPS · EP5</text></g>
    <g transform="translate(1150,520) rotate(-2)"><rect width="720" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="360" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="${y0}" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="50" y="${y1 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.in}"/>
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
  if (between(t, 23, 29)) { const u = ease((t - 23) / 0.8) * (1 - ease((t - 28) / 1));
    out.push(<div key="ti" style={{ position: "absolute", top: 60, width: W, textAlign: "center", opacity: u }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: VERT ? 80 : 110, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>OCTOPUS PARK</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 36 : 46, color: "#fff", WebkitTextStroke: `10px #3fa9c9`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP5 Shell Cups · Alternate Nostril Breathing" : "章魚樂園 EP5 貝殼咖啡杯 · 交替鼻孔呼吸 電玩"}</div>
    </div>); }
  if (between(t, 39, 44.6)) { const u = ease((t - 39) / 0.5) * (1 - ease((t - 44) / 0.5));
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: 300, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Calm the coffee" : "讓咖啡平靜下來"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#7fe0ff", marginTop: 10 }}>☕ 〰 100 → 0</div>
    </div>); }
  if (between(t, 106.5, 113.5)) { const u = ease((t - 106.5) / 0.3) * (1 - ease((t - 113) / 0.5)), blink = 0.7 + 0.3 * Math.sin(t * 10);
    out.push(<div key="hv" style={{ position: "absolute", right: 60, top: VERT ? 620 : 190, opacity: u * blink }}><Pill c="#ef5b6b" txt={en ? "⚠ CUP TOO WOBBLY: VOICES LOUDER" : "⚠ 杯子太晃：聲音變大了"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 135.3, 165)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 164.3) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 50, top: VERT ? 1180 : 230 }}>
      <Pill c={COL.in} txt={en ? "CLOSE RIGHT → IN LEFT 4" : "輕輕按住右邊 → 左邊吸 4"} o={o(137)} lang={lang} />
      <Pill c={COL.out} txt={en ? "SWITCH → OUT RIGHT 6" : "換按左邊 → 右邊吐 6"} o={o(140)} lang={lang} />
      <Pill c="#a66cff" txt={en ? "OUT ONE SIDE → BACK IN THE SAME SIDE" : "從哪邊出去，就從哪邊回來"} o={o(147.5)} lang={lang} size={40} />
      <Pill c="#8a7fb8" txt={en ? "Stuffy nose? Breathe normally." : "鼻塞 → 自然呼吸"} o={o(156.5)} lang={lang} size={36} />
    </div>); }
  if (between(t, PANIC + 6.9, PANIC + 13)) { const u = ease((t - PANIC - 6.9) / 0.5) * (1 - ease((t - PANIC - 12.4) / 0.6));
    out.push(<div key="one" style={{ position: "absolute", top: VERT ? 700 : 330, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ display: "inline-block", padding: "18px 40px", borderRadius: 26, background: "#241a4a", border: "6px solid #ffd84a", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 52 : 68, color: "#ffd84a" }}>{en ? "DON'T DECIDE YET · JUST SWITCH" : "先不用決定 · 換邊就好"}</span></div>); }
  for (const [a, msg] of [[245.3, en ? "RIDE 1 CLEAR · RIPPLES 65" : "第一趟完成 · 波紋 65"], [355.3, en ? "RIDE 2 CLEAR · RIPPLES 35" : "第二趟完成 · 波紋 35"], [465.3, en ? "CALM AS A MIRROR · QUEST COMPLETE!" : "波紋歸零 · 任務完成！"]] as [number, string][]) {
    if (!between(t, a, a + 4)) continue; const u = ease((t - a) / 0.6) * (1 - ease((t - a - 3.2) / 0.8));
    out.push(<div key={msg} style={{ position: "absolute", top: VERT ? 700 : 380, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 62 : 92, color: a > 400 ? "#7ff6ff" : "#ffd6a0", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{msg}</span></div>);
  }
  if (between(t, 253, 268) || between(t, 358, 365)) { const a = t < 300 ? 253 : 358, e = t < 300 ? 268 : 365, u = ease((t - a) / 0.6) * (1 - ease((t - e + 0.8) / 0.8));
    out.push(<div key="rest" style={{ position: "absolute", left: 60, top: 200, opacity: u }}><Pill c="#8a7fb8" txt={en ? "REST · breathe normally" : "休息 · 正常呼吸"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 521, 537)) { const u = ease((t - 521) / 0.5);
    out.push(<div key="sv" style={{ position: "absolute", right: 60, top: 60, opacity: u, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>); }
  return <>{out}</>;
};

export const Park05: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cv?: any }> = ({ lang, vert = false, noEnd = false, cover = false, cv }) => {
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1;
  if (cv) COVER = { ...COVER, ...cv };
  const fr = useCurrentFrame(), t = cover ? COVER.t : fr / FPS;
  let s = shotAt(t);
  if (cover) { const b = nadiAt(t); const c = cupShot(t, COVER.k, b ? nadiFace(b, t) : { state: "happy", pose: "sit", f: 0 }, COVER.push); s = { ...c, look: c.look.clone().add(v3(COVER.lx, COVER.ly, 0)), spr: { ...c.spr, H: COVER.H } }; }
  const cam = makeCam(s), sk = skyAt(t);
  const labO = s.tag === "labels" ? (t < 27 ? ease((t - 23.3) / 1) : 1 - ease((t - 37) / 1.5)) : s.tag === "stamp" ? ease((t - 521) / 0.6) : s.tag === "next" ? 1 - ease((t - 538) / 1.5) : 0;
  const svg = spriteSVG(s, cam, t) + (cover ? "" : shellSVG(cam, t, lang) + rewardSVG(cam, t)) + hereSVG(s, cam, t, lang) + (labO > 0.01 ? labelsSVG(cam, lang, labO, s.tag === "labels" ? "intro" : s.tag === "stamp" ? "stamp" : "next", t) : "")
    + (cover ? coverSVG(lang) : vignetteSVG(t) + voicesSVG(t, lang) + smellSVG(t) + waveSVG(t, lang) + nadiSVG(t, lang) + feedSVG(t, lang));
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 39, 51], near: 0.05, far: 500 }}>
        <World t={t} s={s} lang={lang} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 540 && !noEnd && !cover ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 540) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park05" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
