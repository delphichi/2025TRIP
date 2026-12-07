// 呼吸滑板 EP2 大迴圈 Miami（企劃：asatex/FeelFul-呼吸滑板-EP2-巨型坡道Miami-企劃.md；10/30 巨型坡道太像 Iquique → 改 360° 大迴圈）
// 從 Skate01.tsx 複製改（第三支再抽成共用 kit）。2.5D：3D 低多邊形＋2D Awaluz7＋2D 介面。
// 10/30 用戶規則：城市名只在片頭片尾出現；飛行物偶爾出現（這集＝拖布條小飛機，每段飛過一次）；每支換一種障礙。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./skate02.json";
import durs from "./skate02.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import {
  AIR_H, CS, HOLDS, IN, INTRO, L, LIP, LOOP_CY, LOOP_X, LOW, OUT, PLAY_END, R as LOOP_R, ROUNDS, SEG, STAGE_START, TOP, TOTAL, X,
  breathAt, breathsDone, groundAt, progress, riderAt, riderPose, riderX, stageOf,
} from "./skate02course";

const W = 1920, H = 1080, INK = "#3b2466";
// SVG 屬性裡用單引號字型名（雙引號會把 font-family="…" 截斷，退回細明體）
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL: Record<string, string> = { in: "#2fc4ae", out: "#5b8cff", hold: "#ff9f43" };
const ZH: Record<string, string> = { in: "吸", out: "吐", hold: "停" }, EN: Record<string, string> = { in: "INHALE", out: "EXHALE", hold: "HOLD" };
const TRICK: Record<string, string> = { in: "STAR CATCH", out: "SPEED DROP", hold: "LOOP-DE-LOOP" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
export const skate02Dur = () => Math.round(TOTAL * FPS);

// ── 三段配色（港口淡藍白／Cavancha 淡沙杏／夕陽淡紫；10/30 用戶嫌雜後的版本）──
const ST = [
  { sky: ["#7fd0ff", "#e8f8ff"], deck: "#fff1f6", side: "#f4a7c4", city: ["#ffd1e1", "#ffe3ec", "#fff5f8", "#f8bdd3"], sea: "#36c5d6", far: "#cfe3f2", hemi: "#ffe0b0", sun: "#ffffff",
    zh: "South Beach 白天", en: "South Beach" },
  { sky: ["#ff9a8b", "#ffe0a3"], deck: "#fff0e0", side: "#f5b17a", city: ["#ffd8b8", "#ffe7d1", "#fff4ea", "#f9c39b"], sea: "#5aa6c8", far: "#f2c9b8", hemi: "#ffc9a0", sun: "#ffc49a",
    zh: "Ocean Drive 夕陽", en: "Ocean Drive Sunset" },
  { sky: ["#4b4fa8", "#f7a8c4"], deck: "#efe3ff", side: "#9c84d8", city: ["#d9ccf5", "#e7defa", "#f3eefc", "#c8b6ef"], sea: "#6a5fb8", far: "#a99bd8", hemi: "#7a5bc4", sun: "#ffb3c7",
    zh: "Biscayne 海灣夜色", en: "Biscayne Bay Dusk" },
];
const mixHex = (a: string, b: string, u: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
/** 換段時 4 秒漸變：回傳 [段 i, 段 j, 混合比] */
const stageMix = (t: number): [number, number, number] => {
  const b4 = CS[STAGE_START[1]], b8 = CS[STAGE_START[2]], d = 4;
  if (t < b4 - d / 2) return [0, 0, 0];
  if (t < b4 + d / 2) return [0, 1, (t - (b4 - d / 2)) / d];
  if (t < b8 - d / 2) return [1, 1, 0];
  if (t < b8 + d / 2) return [1, 2, (t - (b8 - d / 2)) / d];
  return [2, 2, 0];
};
const stageColor = (t: number, key: "sky0" | "sky1" | "hemi" | "sun") => {
  const [i, j, u] = stageMix(t), pick = (s: number) => key === "sky0" ? ST[s].sky[0] : key === "sky1" ? ST[s].sky[1] : (ST[s] as any)[key];
  return mixHex(pick(i), pick(j), u);
};

// ── 鏡頭（3D 場景和 2D 角色投影用同一個）──
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
let CAM_Z: number | null = null; // 封面用：固定鏡頭距離（拉近）
const camPose = (t: number) => {
  const p = riderPose(t);
  let ry: number, rx: number, extra = 0;
  if (p.n === "loop") {           // 迴圈時鏡頭對準圓心、拉遠一點
    const k = Math.sin(Math.PI * p.u); rx = (p.x - LOOP_R * Math.sin(p.theta)) / 100; ry = (LOW - LOOP_CY) / 100 * (0.5 + 0.5 * k) + ((LOW - TOP) / 100) * 0.5 * (1 - k); extra = 4 * k;
  } else {
    let s = 0, n = 0; for (let d = -350; d <= 150; d += 50) { s += (LOW - (groundAt(p.x + d) as number)) / 100; n++; }
    ry = s / n; rx = p.x / 100;
  }
  const zoom = CAM_Z ?? 23 + 6 * (1 - ease(t / 7)) + 5 * ease((t - PLAY_END - 2) / 5) + extra;
  return { pos: new THREE.Vector3(rx + 1.8, ry + 2.6 + (zoom - 21) * 0.15, zoom), look: new THREE.Vector3(rx + 1.8, ry + 1.4, 0) };
};
const makeCam = (t: number) => {
  const c = new THREE.PerspectiveCamera(32, W / H, 0.1, 300), p = camPose(t);
  c.position.copy(p.pos); c.lookAt(p.look); c.updateMatrixWorld(); return c;
};
const toWorld = (cam: THREE.Camera, px: number, py: number, z: number) => {
  const v = new THREE.Vector3(px / (W / 2) - 1, 1 - py / (H / 2), 0.5).unproject(cam), d = v.sub(cam.position).normalize();
  return cam.position.clone().add(d.multiplyScalar((z - cam.position.z) / d.z));
};

// ── 3D 世界（只建一次）──
const M = (c: string, o: Record<string, unknown> = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, ...o });
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
function buildWorld() {
  const g = new THREE.Group(), DEPTH = 5, x0 = -40, x1 = (ROUNDS + 2) * L / 100 + 40;
  const lights = { hemi: new THREE.HemisphereLight(0xffffff, 0xe6c58f, 1.4), sun: new THREE.DirectionalLight(0xffffff, 2.2) };
  lights.sun.castShadow = true; lights.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(lights.sun.shadow.camera, { left: -25, right: 25, top: 15, bottom: -10, far: 80 });
  g.add(lights.hemi, lights.sun, lights.sun.target);
  // 跑道：每圈一整塊；迴圈＝螺旋緞帶（入口在前、出口在後，錯開 2 單位）
  for (let c = -1; c <= ROUNDS + 1; c++) {
    const o = c * L, s = ST[stageOf(c)], shp = new THREE.Shape();
    shp.moveTo(o / 100, -3);
    for (let wx = o; wx <= o + L; wx += 5) shp.lineTo(wx / 100, (LOW - (groundAt(Math.min(wx, o + L - 0.01)) as number)) / 100);
    shp.lineTo((o + L) / 100, -3); shp.closePath();
    const geo = new THREE.ExtrudeGeometry(shp, { depth: DEPTH, bevelEnabled: false }); geo.translate(0, 0, -DEPTH / 2);
    const m = new THREE.Mesh(geo, [M(s.side), M(s.deck)]); m.castShadow = m.receiveShadow = true; g.add(m);
    const copMat = M("#cfd6e4", { metalness: 0.6, roughness: 0.3, flatShading: false });
    const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, DEPTH, 10), copMat); cop.rotation.x = Math.PI / 2; cop.position.set((o + X.down[0]) / 100, (LOW - TOP) / 100, 0); g.add(cop);
    // 迴圈
    const cx = (o + LOOP_X) / 100, cy = (LOW - LOOP_CY) / 100, rr = LOOP_R / 100, BW = 2.4, N = 120, pos: number[] = [], idx: number[] = [];
    const ctr = (th: number) => [cx + rr * Math.sin(th), cy - rr * Math.cos(th), 1.1 - 2.2 * (th / (2 * Math.PI))];
    for (let i = 0; i <= N; i++) { const th = (i / N) * 2 * Math.PI, [x, y, z] = ctr(th); pos.push(x, y, z - BW / 2, x, y, z + BW / 2); if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); lg.setIndex(idx); lg.computeVertexNormals();
    const loop = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ color: s.deck, side: THREE.DoubleSide, roughness: 0.6 })); loop.castShadow = true; loop.receiveShadow = true; g.add(loop);
    for (const side of [-1, 1]) {   // 兩條邊緣管（金屬邊）
      const pts = Array.from({ length: N + 1 }, (_, i) => { const th = (i / N) * 2 * Math.PI, [x, y, z] = ctr(th); return new THREE.Vector3(x, y, z + side * BW / 2); });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.07, 6), M(s.side, { flatShading: false })); tube.castShadow = true; g.add(tube);
    }
    for (const sx of [-0.55, 0.55]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, cy * 0.9, 0.14), M("#ffffff")); leg.position.set(cx + sx * rr * 1.05, cy * 0.45, -1.6); g.add(leg); }
    // 平台護欄（後方）
    for (let i = 0; i < 6; i++) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), M(INK)); post.position.set(o / 100 + 0.3 + i * 0.9, (LOW - TOP) / 100 + 0.4, -2.2); g.add(post); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 8), M(INK)); bar.rotation.z = Math.PI / 2; bar.position.set(o / 100 + 2.6, (LOW - TOP) / 100 + 0.8, -2.2); g.add(bar);
  }
  // 海（每段一塊，各自顏色）＋沙灘
  for (let s = 0; s < 3; s++) {
    const xa = s === 0 ? x0 : CS.length ? (s * 4 * L) / 100 : 0, xb = s === 2 ? x1 : ((s + 1) * 4 * L) / 100;
    const sea = new THREE.PlaneGeometry(xb - xa, 30, Math.ceil((xb - xa) * 0.6), 18); sea.rotateX(-Math.PI / 2);
    const p = sea.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin((p.getX(i) + xa) * 0.9) * 0.12 + Math.cos(p.getZ(i) * 1.3 + p.getX(i) * 0.3) * 0.1); sea.computeVertexNormals();
    const m = new THREE.Mesh(sea, M(ST[s].sea, { roughness: 0.4 })); m.position.set((xa + xb) / 2, -0.6, 16); m.receiveShadow = true; g.add(m);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 60), M("#f0d9a8")); ground.rotation.x = -Math.PI / 2; ground.position.set((x0 + x1) / 2, -0.62, -24); ground.receiveShadow = true; g.add(ground);
  // 低矮城市（同色系淡色＋淡窗）
  const baseTex: Record<string, THREE.Texture> = {};
  const winTex = (c: string) => baseTex[c] || (baseTex[c] = canvasTex(64, 64, (x) => { x.fillStyle = c; x.fillRect(0, 0, 64, 64); x.fillStyle = "rgba(120,140,170,.28)"; for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) x.fillRect(8 + q * 30, 8 + r * 30, 18, 18); }));
  for (let i = 0, bx = x0; bx < x1; i++, bx += 0.9 + rnd(i + 11) * 0.5) {
    const s = ST[stageOf(Math.floor((bx * 100) / L))], w = 1.4 + rnd(i) * 1.6, h = 1.2 + rnd(i + 9) * 3.2, d = 1.5 + rnd(i + 3) * 1.5, col = s.city[i % 4];
    const tx = winTex(col).clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(Math.round(w * 1.2), Math.round(h * 1.2)); tx.needsUpdate = true;
    const side = new THREE.MeshStandardMaterial({ map: tx, flatShading: true, roughness: 0.85 }), roof = M(s.city[(i + 1) % 4]);
    const bm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, side, side]);
    bm.position.set(bx + rnd(i + 5) * 1.5, h / 2 - 0.6, -8 - rnd(i + 7) * 10); bm.castShadow = bm.receiveShadow = true; g.add(bm);
  }
  // 遠方高樓天際線（Downtown／Brickell，淡色、被霧吃掉一半）
  for (let i = 0, bx = x0; bx < x1; i++, bx += 4 + rnd(i + 40) * 4) {
    const s = ST[stageOf(Math.floor((bx * 100) / L))], h = 3 + rnd(i + 41) * 6, w = 2 + rnd(i + 42) * 2.5;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.5), M(s.far, { roughness: 0.5 })); tw.position.set(bx, h / 2 - 0.6, -75 - rnd(i + 43) * 10); g.add(tw);
  }
  // MIAMI 字牌：只放片頭和片尾各一塊（10/30 用戶：地名只在片頭片尾）
  const signTex = canvasTex(1100, 300, (x) => {
    const cols = ["#ff5fa2", "#2fc4ae", "#ffb347", "#5b8cff", "#a66cff"]; x.font = "900 230px Montserrat, Arial Rounded MT Bold, Arial"; x.textBaseline = "top"; let px = 20;
    "MIAMI".split("").forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(ch, px, 20); x.fillStyle = cols[i]; x.fillText(ch, px, 20); px += x.measureText(ch).width + 14; });
  });
  const signs = [13, (ROUNDS * L) / 100 + 14].map((sx) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 3.4), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, fog: false })); sg.position.set(sx, 7.6, -30); g.add(sg); return sg; });
  // 救生員小屋（沙灘上，幾座就好）
  const hutC = ["#ff7eb6", "#4fd1c5", "#ffd166", "#9b8cff"];
  for (let i = 0, hx = x0 + 12; hx < x1; i++, hx += 38) {
    const hg = new THREE.Group(), col = hutC[i % 4];
    for (const [lx, lz] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), M("#ffffff")); leg.position.set(lx, 0.6, lz); hg.add(leg); }
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), M(col)); box.position.y = 1.7; hg.add(box);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 4), M("#ffffff")); rf.position.y = 2.45; rf.rotation.y = Math.PI / 4; hg.add(rf);
    hg.position.set(hx, -0.6, 8.5); hg.traverse((o) => { o.castShadow = true; }); g.add(hg);
  }
  // 棕櫚樹（只在跑道後面）
  for (let i = 0, px = x0; px < x1; i++, px += 6.8) {
    const tg = new THREE.Group(), h = 3 + rnd(i + 20) * 1.5;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 6), M("#8a5a3c")); tr.position.y = h / 2; tg.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 4), M("#2f9e6a")); fr.position.set(Math.cos(k) * 0.8, h - 0.1, Math.sin(k) * 0.8); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); tg.add(fr); }
    tg.position.set(px, -0.6, -4.5); tg.traverse((o) => { o.castShadow = true; }); g.add(tg);
  }
  // 拖布條小飛機（邁阿密海灘的招牌；偶爾飛過）
  const plane = new THREE.Group();
  { const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.6, 4, 8), M("#ffffff")); body.rotation.z = Math.PI / 2; plane.add(body);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 3.2), M("#ff5fa2")); wing.position.set(0.1, 0.1, 0); plane.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.08), M("#ff5fa2")); tail.position.set(-1.05, 0.4, 0); plane.add(tail);
    const bTex = canvasTex(900, 160, (x) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, 900, 160); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(5, 5, 890, 150);
      x.font = "900 96px Montserrat, Arial Rounded MT Bold, Arial"; x.fillStyle = "#6a3fd8"; x.textBaseline = "middle"; x.fillText("BREATHE · FeelFul", 40, 84); });
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.05), new THREE.MeshBasicMaterial({ map: bTex, side: THREE.DoubleSide })); ban.position.set(-5.2, 0, 0); plane.add(ban);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4), M(INK)); rope.rotation.z = Math.PI / 2; rope.position.set(-1.6, 0, 0); plane.add(rope); }
  g.add(plane);
  const gliders = [plane];
  return { g, lights, gliders, signs };
}

