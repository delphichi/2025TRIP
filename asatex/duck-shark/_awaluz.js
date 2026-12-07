const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function sweep(points, radiusFn, seg = 60, rad = 14) {
  const curve = new THREE.CatmullRomCurve3(points), fr = curve.computeFrenetFrames(seg, false), pos = [], idx = [];
  for (let i = 0; i <= seg; i++) { const u = i / seg, P = curve.getPointAt(u), N = fr.normals[i], Bn = fr.binormals[i], r = radiusFn(u);
    for (let j = 0; j <= rad; j++) { const v = j / rad * Math.PI * 2, c = Math.cos(v) * r, s = Math.sin(v) * r; pos.push(P.x + N.x * c + Bn.x * s, P.y + N.y * c + Bn.y * s, P.z + N.z * c + Bn.z * s); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return { geo: g, curve };
}
const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8cc2, roughness: 0.4, emissive: 0x7a2050, emissiveIntensity: 0.4, envMapIntensity: 0.25 });
function awaluz(pose) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 40), pinkMat); head.scale.set(1, 1.12, 0.97); head.position.y = 1.05; g.add(sh(head));
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9f3, transparent: true, opacity: 0.7 })); hl.scale.set(1.7, 0.6, 0.4); hl.position.set(-0.35, 1.9, 0.6); hl.rotation.z = 0.4; g.add(hl);
  const iris = new THREE.MeshStandardMaterial({ color: 0x6a3fd8, emissive: 0x3a1f8a, emissiveIntensity: 0.45, roughness: 0.25, envMapIntensity: 0.4 });
  const star = (() => { const s = new THREE.Shape(), r = 0.06, q = 0.017; s.moveTo(0, r); s.lineTo(q, q); s.lineTo(r, 0); s.lineTo(q, -q); s.lineTo(0, -r); s.lineTo(-q, -q); s.lineTo(-r, 0); s.lineTo(-q, q); s.closePath(); return new THREE.ShapeGeometry(s); })();
  for (const x of [-0.33, 0.33]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 20), iris); e.scale.set(1, 1.12, 0.45); e.position.set(x, 1.1, 0.86); g.add(e);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); w.scale.set(1.2, 0.9, 0.4); w.position.set(x + 0.06, 1.2, 0.95); g.add(w);
    const st = new THREE.Mesh(star, new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(x - 0.06, 1.04, 0.955); g.add(st);
  }
  const k = 0.0069, P = (x, y, sx = 1, sy = 1) => [x * k * sx, -y * k * sy];
  const visorPath = (sx, sy, p) => { p.moveTo(...P(-150, 0, sx, sy));
    p.bezierCurveTo(...P(-150, -56, sx, sy), ...P(-116, -80, sx, sy), ...P(-60, -84, sx, sy)); p.bezierCurveTo(...P(-20, -87, sx, sy), ...P(20, -87, sx, sy), ...P(60, -84, sx, sy));
    p.bezierCurveTo(...P(116, -80, sx, sy), ...P(150, -56, sx, sy), ...P(150, 0, sx, sy)); p.bezierCurveTo(...P(150, 48, sx, sy), ...P(122, 68, sx, sy), ...P(80, 68, sx, sy));
    p.bezierCurveTo(...P(50, 68, sx, sy), ...P(36, 56, sx, sy), ...P(22, 42, sx, sy)); p.bezierCurveTo(...P(12, 32, sx, sy), ...P(-12, 32, sx, sy), ...P(-22, 42, sx, sy));
    p.bezierCurveTo(...P(-36, 56, sx, sy), ...P(-50, 68, sx, sy), ...P(-80, 68, sx, sy)); p.bezierCurveTo(...P(-122, 68, sx, sy), ...P(-150, 48, sx, sy), ...P(-150, 0, sx, sy)); return p; };
  const bend = geo => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * 0.55); geo.computeVertexNormals(); return geo; };
  const outer = visorPath(1, 1, new THREE.Shape()); outer.holes.push(visorPath(0.89, 0.86, new THREE.Path()));
  const frame = new THREE.Mesh(bend(new THREE.ExtrudeGeometry(outer, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 24 })), new THREE.MeshStandardMaterial({ color: 0xeef0f5, metalness: 0.55, roughness: 0.25 }));
  const glass = new THREE.Mesh(bend(new THREE.ExtrudeGeometry(visorPath(0.9, 0.87, new THREE.Shape()), { depth: 0.015, bevelEnabled: false, curveSegments: 24 })), new THREE.MeshPhysicalMaterial({ color: 0xd9d2ff, transparent: true, opacity: 0.28, roughness: 0.04, metalness: 0.1, clearcoat: 1, depthWrite: false }));
  glass.position.z = 0.05;
  const visor = new THREE.Group(); visor.add(frame, glass); visor.position.set(0, 1.12, 0.93); g.add(visor);
  // 頭帶：只畫兩側和後腦，不穿過臉
  const strap = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 10, 72, Math.PI * 1.15), new THREE.MeshStandardMaterial({ color: 0xb9b2d6, roughness: 0.6 }));
  strap.rotation.x = Math.PI / 2; strap.rotation.z = Math.PI - 0.07 * Math.PI;
  strap.position.y = 1.12; strap.scale.set(1.02, 0.99, 1); g.add(strap);
  if (pose === 'land') { const sm = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x3a1630 })); sm.rotation.z = Math.PI; sm.position.set(0, 0.66, 0.94); g.add(sm); }
  else { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12), new THREE.MeshStandardMaterial({ color: 0x3a1630, roughness: 0.5 })); m.scale.set(1, 0.85, 0.35); m.position.set(0, 0.6, 0.93); g.add(m); }
  for (const x of [-0.55, 0.55]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff6f9f, transparent: true, opacity: 0.5 })); b.scale.set(1.4, 0.65, 0.4); b.position.set(x, 0.7, 0.8); g.add(b); }
  if (pose === 'run') { const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 })); d.scale.set(0.8, 1.2, 0.8); d.position.set(1.0, 1.75, 0.35); g.add(d); }
  let Tn = [
    [[-0.55, 0.35, 0.35], [-1.15, 0.7, 0.9], [-1.4, 1.25, 1.05], [-1.25, 1.5, 0.9]],
    [[0.55, 0.35, 0.35], [1.2, 0.55, 0.75], [1.55, 0.95, 0.6], [1.5, 1.25, 0.45]],
    [[-0.22, 0.25, 0.2], [-0.25, -0.35, 0.45], [-0.18, -0.85, 0.35], [-0.05, -0.9, 0.55]],
    [[0.22, 0.25, 0.2], [0.3, -0.3, 0.1], [0.25, -0.85, -0.05], [0.42, -0.9, 0.1]],
    [[-0.45, 0.3, -0.4], [-0.95, 0.15, -1.2], [-1.35, 0.5, -1.9], [-1.2, 0.8, -2.05]],
    [[0.45, 0.3, -0.4], [0.95, 0.2, -1.15], [1.4, 0.6, -1.8], [1.3, 0.9, -1.95]],
    [[-0.15, 0.25, -0.55], [-0.35, -0.1, -1.4], [-0.5, 0.3, -2.2], [-0.35, 0.55, -2.35]],
    [[0.15, 0.25, -0.55], [0.4, -0.05, -1.45], [0.6, 0.35, -2.25], [0.45, 0.6, -2.4]],
  ];
  if (pose === 'kick') Tn = [
    [[0.1, 0.2, 0.45], [0.2, 0.0, 1.1], [0.25, 0.15, 1.75], [0.2, 0.35, 2.05]],
    [[-0.5, 0.4, 0.2], [-1.1, 0.9, 0.1], [-1.45, 1.35, -0.1], [-1.35, 1.6, -0.2]],
    [[0.5, 0.4, 0.2], [1.1, 0.95, 0.15], [1.45, 1.4, 0.0], [1.35, 1.65, -0.1]],
    ...[1.3, 2.1, 3.1, 4.0, 4.9].map(a0 => { const c = Math.cos(a0), n = Math.sin(a0); return [[c * 0.5, 0.25, n * 0.5], [c * 0.95, -0.55, n * 0.95], [c * 1.4, -0.88, n * 1.4], [c * 1.6, -0.72, n * 1.6]]; })];
  if (pose === 'land') Tn = [
    [[-0.5, 0.4, 0.3], [-1.0, 1.0, 0.5], [-1.25, 1.7, 0.45], [-1.05, 1.95, 0.4]],
    [[0.5, 0.4, 0.3], [1.0, 1.0, 0.5], [1.25, 1.7, 0.45], [1.05, 1.95, 0.4]],
    ...[0.15, 0.95, 1.75, 2.55, 3.35, 4.15].map(a0 => { const a = a0 + Math.PI / 2, c = Math.cos(a), n = Math.sin(a); return [[c * 0.5, 0.25, n * 0.5], [c * 1.0, -0.55, n * 1.0], [c * 1.55, -0.88, n * 1.55], [c * 1.75, -0.7, n * 1.75]]; })];
  const sucker = new THREE.MeshStandardMaterial({ color: 0xfde3f0, roughness: 0.5 });
  Tn.forEach((pts, n) => {
    const s = sweep(pts.map(p => new THREE.Vector3(...p)), u => 0.21 * (1 - 0.78 * u));
    g.add(sh(new THREE.Mesh(s.geo, pinkMat)));
    if (n < 2) for (let j = 1; j <= 5; j++) { const u = 0.18 + j * 0.13, p = s.curve.getPointAt(u); const m = new THREE.Mesh(new THREE.SphereGeometry(0.075 * (1 - 0.7 * u) * (j % 2 ? 1 : 0.7), 12, 8), sucker); m.position.copy(p).add(new THREE.Vector3(0, -0.13 * (1 - 0.7 * u), 0)); g.add(m); }
  });
  return g;
}
