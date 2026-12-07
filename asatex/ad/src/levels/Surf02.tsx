// 呼吸衝浪 EP2 鑽進浪管 Tahiti（企劃：asatex/FeelFul-呼吸衝浪-EP2-Tahiti管浪-企劃.md）
// 2.5D：3D 低多邊形管浪（每格依浪的狀態重新擠出剖面）＋黑沙海岸＋大溪地尖峰，2D Awaluz7＋2D 介面（同 EP1）。
// 呼吸法＝4-7-8：吸 4＝起乘被浪接起、停 7＝在浪管裡、吐 8＝衝出浪管。
// 用戶規則：城市名只在片頭片尾；特別東西偶爾出現（這集＝座頭鯨躍出水面，每段一次）。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./surf02.json";
import durs from "./surf02.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { CS, FACE, H, HOLD, lipThick, IN, INTRO, OUT, PLAY_END, POCKET, ROUNDS, SEA, STAGE_START, TOTAL, breathAt, breathsDone, faceY, profile, progress, riderPose, stageOf, tube, waveState, waveX } from "./surf02course";

const W = 1920, HH = 1080, INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL: Record<string, string> = { in: "#2fc4ae", hold: "#ff9f43", out: "#5b8cff" };
const ZH: Record<string, string> = { in: "吸", hold: "停", out: "吐" }, EN: Record<string, string> = { in: "INHALE", hold: "HOLD", out: "EXHALE" };
const TRICK: Record<string, string> = { in: "TAKE OFF", hold: "BARREL", out: "SPIT OUT" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
export const surf02Dur = () => Math.round(TOTAL * FPS);

// ── 三段配色（晨霧翡翠／正午礁湖／紫霞黃昏）──
const ST = [
  { sky: ["#9fd9d0", "#f0fbf6"], wave: "#1f9fb4", deep: "#0f6d8c", hemi: "#d9f0e0", sun: "#ffffff", peak: "#3f8f62", zh: "晨霧翡翠", en: "Misty Dawn" },
  { sky: ["#2eb6ee", "#d8f6ff"], wave: "#14b3c8", deep: "#08619a", hemi: "#fff0c8", sun: "#ffffff", peak: "#2f9a5c", zh: "正午礁湖", en: "Lagoon Noon" },
  { sky: ["#7a5cc8", "#ffb08a"], wave: "#3a8fc0", deep: "#2c3f8a", hemi: "#ff9ab8", sun: "#ffb8a0", peak: "#4a6a7a", zh: "紫霞黃昏", en: "Violet Dusk" },
];
const mixHex = (a: string, b: string, u: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
const stageMix = (t: number): [number, number, number] => {
  const b1 = CS[STAGE_START[1]], b2 = CS[STAGE_START[2]], d = 4;
  if (t < b1 - d / 2) return [0, 0, 0];
  if (t < b1 + d / 2) return [0, 1, (t - (b1 - d / 2)) / d];
  if (t < b2 - d / 2) return [1, 1, 0];
  if (t < b2 + d / 2) return [1, 2, (t - (b2 - d / 2)) / d];
  return [2, 2, 0];
};
const stageColor = (t: number, key: "sky0" | "sky1" | "hemi" | "sun" | "wave" | "deep" | "peak") => {
  const [i, j, u] = stageMix(t), pick = (s: number) => (key === "sky0" ? ST[s].sky[0] : key === "sky1" ? ST[s].sky[1] : (ST[s] as any)[key]);
  return mixHex(pick(i), pick(j), u);
};

const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
/** 在浪管裡的程度（停氣那 7 秒，前後 0.6 秒淡入淡出） */
const tubeAmt = (t: number) => { const b = breathAt(t); return b.phase === "hold" ? Math.min(ease((t - b.s0) / 0.6), ease((b.s0 + HOLD - t) / 0.6)) : 0; };

// ── 鏡頭：跟著浪和角色，進浪管時推近 ──
let CAM_Z: number | null = null;
const camPose = (t: number) => {
  const P = riderPose(t), rx = (waveX(t) + 0.5 * POCKET + 0.5 * P.lx + 120) / 100, ta = tubeAmt(t);
  const zoom = CAM_Z ?? 20 + 5 * (1 - ease(t / 7)) + 4 * ease((t - PLAY_END - 2) / 5) - 3 * ta;
  return { pos: new THREE.Vector3(rx + 1.0, 2.6 + (zoom - 20) * 0.12, zoom), look: new THREE.Vector3(rx + 1.0, 2.1 - 0.3 * ta, 0) };
};
const makeCam = (t: number) => {
  const c = new THREE.PerspectiveCamera(34, W / HH, 0.1, 300), p = camPose(t);
  c.position.copy(p.pos); c.lookAt(p.look); c.updateMatrixWorld(); return c;
};

// ── 3D 世界 ──
const M = (c: string, o: Record<string, unknown> = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, ...o });
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Z0 = -14, Z1 = 5;
const S = (lx: number, y: number) => [lx / 100, (SEA - y) / 100] as const;
const waveGeo = (h: number, L: number) => {
  const pts = profile(h, L), shp = new THREE.Shape();
  shp.moveTo(...S(pts[0][0], SEA + 300));
  pts.forEach(([x, y]) => shp.lineTo(...S(x, y)));
  shp.lineTo(...S(pts[pts.length - 1][0], SEA + 300)); shp.closePath();
  const g = new THREE.ExtrudeGeometry(shp, { depth: Z1 - Z0, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, Z0); return g;
};

function buildWorld() {
  const g = new THREE.Group(), x0 = -20, x1 = waveX(TOTAL) / 100 + 40;
  const lights = { hemi: new THREE.HemisphereLight(0xffffff, 0xd9f0e0, 1.4), sun: new THREE.DirectionalLight(0xffffff, 2.2) };
  lights.sun.castShadow = true; lights.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(lights.sun.shadow.camera, { left: -25, right: 25, top: 15, bottom: -10, far: 80 });
  g.add(lights.hemi, lights.sun, lights.sun.target);
  const seaMat = M(ST[0].wave, { roughness: 0.35 }), deepMat = M(ST[0].deep);
  const SZ1 = 16;
  const sea = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 3, SZ1 - Z0), [deepMat, deepMat, seaMat, deepMat, deepMat, deepMat]);
  sea.position.set((x0 + x1) / 2, -1.5, (Z0 + SZ1) / 2); sea.receiveShadow = true; g.add(sea);
  for (let i = 0, sx = x0; sx < x1; i++, sx += 1.6 + rnd(i) * 1.8) {   // 海面小浪紋
    const ln = new THREE.Mesh(new THREE.BoxGeometry(0.6 + rnd(i + 3) * 0.8, 0.02, 0.06), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5 }));
    ln.position.set(sx, 0.012, Z0 + 1 + rnd(i + 7) * (SZ1 - Z0 - 3)); g.add(ln);
  }
  // 管浪（幾何每格在 World 裡重建）
  const wave = new THREE.Group();
  const faceMat = M(ST[0].wave, { roughness: 0.3 }), cutMat = M(ST[0].deep, { roughness: 0.5 });
  const wm = new THREE.Mesh(waveGeo(1, 1), [cutMat, faceMat]); wm.castShadow = true; wm.receiveShadow = true; wave.add(wm);
  const foamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false, toneMapped: false });   // 10/31 用戶：浪花再亮 → 不走色調映射，保持純白
  const foam: THREE.Mesh[] = [];
  for (let i = 0; i < 120; i++) {   // 浪唇浪花
    const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06 + rnd(i) * 0.09, 0), foamMat);
    fm.userData = { a: rnd(i + 1), z: Z1 - 0.2 - rnd(i + 2) * 6 }; wave.add(fm); foam.push(fm);
  }
  const white: THREE.Mesh[] = [];
  for (let i = 0; i < 120; i++) {   // 浪管崩下來的白浪
    const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + rnd(i + 70) * 0.11, 0), foamMat);
    fm.userData = { x: rnd(i + 71), y: rnd(i + 72), z: Z1 - 0.3 - rnd(i + 73) * 7, ph: rnd(i + 74) }; wave.add(fm); white.push(fm);
  }
  const spit: THREE.Mesh[] = [];
  for (let i = 0; i < 46; i++) {   // 衝出浪管時噴出來的水霧（spit）
    const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + rnd(i + 140) * 0.08, 0), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, toneMapped: false }));
    fm.userData = { r: rnd(i + 141), a: rnd(i + 142), z: Z0 + 4 + rnd(i + 143) * (Z1 - Z0 - 4), v: 0.6 + rnd(i + 144) * 0.8 }; wave.add(fm); spit.push(fm);
  }
  const tipFoam: THREE.Mesh[] = [];
  for (let i = 0; i < 70; i++) {   // 唇尖砸到海面炸開的白浪（浪管外）
    const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08 + rnd(i + 300) * 0.14, 0), foamMat);
    fm.userData = { a: rnd(i + 301), b: rnd(i + 302), z: Z1 - 0.2 - rnd(i + 303) * 9, ph: rnd(i + 304) }; wave.add(fm); tipFoam.push(fm);
  }
  const curtain: THREE.Mesh[] = [];
  for (let i = 0; i < 60; i++) {   // 浪唇內側往下流的白色水簾（浪管內）
    const cm = new THREE.Mesh(new THREE.BoxGeometry(0.5 + rnd(i + 400) * 0.6, 0.028, 0.04), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, fog: false, toneMapped: false }));
    cm.userData = { a: rnd(i + 401), z: Z1 - 0.15 - rnd(i + 402) * 6, ph: rnd(i + 403), d: rnd(i + 404) }; wave.add(cm); curtain.push(cm);
  }
  const streaks: THREE.Mesh[] = [];
  for (let i = 0; i < 22; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.025, 0.05), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, toneMapped: false }));
    st.userData = { s: 0.55 + rnd(i + 30) * 0.4, z: Z0 + 0.5 + rnd(i + 31) * (Z1 - Z0 - 1), ph: rnd(i + 32) }; wave.add(st); streaks.push(st);
  }
  g.add(wave);
  // 黑沙灘（大溪地火山島）＋高腳茅草屋＋棕櫚
  const sand = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.6, 14), M("#4f4a48")); sand.position.set((x0 + x1) / 2, -0.1, Z0 - 7); sand.receiveShadow = true; g.add(sand);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 120), M("#3f8f5a")); ground.rotation.x = -Math.PI / 2; ground.position.set((x0 + x1) / 2, -0.3, Z0 - 74); g.add(ground);
  const thatch = M("#c9a46a"), wood = M("#7a5236"), wall = M("#efe2c4");
  for (let i = 0, hx = x0 + 3; hx < x1; i++, hx += 7 + rnd(i + 80) * 6) {   // fare 茅草屋
    const fg = new THREE.Group(), s = 0.9 + rnd(i + 81) * 0.5;
    [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]].forEach(([a, b]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 5), wood); p.position.set(a, 0.4, b); fg.add(p); });
    const bx = new THREE.Mesh(new THREE.BoxGeometry(2, 1.1, 1.6), wall); bx.position.y = 1.35; fg.add(bx);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.4, 4), thatch); rf.rotation.y = Math.PI / 4; rf.scale.set(1.15, 1, 0.95); rf.position.y = 2.6; fg.add(rf);
    fg.scale.setScalar(s); fg.position.set(hx, 0.2, Z0 - 9 - rnd(i + 82) * 4); fg.traverse((o) => { o.castShadow = true; }); g.add(fg);
  }
  for (let i = 0, px = x0; px < x1; i++, px += 3.2 + rnd(i + 50) * 2.2) {   // 棕櫚
    const tg = new THREE.Group(), h = 3.5 + rnd(i + 20) * 2.4;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, h, 6), M("#8a5a3c")); tr.position.y = h / 2; tr.rotation.z = (rnd(i + 21) - 0.5) * 0.35; tg.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.8, 4), M("#2f9e6a")); fr.position.set(Math.cos(k) * 0.7, h - 0.1, Math.sin(k) * 0.7); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); tg.add(fr); }
    tg.position.set(px, 0.2, Z0 - 3 - rnd(i + 22) * 4); tg.traverse((o) => { o.castShadow = true; }); g.add(tg);
  }
  // 大溪地 Tahiti Iti 尖峰：一群又尖又高的綠色火山峰，雲霧繞在山腰
  const peakMat = M(ST[0].peak, { roughness: 1 }), peakDark = M("#2c6b48", { roughness: 1 });
  const mistMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 });
  for (let k = 0, px = x0 + 10; px < x1; k++, px += 26 + rnd(k + 90) * 14) {
    for (let j = 0; j < 4; j++) {
      const hgt = 14 + rnd(k * 7 + j) * 16, r = 4 + rnd(k * 7 + j + 3) * 4;
      const pk = new THREE.Mesh(new THREE.ConeGeometry(r, hgt, 5, 1), j % 2 ? peakDark : peakMat);
      pk.position.set(px + (j - 1.5) * 4.5 + rnd(k + j) * 2, hgt / 2 - 1, -70 - rnd(k * 3 + j) * 18); pk.rotation.y = rnd(k + j * 5) * 3; g.add(pk);
    }
    const ms = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), mistMat); ms.scale.set(14, 1.6, 4); ms.position.set(px, 9 + rnd(k + 40) * 3, -66); g.add(ms);
  }
  // TAHITI 字牌：只放片頭和片尾
  const signTex = canvasTex(1400, 300, (x) => {
    const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59"]; x.font = "900 220px Montserrat, Arial Rounded MT Bold, Arial"; x.textBaseline = "top"; let px = 60;
    "TAHITI".split("").forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(ch, px, 30); x.fillStyle = cols[i]; x.fillText(ch, px, 30); px += x.measureText(ch).width + 14; });
  });
  const signs = [[waveX(2) / 100 + 6, 5.6], [waveX(PLAY_END + 5) / 100 + 9, 3.4]].map(([sx, sy]) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(15, 3.2), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, fog: false })); sg.position.set(sx, sy, -40); g.add(sg); return sg; });
  // 座頭鯨（每段躍出水面一次）
  const whale = new THREE.Group();
  { const skin = M("#3d4f6b", { flatShading: false }), bel = M("#dfe6ee", { flatShading: false });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 4.2, 6, 12), skin); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.85); whale.add(body);
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 3.2, 6, 12), bel); belly.rotation.z = Math.PI / 2; belly.position.set(0.5, -0.42, 0); whale.add(belly);
    for (let k = 0; k < 5; k++) { const gr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.05), M("#9aa8b8")); gr.position.set(1.3, -0.75 - k * 0.09, 0.62 - k * 0.02); whale.add(gr); }
    [-1, 1].forEach((sd) => { const fin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.6), bel); fin.position.set(1.1, -0.5, sd * 0.9); fin.rotation.set(sd * 0.5, sd * 0.3, -0.6); whale.add(fin); });
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 2.6), skin); tail.position.set(-3.1, 0.1, 0); whale.add(tail);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), M(INK)); eye.position.set(2.2, -0.05, 0.72); whale.add(eye); }
  whale.traverse((o) => { o.castShadow = true; }); whale.visible = false; g.add(whale);
  const splash: THREE.Mesh[] = [];
  for (let i = 0; i < 30; i++) { const sp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + rnd(i + 200) * 0.25, 0), foamMat); sp.visible = false; sp.userData = { a: rnd(i + 201) * Math.PI * 2, v: 1 + rnd(i + 202) * 2 }; g.add(sp); splash.push(sp); }
  return { g, lights, wave, wm, foam, tipFoam, curtain, white, spit, streaks, signs, whale, splash, mats: { seaMat, deepMat, faceMat, cutMat, peakMat } };
}