const PLANE: [number][] = [[CS[1] + 3], [CS[5] + 3], [CS[9] + 3]]; // 每段飛過一次，10 秒
const World: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const w = useMemo(buildWorld, []);
  const p = camPose(t);
  camera.fov = 32; camera.near = 0.1; camera.far = 300; camera.updateProjectionMatrix();
  camera.position.copy(p.pos); camera.lookAt(p.look); camera.updateMatrixWorld();
  const fogC = stageColor(t, "sky1");
  if (!scene.fog) scene.fog = new THREE.Fog(fogC, 45, 140); else (scene.fog as THREE.Fog).color.set(fogC);
  w.lights.hemi.groundColor.set(stageColor(t, "hemi")); w.lights.sun.color.set(stageColor(t, "sun"));
  w.lights.sun.position.set(p.look.x - 8, 20, 14); w.lights.sun.target.position.set(p.look.x, 0, 0); w.lights.sun.target.updateMatrixWorld();
  { const fl = PLANE.find(([a]) => t >= a && t < a + 10), pl = w.gliders[0];
    pl.visible = !!fl; if (fl) { const u = (t - fl[0]) / 10; pl.position.copy(toWorld(camera, -500 + u * 2900, 210 + Math.sin(t) * 10, -24)); } }
  const sv = t < INTRO + 3 ? 1 - ease((t - INTRO) / 3) : t > PLAY_END - 4 ? ease((t - PLAY_END + 4) / 3) : 0;
  w.signs.forEach((sg) => { sg.visible = sv > 0.01; (sg.material as THREE.MeshBasicMaterial).opacity = sv; });
  return <primitive object={w.g} />;
};

