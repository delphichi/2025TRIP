// @ts-nocheck
// EP8 螢光湖 睡前呼吸 30 分鐘（11/10）。時間表 levels/lagoon08.json（lagoon/gen_lagoon08.py），聲音同一份表產生，保證對齊。
// 頻道目的＝幫人靜下來：鏡頭幾乎不動、沒有口令、沒有突變。
//   看：洞頂螢火蟲亮起來＝吸、變暗＋湖面一圈漣漪＝吐；章魚在小船上睡，肚子跟著起伏。
//   數：每吐一口，一盞小燈從船邊漂到湖上停下（剛到時稍亮，方便數）。
//   20 分起提示慢慢變淡（cue），燈照常出現。字幕只有三次：怎麼跟、1:00 訂閱／分享、最後一分鐘留言問題。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FPS } from "../kit/BreathKit";
import data from "./lagoon08.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";

type L = "zh" | "en" | "es" | "none";
const TOTAL: number = data.total, BR: number[][] = data.breaths as any, CAP = data.captions as any[];
export const lagoon08Dur = () => Math.round(TOTAL * FPS);
// ── 3 小時版（11/11）：29:45 起一分鐘轉「夜間模式」，之後所有動作以 NP=240 秒為週期 → 只渲一段 4 分鐘循環接到 3 小時 ──
export const NIGHT_TOTAL = 10800, N0 = 1785, N1 = 1845, NP = 240;
export const lagoon08NightDur = () => Math.round(NIGHT_TOTAL * FPS);
let NIGHT = false, END = TOTAL;
const nightU = (t: number) => (NIGHT ? ease((t - N0) / (N1 - N0)) : 0);
const TAU = Math.PI * 2;
const pulse10 = (t: number) => 0.5 - 0.5 * Math.cos((TAU * t) / 10); // 夜間：章魚和光每 10 秒一次（吸 4 吐 6 的節奏）
let W = 1920, HH = 1080;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** 現在第幾口、在吸還是吐、進度 */
const idxAt = (t: number) => { let lo = 0, hi = BR.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (BR[m][0] <= t) { i = m; lo = m + 1; } else hi = m - 1; } return i; };
const breath = (t: number) => {
  const i = idxAt(t); if (i < 0) return { i, lv: 0, cue: 1, phase: "pre", k: 0 };
  const [s, a, e, cue] = BR[i], x = t - s;
  if (x < a) return { i, lv: ease(x / a), cue, phase: "in", k: x / a };
  if (x < a + e) return { i, lv: 1 - ease((x - a) / e), cue, phase: "out", k: (x - a) / e };
  return { i, lv: 0, cue, phase: "gap", k: 0 };
};
const exhaleStart = (i: number) => BR[i][0] + BR[i][1];

// ── 場景 ──
const LAKE_C = v3(0, 0, -8), BOAT = v3(3.6, 0, 16.5);
const lampTarget = (i: number) => { const a = i * 2.39996 + 0.6, r = 3.2 + 1.75 * Math.sqrt(i + 1); return v3(LAKE_C.x + Math.cos(a) * r * 1.25, 0.12, LAKE_C.z + Math.sin(a) * r * 0.85); };
const LAMP_TRAVEL = 26;
const lampPos = (i: number, t: number) => {
  const born = exhaleStart(i), u = ease((t - born) / LAMP_TRAVEL), a = BOAT.clone().add(v3(-1.6, 0.12, -0.6)), b = lampTarget(i);
  const p = a.lerp(b, u); p.y = 0.12 + 0.05 * lerp(Math.sin(t * 0.7 + i), Math.sin((TAU * t) / 8 + i), nightU(t)); return p;
};

const tex = (w: number, draw: (g: CanvasRenderingContext2D, w: number) => void) => { const c = document.createElement("canvas"); c.width = c.height = w; draw(c.getContext("2d")!, w); return new THREE.CanvasTexture(c); };
const dotTex = () => tex(64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });

let WORLD: any = null;
const world = () => {
  if (WORLD) return WORLD;
  const g = new THREE.Group(), dot = dotTex();
  const pts = (N: number, gen: (i: number) => THREE.Vector3, size: number, color: string, op: number) => {
    const P = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = gen(i); P.set([p.x, p.y, p.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: dot, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    g.add(m); return m; };
  // 洞穴：內面朝內的大圓頂
  const dome = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 24), new THREE.MeshStandardMaterial({ color: 0x141a33, roughness: 1, side: THREE.BackSide, flatShading: true }));
  { const pa = dome.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const k = 1 + 0.08 * (hash(i * 3.1) - 0.5); pa.setXYZ(i, pa.getX(i) * k, pa.getY(i) * k * 0.55, pa.getZ(i) * k); } dome.geometry.computeVertexNormals(); }
  g.add(dome);
  // 洞頂螢火蟲（上半球內面）＋湖面倒影
  const ceil = (i: number) => { const a = hash(i * 1.7) * Math.PI * 2, el = 0.12 + 0.85 * Math.pow(hash(i * 2.3), 0.7), r = 66 * (0.97 + 0.04 * hash(i));
    return v3(Math.cos(a) * Math.cos(el) * r, Math.sin(el) * r * 0.53 + 1.5, Math.sin(a) * Math.cos(el) * r); };
  const N = 6000;
  const glowDim = pts(N, ceil, 0.55, "#2a7f8f", 0.5), glowLit = pts(N, ceil, 1.1, "#7ff7e8", 0.9);
  const reflDim = pts(N, (i) => { const p = ceil(i); return v3(p.x, -p.y * 0.9, p.z); }, 0.5, "#3e9fb0", 0.25);
  // 湖
  const lake = new THREE.Mesh(new THREE.CircleGeometry(68, 64), new THREE.MeshStandardMaterial({ color: 0x07202c, emissive: 0x06303a, emissiveIntensity: 0.4, roughness: 0.12, metalness: 0.4, transparent: true, opacity: 0.82 }));
  lake.rotation.x = -Math.PI / 2; g.add(lake);
  // 漣漪（三圈輪用）
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: 0x9ffcff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.copy(BOAT).setY(0.03); g.add(m); return m; });
  // 小船
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb07a52, roughness: 0.7, emissive: 0x2a1608, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
  hull.scale.set(2.1, 0.75, 1.0); boat.add(hull);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 48), new THREE.MeshStandardMaterial({ color: 0xc89a6a, roughness: 0.6 }));
  rim.rotation.x = Math.PI / 2; rim.scale.set(2.1, 1.0, 1); boat.add(rim);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5), new THREE.MeshStandardMaterial({ color: 0x3a2a20 })); pole.position.set(1.6, 0.7, 0); boat.add(pole);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd58a })); lamp.position.set(1.6, 1.45, 0); boat.add(lamp);
  boat.position.copy(BOAT); boat.rotation.y = -0.35; g.add(boat);
  const boatL = new THREE.PointLight(0xffc27a, 22, 16, 1.2); boatL.position.copy(BOAT).add(v3(1.4, 1.6, 0.5)); g.add(boatL);
  // 小燈（每口一盞）：燈芯＋光暈＋倒影
  const NL = BR.length, mkL = (size: number, color: string, op: number) => pts(NL, () => v3(0, -99, 0), size, color, op);
  const lampCore = mkL(1.0, "#ffe9b8", 1), lampHalo = mkL(4.0, "#ffb860", 0.5), lampRefl = mkL(2.0, "#ffb860", 0.3);
  const hemi = new THREE.HemisphereLight(0x8fa8ff, 0x0a1a22, 0.35); g.add(hemi);
  const glowL = new THREE.PointLight(0x7ff6ff, 10, 140, 0.8); glowL.position.set(0, 30, -20); g.add(glowL);
  // 薄霧
  const mist = pts(140, (i) => v3((hash(i) - 0.5) * 80, 0.4 + 2.5 * hash(i + 4), -40 + 55 * hash(i + 8)), 9, "#7fb8d0", 0.05);
  WORLD = { g, glowDim, glowLit, reflDim, rings, boat, lampCore, lampHalo, lampRefl, glowL, hemi, mist, N };
  return WORLD;
};

