// 滑板長征 Iquique 5K（企劃：asatex/FeelFul-滑板長征-3分鐘長片-企劃.md）
// 2.5D（用戶 10/30 定案）：3D 低多邊形地形（Three.js）＋ 2D Awaluz7（固定 IP，awaluz7.gen.js）＋ 2D 介面。
// 角色位置由呼吸時間決定（skate01course.ts）：平台＝吸、往下滑＝吐、衝上去飛＝停。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./skate01.json";
import durs from "./skate01.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import {
  AIR_H, CS, INTRO, L, LIP, LOW, MID, PLAY_END, RAIL_LIFT, ROUNDS, SEG, TOP, TOTAL, X,
  angAt, breathAt, breathsDone, groundAt, progress, riderAt, riderX, stageOf,
} from "./skate01course";

const W = 1920, H = 1080, INK = "#3b2466";
// SVG 屬性裡用單引號字型名（雙引號會把 font-family="…" 截斷，退回細明體）
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL: Record<string, string> = { in: "#2fc4ae", out: "#5b8cff", hold: "#ff9f43" };
const ZH: Record<string, string> = { in: "吸", out: "吐", hold: "停" }, EN: Record<string, string> = { in: "INHALE", out: "EXHALE", hold: "HOLD" };
const TRICK: Record<string, string> = { in: "STAR CATCH", out: "BUBBLE GRIND", hold: "OCTO AIR" };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
export const skate01Dur = () => Math.round(TOTAL * FPS);

