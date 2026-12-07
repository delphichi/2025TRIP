
// ===== 〈螢火蟲罐〉章魚家族演戲範例：走位、互動、一段劇情（10 秒）=====
// 角色一律用標準畫法：awaluz7()（awaluz7.js）、aw7family()（family.js），每格畫成 SVG → canvas → 3D 看板。
scene.fog.density = 0.006;

// 舞台：原場景這一帶沙比海面低（角色會站在水裡），墊一塊乾沙丘；靠海那側往下斜入水
{
  const g = new THREE.PlaneGeometry(40, 16, 160, 64);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);          // 旋轉後 世界 z = 4 - y
    const z = 4 - y;
    const edge = smooth((z + 0.9) / 1.6);           // z<-0.9 入水、z>0.7 平地
    p.setZ(i, -0.45 + 0.47 * edge + Math.sin(x * 0.6 + z * 0.4) * 0.025 * edge + Math.sin(x * 1.7) * 0.01);
  }
  g.computeVertexNormals();
  const dune = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9a6a62, roughness: 1 }));
  dune.rotation.x = -Math.PI / 2; dune.position.set(0, 0, 4);
  scene.add(dune);
}
// 腳底陰影（接地感）
const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(20,6,30,.65)'); g.addColorStop(1, 'rgba(20,6,30,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
function addShadow(w) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.45), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}

const K = 2.5 / 1120;            // 公尺／SVG 單位（跟熱帶時差的 Awaluz7 同比例）
const ACT_PX = 768;
function makeActor({ vb, feet, scale = 1, x = 0, z = 0 }) {
  const c = document.createElement('canvas'); c.width = c.height = ACT_PX;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const size = vb[2] * K * scale;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({
    map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.88, 0.92), toneMapped: false }));
  mesh.position.y = size * ((feet - vb[1]) / vb[3] - 0.5);   // 腳底對齊 pivot
  const body = new THREE.Group(); body.add(mesh);             // body：縮放／傾斜都以腳底為中心
  const pivot = new THREE.Group(); pivot.add(body); pivot.position.set(x, 0, z);
  scene.add(pivot);
  const shadow = addShadow(size * 0.62);
  return {
    pivot, body, shadow,
    async draw(inner) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ACT_PX}" height="${ACT_PX}" viewBox="${vb.join(' ')}">${inner}</svg>`;
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      ctx.clearRect(0, 0, ACT_PX, ACT_PX); ctx.drawImage(img, 0, 0, ACT_PX, ACT_PX); tex.needsUpdate = true;
    },
  };
}
const cast = {
  aw:      makeActor({ vb: [-420, -360, 840, 840], feet: 316, scale: 1.0 }),
  calmar:  makeActor({ vb: [-420, -500, 840, 840], feet: 306, scale: 0.9 }),
  sereno:  makeActor({ vb: [-470, -480, 940, 940], feet: 294, scale: 0.9 }),
  aire:    makeActor({ vb: [-560, -580, 1100, 1100], feet: 481, scale: 0.66 }),
  scallop: makeActor({ vb: [-330, -280, 660, 660], feet: 245, scale: 0.5 }),
};

// ---------- 道具：螢火蟲罐 ----------
const JAR = new THREE.Vector3(1.08, 0, 2.3);   // 在 Awaluz7 和小卷中間、往前一步，吐氣那段鏡頭看得到
const jar = new THREE.Group(); jar.position.copy(JAR); scene.add(jar);
{
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.5, 40, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = 0.25; jar.add(glass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: .2 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.5; jar.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0xbcd6ee, transparent: true, opacity: .5 }));
  base.position.y = 0.01; jar.add(base);
}
const jarGlow = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
jarGlow.position.y = 0.25; jar.add(jarGlow);
const jarLight = new THREE.PointLight(0xffc870, 0, 7, 1.6); jarLight.position.set(0, 0.5, 0.25); jar.add(jarLight);

