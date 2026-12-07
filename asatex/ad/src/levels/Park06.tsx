// @ts-nocheck
// 章魚樂園 EP6 激流泛舟（蜂鳴呼吸 4 吸＋8 哼）長片 5:52。企劃 park/park06-大綱.md，台詞 levels/park06.json（gen_park06_lines.py）。
// 11/09 用戶授權自由發揮 → 不套 EP1–5 的園區格式：全新 3D 河道（峽谷 → 嗡嗡洞 → 急流 → 回音洞 → 大急流 → 瀑布 → 螢光湖）。
// 2.5D：3D 河道＋2D 標準 Awaluz7（照 3D 位置投影，坐在橡皮艇上）。
// 機制：雜音飛蟲（每隻帶一個念頭字）繞著章魚；每哼一口，聲波圈把飛蟲推開、山洞螢火蟲亮一段、雜音計降一點。
//   回音洞反轉：雜音彈回來 → 大聲哼 → 嗆到 →「不用大聲，要長」；第 3 口起山洞跟著一起哼（金色聲波從洞壁回來）。
//   高潮：最後一口哼著慢動作衝下瀑布（遮幅＋SLOW MOTION），落進螢光湖、整面牆亮起來。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park06.json";
import durs from "./park06.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";

let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", hum: "#a66cff", gold: "#ffcf5a" };
const LINES = data.lines as Line[];
const V = data.versions.long as any;
const DURS = durs as Record<string, number>;
const BRE: number[] = V.breaths, DEMO: number = V.demo, NOISEK: [number, number][] = V.noise, TOTAL: number = V.total, BL = 12;
export const park06Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const between = (t: number, a: number, b: number) => t >= a && t < b;
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── 段落 ──
const ZONE: [string, number, number][] = Object.entries(V.zones).map(([k, [a, b]]: any) => [k, a, b]);
const zoneAt = (t: number) => (ZONE.find(([, a, b]) => t >= a && t < b) || ZONE[ZONE.length - 1])[0];
const inCave = (t: number) => { const z = zoneAt(t); return z === "cave1" || z === "cave2"; };
const EDGE_T = 292, DROP_T = 300, ECHO = 152.5, LOUD = 156.0, COUGH = 158.8, FISH = 131.0, STAMP = 309.6;

// ── 呼吸時鐘：一口 12 秒（吸 4、哼 8）──
type B = { phase: "in" | "hum"; k: number; idx: number; n: number; g: "demo" | "c1" | "c2" | "edge"; s0: number };
const breathAt = (t: number): B | null => {
  const all = [DEMO, ...BRE];
  for (let i = 0; i < all.length; i++) { const w = t - all[i]; if (w < 0 || w >= BL) continue;
    const g = i === 0 ? "demo" : i <= 5 ? "c1" : i <= 10 ? "c2" : "edge", n = i === 0 ? 0 : (i - 1) % 5;
    return w < 4 ? { phase: "in", k: w / 4, idx: i - 1, n, g, s0: all[i] } : { phase: "hum", k: (w - 4) / 8, idx: i - 1, n, g, s0: all[i] + 4 }; }
  return null;
};
/** 某一組的進度 0..1（每口哼完算一口） */
const groupDone = (t: number, list: number[]) => list.reduce((a, s) => a + ease((t - s - 4) / 8), 0) / list.length;
const C1 = BRE.slice(0, 5), C2 = BRE.slice(5, 10), ED = BRE.slice(10);
const chorus = (t: number) => { const b = breathAt(t); return b && b.g === "c2" && b.n >= 2 && b.phase === "hum" ? ease(b.k / 0.2) * (1 - ease((b.k - 0.85) / 0.15)) : 0; };

// ── 雜音計 ──
const noiseAt = (t: number) => { let v = NOISEK[0][1], prev = v, t0 = -9;
  for (const [a, b] of NOISEK) if (t >= a) { prev = v; v = b; t0 = a; }
  return lerp(prev, v, ease((t - t0) / 1.0)); };

// ── 河道：速度表 → 行進距離 s(t)、高度 h ──
const SPD = (t: number) => t < 14 ? 5 : t < 40 ? 1.4 : t < 56 ? 1.0 : t < 62 ? 2.2 : t < 123 ? 0.8 : t < 150 ? 6.0 : t < 226 ? 0.75 : t < 248 ? 6.5 : t < 288 ? 0.3 : t < 292 ? 0.6 : 0;
const SLOPE = (t: number) => t < 14 ? -0.06 : between(t, 123, 150) ? -0.09 : between(t, 226, 248) ? -0.11 : -0.004;
const DT = 1 / 30, NT = Math.ceil(TOTAL / DT) + 2;
const ST = new Float32Array(NT), HT = new Float32Array(NT);
{ let s = 0, h = 0; const raw = new Float32Array(NT); for (let i = 0; i < NT; i++) raw[i] = SPD(i * DT);
  const K = 45; for (let i = 0; i < NT; i++) { let a = 0, n = 0; for (let j = -K; j <= K; j++) { const q = i + j; if (q >= 0 && q < NT) { a += raw[q]; n++; } }
    const sp = i * DT >= EDGE_T ? 0 : a / n; ST[i] = s; HT[i] = h; s += sp * DT; h += SLOPE(i * DT) * sp * DT; } }
const sAt = (t: number) => ST[Math.max(0, Math.min(NT - 1, Math.round(t / DT)))];
const S_E = sAt(EDGE_T);
const hAtS = (s: number) => { if (s <= 0) return 0; if (s >= S_E) return HT[Math.round(EDGE_T / DT)];
  let lo = 0, hi = Math.round(EDGE_T / DT); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ST[m] < s) lo = m; else hi = m; } return HT[lo]; };
const sOfT = (t: number) => sAt(t);
const CAVE = [[sOfT(58), sOfT(123)], [sOfT(150), sOfT(226)]];
const caveK = (s: number) => Math.max(...CAVE.map(([a, b]) => clamp((s - a + 6) / 6) * clamp((b + 6 - s) / 6)));
const rapidS = (s: number) => Math.max(clamp((sOfT(14) - s) / 8), ...[[123, 150], [226, 248]].map(([a, b]) => clamp((s - sOfT(a) + 4) / 8) * clamp((sOfT(b) + 4 - s) / 8)));
const P = (s: number) => v3(s, hAtS(s), 9 * Math.sin(s / 45) + 4 * Math.sin(s / 19 + 1));
const TAN = (s: number) => P(s + 0.5).sub(P(s - 0.5)).setY(0).normalize();
const SIDE = (s: number) => { const T = TAN(s); return v3(-T.z, 0, T.x); };
const E0 = P(S_E), TE = TAN(S_E), SE = SIDE(S_E), HE = E0.y;
const FALL = 22, LAKE_Y = HE - FALL, LC = E0.clone().addScaledVector(TE, 16).setY(LAKE_Y);
const rapidT = (t: number) => (between(t, 0, 14) ? 1 - ease((t - 11) / 3) : 0) + (between(t, 123, 150) ? ease((t - 123) / 2) * (1 - ease((t - 147) / 3)) : 0) + (between(t, 226, 248) ? ease((t - 226) / 2) * (1 - ease((t - 245) / 3)) : 0);

/** 橡皮艇的位置與方向 */
const raft = (t: number) => {
  if (t < EDGE_T) { const s = sAt(t), rk = rapidT(t), T = TAN(s), sd = SIDE(s);
    const lat = 0.55 * rk * Math.sin(t * 1.3) + 0.15 * Math.sin(t * 0.37);
    const p = P(s).addScaledVector(sd, lat); p.y += 0.12 + 0.05 * Math.sin(t * 2.1) + rk * 0.12 * Math.abs(Math.sin(t * 6.3));
    return { p, T, sd, yaw: 0.35 * rk * Math.sin(t * 0.9) + 0.06 * Math.sin(t * 0.5), pitch: rk * 0.08 * Math.sin(t * 5.1), s }; }
  if (t < DROP_T) { const u = (t - EDGE_T) / (DROP_T - EDGE_T), fu = Math.pow(u, 1.7);
    const p = E0.clone().addScaledVector(TE, 1.2 + 9 * u); p.y = HE + 0.12 + 1.0 * Math.sin(Math.PI * Math.min(1, u * 3)) * (u < 0.33 ? 1 : 0) - FALL * fu;
    return { p, T: TE, sd: SE, yaw: 0.2 * Math.sin(u * 4), pitch: -0.55 * Math.sin(Math.PI * u), s: S_E }; }
  const x = t - DROP_T, p = E0.clone().addScaledVector(TE, 10.2 + 4 * ease(x / 30));
  p.y = LAKE_Y + 0.12 + 0.35 * Math.exp(-x * 1.5) * Math.abs(Math.cos(x * 6)) + 0.04 * Math.sin(t * 1.7);
  return { p, T: TE, sd: SE, yaw: 0.25 * ease(x / 20) + 0.04 * Math.sin(t * 0.6), pitch: 0, s: S_E };
};

