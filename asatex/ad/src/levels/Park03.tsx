// @ts-nocheck
// 章魚樂園 EP3 海馬旋轉木馬（箱式呼吸 4-4-4-4）長片 9:06。大綱 park/park03-大綱.md，台詞 levels/park03.json（gen_park03_lines.py）。
// 骨架沿用 Park02.tsx（園區 park01world.ts、2.5D：3D 園區＋2D 標準 Awaluz7 照 3D 位置投影）。
// 本集新東西：
//   主角海馬：章魚騎在旋轉木馬的大海馬上；升上去＝吸 4、上面停 4、降下來＝吐 4、下面停 4。
//   方框：畫面上方一個正方形，光點沿四條邊走（四個角）。
//   心跳計：118 → 60（曲線在 park03.json 的 hr，音效也讀同一份）；木馬轉速跟著心跳。
//   反轉：第二趟煙火「碰！」心跳衝回 110 → 抓住四個角 → 掉得比第一次快；休息時煙火變漂亮。
//   收尾：潮池河豚被煙火嚇得鼓成球 → 餵牠時慢慢吐氣 → 消氣睡著。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park03.json";
import durs from "./park03.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { buildPark } from "./park01world";

let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", hold: "#ffb347", out: "#5b8cff", hold2: "#a66cff" };
const ZH = { in: "吸", hold: "停", out: "吐", hold2: "停" }, EN = { in: "INHALE", hold: "HOLD", out: "EXHALE", hold2: "HOLD" };
const PH = ["in", "hold", "out", "hold2"] as const;
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
const TR: number[] = V.trips, SL = 4, BL = 16, NB = 5, TOTAL = V.total;
const HRK: [number, number][] = (V as any).hr;
export const park03Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const between = (t: number, a: number, b: number) => t >= a && t < b;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** 角速度積分（每 0.05 秒一格，第一次用時算好） */
const integ = (fn: (t: number) => number) => { let C: number[] = []; return (t: number) => {
  if (!C.length) { let a = 0; for (let i = 0; i <= TOTAL * 20 + 20; i++) { C.push(a); a += fn(i / 20) * 0.05; } }
  const i = Math.max(0, Math.min(C.length - 2, Math.floor(t * 20))), u = t * 20 - i; return lerp(C[i], C[i + 1], u); }; };

// ── 心跳 ──
const hrAt = (t: number) => { let i = 0; while (i < HRK.length - 2 && t >= HRK[i + 1][0]) i++; const a = HRK[i], b = HRK[i + 1]; return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };
const beats = integ((t) => hrAt(t) / 60);
/** 心跳「咚」的大小 0..1（lub-dub） */
const pulse = (t: number) => { const f = beats(t) % 1; return Math.exp(-f * 9) + 0.55 * Math.exp(-Math.max(0, f - 0.2) * 12) * (f > 0.2 ? 1 : 0); };
const calmK = (t: number) => clamp((118 - hrAt(t)) / 58);   // 0＝慌（紅）→ 1＝平靜（藍）

// ── 箱式呼吸時鐘（三趟各 5 口，一口 16 秒）──
type B = { phase: typeof PH[number]; k: number; j: number; n: number; idx: number; s0: number; u: number; demo?: boolean };
const breathAt = (t: number): B | null => {
  for (let j = 0; j < 3; j++) {
    const w = t - TR[j];
    if (w < 0 || w >= NB * BL) continue;
    const n = Math.floor(w / BL), x = w - n * BL, p = Math.min(3, Math.floor(x / SL));
    return { phase: PH[p], k: (x - p * SL) / SL, j, n, idx: j * NB + n, s0: TR[j] + n * BL + p * SL, u: x / BL };
  }
  return null;
};
const DEMO0 = 143;   // 教學示範一口（143–159）
const boxAt = (t: number): B | null => {
  const b = breathAt(t); if (b) return b;
  if (between(t, DEMO0, DEMO0 + BL)) { const x = t - DEMO0, p = Math.min(3, Math.floor(x / SL)); return { phase: PH[p], k: (x - p * SL) / SL, j: -1, n: 0, idx: -1, s0: DEMO0 + p * SL, u: x / BL, demo: true }; }
  return null;
};

// ── 旋轉木馬：轉角、主角海馬高度 ──
const CC = v3(-9.5, 0, 7.6), RH = 2.2, LO = 1.15, HI = 1.85, SADDLE = 0.26;
const panicK = (t: number) => ease((t - 94) / 10) * (1 - ease((t - 114) / 8));
const carW = (t: number) => t < 90 ? 0.3 : t < 135 ? 0.25 + 0.7 * panicK(t) : t < 476 ? 0.1 + 0.22 * clamp((hrAt(t) - 60) / 58) : 0.15;
const carAng = integ(carW);
const bounceCyc = integ((t) => between(t, 90, 125) ? 0.4 + 1.8 * panicK(t) : 0.4);
const seaY = (t: number) => {
  const b = boxAt(t);
  if (b) return b.phase === "in" ? lerp(LO, HI, ease(b.k)) : b.phase === "hold" ? HI + 0.015 * Math.sin(t * 3) : b.phase === "out" ? lerp(HI, LO, ease(b.k)) : LO;
  if (between(t, 90, 130)) { const A = 0.12 + 0.55 * panicK(t) * (t < 119 ? 1 : 1 - ease((t - 119) / 8)); return LO + A * (1 - Math.cos(2 * Math.PI * bounceCyc(t))) / 2 * 1.4; }
  return LO + 0.03 * (1 - Math.cos(t * 1.3));
};
/** 主角海馬（世界座標）：中心、往外的方向 r、前進方向 f */
const hero = (t: number) => {
  const a = carAng(t), r = v3(Math.cos(a), 0, Math.sin(a)), f = v3(-Math.sin(a), 0, Math.cos(a));
  const body = CC.clone().addScaledVector(r, RH).add(v3(0, seaY(t), 0));
  return { body, r, f, seat: body.clone().add(v3(0, SADDLE, 0)).addScaledVector(f, -0.1) };
};

