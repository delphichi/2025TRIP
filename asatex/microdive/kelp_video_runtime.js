// ═══ 海藻森林影片時間軸（秒）— 跟 music/microdive_kelp_music.py 的常數一致 ═══
const T = { I2: 1.2, I3: 2.4, OR: 3.4, B0: 5.0, BR: 12, N: 5 }; T.CL = T.B0 + T.BR * T.N; T.EN = T.CL + 2.5; T.CA = T.EN + 4.0; T.TOTAL = T.CA + 2.5;
window.TOTAL = T.TOTAL;
const L = EN ? {
  lv: 'Kelp Forest', depth: d => `Depth −${d} m · Micro Mode`, br: n => `Breath ${n}/5`, btn: { in: 'IN', hold: 'HOLD', out: 'OUT' }, sec: s => `${s}s`, dir: 'MOVE', jet: 'JET',
  in1: ['Tap the side of the visor', 'Shrink to Micro Mode'], beep: 'Beep!',
  on: ['Micro Mode ON', 'Mission: 5 sun shards · swim to the surface'], bannerOn: ['MICRO MODE ON', 'Octopus Micro Dive', 'Kelp Forest · In 4 · Hold 2 · Out 6'],
  title: { in: n => `Inhale ${n}`, hold: n => `Hold ${n}`, out: n => `Exhale ${n}` },
  subs: [['Fill the mantle · glide between the kelp', 'Lock on · the sun shard in the leaves', 'Jet upward!'],
    ['Breathe in again · look up', 'Lock on · the next shard', 'Jet! Up the kelp alley'],
    ['Turn while you inhale · ← the kelp is too thick', 'Lock on · around the corner', 'Jet around it!'],
    ['The light is getting brighter · fill up', 'Lock on · the shard above', 'Jet! Almost there'],
    ['The kelp canopy is right above', 'Lock on · the shard in the gap', 'Slowly out · through the gap']],
  clear: ['You reached the surface!', '5 breaths · 5 sun shards'], bannerClear: ['★ ★ ★', 'LEVEL CLEAR', 'From −18 m to the surface'],
  end: ['Micro Mode OFF', 'Back to full size · sunbathing on the sea'], cardA: 'Breathe in · Dream out', cardB: 'Octopus Micro Dive · Kelp Forest', titleSize: 78,
} : {
  lv: '海藻森林', depth: d => `深度 −${d} m · 微型模式`, br: n => `呼吸 ${n}/5`, btn: { in: '吸', hold: '停', out: '吐' }, sec: s => `${s} 秒`, dir: '方向', jet: '噴射',
  in1: ['按一下面罩側邊', '縮小成微型模式'], beep: '嗶！',
  on: ['微型模式 啟動', '任務：收集 5 塊陽光碎片 · 游到海面'], bannerOn: ['MICRO MODE ON', '章魚微型探險', '海藻森林 · 吸 4 停 2 吐 6'],
  title: { in: n => `吸 ${n}`, hold: n => `停 ${n}`, out: n => `吐 ${n}` },
  subs: [['外套膜吸飽水 · 在海藻之間慢慢滑', '準星鎖定 · 海藻葉縫裡的陽光碎片', '噴射往上衝！'],
    ['再吸一口 · 抬頭看看', '鎖定 · 下一塊碎片', '噴射！沿著海藻小路往上'],
    ['吸氣時轉向 · ← 前面海藻太密', '鎖定 · 轉角後面', '噴射繞過去！'],
    ['光越來越亮了 · 吸飽一點', '鎖定 · 上面的碎片', '噴射！快到了'],
    ['海藻天幕就在頭上', '鎖定 · 縫裡的碎片', '慢慢吐 · 從縫裡穿過去']],
  clear: ['衝出海面！', '5 口氣 · 5 塊陽光碎片'], bannerClear: ['★ ★ ★', 'LEVEL CLEAR', '從 −18 m 游到海面'],
  end: ['微型模式 關閉', '變回原本大小 · 在海面曬太陽'], cardA: '深呼吸，用遊戲學習', cardB: '章魚微型探險 · 海藻森林', titleSize: 96,
};
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : .5 - .5 * Math.cos(Math.PI * u);
const cl = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const lerp = (a, b, u) => a + (b - a) * u;

