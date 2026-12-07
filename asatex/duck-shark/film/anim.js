// ── 章魚救援隊 4 分鐘版動畫（2026-10-26）──
// 用法：anim.html?ar=16x9|9x16&t=秒（抽查）或 &render=1（整支輸出到 frame_server）
// 時間軸、台詞來自 timeline.json（由 lines.py＋vo/meta.json 產生）
/* 註解一律用區塊註解，避免行內註解吃掉程式（duo-domino 踩過三次）*/
const Q = new URLSearchParams(location.search);
const PORTRAIT = (Q.get('ar') || '9x16') === '9x16';
const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080, FPS = 30;
const TL = await (await fetch('timeline.json')).json();
const T_END = TL.T_END;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eseg = (t, a, b) => ease(seg(t, a, b));
const backOut = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xdff3ff, 0x1a3a66, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(6, 14, 10); scene.add(sun);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const o = out.getContext('2d');
const camera = new THREE.PerspectiveCamera(PORTRAIT ? 50 : 40, W / H, 0.1, 300);

const grad = (stops) => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512); stops.forEach(([p, col]) => g.addColorStop(p, col)); x.fillStyle = g; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const BG = { sky: grad([[0, '#6cc4ff'], [0.5, '#bfe8ff'], [1, '#bfe8ff']]), under: grad([[0, '#2f8fd0'], [0.45, '#0f4f8f'], [1, '#06204a']]), sunset: grad([[0, '#3b2a6e'], [0.35, '#c56a9a'], [0.5, '#ffb07a'], [1, '#ffb07a']]) };
const FOG = new THREE.FogExp2(0x0c3f78, 0.045);

/* ── 道具 ── */
function rrS(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function rbox(w, h, d, mat, r = 0.08) { const b = Math.min(r, d / 2 - 0.005); const g = new THREE.ExtrudeGeometry(rrS(w - 2 * b, h - 2 * b, Math.min(r, (Math.min(w, h) - 2 * b) / 2 - 0.001)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(g, mat); }
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const put = (parent, o, x, y, z, s = 1, ry = 0, rz = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; o.rotation.z = rz; parent.add(o); return o; };
const basic = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });

function duckModel(mood = 'panic', skate = true) {
  const g = new THREE.Group(), k = new THREE.Group(); k.scale.setScalar(0.82); g.add(k);
  const blue = new THREE.MeshStandardMaterial({ color: 0x8fd3ea, roughness: 0.45 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.45 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffc21f, roughness: 0.5 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1d1f24, roughness: 0.5, metalness: 0.2 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.3, metalness: 0.7 });
  const servo = (x, y, z) => k.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 24), silver), x, y, z, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) {
    k.add(at(rbox(0.5, 0.26, 0.8, orange, 0.1), s * 0.36, -1.3, 0.18));
    k.add(at(rbox(0.52, 0.09, 0.82, yellow, 0.04), s * 0.36, -1.47, 0.18));
    if (skate) for (const z of [-0.1, 0.46]) k.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18), black), s * 0.36, -1.6, z, 0, 0, Math.PI / 2));
    k.add(at(rbox(0.3, 0.6, 0.34, black, 0.06), s * 0.36, -0.9, 0.02)); servo(s * 0.36, -0.58, 0.02);
    k.add(at(rbox(0.3, 0.5, 0.34, black, 0.06), s * 0.36, -0.3, -0.02)); servo(s * 0.36, -0.05, 0.0);
    const tri = new THREE.Shape(); tri.moveTo(-0.35, 0.25); tri.lineTo(0.3, 0.2); tri.lineTo(0.05, -0.45); tri.closePath();
    k.add(at(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 3 }), blue), s * 0.52, -0.25, 0.0, 0, Math.PI / 2, 0));
  }
  k.add(at(rbox(0.95, 0.55, 0.8, blue, 0.18), 0, 0.22, -0.08));
  [[0, 0.62, 0.12], [0, 0.98, 0.24], [0, 1.32, 0.36]].forEach(([x, y, z], i) => { k.add(at(rbox(0.24, 0.34, 0.26, black, 0.05), x, y, z, -0.25)); if (i < 2) servo(0, y + 0.18, z + 0.05); });
  const head = new THREE.Group(); head.position.set(0, 1.72, 0.55); head.rotation.x = mood === 'panic' ? -0.35 : 0.22; k.add(head);
  head.add(at(rbox(0.8, 0.62, 1.05, silver, 0.2), 0, 0, 0)); head.add(at(rbox(0.86, 0.32, 1.12, blue, 0.15), 0, 0.2, -0.02));
  for (const s of [-1, 1]) {
    head.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.075, 14, 32), orange), s * 0.42, -0.02, 0.18, 0, Math.PI / 2, 0));
    head.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24), black), s * 0.43, -0.02, 0.18, 0, 0, Math.PI / 2));
    head.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic(0xffffff)), s * 0.47, 0.03, 0.22));
    if (mood === 'happy') head.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 16, Math.PI), basic(0x7dffb0)), s * 0.475, 0.0, 0.18, 0, s * Math.PI / 2, 0));
  }
  head.add(at(rbox(0.88, 0.1, 0.55, orange, 0.04), 0, -0.34, 0.5));
  head.add(at(rbox(0.84, 0.09, 0.5, yellow, 0.04), 0, mood === 'panic' ? -0.55 : -0.44, 0.45, mood === 'panic' ? 0.35 : 0));
  return g;
}
function skateModel() {
  const g = new THREE.Group();
  g.add(at(rbox(0.5, 0.26, 0.8, new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.45 }), 0.1), 0, 0, 0));
  g.add(at(rbox(0.52, 0.09, 0.82, new THREE.MeshStandardMaterial({ color: 0xffc21f }), 0.04), 0, -0.17, 0));
  for (const z of [-0.25, 0.25]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18), new THREE.MeshStandardMaterial({ color: 0x1d1f24 })), 0, -0.3, z, 0, 0, Math.PI / 2));
  return g;
}
function sharkModel(open = 0.8, wink = false) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x3c9be0, roughness: 0.35 });
  const belly = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.4 });
  const pts = [[-3.0, 0.15, 0], [-1.8, 0.1, 0], [-0.3, 0.05, 0], [1.1, 0.0, 0], [2.1, -0.05, 0]].map(p => V(...p));
  g.add(new THREE.Mesh(sweep(pts, u => 0.18 + 1.15 * Math.pow(Math.sin(Math.PI * Math.min(0.999, u * 0.88 + 0.06)), 0.7), 60, 28).geo, skin));
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), belly); bel.scale.set(1.75, 0.78, 1.12); bel.position.set(0.85, -0.42, 0); g.add(bel);
  const fin = (x, y, z, sx, rz, rx = 0) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 16), skin); m.scale.set(sx, 1, 0.3); g.add(at(m, x, y, z, rx, 0, rz)); };
  fin(-0.4, 1.35, 0, 1, 0.45); fin(-3.35, 0.75, 0, 0.9, 0.75); fin(-3.25, -0.45, 0, 0.65, 2.4); fin(0.5, -0.8, 1.0, 0.8, 2.2, -0.8); fin(0.5, -0.8, -1.0, 0.8, 2.2, 0.8);
  for (let i = 0; i < 3; i++) for (const z of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), new THREE.MeshStandardMaterial({ color: 0x2a6ea6 })), 0.25 - i * 0.18, 0.0, z * 1.02, 0, 0, 0.15));
  for (const z of [-1, 1]) {
    if (wink && z === -1) {
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20), skin), 1.45, 0.55, -0.62));
      g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20, Math.PI), basic(0x14161c)), 1.6, 0.48, -0.98, 0, Math.PI - 0.5, Math.PI));
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), basic(0xff8fb0, 0.6)), 1.75, 0.05, -1.0)); continue;
    }
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 })), 1.45, 0.55, z * 0.62));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16), new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.1, metalness: 0.2 })), 1.68, 0.55, z * 0.8));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), basic(0xffffff)), 1.86, 0.66, z * 0.92));
  }
  const mouth = new THREE.Group(); mouth.position.set(1.95, -0.32, 0); g.add(mouth);
  const inside = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 18), new THREE.MeshStandardMaterial({ color: 0x9e1d3a, roughness: 0.6 })); inside.scale.set(0.55, 0.2 + open * 0.55, 1.05); mouth.add(inside);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshStandardMaterial({ color: 0xff7d8f, roughness: 0.6 })); tongue.scale.set(0.8, 0.35, 1.3); tongue.position.set(0.12, -0.12 - open * 0.15, 0); mouth.add(tongue);
  const tooth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  for (let i = -4; i <= 4; i++) for (const up of [1, -1]) { const a = i / 4 * 1.05, t = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 10), tooth); t.position.set(0.18 + Math.cos(a) * 0.1, up * (0.08 + open * 0.26) - (up > 0 ? 0 : Math.abs(i) * 0.012), Math.sin(a) * 0.6); t.rotation.z = up > 0 ? Math.PI : 0; mouth.add(t); }
  return g;
}
function coreModel(r, inflow = 0) {
  const g = new THREE.Group(); g.userData.dots = [];
  [[1, 0xffffff, 0.95], [1.5, 0xa8f0ff, 0.45], [2.3, 0xc9a2ff, 0.22], [3.4, 0xff9ccf, 0.1]].forEach(([k, c, op]) => g.add(new THREE.Mesh(new THREE.SphereGeometry(r * k, 32, 20), basic(c, op, true))));
  const pl = new THREE.PointLight(0xa8f0ff, 30 * r, 12); g.add(pl);
  for (let i = 0; i < inflow; i++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic(0xbff6ff, 0.9, true)); g.add(dot); g.userData.dots.push({ m: dot, a: i * 2.399, d: 2.2 + (i % 7) * 0.55, y: Math.sin(i * 1.7) * 1.6 }); }
  return g;
}
/* 光點往光核流：u=0 在外圈、u=1 被吸進來 */
function coreFlow(c, t, on) { c.userData.dots.forEach((p, i) => { const u = ((t * 0.35 + hash(i)) % 1); const k = on ? 1 - u : 1; p.m.position.set(Math.cos(p.a + t * 0.2) * p.d * k, p.y * k, Math.sin(p.a + t * 0.2) * p.d * 0.6 * k); p.m.visible = on; p.m.material.opacity = 0.9 * Math.sin(Math.PI * u); }); }
function spiralShell(col, glow = 0.6) {
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 4, r = 0.75 * (1 - t * 0.85); pts.push(V(Math.cos(a) * r, t * 1.3, Math.sin(a) * r)); }
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: glow, roughness: 0.35 });
  g.add(new THREE.Mesh(sweep(pts, u => 0.42 * (1 - u * 0.8), 80, 16).geo, mat)); g.userData.mat = mat;
  const pl = new THREE.PointLight(col, 8 * glow, 5); pl.position.y = 0.6; g.add(pl); g.userData.light = pl; return g;
}
const rockMat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true });
const rock = (p, x, y, z, sx, sy, sz, c, ry = 0) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMat(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
const coral = (p, x, y, z, s = 1, c = 0xff8a6a) => { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); [[0, 0, 0, 0.5], [0.45, 0.35, 0.1, 0.35], [-0.4, 0.45, -0.1, 0.38], [0.1, 0.8, 0.05, 0.3], [-0.15, 1.1, 0.1, 0.22]].forEach(([a, b, d, r]) => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat), a, b, d))); return put(p, g, x, y, z, s); };
const kelp = (p, x, y0, z, h, col = 0x3fae6a) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push(V(x + Math.sin(i * 1.3) * 0.35, y0 + i * h / 6, z)); const m = new THREE.Mesh(sweep(pts, u => 0.16 * (1 - 0.6 * u)).geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })); p.add(m); return m; };
const tube = (p, pts, col = 0x9ff4ff, r = 0.16, op = 0.28) => { const m = new THREE.Mesh(sweep(pts.map(q => V(...q)), () => r, 60, 12).geo, basic(col, op, true)); p.add(m); return m; };
const ring = (r, col = 0x9ff4ff, op = 0.7, arc = Math.PI * 2, th = 0.05) => new THREE.Mesh(new THREE.TorusGeometry(r, th, 8, 64, arc), basic(col, op, true));
const bubbleMat = new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.55, roughness: 0, clearcoat: 1, depthWrite: false });
function bubbleField(p, n, box) { const g = new THREE.Group(); g.userData.b = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 4) * 0.035, 10, 8), bubbleMat); g.add(m); g.userData.b.push({ m, x: box[0] + hash(i) * (box[1] - box[0]), z: box[4] + hash(i + 50) * (box[5] - box[4]), ph: hash(i + 99), sp: 0.5 + hash(i + 7) * 0.8 }); } g.userData.box = box; p.add(g); return g; }
function bubbleTick(g, w) { const [x0, x1, y0, y1] = g.userData.box; g.userData.b.forEach((b, i) => { const u = (b.ph + w * b.sp / (y1 - y0)) % 1; b.m.position.set(b.x + Math.sin(w * 1.3 + i) * 0.15, y0 + u * (y1 - y0), b.z); }); }