const WHALE = [CS[1] + IN + HOLD + 2, CS[4] + IN + HOLD + 2, CS[7] + IN + HOLD + 2]; // 每段一次，在吐氣中段，跳 3.4 秒
const World: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const w = useMemo(buildWorld, []);
  const p = camPose(t), b = breathAt(t), { h, L } = waveState(t), ta = tubeAmt(t);
  camera.fov = 34; camera.near = 0.1; camera.far = 300; camera.updateProjectionMatrix();
  camera.position.copy(p.pos); camera.lookAt(p.look); camera.updateMatrixWorld();
  const fogC = stageColor(t, "sky1");
  if (!scene.fog) scene.fog = new THREE.Fog(fogC, 45, 150); else (scene.fog as THREE.Fog).color.set(fogC);
  w.lights.hemi.groundColor.set(stageColor(t, "hemi")); w.lights.sun.color.set(stageColor(t, "sun"));
  w.lights.sun.position.set(p.look.x - 8, 20, 14); w.lights.sun.target.position.set(p.look.x, 0, 0); w.lights.sun.target.updateMatrixWorld();
  w.mats.seaMat.color.set(stageColor(t, "wave")); w.mats.faceMat.color.set(stageColor(t, "wave")); w.mats.deepMat.color.set(stageColor(t, "deep")); w.mats.cutMat.color.set(stageColor(t, "deep")); w.mats.peakMat.color.set(stageColor(t, "peak"));
  const wx = waveX(t) / 100; w.wave.position.x = wx;
  w.wm.geometry.dispose(); w.wm.geometry = waveGeo(h, L);
  const tb = tube(h), at = tb.a0 + (tb.a1 - tb.a0) * L;
  w.foam.forEach((fm, i) => {   // 浪唇外緣浪花：沿著拋出去的弧翻滾
    const a = (fm.userData.a + t * 0.45) % 1, th = tb.a0 + (at - tb.a0) * a, r = tb.R + 2 + 8 * Math.sin(t * 7 + i);
    const lx = L > 0.02 ? tb.cx + r * Math.cos(th) : a * 60, y = L > 0.02 ? tb.cy + r * Math.sin(th) : SEA - H * h - 6;
    fm.position.set(lx / 100, (SEA - y) / 100, fm.userData.z); fm.scale.setScalar(1.5 + 1.6 * a); fm.rotation.set(t * 2 + i, t * 3, 0);
  });
  const tipX = tb.cx + tb.R * Math.cos(at), tipY = tb.cy + tb.R * Math.sin(at), land = Math.max(0, (L - 0.75) / 0.25);   // 唇尖碰到海面才炸
  w.tipFoam.forEach((fm, i) => {
    const u = fm.userData; fm.visible = land > 0.02;
    if (!fm.visible) return;
    const q = (u.ph + t * 0.8) % 1, ang = -Math.PI * (0.15 + 0.7 * u.a), d = (20 + 90 * u.b) * (0.4 + 0.6 * q);
    const lx = tipX + 10 + d * Math.cos(ang) * 1.6, y = Math.min(SEA, tipY - 6 + d * Math.sin(ang) * (1 - q) * 2.2);
    fm.position.set(lx / 100, (SEA - y) / 100, u.z); fm.scale.setScalar(land * (2.2 - 1.1 * q)); fm.rotation.set(t * 3 + i, t * 2, 0);
  });
  w.curtain.forEach((cm, i) => {   // 沿著內弧往唇尖流
    const u = cm.userData; cm.visible = L > 0.3;
    if (!cm.visible) return;
    const a = 0.2 + 0.78 * ((u.a + t * 0.35) % 1), th = tb.a0 + (at - tb.a0) * a, r = tb.R - lipThick(a, h, L) - 4 - 10 * u.d;
    cm.position.set((tb.cx + r * Math.cos(th)) / 100, (SEA - (tb.cy + r * Math.sin(th))) / 100, u.z);
    cm.rotation.z = -(th + Math.PI / 2); (cm.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.sin(Math.PI * ((u.a + t * 0.35) % 1)) * Math.min(1, (L - 0.3) / 0.4);
  });
  const wa = b.phase === "out" ? ease(b.k / 0.15) * (1 - ease((b.k - 0.45) / 0.5)) : 0;   // 浪管崩下來的白浪量
  w.white.forEach((fm, i) => {
    fm.visible = wa > 0.02;
    if (!fm.visible) return;
    const u = fm.userData, lx = POCKET * 0.6 + u.x * (FACE * 0.75), y = faceY(Math.min(FACE, lx), h) - (0.15 + 0.6 * u.y) * H * h * 0.55 * wa + 10 * Math.sin(t * 5 + i);
    fm.position.set(lx / 100, (SEA - Math.min(SEA, y)) / 100, u.z); fm.scale.setScalar(0.3 + wa * (0.6 + 0.4 * Math.sin(t * 6 + u.ph * 9))); fm.rotation.set(t + i, t * 2, 0);
  });
  const sp = b.phase === "out" ? (t - b.s0) / 1.6 : 2;   // spit：吐氣第一秒半從浪管噴出來
  w.spit.forEach((fm) => {
    const u = fm.userData, q = sp * u.v; fm.visible = q > 0 && q < 1;
    if (!fm.visible) return;
    const ang = (u.a - 0.5) * 1.2, d = q * 380 * u.v;
    fm.position.set((tb.cx + 40 + d * Math.cos(ang)) / 100, (SEA - (tb.cy + 60 + d * Math.sin(ang) * 0.5)) / 100 + q * 0.6, u.z + q * 6); (fm.material as THREE.MeshBasicMaterial).opacity = 1 - q;
  });
  w.streaks.forEach((st) => {   // 浪面白線往左流
    const s = st.userData.s, ph = (st.userData.ph + t * 0.6) % 1, lx = s * FACE + 120 - ph * 260, cl = Math.max(POCKET, Math.min(FACE, lx));
    st.position.set(cl / 100, (SEA - faceY(cl, h)) / 100 + 0.03, st.userData.z);
    st.rotation.z = -Math.atan2(faceY(cl + 4, h) - faceY(cl - 4, h), 8); (st.material as THREE.MeshBasicMaterial).opacity = 0.6 * Math.sin(Math.PI * ph) * (1 - ta);
  });
  const j = WHALE.find((a) => t >= a && t < a + 3.4);   // 座頭鯨躍身
  w.whale.visible = j !== undefined;
  if (j !== undefined) { const u = (t - j) / 3.4; w.whale.position.set(wx + 10.5 + u * 3, -2.2 + 6.2 * Math.sin(Math.PI * Math.min(1, u * 1.05)), -9); w.whale.rotation.set(0.25, -0.3, 1.1 - 2.0 * u); }
  w.splash.forEach((s) => {
    const k = j !== undefined ? ((t - j) - 2.6) / 0.8 : -1; s.visible = k > 0 && k < 1;
    if (s.visible) { const u = s.userData; s.position.set(wx + 13 + Math.cos(u.a) * k * u.v * 1.5, k * (1 - k) * 4 * u.v, -9 + Math.sin(u.a) * k * u.v); }
  });
  const sv = t < INTRO + 3 ? 1 - ease((t - INTRO) / 3) : t > PLAY_END - 4 ? ease((t - PLAY_END + 4) / 3) : 0;
  w.signs.forEach((sg) => { sg.visible = sv > 0.01; (sg.material as THREE.MeshBasicMaterial).opacity = sv; });
  return <primitive object={w.g} />;
};

