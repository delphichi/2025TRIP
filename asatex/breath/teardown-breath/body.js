// 身體零件，全部用程式長出來。單位：1 = 10 cm。update(b) 用 breathAt() 的結果擺姿勢。
import * as THREE from 'three';

export const ACCENT = '#e8743b';
const C = {
  bone: '#efe9dc',
  lung: '#e9a2a0',
  lungIn: '#f0b7b2',
  muscle: '#b8574a',
  heart: '#c23a3a',
  airway: '#dcd3c7',
  belly: '#e8c9a8',
  organ: '#c98d6a',
  air: '#5fb4d9',
};

// 橫膈膜平靜吐完時的頂點高度
export const DOME_TOP = -1.0;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 橫膈膜：左右兩個圓頂（右邊較高，下面是肝），邊緣固定在肋骨下緣（RIM），收縮時圓頂往下、變平
export const RIM = -1.45;
const DA = 1.38; // 半寬
const DB = 0.92; // 半深
function domeShape(x, z) {
  const rn = Math.min(1, Math.hypot(x / DA, z / DB));
  const bump = (cx, k) => k * Math.exp(-((x - cx) ** 2) / 0.3) * Math.exp(-((z + 0.05) ** 2) / 0.5);
  const tendon = 0.8 * Math.exp(-(x * x) / 0.25) * Math.exp(-(z * z) / 0.4);
  return Math.max(bump(-0.55, 0.94), bump(0.55, 1.0), tendon) * (1 - rn ** 4);
}
function domeY(x, z, top) {
  return RIM + (top - RIM) * domeShape(x, z);
}