/* 折疊機（沿用 duo-domino 模型）：setT(t) 0 闔起來立著 → 0.5 像書打開 → 1 攤平躺下、螢幕亮箭頭 */
function dShape(w, h, rl, rr) { const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2; s.moveTo(x0 + rl, y0); s.lineTo(x1 - rr, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rr); s.lineTo(x1, y1 - rr); s.quadraticCurveTo(x1, y1, x1 - rr, y1); s.lineTo(x0 + rl, y1); s.quadraticCurveTo(x0, y1, x0, y1 - rl); s.lineTo(x0, y0 + rl); s.quadraticCurveTo(x0, y0, x0 + rl, y0); return s; }
const PW = 1.0, PH = 1.3, PT = 0.065;
const bodyGeo = new THREE.ExtrudeGeometry(dShape(PW, PH, 0.05, 0.34), { depth: PT, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 }); bodyGeo.translate(0, PH / 2, -PT - 0.02);
const scrGeo = new THREE.ShapeGeometry(dShape(PW - 0.08, PH - 0.08, 0.04, 0.3), 16); scrGeo.translate(0, PH / 2, 0);
{ const uv = scrGeo.attributes.uv, p = scrGeo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + (PW - 0.08) / 2) / (PW - 0.08), (p.getY(i) - 0.04) / (PH - 0.08)); }
const pMetal = new THREE.MeshStandardMaterial({ color: 0xf2f3f6, metalness: 1.0, roughness: 0.12 });
const pBack = [0xeee4d3, 0xd3c6f3, 0xf6c0da].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
const pLens = new THREE.MeshPhysicalMaterial({ color: 0x3a0f22, roughness: 0.05, metalness: 0.2, clearcoat: 1 });
const pBump = new THREE.MeshPhysicalMaterial({ color: 0xf7f4ee, roughness: 0.25, clearcoat: 1 });
const scrTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 340); g.addColorStop(0, '#7fe9ff'); g.addColorStop(1, '#8b5cf6'); x.fillStyle = g; x.fillRect(0, 0, 256, 340); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(128, 80); x.lineTo(196, 170); x.lineTo(152, 170); x.lineTo(152, 260); x.lineTo(104, 260); x.lineTo(104, 170); x.lineTo(60, 170); x.closePath(); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); t.rotation = Math.PI; return t; })();
const scrOn = new THREE.MeshBasicMaterial({ map: scrTex }), scrOff = new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.15, metalness: 0.3 });
function foldPhone(kind = 0) {
  const g = new THREE.Group();
  const B = new THREE.Group(); g.add(B);
  B.add(new THREE.Mesh(bodyGeo, [pBack[kind], pMetal]));
  B.add(at(rbox(0.64, 0.32, 0.05, pBump, 0.02), -0.1, PH - 0.26, 0.02));
  for (const x of [-0.27, -0.02]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 32), pLens); l.rotation.x = Math.PI / 2; l.position.set(x, PH - 0.26, 0.06); B.add(l); B.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 32), pMetal), x, PH - 0.26, 0.085)); }
  const sB = new THREE.Mesh(scrGeo, scrOff); sB.rotation.y = Math.PI; sB.position.z = -PT - 0.045; B.add(sB);
  const zH = -PT - 0.07; const P = new THREE.Group(); P.position.set(-PW / 2, 0, zH); g.add(P);
  const A = new THREE.Group(); A.position.set(PW / 2, 0, -zH - (PT + 0.05)); P.add(A);
  A.add(new THREE.Mesh(bodyGeo, [pBack[kind], pMetal]));
  const sA = new THREE.Mesh(scrGeo, scrOff); sA.position.z = 0.005; A.add(sA);
  P.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, PH - 0.06, 16), pMetal), 0, PH / 2, 0));
  g.userData.setT = t => {
    const a = t < 0.5 ? 0.55 * (t / 0.5) : 0.55 + 0.45 * ((t - 0.5) / 0.5), lay = t < 0.5 ? 0 : ease((t - 0.5) / 0.5);
    P.rotation.y = -Math.PI * a; g.rotation.x = (Math.PI / 2) * lay; g.position.y = g.userData.y0 + 0.09 * lay;
    sA.material = sB.material = t > 0.3 ? scrOn : scrOff;
  };
  return g;
}

