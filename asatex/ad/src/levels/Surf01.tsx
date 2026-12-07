// 呼吸衝浪 EP1 乘浪上下 Waikiki（企劃：asatex/FeelFul-呼吸衝浪-EP1-Waikiki-企劃.md）
// 2.5D：3D 低多邊形浪＋海岸，2D Awaluz7＋2D 介面（同滑板系列）。呼吸法＝共振呼吸 5-5：吸＝爬上浪頂、吐＝滑回浪底。
// 用戶規則：城市名只在片頭片尾；飛行物／特別東西偶爾出現（這集＝海豚跳出水面，每段一次）。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./surf01.json";
import durs from "./surf01.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { BACK, CS, FACE, H, IN, INTRO, OUT, PLAY_END, ROUNDS, SEA, STAGE_START, TOTAL, breathAt, breathsDone, faceY, fillAt, progress, riderPose, stageOf, waveX, waveY } from "./surf01course";

const W = 1920, HH = 1080, INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL: Record<string, string> = { in: "#2fc4ae", out: "#5b8cff", hold: "#ff9f43" };
const ZH: Record<string, string> = { in: "吸", out: "吐" }, EN: Record<string, string> = { in: "INHALE", out: "EXHALE" };
const TRICK: Record<string, string> = { in: "WAVE CLIMB", out: "BOTTOM TURN" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
export const surf01Dur = () => Math.round(TOTAL * FPS);

// ── 三段配色（清晨淡藍／正午湛藍／夕陽金粉；一段一個色系）──
const ST = [
  { sky: ["#8fd8ff", "#eefbff"], wave: "#3cc6d8", deep: "#1b8fb8", sand: "#f6e3b4", city: ["#f4f7fb", "#e3eef8", "#fdf6ea", "#dbe8f2"], far: "#9fc7a8", hemi: "#ffe6b8", sun: "#ffffff", zh: "清晨淺浪", en: "Morning Swell" },
  { sky: ["#3fb4f0", "#d6f4ff"], wave: "#1fb2d1", deep: "#0c78a8", sand: "#f8e6b8", city: ["#ffffff", "#e9f2fa", "#fff3e0", "#d8e6f2"], far: "#8dbf93", hemi: "#fff0c8", sun: "#ffffff", zh: "正午藍浪", en: "Midday Blue" },
  { sky: ["#ff8a7a", "#ffd9a0"], wave: "#3aa6c8", deep: "#3a5f9e", sand: "#f5c99a", city: ["#ffe1c8", "#ffd2b8", "#fff0e0", "#f6c4a8"], far: "#c99a8a", hemi: "#ffb48a", sun: "#ffc08a", zh: "夕陽金浪", en: "Golden Sunset" },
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
const stageColor = (t: number, key: "sky0" | "sky1" | "hemi" | "sun" | "wave" | "deep") => {
  const [i, j, u] = stageMix(t), pick = (s: number) => (key === "sky0" ? ST[s].sky[0] : key === "sky1" ? ST[s].sky[1] : (ST[s] as any)[key]);
  return mixHex(pick(i), pick(j), u);
};

// ── 鏡頭：跟著浪走，浪在畫面左半、前面平靜海面在右半 ──
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
let CAM_Z: number | null = null;
const camPose = (t: number) => {
  const rx = (waveX(t) + 380) / 100, f = fillAt(t);
  const zoom = CAM_Z ?? 19 + 5 * (1 - ease(t / 7)) + 4 * ease((t - PLAY_END - 2) / 5) - 1.2 * f;
  return { pos: new THREE.Vector3(rx + 1.2, 2.4 + (zoom - 19) * 0.12 + 0.6 * f, zoom), look: new THREE.Vector3(rx + 1.2, 1.7 + 0.5 * f, 0) };
};
const makeCam = (t: number) => {
  const c = new THREE.PerspectiveCamera(34, W / HH, 0.1, 300), p = camPose(t);
  c.position.copy(p.pos); c.lookAt(p.look); c.updateMatrixWorld(); return c;
};
const toWorld = (cam: THREE.Camera, px: number, py: number, z: number) => {
  const v = new THREE.Vector3(px / (W / 2) - 1, 1 - py / (HH / 2), 0.5).unproject(cam), d = v.sub(cam.position).normalize();
  return cam.position.clone().add(d.multiplyScalar((z - cam.position.z) / d.z));
};

// ── 3D 世界 ──
const M = (c: string, o: Record<string, unknown> = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, ...o });
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Z0 = -14, Z1 = 5;
const LIP_PTS: [number, number][] = [[0, SEA - H], [30, SEA - H - 30], [90, SEA - H - 34], [150, SEA - H - 10], [185, SEA - H + 40], [170, SEA - H + 78], [130, SEA - H + 70], [118, faceY(0.18)]]; // 海＋浪的深度範圍（前面切口＝透視海的剖面，像遊戲模型）
function buildWorld() {
  const g = new THREE.Group(), x0 = -20, x1 = waveX(TOTAL) / 100 + 40;
  const lights = { hemi: new THREE.HemisphereLight(0xffffff, 0xe6c58f, 1.4), sun: new THREE.DirectionalLight(0xffffff, 2.2) };
  lights.sun.castShadow = true; lights.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(lights.sun.shadow.camera, { left: -25, right: 25, top: 15, bottom: -10, far: 80 });
  g.add(lights.hemi, lights.sun, lights.sun.target);
  // 海面平板（世界固定，跟著段落換色由材質在 World 裡改）
  const seaMat = M(ST[0].wave, { roughness: 0.35 }), deepMat = M(ST[0].deep);
  const SZ1 = 16; // 海面往鏡頭延伸到畫面外，看不到切面
  const sea = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 3, SZ1 - Z0), [deepMat, deepMat, seaMat, deepMat, deepMat, deepMat]);
  sea.position.set((x0 + x1) / 2, -1.5, (Z0 + SZ1) / 2); sea.receiveShadow = true; g.add(sea);
  // 海面小浪紋（世界固定，會往左流過＝前進感）
  for (let i = 0, sx = x0; sx < x1; i++, sx += 1.6 + rnd(i) * 1.8) {
    const ln = new THREE.Mesh(new THREE.BoxGeometry(0.6 + rnd(i + 3) * 0.8, 0.02, 0.06), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }));
    ln.position.set(sx, 0.012, Z0 + 1 + rnd(i + 7) * (SZ1 - Z0 - 3)); g.add(ln);
  }
  // 浪（局部座標，World 每格把它移到 waveX）
  const wave = new THREE.Group();
  const shp = new THREE.Shape(), S = (lx: number, y: number) => [lx / 100, (SEA - y) / 100] as const;
  shp.moveTo(...S(-BACK - 200, SEA + 300));
  for (let lx = -BACK - 200; lx <= 0; lx += 20) shp.lineTo(...S(lx, waveY(lx)));
  // 浪唇：從浪頂往右捲出去再收回浪面
  const lipPts = LIP_PTS;
  lipPts.forEach(([lx, y]) => shp.lineTo(...S(lx, y)));
  for (let s = 0.2; s <= 1.0001; s += 0.04) shp.lineTo(...S(s * FACE, faceY(s)));
  shp.lineTo(...S(FACE + 400, SEA)); shp.lineTo(...S(FACE + 400, SEA + 300)); shp.closePath();
  const wgeo = new THREE.ExtrudeGeometry(shp, { depth: Z1 - Z0, bevelEnabled: false, curveSegments: 4 }); wgeo.translate(0, 0, Z0);
  const faceMat = M(ST[0].wave, { roughness: 0.3 }), cutMat = M(ST[0].deep, { roughness: 0.5 });
  const wm = new THREE.Mesh(wgeo, [cutMat, faceMat]); wm.castShadow = true; wm.receiveShadow = true; wave.add(wm);
  // 浪唇白浪花＋浪面白線（局部座標，白線在 World 裡流動）
  const foamMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const foam: THREE.Mesh[] = [];
  for (let i = 0; i < 46; i++) {
    const fm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06 + rnd(i) * 0.08, 0), foamMat);
    fm.userData = { a: rnd(i + 1), z: Z1 - 0.3 - rnd(i + 2) * 5 }; wave.add(fm); foam.push(fm);
  }
  const streaks: THREE.Mesh[] = [];
  for (let i = 0; i < 26; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.025, 0.05), new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.7 }));
    st.userData = { s: 0.25 + rnd(i + 30) * 0.7, z: Z0 + 0.5 + rnd(i + 31) * (Z1 - Z0 - 1), ph: rnd(i + 32) }; wave.add(st); streaks.push(st);
  }
  g.add(wave);
  // 沙灘＋飯店＋棕櫚（浪後面的岸邊）
  const sand = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.6, 14), M(ST[0].sand)); sand.position.set((x0 + x1) / 2, -0.1, Z0 - 7); sand.receiveShadow = true; g.add(sand);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 120), M("#9fc79a")); ground.rotation.x = -Math.PI / 2; ground.position.set((x0 + x1) / 2, -0.3, Z0 - 74); g.add(ground);
  const baseTex: Record<string, THREE.Texture> = {};
  const winTex = (c: string) => baseTex[c] || (baseTex[c] = canvasTex(64, 64, (x) => { x.fillStyle = c; x.fillRect(0, 0, 64, 64); x.fillStyle = "rgba(90,140,180,.32)"; for (let r = 0; r < 4; r++) x.fillRect(4, 4 + r * 16, 56, 6); }));
  const stX = (s: number) => waveX(CS[STAGE_START[s]]) / 100;
  const stageAtX = (x: number) => (x >= stX(2) ? 2 : x >= stX(1) ? 1 : 0);
  for (let i = 0, bx = x0; bx < x1; i++, bx += 2.2 + rnd(i + 11) * 2.4) {   // Waikiki 海邊飯店（白色高樓，橫條陽台）
    const s = ST[stageAtX(bx)], w = 2 + rnd(i) * 2.2, h = 2.5 + rnd(i + 9) * 4.5, d = 2.2, col = s.city[i % 4];
    const tx = winTex(col).clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(Math.round(w), Math.round(h * 1.2)); tx.needsUpdate = true;
    const side = new THREE.MeshStandardMaterial({ map: tx, flatShading: true, roughness: 0.85 }), roof = M(col);
    const bm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, side, side]);
    bm.position.set(bx, h / 2 - 0.3, Z0 - 16 - rnd(i + 7) * 8); bm.castShadow = true; g.add(bm);
  }
  for (let i = 0, px = x0; px < x1; i++, px += 3.4 + rnd(i + 50) * 2) {   // 棕櫚（沙灘上）
    const tg = new THREE.Group(), h = 3.5 + rnd(i + 20) * 2;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, h, 6), M("#8a5a3c")); tr.position.y = h / 2; tr.rotation.z = (rnd(i + 21) - 0.5) * 0.3; tg.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.8, 4), M("#2f9e6a")); fr.position.set(Math.cos(k) * 0.7, h - 0.1, Math.sin(k) * 0.7); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); tg.add(fr); }
    tg.position.set(px, 0.2, Z0 - 4 - rnd(i + 22) * 6); tg.traverse((o) => { o.castShadow = true; }); g.add(tg);
  }
  // Diamond Head（平頂火山口，有稜線）：遠方，每 70 單位一座
  for (let k = 0, dx = x0 + 30; dx < x1; k++, dx += 70) {
    const dh = new THREE.Mesh(new THREE.CylinderGeometry(9, 22, 9, 9, 1), M("#7fae86", { roughness: 1 })); dh.scale.set(1.3, 1.9, 0.8); dh.position.set(dx, 8, -90); g.add(dh);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(7, 9.4, 1.4, 9, 1, true), M("#6f9c76", { roughness: 1, side: THREE.DoubleSide })); rim.scale.set(1.3, 1.9, 0.8); rim.position.set(dx - 2, 17.6, -90); g.add(rim);
  }
  // WAIKIKI 字牌：只放片頭和片尾
  const signTex = canvasTex(1400, 300, (x) => {
    const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#2fc46b"]; x.font = "900 220px Montserrat, Arial Rounded MT Bold, Arial"; x.textBaseline = "top"; let px = 20;
    "WAIKIKI".split("").forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(ch, px, 30); x.fillStyle = cols[i]; x.fillText(ch, px, 30); px += x.measureText(ch).width + 10; });
  });
  const signs = [waveX(2) / 100 + 6, waveX(PLAY_END + 5) / 100 + 5].map((sx) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(15, 3.2), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, fog: false })); sg.position.set(sx, 7.8, -34); g.add(sg); return sg; });
  // 海豚（每段跳一次）
  const dolphin = new THREE.Group();
  { const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.5, 4, 8), M("#7c8fa8", { flatShading: false })); body.rotation.z = Math.PI / 2; dolphin.add(body);
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 4, 8), M("#e8eef5", { flatShading: false })); belly.rotation.z = Math.PI / 2; belly.position.set(0.1, -0.14, 0); dolphin.add(belly);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 6), M("#7c8fa8")); nose.rotation.z = -Math.PI / 2; nose.position.set(1.2, -0.05, 0); dolphin.add(nose);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 3), M("#6a7d96")); fin.position.set(-0.1, 0.45, 0); fin.rotation.z = 0.5; dolphin.add(fin);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.9), M("#6a7d96")); tail.position.set(-1.15, 0, 0); dolphin.add(tail);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), M(INK)); eye.position.set(0.85, 0.08, 0.3); dolphin.add(eye); }
  const dolphins = [dolphin, dolphin.clone()]; dolphins.forEach((d) => { d.traverse((o) => { o.castShadow = true; }); g.add(d); });
  return { g, lights, wave, foam, streaks, signs, dolphins, mats: { seaMat, deepMat, faceMat, cutMat } };
}

