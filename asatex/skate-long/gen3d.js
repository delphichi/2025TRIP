// 2.5D 測試（10/30 用戶：地形用 3D、Awaluz7 維持 2D）：Three.js 低多邊形 Iquique 海岸滑板場 ＋ 2D Awaluz7 疊在上面
// node gen3d.js → test3d_<name>.png（需要本機伺服器開在 asatex/，port 8766）
const fs = require('fs'), { execFileSync, spawn } = require('child_process');
const F = require('./frames.js');
const SHOTS = [
  { name: 'rail', cyc: 1, seg: 'rail', u: 0.45, st: 1, hud: ['out', 4, 6, 1, 0.52, 9, 6830, '沿著扶手滑下去，長長吐氣 —— 吐越慢滑越穩'] },
  { name: 'air', cyc: 1, seg: 'air', u: 0.45, st: 2, hud: ['hold', 2, 4, 2, 0.84, 14, 15420, '衝上去，在空中輕輕停住 —— 不舒服就跳過停氣', '2.4'] },
  { name: 'deck', cyc: 1, seg: 'deck', u: 0.5, st: 0, hud: ['in', 3, 4, 0, 0.2, 3, 1240, '平台上，慢慢吸飽 —— 吸氣 4 秒'] },
];
// 跑道輪廓（世界 px → 3D 單位：x/100，高度 (LOW - y)/100）
const prof = []; for (let wx = 0; wx < F.L * 3; wx += 5) { const g = F.groundAt(wx); prof.push(g === null ? null : [wx / 100, (F.LOW - g) / 100]); }
const SKY = [['#8fd3ff', '#e4f5ff'], ['#5fc8ff', '#d8fbff'], ['#ff8a7a', '#ffd59e']];
function page(sh) {
  const camX = sh.cyc * F.L + F.X[sh.seg][0] + F.SEG[sh.seg] * sh.u, r = F.riderAt(camX), ang = F.angAt(camX);
  const rider = F.riderSVG(0, 0, ang, r.ph, 40, r.n === 'air' ? -18 : 0);
  const fx = r.ph === 'out' ? [[-150, -170, 22], [-230, -210, 16], [-300, -150, 12]].map(([a, b, rr]) => `<circle cx="${a}" cy="${b}" r="${rr}" fill="#fff" stroke="${F.COL.out}" stroke-width="4"/>`).join('') :
    r.ph === 'hold' ? `<ellipse cx="0" cy="-150" rx="190" ry="210" fill="${F.COL.hold}" opacity=".18"/>` : '';
  return `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:linear-gradient(${SKY[sh.st][0]},${SKY[sh.st][1]})}
  canvas,svg{position:absolute;left:0;top:0}</style>
  <script type="importmap">{"imports":{"three":"/evolution/vendor/three.module.js"}}</script>
  <svg id="ov" width="1920" height="1080" viewBox="0 0 1920 1080" style="z-index:2"><g id="rider">${fx}${rider}</g>${F.hud(...sh.hud)}</svg>
  <script type="module">
  import * as THREE from 'three';
  const PROF = ${JSON.stringify(prof)}, RX = ${camX / 100}, RY = ${(F.LOW - r.y) / 100}, ST = ${sh.st};
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(1920, 1080); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(R.domElement);
  const S = new THREE.Scene(); S.fog = new THREE.Fog('${SKY[sh.st][1]}', 45, 140);
  const cam = new THREE.PerspectiveCamera(32, 1920 / 1080, 0.1, 300);
  cam.position.set(RX + 1.8, RY + 2.6, 21); cam.lookAt(RX + 1.8, RY + 1.4, 0);
  S.add(new THREE.HemisphereLight(0xffffff, ${sh.st === 2 ? "0xb57ad8" : "0xe6c58f"}, 1.4));
  const sun = new THREE.DirectionalLight(${sh.st === 2 ? '0xffc49a' : '0xffffff'}, 2.2); sun.position.set(RX - 8, 20, 14); sun.target.position.set(RX, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 15, bottom: -10, far: 80 }); S.add(sun, sun.target);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, ...o });
  const DEPTH = 5;
  // 跑道：把輪廓切成連續段，各自擠出成立體
  let run = []; const runs = [];
  for (const p of PROF) { if (p) run.push(p); else if (run.length) { runs.push(run); run = []; } } if (run.length) runs.push(run);
  const deckC = ${JSON.stringify(['#ece6f6', '#f3e3c4', '#efd9f2'])}[ST], sideC = ${JSON.stringify(['#b9a6e6', '#d9b47a', '#a77fc9'])}[ST];
  for (const rr of runs) {
    const sh = new THREE.Shape(); sh.moveTo(rr[0][0], -3); for (const [x, y] of rr) sh.lineTo(x, y); sh.lineTo(rr[rr.length - 1][0], -3); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: DEPTH, bevelEnabled: false }); g.translate(0, 0, -DEPTH / 2);
    const m = new THREE.Mesh(g, [M(sideC), M(deckC)]); m.castShadow = m.receiveShadow = true; S.add(m);
    // 金屬邊
    const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, DEPTH, 10), M('#cfd6e4', { metalness: 0.6, roughness: 0.3, flatShading: false }));
    cop.rotation.x = Math.PI / 2; cop.position.set(rr[rr.length - 1][0], rr[rr.length - 1][1], 0); S.add(cop);
  }
  // 扶手、護欄（每圈）
  const L = ${F.L / 100}, X = ${JSON.stringify(Object.fromEntries(Object.entries(F.X).map(([k, v]) => [k, v.map(a => a / 100)])))};
  const TOPY = ${(F.LOW - F.TOP) / 100}, MIDY = ${(F.LOW - F.MID) / 100}, LIFT = ${F.RAIL_LIFT / 100 - 0.12};
  for (let c = 0; c < 3; c++) {
    const o = c * L, a = new THREE.Vector3(o + X.rail[0], MIDY + LIFT, 0.6), b = new THREE.Vector3(o + X.rail[1], LIFT, 0.6);
    const len = a.distanceTo(b), rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 10), M('#f2c84b', { metalness: 0.4, flatShading: false }));
    rail.position.copy(a.clone().add(b).multiplyScalar(0.5)); rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); rail.castShadow = true; S.add(rail);
    for (let i = 0; i <= 4; i++) { const p = a.clone().lerp(b, i / 4), post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, LIFT + 0.1, 8), M('#3b2466')); post.position.set(p.x, p.y - (LIFT + 0.1) / 2, 0.6); S.add(post); }
    for (let i = 0; i < 6; i++) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), M('#3b2466')); post.position.set(o + 0.3 + i * 0.9, TOPY + 0.4, -2.2); S.add(post); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 8), M('#3b2466')); bar.rotation.z = Math.PI / 2; bar.position.set(o + 2.6, TOPY + 0.8, -2.2); S.add(bar);
  }
  // 海（前景，低多邊形波浪）
  const sea = new THREE.PlaneGeometry(200, 30, 120, 18); sea.rotateX(-Math.PI / 2);
  { const p = sea.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.9) * 0.12 + Math.cos(p.getZ(i) * 1.3 + p.getX(i) * 0.3) * 0.1); sea.computeVertexNormals(); }
  const seaM = new THREE.Mesh(sea, M(${JSON.stringify(['#3fa9d6', '#2bb3c9', '#c76b98'])}[ST], { roughness: 0.4 })); seaM.position.set(RX, -0.6, 16); seaM.receiveShadow = true; S.add(seaM);
  // 沙灘＋地面
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), M('#f0d9a8')); ground.rotation.x = -Math.PI / 2; ground.position.set(RX, -0.62, -24); ground.receiveShadow = true; S.add(ground);
  // 低矮彩色城市
  const cityC = [["#dfeefa","#c9e2f5","#f4f8fb","#b9d6ee"],["#fbe8d0","#f6dcc0","#fff6ea","#f0d2b0"],["#e6d9f2","#d8c6ec","#f1e9f8","#cdb8e3"]][ST];
  const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
  const winTex = (c) => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 64);
    x.fillStyle = 'rgba(120,140,170,.28)'; for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) x.fillRect(8 + q * 30, 8 + r * 30, 18, 18); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  for (let i = 0; i < 70; i++) { const w = 1.4 + rnd(i) * 1.6, h = 1.2 + rnd(i + 9) * 3.2, d = 1.5 + rnd(i + 3) * 1.5;
    const tx = winTex(cityC[i % 4]); tx.repeat.set(Math.round(w * 1.2), Math.round(h * 1.2));
    const side = new THREE.MeshStandardMaterial({ map: tx, flatShading: true, roughness: 0.85 }), roof = M(cityC[(i + 1) % 4]);
    const bm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, side, side]); bm.position.set(RX - 30 + i * 1.0 + rnd(i + 5) * 2, h / 2 - 0.6, -8 - rnd(i + 7) * 10); bm.castShadow = true; bm.receiveShadow = true; S.add(bm); }
  // 沙丘山壁（Cerro Dragón）
  const dune = new THREE.PlaneGeometry(220, 40, 90, 20);
  { const p = dune.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.max(0, (y + 20) / 40) * (6 + 5 * Math.sin(x / 7) + 3 * Math.sin(x / 2.3)) * 1.0); } dune.computeVertexNormals(); }
  const duneM = new THREE.Mesh(dune, M(${JSON.stringify(['#e9c58f', '#e6bd84', '#d99a6c'])}[ST])); duneM.rotation.x = -Math.PI / 2.15; duneM.position.set(RX, -1, -75); duneM.receiveShadow = true; S.add(duneM);
  // IQUIQUE 字牌（畫在 canvas 上，立在沙丘前）
  { const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 300; const x = cv.getContext('2d');
    const cols = ['#ff5f6d', '#ffb347', '#2fc4ae', '#5b8cff', '#a66cff', '#ff5fa2', '#ffd84a']; x.font = '900 230px Montserrat, Arial Rounded MT Bold, Arial'; x.textBaseline = 'top'; let px = 20;
    'IQUIQUE'.split('').forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = '#3b2466'; x.strokeText(ch, px, 20); x.fillStyle = cols[i]; x.fillText(ch, px, 20); px += x.measureText(ch).width + 14; });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false })); for (let k = -2; k <= 2; k++) { const sg = sign.clone(); sg.position.set(Math.round(RX / 80) * 80 + k * 80 + 8, 4.6, -40); S.add(sg); } }
  // 地標：鐘樓（白色維多利亞式）＋紅白燈塔（簡化低多邊形）
  if (ST === 0) {
    const ct = new THREE.Group(), W_ = M('#fdfbf5');
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4, 1.4), W_); b1.position.y = 2; ct.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 1.0), W_); b2.position.y = 4.8; ct.add(b2);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.4, 4), M('#7aa6d9')); roof.position.y = 6.3; roof.rotation.y = Math.PI / 4; ct.add(roof);
    const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20), M('#ffffff', { flatShading: false })); clk.rotation.x = Math.PI / 2; clk.position.set(0, 4.9, 0.52); ct.add(clk);
    ct.position.set(RX + 6, -0.6, -13); ct.traverse(o => { o.castShadow = true; }); S.add(ct);
    const lh = new THREE.Group();
    for (let k = 0; k < 4; k++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.55 - k * 0.08 - 0.08, 0.55 - k * 0.08, 1.2, 10), M(k % 2 ? '#e94f4f' : '#ffffff')); seg.position.y = 0.6 + k * 1.2; lh.add(seg); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 10), new THREE.MeshBasicMaterial({ color: '#ffe98a' })); lamp.position.y = 5.1; lh.add(lamp);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 10), M('#e94f4f')); cap.position.y = 5.7; lh.add(cap);
    lh.position.set(RX + 15, -0.6, -6); lh.traverse(o => { o.castShadow = true; }); S.add(lh);
  }
  // 滑翔傘（Iquique 招牌運動）
  // 10/30 用戶：滑翔傘改大中小、集中在左上角（用螢幕位置反推 3D 位置，遠近自然分出大小）
  const toWorld = (px, py, z) => { cam.updateMatrixWorld(); const v = new THREE.Vector3(px / 960 - 1, 1 - py / 540, 0.5).unproject(cam), d = v.sub(cam.position).normalize(); return cam.position.clone().add(d.multiplyScalar((z - cam.position.z) / d.z)); };
  [['#ff5f6d', 420, 330, -4, 1.25], ['#ffd84a', 190, 250, -16, 1.0], ['#2fc4ae', 600, 190, -30, 0.9]].forEach(([c, px, py, z, k]) => {
    const g = new THREE.Group(), wing = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2.4), M(c, { side: THREE.DoubleSide }));
    wing.scale.set(2.2, 0.55, 0.8); g.add(wing);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), M('#3b2466')); p.position.y = -2.4; g.add(p);
    for (const sx of [-1.6, 1.6]) { const a = new THREE.Vector3(sx, 0.1, 0), b = new THREE.Vector3(0, -2.4, 0), ln = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, a.distanceTo(b), 4), M('#3b2466')); ln.position.copy(a.clone().add(b).multiplyScalar(0.5)); ln.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(ln); }
    g.scale.setScalar(k); g.position.copy(toWorld(px, py, z)); g.rotation.z = -0.12; S.add(g); });
  // 棕櫚樹
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(), h = 3 + rnd(i + 20) * 1.5;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 6), M('#8a5a3c')); tr.position.y = h / 2; g.add(tr);
    for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 4), M('#2f9e6a')); fr.position.set(Math.cos(k) * 0.8, h - 0.1, Math.sin(k) * 0.8); fr.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); g.add(fr); }
    g.position.set(RX - 22 + i * 3.4 + (i % 2 ? 0 : 1.7), -0.6, (i % 2 ? -4.5 : 7.5)); if (!(i % 2)) continue; /* 10/30 用戶嫌雜：前景棕櫚樹全拿掉，只留跑道後面 */ g.traverse(o => { o.castShadow = true; }); S.add(g); }
  R.render(S, cam);
  // 2D 角色貼到 3D 位置
  const pr = new THREE.Vector3(RX, RY, 0).project(cam), up = new THREE.Vector3(RX, RY + 1, 0).project(cam);
  const sx = (pr.x + 1) / 2 * 1920, sy = (1 - pr.y) / 2 * 1080, k = Math.abs((up.y - pr.y) / 2 * 1080) / 100;
  document.getElementById('rider').setAttribute('transform', 'translate(' + sx + ',' + sy + ') scale(' + k + ')');
  document.title = 'done';
  </script>`;
}
const root = __dirname + '/..';
const srv = spawn('python3', ['-m', 'http.server', '8766'], { cwd: root, stdio: 'ignore' });
setTimeout(() => {
  try {
    for (const sh of SHOTS) {
      fs.writeFileSync(`${__dirname}/_test3d_${sh.name}.html`, page(sh));
      execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=metal', '--enable-gpu', '--hide-scrollbars', '--window-size=1920,1080', '--virtual-time-budget=15000',
        `--screenshot=${__dirname}/test3d_${sh.name}.png`, `http://localhost:8766/skate-long/_test3d_${sh.name}.html`], { stdio: 'ignore' });
      console.log('test3d_' + sh.name + '.png');
    }
  } finally { srv.kill(); }
}, 800);