// ── 世界 ──
let WORLD: any = null;
const world = () => {
  if (WORLD) return WORLD;
  const w = buildPark();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true, ...o });
  // 原本 k=0 那隻小海馬收起來，換成主角大海馬
  w.carousel.children.forEach((c) => { if (c.isGroup && Math.abs(c.position.x - RH) < 0.05 && Math.abs(c.position.z) < 0.05) c.visible = false; });
  const hs = new THREE.Group(); w.carousel.add(hs);
  const S = 1.15, pink = 0xff8fb1;
  // 身體：一節一節往下變細（直立的海馬）
  [[0.0, 0.2, 0.02], [-0.22, 0.17, 0.0], [-0.4, 0.13, -0.04], [-0.54, 0.09, -0.09]].forEach(([y, r, z]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(pink)); b.scale.set(1, 1.15, 1); b.position.set(0, y, z); b.castShadow = true; hs.add(b); });
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), mat(0xffd6e4)); belly.scale.set(0.9, 1.3, 0.6); belly.position.set(0, -0.12, 0.12); hs.add(belly);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.24, 12), mat(pink)); neck.position.set(0, 0.2, 0.06); neck.rotation.x = 0.35; hs.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.36, 0.12); hs.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(pink)));
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.22, 10), mat(pink)); snout.rotation.x = Math.PI / 2 + 0.35; snout.position.set(0, -0.05, 0.17); head.add(snout);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 5), mat(0xffd84a)); crown.position.set(0, 0.14, -0.02); head.add(crown);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0x2b2150)); e.position.set(s * 0.1, 0.03, 0.06); head.add(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 })); hl.position.set(s * 0.11, 0.045, 0.09); head.add(hl); }
  for (let i = 0; i < 5; i++) { const fin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 5), mat(0xffd84a)); fin.position.set(0, 0.3 - i * 0.17, -0.19 + i * 0.015); fin.rotation.x = -1.9; hs.add(fin); }
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 16, Math.PI * 1.6), mat(pink)); tail.position.set(0, -0.7, -0.02); tail.rotation.y = Math.PI / 2; tail.rotation.z = 0.5; hs.add(tail);
  const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), mat(0xffd84a)); saddle.position.set(0, SADDLE / S - 0.08, -0.08); hs.add(saddle);
  hs.scale.setScalar(S); hs.position.set(RH, LO, 0);
  // 篷頂一圈燈泡（晚上跑馬燈）
  const bulbs = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, m = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffd36b, emissiveIntensity: 0.2 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), m); b.position.set(Math.cos(a) * 3.45, 2.95, Math.sin(a) * 3.45); w.carousel.add(b); bulbs.push(m); }
  // 河豚（潮池）
  const puf = new THREE.Group(); w.g.add(puf);
  const pb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), mat(0xffd36b)); pb.castShadow = true; puf.add(pb);
  const pbelly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), mat(0xfff4d0)); pbelly.position.set(0, -0.1, 0.1); puf.add(pbelly);
  const spikes = new THREE.Group(); puf.add(spikes);
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, th = Math.acos(1 - 2 * u), ph = i * 2.4; const d = v3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 5), mat(0xe8a93a)); sp.position.copy(d.clone().multiplyScalar(0.43)); sp.quaternion.setFromUnitVectors(UP, d); spikes.add(sp); }
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.17, 0.12, 0.36); puf.add(e);
    e.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xffffff))); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x2b2150)); pu.position.z = 0.06; e.add(pu); eyes.push(e); }
  const fins = [];
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xffb347)); f.scale.set(0.3, 0.8, 1.2); f.position.set(s * 0.42, 0, 0); puf.add(f); fins.push(f); }
  const ptail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 6), mat(0xffb347)); ptail.rotation.x = -Math.PI / 2; ptail.position.set(0, 0, -0.48); puf.add(ptail);
  puf.scale.setScalar(1.5);
  // 木馬周圍清成廣場（環繞鏡頭不會卡進樹裡）：只收樹幹＋樹冠
  const TREE = [0x8a6a4f, 0xf6b8d0, 0x6fbf5a, 0x4fa36a, 0x3f8f55, 0xb08355, 0x3f9a4a];   // 樹幹、樹冠、椰子樹幹、椰子葉
  w.g.children.forEach((o) => { if (!o.isMesh || !o.material?.color || !TREE.includes(o.material.color.getHex())) return;
    let p = o.position; if (p.lengthSq() < 1e-6) { o.geometry.computeBoundingSphere(); p = o.geometry.boundingSphere.center; }   // 椰子樹幹的座標寫在幾何裡
    if (Math.hypot(p.x - CC.x, p.z - CC.z) < 7.8) o.visible = false; });
  w.g.traverse((o) => { if (o.isMesh && o.position.distanceTo(v3(13.2, 0.1, 10.6)) < 3 && o.material?.color && [0x4fa36a, 0x8fcf6a].includes(o.material.color.getHex())) o.visible = false; });
  WORLD = { ...w, hs, hsHead: head, cbulbs: bulbs, puf, pufBody: pb, spikes, pufEyes: eyes, pufFins: fins };
  return WORLD;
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
// 去程：大門 → 噴水池左邊 → 往西到旋轉木馬
const WALK1 = mkWalk([[0, 18.9], [0, 17], [0, 10.4], [-2.9, 8.0], [-5.7, 8.9]], [[38, 1.9], [44.5, 5.0], [51, 6.4], [52, 6.6], [58.5, 6.6], [66, 11.5], [72, "end"]]);
const FOOT_FEED = v3(11.6, 0, 13.1);
const WALK2 = mkWalk([[9.6, -0.6], [6.4, 1.7], [4.2, 4.3], [3.6, 6.3], [4.2, 8.1], [7.6, 10.4], [9.4, 11.6], [11.6, 13.1]], [[476, 0], [492, "end"]]);
const TURN = [[52.2, 58.5]];

