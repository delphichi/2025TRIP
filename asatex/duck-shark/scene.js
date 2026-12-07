// ── 小鴨機器人落海 × 鯊魚 × Awaluz7 氣功（2026-10-25 關鍵畫面）──
// 情緒弧線：危機(fall) → 找到節奏(sync) → 克服挑戰(blast) → 回到平靜(safe) → 存檔點(save)
// 鴨子＝自己設計的「小鴨機器人」，不照抄 Microduck 外型、不放任何品牌標誌。
const Q = new URLSearchParams(location.search);
const SHOT = Q.get('shot') || 'fall';
const W = 1080, H = 1920;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xdff3ff, 0x1a3a66, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(6, 14, 10); scene.add(sun);

// v2.1 新增：dock 碼頭溜冰｜cave 珊瑚洞求救｜shield 泡泡護盾｜maze 貝殼迷宮聚能｜fold 摺疊機岩縫｜rock 夕陽岩石
const UNDER = ['sync', 'cave', 'shield', 'maze', 'fold'].includes(SHOT);
const SUNSET = ['safe', 'save', 'rock', 'egg'].includes(SHOT);
// 天空／海底背景
const grad = (stops) => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512); stops.forEach(([p, col]) => g.addColorStop(p, col)); x.fillStyle = g; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
if (UNDER) { scene.background = grad([[0, '#2f8fd0'], [0.45, '#0f4f8f'], [1, '#06204a']]); scene.fog = new THREE.FogExp2(0x0c3f78, 0.045); }
else if (SUNSET) scene.background = grad([[0, '#3b2a6e'], [0.35, '#c56a9a'], [0.5, '#ffb07a'], [1, '#ffb07a']]);
else scene.background = grad([[0, '#6cc4ff'], [0.5, '#bfe8ff'], [1, '#bfe8ff']]);

// 水族箱切面：前面那片＝看得到海裡；上緣一條白浪
const SEA = SUNSET ? 0x4a2f7a : 0x0f5fae;
if (!UNDER) {
  const water = new THREE.Mesh(new THREE.BoxGeometry(80, 30, 46), new THREE.MeshBasicMaterial({ color: SEA, transparent: true, opacity: SUNSET ? 0.5 : 0.42, depthWrite: false }));
  water.position.set(0, -15, -17); water.renderOrder = 5; scene.add(water);
  const foam = new THREE.Mesh(new THREE.BoxGeometry(80, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); foam.position.set(0, 0, 6.05); scene.add(foam);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 46), new THREE.MeshStandardMaterial({ color: SUNSET ? 0x8a6a8f : 0xe8d39a, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -11, -17); scene.add(floor);
} else {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0xd9c48a, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; scene.add(floor);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(1.6 + i * 0.2, 30, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide })); r.position.set(-9 + i * 3.5, 9, -6 - i); r.rotation.z = 0.25; scene.add(r); }
}
// 海草＋珊瑚
const kelp = (x, z, h, col = 0x3fae6a) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(x + Math.sin(i * 1.3) * 0.35, (UNDER ? -3.2 : -11) + i * h / 6, z)); scene.add(new THREE.Mesh(sweep(pts, u => 0.16 * (1 - 0.6 * u)).geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }))); };
if (SHOT === 'fold') { /* 岩縫裡不長海草 */ }
else if (UNDER) { [[-6, -4, 5], [-4.8, -6, 6.5], [5.5, -5, 5.5], [7, -8, 7], [-8, -9, 7]].forEach(a => kelp(...a)); }
else { [[-9, -2, 5], [-7.5, -4, 6], [8, -3, 6], [10, -6, 7]].forEach(a => kelp(...a)); }