// ── 2D：衝浪板＋角色 ──
const board = (ang: number) => `<g transform="rotate(${ang.toFixed(1)})">
  <path d="M-170,-20 Q-170,-38 -120,-38 L110,-38 Q190,-36 210,-22 Q190,-8 110,-6 L-120,-6 Q-170,-6 -170,-20 Z" fill="#ff7a59" stroke="${INK}" stroke-width="6"/>
  <path d="M-150,-22 L190,-22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="M-130,-6 L-150,22 L-108,-6 Z" fill="${INK}"/></g>`;
const riderSVG = (t: number, cover = false) => {
  const b = breathAt(t), P = riderPose(t), ang = P.ang * (1 - 0.55 * tubeAmt(t)), f = t * 30;
  const face = cover ? "happy" : b.phase === "intro" ? (t > 11 ? "out" : "happy") : b.phase === "end" ? "happy" : b.phase;
  const pose = b.phase === "in" ? aw.tween("idle", "stretch", ease(b.k)) : b.phase === "hold" ? aw.tween("stretch", "crouch", ease((t - b.s0) / 0.8))
    : b.phase === "out" ? aw.tween("crouch", "idle", ease(b.k * 1.5)) : b.phase === "end" ? aw.tween("idle", "wave", ease(b.k * 3)) : "idle";
  const fill = b.phase === "in" ? 0.3 + 0.6 * ease(b.k) : b.phase === "hold" ? 0.9 : b.phase === "out" ? 0.9 - 0.65 * ease(b.k) : 0.5;
  let fx = "";
  if (b.phase === "out") fx += [0, 1, 2, 3].map((i) => { const u = ((t * 1.1 + i * 0.25) % 1); return `<circle cx="${-140 - u * 260}" cy="${-170 - u * 60 + Math.sin(i * 2 + t * 3) * 20}" r="${20 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (b.phase === "in") fx += [0, 1, 2].map((i) => { const u = ((t * 0.9 + i * 0.33) % 1), s = 1 - u * 0.6; return `<path transform="translate(${260 - u * 230 + i * 30},${-380 + u * 200 - i * 40}) scale(${s.toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  if (b.phase === "hold") fx += [0, 1, 2, 3, 4, 5].map((i) => { const u = ((t * 0.35 + i / 6) % 1); return `<circle cx="${-200 + i * 80}" cy="${-420 + u * 300}" r="7" fill="#e8fbff" opacity="${(0.9 * (1 - u)).toFixed(2)}"/>`; }).join(""); // 浪管頂慢慢滴下的水珠＝時間變慢
  const spray = [0, 1, 2, 3, 4].map((i) => { const u = ((t * 1.8 + i * 0.2) % 1); return `<circle cx="${-170 - u * 120}" cy="${-10 - u * 90 + i * 6}" r="${9 - u * 6}" fill="#fff" opacity="${(0.9 - u).toFixed(2)}"/>`; }).join("");
  const body = `${spray}${board(ang)}<g transform="rotate(${(ang * 0.5).toFixed(1)})">${aw.awaluz7({ state: face, x: 0, y: -150, s: 0.33, f, fill, pose })}</g>`;
  return { svg: fx + body, x: P.x, y: P.y };
};

const hudSVG = (t: number, lang: Lang) => {
  const b = breathAt(t), en = lang === "en";
  const st = b.phase === "intro" ? 0 : stageOf(b.c >= ROUNDS ? ROUNDS - 1 : b.c), prog = progress(t), combo = breathsDone(t);
  const score = Math.floor(Math.max(0, t - INTRO) * 40 + combo * combo * 60);
  const badge = `<rect x="40" y="36" width="440" height="70" rx="35" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <text x="260" y="81" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${INK}">FeelFul · BARREL BREATHING</text>`;
  const km = `<g transform="translate(1480,56)"><rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
    <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${b.phase in COL ? COL[b.phase] : COL.in}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${prog * 3 >= i ? INK : "#fff"}" stroke="${INK}" stroke-width="3"/>`).join("")}
    <text x="200" y="68" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="26" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${en ? "BARREL" : "第"} ${Math.min(ROUNDS, combo + (b.phase === "end" ? 0 : 1))}/${ROUNDS}${en ? "" : " 道浪管"} · ${en ? ST[st].en : ST[st].zh}</text></g>`;
  if (!(b.phase in COL)) return badge + (b.phase === "end" ? km : "");
  const c = COL[b.phase], r = 70, circ = 2 * Math.PI * r, remain = Math.max(1, Math.ceil(b.len - b.k * b.len - 0.001)), frac = 1 - b.k;
  const pop = Math.min(1, (t - b.s0) / 0.35), sc = 0.8 + 0.2 * ease(pop);
  const big = en ? "" : `<text x="-130" y="24" text-anchor="end" font-family="${SANS}" font-weight="900" font-size="78" fill="#fff" stroke="${c}" stroke-width="14" paint-order="stroke">${ZH[b.phase]}</text>`;
  const ring = `<g transform="translate(960,150) scale(${sc.toFixed(3)})"><circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
    <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * frac).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text y="22" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="66" fill="${c}">${remain}</text>${big}
    <text x="130" y="20" font-family="${RND}" font-weight="900" font-size="${en ? 54 : 40}" letter-spacing="3" fill="#fff" stroke="${c}" stroke-width="9" paint-order="stroke">${EN[b.phase]}</text></g>`;
  const trick = `<g transform="translate(60,${860 + (1 - ease(pop)) * 30})" opacity="${ease(pop).toFixed(2)}"><circle cx="60" cy="60" r="56" fill="${c}" stroke="#fff" stroke-width="7"/>
    <text x="60" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="48" fill="#fff">×${Math.max(1, combo)}</text>
    <text x="136" y="40" font-family="${RND}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${TRICK[b.phase]}</text>
    <text x="136" y="92" font-family="${RND}" font-weight="900" font-size="46" fill="#ffd84a" stroke="${INK}" stroke-width="9" paint-order="stroke">${score.toLocaleString("en")}</text>
    <text x="136" y="130" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">BREATHS: ${combo}</text></g>`;
  return badge + km + ring + trick;
};