// ── 天色：晚霞 → 入夜 → 深夜 ──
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

// ── 煙火（2D，畫在天空；螢幕混色＝亮光）──
const BANG = 308.0;
const FW: [number, number, number, string, number][] = (() => {
  const L: [number, number, number, string, number][] = [[BANG, 0.64, 0.2, "#ffd84a", 1.5], [BANG + 0.35, 0.3, 0.17, "#ff5fa2", 1.15], [BANG + 0.8, 0.82, 0.3, "#7ff6ff", 0.9]];
  const cs = ["#ffd84a", "#ff5fa2", "#7ff6ff", "#a66cff", "#ff9f6e", "#9dffb0"];
  [326, 334, 342, 350].forEach((t0, i) => L.push([t0, 0.2 + 0.6 * rnd(i), 0.14 + 0.14 * rnd(i + 9), cs[i % 6], 0.8]));
  for (let i = 0; i < 18; i++) L.push([356 + i * 1.6 + rnd(i + 40) * 0.8, 0.12 + 0.76 * rnd(i + 20), 0.1 + 0.2 * rnd(i + 30), cs[i % 6], 0.75 + 0.55 * rnd(i + 50)]);
  [392, 410, 428].forEach((t0, i) => L.push([t0, 0.25 + 0.5 * rnd(i + 70), 0.15, cs[(i + 2) % 6], 0.6]));
  return L;
})();
const fireworksSVG = (t: number) => {
  const out: string[] = [];
  for (const [t0, fx, fy, c, sz] of FW) {
    const a = t - t0; if (a < -0.6 || a > 3) continue;
    const x = fx * W, y = fy * HH * (VERT ? 0.6 : 1) + (VERT ? 200 : 0);
    if (a < 0) { const u = 1 + a / 0.6; out.push(`<circle cx="${x}" cy="${(lerp(HH * 0.75, y, u)).toFixed(0)}" r="5" fill="${c}" opacity="${(0.4 + 0.6 * u).toFixed(2)}"/>`); continue; }
    const R = sz * 240 * (1 - Math.exp(-a * 3.2)), fade = Math.max(0, 1 - a / 2.6) ** 1.3, dr = a * a * 26;
    out.push(`<circle cx="${x}" cy="${y}" r="${(R * 0.9).toFixed(0)}" fill="${c}" opacity="${(0.22 * Math.exp(-a * 4)).toFixed(2)}"/>`);
    for (let i = 0; i < 28; i++) { const th = (i / 28) * Math.PI * 2 + t0, rr = R * (0.85 + 0.15 * rnd(i + t0));
      const px = x + Math.cos(th) * rr, py = y + Math.sin(th) * rr + dr;
      out.push(`<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${(5 * sz * (0.5 + 0.5 * fade)).toFixed(1)}" fill="${c}" opacity="${fade.toFixed(2)}"/><line x1="${(x + Math.cos(th) * rr * 0.7).toFixed(0)}" y1="${(y + Math.sin(th) * rr * 0.7 + dr * 0.7).toFixed(0)}" x2="${px.toFixed(0)}" y2="${py.toFixed(0)}" stroke="${c}" stroke-width="${(2.5 * sz).toFixed(1)}" opacity="${(fade * 0.6).toFixed(2)}"/>`); }
  }
  const fl = t > BANG ? 0.75 * Math.exp(-(t - BANG) * 3.5) : 0;
  if (fl > 0.01) out.push(`<rect width="${W}" height="${HH}" fill="#fff6d8" opacity="${fl.toFixed(2)}"/>`);
  return out.join("");
};

// ── 鏡頭 ──
type Spr = { foot: THREE.Vector3; H: number; o: any } | null;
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
  return { pos: back.add(v3(0, 0.6, 0)), look: ahead.add(v3(0, 0.8, 0)), fov: 50, spr: { foot: foot.add(v3(0, bob, 0)), H: 0.75, o } };
};
/** 騎在海馬上的機位（跟著木馬一起轉） */
type RK = "side" | "close" | "front" | "wide" | "low" | "sky";
const rideShot = (t: number, kind: RK, o: any, push = 0): Shot => {
  const h = hero(t), seat = h.seat, spr = { foot: seat, H: 0.75, o };
  const base = h.body.clone().add(v3(0, 0.55, 0));
  if (kind === "side") return { pos: base.clone().addScaledVector(h.r, 2.7 - push).addScaledVector(h.f, -0.35).add(v3(0, 0.25, 0)), look: base.clone().addScaledVector(h.f, 0.15), fov: 50, spr };
  if (kind === "close") return { pos: base.clone().addScaledVector(h.r, 1.9 - push).addScaledVector(h.f, -0.45).add(v3(0, 0.3, 0)), look: base.clone().add(v3(0, 0.15, 0)).addScaledVector(h.f, -0.05), fov: 46, spr };
  if (kind === "front") return { pos: base.clone().addScaledVector(h.f, 1.5 - push).addScaledVector(h.r, 1.9).add(v3(0, 0.3, 0)), look: base.clone(), fov: 50, spr };
  if (kind === "wide") { const p = CC.clone().addScaledVector(h.r, 6.4 - push * 0.6).addScaledVector(h.f, 1.2).add(v3(0, 1.9, 0)); return { pos: p, look: CC.clone().addScaledVector(h.r, 1.2).add(v3(0, 1.7, 0)), fov: 50, spr }; }
  if (kind === "low") return { pos: h.body.clone().addScaledVector(h.r, 2.1).addScaledVector(h.f, -0.9).add(v3(0, -0.55, 0)), look: CC.clone().addScaledVector(h.r, 2.4).add(v3(0, 2.9, 0)), fov: 56, spr };
  // sky：木馬外面低角度往上看，天空（煙火）在木馬上方
  return { pos: CC.clone().addScaledVector(h.r, 6.6).addScaledVector(h.f, 1.4).add(v3(0, 0.7, 0)), look: CC.clone().addScaledVector(h.r, 1.4).add(v3(0, 4.4, 0)), fov: 62, spr };
};
const breathFace = (b: B, t: number) => {
  const f = t * 30;
  if (b.phase === "in") return { state: "in", pose: aw.tween("sit", "stretch", ease(b.k) * 0.7), fill: 0.3 + 0.7 * ease(b.k), f };
  if (b.phase === "hold") return { state: "hold", pose: aw.tween("sit", "stretch", 0.7), fill: 1, f };
  if (b.phase === "out") return { state: "out", pose: aw.tween("stretch", "sit", ease(b.k) * 0.7 + 0.3), fill: 1 - 0.75 * ease(b.k), lively: 1.3, f };
  return { state: "rest", pose: "sit", f };
};
const shake = (t: number) => (between(t, BANG, BANG + 2) ? 0.06 * Math.exp(-(t - BANG) * 2.5) : 0) + (between(t, 104, 113) ? 0.02 : 0);