// ── 圓角方塊（擠出成形）──
function rrS(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function rbox(w, h, d, mat, r = 0.08) { const b = Math.min(r, d / 2 - 0.005); const g = new THREE.ExtrudeGeometry(rrS(w - 2 * b, h - 2 * b, Math.min(r, (Math.min(w, h) - 2 * b) / 2 - 0.001)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(g, mat); }
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };

// ── 小鴨機器人（照 Microduck 的結構：方圓頭＋側邊相機眼、扁鴨嘴、黑色分節長脖子、三角髖板、胖腳；淺藍＋橘，不放標誌）──
function duck(mood = 'panic', skate = true) {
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
    k.add(at(rbox(0.3, 0.6, 0.34, black, 0.06), s * 0.36, -0.9, 0.02));
    servo(s * 0.36, -0.58, 0.02);
    k.add(at(rbox(0.3, 0.5, 0.34, black, 0.06), s * 0.36, -0.3, -0.02));
    servo(s * 0.36, -0.05, 0.0);
    const tri = new THREE.Shape(); tri.moveTo(-0.35, 0.25); tri.lineTo(0.3, 0.2); tri.lineTo(0.05, -0.45); tri.closePath();
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 3 }), blue);
    k.add(at(plate, s * 0.52, -0.25, 0.0, 0, Math.PI / 2, 0));
  }
  k.add(at(rbox(0.95, 0.55, 0.8, blue, 0.18), 0, 0.22, -0.08));
  for (let i = 0; i < 3; i++) k.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), black), 0.49, 0.3 - i * 0.1, 0.1 + (i % 2) * 0.08));
  [[0, 0.62, 0.12], [0, 0.98, 0.24], [0, 1.32, 0.36]].forEach(([x, y, z], i) => { k.add(at(rbox(0.24, 0.34, 0.26, black, 0.05), x, y, z, -0.25)); if (i < 2) servo(0, y + 0.18, z + 0.05); });
  const head = new THREE.Group(); head.position.set(0, 1.72, 0.55); head.rotation.x = mood === 'panic' ? -0.35 : 0.22; k.add(head);
  head.add(at(rbox(0.8, 0.62, 1.05, silver, 0.2), 0, 0, 0));
  head.add(at(rbox(0.86, 0.32, 1.12, blue, 0.15), 0, 0.2, -0.02));
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.075, 14, 32), orange); head.add(at(ring, s * 0.42, -0.02, 0.18, 0, Math.PI / 2, 0));
    head.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24), black), s * 0.43, -0.02, 0.18, 0, 0, Math.PI / 2));
    head.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), s * 0.47, 0.03, 0.22));
    if (mood === 'happy') head.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7dffb0 })), s * 0.475, 0.0, 0.18, 0, s * Math.PI / 2, 0));
  }
  head.add(at(rbox(0.88, 0.1, 0.55, orange, 0.04), 0, -0.34, 0.5));
  head.add(at(rbox(0.84, 0.09, 0.5, yellow, 0.04), 0, mood === 'panic' ? -0.55 : -0.44, 0.45, mood === 'panic' ? 0.35 : 0));
  return g;
}

// ── 卡通鯊魚（圓胖、白肚、大亮眼、張嘴笑：好笑不嚇人）──
function shark(open = 0.8, wink = false) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x3c9be0, roughness: 0.35 });
  const belly = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.4 });
  const pts = [[-3.0, 0.15, 0], [-1.8, 0.1, 0], [-0.3, 0.05, 0], [1.1, 0.0, 0], [2.1, -0.05, 0]].map(p => new THREE.Vector3(...p));
  g.add(new THREE.Mesh(sweep(pts, u => 0.18 + 1.15 * Math.pow(Math.sin(Math.PI * Math.min(0.999, u * 0.88 + 0.06)), 0.7), 60, 28).geo, skin));
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), belly); bel.scale.set(1.75, 0.78, 1.12); bel.position.set(0.85, -0.42, 0); g.add(bel);
  const fin = (x, y, z, sx, rz, rx = 0) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 16), skin); m.scale.set(sx, 1, 0.3); g.add(at(m, x, y, z, rx, 0, rz)); };
  fin(-0.4, 1.35, 0, 1, 0.45); fin(-3.35, 0.75, 0, 0.9, 0.75); fin(-3.25, -0.45, 0, 0.65, 2.4);
  fin(0.5, -0.8, 1.0, 0.8, 2.2, -0.8); fin(0.5, -0.8, -1.0, 0.8, 2.2, 0.8);
  for (let i = 0; i < 3; i++) for (const z of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), new THREE.MeshStandardMaterial({ color: 0x2a6ea6 })), 0.25 - i * 0.18, 0.0, z * 1.02, 0, 0, 0.15));
  // 大眼睛
  for (const z of [-1, 1]) {
    if (wink && z === -1) { g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20), new THREE.MeshStandardMaterial({ color: 0x3c9be0, roughness: 0.35 })), 1.45, 0.55, -0.62)); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: 0x14161c })), 1.6, 0.48, -0.98, 0, Math.PI - 0.5, Math.PI)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.6 })), 1.75, 0.05, -1.0)); continue; }
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 })), 1.45, 0.55, z * 0.62));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16), new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.1, metalness: 0.2 })), 1.68, 0.55, z * 0.8));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), 1.86, 0.66, z * 0.92));
  }
  for (const z of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0x1b3550 })), 2.25, 0.15, z * 0.18));
  // 笑開的嘴：深紅口腔＋粉舌頭＋上下兩排圓牙
  const mouth = new THREE.Group(); mouth.position.set(1.95, -0.32, 0); g.add(mouth);
  const inside = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 18), new THREE.MeshStandardMaterial({ color: 0x9e1d3a, roughness: 0.6 })); inside.scale.set(0.55, 0.2 + open * 0.55, 1.05); mouth.add(inside);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshStandardMaterial({ color: 0xff7d8f, roughness: 0.6 })); tongue.scale.set(0.8, 0.35, 1.3); tongue.position.set(0.12, -0.12 - open * 0.15, 0); mouth.add(tongue);
  const tooth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  for (let i = -4; i <= 4; i++) for (const up of [1, -1]) { const a = i / 4 * 1.05, t = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 10), tooth); t.position.set(0.18 + Math.cos(a) * 0.1, up * (0.08 + open * 0.26) - (up > 0 ? 0 : Math.abs(i) * 0.012), Math.sin(a) * 0.6); t.rotation.z = up > 0 ? Math.PI : 0; mouth.add(t); }
  return g;
}