/* ── 角色（每種姿勢先做好，切換時換顯示）── */
function variants(map) { const g = new THREE.Group(); g.userData.v = {}; for (const [k, f] of Object.entries(map)) { const m = f(); m.visible = false; g.add(m); g.userData.v[k] = m; } g.userData.set = k => { for (const [n, m] of Object.entries(g.userData.v)) m.visible = n === k; }; return g; }
const AWA = variants({ idle: () => awaluz(''), land: () => awaluz('land'), kick: () => awaluz('kick'), run: () => awaluz('run') });
const DUCK = variants({ panic: () => duckModel('panic', true), happy: () => duckModel('happy', true), panicNo: () => duckModel('panic', false), happyNo: () => duckModel('happy', false) });
const SHARK = variants({ c: () => sharkModel(0.1), m: () => sharkModel(0.5), o: () => sharkModel(0.95), wink: () => sharkModel(0.35, true), open: () => sharkModel(0.35) });
const SKATE = skateModel();
const CORE = coreModel(0.4, 48);
const TRAIL = new THREE.Group(); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16 - i * 0.015, 16, 10), basic(0x9ff4ff, 0.22 - i * 0.025, true)); m.scale.set(2.2, 1, 1); TRAIL.add(m); }
const SPLASH = new THREE.Group(); for (let i = 0; i < 30; i++) SPLASH.add(new THREE.Mesh(new THREE.SphereGeometry(0.1 + (i % 3) * 0.06, 10, 8), bubbleMat));
function splashTick(c, t, t0, x, y, z, sz = 1) { const u = (t - t0) / 1.1; SPLASH.visible = u > 0 && u < 1; if (!SPLASH.visible) return; if (SPLASH.parent !== c) c.add(SPLASH); SPLASH.children.forEach((m, i) => { const a = i / 30 * Math.PI * 2, v = 2.5 + hash(i) * 2.5; m.position.set(x + Math.cos(a) * (0.6 + u * 1.8) * sz, y + (v * u - 4.5 * u * u) * sz, z + Math.sin(a) * 0.6 * sz); }); }

/* ── 場景組（每組一個 Group，依時間切換）── */
const SETS = {};
function makeSet(name, env, build) { const g = new THREE.Group(); g.visible = false; scene.add(g); g.userData.env = env; build(g); SETS[name] = g; return g; }
function waterBox(g, sunset) {
  const SEA = sunset ? 0x4a2f7a : 0x0f5fae;
  const w = new THREE.Mesh(new THREE.BoxGeometry(120, 30, 60), new THREE.MeshBasicMaterial({ color: SEA, transparent: true, opacity: sunset ? 0.5 : 0.42, depthWrite: false })); w.position.set(0, -15, -24); w.renderOrder = 5; g.add(w);
  const foam = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, 0.3), basic(0xffffff, 0.85)); foam.position.set(0, 0, 6.05); g.add(foam);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ color: sunset ? 0x8a6a8f : 0xe8d39a, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -11, -24); g.add(floor);
}
function seaFloor(g, y = -3.2, rays = true) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0xd9c48a, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = y; g.add(floor);
  if (rays) for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(1.6 + i * 0.2, 30, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide })); r.position.set(-12 + i * 4, 9, -6 - i); r.rotation.z = 0.25; g.add(r); }
}
makeSet('harbor', 'sky', g => {
  waterBox(g, false);
  const wood = new THREE.MeshStandardMaterial({ color: 0xb8875c, roughness: 0.85 });
  for (let i = 0; i < 10; i++) g.add(at(rbox(0.78, 0.22, 5.5, wood, 0.05), -7.0 + i * 0.8, 1.5, 1.8));
  for (const x of [-6.6, -3.6, -0.6]) for (const z of [0, 3.6]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 14, 12), new THREE.MeshStandardMaterial({ color: 0x7a5236 })), x, -5.5, z));
  [[-9, -2, 5], [-7.5, -4, 6], [8, -3, 6], [10, -6, 7], [4, -5, 5]].forEach(([x, z, h]) => kelp(g, x, -11, z, h));
  g.userData.shadow = new THREE.Group(); const s = sharkModel(0.1); s.traverse(m => { if (m.material) m.material = basic(0x062440, 0.55); }); g.userData.shadow.add(s); g.add(g.userData.shadow);
  g.userData.bub = bubbleField(g, 14, [2.5, 4.5, -10, 0, 1, 3]);
});
makeSet('deep', 'under', g => {
  seaFloor(g, -6);
  [[-6, -6, -4, 6], [-4.8, -6, -7, 7], [5.5, -6, -5, 6], [7, -6, -9, 8], [-9, -6, -12, 8], [2, -6, -14, 7]].forEach(([x, y, z, h]) => kelp(g, x, y, z, h));
  rock(g, -7, -5, -10, 3, 2, 2, 0x5a4778); rock(g, 8, -5, -12, 3, 2.5, 2, 0x5a4778);
  g.userData.bub = bubbleField(g, 40, [-5, 5, -6, 8, -8, 3]);
});
makeSet('cave', 'under', g => {
  seaFloor(g, -3.2, false);
  rock(g, 0, 3.6, -6, 9, 2.6, 3, 0x5a4778); rock(g, -4.6, 0, -5, 2.2, 5, 2.5, 0x5a4778); rock(g, 4.6, 0, -5, 2.2, 5, 2.5, 0x5a4778);
  rock(g, -8, 0, -4, 2.5, 6, 3, 0x4e3f6e); rock(g, 8, 0, -4, 2.5, 6, 3, 0x4e3f6e);
  coral(g, -2.0, -3.2, -0.5, 1.1, 0xff8a6a); coral(g, 2.6, -3.2, -1.0, 1.2, 0xffb04a); coral(g, -1.2, -3.2, -3, 0.9, 0xd36ad9); coral(g, -4.5, -3.2, 0.5, 1.0, 0xffb04a); coral(g, 4.8, -3.2, 0.2, 0.9, 0xff8a6a);
  g.userData.shells = [[0xffe2b8], [0xb8f0ff], [0xffc6e0]].map(([c]) => put(g, spiralShell(c, 0.15), 0, 0, 0, 0.28));
  g.userData.alarm = put(g, spiralShell(0xff3b4a, 0.2), 1.2, -1.6, 1.6, 0.4);
  const holo = new THREE.Group(); holo.position.set(0.9, 2.7, 0.6); g.add(holo); g.userData.holo = holo;
  holo.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xff4a5a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
  holo.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.6, 1.8)), new THREE.LineBasicMaterial({ color: 0xff8a95 })));
  const sil = (o, c, op) => { o.traverse(m => { if (m.material) m.material = basic(c, op); }); return o; };
  g.userData.hDuck = put(holo, sil(duckModel('panic', false), 0xffc2c8, 0.85), -0.5, 0.1, 0.05, 0.33);
  g.userData.hShark = put(holo, sil(sharkModel(0.7), 0xff6f7d, 0.7), 0.7, -0.2, 0.05, 0.22, Math.PI);
  g.userData.hCoral = put(holo, sil(new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8)), 0xffa0a8, 0.5), -0.7, -0.6, 0.04, 1);
  g.userData.beam = tube(g, [[1.2, -1.2, 1.6], [1.1, 0.4, 1.2], [0.9, 1.8, 0.7]], 0xff6f7d, 0.05, 0.4);
  g.userData.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 10), basic(0xbff6ff, 0.95, true)); g.add(g.userData.beacon);
  g.userData.bub = bubbleField(g, 18, [-4, 4, -3, 6, -3, 2]);
});
makeSet('reef', 'under', g => {
  seaFloor(g, -3.2);
  rock(g, -3.4, 0.5, -2, 1.6, 4.5, 2, 0xff8a6a); rock(g, 3.9, -1.5, -3, 1.6, 3.5, 2, 0xd36ad9);
  for (let i = 0; i < 9; i++) coral(g, -14 + i * 3.2, -3.2, -4 - (i % 3) * 2, 0.8 + hash(i) * 0.6, [0xff8a6a, 0xffb04a, 0xd36ad9][i % 3]);
  coral(g, -1.8, -3.2, 1.0, 0.9, 0xffb04a);
  [[-6, -3.2, -6, 6], [6.5, -3.2, -5, 6], [-10, -3.2, -3, 5], [10, -3.2, -8, 7]].forEach(([x, y, z, h]) => kelp(g, x, y, z, h));
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1.55, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.22, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, depthWrite: false }));
  g.userData.shield = new THREE.Group(); g.userData.shield.add(bub); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 10), basic(0xffffff, 0.6)); hl.scale.set(1.6, 0.6, 0.3); hl.position.set(-0.5, 1.2, 1.2); hl.rotation.z = 0.5; g.userData.shield.add(hl);
  g.userData.shield.add(ring(1.5, 0xffffff, 0.35)); g.add(g.userData.shield);
  g.userData.bub = bubbleField(g, 24, [-5, 5, -3, 7, -4, 2]);
});
makeSet('maze', 'under', g => {
  seaFloor(g, -3.2);
  rock(g, -3.4, 0, -3, 1.4, 5, 2, 0xff8a6a); rock(g, 3.4, 0.5, -3.5, 1.4, 5.5, 2, 0xd36ad9); rock(g, 0, 5.3, -7, 6, 1.5, 2, 0x5a4778);
  rock(g, -7, 0, -5, 2, 6, 2, 0x4e3f6e); rock(g, 7, 0, -5, 2, 6, 2, 0x4e3f6e);
  const S = [[-1.15, -2.5, 2.2, 0xffb04a], [0.0, -2.6, -0.6, 0x6fe39a], [1.15, -2.5, 2.2, 0x5ac8ff]];
  g.userData.shells = S.map(([x, y, z, c]) => put(g, spiralShell(c, 0.2), x, y, z, 0.6));
  g.userData.streams = S.map(([x, y, z]) => tube(g, [[x, y + 0.6, z], [x * 0.7, y + 2.5, z * 0.5], [x * 0.25, 2.4, -0.5], [0, 5.5, -1]], 0x9ff4ff, 0.12, 0.22));
  g.userData.wrong = [tube(g, [[-1.15, -1.9, 2.2], [-0.6, -0.6, 1.6], [0, -0.3, 1.2]], 0xff6f7d, 0.14, 0.3), tube(g, [[1.15, -1.9, 2.2], [0.6, -0.6, 1.6], [0, -0.3, 1.2]], 0xff6f7d, 0.14, 0.3), tube(g, [[0, -2.0, -0.6], [0, -1.0, 0.4], [0, -0.3, 1.2]], 0xff6f7d, 0.14, 0.3)];
  kelp(g, -2.1, 0.4 - 3.6, 0.4, 9, 0x2f9a5a); kelp(g, -1.8, -3.2, 0.2, 8.2, 0x3fae6a);
  g.userData.rings = [0, 1, 2, 3, 4].map(() => { const r = ring(1, 0xffffff, 0.6, Math.PI * 2, 0.06); r.rotation.x = Math.PI / 2; g.add(r); return r; });
  g.userData.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 16, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); g.add(g.userData.beam);
  g.userData.bub = bubbleField(g, 30, [-4, 4, -3, 9, -3, 2]);
});
makeSet('fold', 'under', g => {
  seaFloor(g, -3.2, false);
  rock(g, -2.9, 1, -6, 1.5, 7, 13, 0x4e3f6e); rock(g, 2.9, 1, -6, 1.5, 7, 13, 0x4e3f6e); rock(g, 0, 1, -19, 5, 7, 2, 0x4e3f6e);
  g.userData.phones = [0, 1, 2, 3, 4, 5].map(k => { const ph = foldPhone(k % 3); ph.scale.setScalar(1.3); ph.userData.y0 = -2.9; ph.position.set(0.65, -2.9, 1.6 - k * 1.75 - 1.7); g.add(ph); ph.userData.setT(0); return ph; });
  g.userData.scan = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.06), basic(0x9ff4ff, 0.9, true)); g.add(g.userData.scan);
  g.userData.bub = bubbleField(g, 26, [-1.8, 1.8, -3, 5, -9, 6]);
});
makeSet('sunset', 'sunset', g => {
  waterBox(g, true);
  g.userData.rock = rock(g, 0, -0.2, 2, 2.6, 0.9, 1.5, 0xa86a5a);
  const s = coreModel(1.6); s.position.set(-3, 1.2, -36); g.add(s); g.userData.sun = s;
  g.userData.bub = bubbleField(g, 8, [-0.9, -0.3, 2.2, 5.5, 2.2, 2.6]);
  g.userData.waves = [0, 1, 2].map(i => { const r = ring(3 + i * 1.5, 0xffffff, 0.25); r.rotation.x = Math.PI / 2; r.position.set(0, 0.02, 2); g.add(r); return r; });
});
let curSet = null;
function useSet(name) {
  if (curSet === name) return SETS[name];
  for (const [n, g] of Object.entries(SETS)) g.visible = n === name;
  const env = SETS[name].userData.env; scene.background = BG[env]; scene.fog = env === 'under' ? FOG : null;
  FOG.density = name === 'fold' ? 0.022 : name === 'deep' ? 0.05 : 0.045;
  curSet = name; return SETS[name];
}
const AC = [AWA, DUCK, SHARK, SKATE, CORE, TRAIL];
function park(g) { AC.forEach(a => { if (a.parent !== g) g.add(a); a.visible = false; a.rotation.set(0, 0, 0); a.scale.setScalar(1); }); }
function show(a, x, y, z, s = 1, ry = 0, rz = 0, rx = 0) { a.visible = true; a.position.set(x, y, z); a.scale.setScalar(s); a.rotation.set(rx, ry, rz); return a; }