// ═══ 路線：吸＝滑行減速、停＝幾乎不動、吐＝噴射爆衝再慢慢減速 ═══
const ZS = [-4, -16, -28, -40, -52], ZE = [-16, -28, -40, -52, -64];
const vel = u => u < 4 ? .35 - .05 * u : u < 6 ? .08 : .15 + 2.6 * Math.exp(-(u - 6) / 1.6);
const CUM = []; { let a = 0; for (let i = 0; i <= 1200; i++) { CUM.push(a); a += vel(i / 100) * .01; } const m = CUM[1200]; for (let i = 0; i <= 1200; i++) CUM[i] /= m; }
const prog = u => { const x = cl(u, 0, 11.999) * 100, i = Math.floor(x); return CUM[i] + (CUM[i + 1] - CUM[i]) * (x - i); };
const phase = t => { if (t < T.B0 || t >= T.CL) return { k: -1 }; const k = Math.floor((t - T.B0) / T.BR), u = t - T.B0 - k * T.BR; return { k, u, name: u < 4 ? 'in' : u < 6 ? 'hold' : 'out' }; };
const zAt = t => { const p = phase(t); if (p.k < 0) return t < T.B0 ? ZS[0] : ZE[4]; return ZS[p.k] + (ZE[p.k] - ZS[p.k]) * prog(p.u); };
function posAt(t) { const z = zAt(t), p = phase(t); let y = 0;
  if (p.k >= 0) y += p.name === 'in' ? .08 * ease(p.u / 4) : p.name === 'hold' ? .08 : .08 * (1 - ease((p.u - 6) / 6));
  return route(z).add(new V3(0, y + .03 * Math.sin(t * 1.7), 0)); }
const tanAt = z => route(z - 1.2).sub(route(z + .3)).normalize();
const TC = [0, 1, 2, 3, 4].map(k => T.B0 + k * T.BR + 10.6);
const SURFP = new V3(RX(ZE[4]), SURF + .12, ZE[4]);

// ═══ 碎片、魚、泡泡、光束 ═══
const SHARDS = TC.map((tc, i) => { const p = posAt(tc); p.y += .32 + .2 * i; p.x += (i % 2 ? -1 : 1) * (.6 + .4 * i); const n0 = scene.children.length; shard(p, .14); return { p, m: scene.children[n0], h: scene.children[n0 + 1] }; });
const FISH_GROUPS = [];
{ const n0 = scene.children.length;
  for (let z = -6; z > -66; z -= 3.2) { const r = route(z); school(new V3(r.x + (rnd() < .5 ? -1 : 1) * (1.8 + rnd() * 2), r.y + (rnd() - .3) * 3, z), 1, 0, '#ff7a14', rnd() * 6.28, 2.2); }
  for (let z = -10; z > -66; z -= 12) { const r = route(z); school(new V3(r.x + (rnd() < .5 ? -3 : 3), r.y + 2 + rnd() * 2, z), 40, 3.2, '#cfe0e6', rnd() * 6.28, .8); }
  for (let i = n0; i < scene.children.length; i++) { const g = scene.children[i]; FISH_GROUPS.push({ g, b: g.position.clone(), h: g.rotation.y, p: rnd() * 6 }); } }
const BUBM = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .45, roughness: .1, emissive: '#d8fff0', emissiveIntensity: .35 });
const AMB = []; for (let i = 0; i < 320; i++) { const z = 2 - rnd() * 70, r = route(z), m = new THREE.Mesh(SPH, BUBM); m.scale.setScalar(.012 + rnd() * .03); scene.add(m); AMB.push({ m, x: r.x + (rnd() - .5) * 9, z, y0: r.y - 3 + rnd() * 8, s: .12 + rnd() * .18 }); }
const JET = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(SPH, BUBM.clone()); m.material.depthTest = false; m.renderOrder = 1000; m.visible = false; scene.add(m); JET.push(m); }
const RAY = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
const RAYS = []; for (let i = 0; i < 46; i++) { const z = 6 - i * 1.6 - rnd() * 1.5, m = new THREE.Mesh(new THREE.PlaneGeometry(.8 + rnd() * 1.8, 30), new THREE.MeshBasicMaterial({ map: RAY, color: '#fff3c0', transparent: true, opacity: .1 + rnd() * .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.position.set(RX(z) + (rnd() - .5) * 14, SURF - 14.5, z); scene.add(m); RAYS.push(m); }
const sun = new THREE.DirectionalLight(0xfff0c8, 2.2); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -.0005;
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), new THREE.MeshBasicMaterial({ color: '#0a2a2a', transparent: true, opacity: .28, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
// 水面上／水面下切換用的材質
const SKY = scene.children.find(o => o.geometry && o.geometry.parameters && o.geometry.parameters.radius === 300), HEMI = scene.children.find(o => o.isHemisphereLight);
const SURFM = scene.children.find(o => o.geometry && o.geometry.parameters && o.geometry.parameters.width === 400);
const skyUnder = SKY.material, surfUnder = SURFM.material, FOGO = scene.fog;
const skyAbove = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: tex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fb4ff'); gr.addColorStop(.32, '#9fd6ff'); gr.addColorStop(.47, '#ffe2b0'); gr.addColorStop(.5, '#ffc98a'); gr.addColorStop(.52, '#2f8a96'); gr.addColorStop(1, '#0d3a48'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
const surfAbove = new THREE.MeshStandardMaterial({ map: topT, roughness: .25, metalness: .1 });
const RIPPLES = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.06, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });

// ═══ 章魚板子（高度 1，用 scale 縮放）═══
const BOARD = (() => { const c = document.createElement('canvas'); c.width = 700; c.height = 760; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(700 / 760, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .05, toneMapped: false, depthTest: false })); m.renderOrder = 999; scene.add(m); return { m, c, tx }; })();
const HALO2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALO, color: '#7ff3ff', blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); HALO2.renderOrder = 998; scene.add(HALO2);
async function paint(opt) { const doc = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-350 -330 700 760" width="700" height="760">${window.awaluz7(opt)}</svg>`, img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc); await img.decode();
  const g = BOARD.c.getContext('2d'); g.clearRect(0, 0, 700, 760); g.drawImage(img, 0, 0); BOARD.tx.needsUpdate = true; }