// ── 三段配色（港口淡藍白／Cavancha 淡沙杏／夕陽淡紫；10/30 用戶嫌雜後的版本）──
const ST = [
  { sky: ["#8fd3ff", "#e4f5ff"], deck: "#ece6f6", side: "#b9a6e6", city: ["#dfeefa", "#c9e2f5", "#f4f8fb", "#b9d6ee"], sea: "#3fa9d6", dune: "#e9c58f", hemi: "#e6c58f", sun: "#ffffff",
    zh: "港口木棧道", en: "Harbor Boardwalk" },
  { sky: ["#5fc8ff", "#d8fbff"], deck: "#f3e3c4", side: "#d9b47a", city: ["#fbe8d0", "#f6dcc0", "#fff6ea", "#f0d2b0"], sea: "#2bb3c9", dune: "#e6bd84", hemi: "#e6c58f", sun: "#ffffff",
    zh: "Cavancha 海灘", en: "Cavancha Beach" },
  { sky: ["#ff8a7a", "#ffd59e"], deck: "#efd9f2", side: "#a77fc9", city: ["#e6d9f2", "#d8c6ec", "#f1e9f8", "#cdb8e3"], sea: "#c76b98", dune: "#d99a6c", hemi: "#b57ad8", sun: "#ffc49a",
    zh: "Cerro Dragón 夕陽", en: "Cerro Dragón Sunset" },
];
const mixHex = (a: string, b: string, u: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
/** 換段時 4 秒漸變：回傳 [段 i, 段 j, 混合比] */
const stageMix = (t: number): [number, number, number] => {
  const b4 = CS[4], b8 = CS[8], d = 4;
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
const camPose = (t: number) => {
  const x = riderX(t);
  let s = 0, n = 0; for (let d = -350; d <= 150; d += 50) { s += (LOW - riderAt(x + d).y) / 100; n++; }
  const ry = s / n, rx = x / 100;
  const zoom = 21 + 6 * (1 - ease(t / 7)) + 5 * ease((t - PLAY_END - 2) / 5);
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
  // 跑道：每圈一段（平台 → 四分之一坡頂），空中段留空
  for (let c = -1; c <= ROUNDS + 1; c++) {
    const o = c * L, s = ST[stageOf(c)], shp = new THREE.Shape();
    shp.moveTo(o / 100, -3);
    for (let wx = o; wx < o + X.qp[1]; wx += 5) shp.lineTo(wx / 100, (LOW - (groundAt(wx) as number)) / 100);
    shp.lineTo((o + X.qp[1]) / 100, (LOW - LIP) / 100); shp.lineTo((o + X.qp[1]) / 100, -3); shp.closePath();
    const geo = new THREE.ExtrudeGeometry(shp, { depth: DEPTH, bevelEnabled: false }); geo.translate(0, 0, -DEPTH / 2);
    const m = new THREE.Mesh(geo, [M(s.side), M(s.deck)]); m.castShadow = m.receiveShadow = true; g.add(m);
    const copMat = M("#cfd6e4", { metalness: 0.6, roughness: 0.3, flatShading: false });
    for (const [cx, cy] of [[o + X.drop[0], TOP], [o + X.qp[1], LIP]]) {
      const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, DEPTH, 10), copMat); cop.rotation.x = Math.PI / 2; cop.position.set(cx / 100, (LOW - cy) / 100, 0); g.add(cop);
    }
    // 扶手＋支柱
    const lift = RAIL_LIFT / 100 - 0.12, a = new THREE.Vector3((o + X.rail[0]) / 100, (LOW - MID) / 100 + lift, 0.6), b = new THREE.Vector3((o + X.rail[1]) / 100, lift, 0.6);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, a.distanceTo(b), 10), M("#f2c84b", { metalness: 0.4, flatShading: false }));
    rail.position.copy(a.clone().add(b).multiplyScalar(0.5)); rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); rail.castShadow = true; g.add(rail);
    for (let i = 0; i <= 4; i++) { const p = a.clone().lerp(b, i / 4), post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, lift + 0.1, 8), M(INK)); post.position.set(p.x, p.y - (lift + 0.1) / 2, 0.6); g.add(post); }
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
  // 沙丘山壁（Cerro Dragón）：每段一塊顏色
  for (let s = 0; s < 3; s++) {
    const xa = s === 0 ? x0 : (s * 4 * L) / 100, xb = s === 2 ? x1 : ((s + 1) * 4 * L) / 100, wdt = xb - xa + 2;
    const dune = new THREE.PlaneGeometry(wdt, 40, Math.ceil(wdt * 0.4), 20);
    const p = dune.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (xa + xb) / 2, y = p.getY(i); p.setZ(i, Math.max(0, (y + 20) / 40) * (6 + 5 * Math.sin(x / 7) + 3 * Math.sin(x / 2.3))); }
    dune.computeVertexNormals();
    const m = new THREE.Mesh(dune, M(ST[s].dune)); m.rotation.x = -Math.PI / 2.15; m.position.set((xa + xb) / 2, -1, -75); m.receiveShadow = true; g.add(m);
  }
  // IQUIQUE 字牌（立在沙丘前，每 80 單位一塊）
  const signTex = canvasTex(1400, 300, (x) => {
    const cols = ["#ff5f6d", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff5fa2", "#ffd84a"]; x.font = "900 230px Montserrat, Arial Rounded MT Bold, Arial"; x.textBaseline = "top"; let px = 20;
    "IQUIQUE".split("").forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(ch, px, 20); x.fillStyle = cols[i]; x.fillText(ch, px, 20); px += x.measureText(ch).width + 14; });
  });
  for (let sx = 34; sx < x1; sx += 170) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.4), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, fog: false })); sg.position.set(sx, 4.6, -40); g.add(sg); }
  // 港口地標：鐘樓＋燈塔
  { const ct = new THREE.Group(), Wm = M("#fdfbf5");
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4, 1.4), Wm); b1.position.y = 2; ct.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 1.0), Wm); b2.position.y = 4.8; ct.add(b2);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.4, 4), M("#7aa6d9")); roof.position.y = 6.3; roof.rotation.y = Math.PI / 4; ct.add(roof);
    const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20), M("#ffffff", { flatShading: false })); clk.rotation.x = Math.PI / 2; clk.position.set(0, 4.9, 0.52); ct.add(clk);
    ct.position.set(26, -0.6, -13); ct.traverse((o) => { o.castShadow = true; }); g.add(ct);
    const lh = new THREE.Group();
    for (let k = 0; k < 4; k++) { const sgm = new THREE.Mesh(new THREE.CylinderGeometry(0.47 - k * 0.08, 0.55 - k * 0.08, 1.2, 10), M(k % 2 ? "#e94f4f" : "#ffffff")); sgm.position.y = 0.6 + k * 1.2; lh.add(sgm); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 10), new THREE.MeshBasicMaterial({ color: "#ffe98a" })); lamp.position.y = 5.1; lh.add(lamp);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 10), M("#e94f4f")); cap.position.y = 5.7; lh.add(cap);
    lh.position.set(58, -0.6, -6); lh.traverse((o) => { o.castShadow = true; }); g.add(lh); }
  // 棕櫚樹（只在跑道後面）
  for (let i = 0, px = x0; px < x1; i++, px += 6.8) {
    const tg = new THREE.Group(), h = 3 + rnd(i + 20) * 1.5;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 6), M("#8a5a3c")); tr.position.y = h / 2; tg.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 4), M("#2f9e6a")); fr.position.set(Math.cos(k) * 0.8, h - 0.1, Math.sin(k) * 0.8); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); tg.add(fr); }
    tg.position.set(px, -0.6, -4.5); tg.traverse((o) => { o.castShadow = true; }); g.add(tg);
  }
  // 滑翔傘（大中小，固定在畫面左上；位置每格由鏡頭反推）
  const gliders = (["#ff5f6d", "#ffd84a", "#2fc4ae"] as const).map((c) => {
    const pg = new THREE.Group(), wing = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2.4), M(c, { side: THREE.DoubleSide }));
    wing.scale.set(2.2, 0.55, 0.8); pg.add(wing);
    const pil = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), M(INK)); pil.position.y = -2.4; pg.add(pil);
    for (const sx of [-1.6, 1.6]) { const a = new THREE.Vector3(sx, 0.1, 0), b = new THREE.Vector3(0, -2.4, 0), ln = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, a.distanceTo(b), 4), M(INK)); ln.position.copy(a.clone().add(b).multiplyScalar(0.5)); ln.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); pg.add(ln); }
    pg.rotation.z = -0.12; g.add(pg); return pg;
  });
  return { g, lights, gliders };
}