// ── 能量光核（有機：多層光暈＋粒子）──
function core(r, inflow = 0) {
  const g = new THREE.Group();
  const layers = [[1, 0xffffff, 0.95], [1.5, 0xa8f0ff, 0.45], [2.3, 0xc9a2ff, 0.22], [3.4, 0xff9ccf, 0.1]];
  layers.forEach(([k, c, o]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r * k, 32, 20), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(m); });
  const pl = new THREE.PointLight(0xa8f0ff, 30 * r, 12); g.add(pl);
  for (let i = 0; i < inflow; i++) { // 往光核流的光點＋尾巴
    const a = i * 2.399, d = 2.2 + (i % 7) * 0.55, y = Math.sin(i * 1.7) * 1.6;
    const p = new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d * 0.6);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })); dot.position.copy(p); g.add(dot);
    const tailPts = [p, p.clone().multiplyScalar(1.25).add(new THREE.Vector3(0.3, 0.2, 0))];
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tailPts), new THREE.LineBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.5 })));
  }
  return g;
}
const bubbles = (x, y, z, n, spread = 1) => { for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (i % 4) * 0.04, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.55, roughness: 0, clearcoat: 1, depthWrite: false })); b.position.set(x + Math.sin(i * 2.1) * 0.4 * spread, y + i * 0.32, z + Math.cos(i * 1.3) * 0.3); scene.add(b); } };
const ghost = (obj, op) => { obj.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return obj; };
const place = (o, x, y, z, s = 1, ry = 0, rz = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; o.rotation.z = rz; scene.add(o); return o; };
const awa = (pose, x, y, z, s, ry = 0) => place(awaluz(pose), x, y, z, s, ry);

const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 300);
const ui = document.getElementById('ui');