/* ── 鏡頭（平滑跟隨）── */
const camPos = V(0, 0, 10), camLook = V(0, 0, 0);
let camK = 0.12, shake = 0;
function cam(px, py, pz, lx, ly, lz, k = 0.12) { camTarget.p.set(px, py, pz); camTarget.l.set(lx, ly, lz); camK = k; }
const camTarget = { p: V(0, 0, 10), l: V(0, 0, 0) };
/* 寬螢幕：鏡頭稍微往後退，讓直式構圖的上下也放得下 */
const WIDE = PORTRAIT ? 1 : 1.12;

/* ── 呼吸輪次（內部節奏，畫面不顯示秒數）── */
const R2 = [[90, 3, 0, 4], [97, 3, 0, 4]];
const R3 = [[134, 4, 4, 6], [148, 4, 4, 6], [162, 4, 4, 6]];
const R4 = [[201.4, 4, 0, 8], [213.4, 4, 0, 8]];
/* 回傳 {i 第幾輪, ph 'in'|'hold'|'out', u 該段進度, f 光核大小 0–1} */
function breath(t, rounds) { for (let i = 0; i < rounds.length; i++) { const [a, ti, th, te] = rounds[i]; if (t >= a && t < a + ti + th + te) { if (t < a + ti) { const u = (t - a) / ti; return { i, ph: 'in', u, f: ease(u) }; } if (t < a + ti + th) return { i, ph: 'hold', u: (t - a - ti) / th, f: 1 }; const u = (t - a - ti - th) / te; return { i, ph: 'out', u, f: 1 - ease(u) }; } } return null; }
/* 世界時間：子彈時間時幾乎停住（環境動畫用）*/
function worldT(t) { let w = t; for (const [a, ti, th] of R3) { const h0 = a + ti, h1 = h0 + th; if (t > h0) w -= (Math.min(t, h1) - h0) * 0.96; } return w; }