// 罐子裡的 12 隻螢火蟲
const JF = 12, jfSeed = [];
for (let i = 0; i < JF; i++) jfSeed.push({ a: rand() * 6.28, r: 0.05 + rand() * 0.11, y: 0.08 + rand() * 0.36, w: 1 + rand() * 2, d: rand() });
const jfGeo = new THREE.BufferGeometry();
jfGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(JF * 3), 3));
jfGeo.setAttribute('lit', new THREE.BufferAttribute(new Float32Array(JF), 1));
const jfMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float lit; varying float vL; void main(){ vL = lit; vec4 mv = modelViewMatrix*vec4(position,1.);
    gl_PointSize = (95.0 * lit) / -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying float vL; void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d); a*=a;
    gl_FragColor = vec4(vec3(1.0,0.85,0.45)*2.4, a*vL); }`,
});
scene.add(new THREE.Points(jfGeo, jfMat));

// ---------- 劇本時間表 ----------
// 規則（3 秒內講完）：慢慢吐一口氣，螢火蟲就醒一隻。小卷太急 → 失敗；家人來了一起慢慢吐 → 全亮。
const T = { blowIn: 0.5, blowOut: 1.15, blowEnd: 1.55, wave: 5.0, inhale: 6.1, exhale: 7.0, lit: 8.5, end: 10 };
const easeInOut = (u) => smooth(u);
// 走路：x 從 x0 走到 x1，一跳一跳（hz 每秒幾跳）
function walk(t, t0, t1, x0, x1, hz = 2.4) {
  const u = clamp((t - t0) / (t1 - t0));
  const moving = t > t0 && t < t1;
  const ph = (t - t0) * hz;
  const hop = moving ? Math.abs(Math.sin(ph * Math.PI)) : 0;
  return { x: x0 + (x1 - x0) * (u < 1 ? u : 1), hop, moving, ph, u };
}
// 呼吸段：大家一起吸 → 一起慢慢吐
function breath(t) {
  if (t >= T.inhale && t < T.exhale) return { state: 'in', fill: 0.3 + 0.7 * smooth((t - T.inhale) / (T.exhale - T.inhale)) };
  if (t >= T.exhale && t < T.lit) return { state: 'out', fill: 1 - smooth((t - T.exhale) / (T.lit - T.exhale)) * 0.8 };
  return null;
}
const happyHop = (t, delay, h = 0.25) => { const u = (t - T.lit - delay) / 0.45; return u > 0 && u < 2 ? Math.abs(Math.sin(u * Math.PI)) * h * (u < 1 ? 1 : 0.5) : 0; };

function actAwaluz(t) {
  const w = walk(t, 2.3, 5.0, -5.2, 0.42);
  const a = cast.aw;
  a.pivot.position.set(w.x, w.hop * 0.16, 1.45);
  let state = 'happy', pose = w.moving ? aw7Tween('crouch', 'jump', w.hop) : AW7_POSES.idle, fill;
  if (t >= T.wave && t < T.inhale) { state = 'happy'; pose = aw7Tween('idle', 'wave', smooth((t - T.wave) / 0.3)); }
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; pose = b.state === 'in' ? aw7Tween('idle', 'stretch', smooth((t - T.inhale) / 0.9)) : aw7Tween('stretch', 'sit', smooth((t - T.exhale) / 1.4)); }
  if (t >= T.lit) { state = 'happy'; const h = happyHop(t, 0.1); pose = aw7Tween('sit', 'jump', h * 4); a.pivot.position.y = h; }
  pose = { ...pose, a0: [...pose.a0], curl: [...pose.curl], len: [...pose.len] };
  if (t >= T.wave && t < T.inhale) pose.rot += 6 * Math.sin((t - T.wave) * 9);  // 揮手時身體跟著晃
  a.body.rotation.z = (t >= T.wave && t < T.inhale) ? -0.06 : 0;             // 往小卷那邊靠
  return a.draw(awaluz7({ state, pose, fill, f: t * 30, lively: w.moving ? 1.6 : 1 }));
}
function actFamily(who, t, start, x0, x1, z, delay) {
  const a = cast[who];
  const w = walk(t, start, start + 2.7, x0, x1, 2.0 + delay);
  const glide = who === 'sereno';                           // 軟絲用滑的（鰭在擺），小烏賊用跳的
  a.pivot.position.set(w.x, w.hop * (glide ? 0.04 : 0.13), z);
  a.body.scale.set(1 + w.hop * 0.05, 1 - w.hop * 0.06, 1);
  let state = 'ready', fill = 0.5;
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; a.body.scale.set(1 + (fill - 0.5) * 0.06, 1 + (fill - 0.5) * 0.08, 1); }
  if (t >= T.lit) a.pivot.position.y = happyHop(t, delay * 0.25 + 0.2, 0.2);
  a.body.rotation.z = w.moving ? Math.sin(w.ph * Math.PI) * 0.05 : 0;
  return a.draw(aw7family({ who, state, fill, f: t * 30, lively: w.moving ? 1.8 : 1 }));
}
function actAire(t) {
  const a = cast.aire;
  a.pivot.position.set(1.72, 0, 1.45);
  let state = 'ready', fill = 0.5, droop = 0, lean = 0;
  if (t >= T.blowIn && t < T.blowOut) { state = 'in'; fill = 0.5 + 0.5 * smooth((t - T.blowIn) / 0.5); }      // 深吸一大口
  else if (t >= T.blowOut && t < T.blowEnd) { state = 'out'; fill = 0.2; lean = 0.12; }                          // 用力「呼——」吹罐子
  else if (t >= T.blowEnd && t < 4.4) { droop = smooth((t - T.blowEnd) / 0.5); }                                  // 沒反應，垂頭
  else if (t >= 4.4 && t < T.inhale) { droop = 1 - smooth((t - 4.4) / 0.4); lean = -0.1 * smooth((t - 4.4) / 0.4); } // 聽到家人來，轉向左邊
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; lean = 0; }
  a.body.rotation.z = lean + droop * 0.08;
  a.body.scale.set(1 + droop * 0.04, 1 - droop * 0.1, 1);
  if (t >= 5.3 && t < 5.75) a.pivot.position.y = Math.sin((t - 5.3) / 0.45 * Math.PI) * 0.12;   // 被揮手，小跳一下回應
  if (t >= T.lit) a.pivot.position.y = happyHop(t, 0, 0.4);                                       // 最高興，跳最高
  return a.draw(aw7family({ who: 'aire', state, fill, f: t * 30, lively: droop > 0.5 ? 0.6 : 1.2 }));
}
function actScallop(t) {
  const a = cast.scallop;
  a.pivot.position.set(1.55, 0, 2.6);
  const b = breath(t);
  const fill = t < T.exhale ? 0.15 : 0.15 + 0.85 * smooth((t - T.exhale) / 1.2);   // 大家吐氣時，扇貝慢慢打開
  return a.draw(aw7family({ who: 'scallop', state: b ? b.state : 'ready', fill, f: t * 30 }));
}
// 罐子亮幾隻
function litCount(t) {
  if (t >= 1.3 && t < 1.75) return 0.6 * Math.sin((t - 1.3) / 0.45 * Math.PI);   // 小卷太用力：閃一下就熄
  if (t < T.exhale) return 0;
  return JF * smooth((t - T.exhale) / (T.lit - T.exhale));
}

// ---------- 鏡頭（時間、位置、看哪裡、FOV）----------
const keys = [
  [0.0, [3.3, 1.25, 6.6], [1.5, 0.65, 1.5], 36],
  [2.3, [2.6, 1.25, 6.4], [1.2, 0.65, 1.5], 36],
  [4.0, [-1.0, 1.5, 7.4], [-1.4, 0.8, 1.3], 40],
  [5.6, [0.6, 1.3, 6.1], [0.5, 0.8, 1.45], 36],
  [7.4, [0.8, 1.45, 6.3], [0.75, 0.6, 1.8], 36],
  [8.7, [0.8, 1.5, 6.6], [0.8, 1.2, 1.0], 40],
  [10.0, [0.7, 1.9, 7.4], [0.8, 2.6, -2.0], 46],
];
const pc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
const tc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
function camAt(t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, , , f0] = keys[i], [t1, , , f1] = keys[i + 1];
  const local = clamp((t - t0) / (t1 - t0));
  const u = (i + local) / (keys.length - 1);
  return { p: pc.getPoint(clamp(u)), q: tc.getPoint(clamp(u)), fov: f0 + (f1 - f0) * smooth(local) };
}

// ---------- 字幕 ----------
const cap = document.getElementById('cap'), hud = document.getElementById('hud'), endc = document.getElementById('end');
const fadeWin = (t, a, b, f = 0.3) => smooth((t - a) / f) * (1 - smooth((t - b) / f));

window.renderAt = async function (t) {
  const c = camAt(t);
  camera.position.copy(c.p); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.q);
  starMat.uniforms.t.value = t; oceanMat.uniforms.t.value = t + 3; oceanMat.uniforms.neon.value = 0;
  for (const p of palms) { p.crown.rotation.z = Math.sin(t * 0.9 + p.phase) * 0.05; p.crown.rotation.x = Math.cos(t * 0.7 + p.phase) * 0.04; }

  // 演員：看板只轉水平角度面向鏡頭
  await Promise.all([
    actAwaluz(t),
    actFamily('calmar', t, 2.6, -6.2, -0.32, 1.25, 0.0),
    actFamily('sereno', t, 2.9, -7.0, -1.1, 1.1, 0.4),
    actAire(t), actScallop(t),
  ]);
  for (const a of Object.values(cast)) {
    a.pivot.rotation.y = Math.atan2(camera.position.x - a.pivot.position.x, camera.position.z - a.pivot.position.z);
    a.shadow.position.set(a.pivot.position.x, 0.035, a.pivot.position.z + 0.02);
    const s = 1 - Math.min(0.5, a.pivot.position.y * 1.5);    // 跳起來時影子變小變淡
    a.shadow.scale.setScalar(s); a.shadow.material.opacity = s;
  }

  // 罐子與螢火蟲
  const n = litCount(t), fly = clamp((t - T.lit) / 1.5);
  const pa = jfGeo.attributes.position, la = jfGeo.attributes.lit;
  for (let i = 0; i < JF; i++) {
    const s = jfSeed[i];
    const on = n < 1 ? (i === 0 ? n : 0) : clamp(n - i);  // 第 i 隻在 n 超過 i 時亮（閃一下時只有第一隻）
    const ang = s.a + t * s.w;
    const out = clamp((t - T.lit - s.d * 0.6) / 1.4);    // 飛出罐子、繞圈往上
    const R = s.r + out * out * (0.6 + s.d * 1.4), Y = s.y + out * out * (2.5 + s.d * 3.5);
    pa.setXYZ(i, JAR.x + Math.cos(ang) * R, Y + Math.sin(t * 3 + i) * 0.02, JAR.z + Math.sin(ang) * R);
    la.setX(i, on * (0.75 + 0.25 * Math.sin(t * 7 + i * 2)));
  }
  pa.needsUpdate = true; la.needsUpdate = true;
  const glow = clamp(n / JF) * (1 - fly * 0.6);
  jarGlow.material.opacity = glow * 0.55 + (n > 0 && n < 1 ? n * 0.3 : 0);
  jarLight.intensity = glow * 9 + (n > 0 && n < 1 ? n * 3 : 0);

  // 背景螢火蟲：結尾整片海灘一起醒來
  ffMat.uniforms.pulse.value = -1.8 * (1 - smooth((t - T.lit - 0.2) / 1.2));
  const fp = ffGeo.attributes.position;
  for (let i = 0; i < FF; i++) { const f = ffBase[i]; const life = ((t * f.sp + f.off) % 6); fp.setXYZ(i, f.x + Math.sin(t * 0.7 + f.w) * 0.6, 0.2 + life * 1.1, f.z + Math.cos(t * 0.5 + f.w) * 0.6); }
  fp.needsUpdate = true;

  bloom.strength = 0.38 + glow * 0.3;
  grade.uniforms.t.value = t; grade.uniforms.flash.value = 0; grade.uniforms.ca.value = 0;

  // 字幕
  cap.style.opacity = fadeWin(t, 0.15, 2.6);
  hud.textContent = t < T.exhale ? '一起吸——' : '慢慢吐——';
  hud.style.opacity = fadeWin(t, T.inhale, T.lit - 0.1, 0.2);
  endc.style.opacity = smooth((t - 8.9) / 0.5);
  composer.render();
};
window.ready = true;