const pose = (a, b, u) => window.aw7Tween(window.AW7_POSES[a], window.AW7_POSES[b], cl(u));

// ═══ HUD ═══
const $ = id => document.getElementById(id);
const scr = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
const VISOR = 'M-150,0 C-150,-56 -116,-80 -60,-84 C-20,-87 20,-87 60,-84 C116,-80 150,-56 150,0 C150,48 122,68 80,68 C50,68 36,56 22,42 C12,32 -12,32 -22,42 C-36,56 -50,68 -80,68 C-122,68 -150,48 -150,0 Z', INK = '#3b2466';
const VT = 'translate(540,300) scale(3.4,3.2)';
const COL = { in: '#5fe3ff', hold: '#ffd76a', out: '#ff8fc8' }, SEC = { in: 4, hold: 2, out: 6 };
function panelSVG(st) {
  const btn = (k, x, y) => { const a = st.btn === k, c = COL[k], r = 58, lab = L.btn[k]; let g = '';
    if (a) { g += `<circle cx="${x}" cy="${y}" r="${r + 30}" fill="${c}" opacity=".35" filter="url(#bl)"/>`; const R = r + 13, C = 2 * Math.PI * R; g += `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="8"/><circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - st.prog)}" transform="rotate(-90 ${x} ${y})"/>`; }
    g += `<circle cx="${x}" cy="${y}" r="${r}" fill="${a ? c : 'rgba(255,255,255,.07)'}" stroke="${a ? '#fff' : c}" stroke-width="${a ? 6 : 4}" opacity="${a ? 1 : .75}"/>`;
    const fs = lab.length > 2 ? 28 : lab.length === 2 ? 36 : 52;
    g += `<text x="${x}" y="${y + fs * .35}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${a ? INK : c}">${lab}</text><text x="${x}" y="${y + r + 44}" text-anchor="middle" font-size="25" font-weight="700" fill="rgba(255,255,255,${a ? .95 : .5})">${L.sec(SEC[k])}</text>`; return g; };
  const cx = 215, cy = 292; let d = `<path d="M${cx - 34},${cy - 104} h68 v70 h70 v68 h-70 v70 h-68 v-70 h-70 v-68 h70 Z" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linejoin="round"/>`;
  for (const [k, dx, dy, rot] of [['U', 0, -1, 0], ['R', 1, 0, 90], ['D', 0, 1, 180], ['L', -1, 0, 270]]) { const a = st.dir === k, x = cx + dx * 68, y = cy + dy * 68;
    if (a) d += `<rect x="${x - 34}" y="${y - 34}" width="68" height="68" rx="12" fill="#5fe3ff" filter="url(#bl)" opacity=".6"/><rect x="${x - 34}" y="${y - 34}" width="68" height="68" rx="12" fill="#5fe3ff" stroke="#fff" stroke-width="4"/>`;
    d += `<path d="M0,-16 L15,10 L-15,10 Z" transform="translate(${x},${y}) rotate(${rot})" fill="${a ? INK : 'rgba(255,255,255,.75)'}"/>`; }
  d += `<circle cx="${cx}" cy="${cy}" r="14" fill="rgba(255,255,255,.25)"/><text x="${cx}" y="${cy + 150}" text-anchor="middle" font-size="25" font-weight="700" fill="rgba(255,255,255,.5)">${L.dir}</text>`;
  const gx = 838, gy = 168, gw = 54, gh = 214, f = gh * st.jet;
  const gauge = `<text x="${gx + gw / 2}" y="${gy - 20}" text-anchor="middle" font-size="25" font-weight="700" fill="rgba(255,255,255,.6)">${L.jet}</text><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="27" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.4)" stroke-width="4"/>` +
    (f > 1 ? `<rect x="${gx + 7}" y="${gy + gh - Math.max(f, 40) + 7}" width="${gw - 14}" height="${Math.max(f, 40) - 14}" rx="20" fill="url(#jet)"/>` : '') + [.25, .5, .75].map(t => `<line x1="${gx + gw + 8}" x2="${gx + gw + 22}" y1="${gy + gh * t}" y2="${gy + gh * t}" stroke="rgba(255,255,255,.4)" stroke-width="3"/>`).join('') +
    `<text x="${gx + gw / 2}" y="${gy + gh + 44}" text-anchor="middle" font-size="25" font-weight="700" fill="rgba(255,255,255,.5)">${Math.round(st.jet * 100)}%</text>`;
  return `<defs><linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26306a"/><stop offset="1" stop-color="#0b1030"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#2f3672" stop-opacity=".93"/><stop offset=".55" stop-color="#1a1f4d" stop-opacity=".95"/><stop offset="1" stop-color="#2a2160" stop-opacity=".95"/></linearGradient>
    <linearGradient id="jet" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5fe3ff"/><stop offset="1" stop-color="#e9fdff"/></linearGradient>
    <clipPath id="in"><path d="${VISOR}" transform="${VT} scale(0.95,0.93)"/></clipPath><filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <path d="M0,470 Q0,420 60,420 H1020 Q1080,420 1080,470 V760 H0 Z" fill="url(#base)"/><path d="M60,424 H1020" stroke="rgba(255,255,255,.18)" stroke-width="3"/>
    <path d="${VISOR}" transform="${VT}" fill="#ffffff"/><path d="${VISOR}" transform="${VT} scale(0.95,0.93)" fill="url(#glass)"/>
    <g clip-path="url(#in)"><path d="M120,40 L360,40 L140,560 L-100,560 Z" fill="#c9cbd6" opacity=".14"/><path d="M400,40 L470,40 L250,560 L180,560 Z" fill="#c9cbd6" opacity=".08"/></g>
    <path d="${VISOR}" transform="${VT}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${VISOR}" transform="${VT} scale(0.95,0.93)" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <text x="540" y="118" text-anchor="middle" font-size="22" font-weight="700" letter-spacing="6" fill="rgba(255,255,255,.5)">AWALUZ7 · MICRO MODE</text><circle cx="318" cy="111" r="7" fill="${st.btn ? COL[st.btn] : '#7dff9a'}"/>
    ${d}${btn('in', 420, 250)}${btn('hold', 540, 250)}${btn('out', 660, 250)}${gauge}<text x="540" y="640" text-anchor="middle" font-size="24" font-weight="700" letter-spacing="4" fill="rgba(255,255,255,.28)">FeelFul</text>`;
}
$('lv').textContent = L.lv;
const GL = `<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd76a"/><stop offset="1" stop-color="#f0a020"/></linearGradient></defs>`;
const hr = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const setCap = c => { if (!c) { $('cap').style.opacity = 0; return; } $('cap').style.opacity = 1; $('capa').textContent = c[0]; $('capb').textContent = c[1]; };
const setBanner = (b, o) => { $('banner').style.opacity = o; if (b) $('banner').innerHTML = `<div class="k">${b[0]}</div><div class="t" style="font-size:${b[1] === 'LEVEL CLEAR' ? 96 : L.titleSize}px">${b[1]}</div><div class="m">${b[2]}</div>`; };
const LOGO = new Image(); LOGO.src = '../品牌/logo-simple-color-whitevisor.svg'; await LOGO.decode().catch(() => {});
$('card').innerHTML = `<img src="../品牌/logo-simple-color-whitevisor.svg" style="width:560px"><div class="cn">FeelFul</div><div class="ca">${L.cardA}</div><div class="cb">${L.cardB}</div>`;
// 開場位置：海床上的大 Awaluz7
const P0 = new V3(PX(-2), 1.45, -2), R0 = posAt(T.B0), BIGH = 2.6, MH = .74, SH_ = .8;
const chev = (cx, cy, d, inward, o) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => { const px = cx + sx * d * .8, py = cy + sy * d, s = inward ? 1 : -1; return `<path d="M${px - sx * 60 * s},${py} L${px},${py} L${px},${py - sy * 60 * s}" fill="none" stroke="#7ff3ff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`; }).join('');