// ── 材質小工具 ──
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const dotTex = () => tex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const flowTex = () => tex(128, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(150,215,235,${0.25 + 0.4 * hash(i)})`; g.lineWidth = 2 + 4 * hash(i + 9); const x = hash(i + 3) * w, y = hash(i + 5) * h, l = 20 + 50 * hash(i + 7);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l * 0.3, x - 6, y + l * 0.6, x, y + l); g.stroke(); } });
const fallTex = () => tex(128, 256, (g, w, h) => { g.fillStyle = "#cdefff"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * hash(i)})`; g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 2 + 5 * hash(i + 3), 20 + 60 * hash(i + 4)); } });

// ── 世界 ──
const WORLDS: Record<string, any> = {};
const world = (lang: Lang) => {
  if (WORLDS[lang]) return WORLDS[lang];
  const g = new THREE.Group();
  const mat = (c: number, o: any = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, ...o });
  const hemi = new THREE.HemisphereLight(0xffffff, 0x5a4a6a, 1.0); g.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb07a, 1.4); sun.position.set(-40, 30, 20); g.add(sun); g.add(sun.target);
  const S0 = -30, S1 = S_E + 0.6, NS = Math.ceil((S1 - S0) / 0.6);
  // 河面（帶狀，頂點色：平靜深青、急流泛白、山洞更暗）
  const flow = flowTex(); flow.repeat.set(1, 1);
  { const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], NX = 6;
    const deep = new THREE.Color("#1f8fa8"), white = new THREE.Color("#d9f6ff"), cave = new THREE.Color("#155a70");
    for (let i = 0; i <= NS; i++) { const s = S0 + (i / NS) * (S1 - S0), p = P(Math.max(0, s)), sd = SIDE(Math.max(0, s)), wd = lerp(5.2, 4.0, caveK(s)), r = rapidS(s), ck = caveK(s);
      for (let j = 0; j <= NX; j++) { const x = (j / NX - 0.5) * wd, q = p.clone().addScaledVector(sd, x); q.y += r * 0.12 * Math.sin(i * 1.7 + j * 2.3);
        pos.push(q.x, q.y, q.z); const c = deep.clone().lerp(cave, ck * 0.7).lerp(white, Math.min(0.85, r * (0.45 + 0.4 * hash(i * 7 + j)))); col.push(c.r, c.g, c.b); uv.push(j / NX, s / 6); }
      if (i < NS) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: flow, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide }))); }
  // 峽谷牆＋山洞頂：沿河的拱形條帶（半徑在山洞變窄）
  const rockMat = mat(0xb9876a), caveMat = mat(0x7a6a8c, { side: THREE.DoubleSide }), wallMat = mat(0xc98f6a, { side: THREE.DoubleSide });
  const strip = (a0: number, a1: number, NA: number, m: THREE.Material, only?: (s: number) => boolean) => {
    const pos: number[] = [], idx: number[] = []; let rows = 0;
    for (let i = 0; i <= NS; i++) { const s = S0 + (i / NS) * (S1 - S0); if (only && !only(s)) continue;
      const p = P(Math.max(0, s)), sd = SIDE(Math.max(0, s)), ck = caveK(s), rx = lerp(7.5, 3.4, ck), ry = lerp(11, 4.4, ck);
      for (let j = 0; j <= NA; j++) { const a = a0 + (a1 - a0) * (j / NA), jit = 1 + 0.12 * (hash(i * 31 + j * 7) - 0.5) * 2;
        const q = p.clone().addScaledVector(sd, Math.cos(a) * rx * jit); q.y += Math.sin(a) * ry * jit - 0.6; pos.push(q.x, q.y, q.z); }
      if (rows > 0) for (let j = 0; j < NA; j++) { const b = rows * (NA + 1) + j, a = b - NA - 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      rows++; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m2 = new THREE.Mesh(geo, m); g.add(m2); return m2; };
  strip(-0.35, 0.7, 5, wallMat); strip(Math.PI - 0.7, Math.PI + 0.35, 5, wallMat);
  const inC = (s: number) => CAVE.some(([a, b]) => s > a - 1.5 && s < b + 1.5);
  strip(0.6, Math.PI - 0.6, 10, caveMat, inC);
  // 洞口岩石框
  for (const [a, b] of CAVE) for (const s of [a - 1, b + 1]) for (let k = 0; k < 9; k++) { const ang = (k / 8) * Math.PI, p = P(s), sd = SIDE(s);
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + 0.5 * hash(k + s), 0), rockMat); r.position.copy(p).addScaledVector(sd, Math.cos(ang) * 3.6); r.position.y += Math.sin(ang) * 4.4 - 0.4; g.add(r); }
  // 河中石頭（急流段）＋岸邊石頭
  for (let s = 2; s < S_E - 4; s += 2.2) { const r = rapidS(s), sd = SIDE(s), p = P(s);
    if (r > 0.3 && hash(s * 3) > 0.35) { const side = hash(s * 5) > 0.5 ? 1 : -1, lat = side * (1.3 + 0.9 * hash(s * 9));
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + 0.35 * hash(s * 11), 0), mat(0x8c7f8e)); m.position.copy(p).addScaledVector(sd, lat); m.position.y += 0.05; m.scale.y = 0.7; g.add(m); }
    if (caveK(s) < 0.3 && hash(s * 13) > 0.5) for (const side of [-1, 1]) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + 0.8 * hash(s * side + 4), 0), rockMat); m.position.copy(p).addScaledVector(sd, side * (2.9 + 0.6 * hash(s + side))); m.position.y += 0.1; g.add(m); } }
  // 峽谷頂上的小樹（開放段）
  for (let s = -20; s < S_E; s += 5) { if (caveK(s) > 0.1) continue; for (const side of [-1, 1]) { if (hash(s * 2 + side) < 0.4) continue;
    const p = P(Math.max(0, s)).addScaledVector(SIDE(Math.max(0, s)), side * (7.8 + 2 * hash(s))); p.y += 10.2;
    const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 6), mat(0x3f8f55)); tr.position.copy(p).add(v3(0, 1.3, 0)); g.add(tr); } }
  // 螢火蟲：每個山洞兩層點（暗＋亮，亮的用 drawRange 逐步點亮）
  const dot = dotTex();
  const glowPts = (gen: (i: number) => THREE.Vector3, N: number, size: number, color: string, op: number) => {
    const pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const q = gen(i); pos[i * 3] = q.x; pos[i * 3 + 1] = q.y; pos[i * 3 + 2] = q.z; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ size, map: dot, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true });
    const pts = new THREE.Points(geo, m); g.add(pts); return pts; };
  const caveGen = (ci: number) => (i: number) => { const [a, b] = CAVE[ci], s = a + 1 + (b - a - 2) * hash(i * 3.1 + ci * 77), ang = 0.55 + (Math.PI - 1.1) * hash(i * 5.7 + ci), p = P(s), sd = SIDE(s);
    const q = p.addScaledVector(sd, Math.cos(ang) * 3.25); q.y += Math.sin(ang) * 4.2 - 0.6; return q; };
  const glow = [0, 1].map((ci) => ({ dim: glowPts(caveGen(ci), 700, 0.16, "#5fa8b0", 0.45), lit: glowPts(caveGen(ci), 700, 0.42, "#8ffcff", 1), N: 700 }));
  const caveLights = CAVE.map(([a, b]) => [0.2, 0.5, 0.8].map((u) => { const l = new THREE.PointLight(0x7ff6ff, 0, 22, 1.1); l.position.copy(P(lerp(a, b, u))).add(v3(0, 2.6, 0)); g.add(l); return l; }));
  // 瀑布＋懸崖＋螢光湖
  const fall = fallTex(); fall.repeat.set(1, 2);
  const fallM = new THREE.Mesh(new THREE.PlaneGeometry(7.5, FALL + 1, 8, 1), new THREE.MeshStandardMaterial({ map: fall, color: 0xffffff, emissive: 0x9fdcff, emissiveIntensity: 0.6, transparent: true, opacity: 0.95, roughness: 0.2, side: THREE.DoubleSide }));
  fallM.position.copy(E0).addScaledVector(TE, 0.9); fallM.position.y = HE - FALL / 2; fallM.lookAt(fallM.position.clone().add(TE)); g.add(fallM);
  { const pa = fallM.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), k = (FALL / 2 - y) / FALL; pa.setZ(i, 2.2 * k * k + 0.3 * Math.cos(x)); } pa.needsUpdate = true; fallM.geometry.computeVertexNormals(); }
  const fall2 = fallM.clone(); fall2.material = fallM.material.clone(); fall2.material.opacity = 0.5; fall2.position.addScaledVector(TE, 0.35); fall2.scale.set(1.15, 1, 1); g.add(fall2);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 7.5, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfefff, emissiveIntensity: 0.5 })); lip.position.copy(E0).addScaledVector(TE, 0.9).add(v3(0, 0.1, 0)); lip.quaternion.setFromUnitVectors(UP, SE); g.add(lip);
  const lakeGeo = new THREE.CircleGeometry(15, 48); const lake = new THREE.Mesh(lakeGeo, new THREE.MeshStandardMaterial({ color: 0x103a5a, emissive: 0x0f5060, emissiveIntensity: 0.3 , roughness: 0.15, metalness: 0.3 }));
  lake.rotation.x = -Math.PI / 2; lake.position.copy(LC).add(v3(0, 0.01, 0)); g.add(lake);
  const grotto = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 15.5, FALL + 6, 40, 4, true), mat(0x5a4a78, { side: THREE.BackSide }));
  grotto.position.copy(LC).add(v3(0, (FALL + 6) / 2 - 1, 0)); g.add(grotto);
  const lakeGen = (i: number) => { const a = hash(i * 1.3) * Math.PI * 2, y = LAKE_Y + 1 + (FALL + 3) * Math.pow(hash(i * 2.9), 0.8), r = 15.9; return v3(LC.x + Math.cos(a) * r, y, LC.z + Math.sin(a) * r); };
  const lakeGlow = { dim: glowPts(lakeGen, 1800, 0.45, "#5fa8b0", 0.45), lit: glowPts(lakeGen, 1800, 1.0, "#8ffcff", 1), N: 1800 };
  const reflGen = (i: number) => { const a = hash(i * 4.1) * Math.PI * 2, r = 14.5 * Math.sqrt(hash(i * 6.7)); return v3(LC.x + Math.cos(a) * r, LAKE_Y + 0.05, LC.z + Math.sin(a) * r); };
  const lakeRefl = glowPts(reflGen, 700, 0.5, "#6fe8f0", 0.6);
  const lakeLight = new THREE.PointLight(0x7ff6ff, 0, 60, 1.0); lakeLight.position.copy(LC).add(v3(0, 6, 0)); g.add(lakeLight);
  const mist = [...Array(14)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.2 + hash(i) * 1.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.25, depthWrite: false }));
    m.position.copy(E0).addScaledVector(TE, 1.5 + 2 * hash(i + 3)).addScaledVector(SE, (hash(i + 5) - 0.5) * 6); m.position.y = LAKE_Y + 0.5 + 2 * hash(i + 8); m.userData = { ph: hash(i) * 6 }; g.add(m); return m; });
  // 星星（開放段、湖上方）
  const stars = glowPts((i) => { const a = hash(i * 9.1) * Math.PI * 2, e = 0.25 + 1.2 * hash(i * 3.3); return v3(LC.x + Math.cos(a) * 160 * Math.cos(e), 40 + 160 * Math.sin(e) * 0.6, LC.z + Math.sin(a) * 160 * Math.cos(e)); }, 600, 1.4, "#ffffff", 0);
  // 橡皮艇
  const boat = new THREE.Group(); g.add(boat);
  { const tor = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.3, 12, 28), mat(0xff8a3d, { flatShading: false, roughness: 0.45 })); tor.rotation.x = Math.PI / 2; boat.add(tor);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 24), mat(0xffd08a)); fl.position.y = -0.12; boat.add(fl);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), mat(0xffffff)); d.position.set(Math.cos(a) * 0.88, 0.3, Math.sin(a) * 0.88); boat.add(d); }
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.305, 6, 28, Math.PI * 0.4), mat(0xffffff)); stripe.rotation.x = Math.PI / 2; stripe.rotation.z = 0.3; boat.add(stripe); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), mat(0x6b4a3a)); pole.position.set(0.55, 0.55, -0.62); boat.add(pole);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb84a, emissiveIntensity: 2 })); lantern.position.set(0.55, 1.12, -0.62); boat.add(lantern);
  const lampL = new THREE.PointLight(0xffc27a, 0, 14, 1.2); lampL.position.copy(lantern.position); boat.add(lampL);
  // 水花（急流＋落水）
  const spray = [...Array(28)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); g.add(m); return m; });
  // 跳魚
  const fish = new THREE.Group(); g.add(fish);
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), mat(0xff9a3d, { flatShading: false })); b.scale.set(1.6, 0.8, 0.6); fish.add(b);
    const tl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 4), mat(0xffc857)); tl.rotation.z = Math.PI / 2; tl.position.x = -0.55; fish.add(tl);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), mat(0x1d1a2e)); e.position.set(0.28, 0.07, 0.15); fish.add(e); }
  WORLDS[lang] = { g, hemi, sun, flow, fall, glow, caveLights, lakeGlow, lakeRefl, lakeLight, mist, stars, boat, lampL, spray, fish, fallM };
  return WORLDS[lang];
};

