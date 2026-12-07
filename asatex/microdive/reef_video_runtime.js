// ═══ 影片時間軸（秒）— 跟 music/microdive01_music.py 的常數一致 ═══
const T = { I2: 1.2, I3: 2.4, B0: 5.0, BR: 12, N: 5 }; T.CL = T.B0 + T.BR * T.N; T.EN = T.CL + 2.5; T.CA = T.EN + 4.0; T.TOTAL = T.CA + 2.5;
window.TOTAL = T.TOTAL;
const L = EN ? {
  lv: 'LV.1 Coral Reef', depth: d => `Depth −${d} m · Micro Mode`, br: n => `Breath ${n}/5`, btn: { in: 'IN', hold: 'HOLD', out: 'OUT' }, sec: s => `${s}s`, dir: 'MOVE', jet: 'JET',
  in1: ['Tap the side of the visor', 'Switch to Micro Mode'], beep: 'Beep!', boot: 'SYSTEM BOOT',
  on: ['Micro Mode ON', 'Mission: find 5 pearls in the reef'], bannerOn: ['MICRO MODE ON', 'Octopus Micro Dive', 'LV.1 Coral Reef · In 4 · Hold 2 · Out 6'],
  title: { in: n => `Inhale ${n}`, hold: n => `Hold ${n}`, out: n => `Exhale ${n}` },
  subs: [['Fill the mantle · slow down · look around', 'Lock on · the pearl behind the arch', 'Jet forward! Through the arch'],
    ['Breathe in again · look around', 'Lock on · the pearl ahead', 'Jet! Down the coral hallway'],
    ['Turn while you inhale · ← around the brain coral', 'Lock on · behind the brain coral', 'Jet around the turn!'],
    ['Anemone tunnel ahead · fill up', 'Lock on · the pearl in the tunnel', "Slowly out · don't touch the tentacles"],
    ['The giant clam is right ahead', 'Lock on · the biggest pearl', 'Last breath · all the way out']],
  clear: ['Level 1 complete', '5 breaths · 5 pearls'], bannerClear: ['★ ★ ★', 'LEVEL CLEAR', 'NEXT → LV.2 Shipwreck'],
  end: ['Mission complete', 'The micro bot heads home · Next: Shipwreck'], home: 'MICRO-AW7 HOME', link: d => `LINKED · ${d} m`, cardA: 'Breathe in · Dream out', cardB: 'Next: LV.2 Shipwreck', titleSize: 78,
} : {
  lv: 'LV.1 珊瑚礁', depth: d => `深度 −${d} m · 微型模式`, br: n => `呼吸 ${n}/5`, btn: { in: '吸', hold: '停', out: '吐' }, sec: s => `${s} 秒`, dir: '方向', jet: '噴射',
  in1: ['按一下面罩側邊', '切換到微型模式'], beep: '嗶！', boot: 'SYSTEM BOOT',
  on: ['微型模式 啟動', '任務：在珊瑚礁裡找到 5 顆珍珠'], bannerOn: ['MICRO MODE ON', '章魚微型探險', 'LV.1 珊瑚礁 · 吸 4 停 2 吐 6'],
  title: { in: n => `吸 ${n}`, hold: n => `停 ${n}`, out: n => `吐 ${n}` },
  subs: [['外套膜吸飽水 · 速度變慢 · 看清四周', '準星鎖定 · 拱門後面的珍珠', '噴射前進！穿過拱門'],
    ['再吸一口 · 看看四周', '鎖定 · 前面的珍珠', '噴射！沿著珊瑚走廊'],
    ['吸氣時轉向 · ← 繞過大腦珊瑚', '鎖定 · 大腦珊瑚後面', '噴射轉彎！'],
    ['前面是海葵隧道 · 吸飽一點', '鎖定 · 隧道裡的珍珠', '慢慢吐 · 別碰到海葵觸手'],
    ['巨蚌就在前面', '鎖定 · 蚌裡最大的珍珠', '最後一口 · 慢慢吐到底']],
  clear: ['LEVEL 1 完成', '5 口氣 · 5 顆珍珠'], bannerClear: ['★ ★ ★', 'LEVEL CLEAR', 'NEXT → LV.2 沉船'],
  end: ['任務完成', '微型機器人回家 · 下一關：沉船'], home: 'MICRO-AW7 回家', link: d => `遙控中 · ${d} m`, cardA: '深呼吸，用遊戲學習', cardB: '下一關：LV.2 沉船', titleSize: 96,
};
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : .5 - .5 * Math.cos(Math.PI * u);
const cl = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ═══ 路線：吸＝滑行減速、停＝幾乎不動、吐＝噴射爆衝再慢慢減速 ═══
const ZS = [-18, -33, -43, -55, -70], ZE = [-33, -43, -55, -70, -80.1];
const routeX = z => { let x = PX(z); if (z < -43 && z > -55) x -= 2.2 * Math.sin(Math.PI * (-43 - z) / 12); if (z < -72) x += (CLAM.x - PX(z)) * ease((-72 - z) / 8); return x; };
const tunnelK = z => cl(Math.min((-55 - z) / 3, (z + 74) / 3));
const vel = u => u < 4 ? .35 - .05 * u : u < 6 ? .08 : .15 + 2.6 * Math.exp(-(u - 6) / 1.6);
const CUM = []; { let a = 0; for (let i = 0; i <= 1200; i++) { CUM.push(a); a += vel(i / 100) * .01; } const m = CUM[1200]; for (let i = 0; i <= 1200; i++) CUM[i] /= m; }
const prog = u => { const x = cl(u, 0, 11.999) * 100, i = Math.floor(x); return CUM[i] + (CUM[i + 1] - CUM[i]) * (x - i); };
const phase = t => { if (t < T.B0 || t >= T.CL) return { k: -1 }; const k = Math.floor((t - T.B0) / T.BR), u = t - T.B0 - k * T.BR; return { k, u, name: u < 4 ? 'in' : u < 6 ? 'hold' : 'out' }; };
const zAt = t => { const p = phase(t); if (p.k < 0) return t < T.B0 ? ZS[0] : ZE[4]; return ZS[p.k] + (ZE[p.k] - ZS[p.k]) * prog(p.u); };
function posAt(t) { const z = zAt(t), p = phase(t); let y = .8 - .08 * tunnelK(z);
  if (p.k >= 0) y += p.name === 'in' ? .08 * ease(p.u / 4) : p.name === 'hold' ? .08 : .08 * (1 - ease((p.u - 6) / 6));
  if (t >= T.CL) y += .3 * ease((t - T.CL) / 1.2);
  return new V3(routeX(z), y + .03 * Math.sin(t * 1.7), z); }