const GLIDE: [number, number, number, number][] = [[420, 330, -4, 1.25], [190, 250, -16, 1.0], [600, 190, -30, 0.9]];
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
  w.gliders.forEach((pg, i) => { const [px, py, z, k] = GLIDE[i]; pg.scale.setScalar(k); pg.position.copy(toWorld(camera, px + Math.sin(t * 0.3 + i) * 12, py + Math.sin(t * 0.5 + i * 2) * 8, z)); });
  return <primitive object={w.g} />;
};

// ── 2D 疊層：角色（投影到 3D 位置）＋介面 ──
const board = (ang: number, sparks: boolean) => `<g transform="rotate(${ang.toFixed(1)})">${sparks ? [0, 1, 2, 3, 4].map((i) => `<line x1="${-110 - i * 14}" y1="-6" x2="${-150 - i * 30}" y2="${-20 - (i % 3) * 16}" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/>`).join("") : ""}
  <rect x="-120" y="-34" width="240" height="22" rx="11" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/>
  <circle cx="-74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`;
const riderSVG = (t: number) => {
  const b = breathAt(t), x = riderX(t), r = riderAt(x), ang = angAt(x), f = t * 30;
  const face = b.phase === "intro" ? (t > 11 ? "out" : "happy") : b.phase === "end" ? "happy" : b.phase;
  const pose = b.phase === "in" ? "stretch" : b.phase === "out" ? aw.tween("idle", "crouch", 0.5) : b.phase === "hold" ? (r.n === "air" ? "jump" : "crouch") : b.phase === "end" ? aw.tween("idle", "wave", ease(b.k * 3)) : "idle";
  const fill = b.phase === "in" ? 0.3 + 0.6 * ease(b.k) : b.phase === "hold" ? 1 : b.phase === "out" ? 0.9 - 0.65 * ease(b.k) : 0.5;
  let fx = "";
  if (b.phase === "out") fx += [0, 1, 2, 3].map((i) => { const u = ((t * 1.3 + i * 0.25) % 1); return `<circle cx="${-140 - u * 260}" cy="${-170 - u * 60 + Math.sin(i * 2 + t * 3) * 20}" r="${20 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (b.phase === "hold") fx += `<ellipse cx="0" cy="-150" rx="190" ry="210" fill="${COL.hold}" opacity="${(0.12 + 0.08 * Math.sin(t * 8)).toFixed(2)}"/>` +
    (r.n === "air" || r.n === "qp" ? [0, 1, 2, 3].map((i) => `<line x1="${-150 - i * 20}" y1="${-200 + i * 40}" x2="${-330 - i * 40}" y2="${-200 + i * 40}" stroke="${COL.hold}" stroke-width="9" stroke-linecap="round" opacity="${0.8 - i * 0.15}"/>`).join("") : "");
  if (b.phase === "in") fx += [0, 1, 2].map((i) => { const u = ((t * 0.9 + i * 0.33) % 1), s = 1 - u * 0.6; return `<path transform="translate(${260 - u * 230 + i * 30},${-380 + u * 200 - i * 40}) scale(${s.toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  const body = `${board(ang, b.phase === "out" && r.n === "rail")}<g transform="rotate(${(ang * 0.6).toFixed(1)})">${aw.awaluz7({ state: face, x: 0, y: -165, s: 0.36, f, fill, pose })}</g>`;
  return { svg: fx + `<g transform="rotate(${r.n === "air" ? -18 * Math.sin(Math.PI * r.u) : 0})">${body}</g>`, x, y: r.y, n: r.n };
};

const hudSVG = (t: number, lang: Lang) => {
  const b = breathAt(t), en = lang === "en";
  const [si] = stageMix(t), st = b.phase === "intro" ? 0 : stageOf(b.c >= ROUNDS ? ROUNDS - 1 : b.c), prog = progress(t), combo = breathsDone(t);
  const score = Math.floor(Math.max(0, t - INTRO) * 40 + combo * combo * 35);
  const badge = `<rect x="40" y="36" width="330" height="70" rx="35" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <text x="205" y="83" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="27" fill="${INK}">FeelFul · IQUIQUE 5K</text>`;
  const km = `<g transform="translate(1480,56)"><rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
    <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${b.phase in COL ? COL[b.phase] : COL.in}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${prog * 3 >= i ? INK : "#fff"}" stroke="${INK}" stroke-width="3"/>`).join("")}
    <text x="200" y="68" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="26" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${(prog * 5).toFixed(1)} / 5 km · ${en ? ST[st].en : ST[st].zh}</text></g>`;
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

const airMeter = (t: number) => {
  const r = riderAt(riderX(t)); if (r.n !== "air") return "";
  const m = Math.max(0, (LIP - r.y) / 100 + 0.6);
  return `<g transform="translate(1690,330)"><rect width="190" height="96" rx="20" fill="#fff" opacity=".9" stroke="${INK}" stroke-width="5"/>
    <text x="95" y="44" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="24" fill="${INK}">AIR</text>
    <text x="95" y="82" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="40" fill="${COL.hold}">${m.toFixed(1)} m</text></g>`;
};

// 開場三條規則卡（跟 o2 台詞對拍：平台吸 → 下坡吐 → 衝上去停）
const IntroCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t > INTRO + 0.6) return null;
  const en = lang === "en", out = 1 - ease((t - INTRO + 0.4) / 1);
  const rules = [[5.0, "in", en ? "PLATFORM → INHALE" : "平台 → 吸氣"], [6.9, "out", en ? "DOWNHILL → EXHALE" : "往下滑 → 吐氣"], [8.9, "hold", en ? "UP & AIR → HOLD" : "衝上去 → 停住"]] as const;
  const ti = ease(t / 0.8);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: out }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", opacity: ti, transform: `translateY(${(1 - ti) * -30}px)` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 96, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>IQUIQUE 5K</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${COL.out}`, paintOrder: "stroke fill", marginTop: 6 }}>{en ? "3-Min Breathing Game · Skate" : "3 分鐘呼吸練習電玩 · 滑板"}</div>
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
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 130, color: "#ffd84a", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>5 KM {en ? "COMPLETE!" : "完成！"}</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>★ {score.toLocaleString("en")} · {ROUNDS} {en ? "BREATHS" : "口呼吸"}</div>
      </div>
      <EndLogo x={W - 170} y={H - 300} size={240} o={ease((t - PLAY_END - 3) / 1)} />
    </div>
  );
};

export const Skate01: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = makeCam(t), rd = riderSVG(t);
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
        dangerouslySetInnerHTML={{ __html: `<g transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${k.toFixed(3)})">${rd.svg}</g>` + hudSVG(t, lang) + airMeter(t) }} />
      <IntroCard t={t} lang={lang} />
      <EndCard t={t} lang={lang} />
      {cur ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={H - 118} w={1100} o={1} lang={lang} /> : null}
      <VoTrack id="skate01" ver="long" v={V} lang={lang} lines={LINES} />
    </AbsoluteFill>
  );
};
void SEG; void AIR_H;