// ── 天色 ──
const SKY: [number, string, string, number, string][] = [
  [0, "#ff9a7a", "#ffd2a6", 1.4, "#ffab7a"], [60, "#ff8a8a", "#ffc890", 1.2, "#ff9a6a"], [140, "#8a5ab8", "#ff9db0", 0.75, "#ff8fa8"],
  [230, "#1d2560", "#4a3f8f", 0.45, "#9fb4ff"], [300, "#0d1440", "#1f2a6a", 0.35, "#9fb4ff"], [999, "#0d1440", "#1f2a6a", 0.35, "#9fb4ff"]];
const skyAt = (t: number) => { let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], u = ease((t - a[0]) / (b[0] - a[0])), c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString();
  return { top: c(a[1], b[1]), bot: c(a[2], b[2]), sun: lerp(a[3], b[3], u), sunC: c(a[4], b[4]) }; };
const night = (t: number) => ease((t - 160) / 80);

// ── 鏡頭 ──
type Spr = { foot: THREE.Vector3; H: number; o: any } | null;
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; spr: Spr; tag?: string };
type K = "chase" | "front" | "close" | "wide" | "side" | "pov" | "ceil" | "high" | "low";
const raftShot = (t: number, kind: K, o: any, push = 0): Shot => {
  const r = raft(t), R0 = r.p, T = r.T, sd = r.sd, foot = R0.clone().add(v3(0, 0.12, 0)), spr = { foot, H: 0.72, o };
  const at = (f: number, s: number, u: number) => R0.clone().addScaledVector(T, f).addScaledVector(sd, s).add(v3(0, u, 0));
  if (kind === "chase") return { pos: at(-3.4 + push, 0.2, 1.55), look: at(4, 0, 0.55), fov: 52, spr: { ...spr, o: { ...o, view: o.view || "back" } } };
  if (kind === "front") return { pos: at(2.5 - push * 0.6, 0.35, 1.05), look: at(0, 0, 0.72), fov: 48, spr };
  if (kind === "close") return { pos: at(1.55 - push * 0.3, 0.2, 1.05), look: at(0, 0, 0.85), fov: 44, spr };
  if (kind === "wide") return { pos: at(5.2 - push, 1.6, 2.2), look: at(0, 0, 0.7), fov: 54, spr };
  if (kind === "side") return { pos: at(0.6, 3.3 - push * 0.6, 1.0), look: at(0.4, 0, 0.62), fov: 50, spr };
  if (kind === "pov") return { pos: at(0.25, 0, 1.2), look: at(9, 0, 0.3), fov: 64, spr: null };
  if (kind === "ceil") return { pos: at(2.4, 0.6, 0.5), look: at(-0.6, -0.2, 2.1), fov: 68, spr };
  if (kind === "low") return { pos: at(2.0, -1.1, 0.35), look: at(0, 0, 1.0), fov: 54, spr };
  return { pos: at(-4.5, 0, 5.2 - push), look: at(4, 0, 0), fov: 50, spr };   // high
};
const humFace = (b: B, t: number, extra: any = {}) => {
  const f = t * 30;
  if (b.phase === "in") return { state: "in", pose: aw.tween("sit", "stretch", ease(b.k) * 0.5), fill: 0.3 + 0.6 * ease(b.k), f, hum: 0, ...extra };
  return { state: "hold", pose: aw.tween("stretch", "sit", ease(b.k) * 0.8 + 0.2), fill: 0.9 - 0.6 * ease(b.k), lively: 0.6, f, hum: 1, humK: b.k, ...extra };
};
const shotAt = (t: number): Shot => {
  const f = t * 30, b = breathAt(t);
  // 冷開場：急流＋雜音飛蟲
  if (t < 3.6) return raftShot(t, "chase", { state: "shock", pose: aw.tween("sit", "crouch", 0.5 + 0.5 * Math.sin(t * 7)), f, lively: 2, view: "back" }, -0.3 * t);
  if (t < 6.4) return raftShot(t, "front", { state: t < 4.4 ? "shock" : "hold", pose: aw.tween("sit", "crouch", 0.4 + 0.3 * Math.sin(t * 6)), f, lively: 1.6 }, (t - 3.6) * 0.2);
  if (t < 8.2) return raftShot(t, "pov", {});
  if (t < 14) { const s = raftShot(t, "high", { state: "happy", pose: "sit", f }, (t - 8.2) * 0.25); return { ...s, tag: "title" }; }
  // 冷知識（夕陽峽谷）
  if (t < 23.6) return raftShot(t, "side", { state: "rest", pose: "sit", f }, (t - 14) * 0.08);
  if (t < 29.2) return raftShot(t, "front", { state: "happy", pose: aw.tween("sit", "wave", 0.6), f });
  if (t < DEMO) return raftShot(t, "wide", { state: "happy", pose: "sit", f }, (t - 29.2) * 0.25);
  if (b && b.g === "demo") return raftShot(t, b.phase === "in" ? "front" : "close", humFace(b, t), b.k);
  if (t < 56.2) return raftShot(t, "front", { state: "happy", pose: "wave", f });
  if (t < 62) return raftShot(t, "chase", { state: "happy", pose: "sit", f }, (t - 56.2) * 0.2);
  // 山洞呼吸
  if (b && (b.g === "c1" || b.g === "c2")) {
    const o = humFace(b, t);
    if (b.phase === "in") return raftShot(t, (b.n + (b.g === "c2" ? 1 : 0)) % 2 ? "close" : "front", o, b.k);
    return raftShot(t, (["ceil", "side", "wide", "ceil", "low"] as K[])[(b.n + (b.g === "c2" ? 2 : 0)) % 5], o, b.k * 0.8);
  }
  if (between(t, 122, 123.5)) return raftShot(t, "wide", { state: "happy", pose: "wave", f });
  // 急流 1（跳魚 131）
  if (between(t, 123.5, 150)) {
    if (between(t, FISH - 1.2, FISH + 2.2)) return raftShot(t, "side", { state: "shock", pose: "jump", f, lively: 1.5 }, -0.5);
    const cyc = [["chase", 4], ["pov", 3], ["front", 3.5], ["side", 3]] as [K, number][], x = (t - 123.5) % 13.5;
    let acc = 0; for (const [k, d] of cyc) { if (x < acc + d) return raftShot(t, k, { state: "happy", pose: aw.tween("sit", "wave", 0.5 + 0.5 * Math.sin(t * 5)), f, lively: 1.8 }, (x - acc) * 0.2); acc += d; }
  }
  // 回音洞反轉
  if (between(t, 150, 165)) {
    if (t < 153.4) return raftShot(t, "chase", { state: "rest", pose: "sit", f }, (t - 150) * 0.3);
    if (t < LOUD) return raftShot(t, "front", { state: "shock", pose: aw.tween("sit", "crouch", 0.5), f, lively: 2 });
    if (t < COUGH) return raftShot(t, "close", { state: "out", puff: ease((t - LOUD) / 0.6), pose: aw.tween("sit", "push", 0.7 + 0.3 * Math.sin(t * 12)), fill: 1, f, lively: 2.2, loud: 1 });
    if (t < 160.6) return raftShot(t, "close", { state: "shock", dizzy: 0.6 * (1 - ease((t - 159.8) / 0.8)), pose: aw.tween("sit", "crouch", 0.5 + 0.4 * Math.abs(Math.sin(t * 9))), f, lively: 1 });
    return raftShot(t, "front", { state: t < 162.6 ? "rest" : "happy", pose: "sit", f }, (t - 160.6) * 0.15);
  }
  if (between(t, 225, 226.5)) return raftShot(t, "wide", { state: "happy", pose: "wave", f });
  // 大急流 → 前方瀑布
  if (between(t, 226.5, 248)) {
    if (between(t, 238.4, 241.6)) return raftShot(t, "close", { state: "shock", pose: aw.tween("sit", "crouch", 0.6), f, lively: 1.5 });
    const cyc = [["chase", 3], ["pov", 2.6], ["side", 2.6], ["front", 2.8]] as [K, number][], x = (t - 226.5) % 11;
    let acc = 0; for (const [k, d] of cyc) { if (x < acc + d) return raftShot(t, k, { state: t > 235 ? "shock" : "happy", pose: aw.tween("sit", "wave", 0.5 + 0.5 * Math.sin(t * 6)), f, lively: 2 }, (x - acc) * 0.25); acc += d; }
  }
  // 瀑布邊：迴水裡慢慢靠近
  if (t < EDGE_T) {
    if (t < ED[0]) return t < 245.5 ? raftShot(t, "pov", {}) : edgeShot(t, "back", { state: "rest", pose: "sit", f });
    if (b && b.g === "edge") {
      if (b.idx === 13) return b.phase === "in" ? raftShot(t, "close", humFace(b, t), b.k) : dropShot(t, humFace(b, t, { pose: "jump" }));
      return b.phase === "in" ? raftShot(t, "front", humFace(b, t), b.k) : edgeShot(t, b.n % 2 ? "side" : "back", humFace(b, t));
    }
    return raftShot(t, "front", { state: "rest", pose: "sit", f });
  }
  if (t < DROP_T) return dropShot(t, b ? humFace(b, t, { pose: "jump" }) : { state: "hold", pose: "jump", f });
  return lagoonShot(t);
};
/** 瀑布邊：從後面／側面看，前方是斷崖和底下發光的湖 */
const edgeShot = (t: number, kind: "back" | "side", o: any): Shot => {
  const r = raft(t), R0 = r.p, foot = R0.clone().add(v3(0, 0.12, 0));
  if (kind === "back") return { pos: R0.clone().addScaledVector(TE, -3.3).addScaledVector(SE, 0.9).add(v3(0, 1.6, 0)), look: E0.clone().addScaledVector(TE, 6).add(v3(0, -4, 0)), fov: 56, spr: { foot, H: 0.72, o: { ...o, view: o.view || "back" } } };
  return { pos: R0.clone().addScaledVector(SE, 3.2).addScaledVector(TE, 1.2).add(v3(0, 0.9, 0)), look: R0.clone().addScaledVector(TE, 1.5).add(v3(0, 0.3, 0)), fov: 54, spr: { foot, H: 0.72, o } };
};
/** 衝下瀑布：前 3.5 秒跟著一起掉（側面），後面從湖面往上看 */
const dropShot = (t: number, o: any): Shot => {
  const r = raft(t), R0 = r.p, foot = R0.clone().add(v3(0, 0.12, 0)), x = t - EDGE_T;
  if (x < 3.6) return { pos: R0.clone().addScaledVector(SE, 3.8).addScaledVector(TE, 1.5 - x * 0.2).add(v3(0, 1.0 + x * 0.3, 0)), look: R0.clone().add(v3(0, 0.3, 0)), fov: 56, spr: { foot, H: 0.72, o } };
  return { pos: R0.clone().addScaledVector(TE, 4.2).addScaledVector(SE, -1.6).add(v3(0, -2.6 - 0.25 * (x - 3.6), 0)), look: R0.clone().add(v3(0, 0.4, 0)), fov: 58, spr: { foot, H: 0.72, o }, tag: "fallcam" };
};
/** 螢光湖：落水 → 環繞 → 宏大回報 → 拉高看整面發光牆 */
const lagoonShot = (t: number): Shot => {
  const f = t * 30, x = t - DROP_T;
  if (t < 302) return raftShot(t, "wide", { state: "shock", pose: "jump", f }, -1);
  if (t < STAMP) { const a = (t - 302) * 0.08; const r = raft(t); return { pos: r.p.clone().add(v3(Math.cos(a + 2.4) * 6.5, 2.0 + (t - 302) * 0.15, Math.sin(a + 2.4) * 6.5)), look: r.p.clone().add(v3(0, 1.6, 0)), fov: 54, spr: { foot: r.p.clone().add(v3(0, 0.12, 0)), H: 0.72, o: { state: t < 305 ? "rest" : "happy", pose: "sit", f } } }; }
  if (t < 315.3) return raftShot(t, "ceil", { state: "happy", pose: "wave", f });
  if (t < 324.3) return raftShot(t, "front", { state: "rest", pose: "sit", f }, (t - 315.3) * 0.12);
  const u = ease((t - 324.3) / 18), r = raft(t);
  return { pos: r.p.clone().addScaledVector(TE, lerp(2.5, 9, u)).add(v3(0, lerp(1.1, 8, u), 0)), look: r.p.clone().add(v3(0, lerp(0.7, 5, u), 0)), fov: lerp(48, 62, u), spr: { foot: r.p.clone().add(v3(0, 0.12, 0)), H: 0.72, o: { state: t < 333 ? "happy" : "rest", pose: t > 329 && t < 333 ? "wave" : "sit", f } }, tag: t > 334 ? "sub" : undefined };
};
const makeCam = (s: Shot) => { const c = new THREE.PerspectiveCamera(s.fov * FOVK, W / HH, 0.05, 600); c.position.copy(s.pos); c.lookAt(s.look); c.updateMatrixWorld(); return c; };