const dirAt = z => new V3(routeX(z - 1.5) - routeX(z + .5), 0, -2).normalize();
const TC = [0, 1, 2, 3, 4].map(k => T.B0 + k * T.BR + 10.6);

// ═══ 珍珠、魚、泡泡、光束（整條路線）═══
const PEARLS = TC.slice(0, 4).map(tc => { const p = posAt(tc); p.y += .04; return { p, o: pearl(p, .13) }; });
PEARLS.push({ p: new V3(CLAM.x, .98, CLAM.z), o: window.__cp });
const FISH_GROUPS = [];
{ const n0 = scene.children.length; for (let z = -16; z > -96; z -= 9) { const x = routeX(z); school(new V3(x + (rnd() < .5 ? -2.6 : 2.6), 1.6 + rnd() * 1.4, z), 18, 2.2, rnd() < .5 ? '#ffd23f' : '#5ab8ff', rnd() * 6.28); }
  for (let i = n0; i < scene.children.length; i++) { const g = scene.children[i]; FISH_GROUPS.push({ g, b: g.position.clone(), h: g.rotation.y, p: rnd() * 6 }); } }
const BUBM = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .45, roughness: .1, emissive: '#bff4ff', emissiveIntensity: .35 });
const AMB = []; for (let i = 0; i < 260; i++) { const z = -10 - rnd() * 85, m = new THREE.Mesh(SPH, BUBM); m.scale.setScalar(.02 + rnd() * .045); scene.add(m); AMB.push({ m, x: routeX(z) + (rnd() - .5) * 9, z, y0: rnd() * 5, s: .15 + rnd() * .2 }); }
const JET = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(SPH, BUBM); m.visible = false; scene.add(m); JET.push(m); }
const RAY = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
const RAYS = []; for (let i = 0; i < 40; i++) { const z = 0 - i * 2.6 - rnd() * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(1 + rnd() * 1.6, 26), new THREE.MeshBasicMaterial({ map: RAY, transparent: true, opacity: .12 + rnd() * .08, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.position.set(routeX(z) + (rnd() - .5) * 14, 9, z); scene.add(m); RAYS.push(m); }
const sun = new THREE.DirectionalLight(0xfff2d4, 2.3); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -.0005;
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), new THREE.MeshBasicMaterial({ color: '#0a2a40', transparent: true, opacity: .28, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1, .6, 1); scene.add(shadow);

// ═══ 章魚板子：小機器人（背影）＋大 Awaluz7（第三人稱）═══
const mkBoard = (h, ord) => { const c = document.createElement('canvas'); c.width = 700; c.height = 760; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * 700 / 760, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .05, toneMapped: false, depthTest: false })); m.renderOrder = ord; scene.add(m); return { m, c, tx, h }; };
const ROBOT = mkBoard(.74, 999), BIG = mkBoard(2.6, 999);
const HALO2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALO, color: '#7ff3ff', blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); HALO2.renderOrder = 998; scene.add(HALO2);
async function paint(b, opt) { const doc = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-350 -330 700 760" width="700" height="760">${window.awaluz7(opt)}</svg>`, img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc); await img.decode();
  const g = b.c.getContext('2d'); g.clearRect(0, 0, 700, 760); g.drawImage(img, 0, 0); b.tx.needsUpdate = true; }