// ═══ 每一格 ═══
window.setFrame = async function (t) {
  const p = phase(t), card = t >= T.CA, above = t >= T.CL, ending = t >= T.EN && t < T.CA;
  document.body.className = (t < T.I3 || ending || card) ? 'big' : '';
  // 水面上下切換
  scene.fog = above ? null : FOGO; SKY.material = above ? skyAbove : skyUnder; SURFM.material = above ? surfAbove : surfUnder; HEMI.intensity = above ? 1.3 : 1.35;
  for (const r of RAYS) r.visible = !above; for (const a of AMB) a.m.visible = !above;
  let C, LK, BP, bh, view = 'back', offY = 270, fov = 70, opt;
  if (t < T.OR) { // 開場：前面看 → 縮小 → 繞到背後
    const s = ease(cl((t - T.I2) / (T.I3 - T.I2)));
    BP = new V3(lerp(P0.x, R0.x, s), lerp(P0.y, R0.y, s), lerp(P0.z, R0.z, s)); bh = lerp(BIGH, MH, s);
    const fd = lerp(5.2, 2.15, s), fh = lerp(.65, .52, s), fl = lerp(.3, .2, s);
    const th = Math.PI * ease(cl((t - T.I3) / (T.OR - T.I3))), side = -1;
    C = BP.clone().add(new V3(Math.sin(th) * fd * side * .9 + (1 - s) * .25, fh, -Math.cos(th) * fd)); LK = BP.clone().add(new V3(0, fl, 0));
    if (th > Math.PI * .999) { LK = BP.clone().addScaledVector(tanAt(BP.z), .7).add(new V3(0, .2, 0)); }
    else if (th > 0) LK.lerp(BP.clone().addScaledVector(tanAt(BP.z), .7).add(new V3(0, .2, 0)), th / Math.PI);
    view = th < Math.PI / 2 ? 'front' : 'back'; offY = lerp(-120, 270, s);
    opt = t < T.I2 ? { view: 'front', state: 'in', pose: pose('idle', 'wave', t / .6), fill: .8, f: t * 6 } : { view, state: 'in', pose: pose('wave', 'idle', (t - T.I2) / .6), fill: .6, f: t * 6 };
  } else if (!above) { // 五口氣：背後追尾
    const R = posAt(t), D = tanAt(R.z), v = p.k >= 0 ? vel(p.u) : .1; BP = R; bh = MH;
    C = R.clone().addScaledVector(D, -(2.15 + .25 * Math.min(v, 2.8))).add(new V3(0, .52, 0)); LK = R.clone().addScaledVector(D, .7).add(new V3(0, .2, 0)); fov = 70 + 3 * Math.min(v, 2.8);
    if (p.k < 0) opt = { view: 'back', state: 'in', pose: 'idle', fill: .5, f: t * 6 };
    else if (p.name === 'in') opt = { view: 'back', state: 'in', pose: pose('idle', 'stretch', p.u / 4), fill: .3 + .7 * ease(p.u / 4), f: t * 6 };
    else if (p.name === 'hold') opt = { view: 'back', state: 'hold', pose: pose('stretch', 'crouch', (p.u - 4) / 2 * .6), fill: 1, f: t * 3 };
    else opt = { view: 'back', state: 'out', pose: p.u < 6.4 ? pose('crouch', 'jump', (p.u - 6) / .4) : pose('jump', 'idle', (p.u - 6.4) / 5.6), fill: 1 - .8 * ease((p.u - 6) / 6), f: t * 8 };
  } else { // 衝出海面 → 變回原大小
    const g = ending ? ease(cl((t - T.EN - .3) / 1.6)) : 0, pop = ease(cl((t - T.CL) / .5)); bh = lerp(SH_, BIGH, g); view = 'front';
    BP = SURFP.clone(); BP.y = SURF - .3 + (.3 + .12) * pop + lerp(0, .43, g) + .03 * Math.sin(t * 2);
    C = new V3(BP.x + lerp(.5, .4, g), SURF + lerp(.42, 1.1, g), BP.z - lerp(2.3, 5.4, g)); LK = new V3(BP.x + lerp(.5, .2, g), SURF + lerp(.25, .85, g), BP.z); offY = lerp(270, -120, g);
    opt = { view: 'front', state: 'happy', pose: pose('idle', 'wave', (t - T.CL) / .6), fill: .6, f: t * 6 };
  }
  camera.setViewOffset(W, H, 0, offY, W, H); camera.fov = fov; camera.position.copy(C); camera.lookAt(LK); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  BOARD.m.position.copy(BP); BOARD.m.scale.setScalar(bh); BOARD.m.quaternion.copy(camera.quaternion); BOARD.m.material.depthTest = above;
  await paint(opt);
  HALO2.visible = t > T.I2 && t < T.I3 + .5; HALO2.position.copy(BP); HALO2.scale.setScalar(bh * 1.6); HALO2.material.opacity = .8 * Math.sin(Math.PI * cl((t - T.I2) / (T.I3 + .5 - T.I2)));
  if (ending && t < T.EN + 1.9) { HALO2.visible = true; HALO2.material.color.set('#ffe9a0'); HALO2.scale.setScalar(bh * 1.6); HALO2.material.opacity = .7 * Math.sin(Math.PI * cl((t - T.EN - .2) / 1.7)); } else HALO2.material.color.set('#7ff3ff');
  shadow.visible = BP.y < 3; shadow.position.set(BP.x, .03, BP.z); shadow.scale.set(bh / MH, bh / MH * .6, 1);
  sun.position.copy(BP).add(new V3(6, 30, 8)); sun.target.position.copy(BP);
  // 會動的東西
  for (const f of FISH_GROUPS) { const fw = new V3(Math.cos(f.h), 0, -Math.sin(f.h)); f.g.position.copy(f.b).addScaledVector(fw, t * .25).add(new V3(0, .06 * Math.sin(t * 1.8 + f.p), 0)); f.g.visible = !above; }
  for (const a of AMB) a.m.position.set(a.x + .1 * Math.sin(t + a.y0), a.y0 + (t * a.s) % 4, a.z);
  for (const r of RAYS) { r.lookAt(camera.position.x, r.position.y, camera.position.z); r.rotateZ(.3); }
  SHARDS.forEach((q, i) => { const on = t < TC[i]; q.m.visible = q.h.visible = on; q.m.position.y = q.p.y + .04 * Math.sin(t * 2 + i); q.h.position.y = q.m.position.y; q.m.rotation.y = t * 1.5 + i; });
  let j = 0; if (!above) for (let k = 0; k < 5; k++) { const t0 = T.B0 + k * T.BR + 6; for (let i = 0; i < 60; i++) { const tb = t0 + i * .05, a = t - tb; if (a < 0 || a > 1.6 || j >= JET.length) continue; const pb = posAt(tb), db = tanAt(pb.z), m = JET[j++];
    m.visible = true; m.position.copy(pb).addScaledVector(db, -(.2 + a * .3)).add(new V3((hr(i + k * 61) - .5) * (.12 + a * .4), -.18 - a * .3 + (hr(i * 3 + 7) - .5) * .15, 0)); m.scale.setScalar((.012 + .018 * hr(i * 7)) * (1 + a) * (a > 1.2 ? (1.6 - a) / .4 : 1)); } }
  for (; j < JET.length; j++) JET[j].visible = false;
  RIPPLES.forEach((m, i) => { const a = ((t - T.CL) / 2.2 + i / 4) % 1; m.visible = above && !card; m.position.set(BP.x, SURF + .01, BP.z); m.scale.setScalar(bh * (.5 + a * 1.6)); m.material.opacity = .55 * (1 - a); });
  renderer.render(scene, camera);

  // ── HUD ──
  const collected = TC.filter(tc => t >= tc).length, last = TC.filter(tc => t >= tc).pop();
  $('pearls').innerHTML = [0, 1, 2, 3, 4].map(i => `<div class="pearl${i < collected ? ' on' : ''}"></div>`).join('') + (last !== undefined && t < last + 1 ? `<div id="plus" style="opacity:${1 - (t - last)}">+1</div>` : '');
  $('depth').textContent = L.depth(above ? 0 : Math.max(0, Math.round(18 * (SURF - .8 - BP.y) / (SURF - 1.6))));
  $('br').textContent = L.br(p.k >= 0 ? p.k + 1 : above ? 5 : 0);
  const hudOn = t >= T.OR - .2 && !ending && !card, endFade = ending ? cl(1 - (t - T.EN) / .5) : 1;
  $('top').style.opacity = hudOn ? cl((t - T.OR + .2) / .4) : ending ? endFade : 0;
  const slide = t < T.CA ? (t < T.EN ? 1 - ease(cl((t - 3.0) / .6)) : ease(cl((t - T.EN) / .6))) : 1;
  $('panel').style.transform = `translateY(${slide * 780}px)`;
  let st = { btn: null, prog: 0, jet: t < T.B0 ? .15 * cl((t - 3.4) / .5) : 0, dir: null };
  if (p.k >= 0) { st.btn = p.name; st.prog = p.name === 'in' ? p.u / 4 : p.name === 'hold' ? (p.u - 4) / 2 : (p.u - 6) / 6; st.jet = p.name === 'in' ? ease(p.u / 4) : p.name === 'hold' ? 1 : 1 - ease((p.u - 6) / 5); if (p.k === 2 && p.name === 'in') st.dir = 'L'; }
  $('panel').innerHTML = panelSVG(st);
  // 字卡
  if (t < T.I2) setCap(L.in1); else if (t < T.OR + .1) setCap(null);
  else if (t < T.B0) setCap(L.on);
  else if (p.k >= 0) { const n = p.name === 'in' ? Math.ceil(4 - p.u) : p.name === 'hold' ? Math.ceil(6 - p.u) : Math.ceil(12 - p.u); setCap([L.title[p.name](n), L.subs[p.k][p.name === 'in' ? 0 : p.name === 'hold' ? 1 : 2]]); }
  else if (t < T.EN) setCap(L.clear); else if (ending) setCap(t > T.EN + .6 ? L.end : null); else setCap(null);
  if (t >= 3.0 && t < 4.9) setBanner(L.bannerOn, cl((t - 3.0) / .3) * cl((4.9 - t) / .3)); else if (t >= T.CL + .4 && t < T.EN) setBanner(L.bannerClear, cl((t - T.CL - .4) / .3) * cl((T.EN - t) / .25)); else setBanner(null, 0);
  // 特效層
  let fx = GL;
  const bw = bh * 700 / 760, rr = new V3(1, 0, 0).applyQuaternion(camera.quaternion), uu = new V3(0, 1, 0).applyQuaternion(camera.quaternion), at = (sx, sy) => scr(BP.clone().addScaledVector(rr, sx / 700 * bw).addScaledVector(uu, -(sy - 50) / 760 * bh));
  if (t > .55 && t < T.I2 + .3) { const [x, y] = at(249, 9), a = t - .55; fx += `<g filter="url(#gl)">${[0, .15, .3].map(d => `<circle cx="${x}" cy="${y}" r="${30 + Math.max(0, a - d) * 160}" fill="none" stroke="#7ff3ff" stroke-width="6" opacity="${cl(1 - (a - d) / .6)}"/>`).join('')}</g><text x="${x + 20}" y="${y - 100}" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" filter="url(#gl)" opacity="${cl(a / .1) * cl((T.I2 + .3 - t) / .2)}">${L.beep}</text>`; }
  if (t >= T.I2 - .1 && t < T.I3 + .3) { const u = cl((t - T.I2) / (T.I3 - T.I2)), [cx, cy] = at(0, 60), o = cl((t - T.I2 + .1) / .15) * cl((T.I3 + .3 - t) / .3), pct = Math.round(lerp(100, 1, ease(u)));
    fx += `<g filter="url(#gl)">${chev(cx, cy, 520 - 380 * ease(u), true, .9 * o)}${chev(cx, cy, 440 - 330 * ease(u), true, .5 * o)}</g><text x="540" y="${1320}" text-anchor="middle" font-size="44" font-weight="900" letter-spacing="6" fill="#bff8ff" filter="url(#gl)" opacity="${o}">SIZE ${pct}%</text>`;
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + u * 3, r = (1 - u) * 520 + 60; fx += `<circle cx="${cx + Math.cos(a) * r * .8}" cy="${cy + Math.sin(a) * r}" r="${5 + 4 * hr(i)}" fill="#bff8ff" opacity="${o * .8}" filter="url(#gl)"/>`; } }
  if (ending && t < T.EN + 1.9) { const u = ease(cl((t - T.EN - .3) / 1.6)), [cx, cy] = at(0, 60), o = cl((t - T.EN - .1) / .2) * cl((T.EN + 1.9 - t) / .3), pct = Math.round(lerp(1, 100, u));
    fx += `<g filter="url(#gl)">${chev(cx, cy, 160 + 360 * u, false, .9 * o)}</g><text x="540" y="1300" text-anchor="middle" font-size="44" font-weight="900" letter-spacing="6" fill="#fff6c8" filter="url(#gl)" opacity="${o}">SIZE ${pct}%</text>`; }
  if (ending && t > T.EN + 1.6) { const [hx, hy] = at(0, -60); for (let i = 0; i < 5; i++) { const ap = cl((t - T.EN - 1.6 - i * .3) / .3), a = Math.PI * (1.15 + i * .175); if (ap > 0) fx += `<g transform="translate(${hx + Math.cos(a) * 400},${hy + Math.sin(a) * 360 + 8 * Math.sin(t * 2 + i)}) scale(${ease(ap)})" filter="url(#gl)"><path d="M0,-32 L22,0 L0,32 L-22,0 Z" fill="url(#sg)" stroke="#fff6c8" stroke-width="3"/></g>`; } }
  // 衝出海面：水花
  if (above && t < T.CL + 1.2) { const a = t - T.CL, [x, y] = scr(new V3(BP.x, SURF, BP.z)); for (let i = 0; i < 26; i++) { const an = -Math.PI * (.08 + .84 * hr(i * 3)), sp = 380 + 420 * hr(i * 7), px = x + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 900 * a * a; fx += `<circle cx="${px}" cy="${py}" r="${7 + 9 * hr(i)}" fill="#e9fdff" opacity="${.9 * cl(1 - a / 1.2)}"/>`; }
    fx += `<rect width="1080" height="1920" fill="#ffffff" opacity="${.7 * cl(1 - a / .35)}"/>`; }
  if (t >= T.B0 && !above) {
    if (p.name === 'hold') { const [x, y] = scr(SHARDS[p.k].p), z = cl((p.u - 4) / .4), b = 110 * (1.7 - .7 * ease(z)), kk = 36;
      fx += `<g stroke="#ffd76a" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#gl)">` + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => `<path d="M${x + sx * b},${y + sy * (b - kk)} L${x + sx * b},${y + sy * b} L${x + sx * (b - kk)},${y + sy * b}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="46" stroke-dasharray="14 12" transform="rotate(${p.u * 90} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="7" fill="#ffd76a"/></g><text x="${x}" y="${y - b - 22}" text-anchor="middle" font-size="34" font-weight="900" fill="#ffd76a" filter="url(#gl)" opacity="${z}">LOCK</text>`; }
    if (p.k === 2 && p.u < 6) { for (let i = 0; i < 16; i++) { const q = posAt(T.B0 + 2 * T.BR + 6 + i * .35), [x, y] = scr(q); fx += `<circle cx="${x}" cy="${y}" r="${9 - i * .3}" fill="#9ff7ff" opacity="${.9 - i * .04}" filter="url(#gl)"/>`; } }
    if (p.name === 'out' && p.u < 8.2) { const [cx, cy] = scr(BP), o = (p.k === 4 ? .3 : .55) * (1 - (p.u - 6) / 2.2); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + hr(i + p.k) * .1, r1 = 300 + hr(i * 5 + p.k) * 140 + (p.u - 6) * 60, r2 = r1 + 140 + hr(i * 9) * 260; if (cy + Math.sin(a) * r1 > 1000) continue; fx += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" stroke="#fff" stroke-width="${3 + hr(i * 3) * 4}" opacity="${o * (.5 + hr(i * 11) * .5)}" stroke-linecap="round"/>`; } }
    TC.forEach((tc, i) => { const a = t - tc; if (a < 0 || a > .7) return; const [x, y] = scr(SHARDS[i].p); fx += `<g filter="url(#gl)" opacity="${1 - a / .7}"><circle cx="${x}" cy="${y}" r="${20 + a * 160}" fill="none" stroke="#fff3b0" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(r => { const an = r / 8 * 6.283; return `<line x1="${x + Math.cos(an) * (30 + a * 120)}" y1="${y + Math.sin(an) * (30 + a * 120)}" x2="${x + Math.cos(an) * (60 + a * 200)}" y2="${y + Math.sin(an) * (60 + a * 200)}" stroke="#ffd76a" stroke-width="5" stroke-linecap="round"/>`; }).join('')}</g>`; });
  }
  $('fx').innerHTML = fx;
  $('card').style.opacity = card ? cl((t - T.CA) / .4) : 0;
  return true;
};
window.ready = true;