// ── 3D ──
const World: React.FC<{ t: number; s: Shot; lang: Lang }> = ({ t, s, lang }) => {
  const camera = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  const scene = useThree((x) => x.scene);
  const w = useMemo(() => world(lang), [lang]);
  camera.fov = s.fov * FOVK; camera.near = 0.05; camera.far = 600; camera.updateProjectionMatrix();
  camera.position.copy(s.pos); camera.up.copy(UP); camera.lookAt(s.look); camera.updateMatrixWorld();
  const sk = skyAt(t), nf = night(t), r = raft(t), ck = t < EDGE_T ? caveK(r.s) : 0, lag = ease((t - DROP_T + 1) / 2);
  const fogC = new THREE.Color(sk.bot).lerp(new THREE.Color("#0c1826"), Math.max(ck, 0.7 * lag));
  if (!scene.fog) scene.fog = new THREE.Fog(fogC, 30, 140); const fg = scene.fog as THREE.Fog; fg.color.copy(fogC); fg.near = lerp(30, 8, ck); fg.far = lerp(140, 45, ck) + lag * 60;
  w.hemi.intensity = lerp(lerp(1.05, 0.55, nf), 0.42, Math.max(ck, lag)); if (ck > 0.5 || lag > 0.5) w.hemi.color.set("#b9a8ff"); w.hemi.color.set(nf > 0.5 ? "#a9b8ff" : "#fff2e6"); w.hemi.groundColor.set("#3a3060");
  w.sun.intensity = sk.sun * (1 - ck) * (1 - lag); w.sun.color.set(sk.sunC); w.sun.position.copy(r.p).add(v3(-40, 30, 20)); w.sun.target.position.copy(r.p); w.sun.target.updateMatrixWorld();
  w.flow.offset.y = -t * 0.55 * (1 + 0.8 * rapidT(t)); w.fall.offset.y = t * 1.6;
  // 螢火蟲：嗡嗡洞＝第一組進度、回音洞＝第二組；湖＝落水後一路點亮
  const fr = [clamp(groupDone(t, C1) * 1.02), clamp(groupDone(t, C2) * 1.02)];
  w.glow.forEach((gl, i) => { const n = Math.floor(gl.N * fr[i]); gl.lit.geometry.setDrawRange(0, n); gl.lit.material.opacity = 0.75 + 0.25 * Math.sin(t * 2 + i) + 0.4 * chorus(t) * i;
    w.caveLights[i].forEach((l, j) => { l.intensity = 2 + 40 * fr[i] * (0.85 + 0.15 * Math.sin(t * 1.3 + j)); }); });
  const lk = ease((t - DROP_T - 0.5) / 12);
  w.lakeGlow.lit.geometry.setDrawRange(0, Math.floor(w.lakeGlow.N * lk)); w.lakeRefl.material.opacity = 0.6 * lk; w.lakeLight.intensity = 8 + 55 * lk;
  w.stars.material.opacity = Math.max(0.9 * ease((t - 220) / 40) * (1 - ck), 0.9 * lag);
  w.lampL.intensity = 9 * Math.max(ck, nf * 0.7, lag);
  w.mist.forEach((m) => { const ph = m.userData.ph; m.scale.setScalar(1 + 0.2 * Math.sin(t * 0.8 + ph)); m.material.opacity = 0.18 + 0.1 * Math.sin(t + ph); });
  // 橡皮艇
  w.boat.position.copy(r.p); const yaw = Math.atan2(r.T.x, r.T.z) + r.yaw;
  w.boat.rotation.set(0, 0, 0); w.boat.rotateY(yaw); w.boat.rotateX(r.pitch); w.boat.rotateZ(0.06 * rapidT(t) * Math.sin(t * 4.3));
  // 水花：急流時船邊噴，落水時一大圈
  const rk = rapidT(t), splash = between(t, DROP_T, DROP_T + 2.5) ? 1 - (t - DROP_T) / 2.5 : 0;
  w.spray.forEach((m, i) => { const life = 0.9, ph = (t / life + hash(i)) % 1, born = t - ph * life;
    if (splash > 0) { const a = hash(i * 3) * Math.PI * 2, x = t - DROP_T, sp = 2 + 3 * hash(i * 7); m.visible = true;
      m.position.set(r.p.x + Math.cos(a) * sp * x, LAKE_Y + 4 * hash(i + 2) * x - 4.9 * x * x * 0.8 + 0.1, r.p.z + Math.sin(a) * sp * x); m.scale.setScalar(1.6 * splash + 0.3); return; }
    m.visible = rk > 0.25 && t < EDGE_T; if (!m.visible) return;
    const rb = raft(born), side = i % 2 ? 1 : -1, d = rb.sd.clone().multiplyScalar(side * (0.9 + 0.8 * ph));
    m.position.copy(rb.p).add(d).addScaledVector(rb.T, -0.4 * ph); m.position.y = rb.p.y + 1.6 * ph - 2.6 * ph * ph; m.scale.setScalar(0.6 + 0.8 * (1 - ph)); });
  // 跳魚：從右邊跳過船頭
  const fk = (t - FISH) / 1.4; w.fish.visible = fk > 0 && fk < 1;
  if (w.fish.visible) { const rr = raft(FISH + 0.7), a = rr.p.clone().addScaledVector(rr.sd, 2.4).addScaledVector(rr.T, 0.8), bb = rr.p.clone().addScaledVector(rr.sd, -2.4).addScaledVector(rr.T, 1.2);
    w.fish.position.copy(a.lerp(bb, fk)); w.fish.position.y = rr.p.y + 2.2 * Math.sin(Math.PI * fk); w.fish.rotation.set(0, Math.atan2(-rr.sd.z, -rr.sd.x) * -1, Math.cos(Math.PI * fk) * 0.9); }
  return <primitive object={w.g} />;
};