const pose = (a, b, u) => window.aw7Tween(window.AW7_POSES[a], window.AW7_POSES[b], cl(u));

// ═══ HUD 元件 ═══
const $ = id => document.getElementById(id);
const scr = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
const VISOR = 'M-150,0 C-150,-56 -116,-80 -60,-84 C-20,-87 20,-87 60,-84 C116,-80 150,-56 150,0 C150,48 122,68 80,68 C50,68 36,56 22,42 C12,32 -12,32 -22,42 C-36,56 -50,68 -80,68 C-122,68 -150,48 -150,0 Z', INK = '#3b2466';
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
  return `<defs><linearGradient id="jet" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5fe3ff"/><stop offset="1" stop-color="#e9fdff"/></linearGradient><filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <rect x="70" y="70" width="940" height="430" rx="60" fill="rgba(8,30,70,.62)" stroke="rgba(140,240,255,.7)" stroke-width="3"/>
    <text x="540" y="118" text-anchor="middle" font-size="22" font-weight="700" letter-spacing="6" fill="rgba(255,255,255,.5)">AWALUZ7 · MICRO MODE</text><circle cx="318" cy="111" r="7" fill="${st.btn ? COL[st.btn] : '#7dff9a'}"/>
    ${d}${btn('in', 420, 250)}${btn('hold', 540, 250)}${btn('out', 660, 250)}${gauge}`;
}
const OPEN = 'M40,300 C40,96 190,40 540,40 C890,40 1040,96 1040,300 L1040,1620 C1040,1836 960,1880 800,1880 C708,1880 664,1834 626,1788 C594,1750 486,1750 454,1788 C416,1834 372,1880 280,1880 C120,1880 40,1836 40,1620 Z';
$('visor').innerHTML = `<defs><pattern id="knit" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#b9b2d6"/><path d="M0,7 L7,0 M7,14 L14,7" stroke="#d6d1ea" stroke-width="3"/></pattern>
  <radialGradient id="vig" cx=".5" cy=".46" r=".62"><stop offset=".72" stop-color="#0a1840" stop-opacity="0"/><stop offset="1" stop-color="#0a1840" stop-opacity=".45"/></radialGradient>
  <linearGradient id="tint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff4ff" stop-opacity=".10"/><stop offset=".5" stop-color="#bff4ff" stop-opacity="0"/><stop offset="1" stop-color="#9a8cff" stop-opacity=".10"/></linearGradient><clipPath id="op"><path d="${OPEN}"/></clipPath></defs>
  <g clip-path="url(#op)"><rect width="1080" height="1920" fill="url(#tint)"/><rect width="1080" height="1920" fill="url(#vig)"/><path d="M150,0 L420,0 L40,1920 L-230,1920 Z" fill="#c9cbd6" opacity=".09"/><path d="M500,0 L580,0 L200,1920 L120,1920 Z" fill="#c9cbd6" opacity=".06"/></g>
  <path d="M-400,-400 H1480 V2320 H-400 Z ${OPEN}" fill="url(#knit)" fill-rule="evenodd"/><path d="${OPEN}" fill="none" stroke="#ffffff" stroke-width="26"/><path d="${OPEN}" fill="none" stroke="${INK}" stroke-width="4"/>`;