// ── 2D 疊層：角色（投影到 3D 位置）＋介面 ──
const board = (ang: number, sparks: boolean) => `<g transform="rotate(${ang.toFixed(1)})">${sparks ? [0, 1, 2, 3, 4].map((i) => `<line x1="${-110 - i * 14}" y1="-6" x2="${-150 - i * 30}" y2="${-20 - (i % 3) * 16}" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/>`).join("") : ""}
  <rect x="-120" y="-34" width="240" height="22" rx="11" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/>
  <circle cx="-74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`;
const riderSVG = (t: number, cover = false) => {
  const b = breathAt(t), P = riderPose(t), x = P.x, r = { y: P.y, n: P.n, u: P.u }, ang = P.ang, f = t * 30;
  const face = cover ? "happy" : b.phase === "intro" ? (t > 11 ? "out" : "happy") : b.phase === "end" ? "happy" : b.phase;
  const pose = b.phase === "in" ? "stretch" : b.phase === "out" ? aw.tween("idle", "crouch", 0.5) : b.phase === "hold" ? (r.n === "air" ? "jump" : "crouch") : b.phase === "end" ? aw.tween("idle", "wave", ease(b.k * 3)) : "idle";
  const fill = b.phase === "in" ? 0.3 + 0.6 * ease(b.k) : b.phase === "hold" ? 1 : b.phase === "out" ? 0.9 - 0.65 * ease(b.k) : 0.5;
  let fx = "";
  if (b.phase === "out") fx += [0, 1, 2, 3].map((i) => { const u = ((t * 1.3 + i * 0.25) % 1); return `<circle cx="${-140 - u * 260}" cy="${-170 - u * 60 + Math.sin(i * 2 + t * 3) * 20}" r="${20 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (b.phase === "hold") fx += `<ellipse cx="0" cy="-150" rx="190" ry="210" fill="${COL.hold}" opacity="${(0.12 + 0.08 * Math.sin(t * 8)).toFixed(2)}"/>` +
    (r.n === "loop" || r.n === "up" ? [0, 1, 2, 3].map((i) => `<line x1="${-150 - i * 20}" y1="${-200 + i * 40}" x2="${-330 - i * 40}" y2="${-200 + i * 40}" stroke="${COL.hold}" stroke-width="9" stroke-linecap="round" opacity="${0.8 - i * 0.15}"/>`).join("") : "");
  if (b.phase === "in") fx += [0, 1, 2].map((i) => { const u = ((t * 0.9 + i * 0.33) % 1), s = 1 - u * 0.6; return `<path transform="translate(${260 - u * 230 + i * 30},${-380 + u * 200 - i * 40}) scale(${s.toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  const body = `${board(ang, false)}<g transform="rotate(${(r.n === "loop" ? ang : ang * 0.6).toFixed(1)})">${aw.awaluz7({ state: face, x: 0, y: -165, s: 0.36, f, fill, pose })}</g>`;
  return { svg: `<g transform="rotate(${r.n === "loop" ? ang.toFixed(1) : 0})">${fx}</g>` + body, x, y: r.y, n: r.n };
};

const hudSVG = (t: number, lang: Lang) => {
  const b = breathAt(t), en = lang === "en";
  const [si] = stageMix(t), st = b.phase === "intro" ? 0 : stageOf(b.c >= ROUNDS ? ROUNDS - 1 : b.c), prog = progress(t), combo = breathsDone(t);
  const score = Math.floor(Math.max(0, t - INTRO) * 40 + combo * combo * 35);
  const badge = `<rect x="40" y="36" width="420" height="70" rx="35" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <text x="250" y="81" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${INK}">FeelFul · MIAMI LOOP</text>`;
  const km = `<g transform="translate(1480,56)"><rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
    <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${b.phase in COL ? COL[b.phase] : COL.in}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${prog * 3 >= i ? INK : "#fff"}" stroke="${INK}" stroke-width="3"/>`).join("")}
    <text x="200" y="68" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="26" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${en ? "LOOP" : "第"} ${Math.min(ROUNDS, combo + (b.phase === "end" ? 0 : 1))}/${ROUNDS}${en ? "" : " 圈"} · ${en ? ST[st].en : ST[st].zh}</text></g>`;
  if (!(b.phase in COL)) return badge + (b.phase === "end" ? km : "");
  const c = COL[b.phase], r = 70, circ = 2 * Math.PI * r, remain = Math.max(1, Math.ceil(b.len - b.k * b.len - 0.001)), frac = 1 - b.k;
  const pop = Math.min(1, (t - b.s0) / 0.35), sc = 0.8 + 0.2 * ease(pop);
  const big = en ? "" : `<text x="-130" y="24" text-anchor="end" font-family="${SANS}" font-weight="900" font-size="78" fill="#fff" stroke="${c}" stroke-width="14" paint-order="stroke">${ZH[b.phase]}</text>`;
  const ring = `<g transform="translate(960,150) scale(${sc.toFixed(3)})"><circle r="${r + 16}" fill="#fff" stroke="${INK}" stroke-width="6"/><circle r="${r}" fill="none" stroke="#eee" stroke-width="16"/>
    <circle r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(circ * frac).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
    <text y="22" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="66" fill="${c}">${remain}</text>${big}
    <text x="130" y="20" font-family="${RND}" font-weight="900" font-size="${en ? 54 : 40}" letter-spacing="3" fill="#fff" stroke="${c}" stroke-width="9" paint-order="stroke">${EN[b.phase]}</text>
    ${b.phase === "hold" ? `<text y="${r + 58}" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="800" font-size="26" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">${en ? "Uncomfortable? Skip the hold." : "不舒服就跳過停氣"}</text>` : ""}</g>`;
  const trick = `<g transform="translate(60,${860 + (1 - ease(pop)) * 30})" opacity="${ease(pop).toFixed(2)}"><circle cx="60" cy="60" r="56" fill="${c}" stroke="#fff" stroke-width="7"/>
    <text x="60" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="${combo >= 10 ? 40 : 48}" fill="#fff">×${Math.max(1, combo)}</text>
    <text x="136" y="40" font-family="${RND}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${TRICK[b.phase]}</text>
    <text x="136" y="92" font-family="${RND}" font-weight="900" font-size="46" fill="#ffd84a" stroke="${INK}" stroke-width="9" paint-order="stroke">${score.toLocaleString("en")}</text>
    <text x="136" y="130" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">BREATHS: ${combo}</text></g>`;
  void si;
  return badge + km + ring + trick;
};