if (SHOT === 'fall') { // ① 危機：溜冰溜出碼頭、落海；水下鯊魚影子逼近
  const pier = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 6), new THREE.MeshStandardMaterial({ color: 0xa87a52, roughness: 0.9 })); pier.position.set(-8.2, 1.4, 2); scene.add(pier);
  for (const x of [-11.5, -8.5, -5.5]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 14, 12), new THREE.MeshStandardMaterial({ color: 0x7a5236 })); post.position.set(x, -5.5, 3.5); scene.add(post); }
  [[-3.6, 2.5, 0.15], [-2.7, 2.75, 0.28]].forEach(([x, y, o]) => place(ghost(duck('panic'), o), x, y, 2, 0.7, 0.9, -0.4));
  place(duck('panic'), -1.6, 2.5, 2, 0.85, 0.9, -0.9);
  const arc = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arc.push(new THREE.Vector3(-3.8 + u * 3.6, 2.2 + Math.sin(u * Math.PI) * 1.0 - u * 2.5, 2.2)); }
  const dl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.18, gapSize: 0.14 })); dl.computeLineDistances(); scene.add(dl);
  place(shark(0.2), 1.6, -5.2, -1, 0.8, Math.PI * 0.95);
  camera.position.set(-1, 1.0, 16); camera.lookAt(-1, -0.8, 0);
  ui.innerHTML = `<div class="hud"><div class="bar"><i style="width:22%;background:#ff5a6e"></i></div><span>SYNC 22%</span></div>
    <div class="sys warn">⚠ WARNING！</div><div class="sub warn">大型敵對單位接近</div><div class="cap">我沒帶游泳裝備啊！！</div>`;
}
if (SHOT === 'sync') { // ② 找到節奏：Awaluz7 吸氣集氣，光核慢慢脹大（停＝子彈時間在下一格前）
  place(duck('panic'), -1.6, 2.5, -1.0, 0.7, 0.7, 0.5); bubbles(-1.8, 3.6, -1.2, 9);
  place(shark(0.6), 3.6, 2.6, -4.5, 0.75, Math.PI * 1.12);
  awa('land', 0, -1.2, 1, 0.75, 0.2);
  const c = core(0.45, 48); c.position.set(0, 1.25, 1.2); scene.add(c);
  camera.position.set(0.4, 0.6, 9.5); camera.lookAt(0, 1.0, 0);
  ui.innerHTML = `<div class="hud"><div class="bar"><i style="width:58%;background:#7fe9ff"></i></div><span>SYNC 58%</span></div>
    <div class="sys">同步序列啟動</div><div class="cap">把海裡的光，慢慢收進來</div>`;
}
if (SHOT === 'blast') { // ③ 克服挑戰：吐氣發功，水柱把小鴨打出水面，鯊魚跳起來咬空
  awa('land', 0, -6.5, 1.5, 0.75, 0.1);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 13, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(0, 0.6, 1.5); scene.add(beam);
  const c = core(0.35); c.position.set(0, -4.9, 1.7); scene.add(c);
  for (let i = 0; i < 5; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0 + i * 0.15, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 - i * 0.08, blending: THREE.AdditiveBlending })); ring.rotation.x = Math.PI / 2; ring.position.set(0, -3 + i * 1.8, 1.5); scene.add(ring); }
  // 水花
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, d = new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.06, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.8, roughness: 0, clearcoat: 1 })); d.position.set(Math.cos(a) * (1.2 + (i % 4) * 0.4), 0.4 + (i % 5) * 0.45, 1.5 + Math.sin(a) * 0.8); scene.add(d); }
  place(duck('happy'), -0.6, 4.4, 1.5, 0.9, 0.5, 0.25);
  const sk = place(shark(0.05), 2.6, 2.6, 0.5, 0.7, 0, 1.95);
  camera.position.set(0, 0.8, 20); camera.lookAt(0, 0.8, 0);
  ui.innerHTML = `<div class="hud"><div class="bar"><i style="width:100%;background:linear-gradient(90deg,#7fe9ff,#c9a2ff,#ff9ccf)"></i></div><span>SYNC 100%</span></div>
    <div class="snap" style="left:640px;top:520px">喀！</div><div class="sys good">PERFECT SYNC</div>`;
}
if (SHOT === 'safe' || SHOT === 'save') { // ④ 回到平靜：夕陽、平靜海面，小鴨坐在 Awaluz7 頭上漂；⑤ 存檔點
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.26, 16, 40), new THREE.MeshStandardMaterial({ color: 0xff7a9a, roughness: 0.5 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, -0.05, 2); scene.add(ring);
  awa('land', 0, 0.2, 2, 0.6, 0.15);
  place(duck('happy', false), 0.05, 2.3, 2.0, 0.55, 0.35);
  const sunM = core(1.6); sunM.position.set(-3, 1.2, -36); scene.add(sunM);
  camera.position.set(0, 1.9, 13); camera.lookAt(0, 1.5, 0);
  ui.innerHTML = SHOT === 'safe'
    ? `<div class="sys good">STAGE CLEAR</div><div class="zone">SAFE ZONE</div><div class="cap soft">只剩風聲和海浪</div>`
    : `<div class="pause"><div class="pt">GAME PAUSED</div><img src="../品牌/logo-simple-color-whitevisor.svg"><div class="tag">深呼吸，用遊戲學習</div><div class="msg">隨時歡迎回到這裡存檔。</div><div class="save">💾 GAME SAVED</div></div>`;
}
// ── v2.1 共用小道具 ──
const rockMat = (c = 0x6b5a8a) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true });
const rock = (x, y, z, sx, sy, sz, c, ry = 0) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMat(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
const coral = (x, y, z, s = 1, c = 0xff8a6a) => { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); [[0, 0, 0, 0.5], [0.45, 0.35, 0.1, 0.35], [-0.4, 0.45, -0.1, 0.38], [0.1, 0.8, 0.05, 0.3], [-0.15, 1.1, 0.1, 0.22]].forEach(([a, b, d, r]) => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat), a, b, d))); return place(g, x, y, z, s); };
function spiralShell(col, glow = 0.6) { // 旋轉貝殼：沿螺旋掃出
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 4, r = 0.75 * (1 - t * 0.85); pts.push(new THREE.Vector3(Math.cos(a) * r, t * 1.3, Math.sin(a) * r)); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(sweep(pts, u => 0.42 * (1 - u * 0.8), 80, 16).geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: glow, roughness: 0.35 })));
  const pl = new THREE.PointLight(col, 8 * glow, 5); pl.position.y = 0.6; g.add(pl);
  return g;
}
const stream = (pts, col = 0x9ff4ff, r = 0.16, op = 0.28) => scene.add(new THREE.Mesh(sweep(pts.map(p => new THREE.Vector3(...p)), () => r, 60, 12).geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })));
const glowRing = (r, x, y, z, op = 0.7, col = 0x9ff4ff, rx = 0, arc = Math.PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 64, arc), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.rotation.x = rx; scene.add(m); return m; };
const silhouette = (obj, col, op) => { obj.traverse(m => { if (m.material) m.material = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }); }); return obj; };
// 海底摺疊機＝沿用 duo-domino/anim.html 的折疊機（D 形、兩層、拋光銀邊、雙鏡頭模組；無品牌）
// t=0 闔起來立著擋路（鏡頭模組朝觀眾）｜0<t<1 像書一樣打開｜t=1 攤平躺下＝發光地板
function dShape(w, h, rl, rr) { const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  s.moveTo(x0 + rl, y0); s.lineTo(x1 - rr, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rr); s.lineTo(x1, y1 - rr); s.quadraticCurveTo(x1, y1, x1 - rr, y1);
  s.lineTo(x0 + rl, y1); s.quadraticCurveTo(x0, y1, x0, y1 - rl); s.lineTo(x0, y0 + rl); s.quadraticCurveTo(x0, y0, x0 + rl, y0); return s; }