/** 4-7-8 計：一條分三段的長條（長度照秒數 4:7:8），點跟著走 */
const meter478 = (t: number) => {
  const b = breathAt(t); if (!(b.phase in COL)) return "";
  const Wd = 240, segs: [string, number][] = [["in", IN], ["hold", HOLD], ["out", OUT]], tot = IN + HOLD + OUT;
  const off = b.phase === "in" ? 0 : b.phase === "hold" ? IN : IN + HOLD, u = (off + b.k * b.len) / tot;
  let x = 0;
  const bars = segs.map(([ph, d]) => { const w = (Wd * d) / tot, cur = ph === b.phase, s = `<rect x="${(x + 2).toFixed(1)}" y="0" width="${(w - 4).toFixed(1)}" height="26" rx="13" fill="${COL[ph]}" opacity="${cur ? 1 : 0.3}"/>
    <text x="${(x + w / 2).toFixed(1)}" y="62" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="28" fill="${cur ? COL[ph] : "#b8b0c8"}">${d}</text>`; x += w; return s; }).join("");
  return `<g transform="translate(1630,200)"><rect x="-20" y="-24" width="${Wd + 40}" height="138" rx="22" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    ${bars}<circle cx="${(u * Wd).toFixed(1)}" cy="13" r="15" fill="#fff" stroke="${COL[b.phase]}" stroke-width="8"/>
    <text x="${Wd / 2}" y="100" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="22" fill="${INK}">4 · 7 · 8 BREATH</text></g>`;
};