const DOLPHIN = [CS[2] + 2, CS[8] + 2, CS[13] + 2]; // 每段一次，跳 3 秒
const World: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const w = useMemo(buildWorld, []);
  const p = camPose(t);
  camera.fov = 34; camera.near = 0.1; camera.far = 300; camera.updateProjectionMatrix();
  camera.position.copy(p.pos); camera.lookAt(p.look); camera.updateMatrixWorld();
  const fogC = stageColor(t, "sky1");
  if (!scene.fog) scene.fog = new THREE.Fog(fogC, 45, 150); else (scene.fog as THREE.Fog).color.set(fogC);
  w.lights.hemi.groundColor.set(stageColor(t, "hemi")); w.lights.sun.color.set(stageColor(t, "sun"));
  w.lights.sun.position.set(p.look.x - 8, 20, 14); w.lights.sun.target.position.set(p.look.x, 0, 0); w.lights.sun.target.updateMatrixWorld();
  w.mats.seaMat.color.set(stageColor(t, "wave")); w.mats.faceMat.color.set(stageColor(t, "wave")); w.mats.deepMat.color.set(stageColor(t, "deep")); w.mats.cutMat.color.set(stageColor(t, "deep"));
  const wx = waveX(t) / 100; w.wave.position.x = wx;
  w.foam.forEach((fm, i) => {   // 浪唇浪花：沿浪唇翻滾
    const a = (fm.userData.a + t * 0.5) % 1, lip = LIP_PTS, q = a * (lip.length - 1), j = Math.min(lip.length - 2, Math.floor(q)), r = q - j;
    const lx = (lip[j][0] + (lip[j + 1][0] - lip[j][0]) * r) / 100, y = (SEA - (lip[j][1] + (lip[j + 1][1] - lip[j][1]) * r)) / 100 + 0.06 + 0.05 * Math.sin(t * 7 + i);
    fm.position.set(lx, y, fm.userData.z); fm.rotation.set(t * 2 + i, t * 3, 0);
  });
  w.streaks.forEach((st) => {   // 浪面白線：從右往左流＝往前衝
    const s = st.userData.s, ph = (st.userData.ph + t * 0.6) % 1, lx = (s * FACE) / 100 + 1.5 - ph * 3;
    const ss = Math.max(0.05, Math.min(1, (lx * 100) / FACE)); st.position.set(lx, (SEA - faceY(ss)) / 100 + 0.03, st.userData.z);
    st.rotation.z = -Math.atan2(faceY(ss + 0.01) - faceY(ss - 0.01), 0.02 * FACE); (st.material as THREE.MeshBasicMaterial).opacity = 0.7 * Math.sin(Math.PI * ph);
  });
  w.dolphins.forEach((d, k) => {
    const j = DOLPHIN.find((a) => t >= a - 0.3 * k && t < a + 3 - 0.3 * k); d.visible = j !== undefined;
    if (j !== undefined) { const u = (t - j + 0.3 * k) / 3; d.position.set(wx + 9 + u * 6 + k * 1.4, -0.4 + 2.6 * Math.sin(Math.PI * u) - 0.1, 1.5 - k * 1.8); d.rotation.z = 0.9 - 1.8 * u; }
  });
  const sv = t < INTRO + 3 ? 1 - ease((t - INTRO) / 3) : t > PLAY_END - 4 ? ease((t - PLAY_END + 4) / 3) : 0;
  w.signs.forEach((sg) => { sg.visible = sv > 0.01; (sg.material as THREE.MeshBasicMaterial).opacity = sv; });
  return <primitive object={w.g} />;
};