const PW = 1.0, PH = 1.3, PT = 0.065;
const bodyGeo = new THREE.ExtrudeGeometry(dShape(PW, PH, 0.05, 0.34), { depth: PT, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 }); bodyGeo.translate(0, PH / 2, -PT - 0.02);
const scrGeo = new THREE.ShapeGeometry(dShape(PW - 0.08, PH - 0.08, 0.04, 0.3), 16); scrGeo.translate(0, PH / 2, 0);
{ const uv = scrGeo.attributes.uv, p = scrGeo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + (PW - 0.08) / 2) / (PW - 0.08), (p.getY(i) - 0.04) / (PH - 0.08)); }
const pMetal = new THREE.MeshStandardMaterial({ color: 0xf2f3f6, metalness: 1.0, roughness: 0.12 });
const pBack = [0xeee4d3, 0xd3c6f3, 0xf6c0da].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
const pLens = new THREE.MeshPhysicalMaterial({ color: 0x3a0f22, roughness: 0.05, metalness: 0.2, clearcoat: 1 });
const pBump = new THREE.MeshPhysicalMaterial({ color: 0xf7f4ee, roughness: 0.25, clearcoat: 1 });
const scrTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 340); g.addColorStop(0, '#7fe9ff'); g.addColorStop(1, '#8b5cf6'); x.fillStyle = g; x.fillRect(0, 0, 256, 340);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(128, 80); x.lineTo(196, 170); x.lineTo(152, 170); x.lineTo(152, 260); x.lineTo(104, 260); x.lineTo(104, 170); x.lineTo(60, 170); x.closePath(); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); t.rotation = Math.PI; return t; })();
const scrOn = new THREE.MeshBasicMaterial({ map: scrTex }), scrOff = new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.15, metalness: 0.3 });
function foldDev(t, kind = 0) {
  const g = new THREE.Group(), lit = t > 0.3 ? scrOn : scrOff;
  const B = new THREE.Group(); g.add(B); // 有鏡頭的那半（背面朝 +z）
  B.add(new THREE.Mesh(bodyGeo, [pBack[kind], pMetal]));
  const bump = rbox(0.64, 0.32, 0.05, pBump, 0.02); bump.position.set(-0.1, PH - 0.26, 0.02); B.add(bump);
  for (const x of [-0.27, -0.02]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 32), pLens); l.rotation.x = Math.PI / 2; l.position.set(x, PH - 0.26, 0.06); B.add(l); const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 32), pMetal); r.position.set(x, PH - 0.26, 0.085); B.add(r); }
  const sB = new THREE.Mesh(scrGeo, lit); sB.rotation.y = Math.PI; sB.position.z = -PT - 0.045; B.add(sB);
  const zH = -PT - 0.07; const P = new THREE.Group(); P.position.set(-PW / 2, 0, zH); g.add(P); // 鉸鏈
  const A = new THREE.Group(); A.position.set(PW / 2, 0, -zH - (PT + 0.05)); P.add(A);
  A.add(new THREE.Mesh(bodyGeo, [pBack[kind], pMetal]));
  const sA = new THREE.Mesh(scrGeo, lit); sA.position.z = 0.005; A.add(sA);
  P.rotation.y = -Math.PI * t; // 0 闔上 → π 攤開
  P.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, PH - 0.06, 16), pMetal), 0, PH / 2, 0));
  if (t > 0.98) { g.rotation.x = Math.PI / 2; g.position.y = 0.09; } // 攤平躺下，螢幕朝上
  return g;
}