const airMeter = (t: number) => {   // 迴圈角度表（取代空中高度）
  const p = riderPose(t); if (p.n !== "loop") return "";
  return `<g transform="translate(1690,330)"><rect width="190" height="96" rx="20" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
    <text x="95" y="44" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="24" fill="${INK}">LOOP</text>
    <text x="95" y="82" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="40" fill="${COL.hold}">${Math.round((p.theta * 180) / Math.PI)}°</text></g>`;
};

// ── 封面（10/30 用戶：大字「跟著呼吸｜滑走壓力」；角色開心；徽章用 Awaluz7 頭像細面罩）──
const COVER_T = CS[5] + IN + OUT + HOLDS[5] * 0.62 * 0.42; // 第 2 段、迴圈快到頂（倒過來）
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["BREATHE IN SYNC", "SKATE OFF STRESS"] : ["跟著呼吸", "滑走壓力"];
  const fs1 = en ? 84 : 170, cw = en ? fs1 * 0.64 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 4 → EXHALE 8 → HOLD　×11 LOOPS" : "吸 4 → 吐 8 → 停　×11 圈　|　長吐氣";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const mi = ["#ff5fa2", "#2fc4ae", "#ffb347", "#5b8cff", "#a66cff"];
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0d2e" stop-opacity=".75"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${H}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1290,215)">
      <text x="7" y="7" font-family="${RND}" font-weight="900" font-size="150" letter-spacing="6" fill="${INK}">MIAMI</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="150" letter-spacing="6" stroke="${INK}" stroke-width="7" paint-order="stroke">${"MIAMI".split("").map((ch, i) => `<tspan fill="${mi[i]}">${ch}</tspan>`).join("")}</text>
      <text x="290" y="62" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="6" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">GIANT LOOP · EP2</text></g>
    <g transform="translate(1180,640) rotate(-2)"><rect width="690" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="345" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="1010" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="${50 + w0}" y="${1010 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.hold}"/>
      <text x="${50 + w0 + 30}" y="1010" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