// ── 2D：衝浪板＋角色 ──
const board = (ang: number) => `<g transform="rotate(${ang.toFixed(1)})">
  <path d="M-170,-20 Q-170,-38 -120,-38 L110,-38 Q190,-36 210,-22 Q190,-8 110,-6 L-120,-6 Q-170,-6 -170,-20 Z" fill="#ffd84a" stroke="${INK}" stroke-width="6"/>
  <path d="M-150,-22 L190,-22" stroke="#ff5fa2" stroke-width="7" stroke-linecap="round"/>
  <path d="M-130,-6 L-150,22 L-108,-6 Z" fill="${INK}"/></g>`;
const riderSVG = (t: number, cover = false) => {
  const b = breathAt(t), P = riderPose(t), ang = P.ang, f = t * 30;
  const face = cover ? "happy" : b.phase === "intro" ? (t > 11 ? "out" : "happy") : b.phase === "end" ? "happy" : b.phase;
  const pose = b.phase === "in" ? aw.tween("crouch", "stretch", ease(b.k)) : b.phase === "out" ? aw.tween("stretch", "crouch", ease(b.k)) : b.phase === "end" ? aw.tween("idle", "wave", ease(b.k * 3)) : "idle";
  const fill = b.phase === "in" ? 0.3 + 0.6 * ease(b.k) : b.phase === "out" ? 0.9 - 0.65 * ease(b.k) : 0.5;
  let fx = "";
  if (b.phase === "out") fx += [0, 1, 2, 3].map((i) => { const u = ((t * 1.3 + i * 0.25) % 1); return `<circle cx="${-140 - u * 260}" cy="${-170 - u * 60 + Math.sin(i * 2 + t * 3) * 20}" r="${20 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (b.phase === "in") fx += [0, 1, 2].map((i) => { const u = ((t * 0.9 + i * 0.33) % 1), s = 1 - u * 0.6; return `<path transform="translate(${260 - u * 230 + i * 30},${-380 + u * 200 - i * 40}) scale(${s.toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  const spray = [0, 1, 2, 3, 4].map((i) => { const u = ((t * 1.8 + i * 0.2) % 1); return `<circle cx="${-170 - u * 120}" cy="${-10 - u * 90 + i * 6}" r="${9 - u * 6}" fill="#fff" opacity="${(0.9 - u).toFixed(2)}"/>`; }).join("");
  const body = `${spray}${board(ang)}<g transform="rotate(${(ang * 0.5).toFixed(1)})">${aw.awaluz7({ state: face, x: 0, y: -160, s: 0.36, f, fill, pose })}</g>`;
  return { svg: fx + body, x: P.x, y: P.y };
};

const hudSVG = (t: number, lang: Lang) => {
  const b = breathAt(t), en = lang === "en";
  const st = b.phase === "intro" ? 0 : stageOf(b.c >= ROUNDS ? ROUNDS - 1 : b.c), prog = progress(t), combo = breathsDone(t);
  const score = Math.floor(Math.max(0, t - INTRO) * 40 + combo * combo * 30);
  const badge = `<rect x="40" y="36" width="440" height="70" rx="35" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <text x="260" y="81" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${INK}">FeelFul · WAVE BREATHING</text>`;
  const km = `<g transform="translate(1480,56)"><rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
    <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${b.phase in COL ? COL[b.phase] : COL.in}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${prog * 3 >= i ? INK : "#fff"}" stroke="${INK}" stroke-width="3"/>`).join("")}
    <text x="200" y="68" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="26" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${en ? "WAVE" : "第"} ${Math.min(ROUNDS, combo + (b.phase === "end" ? 0 : 1))}/${ROUNDS}${en ? "" : " 道浪"} · ${en ? ST[st].en : ST[st].zh}</text></g>`;
  if (!(b.phase in COL)) return badge + (b.phase === "end" ? km : "");
  const c = COL[b.phase], r = 70, circ = 2 * Math.PI * r, remain = Math.max(1, Math.ceil(b.len - b.k * b.len - 0.001)), frac = 1 - b.k;
  const pop = Math.min(1, (t - b.s0) / 0.35), sc = 0.8 + 0.2 * ease(pop);
  const big = en ? "" : `<text x="-130" y="24" text-anchor="end" font-family="${SANS}" font-weight="900" font-size="78" fill="#fff" stroke="${c}" stroke-width="14" paint-order="stroke">${ZH[b.phase]}</text>`;
  const ring = `<g transform="translate(960,150) scale(${sc.toFixed(3)})"><circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
    <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * frac).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text y="22" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="66" fill="${c}">${remain}</text>${big}
    <text x="130" y="20" font-family="${RND}" font-weight="900" font-size="${en ? 54 : 40}" letter-spacing="3" fill="#fff" stroke="${c}" stroke-width="9" paint-order="stroke">${EN[b.phase]}</text></g>`;
  const trick = `<g transform="translate(60,${860 + (1 - ease(pop)) * 30})" opacity="${ease(pop).toFixed(2)}"><circle cx="60" cy="60" r="56" fill="${c}" stroke="#fff" stroke-width="7"/>
    <text x="60" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="${combo >= 10 ? 40 : 48}" fill="#fff">×${Math.max(1, combo)}</text>
    <text x="136" y="40" font-family="${RND}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${TRICK[b.phase]}</text>
    <text x="136" y="92" font-family="${RND}" font-weight="900" font-size="46" fill="#ffd84a" stroke="${INK}" stroke-width="9" paint-order="stroke">${score.toLocaleString("en")}</text>
    <text x="136" y="130" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">BREATHS: ${combo}</text></g>`;
  return badge + km + ring + trick;
};