/** 光的亮度：吸氣亮、吐氣暗；cue 變淡時往中間收 */
const glowLevel = (t: number) => { const b = breath(t); const raw = lerp(0.25, 1, b.lv); return lerp(lerp(0.6, raw, b.cue), 0.32 + 0.06 * pulse10(t), nightU(t)); };

/** 船的上下：吸氣微浮、吐氣一開始一沉再晃（SLOSH 1.3s、DECAY 1.5s，和 lagoon/lapping.py 一致） */
const boatBob = (t: number) => { const b = breath(t); let sl = 0;
  for (let j = 0; j < 2; j++) { const i = b.i - j; if (i < 0) continue; const d = t - exhaleStart(i); if (d < 0 || d > 8) continue;
    sl += Math.exp(-d / 1.5) * Math.sin((2 * Math.PI * d) / 1.3) * (0.45 + 0.55 * BR[i][3]); }
  const u = nightU(t), y = lerp(0.03 * Math.sin(t * 0.55) - 0.12 + 0.05 * b.lv - 0.09 * sl, 0.03 * Math.sin((TAU * t) / 10) - 0.12, u);
  return { y, sl: sl * (1 - u), rz: lerp(0.015 * Math.sin(t * 0.4), 0.012 * Math.sin((TAU * t) / 12), u), rx: lerp(0.012 * Math.sin(t * 0.33 + 1), 0.01 * Math.sin((TAU * t) / 15 + 1), u) }; };

const camAt0 = (t: number) => ({ pos: v3(0.6 * Math.sin(t / 97), 3.6 + 0.2 * Math.sin(t / 131), 29), look: v3(1.2 + 0.5 * Math.sin(t / 113), 3.4, -10), fov: 50 });
const camAt = (t: number) => { const a = camAt0(t), u = nightU(t); if (u <= 0) return a;
  const n = { pos: v3(0.5 * Math.sin((TAU * t) / NP), 3.6 + 0.15 * Math.sin((TAU * t) / (NP / 2) + 1), 29), look: v3(1.2 + 0.4 * Math.sin((TAU * t) / NP + 2), 3.4, -10) };
  return { pos: a.pos.lerp(n.pos, u), look: a.look.lerp(n.look, u), fov: 50 }; };

const World: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((x) => x.camera) as THREE.PerspectiveCamera, scene = useThree((x) => x.scene);
  const w = useMemo(() => world(), []);
  const c = camAt(t); camera.fov = c.fov; camera.near = 0.1; camera.far = 400; camera.updateProjectionMatrix(); camera.position.copy(c.pos); camera.lookAt(c.look); camera.updateMatrixWorld();
  if (!scene.fog) scene.fog = new THREE.Fog("#060b18", 60, 190);
  const b = breath(t), gl = glowLevel(t), fadeIn = ease(t / 6) * (1 - ease((t - END + 6) / 5)) * lerp(1, 0.8, nightU(t));
  w.glowLit.material.opacity = 0.95 * gl * fadeIn; w.glowLit.material.size = 0.8 + 0.5 * gl;
  w.glowDim.material.opacity = 0.45 * fadeIn; w.reflDim.material.opacity = (0.12 + 0.2 * gl) * fadeIn;
  w.glowL.intensity = (4 + 14 * gl) * fadeIn; w.hemi.intensity = 0.3 * fadeIn + 0.05;
  // 漣漪：每口吐氣一圈，從船邊擴出去
  w.rings.forEach((m, j) => { const i = b.i - j; if (i < 0) { m.material.opacity = 0; return; }
    const st = exhaleStart(i), dur = BR[i][2] + 4, k = (t - st) / dur; if (k < 0 || k > 1) { m.material.opacity = 0; return; }
    const r = 0.8 + 13 * Math.pow(k, 0.7); m.scale.set(r, r, 1); m.material.opacity = 0.16 * BR[i][3] * Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k) * fadeIn; });
  // 小船輕輕晃
  // 吐氣一開始船往下一沉、晃 2～3 下（跟 lapping.py 的拍船聲同週期）
  const { y: by, sl } = boatBob(t);
  w.boat.position.y = by; const bb = boatBob(t); w.boat.rotation.z = bb.rz + 0.035 * sl; w.boat.rotation.x = bb.rx + 0.015 * sl;
  // 燈
  const nOn = idxAt(t - BR[0][1]) + 1, done = BR.filter((x, i) => i < BR.length && exhaleStart(i) <= t).length;
  const P = [w.lampCore, w.lampHalo, w.lampRefl].map((m) => m.geometry.attributes.position);
  for (let i = 0; i < BR.length; i++) {
    if (i >= done) { P.forEach((pa) => pa.setXYZ(i, 0, -99, 0)); continue; }
    const p = lampPos(i, t); P[0].setXYZ(i, p.x, p.y + 0.12, p.z); P[1].setXYZ(i, p.x, p.y + 0.15, p.z); P[2].setXYZ(i, p.x, -0.5, p.z + 0.1);
  }
  P.forEach((pa) => (pa.needsUpdate = true));
  // 新燈剛出現時光暈稍大（好數）→ 用整體光暈不夠精準，改由 2D 層畫最新那盞的亮圈
  w.lampHalo.material.opacity = 0.5 * fadeIn; w.lampCore.material.opacity = fadeIn; w.lampRefl.material.opacity = 0.3 * fadeIn;
  w.mist.children; w.mist.material.opacity = 0.015 + 0.01 * lerp(Math.sin(t / 20), Math.sin((TAU * t) / 40), nightU(t));
  return <primitive object={w.g} />;
};