export function buildBody() {
  const root = new THREE.Group();
  const mats = [];
  const M = (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({color, roughness: 0.55, metalness: 0.0, ...o});
    mats.push(m);
    return m;
  };

  // ---------------------------------------------------------------- 肋骨＋脊椎＋胸骨
  const ribs = new THREE.Group();
  const boneMat = M(C.bone, {roughness: 0.6, transparent: true, opacity: 1});
  const ribList = [];
  const N = 10;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1);
    const y = 1.05 - k * 2.0; // 從上到下
    const a = 0.75 + 0.62 * Math.sin(Math.min(1, k * 1.25 + 0.15) * Math.PI * 0.62); // 半寬
    const b = 0.62 + 0.3 * Math.sin(Math.min(1, k + 0.2) * Math.PI * 0.6); // 半深
    for (const s of [-1, 1]) {
      const pts = [];
      for (let j = 0; j <= 24; j++) {
        const th = -Math.PI / 2 + (j / 24) * Math.PI * 0.94; // 背後 → 前面
        const x = s * a * Math.cos(th) * 1.0 + s * 0.08;
        const z = b * Math.sin(th);
        const drop = 0.32 * (j / 24) ** 1.6; // 前端往下斜
        pts.push(new THREE.Vector3(x, y - drop, z));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.038, 8, false);
      const piv = new THREE.Group();
      piv.position.set(0, y, -b); // 以脊椎接點為軸
      const mesh = new THREE.Mesh(geo, boneMat);
      mesh.position.set(0, -y, b);
      piv.add(mesh);
      ribs.add(piv);
      ribList.push({piv, k});
    }
  }
  root.add(ribs);
  const spine = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.13, 16), boneMat);
    v.position.set(0, 1.3 - i * 0.2, -0.9);
    spine.add(v);
  }
  root.add(spine);
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.3, 0.04), boneMat);
  sternum.position.set(0, 0.45, 0.86);
  sternum.rotation.x = -0.12;
  root.add(sternum);

  // ---------------------------------------------------------------- 氣管＋支氣管
  const airMat = M(C.airway, {roughness: 0.5});
  const airway = new THREE.Group();
  const tube = (p0, p1, r) => {
    const c = new THREE.LineCurve3(p0, p1);
    airway.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, r, 16, false), airMat));
  };
  const TOP = new THREE.Vector3(0, 2.25, 0.05);
  const FORK = new THREE.Vector3(0, 0.75, 0.05);
  tube(TOP, FORK, 0.085);
  const BL = new THREE.Vector3(-0.5, 0.42, 0.0);
  const BR = new THREE.Vector3(0.5, 0.42, 0.0);
  tube(FORK, BL, 0.06);
  tube(FORK, BR, 0.06);
  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 24), airMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 2.15 - i * 0.15, 0.05);
    airway.add(ring);
  }
  root.add(airway);

  // ---------------------------------------------------------------- 肺
  const lungMat = M(C.lung, {roughness: 0.75, transparent: true, opacity: 0.93});
  const lungs = [];
  for (const s of [-1, 1]) {
    const g = new THREE.SphereGeometry(1, 64, 48);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);
      // 尖頂、內側（靠心臟）壓平、底部內凹貼著橫膈膜
      if (y > 0) x *= 1 - 0.35 * y * y;
      if (x * -s > 0.35) x = -s * (0.35 + (x * -s - 0.35) * 0.35);
      if (y < -0.2) y = -0.2 + (y + 0.2) * 0.75 + 0.22 * (1 - x * x - z * z) * smooth(-0.2, -1, y);
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, lungMat);
    root.add(m);
    lungs.push({m, s});
  }

  // ---------------------------------------------------------------- 心臟
  const heartMat = M(C.heart, {roughness: 0.45});
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 30), heartMat);
  heart.geometry.scale(1, 1.15, 0.9);
  heart.rotation.z = 0.5;
  root.add(heart);

  // ---------------------------------------------------------------- 橫膈膜
  const diaMat = M(C.muscle, {roughness: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color(ACCENT), emissiveIntensity: 0});
  const diaGeo = new THREE.RingGeometry(0.0001, 1, 120, 48);
  diaGeo.rotateX(-Math.PI / 2);
  diaGeo.scale(DA, 1, DB);
  const dia = new THREE.Mesh(diaGeo, diaMat);
  const diaBase = diaGeo.attributes.position.array.slice();
  root.add(dia);

  // ---------------------------------------------------------------- 腹部：內臟＋腹壁
  const organMat = M(C.organ, {roughness: 0.7, transparent: true, opacity: 0.85});
  const organ = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 30), organMat);
  organ.scale.set(1.15, 0.36, 0.72);
  root.add(organ);
  const bellyMat = M(C.belly, {roughness: 0.7, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false});
  const bellyGeo = new THREE.CylinderGeometry(1.25, 1.1, 1.1, 48, 8, true, -Math.PI * 0.28, Math.PI * 0.56);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.scale.set(1, 1, 0.75);
  root.add(belly);

  // ---------------------------------------------------------------- 空氣粒子：沿氣管進出
  const NP = 70;
  const air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshBasicMaterial({color: C.air, transparent: true, opacity: 0.9}), NP);
  root.add(air);
  const seeds = Array.from({length: NP}, (_, i) => ({o: (i * 0.6180339) % 1, side: i % 2 ? 1 : -1, j: ((i * 7919) % 97) / 97}));
  const tmpM = new THREE.Matrix4();
  const pathAt = (s, side, j) => {
    // 0..0.55 氣管、0.55..0.7 支氣管、0.7..1 散進肺裡
    if (s < 0.55) return new THREE.Vector3().lerpVectors(TOP, FORK, s / 0.55);
    if (s < 0.7) return new THREE.Vector3().lerpVectors(FORK, side < 0 ? BL : BR, (s - 0.55) / 0.15);
    const u = (s - 0.7) / 0.3;
    const B = side < 0 ? BL : BR;
    return new THREE.Vector3(B.x + side * u * (0.25 + 0.35 * j), B.y - u * (0.4 + 0.9 * j), B.z + (j - 0.5) * 0.6 * u);
  };

  const anchors = {
    diaphragm: new THREE.Vector3(),
    lungs: new THREE.Vector3(),
    heart: new THREE.Vector3(),
    airway: new THREE.Vector3(0, 1.75, 0.05),
    ribs: new THREE.Vector3(),
    belly: new THREE.Vector3(),
  };

  const update = (b, o = {}) => {
    const d = b.dia / 10; // cm → 單位
    const vk = Math.min(1, b.dV / 1500);
    // 橫膈膜：收縮時圓頂往下、變平
    const top = DOME_TOP - d;
    const p = diaGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = diaBase[i];
      const z = diaBase[i + 2];
      p[i + 1] = domeY(x, z, top);
    }
    diaGeo.attributes.position.needsUpdate = true;
    diaGeo.computeVertexNormals();
    const act = b.phase === 'in' ? Math.sin(Math.PI * Math.min(1, b.u * 1.15)) * 0.9 + 0.1 : 0;
    diaMat.emissiveIntensity = 0.55 * act * (o.accent ?? 1);
    diaMat.color.set(act > 0.05 ? C.muscle : '#a85a50');

    // 肺：頂點固定在鎖骨下，底部跟著橫膈膜，左右前後跟著肋骨張開
    const apex = 1.25;
    const bottom = top - 0.05;
    const H = apex - bottom;
    for (const {m, s} of lungs) {
      m.scale.set(0.55 * (1 + 0.05 * vk), H / 2, 0.62 * (1 + 0.06 * vk));
      m.position.set(s * 0.74, (apex + bottom) / 2, -0.08);
    }
    lungMat.color.set(C.lung).lerp(new THREE.Color(C.lungIn), vk);
    lungMat.emissive = lungMat.emissive || new THREE.Color();
    lungMat.emissive.set(ACCENT);
    lungMat.emissiveIntensity = b.phase === 'out' ? 0.18 * Math.sin(Math.PI * b.u) * (o.accent ?? 1) : 0;

    // 肋骨：水桶提把一樣往上、往外轉
    for (const {piv, k} of ribList) piv.rotation.x = -(0.02 + 0.05 * (1 - k)) * vk * 1.4;

    // 心臟：跟著心跳縮放
    const beat = o.beat ?? 0;
    const pulse = 1 + 0.07 * Math.exp(-((beat % 1) * 9)) - 0.02;
    heart.scale.setScalar(pulse);
    heart.position.set(0.12, domeY(0.1, 0.25, top) + 0.36, 0.3);

    // 腹部：內臟被往下推，腹壁往外鼓
    organ.position.set(0.05, RIM - 0.2 - d * 0.6, 0.0);
    belly.position.set(0, RIM - 0.62, 0.05 + d * 0.22);
    belly.scale.set(1 + d * 0.04, 1, 0.75 + d * 0.12);

    // 空氣粒子：位置＝這口氣吸進了多少，所以吸氣往裡走、吐氣往外退
    const flowOn = Math.min(1, Math.abs(b.flow) * 3);
    const span = b.vt / 1000;
    for (let i = 0; i < NP; i++) {
      const sd = seeds[i];
      let s = (sd.o + (b.dV / 1000) * 0.9 / Math.max(span, 0.5)) % 1;
      const v = pathAt(s, sd.side, sd.j);
      const sc = flowOn * (s > 0.92 ? (1 - s) / 0.08 : 1);
      tmpM.makeScale(sc + 1e-4, sc + 1e-4, sc + 1e-4).setPosition(v);
      air.setMatrixAt(i, tmpM);
    }
    air.instanceMatrix.needsUpdate = true;

    // 透明肋骨、只看橫膈膜
    const glass = o.glass ?? 0;
    boneMat.opacity = 1 - 0.82 * glass;
    boneMat.depthWrite = glass < 0.5;
    const iso = o.isolate ?? 0;
    for (const obj of [ribs, spine, sternum, airway, heart, organ, belly, air]) obj.visible = iso < 0.5;
    lungMat.opacity = 0.93 - 0.75 * iso;
    lungMat.depthWrite = iso < 0.5;

    anchors.diaphragm.set(0.95, domeY(0.95, 0.3, top), 0.3);
    anchors.lungs.set(-0.95, 0.35, 0.3);
    anchors.heart.set(0.3, heart.position.y + 0.1, 0.55);
    anchors.ribs.set(1.3, 0.55, 0.3);
    anchors.belly.set(-0.55, RIM - 0.6, 0.92 + d * 0.22);
  };

  return {root, update, anchors};
}
