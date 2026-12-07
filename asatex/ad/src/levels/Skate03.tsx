// 呼吸滑板 EP3 碗池擺盪 Rio de Janeiro（企劃：asatex/FeelFul-呼吸滑板-EP3-碗池Rio-企劃.md）
// 從 Skate02.tsx 複製改。呼吸法＝方塊呼吸 4-4-4-4：平台吸 → 碗池邊緣停 → 衝下去擺到對面吐 → 對面邊緣停。
// 10/30 用戶規則：城市名只在片頭片尾；飛行物偶爾出現（這集＝軍艦鳥隊形，每段一次）；每支換一種障礙。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./skate03.json";
import durs from "./skate03.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import {
  AIR_H, CS, HOLD1, IN, INTRO, L, LIP, LOW, OUT, PLAY_END, ROUNDS, SEG, STAGE_START, TOP, TOTAL, X,
  breathAt, breathsDone, groundAt, progress, riderAt, riderPose, riderX, stageOf,
} from "./skate03course";

const W = 1920, H = 1080, INK = "#3b2466";
// SVG 屬性裡用單引號字型名（雙引號會把 font-family="…" 截斷，退回細明體）
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL: Record<string, string> = { in: "#2fc4ae", out: "#5b8cff", hold: "#ff9f43" };
const ZH: Record<string, string> = { in: "吸", out: "吐", hold: "停" }, EN: Record<string, string> = { in: "INHALE", out: "EXHALE", hold: "HOLD" };
const TRICK = ["STAR CATCH", "AXLE STALL", "BOWL CARVE", "ROCK TO FAKIE"];
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
export const skate03Dur = () => Math.round(TOTAL * FPS);