if (SHOT === 'dock') { // ① 鉤子：陽光碼頭溜冰轉圈，碼頭下面掠過一道巨大黑影
  const wood = new THREE.MeshStandardMaterial({ color: 0xb8875c, roughness: 0.85 });
  for (let i = 0; i < 9; i++) { const p = rbox(0.78, 0.22, 5.5, wood, 0.05); p.position.set(-3.2 + i * 0.8, 1.5, 1.8); scene.add(p); }
  for (const x of [-3, 0, 3]) for (const z of [0, 3.6]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 14, 12), new THREE.MeshStandardMaterial({ color: 0x7a5236 })); post.position.set(x, -5.5, z); scene.add(post); }
  [[0.35, 0.15], [-0.35, 0.3]].forEach(([ry, o]) => place(ghost(duck('happy'), o), 0.2, 3.3, 2.3, 1.15, ry + 0.9));
  place(duck('happy'), 0.2, 3.3, 2.3, 1.15, -0.35);
  glowRing(0.9, 0.2, 1.7, 2.3, 0.75, 0xffffff, Math.PI / 2, Math.PI * 1.4); // 冰刀轉圈的白線
  place(silhouette(shark(0.1), 0x062440, 0.55), -0.5, -3.2, 0, 1.25, Math.PI * 0.05);
  camera.position.set(0, 1.0, 16); camera.lookAt(0, -0.4, 0);
  ui.innerHTML = `<div class="combo" style="left:90px;top:330px">PERFECT DRIFT ×5 ✨</div><div class="cap">完美漂移！等等……那是什麼？</div><div class="alert" style="left:820px;top:1260px">！</div>`;
}
if (SHOT === 'cave') { // ① 珊瑚洞：Awaluz7 在整理貝殼，警示貝殼亮紅光、投影出小鴨被追
  rock(0, 3.6, -6, 9, 2.6, 3, 0x5a4778); rock(-4.2, 0, -5, 2.2, 5, 2.5, 0x5a4778); rock(4.2, 0, -5, 2.2, 5, 2.5, 0x5a4778);
  coral(-2.0, -3.2, -0.5, 1.1, 0xff8a6a); coral(2.1, -3.2, -1.0, 1.2, 0xffb04a); coral(-1.2, -3.2, -3, 0.9, 0xd36ad9);
  awa('', -0.4, -0.35, 0.8, 0.62, -0.45);
  [[-1.35, 0.1, 1.6, 0xffe2b8], [0.6, 0.0, 1.8, 0xb8f0ff], [-0.9, -0.5, 2.2, 0xffc6e0]].forEach(([x, y, z, c]) => place(spiralShell(c, 0.15), x, y, z, 0.28));
  const alarm = place(spiralShell(0xff3b4a, 1.4), 1.2, -1.6, 1.6, 0.4);
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xff4a5a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); holo.position.set(0.9, 2.7, 0.6); scene.add(holo);
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.6, 1.8)), new THREE.LineBasicMaterial({ color: 0xff8a95 })); frame.position.copy(holo.position); scene.add(frame);
  place(silhouette(duck('panic'), 0xffc2c8, 0.85), 0.35, 2.75, 0.7, 0.33, 0.6, -0.3);
  place(silhouette(shark(0.7), 0xff6f7d, 0.7), 1.55, 2.5, 0.7, 0.22, Math.PI);
  stream([[1.2, -1.2, 1.6], [1.1, 0.4, 1.2], [0.9, 1.8, 0.7]], 0xff6f7d, 0.05, 0.4);
  camera.position.set(0, 0.8, 9.5); camera.lookAt(0, 0.8, 0);
  ui.innerHTML = `<div class="sys good">RESCUE MISSION START</div><div class="sub">新任務：救出小鴨</div><div class="cap">收到求救訊號！玩家一號，出擊！</div>`;
}
if (SHOT === 'shield') { // ② 泡泡護盾：鯊魚撞上去，泡泡像果凍一樣被壓扁（BOING）
  rock(-3.2, 0.5, -2, 1.6, 4.5, 2, 0xff8a6a); rock(3.6, -1.5, -3, 1.6, 3.5, 2, 0xd36ad9);
  coral(-1.8, -3.2, 1.0, 0.9, 0xffb04a);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1.55, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.22, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, depthWrite: false }));
  bub.scale.set(0.84, 1.1, 1); bub.position.set(-0.55, 1.6, 0.5); scene.add(bub);
  glowRing(1.5, -0.55, 1.6, 0.5, 0.35, 0xffffff); glowRing(1.75, -0.55, 1.6, 0.5, 0.18, 0xffffff);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); hl.scale.set(1.6, 0.6, 0.3); hl.position.set(-1.05, 2.8, 1.7); hl.rotation.z = 0.5; scene.add(hl);
  place(duck('panic'), -0.6, 1.75, 0.5, 0.55, 0.6, 0.2);
  place(shark(0.95), 2.35, 1.75, -0.6, 0.62, Math.PI * 0.92, 0.05);
  awa('kick', -1.3, -1.0, 2.0, 0.5, 0.5);
  glowRing(1.95, -0.55, 1.6, 0.5, 0.8, 0x9ff4ff, 0, Math.PI * 1.5); // 觸手畫出的光圈
  camera.position.set(0, 0.8, 9.5); camera.lookAt(0, 0.9, 0);
  ui.innerHTML = `<div class="sys good">SHIELD ACTIVATED!</div><div class="snap" style="left:560px;top:400px">BOING!</div><div class="cap">防禦技能！泡泡護盾！</div>`;
}
if (SHOT === 'maze') { // ② 迷宮：三個旋轉貝殼接成往上的水道，Awaluz7 聚能（光核脹大）
  rock(-3.4, 0, -3, 1.4, 5, 2, 0xff8a6a); rock(3.4, 0.5, -3.5, 1.4, 5.5, 2, 0xd36ad9); rock(0, 5.3, -7, 6, 1.5, 2, 0x5a4778);
  const S = [[-1.15, -3.0, 2.2, 0xffb04a], [0.0, -3.1, -0.6, 0x6fe39a], [1.15, -3.0, 2.2, 0x5ac8ff]];
  S.forEach(([x, y, z, c], i) => place(spiralShell(c, 0.5 + i * 0.4), x, y + 0.5, z, 0.6));
  S.forEach(([x, y, z]) => stream([[x, y + 0.6, z], [x * 0.7, y + 2.5, z * 0.5], [x * 0.25, 2.4, -0.5], [0, 5.5, -1]], 0x9ff4ff, 0.12, 0.22));
  awa('land', 0, -1.0, 1.2, 0.6, 0.1);
  const c = core(0.3, 56); c.position.set(0, 1.4, 1.4); scene.add(c);
  kelp(-2.1, 0.4, 5.5, 0x2f9a5a); kelp(-1.8, 0.2, 5.0, 0x3fae6a);
  place(duck('panic'), -1.9, 2.4, 0.3, 0.45, 0.9, 0.15);
  place(ghost(shark(0.6), 0.35), 2.2, 3.4, -7, 0.6, Math.PI * 1.1);
  camera.position.set(0, 0.4, 9.5); camera.lookAt(0, 0.4, 0);
  ui.innerHTML = `<div class="hud"><div class="bar"><i style="width:70%;background:#7fe9ff"></i></div><span>ENERGY 60%</span></div><div class="sys">PUZZLE 2 / 3</div><div class="cap">能量槽還沒滿！再撐三秒！</div>`;
}
if (SHOT === 'fold') { // ③ 招牌關卡：岩縫裡的海底摺疊機，打開一台就多一格路；子彈時間＝鯊魚凍在半空
  rock(-2.9, 1, -4, 1.5, 7, 9, 0x4e3f6e); rock(2.9, 1, -4, 1.5, 7, 9, 0x4e3f6e);
  const Y = -2.9; scene.fog.density = 0.022;
  [[1, 2.4], [1, 1.0], [1, -0.4], [1, -1.8]].forEach(([t, z], i) => place(foldDev(t, i % 3), 0.5, Y, z - 0.6, 1.3));
  place(foldDev(0.55, 1), 0.3, Y, -3.6, 1.6, 0.25);
  [[-0.9, -4.6, 0], [0.4, -4.9, 2], [1.5, -4.6, 1], [-0.2, -5.6, 0]].forEach(([x, z, k]) => place(foldDev(0, k), x, Y, z, 1.7, -0.1 + x * 0.08));
  awa('kick', -1.15, -2.0, -2.6, 0.48, -0.6);
  const c = core(0.28, 30); c.position.set(-1.25, -0.35, -2.4); scene.add(c);
  place(duck('panic'), 0.55, -1.75, 0.2, 0.42, -0.3);
  place(shark(1.0), 2.0, 0.6, 1.2, 0.5, Math.PI * 0.9, -0.12); // 從後面追來，張嘴凍在半空
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.04, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.6, roughness: 0, clearcoat: 1 })); b.position.set(Math.sin(i * 2.3) * 1.6, -1 + (i % 7) * 0.7, 2.5 - (i % 4)); scene.add(b); }
  camera.position.set(0, 1.3, 10.5); camera.lookAt(0, -1.3, -4);
  ui.innerHTML = `<div class="tint"></div><div class="hud"><div class="bar"><i style="width:85%;background:#7fe9ff"></i></div><span>SYNC 85%</span></div><div class="sys">SLOW MOTION ACTIVATED</div><div class="cap">牠怎麼卡住了？是 Bug 嗎？</div>`;
}
if (SHOT === 'rock') { // ④ 安全區：夕陽、溫暖的岩石，兩個並排坐；鯊魚遠遠游走
  rock(0, -0.2, 2, 2.6, 0.9, 1.5, 0xa86a5a);
  awa('', -0.75, 1.15, 2.1, 0.48, 0.35);
  place(duck('happy', false), 0.95, 1.9, 2.2, 0.48, -0.5);
  bubbles(-0.6, 2.4, 2.4, 6, 0.6);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x3c6fa0 })); fin.scale.z = 0.3; fin.position.set(4.5, 0.3, -12); fin.rotation.z = 0.4; scene.add(fin);
  stream([[4.5, 0.05, -12], [6.5, 0.05, -12.5], [9, 0.05, -13]], 0xffe0c0, 0.05, 0.4);
  const sunM = core(1.6); sunM.position.set(-3, 1.2, -36); scene.add(sunM);
  camera.position.set(0, 1.9, 12); camera.lookAt(0, 1.4, 0);
  ui.innerHTML = `<div class="sys good">CHECKPOINT REACHED</div><div class="cap soft">原來英雄也可以按暫停？</div>`;
}
if (SHOT === 'egg') { // 片尾彩蛋：鯊魚叼著小鴨掉的溜冰鞋浮上來，放在岩石上，害羞眨眼
  rock(-0.6, -0.2, 2, 2.4, 0.9, 1.5, 0xa86a5a);
  awa('', -1.4, 1.15, 2.1, 0.42, 0.5);
  place(duck('happy', false), -0.05, 1.75, 2.2, 0.42, 0.6);
  const sk = new THREE.Group(); const om = new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.45 }), ym = new THREE.MeshStandardMaterial({ color: 0xffc21f }), bm = new THREE.MeshStandardMaterial({ color: 0x1d1f24 });
  sk.add(at(rbox(0.5, 0.26, 0.8, om, 0.1), 0, 0, 0)); sk.add(at(rbox(0.52, 0.09, 0.82, ym, 0.04), 0, -0.17, 0)); for (const z of [-0.25, 0.25]) sk.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18), bm), 0, -0.3, z, 0, 0, Math.PI / 2));
  const sh2 = shark(0.35, true); sh2.add(at(sk, 2.45, -0.3, 0.1, 0.3, 0.4, 0.2)); place(sh2, 2.0, 0.15, 2.0, 0.62, -Math.PI * 0.75, 0.35);
  for (let i = 0; i < 3; i++) glowRing(0.9 + i * 0.4, 1.6, 0.02, 1.6, 0.5 - i * 0.12, 0xffffff, Math.PI / 2);
  const sunM = core(1.6); sunM.position.set(-3, 1.2, -36); scene.add(sunM);
  camera.position.set(0, 1.9, 12); camera.lookAt(0.3, 1.2, 0);
  ui.innerHTML = `<div class="sys good">🎁 SECRET ENDING</div><div class="sub">隱藏結局解鎖</div><div class="cap soft">……要一起玩嗎？</div>`;
}
renderer.render(scene, camera);
document.title = 'READY';