/* ── 每一格 ── */
const HUD = {};
function frame(t, first) {
  for (const k in HUD) delete HUD[k];
  const w = worldT(t);
  let g;
  if (t < 12) {
    /* ── L1 碼頭溜冰 → 墜海 ── */
    g = useSet('harbor'); park(g);
    const top = 1.61 + 1.26;
    let x = -2.6, y = top, ry = 0, rz = 0, mood = 'happy';
    if (t < 2.6) { x = -3.2 + Math.sin(t * 2.2) * 0.8; ry = t * 7; }
    else if (t < 4.4) { x = -3.2 + Math.sin(2.6 * 2.2) * 0.8; ry = lerp(2.6 * 7 % (Math.PI * 2), -1.2, eseg(t, 2.6, 3.0)); mood = t > 3.2 ? 'panic' : 'happy'; }
    else if (t < 5.4) { const u = seg(t, 4.4, 5.4); x = lerp(-3.2 + Math.sin(5.72) * 0.8, 0.9, u * u); ry = 1.4; mood = 'panic'; }
    else if (t < 7.0) { const u = seg(t, 5.4, 7.0); x = lerp(0.9, 3.6, u); y = top + Math.sin(Math.PI * Math.min(1, u * 1.25)) * 1.4 - u * u * top; ry = 1.4; rz = -u * 5; mood = 'panic'; }
    else { const u = eseg(t, 7.0, 12); x = lerp(3.6, 3.2, u); y = lerp(-0.3, -6, u); ry = 1.0 + Math.sin(t * 2) * 0.3; rz = -0.6 + Math.sin(t * 1.7) * 0.3; mood = 'panic'; }
    DUCK.userData.set(t < 5.4 ? mood : t < 7 ? 'panic' : 'panicNo'); show(DUCK, x, y, 2.3, 0.9, ry, rz);
    if (t < 7.0 && t >= 5.4) { SKATE.visible = false; }
    if (t >= 7.0) { show(SKATE, 3.0 + (t - 7) * 0.2, lerp(-0.2, -7, eseg(t, 7, 11)), 2.0, 0.75, t, t * 0.7); }
    const sh = g.userData.shadow; const su = seg(t, 1.2, 4.8); sh.position.set(lerp(9, -10, su), -3.4, 0.2); sh.rotation.y = Math.PI; sh.scale.setScalar(1.25); sh.visible = t > 1.2 && t < 4.8;
    splashTick(g, t, 7.0, 3.6, 0.1, 2.3, 1);
    g.userData.bub.visible = t > 7; bubbleTick(g.userData.bub, t);
    if (t < 5.2) cam(-1.6, 2.2, 15 * WIDE, -1.6, 0.6, 0, 0.1);
    else if (t < 7.2) cam(0.6, 2.8, 15.5 * WIDE, 1.4, 1.9, 0, 0.08);
    else cam(2.6, lerp(1.6, -3.6, eseg(t, 7.2, 11.5)), 14 * WIDE, 3.0, lerp(0.2, -5.2, eseg(t, 7.2, 11.5)), 0, 0.1);
    if (t < 2.6) HUD.combo = Math.min(5, 1 + Math.floor(t * 2));
  } else if (t < 28) {
    /* ── 海底：往下沉，遠處鯊魚睜眼、轉頭、衝過來 ── */
    g = useSet('deep'); park(g);
    const dy = lerp(3.2, 0.4, eseg(t, 12, 22));
    DUCK.userData.set('panicNo'); show(DUCK, 0.0 + Math.sin(t * 0.8) * 0.25, dy + Math.sin(t * 1.6) * 0.1, 0, 0.75, 0.6 + Math.sin(t * 0.9) * 0.4, Math.sin(t * 1.3) * 0.25);
    const turn = eseg(t, 17, 21), go = eseg(t, 21, 27.8);
    SHARK.userData.set(t < 24 ? 'c' : t < 26.2 ? 'm' : 'o');
    const sz = lerp(-16, 2.6, go * go), sx = lerp(4, 0.6, go);
    show(SHARK, sx, lerp(-1.5, 0.0, go), sz, 0.9, lerp(Math.PI, -Math.PI / 2, turn) + (t > 21 ? Math.sin(t * 6) * 0.06 * go : 0), 0);
    bubbleTick(g.userData.bub, t);
    const k = clamp((t - 26) / 2); shake = k * 0.25;
    cam(0, dy + 0.4, 8.5 * WIDE, 0, dy - 0.3, 0, 0.1);
  } else if (t < 30) {
    /* ── DANGER 黑畫面 ── */
    g = useSet('deep'); park(g); HUD.black = 1; HUD.danger = t;
    cam(0, 0.8, 8.5 * WIDE, 0, 0.1, 0, 1);
  } else if (t < 52) {
    /* ── 珊瑚洞：收到求救 → 任務啟動 → 衝出去 ── */
    g = useSet('cave'); park(g);
    const alarmOn = t > 32.4, holoU = backOut(seg(t, 33.0, 33.6));
    g.userData.alarm.userData.mat.emissiveIntensity = alarmOn ? 0.8 + 0.7 * Math.abs(Math.sin(t * 6)) : 0.2; g.userData.alarm.userData.light.intensity = alarmOn ? 14 : 2;
    g.userData.holo.visible = t > 33.0 && t < 47.5; g.userData.holo.scale.set(1, Math.max(0.01, holoU), 1); g.userData.beam.visible = g.userData.holo.visible;
    g.userData.hShark.position.x = 0.9 - ((t * 0.5) % 1.8); g.userData.hDuck.position.y = t > 44 ? lerp(0.1, -0.5, eseg(t, 44, 45.5)) : 0.1 + Math.sin(t * 4) * 0.05;
    g.userData.hDuck.position.x = t > 44 ? lerp(-0.5, -0.7, eseg(t, 44, 45.5)) : -0.5;
    let ax = -0.4, ay = -0.35 + Math.sin(t * 1.5) * 0.06, ary = lerp(-0.45, -1.0, eseg(t, 33.3, 34.0)), pose = 'idle';
    if (t > 47.4) { pose = 'land'; ary = lerp(-1.0, 0.0, eseg(t, 47.4, 48)); }
    if (t > 49.6) { pose = 'run'; const u = seg(t, 49.6, 51.0); ax = lerp(-0.4, 9, u * u); ay += u * 1.5; ary = Math.PI / 2; }
    AWA.userData.set(pose); show(AWA, ax, ay, 0.8, 0.62, ary);
    if (t > 49.6) { TRAIL.visible = true; TRAIL.children.forEach((m, i) => m.position.set(ax - 0.5 - i * 0.6, ay + 0.9, 0.8)); }
    const orb = t < 33.3 ? 1 : 0;
    g.userData.shells.forEach((s, i) => { const a = t * 1.2 + i * 2.1; s.visible = t < 47.4; s.position.set(ax + Math.cos(a) * 1.2, ay + 0.6 + Math.sin(a * 1.3) * 0.3 - (1 - orb) * 0.2, 0.8 + Math.sin(a) * 0.6); s.rotation.y = a; });
    const bu = seg(t, 43, 45); g.userData.beacon.visible = t > 43 && t < 45; g.userData.beacon.position.set(lerp(ax, 6, bu), lerp(ay + 1, 4.5, bu), lerp(0.8, -1, bu));
    bubbleTick(g.userData.bub, t);
    cam(0, 0.8, 9.5 * WIDE, 0, 0.8, 0, first ? 1 : 0.1);
    if (t > 40.5 && t < 47.4) HUD.mission = 1;
  } else if (t < 75) {
    /* ── 珊瑚礁：趕路 → 泡泡護盾 → 被甩飛 ── */
    g = useSet('reef'); park(g);
    const shield = g.userData.shield;
    if (t < 55) {
      const u = seg(t, 52, 55); AWA.userData.set('run'); show(AWA, lerp(-12, -1.5, u), 0.6 + Math.sin(t * 5) * 0.1, 0.5, 0.55, Math.PI / 2);
      TRAIL.visible = true; TRAIL.children.forEach((m, i) => m.position.set(AWA.position.x - 0.5 - i * 0.6, AWA.position.y + 0.8, 0.5));
      shield.visible = false; DUCK.userData.set('panicNo'); show(DUCK, -0.6, 1.75 + Math.sin(t * 3) * 0.05, 0.5, 0.55, 0.6, 0.2);
      cam(lerp(-8, -0.5, eseg(t, 52, 55)), 0.9, 9.5 * WIDE, lerp(-8, -0.3, eseg(t, 52, 55)), 0.9, 0, 0.15);
    } else {
      const fly = t > 65.0, fu = seg(t, 65.0, 72.5);
      /* 泡泡位置：飛走時往左上再往深處 */
      const bx = fly ? lerp(-0.55, -2.5, ease(fu)) + Math.sin(fu * 9) * 0.3 : -0.55, by = fly ? 1.6 + Math.sin(Math.PI * Math.min(1, fu * 1.4)) * 2.2 - fu * 2.5 : 1.6, bz = fly ? lerp(0.5, -14, fu * fu) : 0.5;
      const pop = backOut(seg(t, 58.5, 59.1));
      /* BOING：60.8、61.5 兩次壓扁 */
      const hit = (tt) => { const d = t - tt; return d > 0 && d < 0.6 ? Math.sin(d * 28) * Math.exp(-d * 6) : 0; };
      const sq = hit(60.8) + hit(61.5) * 0.8;
      shield.visible = t > 58.5; shield.position.set(bx, by, bz); shield.scale.set(Math.max(0.01, pop) * (1 - sq * 0.25), Math.max(0.01, pop) * (1 + sq * 0.2), Math.max(0.01, pop));
      shield.rotation.z = fly ? fu * 12 : 0;
      DUCK.userData.set('panicNo'); show(DUCK, bx + (fly ? Math.sin(fu * 12) * 0.2 : -0.05), by + 0.15, bz, 0.55, 0.6 + (fly ? fu * 10 : 0), fly ? fu * 8 : 0.2);
      /* 鯊魚：衝過來撞泡泡 → 彈回 → 轉身甩尾 */
      let sx = lerp(7, 2.4, eseg(t, 55, 58.5)), sry = Math.PI * 0.92, sMood = 'o';
      if (t > 60.3) sx = 2.4 - Math.sin(Math.PI * seg(t, 60.3, 61.3)) * 0.9;
      if (t > 61.5) { sx = lerp(2.4, 2.9, eseg(t, 61.5, 62)); sMood = 'm'; }
      if (t > 62.5) { sry = lerp(Math.PI * 0.92, Math.PI * 0.08, eseg(t, 62.5, 64.5)); sMood = 'c'; }
      if (t > 64.5) sry = Math.PI * 0.08 + Math.sin((t - 64.5) * 9) * 0.5 * Math.exp(-(t - 64.5) * 1.2);
      if (t > 67) sx = lerp(2.9, 9, eseg(t, 67, 70));
      SHARK.userData.set(sMood); show(SHARK, sx, 1.75, -0.6, 0.62, sry, 0.05);
      /* Awaluz7 */
      const ax = t < 56.5 ? lerp(-6, -1.3, eseg(t, 55, 56.5)) : t < 66 ? -1.3 : lerp(-1.3, -3.5, eseg(t, 66, 72));
      const az = t < 66 ? 2.0 : lerp(2.0, -10, eseg(t, 67, 73));
      AWA.userData.set(t < 56.3 ? 'run' : t < 66 ? 'kick' : 'run'); show(AWA, ax, -1.0 + Math.sin(t * 2) * 0.06, az, 0.5, t < 66 ? 0.5 : Math.PI * 1.1);
      /* 觸手畫光圈 */
      const ru = seg(t, 57, 58.5);
      if (ru > 0 && t < 59.5) { if (!g.userData.drawRing || g.userData.drawRingU !== Math.round(ru * 24)) { if (g.userData.drawRing) g.remove(g.userData.drawRing); g.userData.drawRingU = Math.round(ru * 24); g.userData.drawRing = ring(1.95, 0x9ff4ff, 0.85, Math.max(0.05, ru) * Math.PI * 2, 0.07); g.add(g.userData.drawRing); } g.userData.drawRing.visible = true; g.userData.drawRing.position.set(-0.55, 1.6, 0.5); g.userData.drawRing.material.opacity = 0.85 * (1 - seg(t, 58.6, 59.5)); }
      else if (g.userData.drawRing) g.userData.drawRing.visible = false;
      if (t > 60.8 && t < 61.4) HUD.snap = { txt: 'BOING!', x: 0.62, y: 0.25, t0: 60.8 };
      if (t > 61.5 && t < 62.2) HUD.snap = { txt: 'BOING!', x: 0.58, y: 0.3, t0: 61.5 };
      if (!fly) cam(0, 0.9, 9.5 * WIDE, 0, 0.9, 0, first ? 1 : 0.12);
      else cam(lerp(0, -1.5, eseg(t, 65, 69)), lerp(0.9, 1.6, eseg(t, 65, 68)), lerp(9.5, 11, eseg(t, 65, 70)) * WIDE, bx * 0.7, by * 0.7 + 0.3, Math.max(bz, -6), 0.08);
      if (t > 71.5) HUD.objective = 'NEW OBJECTIVE：穿越珊瑚迷宮';
    }
    bubbleTick(g.userData.bub, t);
  } else if (t < 120) {
    /* ── 貝殼迷宮：解謎 → 聚能 2 輪 → 潮汐爆發 ── */
    g = useSet('maze'); park(g);
    const shells = g.userData.shells, streams = g.userData.streams, wrong = g.userData.wrong;
    const okAt = [83.5, 84.8, 86.1];
    shells.forEach((s, i) => { const spinW = seg(t, 77 + i * 0.9, 77.8 + i * 0.9), spinR = seg(t, okAt[i] - 0.5, okAt[i]); s.rotation.y = spinW * Math.PI * 2 + spinR * Math.PI * 2; const on = t > okAt[i]; s.userData.mat.emissiveIntensity = on ? 0.9 + 0.3 * Math.sin(t * 3 + i) : 0.25; s.userData.light.intensity = on ? 9 : 2; });
    streams.forEach((m, i) => { m.visible = t > okAt[i]; m.material.opacity = 0.22 * seg(t, okAt[i], okAt[i] + 0.8); });
    wrong.forEach((m, i) => { m.visible = t > 77.6 + i * 0.9 && t < 80.8; m.material.opacity = 0.3 + 0.2 * Math.sin(t * 20); });
    /* 小鴨躲在海草後 → 104.5 抓住 Awaluz7 */
    const grab = eseg(t, 104.6, 106.2);
    const b = t >= 90 && t < 104 ? breath(t, R2) : null;
    const rise = eseg(t, 107.6, 114);
    let ay = -1.0 + rise * 7, as = 0.6 * (b ? 1 + 0.07 * b.f : 1);
    AWA.userData.set(t < 76.5 ? 'run' : t < 90 ? 'kick' : 'land'); show(AWA, t < 76.5 ? lerp(-5, 0, eseg(t, 75, 76.5)) : 0, ay + Math.sin(t * 1.4) * 0.05, 1.2, as, 0.1);
    DUCK.userData.set(t > 107.6 ? 'happyNo' : 'panicNo'); show(DUCK, lerp(-1.9, -1.0, grab), lerp(2.4, -0.2, grab) + rise * 7, lerp(0.3, 1.6, grab), 0.45, 0.9 - grab * 0.5, 0.15);
    /* 光核 */
    let cf = 0; if (t >= 90 && t < 104) cf = 0.35 + 0.65 * (b ? b.f : 0) * (b && b.i === 1 ? 1 : 0.8); if (t >= 104 && t < 107.6) cf = 1; if (t >= 107.6) cf = Math.max(0, 1.6 - (t - 107.6) * 0.8);
    CORE.visible = t >= 89 && t < 112; CORE.position.set(0, 1.4 + rise * 7, 1.4); CORE.scale.setScalar(0.35 + 0.9 * cf); coreFlow(CORE, t, !!(b && b.ph === 'in'));
    /* 爆發：光環往外擴、光柱 */
    const bu = seg(t, 107.6, 110.5);
    g.userData.rings.forEach((r, i) => { const u = clamp(bu * 1.4 - i * 0.12); r.visible = u > 0 && u < 1; r.scale.setScalar(0.5 + u * 9); r.position.set(0, 1.4 + i * 0.4, 1.2); r.material.opacity = 0.3 * (1 - u); });
    g.userData.beam.visible = t > 107.6 && t < 113; g.userData.beam.position.set(0, 5 + rise * 7, 1.2); g.userData.beam.material.opacity = 0.12 * (1 - seg(t, 111, 113));
    /* 鯊魚：遠處繞 → 101 逼近 → 107.6 被沖走 */
    let sx = 2.2 + Math.cos(w * 0.3) * 1.5, sz = -7 + Math.sin(w * 0.3), sy = 3.4, sry = Math.PI * 1.1, sm = 'c';
    if (t > 100) { const u = eseg(t, 100, 106); sx = lerp(sx, 2.6, u); sz = lerp(sz, 0.2, u); sy = lerp(3.4, 0.8, u); sm = 'o'; sry = Math.PI * 0.95; }
    if (t > 107.6) { const u = eseg(t, 107.6, 110); sx = lerp(2.6, 9, u); sy = 0.8 - u; sry = Math.PI * 0.95 + u * 6; sm = 'm'; }
    SHARK.userData.set(sm); show(SHARK, sx, sy, sz, 0.6, sry, t > 107.6 ? 0.5 : 0);
    bubbleTick(g.userData.bub, t);
    cam(0, 0.4 + rise * 7, 9.5 * WIDE, 0, 0.4 + rise * 7, 0, first ? 1 : 0.1);
    if (t >= 76 && t < 90) HUD.puzzle = t < 83.5 ? 0 : t < 84.8 ? 1 : t < 86.1 ? 2 : 3;
    if (t >= 89.5 && t < 107) HUD.bar = { label: 'ENERGY', v: t < 90 ? 0.3 : t < 104 ? lerp(0.3, 1, (t - 90) / 14) : 1 };
    if (t > 80.6 && t < 81.4) HUD.snap = { txt: 'ERROR', x: 0.5, y: 0.42, t0: 80.6, red: true };
  } else if (t < 185) {
    /* ── L3 摺疊機岩縫：3 輪（吸＝打開、停＝子彈時間、吐＝躺平變地板）── */
    g = useSet('fold'); park(g);
    const phones = g.userData.phones, which = [[0], [1, 2], [3, 4, 5]];
    const b = breath(t, R3);
    phones.forEach((ph, k) => { const r = which.findIndex(a => a.includes(k)); const [a, ti, th, te] = R3[r]; let tt = 0; if (t >= a) tt = t < a + ti ? 0.5 * ease((t - a) / ti) : t < a + ti + th ? 0.5 : t < a + ti + th + te ? 0.5 + 0.5 * ((t - a - ti - th) / te) : 1; ph.userData.setT(tt); });
    /* 角色往前：每輪吐完走到新的盡頭 */
    const ends = [3.2, 0.75, -2.75, -6.2];
    let cz = ends[0]; for (let r = 0; r < 3; r++) { const [a, ti, th, te] = R3[r]; cz = lerp(cz, ends[r + 1], eseg(t, a + ti + th + 1, a + ti + th + te)); }
    let dash = eseg(t, 179.4, 182.5); cz = lerp(cz, -16, dash);
    const inHold = b && b.ph === 'hold';
    AWA.userData.set(t < 132 ? 'run' : b && b.ph !== 'out' ? 'land' : t > 178 ? 'run' : 'kick'); show(AWA, -0.6, -2.0 + Math.sin(w * 1.6) * 0.05, cz, 0.48 * (b ? 1 + 0.07 * b.f : 1), t > 178 ? Math.PI : -0.4);
    DUCK.userData.set(t > 176 ? 'happyNo' : 'panicNo'); show(DUCK, 0.55, -1.75 + Math.sin(w * 2.1) * 0.05, cz + 0.6, 0.42, t > 178 ? Math.PI : -0.3);
    CORE.visible = t > 133 && t < 177; CORE.position.set(-0.75, -0.2, cz + 0.2); CORE.scale.setScalar(0.18 + 0.32 * (b ? b.f : 0.3)); coreFlow(CORE, t, !!(b && b.ph === 'in'));
    /* 鯊魚從後面追：子彈時間凍住；180.4 撲空滑過去 */
    let sz = lerp(8, 4.6, seg(w, 120, 176)), sx = 1.7, sy = 1.2 + Math.sin(w * 1.2) * 0.3, sm = inHold ? 'o' : (Math.sin(w * 2) > 0 ? 'm' : 'c'), sry = Math.PI * 0.9;
    if (t > 178.6) { const u = eseg(t, 178.6, 180.4); sx = lerp(1.9, -1.2, u); sz = lerp(4.2, cz + 2.5, u); sy = lerp(0.6, -1.6, u); sm = u < 0.6 ? 'o' : 'c'; sry = Math.PI * 0.75 + u * 0.4; }
    SHARK.userData.set(sm); show(SHARK, sx, sy, sz, 0.4, sry, -0.12);
    /* 掃描光 */
    const su = seg(t, 129, 131.4); g.userData.scan.visible = su > 0 && su < 1; g.userData.scan.position.set(0, -2.9 + su * 2.4, -0.4); g.userData.scan.rotation.x = 0;
    bubbleTick(g.userData.bub, w);
    const fz = Math.max(cz, -12);
    cam(0, 2.4, Math.max(fz, -8) + 9.2 * WIDE, 0, -1.9, Math.max(fz, -8) - 6, first ? 1 : 0.06);
    if (t >= 132.5 && t < 178) HUD.bar = { label: 'SYNC', v: t < 134 ? 0.2 : lerp(0.2, 1, clamp((t - 134) / 42)) };
    if (inHold) HUD.tint = 1;
    if (t > 179.9 && t < 181.0) HUD.snap = { txt: 'MISS!', x: 0.5, y: 0.36, t0: 179.9 };
  } else {
    /* ── L4 回到海面 → 安全區 → 存檔 → 彩蛋 ── */
    g = useSet('sunset'); park(g);
    const pop = eseg(t, 185.0, 186.6);
    const b = breath(t, R4); const bf = b ? b.f : 0;
    const bob = Math.sin(t * 0.9) * 0.04 + bf * 0.06;
    g.userData.rock.position.y = -0.2 + bob * 0.5;
    /* 小鴨：落地滑到邊緣 → 被接住 → 抱一下 → 坐回去 */
    let dx = 0.95, dy = 1.45, drz = 0;
    if (t < 186.6) { dx = lerp(0.6, 0.95, pop); dy = lerp(-1.8, 1.45, pop) + Math.sin(Math.PI * pop) * 1.2; drz = (1 - pop) * 4; }
    else if (t < 188.6) { dx = lerp(0.95, 2.0, eseg(t, 187.3, 188.6)); drz = -0.5 * eseg(t, 187.3, 188.6); }
    else if (t < 189.6) { dx = lerp(2.0, 0.95, eseg(t, 188.8, 189.6)); drz = -0.5 * (1 - eseg(t, 188.8, 189.6)); }
    else if (t < 192.6) { dx = lerp(0.95, 0.15, eseg(t, 190.2, 190.7)) + (t > 192 ? lerp(0, 0.8, eseg(t, 192, 192.6)) : 0); }
    DUCK.userData.set('happyNo'); show(DUCK, dx, dy + bob, 2.2, 0.48, -0.5, drz);
    AWA.userData.set(t > 188.4 && t < 190 ? 'land' : 'idle');
    show(AWA, -0.75, lerp(-1.5, 0.98, pop) + bob, 2.1, 0.48 * (1 + 0.06 * bf), 0.35);
    splashTick(g, t, 185.0, 0, 0.05, 2.2, 0.8);
    /* 鯊魚遠遠繞一圈游走 */
    const su = seg(t, 193.5, 201.5); const sa = lerp(-0.4, 2.6, su);
    SHARK.userData.set('c'); show(SHARK, 6.5 * Math.cos(sa) + 1, -0.75, -8 + 4 * Math.sin(sa) - su * 14, 0.55, -sa - Math.PI / 2, 0); SHARK.visible = t > 193.5 && t < 201.5;
    g.userData.sun.scale.setScalar(1 + 0.08 * bf);
    g.userData.waves.forEach((r, i) => { r.scale.setScalar(1 + ((t * 0.12 + i / 3) % 1) * 0.6); r.material.opacity = 0.25 * (1 - ((t * 0.12 + i / 3) % 1)); });
    g.userData.bub.visible = !!(b && b.ph === 'out'); bubbleTick(g.userData.bub, t);
    /* 彩蛋：鯊魚叼冰刀浮上來、放下、眨眼、潛回去 */
    if (t >= 240) {
      const up = eseg(t, 240.2, 241.2), down = eseg(t, 243.9, 245);
      SHARK.userData.set(t > 242.4 && t < 243.9 ? 'wink' : 'open'); show(SHARK, 2.0, lerp(-1.6, 0.15, up) - down * 1.8, 2.0, 0.62, -Math.PI * 0.75, 0.35);
      const place = eseg(t, 241.6, 242.3);
      const mouth = V(2.45 * 0.62, -0.3 * 0.62, 0.1).applyEuler(SHARK.rotation).add(SHARK.position);
      show(SKATE, lerp(mouth.x, 0.15, place), lerp(mouth.y, 0.95, place) + Math.sin(Math.PI * place) * 0.5, lerp(mouth.z, 3.1, place), 0.75, 0.9 + place * 1.2, lerp(0.2, 0, place));
    }
    cam(0, 1.9, lerp(12, 10.8, eseg(t, 201, 225)) * WIDE, t >= 240 ? 0.4 : 0, 1.3, 0, first ? 1 : 0.06);
    if (t > 185.8 && t < 189) HUD.checkpoint = t;
    if (t >= 231.9 && t < 240) HUD.pause = t;
    if (t >= 240.3) HUD.secret = t;
    if (b) HUD.calm = 1;
  }
  /* 鏡頭 */
  if (first) { camPos.copy(camTarget.p); camLook.copy(camTarget.l); }
  else { camPos.lerp(camTarget.p, camK); camLook.lerp(camTarget.l, camK); }
  camera.position.copy(camPos); camera.lookAt(camLook);
  if (shake > 0) { camera.position.x += Math.sin(t * 47) * shake * 0.3; camera.position.y += Math.cos(t * 39) * shake * 0.3; shake = 0; }
  renderer.render(scene, camera);
  o.drawImage(renderer.domElement, 0, 0);
  drawHud(t);
}