/** 呼吸波形計：一條正弦波，點跟著走（上坡＝吸、下坡＝吐），跟角色在浪上的高度同一條線 */
const waveMeter = (t: number) => {
  const b = breathAt(t); if (!(b.phase in COL)) return "";
  const Wd = 220, Hd = 80, path = Array.from({ length: 45 }, (_, i) => { const u = i / 44, y = Hd / 2 - (Hd / 2 - 8) * -Math.cos(2 * Math.PI * u); return `${i ? "L" : "M"}${(u * Wd).toFixed(1)},${(Hd - y).toFixed(1)}`; }).join(" ");
  const u = b.phase === "in" ? b.k / 2 : 0.5 + b.k / 2, py = Hd - (Hd / 2 - (Hd / 2 - 8) * -Math.cos(2 * Math.PI * u));
  return `<g transform="translate(1640,190)"><rect x="-20" y="-24" width="${Wd + 40}" height="${Hd + 86}" rx="22" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <path d="${path}" fill="none" stroke="#e6e0f0" stroke-width="10" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="${COL[b.phase]}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(u * 330).toFixed(0)} 999"/>
    <circle cx="${(u * Wd).toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="#fff" stroke="${COL[b.phase]}" stroke-width="8"/>
    <text x="${Wd / 2}" y="${Hd + 46}" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="24" fill="${INK}">WAVE 5 · 5</text></g>`;
};