// 開場三條規則卡（跟 o2 台詞對拍：平台吸 → 下坡吐 → 衝上去停）
const IntroCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t > INTRO + 0.6) return null;
  const en = lang === "en", out = 1 - ease((t - INTRO + 0.4) / 1);
  const rules = [[5.0, "in", en ? "PLATFORM → INHALE" : "平台 → 吸氣"], [6.9, "out", en ? "DOWNHILL → LONG EXHALE" : "長下坡 → 長長吐氣"], [9.2, "hold", en ? "LOOP → HOLD" : "繞迴圈 → 停住"]] as const;
  const ti = ease(t / 0.8);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: out }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", opacity: ti, transform: `translateY(${(1 - ti) * -30}px)` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 96, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>MIAMI LOOP</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${COL.out}`, paintOrder: "stroke fill", marginTop: 6 }}>{en ? "Long-Exhale Breathing Game · Skate EP2" : "長吐氣呼吸練習電玩 · 滑板 EP2"}</div>
      </div>
      {rules.map(([at, ph, txt], i) => { const u = ease((t - at) / 0.5); return (
        <div key={i} style={{ position: "absolute", left: 1180, top: 330 + i * 110, opacity: u, transform: `translateX(${(1 - u) * 60}px)` }}>
          <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: COL[ph], border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)",
            fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 38 : 46, color: "#fff" }}>{txt}</span>
        </div>); })}
    </div>
  );
};
const EndCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t < PLAY_END + 0.3) return null;
  const en = lang === "en", u = ease((t - PLAY_END - 0.3) / 0.8), score = Math.floor((PLAY_END - INTRO) * 40 + ROUNDS * ROUNDS * 35);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}>
      <div style={{ position: "absolute", top: 120, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 130, color: "#ffd84a", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{ROUNDS} {en ? "LOOPS COMPLETE!" : "圈完成！"}</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>★ {score.toLocaleString("en")} · {ROUNDS} {en ? "BREATHS" : "口呼吸"}</div>
      </div>
      <EndLogo x={W - 170} y={H - 300} size={240} o={ease((t - PLAY_END - 3) / 1)} />
    </div>
  );
};