const shotAt = (t: number): Shot => {
  const f = t * 30;
  // 開場：大門前，心跳咚咚咚，章魚背影 → 回頭
  if (t < 22.8) { const foot = v3(0, 0, 15.6), turn = t > 12.8;
    const o = turn ? { state: t < 19.4 ? "shock" : "happy", pose: t < 19.4 ? aw.tween("idle", "crouch", 0.3 * pulse(t)) : "wave", f, lively: t < 19.4 ? 1.8 : 1 } : { state: "rest", pose: aw.tween("idle", "crouch", 0.4 * pulse(t)), view: "back", f };
    return { pos: v3(0.35, 1.05, 17.9 - Math.min(t, 22) * 0.04), look: v3(0, 1.0, 14.8), fov: 46, spr: { foot, H: 0.75, o } }; }
  if (t < 27) { const u = ease((t - 22.8) / 4), a: Shot = { pos: v3(0.35, 1.05, 17.0), look: v3(0, 1.0, 14.8), fov: 46, spr: null }; return { ...mixShot(a, pano(), u), tag: "labels" }; }
  if (t < 36) return { ...pano(), tag: "labels" };
  if (t < 44.5) { const u = ease((t - 36) / 8), w = walkShot(WALK1, t, false); return { ...mixShot(pano(), w, u), spr: u > 0.6 ? w.spr : null, tag: u < 0.15 ? "labels" : undefined }; }
  if (t < 51) { const w = walkShot(WALK1, t, false); return { ...pano({ ...w.spr, H: 2.6, o: { ...w.spr.o, view: "front", state: "happy" } }), tag: "here" }; }
  if (t < 72) return walkShot(WALK1, t, TURN.some(([a, b]) => t >= a && t < b));
  // 抬頭看木馬 → 跳上海馬
  if (t < 86) { const foot = walkAt(WALK1, 99), hop = between(t, 74, 75.2) ? Math.sin(Math.PI * (t - 74) / 1.2) * 0.35 : 0;
    return { pos: foot.clone().add(v3(1.6, 0.7, 2.4)), look: foot.clone().add(v3(-1.5, 1.0, -0.5)).lerp(CC.clone().add(v3(0, 2.2, 0)), ease((t - 75) / 6) * 0.8), fov: 54, spr: { foot: foot.clone().add(v3(0, hop, 0)), H: 0.75, o: { state: "happy", view: "back", pose: hop > 0 ? "jump" : "idle", f } } }; }
  if (t < 90) return rideShot(t, "side", { state: "happy", pose: "sit", f });
  // 第一次亂坐：喊冷靜 → 越呼吸越快 → 海馬瘋狂上下
  if (t < 94) return rideShot(t, "side", { state: "in", pose: "sit", fill: 0.7, f, lively: 1.6 });
  if (t < 101) return rideShot(t, "close", { state: "shock", pose: aw.tween("sit", "stretch", 0.5 + 0.5 * Math.sin(t * 7)), f, lively: 2.2 }, (t - 94) * 0.03);
  if (t < 106) { const fast = (t * 2.4) % 1 < 0.5; return rideShot(t, "side", { state: fast ? "in" : "out", pose: aw.tween("sit", "stretch", fast ? 0.6 : 0.1), fill: fast ? 0.9 : 0.4, f, lively: 2.4 }); }
  if (t < 113) return rideShot(t, "wide", { state: "shock", pose: aw.tween("sit", "stretch", 0.5 + 0.5 * Math.sin(t * 9)), f, lively: 2.5 }, 1.5);
  if (t < 119) return rideShot(t, "close", { state: "shock", pose: aw.tween("sit", "crouch", 0.5 + 0.5 * Math.sin(t * 2.5)), f, lively: 1.2 });
  if (t < 126) return rideShot(t, "front", { state: "hold", pose: "sit", fill: 0.6, f }, (t - 119) * 0.05);
  if (t < 135) return rideShot(t, "front", { state: "happy", pose: "sit", f }, 0.35);
  // 教學：全景 → 示範一口
  if (t < DEMO0) return rideShot(t, "wide", { state: "happy", pose: "sit", f }, (t - 135) * 0.15);
  const b = boxAt(t);
  if (b && b.demo) return rideShot(t, "side", breathFace(b, t), 0.3);
  if (t < 165) return rideShot(t, "front", { state: "happy", pose: "sit", f });
  if (!b) {
    if (t < 256) return rideShot(t, "wide", { state: "rest", pose: "sit", f });
    if (t < 275) return rideShot(t, "sky", { state: "rest", pose: "sit", f });
    if (t < 361) return rideShot(t, "wide", { state: "rest", pose: "sit", f });
    if (between(t, 366, 372)) return rideShot(t, "close", { state: "happy", pose: "sit", f });
    if (t < 385) return rideShot(t, "sky", { state: "happy", pose: "sit", f });
    if (t < 476) { const u = ease((t - 470) / 6); return rideShot(t, u > 0 ? "wide" : "close", { state: "rest", pose: "sit", f }, u > 0 ? -u * 3 : 0); }
    return endShot(t);
  }
  const o = breathFace(b, t);
  // 反轉：煙火「碰！」
  if (between(t, BANG - 1, 323)) {
    const panic = between(t, BANG, 315);
    const oo = panic ? { state: "shock", pose: aw.tween("sit", "stretch", 0.6 + 0.3 * Math.sin(t * 8)), fill: 0.9, lively: 2.6, f } : o;
    if (t < BANG) return rideShot(t, "low", o);
    if (t < 311) return rideShot(t, "close", oo, 0.2);
    if (t < 315) return rideShot(t, "front", oo);
    return rideShot(t, "side", oo, 0.3);
  }
  if (between(t, 461, 465)) return rideShot(t, "close", { ...o, state: "rest" });
  if (between(t, 446, 449)) return rideShot(t, "close", { state: "out", pose: "stretch", fill: 1, f });   // 打哈欠
  // 一般：每口換機位
  const m = (b.idx + b.j) % 4;
  if (m === 0) return rideShot(t, "side", o, b.u * 0.5);
  if (m === 1) return rideShot(t, "wide", o, b.u * 1.2);
  if (m === 2) return rideShot(t, b.phase === "in" || b.phase === "hold" ? "close" : "front", o);
  return rideShot(t, b.phase === "in" || b.phase === "hold" ? "low" : "side", o);
};
// 收尾：走到潮池 → 餵河豚慢吐 → 拉回全景（木馬蓋章）→ 推向海盜船（下一集）
const FEED0 = 495, FEED1 = 505;
const feedCam = { pos: v3(13.2, 1.7, 15.2), look: v3(12.3, 0.35, 11.2) };
const PUF = v3(12.5, 0.42, 11.0);
const puffK = (t: number) => t < FEED0 ? 1 : 1 - ease((t - FEED0) / 12);   // 1＝鼓成球、0＝消氣
const endShot = (t: number): Shot => {
  const f = t * 30;
  if (t < 492) return walkShot(WALK2, t, false);
  const foot = FOOT_FEED.clone();
  const feedO = between(t, FEED0, FEED1) ? { ...(((t - FEED0) % 10) < 5 ? { state: "in", fill: 0.3 + 0.7 * ease(((t - FEED0) % 10) / 5) } : { state: "out", fill: 1 - 0.75 * ease((((t - FEED0) % 10) - 5) / 5) }), pose: aw.tween("idle", "push", ease(((t - FEED0) % 5) / 1.2)), f, lively: 1.3 }
    : t < FEED0 ? { state: "shock", pose: "idle", f } : { state: t < 507 ? "happy" : "rest", pose: t < 507 ? "wave" : "sit", f };
  const feed: Shot = { pos: feedCam.pos.clone(), look: feedCam.look.clone(), fov: 50, spr: { foot, H: 0.75, o: feedO } };
  if (t < 516) return feed;
  if (t < 521) { const u = ease((t - 516) / 5), s = mixShot(feed, pano(), u); return { ...s, spr: u < 0.35 ? feed.spr : null }; }
  if (t < 524) return { ...pano(), tag: "stamp" };
  const u = ease((t - 524) / 10); return { pos: PANO.pos.clone().lerp(v3(9.5, 7.5, 13), u), look: PANO.look.clone().lerp(v3(13.2, 2.5, 3.3), u), fov: lerp(36, 48, u), spr: null, tag: "next" };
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
  w.starMat.opacity = ease((t - 280) / 30) * 0.8;
  w.lampMat.emissiveIntensity = 2.2 * ease((t - 220) / 30);
  // 前兩集已完成：雲霄飛車夜光軌道亮著、摩天輪燈亮著慢慢轉
  w.glow.forEach((m) => { m.emissiveIntensity = 1.4 * ease((t - 240) / 40); m.color.set("#e8fdff"); });
  w.car.position.set(0, -50, 0);
  w.ferris.rotation.z = t * 0.04; w.ferrisBulbs.emissiveIntensity = 0.3 + 1.6 * ease((t - 220) / 40);
  // 旋轉木馬＋主角海馬
  w.carousel.rotation.y = -carAng(t);
  w.hs.position.y = seaY(t); w.hs.rotation.z = between(t, 104, 118) ? 0.12 * Math.sin(t * 11) * panicK(t) : 0;
  w.hsHead.rotation.x = 0.15 * Math.sin(t * 1.2);
  const nb = 0.3 + 2.4 * ease((t - 250) / 40);
  w.cbulbs.forEach((m, i) => { const ch = 0.6 + 0.4 * Math.sin(t * 3 - i * 0.9); m.emissiveIntensity = nb * ch; m.emissive.set(i % 2 ? "#ffd36b" : "#ff9fc8"); });
  w.pirate.rotation.z = 0.42 * Math.sin(t * 0.9);
  w.drops.forEach((d) => { const { a, i } = d.userData, q = ((i / 9 + t * 0.6) % 1), r = 0.6 + q * 1.3; d.position.set(Math.cos(a) * r, 2.0 + q * 1.6 - q * q * 2.6, 5 + Math.sin(a) * r); });
  w.guests.forEach((g) => { g.visible = g.userData.leave > 0.75 * nf && g.position.distanceTo(s.pos) > 3.2; });
  // 河豚：鼓成球（發抖）→ 慢慢消氣 → 睡著
  const pk = puffK(t), tremble = pk > 0.5 && t < FEED0 ? 0.015 * Math.sin(t * 40) : 0;
  w.puf.position.copy(PUF).add(v3(tremble, 0.04 * Math.sin(t * 1.4), 0)); w.puf.rotation.y = -0.5 + 0.1 * Math.sin(t * 0.6);
  w.pufBody.scale.setScalar(lerp(0.62, 1, pk)); w.spikes.scale.setScalar(lerp(0.55, 1, pk));
  w.spikes.children.forEach((sp) => sp.scale.setScalar(lerp(0.15, 1, pk)));
  const sleep = ease((t - 507) / 2);
  w.pufEyes.forEach((e) => { e.position.z = lerp(0.24, 0.36, pk); e.scale.set(1, lerp(1, 0.15, sleep), 1); });
  w.pufFins.forEach((fi, i) => { fi.position.x = (i ? 1 : -1) * lerp(0.28, 0.42, pk); fi.rotation.y = 0.5 * Math.sin(t * (pk > 0.5 ? 9 : 3) + i); });
  w.seals.forEach((s2, i) => { s2.hd.rotation.z = -0.45 + 0.05 * Math.sin(t * 0.7 + i); });
  w.fish.forEach((fi) => { const { x, z, ph } = fi.userData; fi.position.set(x + 0.3 * Math.sin(t * 0.8 + ph), 0.15, z + 0.2 * Math.cos(t * 0.8 + ph)); fi.rotation.y = -t * 0.8 - ph; });
  const throwK = [FEED0 + 1.0, FEED0 + 6.0].map((a) => (t - a) / 1.1).find((k) => k >= 0 && k < 1);
  w.feed.visible = throwK !== undefined;
  if (throwK !== undefined) { const a = FOOT_FEED.clone().add(v3(0.3, 0.9, -0.2)), bb = PUF.clone().add(v3(0, 0.2, 0.3)), p = a.clone().lerp(bb, throwK); p.y += Math.sin(Math.PI * throwK) * 0.8; w.feed.position.copy(p); w.feed.rotation.z = t * 9; }
  return <primitive object={w.g} />;
};