// ── 封面（大字待用戶定，先用「跟著海浪｜慢慢呼吸」）──
const COVER_T = CS[7] + IN * 0.85; // 第 2 段、快到浪頂
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["RIDE THE WAVE", "BREATHE SLOW"] : ["跟著海浪", "慢慢呼吸"];
  const fs1 = en ? 80 : 160, cw = en ? fs1 * 0.74 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 5 → EXHALE 5　×16 WAVES" : "吸 5 → 吐 5　×16 道浪　|　共振呼吸";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#2fc46b"];
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d1e2e" stop-opacity=".7"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${HH}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1180,215)">
      <text x="6" y="6" font-family="${RND}" font-weight="900" font-size="130" letter-spacing="4" fill="${INK}">WAIKIKI</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="130" letter-spacing="4" stroke="${INK}" stroke-width="7" paint-order="stroke">${"WAIKIKI".split("").map((ch, i) => `<tspan fill="${cols[i]}">${ch}</tspan>`).join("")}</text>
      <text x="330" y="62" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="6" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">WAVE RIDE · SURF EP1</text></g>
    <g transform="translate(1180,640) rotate(-2)"><rect width="690" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="345" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="1010" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="${50 + w0}" y="${1010 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.out}"/>
      <text x="${50 + w0 + 30}" y="1010" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const IntroCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t > INTRO + 0.6) return null;
  const en = lang === "en", out = 1 - ease((t - INTRO + 0.4) / 1);
  const rules = [[6.0, "in", en ? "UP THE WAVE → INHALE 5" : "爬上浪頂 → 吸 5"], [8.4, "out", en ? "DOWN THE WAVE → EXHALE 5" : "滑下浪底 → 吐 5"]] as const;
  const ti = ease(t / 0.8);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HH, opacity: out }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", opacity: ti, transform: `translateY(${(1 - ti) * -30}px)` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 96, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>WAIKIKI WAVE</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${COL.out}`, paintOrder: "stroke fill", marginTop: 6 }}>{en ? "Coherent Breathing Game · Surf EP1" : "共振呼吸練習電玩 · 衝浪 EP1"}</div>
      </div>
      {rules.map(([at, ph, txt], i) => { const u = ease((t - at) / 0.5); return (
        <div key={i} style={{ position: "absolute", left: 1180, top: 340 + i * 110, opacity: u, transform: `translateX(${(1 - u) * 60}px)` }}>
          <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: COL[ph], border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)",
            fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 38 : 46, color: "#fff" }}>{txt}</span>
        </div>); })}
    </div>
  );
};
const EndCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t < PLAY_END + 0.3) return null;
  const en = lang === "en", u = ease((t - PLAY_END - 0.3) / 0.8), score = Math.floor((PLAY_END - INTRO) * 40 + ROUNDS * ROUNDS * 30);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HH }}>
      <div style={{ position: "absolute", top: 120, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 130, color: "#ffd84a", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{ROUNDS} {en ? "WAVES RIDDEN!" : "道浪完成！"}</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>★ {score.toLocaleString("en")} · {ROUNDS} {en ? "BREATHS" : "口呼吸"}</div>
      </div>
      <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - PLAY_END - 3) / 1)} />
    </div>
  );
};