// ── 2D：章魚＋新燈亮圈＋字幕 ──
const project = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const a = p.clone().project(cam); return { x: ((a.x + 1) / 2) * W, y: ((1 - a.y) / 2) * HH, z: a.z }; };
const makeCam = (t: number) => { const c = camAt(t), cam = new THREE.PerspectiveCamera(c.fov, W / HH, 0.1, 400); cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateMatrixWorld(); return cam; };

const octoSVG = (t: number, cam: THREE.PerspectiveCamera) => {
  const b = breath(t), foot = BOAT.clone().add(v3(-0.3, -0.33 + boatBob(t).y, 0.15)), head = foot.clone().add(v3(0, 1.9, 0));
  const a = project(foot, cam), h = project(head, cam), k = Math.hypot(h.x - a.x, h.y - a.y) / 760;
  const u = nightU(t), sy = 1 + lerp(0.025 * b.lv * b.cue, 0.02 * pulse10(t), u); // 肚子跟著起伏（夜間每 10 秒一次）
  const f = lerp(t * 6, N1 * 6, u), fill = lerp(0.3 + 0.4 * b.lv, 0.3 + 0.25 * pulse10(t), u); // 夜間觸手慢慢停下
  return `<g transform="translate(${a.x.toFixed(1)},${a.y.toFixed(1)}) scale(1,${sy.toFixed(4)}) translate(0,${(-430 * k).toFixed(1)})">${aw.awaluz7({ x: 0, y: 0, s: k, state: "rest", pose: "sit", f, fill, lively: 0.15 })}</g>`;
};
const newLampSVG = (t: number, cam: THREE.PerspectiveCamera) => {
  let s = ""; const b = breath(t);
  for (let i = Math.max(0, b.i - 2); i <= b.i; i++) { if (i < 0) continue; const st = exhaleStart(i), x = t - st; if (x < 0 || x > 9) continue;
    const p = project(lampPos(i, t).add(v3(0, 0.2, 0)), cam), o = 0.55 * Math.sin(Math.PI * clamp(x / 9)) * (0.4 + 0.6 * BR[i][3]);
    s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="26" fill="url(#lh)" opacity="${o.toFixed(3)}"/>`; }
  return `<defs><radialGradient id="lh"><stop offset="0" stop-color="#ffe9b8" stop-opacity="1"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs>` + s;
};

const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;

export const Lagoon08: React.FC<{ lang: L; still?: number; cover?: boolean; night?: boolean }> = ({ lang, still, cover, night }) => {
  if (cover) return <Lagoon08Cover lang={lang} h3={!!night} />;
  W = 1920; HH = 1080; NIGHT = !!night; END = night ? NIGHT_TOTAL : TOTAL;
  const fr = useCurrentFrame(), t = still ?? fr / FPS, cam = makeCam(t);
  const fadeAll = ease(t / 6) * (1 - ease((t - END + 6) / 5));
  const svg = newLampSVG(t, cam) + `<g opacity="${fadeAll.toFixed(3)}">${octoSVG(t, cam)}</g>`;
  const cap = lang === "none" ? null : CAP.find((c) => !c.pos && t >= c.a && t < c.b);
  // 前 6 口的「吸氣／吐氣」：畫面中間（洞頂和湖面之間的暗帶），一口比一口淡
  const mc = lang === "none" ? null : CAP.find((c) => c.pos === "mid" && t >= c.a && t < c.b);
  const mo = mc ? ease((t - mc.a) / 0.7) * (1 - ease((t - mc.b + 0.9) / 0.9)) * (0.9 - 0.09 * mc.k) : 0;
  const co = cap ? ease((t - cap.a) / 1.5) * (1 - ease((t - cap.b + 1.8) / 1.8)) : 0;
  return (
    <AbsoluteFill style={{ background: "#03060f" }}>
      <ThreeCanvas width={W} height={HH} gl={{ antialias: true }} camera={{ fov: 50, position: [0, 5, 30], near: 0.1, far: 400 }}>
        <World t={t} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 92, textAlign: "center", opacity: co * 0.85, fontFamily: lang === "zh" ? SANS : RND, fontWeight: 500, fontSize: 34, letterSpacing: lang === "zh" ? 2 : 0.5, color: "#e6f4ff", textShadow: "0 2px 12px rgba(0,0,0,.8)", padding: "0 220px" }}>{cap[lang]}</div> : null}
      {mc && mo > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", opacity: mo, fontFamily: lang === "zh" ? SANS : RND, fontWeight: 400, fontSize: 56, letterSpacing: lang === "zh" ? 14 : 3, color: "#e6f4ff", textShadow: "0 0 18px rgba(127,246,255,.35), 0 2px 12px rgba(0,0,0,.8)" }}>{mc[lang]}</div> : null}
    </AbsoluteFill>
  );
};

/** 封面：後段很多盞燈的一刻＋大字鉤子（長片標題放搜尋字，鉤子放封面） */
const Lagoon08Cover: React.FC<{ lang: L; h3?: boolean }> = ({ lang, h3 }) => {
  const en = lang === "en";
  return (
    <AbsoluteFill>
      <Lagoon08 lang="none" still={897} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(3,6,15,.82) 0%, rgba(3,6,15,.35) 48%, rgba(3,6,15,0) 70%)" }} />
      <div style={{ position: "absolute", left: 96, top: 250, fontFamily: en ? RND : SANS, color: "#f2fbff", textShadow: "0 0 30px rgba(127,246,255,.35), 0 4px 18px rgba(0,0,0,.8)" }}>
        <div style={{ fontSize: en ? 92 : 104, fontWeight: 800, lineHeight: 1.15, letterSpacing: en ? 0 : 6 }}>{en ? <>Count the lanterns.<br />Fall asleep.</> : <>數到第幾盞燈<br />你就睡著了</>}</div>
        <div style={{ marginTop: 40, fontSize: en ? 40 : 44, fontWeight: 500, letterSpacing: en ? 1 : 4, color: "#ffd9a0" }}>{h3 ? (en ? "3 hours · 30 min guided by light · No talking" : "3 小時 · 前 30 分鐘跟著光呼吸 · 沒有口令") : en ? "30 min · In 4, Out 6 · No talking" : "30 分鐘 · 吸 4 吐 6 · 沒有口令"}</div>
      </div>
      <div style={{ position: "absolute", left: 100, bottom: 70, fontFamily: RND, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: "rgba(255,255,255,.7)" }}>FEELFUL</div>
    </AbsoluteFill>
  );
};