$('lv').textContent = L.lv;
const GL = `<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="pg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f6eeff"/><stop offset="1" stop-color="#c9b4ee"/></radialGradient></defs>`;
const hr = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const setCap = c => { if (!c) { $('cap').style.opacity = 0; return; } $('cap').style.opacity = 1; $('capa').textContent = c[0]; $('capb').textContent = c[1]; };
const setBanner = (b, o) => { $('banner').style.opacity = o; if (b) $('banner').innerHTML = `<div class="k">${b[0]}</div><div class="t" style="font-size:${b[1] === 'LEVEL CLEAR' ? 96 : L.titleSize}px">${b[1]}</div><div class="m">${b[2]}</div>`; };
const LOGO = new Image(); LOGO.src = '../品牌/logo-simple-color-whitevisor.svg'; await LOGO.decode().catch(() => {});
$('card').innerHTML = `<img src="../品牌/logo-simple-color-whitevisor.svg" style="width:560px"><div class="cn">FeelFul</div><div class="ca">${L.cardA}</div><div class="cb">${L.cardB}</div>`;

// ═══ 每一格 ═══
window.setFrame = async function (t) {
  const p = phase(t), big1 = t < T.I2, push = t >= T.I2 && t < T.I3, ending = t >= T.EN && t < T.CA, card = t >= T.CA, bigMode = big1 || ending;
  document.body.className = bigMode || card ? 'big' : 'v';
  // 鏡頭
  let R = posAt(t), D = dirAt(R.z);
  if (bigMode) {
    const Bp = big1 ? new V3(PX(-14), 2.5, -14) : new V3(PX(-87), 2.5, -87);
    camera.setViewOffset(W, H, 0, -120, W, H); camera.fov = 70;
    camera.position.set(Bp.x + .25, 3.0, Bp.z - 5.2 + (big1 ? .5 * ease(t / T.I2) : -.4 * ease((t - T.EN) / 4))); camera.lookAt(Bp.x + .1, 2.2, Bp.z);
    BIG.m.visible = true; BIG.m.position.copy(Bp).add(new V3(0, .05 * Math.sin(t * 2), 0)); camera.updateMatrixWorld(); BIG.m.quaternion.copy(camera.quaternion);
    await paint(BIG, big1 ? { state: 'in', pose: pose('idle', 'wave', t / .6), fill: .8, f: t * 6 } : { state: 'happy', pose: pose('idle', 'wave', (t - T.EN) / .6), fill: .6, f: t * 6 });
    ROBOT.m.visible = false; HALO2.visible = false; shadow.position.set(Bp.x, .03, Bp.z); shadow.scale.set(3.4, 2, 1);
    sun.position.copy(Bp).add(new V3(5, 26, 6)); sun.target.position.copy(Bp);
  } else {
    BIG.m.visible = false; const v = p.k >= 0 ? vel(p.u) : .1, up = .72 - .3 * tunnelK(R.z), back = 3.3 + .28 * Math.min(v, 2.8);
    camera.setViewOffset(W, H, 0, 150, W, H); camera.fov = 70 + 3 * Math.min(v, 2.8);
    camera.position.copy(R).addScaledVector(D, -back).add(new V3(0, up, 0)); camera.lookAt(R.clone().addScaledVector(D, .7).add(new V3(0, .08, 0))); camera.updateMatrixWorld();
    const spawn = cl((t - 2.6) / .8), clear = t >= T.CL;
    ROBOT.m.visible = t >= 2.6 && !push; ROBOT.m.position.copy(R); ROBOT.m.quaternion.copy(camera.quaternion); ROBOT.m.scale.setScalar(t < T.B0 ? ease(spawn) : 1);
    HALO2.visible = t >= 2.6 && t < 3.8; HALO2.position.copy(R); HALO2.scale.setScalar(.6 + 1.4 * ease(spawn)); HALO2.material.opacity = t < 3.4 ? .9 : .9 * (1 - (t - 3.4) / .4);
    let opt;
    if (clear) opt = { state: 'happy', pose: pose('idle', 'wave', (t - T.CL) / .6), fill: .6, f: t * 6 };
    else if (p.k < 0) opt = { view: 'back', state: 'in', pose: 'idle', fill: .5, f: t * 6 };
    else if (p.name === 'in') opt = { view: 'back', state: 'in', pose: pose('idle', 'stretch', p.u / 4), fill: .3 + .7 * ease(p.u / 4), f: t * 6 };
    else if (p.name === 'hold') opt = { view: 'back', state: 'hold', pose: pose('stretch', 'crouch', (p.u - 4) / 2 * .6), fill: 1, f: t * 3 };
    else opt = { view: 'back', state: 'out', pose: p.u < 6.4 ? pose('crouch', 'jump', (p.u - 6) / .4) : pose('jump', 'idle', (p.u - 6.4) / 5.6), fill: 1 - .8 * ease((p.u - 6) / 6), f: t * 8 };
    if (ROBOT.m.visible) await paint(ROBOT, opt);
    shadow.position.set(R.x, .03, R.z); shadow.scale.set(1, .6, 1); sun.position.copy(R).add(new V3(5, 26, 6)); sun.target.position.copy(R);
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // 會動的東西
  for (const f of FISH_GROUPS) { const fw = new V3(Math.cos(f.h), 0, -Math.sin(f.h)); f.g.position.copy(f.b).addScaledVector(fw, t * .3).add(new V3(0, .06 * Math.sin(t * 1.8 + f.p), 0)); }
  for (const a of AMB) a.m.position.set(a.x + .1 * Math.sin(t + a.y0), (a.y0 + t * a.s) % 5 + .2, a.z);
  for (const r of RAYS) { r.lookAt(camera.position.x, r.position.y, camera.position.z); r.rotateZ(.28); }
  PEARLS.forEach((q, i) => { const on = t < TC[i]; q.o[0].visible = q.o[1].visible = on; q.o[0].position.y = q.p.y + .04 * Math.sin(t * 2 + i); q.o[1].position.y = q.o[0].position.y; });
  let j = 0; for (let k = 0; k < 5; k++) { const t0 = T.B0 + k * T.BR + 6; for (let i = 0; i < 60; i++) { const tb = t0 + i * .05, a = t - tb; if (a < 0 || a > 1.6 || j >= JET.length) continue; const pb = posAt(tb), db = dirAt(pb.z), m = JET[j++];
    m.visible = true; m.position.copy(pb).addScaledVector(db, -(.25 + a * .5)).add(new V3((hr(i + k * 61) - .5) * (.15 + a * .5), -.12 + a * .35 + (hr(i * 3 + 7) - .5) * .2, 0)); m.scale.setScalar((.02 + .03 * hr(i * 7)) * (1 + a) * (a > 1.2 ? (1.6 - a) / .4 : 1)); } }
  for (; j < JET.length; j++) JET[j].visible = false;
  renderer.render(scene, camera);

  // ── HUD ──
  const collected = TC.filter(tc => t >= tc).length;
  $('pearls').innerHTML = [0, 1, 2, 3, 4].map(i => `<div class="pearl${i < collected ? ' on' : ''}"></div>`).join('') + (TC.some(tc => t >= tc && t < tc + 1) ? `<div id="plus" style="opacity:${1 - (t - TC.filter(tc => t >= tc).pop())}">+1</div>` : '');
  $('depth').textContent = L.depth(Math.round(3 + 5 * cl((-zAt(t) - 18) / 62)));
  $('br').textContent = L.br(p.k >= 0 ? p.k + 1 : t >= T.CL ? 5 : 0);
  const hudOn = !bigMode && !push && !card, hudA = t < T.B0 ? cl((t - 2.7) / .4) : 1;
  $('top').style.opacity = hudOn ? hudA : 0; $('panel').style.opacity = hudOn ? cl((t - 2.9) / .4) : 0;
  let st = { btn: null, prog: 0, jet: t < T.B0 ? .15 * cl((t - 3) / .5) : 0, dir: null };
  if (p.k >= 0) { st.btn = p.name; st.prog = p.name === 'in' ? p.u / 4 : p.name === 'hold' ? (p.u - 4) / 2 : (p.u - 6) / 6; st.jet = p.name === 'in' ? ease(p.u / 4) : p.name === 'hold' ? 1 : 1 - ease((p.u - 6) / 5); if (p.k === 2 && p.name === 'in') st.dir = 'L'; }
  $('panel').innerHTML = panelSVG(st);
  // 字卡
  if (big1) setCap(L.in1); else if (push) setCap(null);
  else if (t < T.B0) setCap(t > 3.0 ? L.on : null);
  else if (p.k >= 0) { const n = p.name === 'in' ? Math.ceil(4 - p.u) : p.name === 'hold' ? Math.ceil(6 - p.u) : Math.ceil(12 - p.u); setCap([L.title[p.name](n), L.subs[p.k][p.name === 'in' ? 0 : p.name === 'hold' ? 1 : 2]]); }
  else if (t < T.EN) setCap(L.clear); else if (ending) setCap(t > T.EN + .6 ? L.end : null); else setCap(null);
  if (t >= 2.6 && t < 4.8) setBanner(L.bannerOn, cl((t - 2.6) / .3) * cl((4.8 - t) / .3)); else if (t >= T.CL + .2 && t < T.EN) setBanner(L.bannerClear, cl((t - T.CL - .2) / .3) * cl((T.EN - t) / .25)); else setBanner(null, 0);
  // 面罩框：推進尾段淡入；結尾拉出放大淡出
  const vz = $('visor'); let vo = 0, vs = 1;
  if (push) vo = cl((t - (T.I3 - .3)) / .3); else if (!bigMode && !card) vo = 1; else if (ending && t < T.EN + .6) { vo = 1 - (t - T.EN) / .6; vs = 1 + 1.4 * ease((t - T.EN) / .6); }
  vz.style.opacity = vo; vz.style.transform = `scale(${vs})`;
  // 推進鏡片
  const ps = $('push');
  if (push) { const u = (t - T.I2) / (T.I3 - T.I2), K = 1.15 * Math.pow(16 / 1.15, ease(u) ** 1.5), Y = 860 + 100 * u, Tf = `translate(540,${Y}) scale(${K})`, VIN = `${Tf} translate(0,12) scale(1.6,1.42) scale(0.89,0.86)`;
    let ln = ''; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r1 = 300 * K / 1.15 + (i % 3) * 40, r2 = r1 + 900; ln += `<line x1="${540 + Math.cos(a) * r1}" y1="${Y + Math.sin(a) * r1 * 1.2}" x2="${540 + Math.cos(a) * r2}" y2="${Y + Math.sin(a) * r2 * 1.2}" stroke="#fff" stroke-width="${4 + (i % 4) * 2}" opacity="${(.25 + (i % 5) * .07) * (1 - u)}"/>`; }
    const pct = Math.round(100 * u); let boot = ''; for (let i = 0; i < 5; i++) boot += `<rect x="330" y="${Y - 90 + i * 34}" width="${[420, 300, 360, 240, 260][i] * cl(u * 2.2 - i * .25)}" height="8" rx="4" fill="#7ff3ff" opacity=".8"/>`;
    ps.style.opacity = cl((T.I3 - t) / .25); ps.innerHTML = `<defs><mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/><path d="${VISOR}" transform="${VIN}" fill="#000"/></mask></defs>
      <rect width="1080" height="1920" fill="#2a8fb8" mask="url(#hole)"/><g mask="url(#hole)">${ln}<g transform="${Tf}">${window.awaluz7({ state: 'in', pose: 'wave', fill: .8, f: t * 6 })}</g></g>${GL}
      <g filter="url(#gl)">${boot}<text x="330" y="${Y - 120}" font-size="34" font-weight="900" fill="#bff8ff" letter-spacing="4">${L.boot} · ${pct}%</text></g>`; }
  else { ps.style.opacity = 0; ps.innerHTML = ''; }
  // 特效層
  let fx = GL;
  if (big1 && t > .55) { const w = BIG.h * 700 / 760, rr = new V3(1, 0, 0).applyQuaternion(camera.quaternion), uu = new V3(0, 1, 0).applyQuaternion(camera.quaternion), [x, y] = scr(BIG.m.position.clone().addScaledVector(rr, 249 / 700 * w).addScaledVector(uu, -(9 - 50) / 760 * BIG.h)), a = t - .55;
    fx += `<g filter="url(#gl)">${[0, .15, .3].map(d => `<circle cx="${x}" cy="${y}" r="${30 + Math.max(0, a - d) * 160}" fill="none" stroke="#7ff3ff" stroke-width="6" opacity="${cl(1 - (a - d) / .6)}"/>`).join('')}</g><text x="${x + 20}" y="${y - 100}" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" filter="url(#gl)" opacity="${cl(a / .1)}">${L.beep}</text>`; }
  if (!bigMode && !push && !card && t >= 3.2) {
    const hh = ROBOT.h * (t >= T.CL ? 1 : 1), cu = new V3(0, 1, 0).applyQuaternion(camera.quaternion), [tx, ty] = scr(R.clone().addScaledVector(cu, hh / 2)), [bx, by] = scr(R.clone().addScaledVector(cu, -hh / 2)), cx = (tx + bx) / 2, cy = (ty + by) / 2, lk = cl((t - 3.2) / .4);
    const half = (by - ty) / 2 + 26 + 120 * (1 - ease(lk)), k = 30;
    fx += `<g stroke="#7ff3ff" stroke-width="5" fill="none" stroke-linecap="round" opacity="${.9 * lk}">` + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => `<path d="M${cx + sx * half},${cy + sy * (half - k)} L${cx + sx * half},${cy + sy * half} L${cx + sx * (half - k)},${cy + sy * half}"/>`).join('') + `</g>`;
    const right = cx + half + 230 <= 1010, LX = right ? cx + half + 6 : cx - 105, LY = cy - half + (right ? 0 : -130), dist = t >= T.CL ? null : (camera.position.distanceTo(R)).toFixed(1);
    fx += `<g opacity="${lk}"><rect x="${LX}" y="${LY - 4}" width="230" height="112" rx="14" fill="rgba(8,30,70,.6)" stroke="rgba(140,240,255,.5)" stroke-width="2"/><g font-weight="800" fill="#bff8ff"><text x="${LX + 10}" y="${LY + 26}" font-size="26">MICRO-AW7</text><text x="${LX + 10}" y="${LY + 60}" font-size="22" opacity=".8">${dist ? L.link(dist) : L.clear[0]}</text>` + [0, 1, 2, 3].map(i => `<rect x="${LX + 10 + i * 14}" y="${LY + 92 - i * 7}" width="9" height="${10 + i * 7}" rx="2" opacity="${i < 3 + (Math.floor(t * 1.5) % 2) ? 1 : .3}"/>`).join('') + `</g></g>`;
    // 停：準星鎖定下一顆珍珠
    if (p.k >= 0 && p.name === 'hold') { const [x, y] = scr(PEARLS[p.k].p), z = cl((p.u - 4) / .4), b = 110 * (1.7 - .7 * ease(z)), kk = 36;
      fx += `<g stroke="#ffd76a" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#gl)">` + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => `<path d="M${x + sx * b},${y + sy * (b - kk)} L${x + sx * b},${y + sy * b} L${x + sx * (b - kk)},${y + sy * b}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="46" stroke-dasharray="14 12" transform="rotate(${p.u * 90} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="7" fill="#ffd76a"/></g><text x="${x}" y="${y - b - 22}" text-anchor="middle" font-size="34" font-weight="900" fill="#ffd76a" filter="url(#gl)" opacity="${z}">LOCK</text>`; }
    // 吸（第 3 口）：轉彎路線光點
    if (p.k === 2 && p.u < 6) { for (let i = 0; i < 16; i++) { const tt = T.B0 + 2 * T.BR + 6 + i * .35, q = posAt(tt); const [x, y] = scr(q); fx += `<circle cx="${x}" cy="${y}" r="${9 - i * .3}" fill="#9ff7ff" opacity="${.9 - i * .04}" filter="url(#gl)"/>`; } }
    // 吐：速度線
    if (p.k >= 0 && p.name === 'out' && p.u < 8.2) { const o = .55 * (1 - (p.u - 6) / 2.2); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + hr(i + p.k) * .1, r1 = 300 + hr(i * 5 + p.k) * 140 + (p.u - 6) * 60, r2 = r1 + 140 + hr(i * 9) * 260; if (cy + Math.sin(a) * r1 > 1000) continue; fx += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" stroke="#fff" stroke-width="${3 + hr(i * 3) * 4}" opacity="${o * (.5 + hr(i * 11) * .5)}" stroke-linecap="round"/>`; } }
    // 收集珍珠：光圈
    TC.forEach((tc, i) => { const a = t - tc; if (a < 0 || a > .7) return; const [x, y] = scr(PEARLS[i].p); fx += `<g filter="url(#gl)" opacity="${1 - a / .7}"><circle cx="${x}" cy="${y}" r="${20 + a * 160}" fill="none" stroke="#fff" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(r => { const an = r / 8 * 6.283; return `<line x1="${x + Math.cos(an) * (30 + a * 120)}" y1="${y + Math.sin(an) * (30 + a * 120)}" x2="${x + Math.cos(an) * (60 + a * 200)}" y2="${y + Math.sin(an) * (60 + a * 200)}" stroke="#ffe8ff" stroke-width="5" stroke-linecap="round"/>`; }).join('')}</g>`; });
  }
  if (ending) { const e = t - T.EN, w = BIG.h * 700 / 760, rr = new V3(1, 0, 0).applyQuaternion(camera.quaternion), uu = new V3(0, 1, 0).applyQuaternion(camera.quaternion), at = (sx, sy) => scr(BIG.m.position.clone().addScaledVector(rr, sx / 700 * w).addScaledVector(uu, -(sy - 50) / 760 * BIG.h));
    const [x1, y1] = at(380, -60), [x0, y0] = scr(new V3(CLAM.x, .9, CLAM.z)), u = ease(cl((e - .3) / 2.3)), rx = x0 + (x1 - x0) * u, ry = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 160 + (u >= 1 ? 6 * Math.sin(t * 3) : 0);
    for (let i = 1; i < 12; i++) { const v = u * i / 12, px = x0 + (x1 - x0) * v, py = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 160; fx += `<circle cx="${px}" cy="${py}" r="${4 + v * 5}" fill="#9ff7ff" opacity="${(.3 + v * .6) * cl(1 - (e - 3) / .8)}" filter="url(#gl)"/>`; }
    const [hx, hy] = at(0, -60); for (let i = 0; i < 5; i++) { const ap = cl((e - 1 - i * .3) / .3), a = Math.PI * (1.15 + i * .175); if (ap > 0) fx += `<circle cx="${hx + Math.cos(a) * 400}" cy="${hy + Math.sin(a) * 360 + 8 * Math.sin(t * 2 + i)}" r="${24 * ease(ap)}" fill="url(#pg)" filter="url(#gl)"/>`; }
    fx += `<g transform="translate(${rx},${ry}) scale(.17)">${window.awaluz7({ state: 'happy', pose: 'jump', f: t * 6 })}</g><text x="${rx}" y="${ry - 90}" text-anchor="middle" font-size="26" font-weight="900" fill="#bff8ff" filter="url(#gl)" opacity="${cl((e - 2.4) / .3)}">${L.home}</text>`; }
  $('fx').innerHTML = fx;
  $('card').style.opacity = card ? cl((t - T.CA) / .4) : 0;
  return true;
};
window.ready = true;