// ── 2D：角色＋特效 ──
const spriteXf = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return null;
  const { foot, H } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return null;
  return { sx: ((a.x + 1) / 2) * W, sy: ((1 - a.y) / 2) * HH, k: Math.hypot(((b.x - a.x) / 2) * W, ((b.y - a.y) / 2) * HH) / 760 };
};
const STAR = "M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z";
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const x = spriteXf(s, cam); if (!x) return "";
  const o = s.spr.o;
  return `<g transform="translate(${x.sx.toFixed(1)},${x.sy.toFixed(1)}) scale(${x.k.toFixed(4)}) translate(0,-430)">${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o, t)}</g>`;
};
/** 哼：嘴巴閉著的「嗯」＋喉嚨震動線；大聲哼（失敗）＝紅色鋸齒 */
const fxSVG = (o: any, T: number) => {
  let s = "";
  if (o.hum) { const k = o.humK || 0;
    s += [0, 1, 2].map((i) => `<path d="M${-60 - i * 26},${200 + i * 6} q-14,-18 0,-36 M${60 + i * 26},${200 + i * 6} q14,-18 0,-36" fill="none" stroke="${COL.hum}" stroke-width="7" stroke-linecap="round" opacity="${(0.4 + 0.4 * Math.sin(T * 18 + i)).toFixed(2)}"/>`).join("");
    s += [0, 1, 2].map((i) => { const u = (T * 0.7 + i / 3) % 1; return `<text x="${(150 + u * 200).toFixed(0)}" y="${(-120 - u * 160 + 10 * Math.sin(T * 6 + i)).toFixed(0)}" font-family="${RND}" font-weight="900" font-size="${(70 - 20 * u).toFixed(0)}" fill="#fff" stroke="${COL.hum}" stroke-width="8" paint-order="stroke" opacity="${((1 - u) * (1 - 0.5 * k)).toFixed(2)}">m</text>`; }).join(""); }
  if (o.loud) s += [0, 1, 2, 3].map((i) => { const u = (T * 2.2 + i / 4) % 1, r = 160 + u * 420; return `<circle r="${r.toFixed(0)}" cy="120" fill="none" stroke="#ef5b6b" stroke-width="${(14 * (1 - u)).toFixed(1)}" stroke-dasharray="26 18" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.dizzy) { const k = o.dizzy; s += [0, 1, 2].map((i) => { const a = T * 4 + i * 2.09; return `<path transform="translate(${(Math.cos(a) * 170).toFixed(0)},${(-300 + Math.sin(a) * 40).toFixed(0)}) scale(.6)" d="${STAR}" fill="#ffd84a" stroke="${INK}" stroke-width="6" opacity="${k.toFixed(2)}"/>`; }).join(""); }
  if (o.state === "in" && o.view !== "back") s += [0, 1, 2].map((i) => { const u = (T * 0.9 + i * 0.33) % 1; return `<path transform="translate(${-300 + u * 250 - i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="${STAR}" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  return s;
};
/** 聲波圈：從章魚往外推（紫），回音洞第 3 口起從畫面邊緣往內回來（金） */
const ringsSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const b = breathAt(t); let out = "";
  const x = spriteXf(s, cam), cx = x ? x.sx : W / 2, cy = x ? x.sy - 300 * x.k : HH * 0.5;
  if (b && b.phase === "hum") { const k = b.k;
    out += [0, 1, 2, 3].map((i) => { const u = (t * 0.55 + i / 4) % 1, r = 60 + u * Math.max(W, HH) * 0.7; return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="#c9a2ff" stroke-width="${(10 * (1 - u)).toFixed(1)}" opacity="${((1 - u) * 0.75 * (1 - ease((k - 0.9) / 0.1))).toFixed(2)}"/>`; }).join(""); }
  const ch = chorus(t);
  if (ch > 0.01) out += [0, 1, 2].map((i) => { const u = 1 - ((t * 0.45 + i / 3) % 1), r = 80 + u * Math.max(W, HH) * 0.75; return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="${COL.gold}" stroke-width="${(12 * u).toFixed(1)}" opacity="${(ch * 0.7 * (1 - u * 0.4)).toFixed(2)}"/>`; }).join("");
  return out;
};
/** 雜音飛蟲：數量＝雜音計；哼的時候被推開變淡；每隻帶一個念頭字 */
const BUGW = { zh: ["明天報告", "未讀 37", "瓦斯關了嗎", "他什麼意思", "來不及了", "好累", "又搞砸", "錢不夠", "回訊息！", "那句話"], en: ["deadline", "37 unread", "stove off?", "what did they mean", "too late", "so tired", "messed up", "money", "reply!", "that thing I said"] };
const bugsSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number, lang: Lang) => {
  if (t > DROP_T + 1) return "";
  const nz = noiseAt(t) / 100, n = Math.round(16 * nz + (t < 8 ? 4 : 0)); if (n <= 0) return "";
  const x = spriteXf(s, cam), cx = x ? x.sx : W / 2, cy = x ? x.sy - 320 * x.k : HH * 0.42, sc = x ? Math.max(0.55, Math.min(1.4, x.k * 3.2)) : 1;
  const b = breathAt(t), push = b && b.phase === "hum" ? ease(b.k / 0.3) : 0, echo = between(t, ECHO - 0.5, 165) ? 1 : 0, loud = between(t, LOUD, COUGH + 1) ? 1 : 0;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const ph = hash(i) * 6.28, sp = 0.9 + hash(i + 7) * 1.4, rr = (180 + 170 * hash(i + 3)) * sc * (1 + 0.9 * push + 0.3 * loud - 0.15 * echo);
    const bx = cx + Math.cos(t * sp + ph) * rr * 1.3 + 12 * Math.sin(t * 23 + i), by = cy + Math.sin(t * sp * 1.3 + ph) * rr * 0.6 + 10 * Math.cos(t * 19 + i);
    const op = (0.95 - 0.6 * push) * (t < 0.4 ? t / 0.4 : 1), flap = Math.abs(Math.sin(t * 40 + i)), bz = 16 * sc;
    out.push(`<g transform="translate(${bx.toFixed(0)},${by.toFixed(0)})" opacity="${op.toFixed(2)}">
      <ellipse cx="${-bz * 0.6}" cy="${-bz * 0.7}" rx="${bz * 0.8}" ry="${(bz * 0.35 * (0.4 + flap)).toFixed(1)}" fill="#e8f4ff" opacity=".8"/><ellipse cx="${bz * 0.6}" cy="${-bz * 0.7}" rx="${bz * 0.8}" ry="${(bz * 0.35 * (0.4 + flap)).toFixed(1)}" fill="#e8f4ff" opacity=".8"/>
      <circle r="${bz}" fill="#3a3346" stroke="#1a1426" stroke-width="3"/><circle cx="${bz * 0.35}" cy="${-bz * 0.2}" r="${bz * 0.28}" fill="#fff"/><circle cx="${bz * 0.42}" cy="${-bz * 0.2}" r="${bz * 0.13}" fill="#1a1426"/>
      ${i % 2 === 0 && sc > 0.6 ? `<text y="${-bz * 1.6}" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="${(22 * sc).toFixed(0)}" fill="#fff" stroke="#3a3346" stroke-width="6" paint-order="stroke">${BUGW[lang][i % BUGW[lang].length]}</text>` : ""}</g>`);
  }
  // 回音：字從洞壁彈回來（重複、變大）
  if (between(t, ECHO - 0.3, LOUD + 2)) { const u = ease((t - ECHO + 0.3) / 1.2), w = BUGW[lang];
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, xx = W / 2 + side * (W * 0.38 - u * W * 0.12) , yy = HH * (0.25 + 0.1 * (i >> 1));
      out.push(`<text x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="${(34 + 10 * u + 6 * Math.sin(t * 9 + i)).toFixed(0)}" fill="#ffb3b3" stroke="#3a3346" stroke-width="8" paint-order="stroke" opacity="${(u * 0.9).toFixed(2)}">${w[i]}…${w[i]}…</text>`); } }
  return out.join("");
};
const proj = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };

