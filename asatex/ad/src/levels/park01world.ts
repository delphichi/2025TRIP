// @ts-nocheck
// 章魚樂園 3D 園區（從 park/25d_test.html 搬過來，11/07）。影片每一集共用這一座園區。
// 回傳 group＋要每格改的東西（燈光、夜光軌道燈泡、摩天輪、路燈、海豹）。
import * as THREE from "three";

export const PASTEL = [0xff8fb1, 0xffc857, 0x7ad3c9, 0x9b8cff, 0x7fc8ff, 0xff9f6e];
export const SECTIONS = 12;

export function buildPark() {
  const scene = new THREE.Group();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
  const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, p = scene) => { p.add(m); return m; };
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const box = (w, h, d, c, x, y, z, p) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "object" ? c : mat(c))); m.position.set(x, y, z); return add(m, p); };
  const cyl = (rt, rb, h, c, x, y, z, seg = 16, p) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === "object" ? c : mat(c))); m.position.set(x, y, z); return add(m, p); };
  const ball = (r, c, x, y, z, p, d = 1) => { const m = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(r, d), typeof c === "object" ? c : mat(c))); m.position.set(x, y, z); return add(m, p); };
  function rod(a, b, r, c, p = scene) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
    const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), typeof c === "object" ? c : mat(c)));
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return add(m, p);
  }
  const tube = (pts, r, c, closed = false, p = scene, seg = 300) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, "centripetal");
    const m = sh(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, closed), typeof c === "object" ? c : mat(c, { flatShading: false })));
    add(m, p); return { m, curve };
  };

  // ── 燈光 ──
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8fb46a, 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.3);
  sun.position.set(-22, 40, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 30, bottom: -30, near: 1, far: 120 }); sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);

  // ── 海、沙灘、草地 ──
  const seaMat = mat(0x56c3e3, { roughness: 0.35, flatShading: true });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 80, 80), seaMat);
  { const p = sea.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (rnd() - 0.5) * 0.25); sea.geometry.computeVertexNormals(); }
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.7; sea.receiveShadow = true; scene.add(sea);
  box(47, 1.0, 35, 0xf4e2ad, 0, -0.62, 0);
  box(44, 1.2, 32, 0x9edb6c, 0, -0.6, 0);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, x = Math.cos(a) * 26 + (rnd() - 0.5) * 2, z = Math.sin(a) * 19.5 + (rnd() - 0.5) * 2; if (Math.abs(x) < 24.5 && Math.abs(z) < 18.5) continue; const f = ball(0.4 + rnd() * 0.5, 0xffffff, x, -0.62, z); f.scale.y = 0.15; }
  const hedge = mat(0x5aa84f);
  box(44, 0.7, 0.6, hedge, 0, 0.35, -15.7);
  box(0.6, 0.7, 32, hedge, -21.7, 0.35, 0); box(0.6, 0.7, 32, hedge, 21.7, 0.35, 0);
  box(18.5, 0.7, 0.6, hedge, -12.75, 0.35, 15.7); box(18.5, 0.7, 0.6, hedge, 12.75, 0.35, 15.7);
  for (let x = -21.5; x <= 21.5; x += 2.15) for (const z of [-15.7, 15.7]) if (z < 0 || Math.abs(x) > 4) ball(0.18, 0xff7a8a, x, 0.8, z);

  // ── 步道 ──
  const pathM = mat(0xf7eccb, { roughness: 0.95 });
  const segs = [];
  function path(x1, z1, x2, z2, w = 1.6) {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L + w, 0.06, w), pathM); m.receiveShadow = true;
    m.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2); m.rotation.y = -Math.atan2(dz, dx); scene.add(m);
    segs.push([x1, z1, x2, z2]);
  }
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.07, 48), pathM); plaza.position.set(0, 0.035, 5); plaza.receiveShadow = true; scene.add(plaza);
  path(0, 16, 0, 9, 2.6);
  path(-3.5, 6, -9, 7.5); path(-9, 7.5, -16, 3); path(-2.5, 1.5, -3, -4.6); path(-3.5, 2.5, -11, -1.5); path(-11, -1.5, -17.5, -9);
  path(3.5, 3.5, 11, -1.2); path(3.8, 5.5, 9.5, 3); path(3, 7.5, 9, 10.5); path(-3, -4.6, 9, -1.2);

  const keep = [];
  const K = (x, z, r) => keep.push([x, z, r]);

  // ── 路燈（晚上亮）──
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.4 });
  const lampSpots = [[1.6, 14], [-1.6, 11], [1.6, 9.5], [6.0, 3.9], [8.9, 1.6], [6, 8.8], [8, 9.4], [-5.5, 7.4], [-1.8, -2.5], [4, -2.0], [-7, 0.6]];
  for (const [x, z] of lampSpots) { cyl(0.05, 0.07, 2.2, 0x3b2466, x, 1.1, z, 6); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), lampMat); b.position.set(x, 2.3, z); scene.add(b); }

  // ── 入口拱門（3D 大章魚拿掉，11/07：會跟噴水池疊在一起）──
  const purple = mat(0x7a55d6), pink = mat(0xf2a9cf, { flatShading: false, roughness: 0.45 });
  for (const s of [-1, 1]) {
    cyl(0.55, 0.65, 5, 0xffffff, s * 3.3, 2.5, 15.2, 20);
    for (let k = 0; k < 4; k++) cyl(0.57, 0.57, 0.35, PASTEL[k], s * 3.3, 0.8 + k * 1.15, 15.2, 20);
    ball(0.75, 0xffc857, s * 3.3, 5.4, 15.2, scene, 1);
  }
  { const arch = sh(new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.38, 14, 48, Math.PI), purple)); arch.position.set(0, 5.2, 15.2); scene.add(arch); }
  const signTex = canvasTex(1024, 220, (g, w, h) => {
    g.fillStyle = "#2b2150"; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 96px "PingFang TC", sans-serif'; g.textAlign = "center"; g.fillText("OCTOPUS PARK", w / 2, 112);
    g.fillStyle = "#ffc6e2"; g.font = '800 62px "PingFang TC", sans-serif'; g.fillText("章魚樂園 · 深呼吸用遊戲學習", w / 2, 192);
  });
  for (const [z, ry] of [[15.85, 0], [14.55, Math.PI]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.12), new THREE.MeshBasicMaterial({ map: signTex, transparent: true })); s.position.set(0, 6.75, z); s.rotation.y = ry; scene.add(s); }
  for (const s of [-1, 1]) { box(1.6, 1.5, 1.4, 0xfff3e0, s * 6.3, 0.75, 15, scene); cyl(0, 1.15, 0.8, PASTEL[s > 0 ? 3 : 0], s * 6.3, 2.05, 15, 12); }
  K(0, 15, 8);

  function awaluz7() {
    const g = new THREE.Group();
    const head = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), pink)); head.scale.set(1, 1.12, 0.95); head.position.y = 1.15; g.add(head);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.62, 48, 1, true, -1.05, 2.1), new THREE.MeshStandardMaterial({ color: 0xf3e2f8, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide }));
    glass.position.y = 1.1; glass.scale.set(1.0, 1, 0.95); g.add(glass);
    for (const y of [0.76, 1.44]) { const fr = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.17, 48, 1, true, -1.1, 2.2), mat(0xffffff, { flatShading: false, side: THREE.DoubleSide })); fr.position.y = y; fr.scale.z = 0.95; g.add(fr); }
    for (const s of [-1, 1]) {
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({ color: 0x7a4fe0, roughness: 0.2, emissive: 0x2a1570, emissiveIntensity: 0.4 })); iris.scale.z = 0.5; iris.position.set(s * 0.36, 1.08, 0.93); g.add(iris);
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(s * 0.36 - 0.06, 1.15, 1.04); g.add(st);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 20, Math.PI), mat(0x3b2466)); mouth.rotation.z = Math.PI; mouth.position.set(0, 0.6, 0.9); g.add(mouth);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a), pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8, r = 0.5 + u * 1.3, curl = u > 0.6 ? (u - 0.6) * 4 : 0; pts.push([c * r - s * curl * 0.3, 0.35 - u * 0.9 + curl * 0.35, s * r + c * curl * 0.3]); }
      g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 40, 0.17, 10), pink)));
    }
    return g;
  }

  // ── 噴水池（章魚雕像）──
  cyl(2.4, 2.5, 0.55, 0xffffff, 0, 0.28, 5, 32);
  cyl(2.1, 2.1, 0.08, mat(0x6fd3f0, { roughness: 0.2 }), 0, 0.55, 5, 32);
  cyl(0.35, 0.5, 1.0, 0xffffff, 0, 1.0, 5, 12);
  { const mini = awaluz7(); mini.scale.setScalar(0.45); mini.position.set(0, 1.45, 5); scene.add(mini); }
  const water = new THREE.MeshStandardMaterial({ color: 0xbff0ff, transparent: true, opacity: 0.75, roughness: 0.1 });
  const drops = [];
  for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2; for (let i = 1; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), water); d.userData = { a, i }; scene.add(d); drops.push(d); } }
  K(0, 5, 5);

  // ── 摩天輪（下一集）──
  const ferris = new THREE.Group(); const ferrisBulbs = new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffd36b, emissiveIntensity: 0, roughness: 0.3 });
  {
    const g = new THREE.Group(); g.position.set(-3, 0, -10.5); scene.add(g);
    const R = 5.2, cy = 6.6; ferris.position.set(0, cy, 0); g.add(ferris);
    for (const z of [-0.45, 0.45]) { const rim = sh(new THREE.Mesh(new THREE.TorusGeometry(R, 0.12, 8, 64), purple)); rim.position.set(0, 0, z); ferris.add(rim); const rim2 = sh(new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.07, 6, 48), mat(0xffc857))); rim2.position.set(0, 0, z); ferris.add(rim2); }
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; for (const z of [-0.45, 0.45]) rod([0, 0, z], [Math.cos(a) * R, Math.sin(a) * R, z], 0.045, 0xffffff, ferris); }
    for (let k = 0; k < 48; k++) { const a = (k / 48) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), ferrisBulbs); b.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.55); ferris.add(b); }
    cyl(0.35, 0.35, 1.4, 0xffc857, 0, cy, 0, 16, g).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) rod([s * 2.6, 0, z * 1.2], [0, cy, z * 0.5], 0.14, 0xffffff, g);
    box(7, 0.35, 3.6, 0xfff1d6, 0, 0.18, 0, g);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + 0.13, x = Math.cos(a) * R, y = Math.sin(a) * R;
      const cab = new THREE.Group(); cab.position.set(x, y, 0); cab.userData.cab = true; ferris.add(cab);
      rod([0, 0, 0], [0, -0.45, 0], 0.03, 0xffffff, cab);
      const c = sh(new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 12), new THREE.MeshStandardMaterial({ color: PASTEL[k % 6], roughness: 0.25 }))); c.position.set(0, -0.85, 0); c.scale.y = 0.9; cab.add(c);
      const win = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.MeshStandardMaterial({ color: 0xe8fbff, roughness: 0.05 })); win.position.set(0, -0.8, 0.28); win.scale.z = 0.5; cab.add(win);
    }
    K(-3, -10.5, 5.5);
  }

  // ── 雲霄飛車＋夜光軌道 ──
  const P = [[8.5, 1.3, -2.4], [12.5, 1.3, -2.4], [16, 1.7, -2.8], [18.6, 3.0, -4.6], [19.0, 4.6, -7.2], [17.6, 6.8, -10.0], [15.2, 9.0, -12.2], [12.6, 9.5, -12.8],
    [10.2, 9.0, -12.8], [8.4, 3.2, -12.6], [7.0, 1.6, -11.2], [6.3, 2.9, -8.8], [6.6, 5.2, -7.0], [7.4, 4.8, -5.0], [7.6, 2.2, -3.3]];
  const rail = mat(0xff7a59, { flatShading: false, roughness: 0.4 }), rail2 = mat(0xffc857, { flatShading: false, roughness: 0.4 });
  const c1 = new THREE.CatmullRomCurve3(P.map((q) => new THREE.Vector3(...q)), true, "centripetal");
  const off = [], N = 220;
  for (let i = 0; i < N; i++) { const u = i / N, p = c1.getPointAt(u), t = c1.getTangentAt(u), side = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(0.55); off.push(p.clone().add(side)); }
  const c2 = new THREE.CatmullRomCurve3(off, true, "centripetal");
  scene.add(sh(new THREE.Mesh(new THREE.TubeGeometry(c1, 500, 0.12, 8, true), rail)));
  scene.add(sh(new THREE.Mesh(new THREE.TubeGeometry(c2, 500, 0.12, 8, true), rail2)));
  for (let i = 0; i < N; i += 2) { const a = c1.getPointAt(i / N), b = off[i]; rod([a.x, a.y, a.z], [b.x, b.y, b.z], 0.05, 0x3b2466); }
  for (let i = 0; i < N; i += 5) { const a = c1.getPointAt(i / N); if (a.y > 0.8) rod([a.x + 0.27, 0, a.z], [a.x + 0.27, a.y - 0.1, a.z], 0.08, 0xffffff); }
  // 夜光燈泡：外側一排，分 12 段，每段一個材質（點亮就改發光）
  const glow = Array.from({ length: SECTIONS }, () => new THREE.MeshStandardMaterial({ color: 0x55507a, emissive: 0x7ff6ff, emissiveIntensity: 0, roughness: 0.4, toneMapped: false }));
  for (let i = 0; i < 264; i++) {
    const u = i / 264, a = c1.getPointAt(u), t = c1.getTangentAt(u), side = new THREE.Vector3(t.z, 0, -t.x).normalize().multiplyScalar(0.2);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glow[Math.floor(u * SECTIONS)]); b.position.copy(a).add(side).add(new THREE.Vector3(0, 0.05, 0)); scene.add(b);
  }
  // 車站
  box(4.4, 0.5, 2.6, 0xfff1d6, 10.6, 0.25, -2.4);
  for (const x of [8.7, 12.5]) for (const z of [-3.5, -1.3]) cyl(0.08, 0.08, 2.4, 0xffffff, x, 1.2, z);
  box(4.8, 0.25, 3.0, 0xff7a59, 10.6, 2.5, -2.4);
  K(13, -8, 7.5); K(10.6, -2.4, 3);

  // ── 雲霄飛車車廂（每格沿軌道移動）──
  const car = new THREE.Group(); scene.add(car);
  {
    const body = mat(0xef5b6b, { flatShading: false, roughness: 0.35 }), dark = mat(0x2b2150), gold = mat(0xffc857, { flatShading: false, roughness: 0.3 });
    box(0.86, 0.16, 1.05, body, 0, -0.08, 0, car);
    for (const x of [-0.4, 0.4]) box(0.07, 0.34, 1.0, body, x, 0.1, 0, car);
    box(0.86, 0.5, 0.1, body, 0, 0.17, -0.5, car);
    const nose = sh(new THREE.Mesh(new THREE.SphereGeometry(0.43, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), body)); nose.rotation.x = Math.PI / 2; nose.scale.set(1, 0.9, 0.55); nose.position.set(0, 0.02, 0.52); car.add(nose);
    const star = sh(new THREE.Mesh(new THREE.CircleGeometry(0.12, 5), gold)); star.position.set(0, 0.06, 0.78); car.add(star);
    const bar = sh(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24, Math.PI), gold)); bar.position.set(0, 0.24, 0.18); bar.rotation.x = -0.5; car.add(bar);
    for (const x of [-0.45, 0.45]) for (const z of [-0.35, 0.35]) { const w = cyl(0.09, 0.09, 0.07, dark, x, -0.18, z, 12, car); w.rotation.z = Math.PI / 2; }
  }

  // ── 激流泛舟 ──
  {
    const P2 = [[-9.5, 2.4, -1.5], [-14, 3.0, -1.0], [-17.4, 3.4, -3.6], [-17.6, 3.8, -7.4], [-14.6, 4.2, -9.4], [-11.0, 4.2, -8.0], [-9.4, 3.6, -5.4], [-9.6, 0.4, -2.6]];
    const { curve } = tube(P2, 0.5, mat(0x9fe8f5, { flatShading: false, roughness: 0.2 }), false, scene, 300);
    for (let i = 0; i <= 40; i++) { const a = curve.getPointAt(i / 40); if (a.y > 0.9) rod([a.x, 0, a.z], [a.x, a.y - 0.45, a.z], 0.09, 0xffffff); }
    for (const u of [0.12, 0.62]) { const p = curve.getPointAt(u), t = curve.getTangentAt(u); const lg = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 4, 10), mat(0xa0663a))); lg.position.copy(p).add(new THREE.Vector3(0, 0.4, 0)); lg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t); scene.add(lg); }
    cyl(2.2, 2.2, 0.1, mat(0x6fd3f0, { roughness: 0.2 }), -10.2, 0.06, -1.6, 28);
    for (let i = 0; i < 14; i++) ball(0.12 + rnd() * 0.12, 0xffffff, -9.8 + (rnd() - 0.5) * 1.6, 0.5 + rnd() * 1.4, -2.4 + (rnd() - 0.5) * 1.2, scene, 0);
    K(-13.5, -5, 6);
  }
  // ── 燈塔自由落體 ──
  {
    const x = -19, z = -12.6, Ht = 13;
    const stripes = canvasTex(64, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ef5b6b"; g.fillRect(0, (i * h) / 8, w, h / 8); } });
    cyl(0.6, 0.9, Ht, new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 }), x, Ht / 2, z, 24);
    cyl(0.85, 0.85, 1.0, mat(0xfff2a8, { emissive: 0xffd34d, emissiveIntensity: 0.6 }), x, Ht + 0.5, z, 16);
    cyl(0, 1.15, 1.0, 0x7a55d6, x, Ht + 1.5, z, 16);
    const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.22, 10, 32), mat(0x7a55d6))); ring.rotation.x = Math.PI / 2; ring.position.set(x, 9.0, z); scene.add(ring);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; box(0.35, 0.35, 0.35, PASTEL[k % 6], x + Math.cos(a) * 1.45, 8.75, z + Math.sin(a) * 1.45); }
    cyl(2.4, 2.6, 0.4, 0xfff1d6, x, 0.2, z, 24);
    K(x, z, 3.5);
  }
  // ── 旋轉木馬 ──
  const carousel = new THREE.Group();
  {
    const g = carousel; g.position.set(-9.5, 0, 7.6); scene.add(g);
    cyl(3.0, 3.1, 0.45, 0xfff1d6, 0, 0.23, 0, 32, g);
    const st = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff8fb1"; c.fillRect((i * w) / 16, 0, w / 16, h); } });
    cyl(0, 3.4, 1.5, new THREE.MeshStandardMaterial({ map: st, roughness: 0.6, flatShading: true }), 0, 4.05, 0, 16, g);
    cyl(3.4, 3.4, 0.35, 0x7a55d6, 0, 3.15, 0, 16, g);
    cyl(0.35, 0.35, 3.0, 0xffc857, 0, 1.8, 0, 12, g);
    ball(0.3, 0xffc857, 0, 4.95, 0, g);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, x = Math.cos(a) * 2.2, z = Math.sin(a) * 2.2, y = 1.2 + (k % 2) * 0.35;
      cyl(0.04, 0.04, 2.6, 0xffe08a, x, 1.75, z, 6, g);
      const hs = new THREE.Group(); hs.position.set(x, y, z); hs.rotation.y = -a; g.add(hs);
      const c = PASTEL[k % 6];
      const body = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 10), mat(c))); body.rotation.z = 0.3; hs.add(body);
      ball(0.2, c, 0.12, 0.45, 0, hs); const sn = cyl(0.06, 0.09, 0.3, c, 0.1, 0.48, 0.25, 8, hs); sn.rotation.x = Math.PI / 2;
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.06, 6, 12, Math.PI * 1.4), mat(c)); tail.position.set(0, -0.42, 0); hs.add(tail);
    }
    K(-9.5, 7.6, 4);
  }
  // ── 貝殼咖啡杯 ──
  const cupList = []; let cupsTurn = null;
  {
    const g = new THREE.Group(); g.position.set(-16.2, 0, 2.2); scene.add(g);
    cyl(2.8, 2.8, 0.25, 0xbfe9ff, 0, 0.13, 0, 32, g);
    // 11/09 EP5：轉盤（turn）＋每個杯子自己一個 group（cupList），外觀跟以前一樣；EP5 會轉它們
    const turn = new THREE.Group(); turn.position.y = 0; g.add(turn);
    const pos = [[0, 0], [1.6, 0.6], [-1.5, 0.8], [0.8, -1.6], [-0.9, -1.5]];
    pos.forEach(([x, z], k) => {
      const cg = new THREE.Group(); cg.position.set(x, 0, z); turn.add(cg); cupList.push(cg);
      const cup = sh(new THREE.Mesh(new THREE.SphereGeometry(k ? 0.65 : 0.8, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(PASTEL[k], { side: THREE.DoubleSide })));
      cup.position.set(0, k ? 0.9 : 1.05, 0); cg.add(cup);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(k ? 0.65 : 0.8, 0.06, 6, 20), mat(0xffffff)); rim.rotation.x = Math.PI / 2; rim.position.set(0, cup.position.y, 0); cg.add(rim);
      cyl(0.12, 0.18, 0.5, 0xffffff, 0, 0.4, 0, 8, cg);
    });
    cupsTurn = turn;
    K(-16.2, 2.2, 3.3);
  }
  // ── 海盜船 ──
  const pirate = new THREE.Group();
  {
    const g = new THREE.Group(); g.position.set(13.2, 0, 3.3); scene.add(g);
    for (const z of [-1.4, 1.4]) { rod([-2.8, 0, z], [0, 5.4, z], 0.14, 0x7a55d6, g); rod([2.8, 0, z], [0, 5.4, z], 0.14, 0x7a55d6, g); }
    rod([0, 5.4, -1.5], [0, 5.4, 1.5], 0.16, 0xffc857, g);
    const sw = pirate; sw.position.set(0, 5.4, 0); sw.rotation.z = 0.42; g.add(sw);
    for (const z of [-0.9, 0.9]) for (const x of [-1, 1]) rod([0, 0, z], [x * 1.3, -3.4, z * 0.8], 0.06, 0x3b2466, sw);
    const hull = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x8a5a3c, { side: THREE.DoubleSide })));
    hull.scale.set(3.0, 1.1, 0.95); hull.position.set(0, -3.3, 0); sw.add(hull);
    box(5.4, 0.12, 1.6, 0xd9b38a, 0, -3.35, 0, sw);
    for (const x of [-2.7, 2.7]) { const prow = cyl(0.05, 0.35, 1.2, 0x8a5a3c, x, -2.9, 0, 8, sw); prow.rotation.z = -x * 0.15; }
    rod([0, -3.3, 0], [0, -1.2, 0], 0.07, 0xffffff, sw);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), mat(0xffffff, { side: THREE.DoubleSide })); sail.position.set(0.2, -2.0, 0); sw.add(sail);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), mat(0xff8fb1, { side: THREE.DoubleSide })); flag.position.set(0.32, -1.15, 0); sw.add(flag);
    box(6.6, 0.3, 3.6, 0xfff1d6, 0, 0.15, 0, g);
    K(13.2, 3.3, 4);
  }
  // ── 潮池餵食區 ──
  const seals = [];
  const fish = [];
  {
    const cx = 13.2, cz = 10.6;
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.1, 40), mat(0x5fcbe8, { roughness: 0.15 })); pool.scale.z = 0.62; pool.position.set(cx, 0.07, cz); scene.add(pool);
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.06, 40), mat(0xf4e2ad)); sand.scale.z = 0.7; sand.position.set(cx, 0.04, cz); sand.receiveShadow = true; scene.add(sand);
    for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2; if (a > 2.3 && a < 3.0) continue; const x = cx + Math.cos(a) * 5.1, z = cz + Math.sin(a) * 3.6; cyl(0.07, 0.07, 0.9, 0xa0663a, x, 0.45, z, 6); }
    for (let i = 0; i < 10; i++) { const a = rnd() * Math.PI * 2; ball(0.25 + rnd() * 0.35, 0xb9b4c4, cx + Math.cos(a) * 3.7, 0.15, cz + Math.sin(a) * 2.5, scene, 0); }
    for (const [x, z, r] of [[cx - 1.6, cz - 0.6, 0.4], [cx + 2.8, cz + 1.4, -0.6], [cx + 3.4, cz - 1.6, 1.2]]) {
      const sg = new THREE.Group(); sg.position.set(x, 0.3, z); sg.rotation.y = r; scene.add(sg);
      const b = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 4, 10), mat(0x8d97a8))); b.rotation.z = Math.PI / 2 - 0.3; sg.add(b);
      const hd = new THREE.Group(); hd.position.set(0.55, 0.35, 0); sg.add(hd);
      ball(0.25, 0x8d97a8, 0, 0, 0, hd);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat(0x222222)); e.position.set(0.17, 0.07, s * 0.1); hd.add(e); }
      seals.push({ g: sg, hd });
    }
    for (const [x, z] of [[cx + 0.6, cz + 0.5], [cx - 0.8, cz + 1.0]]) { const t = sh(new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x4fa36a))); t.scale.y = 0.55; t.position.set(x, 0.1, z); scene.add(t); ball(0.15, 0x8fcf6a, x + 0.5, 0.12, z, scene, 0); }
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 6), mat(PASTEL[i % 6])); f.rotation.z = Math.PI / 2; f.userData = { x: cx + (rnd() - 0.5) * 4, z: cz + (rnd() - 0.5) * 2.4, ph: rnd() * 6 }; f.position.set(f.userData.x, 0.15, f.userData.z); scene.add(f); fish.push(f); }
    box(1.4, 1.1, 1.0, 0xfff3e0, cx - 4.6, 0.55, cz + 2.6); cyl(0, 1.1, 0.7, 0x7ad3c9, cx - 4.6, 1.45, cz + 2.6, 10);
    K(cx, cz, 5.4);
  }
  // 丟給海豹的小魚（餵食時才出現）
  const feed = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), mat(0xff9f6e)); feed.visible = false; scene.add(feed);

  // ── 樹 ──
  function palm(x, z, h) {
    tube([[x, 0, z], [x + 0.2, h * 0.5, z + 0.1], [x + 0.5, h, z + 0.25]], 0.14, mat(0xb08355), false, scene, 20);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const lf = sh(new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.8, 4), mat(0x3f9a4a))); lf.position.set(x + 0.5 + Math.cos(a) * 0.75, h - 0.15, z + 0.25 + Math.sin(a) * 0.75); lf.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); lf.scale.z = 0.25; scene.add(lf); }
  }
  function tree(x, z) {
    const t = rnd(), s = 0.6 + rnd() * 0.5;
    if (t < 0.3) return palm(x, z, 2.4 + rnd() * 1.4);
    cyl(0.1, 0.14, 0.8 * s, 0x8a6a4f, x, 0.4 * s, z, 6);
    const col = t < 0.5 ? 0xf6b8d0 : t < 0.75 ? 0x6fbf5a : 0x4fa36a;
    if (t > 0.88) { const c = sh(new THREE.Mesh(new THREE.ConeGeometry(0.75 * s, 2.0 * s, 7), mat(0x3f8f55))); c.position.set(x, 1.6 * s, z); scene.add(c); }
    else ball(0.8 * s, col, x, 1.3 * s, z, scene, 0);
  }
  const nearPath = (x, z) => segs.some(([x1, z1, x2, z2]) => { const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2)); return Math.hypot(x - x1 - t * dx, z - z1 - t * dz) < 1.4; });
  let placed = 0;
  for (let i = 0; i < 2500 && placed < 190; i++) {
    const x = (rnd() - 0.5) * 41, z = (rnd() - 0.5) * 29.5;
    if (keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue;
    if (nearPath(x, z)) continue;
    tree(x, z); placed++;
  }
  // ── 遊客（晚上漸漸散場）──
  const guests = [];
  for (let i = 0; i < 90; i++) {
    const [x1, z1, x2, z2] = segs[Math.floor(rnd() * segs.length)], t = rnd();
    let x = x1 + (x2 - x1) * t + (rnd() - 0.5) * 1.0, z = z1 + (z2 - z1) * t + (rnd() - 0.5) * 1.0;
    if (i < 25) { const a = rnd() * Math.PI * 2, r = 2.8 + rnd() * 1.5; x = Math.cos(a) * r; z = 5 + Math.sin(a) * r; }
    if (Math.abs(x) < 1.4 && z > 8) continue;   // 主步道中間留給 Awaluz7 走
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    cyl(0.12, 0.15, 0.42, PASTEL[i % 6], 0, 0.27, 0, 6, g); ball(0.11, 0xffd9b8, 0, 0.6, 0, g, 0);
    g.userData.leave = rnd(); guests.push(g);
  }
  for (let i = 0; i < 10; i++) { const x = (rnd() - 0.5) * 6, z = 7.5 + rnd() * 3; ball(0.22, PASTEL[i % 6], x, 2.4 + rnd() * 0.6, z, scene, 1); }
  // ── 雲＋星星 ──
  const cloudMat = mat(0xffffff, { roughness: 1 });
  for (let i = 0; i < 6; i++) { const x = -40 + i * 16 + rnd() * 6, y = 18 + rnd() * 6, z = -55 - rnd() * 15; for (let k = 0; k < 4; k++) ball(2.5 + rnd() * 2, cloudMat, x + k * 2.6, y + (k % 2) * 1.2, z, scene, 1).castShadow = false; }
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, toneMapped: false });
  for (let i = 0; i < 160; i++) { const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 0.9, r = 140; const s = new THREE.Mesh(new THREE.SphereGeometry(0.25 + rnd() * 0.35, 6, 4), starMat); s.position.set(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * 0.6 + 10, Math.sin(a) * Math.cos(e) * r); scene.add(s); }

  return { g: scene, hemi, sun, seaMat, cloudMat, c1, c2, car, glow, ferris, ferrisBulbs, lampMat, starMat, drops, carousel, pirate, seals, fish, feed, guests, cupsTurn, cupList };
}