/** 進浪管：畫面四周罩一層藍綠色暗角 */
const tubeTint = (t: number) => { const a = tubeAmt(t); return a < 0.01 ? "" : `<defs><radialGradient id="tv" cx=".45" cy=".55" r=".75"><stop offset=".45" stop-color="#063a52" stop-opacity="0"/><stop offset="1" stop-color="#063a52" stop-opacity="${(0.55 * a).toFixed(2)}"/></radialGradient></defs><rect width="${W}" height="${HH}" fill="url(#tv)"/>`; };

// ── 封面（大字待用戶定，先用「鑽進浪管｜吐掉壓力」）──
const COVER_T = CS[4] + IN + 2.5; // 第 2 段、在浪管裡
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["INTO THE BARREL", "BREATHE OUT STRESS"] : ["鑽進浪管", "吐掉壓力"];
  const fs1 = en ? 70 : 160, cw = en ? fs1 * 0.7 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 4 → HOLD 7 → EXHALE 8　×9" : "吸 4 → 停 7 → 吐 8　×9 道浪管";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59"];
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d1e2e" stop-opacity=".7"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${HH}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1260,215)">
      <text x="6" y="6" font-family="${RND}" font-weight="900" font-size="130" letter-spacing="4" fill="${INK}">TAHITI</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="130" letter-spacing="4" stroke="${INK}" stroke-width="7" paint-order="stroke">${"TAHITI".split("").map((ch, i) => `<tspan fill="${cols[i]}">${ch}</tspan>`).join("")}</text>
      <text x="270" y="62" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="6" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">BARREL RIDE · SURF EP2</text></g>
    <g transform="translate(1180,640) rotate(-2)"><rect width="690" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="345" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="1010" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="${50 + w0}" y="${1010 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.hold}"/>
      <text x="${50 + w0 + 30}" y="1010" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const IntroCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t > INTRO + 0.6) return null;
  const en = lang === "en", out = 1 - ease((t - INTRO + 0.4) / 1);
  const rules = [[4.6, "in", en ? "TAKE OFF → INHALE 4" : "起乘 → 吸 4"], [6.6, "hold", en ? "IN THE BARREL → HOLD 7" : "浪管裡 → 停 7"], [8.8, "out", en ? "SHOOT OUT → EXHALE 8" : "衝出浪管 → 吐 8"]] as const;
  const ti = ease(t / 0.8);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HH, opacity: out }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", opacity: ti, transform: `translateY(${(1 - ti) * -30}px)` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 96, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>TAHITI BARREL</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${COL.hold}`, paintOrder: "stroke fill", marginTop: 6 }}>{en ? "4-7-8 Breathing Game · Surf EP2" : "4-7-8 呼吸練習電玩 · 衝浪 EP2"}</div>
      </div>
      {rules.map(([at, ph, txt], i) => { const u = ease((t - at) / 0.5); return (
        <div key={i} style={{ position: "absolute", left: 1180, top: 320 + i * 105, opacity: u, transform: `translateX(${(1 - u) * 60}px)` }}>
          <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: COL[ph], border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)",
            fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 36 : 46, color: "#fff" }}>{txt}</span>
        </div>); })}
    </div>
  );
};
const EndCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t < PLAY_END + 0.3) return null;
  const en = lang === "en", u = ease((t - PLAY_END - 0.3) / 0.8), score = Math.floor((PLAY_END - INTRO) * 40 + ROUNDS * ROUNDS * 60);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HH }}>
      <div style={{ position: "absolute", top: 120, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 120 : 130, color: "#ffd84a", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{ROUNDS} {en ? "BARRELS RIDDEN!" : "道浪管完成！"}</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>★ {score.toLocaleString("en")} · {ROUNDS} {en ? "BREATHS" : "口呼吸"}</div>
      </div>
      <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - PLAY_END - 3) / 1)} />
    </div>
  );
};