// ── 2D：角色 ──
const spriteXf = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return null;
  const { foot, H } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return null;
  return { sx: ((a.x + 1) / 2) * W, sy: ((1 - a.y) / 2) * HH, k: Math.abs(((b.y - a.y) / 2) * HH) / 760 };
};
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const x = spriteXf(s, cam); if (!x) return "";
  const o = s.spr.o;
  return `<g transform="translate(${x.sx.toFixed(1)},${x.sy.toFixed(1)}) scale(${x.k.toFixed(4)}) translate(0,-430)">${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o, t)}</g>`;
};
const fxSVG = (o: any, T: number) => {
  const t = (o.f || 0) / 30;
  if (o.state === "out") return [0, 1, 2, 3].map((i) => { const u = (t * 1.1 + i * 0.25) % 1; return `<circle cx="${-120 - u * 220}" cy="${-150 - u * 80 + Math.sin(i * 2 + t * 3) * 20}" r="${24 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.state === "in" && o.view !== "back") return [0, 1, 2].map((i) => { const u = (t * 0.9 + i * 0.33) % 1; return `<path transform="translate(${300 - u * 250 + i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  // 暈：頭上轉圈的小星星
  if (between(T, 113, 119.5)) return [0, 1, 2].map((i) => { const a = T * 4 + i * 2.1; return `<path transform="translate(${(Math.cos(a) * 170).toFixed(0)},${(-470 + Math.sin(a) * 40).toFixed(0)}) scale(.8)" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>`; }).join("");
  return "";
};
const proj = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };
/** 心跳暈影：畫面邊緣跟著心跳一縮一縮（開場、亂坐、煙火） */
const vignetteSVG = (t: number) => {
  const k = t < 24 ? 1 - ease((t - 20) / 4) : between(t, 90, 125) ? ease((t - 90) / 2) * (1 - ease((t - 119) / 6)) : between(t, BANG, 330) ? 1 - ease((t - 314) / 16) : 0;
  if (k < 0.01) return "";
  const p = pulse(t);
  return `<defs><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#ef2b5b" stop-opacity="0"/><stop offset="1" stop-color="#ef2b5b" stop-opacity="1"/></radialGradient></defs>
    <rect width="${W}" height="${HH}" fill="url(#vig)" opacity="${(k * (0.15 + 0.45 * p)).toFixed(2)}"/>`;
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
const labelsSVG = (cam: THREE.PerspectiveCamera, lang: Lang, o: number, mode: "intro" | "stamp" | "next", t: number) => LABELS.map(([ch, en, zh, br, c, p], i) => {
  const [x, y, z] = proj(v3(p[0], p[1], p[2]), cam); if (z > 1) return "";
  const u = mode === "intro" ? ease((t - 23.5 - i * 0.3) / 0.5) : 1, tx = lang === "en" ? en : zh, wd = 64 + tx.length * (lang === "en" ? 15 : 24) + (br ? 80 : 0);
  const stampOld = i <= 1 ? 1 : 0, stampNew = i === 2 && mode !== "intro" ? ease((t - 521.3) / 0.4) : 0, stamp = Math.max(stampOld, stampNew);
  const hiIdx = mode === "intro" ? 2 : mode === "next" || t > 523 ? 3 : -1, hi = i === hiIdx ? 1 : 0;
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

const HEART = "M0,30 C-40,0 -60,-20 -60,-42 C-60,-64 -42,-78 -24,-78 C-12,-78 -4,-72 0,-62 C4,-72 12,-78 24,-78 C42,-78 60,-64 60,-42 C60,-20 40,0 0,30 Z";
/** 心跳計（左上）：跳動的心＋數字＋目標 60 */
const heartSVG = (t: number, lang: Lang) => {
  if (t < 39 || t > 476) return "";
  const o = ease((t - 39) / 0.6) * (1 - ease((t - 474) / 1)), hr = Math.round(hrAt(t)), ck = calmK(t), p = pulse(t);
  const c = "#" + new THREE.Color("#ef5b6b").lerp(new THREE.Color("#5b8cff"), ck).getHexString();
  const spike = between(t, BANG, BANG + 3) ? 1 - ease((t - BANG) / 3) : 0;
  const pw = 250, fillW = pw * ck;
  return `<g transform="translate(40,${VERT ? 60 : 38})" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${pw + 196}" height="128" rx="24" fill="#241a4a" opacity=".85" stroke="${spike > 0 ? "#ef5b6b" : "none"}" stroke-width="${(8 * spike).toFixed(1)}"/>
    <g transform="translate(62,58) scale(${(0.62 + 0.14 * p + 0.15 * spike).toFixed(3)})"><path d="${HEART}" fill="${c}" stroke="#fff" stroke-width="7"/></g>
    <text x="140" y="62" font-family="${RND}" font-weight="900" font-size="64" fill="#fff">${hr}</text>
    <text x="${hr >= 100 ? 262 : 228}" y="62" font-family="${RND}" font-weight="900" font-size="24" fill="#cfc6ff">BPM</text>
    <text x="${pw + 120}" y="40" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="20" fill="#cfc6ff">${lang === "en" ? "GOAL" : "目標"}</text>
    <text x="${pw + 120}" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="38" fill="${ck > 0.99 ? "#7ff6ff" : "#fff"}">60</text>
    <rect x="140" y="80" width="${pw - 10}" height="16" rx="8" fill="#4d4680"/><rect x="140" y="80" width="${Math.max(16, fillW - 10).toFixed(1)}" height="16" rx="8" fill="${c}"/></g>`;
};
/** 方框（上方中央）：光點沿四條邊走＝四個角 */
const boxSVG = (t: number, lang: Lang) => {
  const b = boxAt(t); if (!b) return "";
  const en = lang === "en", c = COL[b.phase], S = 62, remain = Math.max(1, Math.ceil(SL * (1 - b.k) - 1e-6));
  const pop = ease((t - b.s0) / 0.35), sc = 0.88 + 0.12 * pop;
  const corner = [[-S, S], [-S, -S], [S, -S], [S, S]];   // 左下 → 左上 → 右上 → 右下 → 回左下
  const pi = PH.indexOf(b.phase), a0 = corner[pi], a1 = corner[(pi + 1) % 4], k = b.phase === "in" || b.phase === "out" ? ease(b.k) : b.k;
  const dx = lerp(a0[0], a1[0], k), dy = lerp(a0[1], a1[1], k);
  const edges = PH.map((ph, i) => { const p0 = corner[i], p1 = corner[(i + 1) % 4], cur = i === pi, done = i < pi;
    return `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="${COL[ph]}" stroke-width="${cur ? 16 : 10}" stroke-linecap="round" opacity="${cur || done ? 1 : 0.3}"/>`; }).join("");
  const grab = between(t, 315, 323) ? 0.5 + 0.5 * Math.sin(t * 6) : 0;   // 「抓住四個角」
  const round = b.demo ? (en ? "DEMO" : "示範") : en ? `RIDE ${b.j + 1} · ${b.n + 1}/${NB}` : `第 ${b.j + 1} 趟 · ${b.n + 1}/${NB}`;
  return `<g transform="translate(${W / 2},${VERT ? 330 : 166}) scale(${(sc * 1.15).toFixed(3)})">
    ${grab ? `<rect x="${-S - 34}" y="${-S - 34}" width="${2 * S + 68}" height="${2 * S + 68}" rx="34" fill="none" stroke="#ffd84a" stroke-width="10" opacity="${grab.toFixed(2)}"/>` : ""}
    <rect x="${-S - 22}" y="${-S - 22}" width="${2 * S + 44}" height="${2 * S + 44}" rx="26" fill="#fff" stroke="${INK}" stroke-width="6"/>${edges}
    ${corner.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/>`).join("")}
    <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="26" fill="${c}" opacity=".3"/><circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="16" fill="#fff" stroke="${c}" stroke-width="8"/>
    <text y="22" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="60" fill="${c}">${remain}</text>
    <text x="-120" y="20" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 46 : 64}" fill="#fff" stroke="${c}" stroke-width="10" paint-order="stroke">${en ? EN[b.phase] : ZH[b.phase]}</text>
    <text x="120" y="14" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${round}</text></g>`;
};
/** 餵河豚：兩口 5-5 的小條 */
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
let COVER = { t: 309.5, k: "front" as RK, push: 0.3, H: 0.75, lx: 1.0, ly: -0.3 };
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["HEART RACING?", "GIVE IT 4 CORNERS"] : ["心跳好快？", "給它四個角"];
  const fs1 = en ? 92 : 150, cw = en ? fs1 * 0.64 : fs1, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 4 → HOLD 4 → EXHALE 4 → HOLD 4" : "吸 4 → 停 4 → 吐 4 → 停 4　心跳 118 → 60";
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
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">CAROUSEL · EP3</text></g>
    <g transform="translate(1150,520) rotate(-2)"><rect width="720" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="360" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 25 : 30}" fill="${INK}">${ev}</text></g>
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
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 36 : 46, color: "#fff", WebkitTextStroke: `10px #e0559a`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP3 Seahorse Carousel · Box Breathing 4-4-4-4" : "章魚樂園 EP3 海馬旋轉木馬 · 箱式呼吸 4-4-4-4 電玩"}</div>
    </div>); }
  if (between(t, 39, 44.6)) { const u = ease((t - 39) / 0.5) * (1 - ease((t - 44) / 0.5));
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: 300, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Bring your heart rate back to 60" : "讓心跳回到 60"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ff9fb8", marginTop: 10 }}>♥ 118 → 60 BPM</div>
    </div>); }
  if (between(t, 106.5, 113.5)) { const u = ease((t - 106.5) / 0.3) * (1 - ease((t - 113) / 0.5)), blink = 0.7 + 0.3 * Math.sin(t * 10);
    out.push(<div key="ooc" style={{ position: "absolute", right: 60, top: VERT ? 620 : 190, opacity: u * blink }}><Pill c="#ef5b6b" txt={en ? "⚠ SEAHORSE SPEED: OUT OF CONTROL" : "⚠ 海馬速度：失控"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 135.3, 165)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 164.3) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 50, top: VERT ? 1180 : 210 }}>
      <Pill c={COL.in} txt={en ? "UP → INHALE 4" : "升上去 → 吸 4"} o={o(137)} lang={lang} />
      <Pill c={COL.hold} txt={en ? "TOP → HOLD 4" : "上面 → 停 4"} o={o(138.6)} lang={lang} />
      <Pill c={COL.out} txt={en ? "DOWN → EXHALE 4" : "降下來 → 吐 4"} o={o(140.2)} lang={lang} />
      <Pill c={COL.hold2} txt={en ? "BOTTOM → HOLD 4" : "下面 → 停 4"} o={o(141.8)} lang={lang} />
      <Pill c="#8a7fb8" txt={en ? "Can't hold? Hold shorter." : "停不住 → 停短一點"} o={o(156)} lang={lang} size={36} />
    </div>); }
  for (const [a, msg] of [[245.3, en ? "RIDE 1 CLEAR · ♥ 92" : "第一趟完成 · 心跳 92"], [355.3, en ? "RIDE 2 CLEAR · ♥ 76" : "第二趟完成 · 心跳 76"], [465.3, en ? "♥ 60 · QUEST COMPLETE!" : "心跳 60 · 任務完成！"]] as [number, string][]) {
    if (!between(t, a, a + 6)) continue; const u = ease((t - a) / 0.6) * (1 - ease((t - a - 5.2) / 0.8));
    out.push(<div key={msg} style={{ position: "absolute", top: VERT ? 700 : 380, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 66 : 96, color: a > 400 ? "#7ff6ff" : "#ffd6e4", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{msg}</span></div>);
  }
  if (between(t, 253, 268) || between(t, 358, 365)) { const a = t < 300 ? 253 : 358, e = t < 300 ? 268 : 365, u = ease((t - a) / 0.6) * (1 - ease((t - e + 0.8) / 0.8));
    out.push(<div key="rest" style={{ position: "absolute", left: 60, top: 200, opacity: u }}><Pill c="#8a7fb8" txt={en ? "REST · breathe normally" : "休息 · 正常呼吸"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 521, 537)) { const u = ease((t - 521) / 0.5);
    out.push(<div key="sv" style={{ position: "absolute", right: 60, top: 60, opacity: u, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>); }
  return <>{out}</>;
};

export const Park03: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cv?: any }> = ({ lang, vert = false, noEnd = false, cover = false, cv }) => {
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1;
  if (cv) COVER = { ...COVER, ...cv };
  const fr = useCurrentFrame(), t = cover ? COVER.t : fr / FPS;
  let s = shotAt(t);
  if (cover) { const c = rideShot(t, COVER.k, { state: "happy", pose: "sit", f: 0 }, COVER.push); const rt = c.look.clone().sub(c.pos).cross(UP).normalize(); c.look.addScaledVector(rt, COVER.lx).add(v3(0, COVER.ly, 0)); s = { ...c, spr: { ...c.spr, H: COVER.H } }; }
  const sh = cover ? 0 : shake(t);
  if (sh) { s = { ...s, pos: s.pos.clone().add(v3(sh * Math.sin(t * 61), sh * Math.sin(t * 47), 0)) }; }
  const cam = makeCam(s), sk = skyAt(t);
  const labO = s.tag === "labels" ? (t < 27 ? ease((t - 23.3) / 1) : 1 - ease((t - 37) / 1.5)) : s.tag === "stamp" ? ease((t - 521) / 0.6) : s.tag === "next" ? 1 - ease((t - 538) / 1.5) : 0;
  const svg = spriteSVG(s, cam, t) + hereSVG(s, cam, t, lang) + (labO > 0.01 ? labelsSVG(cam, lang, labO, s.tag === "labels" ? "intro" : s.tag === "stamp" ? "stamp" : "next", t) : "")
    + (cover ? coverSVG(lang) : vignetteSVG(t) + heartSVG(t, lang) + boxSVG(t, lang) + feedSVG(t, lang));
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  const fw = fireworksSVG(t);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 39, 51], near: 0.05, far: 500 }}>
        <World t={t} s={s} />
      </ThreeCanvas>
      {fw ? <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }} dangerouslySetInnerHTML={{ __html: fw }} /> : null}
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 540 && !noEnd && !cover ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 540) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park03" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