// ── 三段配色（晨光淡藍／午後金沙／麵包山夕陽淡紫；一段一個淡色系）──
const ST = [
  { sky: ["#8fd3ff", "#f3fbff"], deck: "#eef2f5", side: "#a9bccd", tile: "#2b7fd4", city: ["#cdeee6", "#dff4ff", "#f7fbff", "#bfe3f0"], sea: "#2fb3d6", far: "#c9dbe6", hemi: "#ffe6b8", sun: "#ffffff",
    zh: "晨光碗池", en: "Morning Bowl" },
  { sky: ["#ffc46b", "#fff1cc"], deck: "#fbf1e2", side: "#e0b47e", tile: "#e56b4e", city: ["#ffe1b3", "#fff0d6", "#fff8ec", "#f6cf95"], sea: "#3f9fc4", far: "#e8cfae", hemi: "#ffd39a", sun: "#ffd8a8",
    zh: "午後金光", en: "Golden Afternoon" },
  { sky: ["#5a3f9e", "#ff9e7a"], deck: "#f3e6ee", side: "#c58bb0", tile: "#7b5bd6", city: ["#f2c6d8", "#f8dde8", "#fcf0f5", "#e7b3cb"], sea: "#5b5aa8", far: "#b59ac8", hemi: "#8a5bb8", sun: "#ffb08a",
    zh: "麵包山夕陽", en: "Sugarloaf Sunset" },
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
const camPose = (t: number) => {   // 鏡頭跟角色前後 1.5 秒的平均位置走（碗池裡擺得快，不平均會晃）
  let sx = 0, sy = 0, n = 0;
  for (let d = -1.5; d <= 1.5001; d += 0.25) {
    const p = riderPose(Math.max(0, t + d)); sx += p.x;
    for (let q = -300; q <= 300; q += 100) { sy += (LOW - (groundAt(p.x + q) as number)) / 100; n++; }
  }
  const rx = sx / 13 / 100, ry = Math.max(0.6, sy / n);
  const zoom = CAM_Z ?? 23 + 6 * (1 - ease(t / 7)) + 5 * ease((t - PLAY_END - 2) / 5);
  return { pos: new THREE.Vector3(rx + 1.2, ry + 2.6 + (zoom - 21) * 0.15, zoom), look: new THREE.Vector3(rx + 1.2, ry + 1.2, 0) };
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
  const waveTex = canvasTex(512, 512, (x) => { x.fillStyle = "#f6f2ea"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#3b3550";
    for (let r = 0; r < 4; r++) { x.beginPath(); x.moveTo(0, r * 128); for (let px = 0; px <= 512; px += 8) x.lineTo(px, r * 128 + 40 + 34 * Math.sin((px / 512) * Math.PI * 2)); for (let px = 512; px >= 0; px -= 8) x.lineTo(px, r * 128 + 80 + 34 * Math.sin((px / 512) * Math.PI * 2)); x.closePath(); x.fill(); } });
  waveTex.wrapS = waveTex.wrapT = THREE.RepeatWrapping; waveTex.repeat.set(2, 2);
  // 跑道：平台＋碗池剖面擠出；兩邊邊緣有金屬 coping、下面一條泳池磁磚（碗池的招牌）
  for (let c = -1; c <= ROUNDS + 1; c++) {
    const o = c * L, s = ST[stageOf(Math.max(0, Math.min(ROUNDS - 1, c)))], shp = new THREE.Shape();
    shp.moveTo(o / 100, -3);
    for (let wx = o; wx <= o + L; wx += 4) shp.lineTo(wx / 100, (LOW - (groundAt(Math.min(wx, o + L - 0.01)) as number)) / 100);
    shp.lineTo((o + L) / 100, -3); shp.closePath();
    const geo = new THREE.ExtrudeGeometry(shp, { depth: DEPTH, bevelEnabled: false }); geo.translate(0, 0, -DEPTH / 2);
    const m = new THREE.Mesh(geo, [M(s.side), M(s.deck)]); m.castShadow = m.receiveShadow = true; g.add(m);
    // Copacabana 黑白波浪人行道（平台頂面）
    const wv = new THREE.Mesh(new THREE.PlaneGeometry(SEG.deck / 100 - 0.2, DEPTH), new THREE.MeshStandardMaterial({ map: waveTex, roughness: 0.9 })); wv.rotation.x = -Math.PI / 2; wv.position.set((o + SEG.deck / 2) / 100, (LOW - TOP) / 100 + 0.012, 0); wv.receiveShadow = true; g.add(wv);
    const copMat = M("#cfd6e4", { metalness: 0.6, roughness: 0.3, flatShading: false });
    for (const lx of [o + X.deck[1], o + L]) {
      const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, DEPTH, 10), copMat); cop.rotation.x = Math.PI / 2; cop.position.set(lx / 100, (LOW - TOP) / 100, 0); g.add(cop);
    }
    for (const [ua, ub] of [[0.005, 0.07], [0.93, 0.995]]) {   // 磁磚帶：貼著碗池內牆、在 coping 下面
      const pts = Array.from({ length: 12 }, (_, i) => { const u = ua + (ub - ua) * (i / 11), wx = o + X.bowl[0] + u * SEG.bowl; return new THREE.Vector3(wx / 100, (LOW - (groundAt(wx) as number)) / 100 + 0.02, DEPTH / 2 + 0.02); });
      const tl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 4), M(s.tile)); g.add(tl);
    }
    // 平台長椅（後方）
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.5), M("#8a5a3c")); bench.position.set(o / 100 + 2.2, (LOW - TOP) / 100 + 0.45, -2.0); bench.castShadow = true; g.add(bench);
    for (const bx of [-0.65, 0.65]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.4), M(INK)); lg.position.set(o / 100 + 2.2 + bx, (LOW - TOP) / 100 + 0.22, -2.0); g.add(lg); }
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
  // 遠方山：Rio 的圓頂山（淡色、被霧吃掉一半）
  for (let i = 0, bx = x0; bx < x1; i++, bx += 9 + rnd(i + 40) * 6) {
    const s = ST[stageOf(Math.floor((bx * 100) / L))], h = 5 + rnd(i + 41) * 6, r = 9 + rnd(i + 42) * 7;
    const mt = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(s.far, { roughness: 1 })); mt.scale.set(1, h / (r * 0.55), 1); mt.position.set(bx, -0.6, -85 - rnd(i + 43) * 10); g.add(mt);
  }
  // 麵包山＋纜車（第 3 段遠方，Rio 的招牌山）
  const cars: THREE.Mesh[] = [];
  for (let k = 0, sx = (STAGE_START[2] * L) / 100 + 6; sx < x1; k++, sx += 26) {
    const sugar = new THREE.Group();
    for (const [dx, sc] of [[0, 1.25], [-10, 0.75]] as const) {
      const pk = new THREE.Mesh(new THREE.SphereGeometry(3.2, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#8f7fc0", { roughness: 1 })); pk.scale.set(sc, 3.4 * sc, sc); pk.position.set(dx, -0.6, 0); sugar.add(pk);
    }
    const top = new THREE.Vector3(0, 13, 0.6), mid = new THREE.Vector3(-10, 7.6, 0.6), len = top.distanceTo(mid);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 4), M(INK)); cable.position.copy(top.clone().add(mid).multiplyScalar(0.5)); cable.rotation.z = Math.PI / 2 + Math.atan2(top.y - mid.y, top.x - mid.x); sugar.add(cable);
    const car = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.7), new THREE.MeshBasicMaterial({ color: "#ff3b6b", fog: false })); car.userData = { a: mid.clone(), b: top.clone() }; sugar.add(car); cars.push(car);
    sugar.position.set(sx, 0, -42); g.add(sugar);
  }
  // 耶穌像山（Corcovado）：遠方高峰＋山頂白色張開雙臂的像，三段都看得到
  for (let k = 0, cx = x0 + 52; cx < x1; k++, cx += 100) {
    const pk = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 9, 0, Math.PI * 2, 0, Math.PI / 2), M("#a9bdb6", { roughness: 1 })); pk.scale.set(1, 2.6, 0.8); pk.position.set(cx, -0.6, -70); g.add(pk);
    const W2 = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), st = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 0.4), W2); body.position.y = 1.1; st.add(body);
    const arms = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, 0.3), W2); arms.position.y = 1.85; st.add(arms);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), W2); head.position.y = 2.4; st.add(head);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.6), W2); base.position.y = -0.2; st.add(base);
    st.position.set(cx, 15.3, -69.5); g.add(st);
  }
  // RIO 字牌：只放片頭和片尾各一塊（10/30 用戶：地名只在片頭片尾）
  const signTex = canvasTex(1100, 300, (x) => {
    x.font = "900 250px Montserrat, Arial Rounded MT Bold, Arial"; x.textBaseline = "top"; let px = 20;
    "RIO".split("").forEach((ch) => { x.lineWidth = 18; x.strokeStyle = INK; x.strokeText(ch, px, 20); x.fillStyle = "#ffffff"; x.fillText(ch, px, 20);
      x.fillStyle = "#ffd84a"; const w = x.measureText(ch).width; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(px + w * (0.2 + k * 0.2), 128, 9, 0, Math.PI * 2); x.fill(); } px += w + 8; });
  });
  const signs = [13, (ROUNDS * L) / 100 + 14].map((sx) => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 3.4), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, fog: false })); sg.position.set(sx, 7.6, -30); g.add(sg); return sg; });
  const wire = new THREE.MeshBasicMaterial({ color: INK, transparent: true, fog: false });
  signs.forEach((sg) => { for (const d of [-7.4, 7.4]) { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 12, 0.25), wire); pole.position.set(sg.position.x + d, 3.4, -30.1); g.add(pole); (sg.userData.poles ||= []).push(pole); } });
  // 救生員小屋（沙灘上，幾座就好）
  const hutC = ["#2fc46b", "#ffd166", "#4f8fe0", "#ffffff"];
  for (let i = 0, hx = x0 + 12; hx < x0; i++, hx += 38) { // EP3：前景小屋會擋碗池，關掉
    const hg = new THREE.Group(), col = hutC[i % 4];
    for (const [lx, lz] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), M("#ffffff")); leg.position.set(lx, 0.6, lz); hg.add(leg); }
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), M(col)); box.position.y = 1.7; hg.add(box);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 4), M("#ffffff")); rf.position.y = 2.45; rf.rotation.y = Math.PI / 4; hg.add(rf);
    hg.position.set(hx, -0.6, 8.5); hg.traverse((o) => { o.castShadow = true; }); g.add(hg);
  }
  // 細高棕櫚（只在跑道後面）
  for (let i = 0, px = x0; px < x1; i++, px += 6.8) {
    const tg = new THREE.Group(), h = 6 + rnd(i + 20) * 3;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, h, 6), M("#8a5a3c")); tr.position.y = h / 2; tg.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.4, 4), M("#2f9e6a")); fr.position.set(Math.cos(k) * 0.5, h - 0.1, Math.sin(k) * 0.5); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); tg.add(fr); }
    tg.position.set(px, -0.6, -5.5); tg.traverse((o) => { o.castShadow = true; }); g.add(tg);
  }
  // 軍艦鳥隊形（Rio 海邊常見；偶爾飛過）：正對鏡頭的平面剪影，長翅膀＋剪刀尾＋紅喉囊
  const birdTex = canvasTex(512, 256, (x) => {
    x.fillStyle = "#231c33"; x.beginPath();
    x.moveTo(256, 130); x.quadraticCurveTo(200, 70, 120, 80); x.quadraticCurveTo(60, 90, 8, 150); x.quadraticCurveTo(80, 110, 150, 112); x.quadraticCurveTo(210, 116, 240, 150);
    x.lineTo(272, 150); x.quadraticCurveTo(302, 116, 362, 112); x.quadraticCurveTo(432, 110, 504, 150); x.quadraticCurveTo(452, 90, 392, 80); x.quadraticCurveTo(312, 70, 256, 130); x.fill();
    x.beginPath(); x.ellipse(256, 148, 46, 16, 0, 0, Math.PI * 2); x.fill();                   // 身體
    x.beginPath(); x.moveTo(214, 148); x.lineTo(150, 176); x.lineTo(196, 156); x.lineTo(150, 196); x.lineTo(222, 158); x.fill(); // 剪刀尾（往左）
    x.beginPath(); x.arc(304, 140, 13, 0, Math.PI * 2); x.fill(); x.fillRect(312, 138, 26, 5); // 頭＋鉤嘴
    x.fillStyle = "#ff3b4b"; x.beginPath(); x.ellipse(296, 160, 14, 11, 0, 0, Math.PI * 2); x.fill(); // 紅喉囊
  });
  const flock = new THREE.Group(), wings: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: birdTex, transparent: true, fog: false, side: THREE.DoubleSide }));
    bd.position.set(-k * 2.4, (k % 2 ? 0.9 : -0.3) + k * 0.25, 0); bd.scale.setScalar(1 - k * 0.08); flock.add(bd); wings.push(bd);
  }
  g.add(flock);
  const gliders = [flock];
  (flock.userData as any).wings = wings; (flock.userData as any).cars = cars;
  return { g, lights, gliders, signs };
}