export const Surf01: React.FC<{ lang: Lang; cover?: boolean }> = ({ lang, cover = false }) => {
  const f = useCurrentFrame(), t = cover ? COVER_T : f / FPS;
  CAM_Z = cover ? 13 : null;
  const cam = makeCam(t), rd = riderSVG(t, cover);
  const pr = new THREE.Vector3(rd.x / 100, (SEA - rd.y) / 100, Z1 - 3).project(cam), up = new THREE.Vector3(rd.x / 100, (SEA - rd.y) / 100 + 1, Z1 - 3).project(cam);
  const sx = ((pr.x + 1) / 2) * W, sy = ((1 - pr.y) / 2) * HH, k = Math.abs(((up.y - pr.y) / 2) * HH) / 100;
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  void toWorld;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${stageColor(t, "sky0")}, ${stageColor(t, "sky1")})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 34, position: [0, 3, 20], near: 0.1, far: 300 }}>
        <World t={t} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }}
        dangerouslySetInnerHTML={{ __html: `<g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${k})">${rd.svg}</g>` + (cover ? coverSVG(lang) : hudSVG(t, lang) + waveMeter(t)) }} />
      {cover ? null : <IntroCard t={t} lang={lang} />}
      {cover ? null : <EndCard t={t} lang={lang} />}
      {!cover && cur ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={HH - 118} w={1100} o={1} lang={lang} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="surf01" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
void OUT;