// ── 2D：介面 ──
const vignetteSVG = (t: number) => {
  const k = t < 8 ? 1 - ease((t - 6) / 2) : between(t, ECHO, 160.6) ? ease((t - ECHO) / 1) * (1 - ease((t - 159.8) / 0.8)) : between(t, 236, 246) ? 0.6 * ease((t - 236) / 1) * (1 - ease((t - 245) / 1)) : 0;
  if (k < 0.01) return "";
  const p = 0.5 + 0.5 * Math.sin(t * 5);
  return `<defs><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#b03a3a" stop-opacity="0"/><stop offset="1" stop-color="#b03a3a" stop-opacity="1"/></radialGradient></defs>
    <rect width="${W}" height="${HH}" fill="url(#vig)" opacity="${(k * (0.22 + 0.3 * p)).toFixed(2)}"/>`;
};
/** 雜音計（左上） */
const noiseSVG = (t: number, lang: Lang) => {
  if (t < 0.5 || t > 312) return "";
  const o = ease((t - 0.5) / 0.5) * (1 - ease((t - 311) / 1)), n = Math.round(noiseAt(t)), en = lang === "en", pw = 250;
  const flash = between(t, ECHO, ECHO + 3) ? 1 - ease((t - ECHO) / 3) : between(t, 238, 241) ? 1 - ease((t - 238) / 3) : 0;
  return `<g transform="translate(40,${VERT ? 60 : 38})" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${pw + 196}" height="128" rx="24" fill="#241a4a" opacity=".85" stroke="${flash > 0 ? "#ef5b6b" : "none"}" stroke-width="${(8 * flash).toFixed(1)}"/>
    <g transform="translate(58,62)"><circle r="30" fill="#3a3346" stroke="#fff" stroke-width="4"/><ellipse cx="-18" cy="-24" rx="20" ry="9" fill="#e8f4ff" opacity=".8"/><ellipse cx="18" cy="-24" rx="20" ry="9" fill="#e8f4ff" opacity=".8"/><circle cx="9" cy="-4" r="8" fill="#fff"/><circle cx="11" cy="-4" r="4" fill="#1a1426"/></g>
    <text x="118" y="66" font-family="${RND}" font-weight="900" font-size="64" fill="${flash > 0.3 ? "#ff9a9a" : "#fff"}">${n}</text>
    <text x="${n >= 100 ? 234 : n >= 10 ? 198 : 162}" y="66" font-family="${en ? RND : SANS}" font-weight="900" font-size="24" fill="#cfc6ff">${en ? "NOISE" : "雜音"}</text>
    <text x="${pw + 120}" y="40" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="20" fill="#cfc6ff">${en ? "GOAL" : "目標"}</text>
    <text x="${pw + 120}" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="38" fill="${n === 0 ? "#7ff6ff" : "#fff"}">0</text>
    <rect x="118" y="84" width="${pw + 10}" height="16" rx="8" fill="#4d4680"/><rect x="118" y="84" width="${Math.max(16, (pw + 10) * (n / 100)).toFixed(1)}" height="16" rx="8" fill="${n > 60 ? "#ef5b6b" : n > 30 ? "#ffb347" : "#2fc4ae"}"/></g>`;
};
/** 路線圖（右上）：嗡嗡洞 → 回音洞 → 瀑布，走到哪亮到哪 */
const routeSVG = (t: number, lang: Lang, big = 0) => {
  if (t < 8.6 || t > 312) return "";
  const o = ease((t - 8.6) / 0.6) * (1 - ease((t - 311) / 1)), en = lang === "en";
  const nodes = en ? ["Buzz Cave", "Echo Cave", "Waterfall"] : ["嗡嗡洞", "回音洞", "瀑布"], done = [t > 123, t > 226, t > DROP_T], cur = t < 123 ? 0 : t < 226 ? 1 : 2;
  const sc = lerp(1, 1.9, big), x0 = VERT ? W - 470 * sc : W - 520 * sc, y0 = VERT ? 70 : 46;
  return `<g transform="translate(${x0},${y0}) scale(${sc.toFixed(2)})" opacity="${o.toFixed(2)}"><rect x="-20" y="-16" width="${en ? 500 : 470}" height="92" rx="22" fill="#241a4a" opacity=".85"/>
    <path d="M30,30 H${en ? 420 : 390}" stroke="#4d4680" stroke-width="8" stroke-linecap="round"/>
    ${nodes.map((nm, i) => { const x = 30 + i * (en ? 195 : 180), on = done[i], c = i === cur && !on, pulse = c ? 1 + 0.15 * Math.sin(t * 5) : 1;
      return `<g transform="translate(${x},30) scale(${pulse.toFixed(2)})"><circle r="17" fill="${on ? "#2fc4ae" : c ? "#ffd84a" : "#4d4680"}" stroke="#fff" stroke-width="4"/>${on ? `<path d="M-8,0 l5,6 l10,-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : ""}
        <text y="44" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 19 : 22}" fill="${c ? "#ffd84a" : "#fff"}">${nm}</text></g>`; }).join("")}</g>`;
};
/** 呼吸面板（上方中央）：吸 4／哼 8＋倒數＋進度條＋組別 */
const breathSVG = (t: number, lang: Lang) => {
  const b = breathAt(t); if (!b) return "";
  const en = lang === "en", c = b.phase === "in" ? COL.in : COL.hum, pop = ease((t - b.s0) / 0.3), sc = 0.9 + 0.1 * pop;
  const remain = String(Math.max(1, Math.ceil((b.phase === "in" ? 4 : 8) * (1 - b.k) - 1e-6)));
  const word = b.phase === "in" ? (en ? "IN · NOSE" : "鼻子吸") : (en ? "HUM · mmm" : "哼 · 嗯——");
  const grp = b.g === "demo" ? (en ? "TRY IT" : "試一次") : `${b.g === "c1" ? (en ? "BUZZ CAVE" : "嗡嗡洞") : b.g === "c2" ? (en ? "ECHO CAVE" : "回音洞") : (en ? "WATERFALL" : "瀑布")} · ${b.n + 1}/${b.g === "edge" ? 4 : 5}`;
  const bar = b.phase === "in" ? ease(b.k) : 1 - b.k;
  return `<g transform="translate(${W / 2},${VERT ? 330 : 140}) scale(${sc.toFixed(3)})">
    <rect x="-250" y="-70" width="500" height="140" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <g transform="translate(-180,0)"><ellipse cx="0" cy="4" rx="30" ry="24" fill="#ffd84a" stroke="${INK}" stroke-width="5"/><path d="M-12,-18 v44 M4,-22 v48" stroke="${INK}" stroke-width="7"/><ellipse cx="-12" cy="-26" rx="16" ry="10" fill="#e8f4ff" stroke="${INK}" stroke-width="4"/><ellipse cx="12" cy="-26" rx="16" ry="10" fill="#e8f4ff" stroke="${INK}" stroke-width="4"/></g>
    <text x="10" y="-8" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 46 : 54}" fill="${c}">${word}</text>
    <rect x="-130" y="18" width="290" height="24" rx="12" fill="#eee8fb"/><rect x="-130" y="18" width="${(290 * bar).toFixed(1)}" height="24" rx="12" fill="${c}"/>
    <text x="200" y="40" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="48" fill="${INK}">${remain}</text>
    <text x="275" y="8" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${grp}</text></g>`;
};
/** 衝下瀑布：遮幅＋SLOW MOTION＋橫跨全畫面的「嗯——」 */
const dropFX = (t: number, lang: Lang) => {
  if (!between(t, EDGE_T - 0.2, DROP_T + 0.6)) return "";
  const o = ease((t - EDGE_T + 0.2) / 0.5) * (1 - ease((t - DROP_T) / 0.6)), bh = (VERT ? 180 : 110) * o, u = clamp((t - EDGE_T) / 8);
  const hum = (lang === "en" ? "mmmmmmmmmmmm" : "嗯————————").slice(0, Math.max(2, Math.ceil((lang === "en" ? 12 : 9) * u)));
  return `<rect width="${W}" height="${bh.toFixed(0)}" fill="#000"/><rect y="${(HH - bh).toFixed(0)}" width="${W}" height="${bh.toFixed(0)}" fill="#000"/>
    <text x="${W - 50}" y="${(bh - 30).toFixed(0)}" text-anchor="end" font-family="${RND}" font-weight="900" font-size="${VERT ? 44 : 40}" letter-spacing="8" fill="#ffd84a" opacity="${(o * (0.7 + 0.3 * Math.sin(t * 6))).toFixed(2)}">● SLOW MOTION</text>
    <text x="${W / 2}" y="${(HH * (VERT ? 0.7 : 0.78)).toFixed(0)}" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="${VERT ? 96 : 120}" fill="#fff" stroke="${COL.hum}" stroke-width="16" paint-order="stroke" opacity="${o.toFixed(2)}">${hum}</text>`;
};
/** 螢光章 */
const stampSVG = (t: number, lang: Lang) => {
  if (!between(t, STAMP, STAMP + 6)) return "";
  const u = ease((t - STAMP) / 0.6), o = 1 - ease((t - STAMP - 5.2) / 0.8), en = lang === "en";
  return `<g transform="translate(${W / 2},${HH * 0.42}) scale(${(0.5 + 0.7 * u).toFixed(2)}) rotate(${(-12 * (1 - u)).toFixed(1)})" opacity="${o.toFixed(2)}">
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * 0.785 + t * 0.8; return `<path transform="translate(${(Math.cos(a) * 190).toFixed(0)},${(Math.sin(a) * 190).toFixed(0)}) scale(.7)" d="${STAR}" fill="#8ffcff"/>`; }).join("")}
    <circle r="130" fill="#13405a" stroke="#8ffcff" stroke-width="12"/><circle r="104" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 10"/>
    ${[[-40, -30], [10, -55], [45, -10], [-15, 20], [30, 40], [-50, 30], [0, -10]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${10 + (i % 3) * 3}" fill="#8ffcff" opacity="${(0.6 + 0.4 * Math.sin(t * 4 + i)).toFixed(2)}"/>`).join("")}
    <text y="96" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 34 : 40}" fill="#fff">${en ? "GLOW STAMP" : "螢光章"}</text></g>`;
};