export const Surf02: React.FC<{ lang: Lang; cover?: boolean }> = ({ lang, cover = false }) => {
  const f = useCurrentFrame(), t = cover ? COVER_T : f / FPS;
  CAM_Z = cover ? 15 : null;
  const cam = makeCam(t), rd = riderSVG(t, cover);
  const pr = new THREE.Vector3(rd.x / 100, (SEA - rd.y) / 100, Z1 - 3).project(cam), up = new THREE.Vector3(rd.x / 100, (SEA - rd.y) / 100 + 1, Z1 - 3).project(cam);
  const sx = ((pr.x + 1) / 2) * W, sy = ((1 - pr.y) / 2) * HH, k = Math.abs(((up.y - pr.y) / 2) * HH) / 100;
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${stageColor(t, "sky0")}, ${stageColor(t, "sky1")})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 34, position: [0, 3, 20], near: 0.1, far: 300 }}>
        <World t={t} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }}
        dangerouslySetInnerHTML={{ __html: (cover ? "" : tubeTint(t)) + `<g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${k})">${rd.svg}</g>` + (cover ? coverSVG(lang) : hudSVG(t, lang) + meter478(t)) }} />
      {cover ? null : <IntroCard t={t} lang={lang} />}
      {cover ? null : <EndCard t={t} lang={lang} />}
      {!cover && cur ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={HH - 118} w={1100} o={1} lang={lang} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="surf02" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
void OUT;