/* ── HUD（遊戲介面：系統提示、能量條、對話框、關卡標籤）── */
const logoImg = new Image(); logoImg.src = '../../品牌/logo-simple-color-whitevisor.svg'; await new Promise(r => { logoImg.onload = r; logoImg.onerror = r; });
const S = PORTRAIT ? 1 : 0.9;
const NAME = { duck: ['小鴨', '#ff8a3d'], awa: ['Awaluz7', '#ff7ab8'] };
function txt(str, x, y, size, fill = '#fff', stroke = '#3a2f7a', sw = 10, weight = 900, font = '"PingFang TC", sans-serif', align = 'center') {
  o.font = `${weight} ${size * S}px ${font}`; o.textAlign = align; o.textBaseline = 'middle'; o.lineJoin = 'round';
  if (sw) { o.lineWidth = sw * S; o.strokeStyle = stroke; o.strokeText(str, x, y); } o.fillStyle = fill; o.fillText(str, x, y);
}
function wrap(str, maxW, size) { o.font = `800 ${size * S}px "PingFang TC"`; const lines = []; let cur = ''; for (const ch of str) { if (o.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; } else cur += ch; } if (cur) lines.push(cur); return lines; }
function rr(x, y, w, h, r) { o.beginPath(); o.moveTo(x + r, y); o.arcTo(x + w, y, x + w, y + h, r); o.arcTo(x + w, y + h, x, y + h, r); o.arcTo(x, y + h, x, y, r); o.arcTo(x, y, x + w, y, r); o.closePath(); }
const CX = W / 2, SYS_Y = PORTRAIT ? 300 : 215;
const LEVELS = [[0, 'LEVEL 1', '鯊魚來了'], [55, 'LEVEL 2', '技能失敗！'], [120, 'LEVEL 3', '摺疊機關迷宮'], [185, 'LEVEL 4', 'CHECKPOINT']];
function drawHud(t) {
  const fade = (a, b, fi = 0.25, fo = 0.3) => clamp((t - a) / fi) * clamp((b - t) / fo);
  if (HUD.black) { o.fillStyle = '#000'; o.fillRect(0, 0, W, H); const on = Math.floor((t - 28) * 4) % 2 === 0; if (on) { txt('DANGER!', CX, H / 2, PORTRAIT ? 150 : 170, '#ff3b4a', '#2a0008', 16); } txt('⚠', CX, H / 2 - (PORTRAIT ? 170 : 150), 90, '#ff3b4a', '#2a0008', 8); return; }
  if (HUD.tint) { const g = o.createRadialGradient(CX, H / 2, Math.min(W, H) * 0.35, CX, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(120,200,255,0)'); g.addColorStop(1, 'rgba(30,70,160,0.5)'); o.fillStyle = g; o.fillRect(0, 0, W, H); }
  if (HUD.pause) { drawPause(t); return; }
  /* 關卡標籤（每關開頭 2.6 秒）*/
  for (const [a, lv, name] of LEVELS) if (t >= a && t < a + 2.6) { o.globalAlpha = fade(a, a + 2.6, 0.2, 0.4); const x = PORTRAIT ? 60 : 60, y = PORTRAIT ? 120 : 60; o.fillStyle = 'rgba(20,16,50,.55)'; rr(x, y - 34 * S, 470 * S, 68 * S, 34 * S); o.fill(); txt(lv, x + 26 * S, y, 34, '#ffe36b', '#2a2350', 0, 900, '"Avenir Next"', 'left'); txt(name, x + 175 * S, y, 34, '#fff', '#2a2350', 0, 800, '"PingFang TC"', 'left'); o.globalAlpha = 1; }
  /* 能量／同步條 */
  if (HUD.bar) { const x = 60, y = PORTRAIT ? 200 : 120, bw = 380 * S, bh = 30 * S; o.fillStyle = 'rgba(20,20,50,.55)'; rr(x, y, bw, bh, bh / 2); o.fill(); o.save(); rr(x, y, bw, bh, bh / 2); o.clip(); const g = o.createLinearGradient(x, 0, x + bw, 0); g.addColorStop(0, '#7fe9ff'); g.addColorStop(1, HUD.bar.v > 0.99 ? '#ff9ccf' : '#c9a2ff'); o.fillStyle = g; o.fillRect(x, y, bw * HUD.bar.v, bh); o.restore(); o.lineWidth = 4 * S; o.strokeStyle = '#fff'; rr(x, y, bw, bh, bh / 2); o.stroke(); txt(`${HUD.bar.label} ${Math.round(HUD.bar.v * 100)}%`, x + bw + 20 * S, y + bh / 2, 34, '#fff', '#2a2350', 6, 800, '"Avenir Next"', 'left'); }
  if (HUD.combo) txt(`PERFECT DRIFT ×${HUD.combo} ✨`, PORTRAIT ? 330 : 620, PORTRAIT ? 420 : 250, 54, '#fff36b', '#e8467a', 8, 900, '"Avenir Next"');
  if (HUD.puzzle !== undefined) txt(`PUZZLE ${HUD.puzzle} / 3`, W - (PORTRAIT ? 200 : 220), PORTRAIT ? 200 : 120, 40, HUD.puzzle === 3 ? '#b6ffda' : '#fff', '#2a2350', 7, 900, '"Avenir Next"');
  if (HUD.objective) { o.globalAlpha = fade(71.5, 75); txt('NEW OBJECTIVE', CX, SYS_Y, 60, '#ffe36b', '#3a2f7a', 10, 900, '"Avenir Next"'); txt('穿越珊瑚迷宮', CX, SYS_Y + 70 * S, 48, '#fff', '#3a2f7a', 8, 800); o.globalAlpha = 1; }
  if (HUD.snap) { const u = clamp((t - HUD.snap.t0) / 0.15); o.save(); o.translate(W * HUD.snap.x, H * HUD.snap.y); o.rotate(-0.15); o.scale(0.6 + 0.4 * backOut(u), 0.6 + 0.4 * backOut(u)); txt(HUD.snap.txt, 0, 0, 120, HUD.snap.red ? '#ffd23f' : '#fff', HUD.snap.red ? '#a3122e' : '#e8467a', 14); o.restore(); }
  /* 系統提示（照 timeline 的 sys 句）*/
  for (const L of TL.lines) {
    if (L.spk !== 'sys' && !(L.spk === 'txt' && (L.id === 't03'))) continue;
    const dur = L.spk === 'sys' ? Math.max(2.2, (L.dur || 1) + 1.2) : 4.7; if (t < L.t || t > L.t + dur) continue;
    o.globalAlpha = fade(L.t, L.t + dur, 0.12, 0.35);
    const pulse = 1 + 0.06 * Math.max(0, 1 - (t - L.t) * 4);
    const [main, sub] = splitSys(L.zh), warn = /WARNING|ERROR/.test(main), good = /ACTIVATED|START|100%|COMBO|UNLOCKED|CHECKPOINT|SAVED|SECRET|TIDAL/.test(main);
    o.save(); o.translate(CX, SYS_Y); o.scale(pulse, pulse);
    txt(main, 0, 0, PORTRAIT ? (main.length > 18 ? 54 : 66) : 64, warn ? '#ffd23f' : good ? '#b6ffda' : '#fff', warn ? '#a3122e' : good ? '#2c6a58' : '#3a2f7a', 11, 900, '"Avenir Next", "PingFang TC"');
    if (sub) txt(sub, 0, 72 * S, 48, warn ? '#ffd23f' : '#fff', warn ? '#a3122e' : '#3a2f7a', 8, 800);
    o.restore(); o.globalAlpha = 1;
  }
  if (HUD.mission) { o.globalAlpha = fade(42.8, 47.4); txt('新任務：救出小鴨', CX, SYS_Y + 72 * S, 48, '#fff', '#3a2f7a', 8, 800); o.globalAlpha = 1; }
  /* 對話框 */
  for (const L of TL.lines) {
    if (L.spk !== 'duck' && L.spk !== 'awa' && L.id !== 't04') continue;
    const end = L.t + (L.dur || 2.5) + 0.45; if (t < L.t - 0.05 || t > end) continue;
    o.globalAlpha = fade(L.t - 0.05, end, 0.12, 0.25);
    const bw = PORTRAIT ? 940 : 1240, x = (W - bw) / 2, size = PORTRAIT ? 50 : 46;
    const lines = wrap(L.zh, bw - 80 * S, size), lh = size * S * 1.3, bh = lines.length * lh + 60 * S;
    const y = PORTRAIT ? 1560 - bh : H - 70 - bh;
    o.fillStyle = 'rgba(18,14,44,.72)'; rr(x, y, bw, bh, 26 * S); o.fill(); o.lineWidth = 4 * S; o.strokeStyle = 'rgba(255,255,255,.85)'; rr(x, y, bw, bh, 26 * S); o.stroke();
    const [nm, col] = L.spk === 'txt' ? ['???', '#7fc4ff'] : NAME[L.spk];
    o.font = `900 ${34 * S}px "Avenir Next", "PingFang TC"`; const nw = o.measureText(nm).width + 44 * S;
    o.fillStyle = col; rr(x + 30 * S, y - 26 * S, nw, 52 * S, 26 * S); o.fill(); txt(nm, x + 30 * S + nw / 2, y, 34, '#fff', col, 0, 900, '"Avenir Next", "PingFang TC"');
    lines.forEach((s, i) => txt(s, CX, y + 32 * S + lh * (i + 0.5), size, '#fff', '#120e2c', 0, 800));
    /* 打字機感：最後一行末端閃爍的 ▼ */
    if (Math.floor(t * 3) % 2 === 0) txt('▼', x + bw - 40 * S, y + bh - 26 * S, 24, '#fff', '#000', 0, 900);
    o.globalAlpha = 1;
  }
  /* 直式短片結尾卡：引到完整版 */
  if (PORTRAIT) for (const [a, b, nxt] of [[52.6, 55, '下一關：技能失敗！'], [117.6, 120, '下一關：摺疊機關迷宮'], [182.6, 185, '下一關：CHECKPOINT']]) if (t >= a && t < b) {
    o.globalAlpha = fade(a, b, 0.3, 0.15); o.fillStyle = 'rgba(18,14,44,.6)'; rr(140, 1380, 800, 190, 40); o.fill(); txt(nxt, CX, 1440, 52, '#ffe36b', '#2a2350', 8, 900); txt('▶ 完整冒險看「相關影片」', CX, 1515, 40, '#fff', '#2a2350', 6, 800); o.globalAlpha = 1; }
  if (!HUD.calm) { o.font = `700 ${34 * S}px "Avenir Next"`; o.textAlign = 'left'; o.fillStyle = 'rgba(255,255,255,0.75)'; o.fillText('FeelFul', 48 * S, H - 50 * S); }
}
function splitSys(s) { const m = s.match(/^([A-Z0-9 %!！—\-🎁]+[!！]?)\s*(.*)$/); if (m && m[2]) return [m[1].replace(/！/g, '!').trim(), m[2].replace(/！$/, '')]; return [s.replace(/！/g, '!'), '']; }
function drawPause(t) {
  const a = clamp((t - 231.9) / 0.5) * clamp((240 - t) / 0.4);
  o.globalAlpha = a; o.fillStyle = 'rgba(30,20,60,.62)'; o.fillRect(0, 0, W, H);
  const cy = H / 2, k = PORTRAIT ? 1 : 0.62;
  txt('GAME PAUSED', CX, cy - 380 * k, 92 * k / S, '#fff', '#3a2f7a', 0, 900, '"Avenir Next"');
  if (logoImg.width) { const s = 520 * k; o.drawImage(logoImg, CX - s / 2, cy - 290 * k, s, s); }
  txt('深呼吸，用遊戲學習', CX, cy + 300 * k, 60 * k / S, '#fff', '#3a2f7a', 0, 700);
  txt('隨時歡迎回到這裡存檔。', CX, cy + 380 * k, 50 * k / S, '#fff', '#3a2f7a', 0, 600);
  const c = clamp((t - 232.4) / 0.4); o.globalAlpha = a * c; o.lineWidth = 3; o.strokeStyle = '#fff'; rr(CX - 200 * k, cy + 450 * k, 400 * k, 70 * k, 35 * k); o.stroke(); txt('💾 GAME SAVED', CX, cy + 485 * k, 40 * k / S, '#fff', '#000', 0, 700, '"Avenir Next"');
  o.globalAlpha = 1;
}

/* ── 執行 ── */
if (Q.get('render')) {
  const total = Math.round(T_END * FPS), from = +(Q.get('from') || 0), to = Math.min(total, +(Q.get('to') || total));
  /* 鏡頭平滑要從頭累積：from 之前的格只算不輸出 */
  for (let f = Math.max(0, from - 90); f < from; f++) frame(f / FPS, f === Math.max(0, from - 90));
  for (let f = from; f < to; f++) {
    frame(f / FPS, f === 0);
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.9));
    await fetch('/frame?i=' + f, { method: 'POST', body: blob });
    document.title = `frame ${f}/${total}`;
  }
  await fetch('/done', { method: 'POST' });
} else {
  const tt = +(Q.get('t') || 10);
  let first = true; for (let f = Math.max(0, Math.round(tt * FPS) - 60); f <= Math.round(tt * FPS); f++) { frame(f / FPS, first); first = false; }
  document.title = 'READY';
}