export const Skate02: React.FC<{ lang: Lang; cover?: boolean }> = ({ lang, cover = false }) => {
  const f = useCurrentFrame(), t = cover ? COVER_T : f / FPS;
  CAM_Z = cover ? 13.5 : null;
  const cam = makeCam(t), rd = riderSVG(t, cover);
  const pr = new THREE.Vector3(rd.x / 100, (LOW - rd.y) / 100, 0).project(cam), up = new THREE.Vector3(rd.x / 100, (LOW - rd.y) / 100 + 1, 0).project(cam);
  const sx = ((pr.x + 1) / 2) * W, sy = ((1 - pr.y) / 2) * H, k = Math.abs(((up.y - pr.y) / 2) * H) / 100;
  // 字幕：目前在說的那句
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${stageColor(t, "sky0")}, ${stageColor(t, "sky1")})` }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 32, position: [0, 3, 21], near: 0.1, far: 300 }}>
        <World t={t} />
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}
        dangerouslySetInnerHTML={{ __html: `<g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${k})">${rd.svg}</g>` + (cover ? coverSVG(lang) : hudSVG(t, lang) + airMeter(t)) }} />
      {cover ? null : <IntroCard t={t} lang={lang} />}
      {cover ? null : <EndCard t={t} lang={lang} />}
      {!cover && cur ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={H - 118} w={1100} o={1} lang={lang} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="skate02" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
void SEG; void AIR_H; void TOP; void LIP; void riderX; void riderAt; void L;