const PLANE: [number][] = [[CS[1] + 5], [CS[5] + 5], [CS[8] + 5]]; // 每段飛過一次，10 秒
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
    pl.visible = !!fl; if (fl) { const u = (t - fl[0]) / 10; pl.position.copy(toWorld(camera, -400 + u * 2700, 230 + Math.sin(t * 0.8) * 14, -22));
      ((pl.userData as any).wings as THREE.Mesh[]).forEach((wg, i) => { wg.scale.y = (1 - i * 0.08) * (0.55 + 0.45 * Math.abs(Math.sin(t * 2.2 + i * 0.7))); }); }
    ((pl.userData as any).cars as THREE.Mesh[]).forEach((car) => { const u = 0.5 + 0.5 * Math.sin(t * 0.25); car.position.lerpVectors(car.userData.a, car.userData.b, u); car.position.y -= 0.55; }); }
  const sv = t < INTRO + 3 ? 1 - ease((t - INTRO) / 3) : t > PLAY_END - 4 ? ease((t - PLAY_END + 4) / 3) : 0;
  w.signs.forEach((sg) => { sg.visible = sv > 0.01; (sg.material as THREE.MeshBasicMaterial).opacity = sv; (sg.userData.poles as THREE.Mesh[]).forEach((pp) => { pp.visible = sg.visible; (pp.material as THREE.MeshBasicMaterial).opacity = sv; }); });
  return <primitive object={w.g} />;
};