// ── 封面 ──
let COVER = { t: 220.0, push: 0.5, H: 0.72, lx: 0.55 };
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["BRAIN BUZZING?", "HUM IT QUIET"] : ["腦袋嗡嗡嗡？", "哼一聲蓋過去"];
  const fs1 = en ? 112 : 128, cw = en ? fs1 * 0.66 : fs1, w1 = big[1].length * cw + 60;
  const ev = en ? "HUMMING: NOSE NITRIC OXIDE ×15 (2002 STUDY)" : "哼的時候：鼻腔一氧化氮 ×15（2002 研究）";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#ff5fa2"];
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140c32" stop-opacity=".85"/></linearGradient>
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
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">RIVER RAPIDS · EP6</text></g>
    <g transform="translate(1110,520) rotate(-2)"><rect width="770" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="385" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 25 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="${en ? 890 : 880}" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="50" y="${1030 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.hum}"/>
      <text x="80" y="1030" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const Pill: React.FC<{ c: string; txt: string; o: number; lang: Lang; size?: number }> = ({ c, txt, o, lang, size = 46 }) => (
  <div style={{ opacity: o, transform: `translateX(${(1 - o) * 60}px)`, marginBottom: 22 }}>
    <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: c, border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: lang === "en" ? size * 0.8 : size, color: "#fff" }}>{txt}</span>
  </div>
);
const Big: React.FC<{ txt: string; c: string; o: number; lang: Lang; top: number; size?: number }> = ({ txt, c, o, lang, top, size = 92 }) => (
  <div style={{ position: "absolute", top, width: W, textAlign: "center", opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
    <span style={{ fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: VERT ? size * 0.68 : size, color: c, WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{txt}</span></div>
);
const Cards: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  const en = lang === "en", out: React.ReactNode[] = [];
  const fade = (a: number, b: number, fi = 0.5, fo = 0.6) => ease((t - a) / fi) * (1 - ease((t - b + fo) / fo));
  if (between(t, 8.2, 14)) { const u = fade(8.2, 14);
    out.push(<div key="ti" style={{ position: "absolute", top: VERT ? 520 : 150, width: W, textAlign: "center", opacity: u }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: VERT ? 84 : 116, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>OCTOPUS PARK</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 38 : 48, color: "#fff", WebkitTextStroke: `10px #2f9d8f`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP6 River Rapids · Humming Bee Breath" : "章魚樂園 EP6 激流泛舟 · 蜂鳴呼吸 電玩"}</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 34 : 40, color: "#ffd84a", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", marginTop: 18 }}>{en ? "Tonight: 2 caves → 1 waterfall" : "今晚：兩個山洞 → 一座瀑布"}</div>
    </div>); }
  // 冷知識
  if (between(t, 14.3, 23.6)) { const u = fade(14.3, 23.6);
    out.push(<div key="fact" style={{ position: "absolute", left: VERT ? 90 : W - 820, top: VERT ? 560 : 190, width: VERT ? 900 : 760, opacity: u, transform: `scale(${0.85 + 0.15 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 32, padding: "26px 34px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>{en ? "FUN FACT" : "冷知識"}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 6 }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 150, lineHeight: 1, color: "#7ff6ff", transform: `scale(${1 + 0.06 * Math.sin(t * 4)})` }}>×15</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 34 : 40, color: "#fff", lineHeight: 1.3 }}>{en ? "nitric oxide in your nose while humming" : "哼的時候，鼻腔裡的一氧化氮"}</div>
      </div>
      <div style={{ fontFamily: RND, fontWeight: 700, fontSize: 22, color: "#cfc6ff", marginTop: 10 }}>Weitzberg & Lundberg, Am J Respir Crit Care Med, 2002</div>
    </div>); }
  if (between(t, 29.3, 40.2)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 39.6) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 50, top: VERT ? 1180 : 240 }}>
      <Pill c="#8a7fb8" txt={en ? "① MOUTH CLOSED" : "① 嘴巴閉上"} o={o(29.6)} lang={lang} />
      <Pill c={COL.in} txt={en ? "② IN THROUGH NOSE · 4" : "② 鼻子吸 4"} o={o(31.5)} lang={lang} />
      <Pill c={COL.hum} txt={en ? "③ HUM \"mmm\" · 8" : "③ 嘴不開，嗯——哼 8"} o={o(34)} lang={lang} />
      <Pill c="#ef5b6b" txt={en ? "Not louder. Longer." : "不用大聲，要長"} o={o(36)} lang={lang} size={38} />
    </div>); }
  if (between(t, 52.3, 56)) out.push(<Big key="feel" txt={en ? "FEEL THE BUZZ? ✓" : "感覺到震動了 ✓"} c="#c9a2ff" o={fade(52.3, 56)} lang={lang} top={VERT ? 700 : 360} size={80} />);
  if (between(t, 56.2, 61.8)) { const u = fade(56.2, 61.8);
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: VERT ? 700 : 320, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Light up the Buzz Cave" : "用哼聲點亮嗡嗡洞"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#7ff6ff", marginTop: 10 }}>🐝 × 5 → ✨</div></div>); }
  for (const [a, msg, c] of [[122.3, en ? "BUZZ CAVE · FULLY LIT!" : "嗡嗡洞 · 全部點亮！", "#7ff6ff"], [225.3, en ? "ECHO CAVE · LIT!" : "回音洞 · 點亮！", "#ffcf5a"], [305.5, en ? "NOISE ZERO · QUEST COMPLETE!" : "雜音歸零 · 任務完成！", "#7ff6ff"]] as [number, string, string][])
    if (between(t, a, a + 3.6)) out.push(<Big key={msg} txt={msg} c={c} o={fade(a, a + 3.6)} lang={lang} top={VERT ? 700 : 380} />);
  if (between(t, 124.8, 129.5)) out.push(<div key="rp" style={{ position: "absolute", right: 60, top: VERT ? 620 : 200 }}><Pill c="#2f9d8f" txt={en ? "🌊 RAPIDS · breathe normally" : "🌊 急流 · 正常呼吸就好"} o={fade(124.8, 129.5)} lang={lang} size={42} /></div>);
  if (between(t, 160.6, 165)) out.push(<Big key="long" txt={en ? "NOT LOUDER · LONGER" : "不用大聲 · 要長"} c="#ffd84a" o={fade(160.6, 165)} lang={lang} top={VERT ? 700 : 330} size={86} />);
  if (between(t, LOUD + 0.3, COUGH)) out.push(<div key="ld" style={{ position: "absolute", right: 60, top: VERT ? 620 : 200, opacity: 0.7 + 0.3 * Math.sin(t * 12) }}><Pill c="#ef5b6b" txt={en ? "⚠ TOO LOUD: ECHO GETS LOUDER" : "⚠ 太大聲：回音更大"} o={1} lang={lang} size={40} /></div>);
  if (between(t, 235, 244)) out.push(<div key="wf" style={{ position: "absolute", width: W, top: VERT ? 640 : 250, textAlign: "center", opacity: fade(235, 244) * (0.75 + 0.25 * Math.sin(t * 8)) }}><Pill c="#ef5b6b" txt={en ? "⚠ WATERFALL AHEAD" : "⚠ 前方瀑布"} o={1} lang={lang} size={54} /></div>);
  if (between(t, 334, 344)) { const u = fade(334, 344), pr = 1 + 0.06 * Math.sin(t * 5);
    out.push(<div key="sub" style={{ position: "absolute", width: W, top: VERT ? 760 : 300, textAlign: "center", opacity: u, transform: `scale(${(0.8 + 0.2 * u) * pr})` }}>
      <span style={{ display: "inline-block", padding: "22px 50px", borderRadius: 30, background: "#ef3b3b", border: "6px solid #fff", boxShadow: "0 10px 0 rgba(0,0,0,.25)", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 56 : 64, color: "#fff" }}>🔔 {en ? "SUBSCRIBE" : "訂閱"}</span>
      <div style={{ marginTop: 22, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 36 : 42, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{en ? "NEXT WED · EP7 Lighthouse Drop Tower" : "下週三 · EP7 燈塔自由落體"}</div></div>); }
  if (between(t, 339.8, 352)) out.push(<div key="sv" style={{ position: "absolute", right: 60, top: VERT ? 200 : 60, opacity: ease((t - 339.8) / 0.5), background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>);
  return <>{out}</>;
};

export const Park06: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cv?: any }> = ({ lang, vert = false, noEnd = false, cover = false, cv }) => {
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1;
  if (cv) COVER = { ...COVER, ...cv };
  const fr = useCurrentFrame(), t = cover ? COVER.t : fr / FPS;
  let s = shotAt(t);
  if (cover) { const b = breathAt(t), r = raft(t), c = raftShot(t, "front", b ? humFace(b, t) : { state: "hold", pose: "sit", f: 0, hum: 1 }, COVER.push);
    s = { ...c, look: c.look.clone().addScaledVector(r.sd, -COVER.lx), spr: { ...c.spr, H: COVER.H } }; }
  const cam = makeCam(s), sk = skyAt(t);
  const svg = (cover ? ringsSVG(s, cam, t) : ringsSVG(s, cam, t) + bugsSVG(s, cam, t, lang)) + spriteSVG(s, cam, t)
    + (cover ? coverSVG(lang) : vignetteSVG(t) + noiseSVG(t, lang) + routeSVG(t, lang, 0) + breathSVG(t, lang) + dropFX(t, lang) + stampSVG(t, lang));
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 5, 10], near: 0.05, far: 600 }}>
        <World t={t} s={s} lang={lang} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 344 && !noEnd && !cover ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 344) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park06" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