// ── 2D 疊層：角色（投影到 3D 位置）＋介面 ──
const board = (ang: number, sparks: boolean) => `<g transform="rotate(${ang.toFixed(1)})">${sparks ? [0, 1, 2, 3, 4].map((i) => `<line x1="${-110 - i * 14}" y1="-6" x2="${-150 - i * 30}" y2="${-20 - (i % 3) * 16}" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/>`).join("") : ""}
  <rect x="-120" y="-34" width="240" height="22" rx="11" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/>
  <circle cx="-74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="74" cy="-6" r="16" fill="#fff" stroke="${INK}" stroke-width="6"/></g>`;
const riderSVG = (t: number, cover = false) => {
  const b = breathAt(t), P = riderPose(t), x = P.x, r = { y: P.y, n: P.n, u: P.u }, ang = P.ang, f = t * 30;
  const face = cover ? "happy" : b.phase === "intro" ? (t > 11 ? "out" : "happy") : b.phase === "end" ? "happy" : b.phase;
  const pose = b.phase === "in" ? "stretch" : b.phase === "out" ? aw.tween("idle", "crouch", 0.5 + 0.5 * Math.sin(Math.PI * b.k)) : b.phase === "hold" ? (b.side === 3 && b.k < 0.3 ? "jump" : "crouch") : b.phase === "end" ? aw.tween("idle", "wave", ease(b.k * 3)) : "idle";
  const fill = b.phase === "in" ? 0.3 + 0.6 * ease(b.k) : b.phase === "hold" ? (b.side === 1 ? 1 : 0.25) : b.phase === "out" ? 0.9 - 0.65 * ease(b.k) : 0.5;
  let fx = "";
  if (b.phase === "out") fx += [0, 1, 2, 3].map((i) => { const u = ((t * 1.3 + i * 0.25) % 1); return `<circle cx="${-140 - u * 260}" cy="${-170 - u * 60 + Math.sin(i * 2 + t * 3) * 20}" r="${20 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="4" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (b.phase === "hold") fx += `<ellipse cx="0" cy="-150" rx="190" ry="210" fill="${COL.hold}" opacity="${(0.12 + 0.08 * Math.sin(t * 8)).toFixed(2)}"/>`;
  if (b.phase === "in") fx += [0, 1, 2].map((i) => { const u = ((t * 0.9 + i * 0.33) % 1), s = 1 - u * 0.6; return `<path transform="translate(${260 - u * 230 + i * 30},${-380 + u * 200 - i * 40}) scale(${s.toFixed(2)})" d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  const body = `${board(ang, false)}<g transform="rotate(${(ang * 0.6).toFixed(1)})">${aw.awaluz7({ state: face, x: 0, y: -165, s: 0.36, f, fill, pose })}</g>`;
  return { svg: fx + body, x, y: r.y, n: r.n };
};

const hudSVG = (t: number, lang: Lang) => {
  const b = breathAt(t), en = lang === "en";
  const [si] = stageMix(t), st = b.phase === "intro" ? 0 : stageOf(b.c >= ROUNDS ? ROUNDS - 1 : b.c), prog = progress(t), combo = breathsDone(t);
  const score = Math.floor(Math.max(0, t - INTRO) * 40 + combo * combo * 35);
  const badge = `<rect x="40" y="36" width="420" height="70" rx="35" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    <text x="250" y="81" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="26" fill="${INK}">FeelFul · BOX BREATHING</text>`;
  const km = `<g transform="translate(1480,56)"><rect width="400" height="30" rx="15" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="4"/>
    <rect x="4" y="4" width="${(392 * prog).toFixed(0)}" height="22" rx="11" fill="${b.phase in COL ? COL[b.phase] : COL.in}"/>
    ${[0, 1, 2].map((i) => `<circle cx="${(i + 0.5) * 133}" cy="15" r="9" fill="${prog * 3 >= i ? INK : "#fff"}" stroke="${INK}" stroke-width="3"/>`).join("")}
    <text x="200" y="68" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="26" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${en ? "BOX" : "第"} ${Math.min(ROUNDS, combo + (b.phase === "end" ? 0 : 1))}/${ROUNDS}${en ? "" : " 個方塊"} · ${en ? ST[st].en : ST[st].zh}</text></g>`;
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
    <text x="136" y="40" font-family="${RND}" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${TRICK[b.side] || ""}</text>
    <text x="136" y="92" font-family="${RND}" font-weight="900" font-size="46" fill="#ffd84a" stroke="${INK}" stroke-width="9" paint-order="stroke">${score.toLocaleString("en")}</text>
    <text x="136" y="130" font-family="${RND}" font-weight="800" font-size="24" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">BREATHS: ${combo}</text></g>`;
  void si;
  return badge + km + ring + trick;
};

const airMeter = (t: number) => {   // 方塊呼吸計：一個點沿著方塊四邊走（上＝吸、右＝停、下＝吐、左＝停）
  const b = breathAt(t); if (b.side < 0) return "";
  const S = 150, cs = [[0, 0], [S, 0], [S, S], [0, S]], cols = [COL.in, COL.hold, COL.out, COL.hold], lab = ["IN", "HOLD", "OUT", "HOLD"];
  const sides = cs.map(([x1, y1], i) => { const [x2, y2] = cs[(i + 1) % 4], on = i === b.side, done = i < b.side;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on || done ? cols[i] : "#e6e0f0"}" stroke-width="${on ? 16 : 12}" stroke-linecap="round" opacity="${done ? 0.55 : 1}"/>`; }).join("");
  const [ax, ay] = cs[b.side], [bx, by] = cs[(b.side + 1) % 4], px = ax + (bx - ax) * b.k, py = ay + (by - ay) * b.k;
  return `<g transform="translate(1680,190)"><rect x="-30" y="-30" width="${S + 60}" height="${S + 100}" rx="24" fill="#fff" opacity=".92" stroke="${INK}" stroke-width="5"/>
    ${sides}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="17" fill="#fff" stroke="${cols[b.side]}" stroke-width="8"/>
    <text x="${S / 2}" y="${S / 2 + 14}" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="38" fill="${cols[b.side]}">${lab[b.side]}</text>
    <text x="${S / 2}" y="${S + 52}" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="24" fill="${INK}">BOX 4·4·4·4</text></g>`;
};

// ── 封面（10/30 用戶定大字「節奏呼吸｜放鬆情緒」；角色開心；徽章用 Awaluz7 頭像細面罩）──
const COVER_T = CS[4] + IN + HOLD1 + OUT * 0.16; // 第 2 段、剛從邊緣衝下碗池牆面
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["BREATHE IN RHYTHM", "RELAX YOUR MIND"] : ["節奏呼吸", "放鬆情緒"];
  const fs1 = en ? 72 : 160, cw = en ? fs1 * 0.74 : fs1, w0 = big[0].length * cw + 40, w1 = big[1].length * cw + 60;
  const ev = en ? "BOX BREATHING 4 · 4 · 4 · 4　×10" : "吸 4 → 停 4 → 吐 4 → 停 4　|　方塊呼吸";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  void 0;
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0d2e" stop-opacity=".75"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${H}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1420,225)">
      <text x="7" y="7" font-family="${RND}" font-weight="900" font-size="170" letter-spacing="8" fill="${INK}">RIO</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="170" letter-spacing="8" stroke="${INK}" stroke-width="7" paint-order="stroke">${"RIO".split("").map((ch, i) => `<tspan fill="${["#2fc46b", "#ffd166", "#4f8fe0"][i]}">${ch}</tspan>`).join("")}</text>
      <text x="170" y="62" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="6" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">BEACH BOWL · EP3</text></g>
    <g transform="translate(1180,640) rotate(-2)"><rect width="690" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="345" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="1010" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="${50 + w0}" y="${1010 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.hold}"/>
      <text x="${50 + w0 + 30}" y="1010" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

// 開場四條規則卡（跟 o2 台詞對拍：平台吸 → 邊緣停 → 衝下吐 → 對面停）
const IntroCard: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  if (t > INTRO + 0.6) return null;
  const en = lang === "en", out = 1 - ease((t - INTRO + 0.4) / 1);
  const rules = [[5.6, "in", en ? "① PLATFORM → INHALE 4" : "① 平台 → 吸 4"], [7.0, "hold", en ? "② EDGE → HOLD 4" : "② 站上邊緣 → 停 4"], [8.6, "out", en ? "③ DROP IN → EXHALE 4" : "③ 衝下碗池 → 吐 4"], [10.2, "hold", en ? "④ FAR EDGE → HOLD 4" : "④ 對面邊緣 → 停 4"]] as const;
  const ti = ease(t / 0.8);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: out }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", opacity: ti, transform: `translateY(${(1 - ti) * -30}px)` }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 96, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>RIO BOWL</div>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${COL.out}`, paintOrder: "stroke fill", marginTop: 6 }}>{en ? "Box Breathing Game · Skate EP3" : "方塊呼吸練習電玩 · 滑板 EP3"}</div>
      </div>
      {rules.map(([at, ph, txt], i) => { const u = ease((t - at) / 0.5); return (
        <div key={i} style={{ position: "absolute", left: 1180, top: 300 + i * 100, opacity: u, transform: `translateX(${(1 - u) * 60}px)` }}>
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
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 130, color: "#ffd84a", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{ROUNDS} {en ? "BOXES COMPLETE!" : "個方塊完成！"}</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>★ {score.toLocaleString("en")} · {ROUNDS} {en ? "BREATHS" : "口呼吸"}</div>
      </div>
      <EndLogo x={W - 170} y={H - 300} size={240} o={ease((t - PLAY_END - 3) / 1)} />
    </div>
  );
};

export const Skate03: React.FC<{ lang: Lang; cover?: boolean }> = ({ lang, cover = false }) => {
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
      {!cover && Object.keys(DURS).length ? <VoTrack id="skate03" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
void SEG; void AIR_H; void LIP; void riderX; void riderAt; void OUT; void IN;
