# 組〈章魚漫遊・台北 街頭漫遊 Short〉：roam_walk_runtime.js（範本）＋這一站的設定／終點場景／角色 → roam_walk_<id>.html
# 用法：python3 build_roam_walk.py longshan|ximen
# 終點場景：龍山寺取自 longshan25d.html、西門紅樓取自 ximen_video.html（改場景改那兩個檔，再重跑這支）
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
def block(path, a, b):
    src = open(f"{H}/{path}").read().split("\n")
    i = next(k for k, l in enumerate(src) if l.startswith(a)); j = next(k for k, l in enumerate(src) if k > i and l.startswith(b))
    return "\n".join(src[i:j])
SPOTS = {}
# ── 01 龍山寺：萬華老街 ──
SPOTS["longshan"] = dict(
    scene=block("longshan25d.html", "// ── 天空＋光 ──", "// ── 2D 貼片").replace("SHOT === 6 ? 1.35 : 1.15", "1.2"),
    extra=block("longshan25d.html", "const INK = '#3b2a2a';", "const SHOTS = {"),
    cfg="""const CFG = { id: 'longshan', style: 'wanhua', seed: 11, stamp: 0, streetFrom: 20, streetTo: 104, crossZ: 50, catZ: 74, Z0: 98, Z1: 6.8, x0: 1.6, x1: .3,
  station: '龍山寺站', stationEn: 'Longshan Temple Sta.', stationX: 3.6, stationZ: 93,
  endCam: [2.6, 2.4, 22], endLook: [0, 4.9, 0],
  signs: ['早餐', '豆漿', '藥局', '麵', '五金', '書局', '茶', '眼鏡', '水果', '旅社', '佛具', '青草', '冰', '鐘錶'],
  stampTwist: () => `<g transform="translate(232,196) scale(.11)">${cat('sit')}</g>`,
  zh: { place: '往龍山寺', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '早安，台北', '吸 4 步，吐 6 步，走去龍山寺'], [44, 52, '巷口的貓，', '跟上來了'], [72, 80, '到了：', '龍山寺'], [81, 89, '下一站：', '西門紅樓']] },
  en: { place: 'To Longshan Temple', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good morning, Taipei', 'in for 4 steps, out for 6'], [44, 52, 'The alley cat', 'is tagging along'], [72, 80, 'Here we are:', 'Longshan Temple'], [81, 89, 'Next stop:', 'Ximen Red House']] } };""",
    street="""// 萬華：早餐店蒸籠、機車座墊上的貓（醒來跟著走）、斑馬線小綠人、廟口一串串燈籠（走過去時亮）
const STEAM = V(-4.9, 1.6, 86); for (let k = 0; k < 3; k++) cyl(.42, .42, .22, 0xd9b77a, STEAM.x, 1.0 + k * .24, STEAM.z, 18); box(1.2, 1, .8, 0xc0c0c0, STEAM.x, .5, STEAM.z);
scooter(4.45, CFG.catZ, 0x3a6fb0, true);
const CAT_L = await spriteM(cat('loaf'), '-350 -40 700 330', .5), CAT_B = await spriteM(cat('sit', true), '-260 -230 520 680', .62), CAT_F = await spriteM(cat('sit'), '-260 -230 520 680', .62);
cyl(.08, .1, 3.6, 0x4a5258, 4.2, 1.8, CFG.crossZ + 1.8, 8);
const PEDC = document.createElement('canvas'); PEDC.width = 128; PEDC.height = 192; const PEDT = new THREE.CanvasTexture(PEDC); PEDT.colorSpace = THREE.SRGBColorSpace;
box(.55, .8, .3, [mat(0x2b2f33), mat(0x2b2f33), mat(0x2b2f33), mat(0x2b2f33), new THREE.MeshStandardMaterial({ map: PEDT, emissive: 0xffffff, emissiveMap: PEDT, emissiveIntensity: .9 }), mat(0x2b2f33)], 4.2, 3.2, CFG.crossZ + 1.8);
function drawPed(b) { const g = PEDC.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#2b2b2b'; g.fillRect(14, 10, 100, 80);
  const ph = Math.floor(b * 2) % 2, x = 64; g.fillStyle = '#5dff7a'; g.beginPath(); g.arc(x, 112, 10, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#5dff7a'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, 124); g.lineTo(x, 152); g.moveTo(x, 132); g.lineTo(x + (ph ? 14 : -12), 146); g.moveTo(x, 132); g.lineTo(x - (ph ? 14 : -12), 144); g.moveTo(x, 152); g.lineTo(x + (ph ? 14 : -12), 178); g.moveTo(x, 152); g.lineTo(x - (ph ? 12 : -14), 178); g.stroke();
  g.font = 'bold 30px monospace'; g.textAlign = 'center'; g.fillText(String(30 - Math.floor(b / 2) % 30).padStart(2, '0'), 64, 62); PEDT.needsUpdate = true; }
const plaza = add(new THREE.Mesh(new THREE.PlaneGeometry(30, 8), mat(0xcbbfa8))); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .011, 16.5);
const SL = []; for (const z of [24, 28, 32]) { const pts = []; for (let q = 0; q <= 12; q++) { const u = q / 12; pts.push([-6.5 + 13 * u, 6.2 - .9 * 4 * u * (1 - u), z]); } tube(pts, .02, 0x333333, 24);
  for (let q = 1; q < 8; q++) { const u = q / 8, x = -6.5 + 13 * u, y = 6.2 - .9 * 4 * u * (1 - u) - .45; const lm = new THREE.MeshStandardMaterial({ color: 0x7a2a22, emissive: 0xff6a2a, emissiveIntensity: 0, roughness: .6 });
    const m = sh(new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), lm)); m.scale.set(1, 1.25, 1); m.position.set(x, y, z); add(m); SL.push({ m: lm, p: V(x, y, z), z }); } }""",
    frame3d="""drawPed(G.b);
  // 燈籠：章魚走到下面時亮起
  SL.forEach(L2 => { const on = cl((L2.z + 3 - G.a.z) / 2); L2.m.color.setHex(on > 0 ? 0xff4a2a : 0x7a2a22); L2.m.emissiveIntensity = 1.6 * on; L2.on = on; });
  // 貓：章魚經過前在機車上睡 → 醒來跟在後面走 → 抵達後坐旁邊
  [CAT_L, CAT_B, CAT_F].forEach(m => m.visible = false);
  if (G.a.z > CFG.catZ - 2.2) putS(CAT_L, [4.45, .62, CFG.catZ]);
  else if (G.b < 76) { const u = cl((CFG.catZ - 2.2 - G.a.z) / 3), p = [lerp(4.45, G.a.x + 1.3, u), (1 - u) * .62 + (G.walking ? Math.abs(Math.sin(G.b * Math.PI + 1)) * .05 : 0), lerp(CFG.catZ, G.a.z - .9, u)]; putS(CAT_B, p); }
  else putS(CAT_F, [G.a.x + 1.0, 0, G.a.z + .3]);""",
    frame2d="""{ const [x, y, z] = prj(STEAM.clone().add(V(0, .5, 0))); if (z < 1) { const d = camera.position.distanceTo(STEAM), sc = 14 / d; for (let j = 0; j < 3; j++) { const ph = G.b * .8 + j * 2.1; o += `<path d="M${x - 10 * sc + j * 10 * sc},${y} c${-20 * sc},${-40 * sc} ${30 * sc + Math.sin(ph) * 10 * sc},${-80 * sc} ${Math.sin(ph) * 14 * sc},${-130 * sc} s${-16 * sc},${-60 * sc} ${10 * sc},${-110 * sc}" stroke="#fff" stroke-width="${6 * sc}" fill="none" stroke-linecap="round" opacity="${.55 - j * .13}"/>`; } } }
  o += '<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffe04a" stop-opacity=".8"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".3"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient></defs>';
  SL.forEach(L2 => { if (!L2.on) return; const [x, y, z] = prj(L2.p); if (z > 1) return; o += `<circle cx="${x}" cy="${y}" r="${Math.min(120, 700 / camera.position.distanceTo(L2.p)) * L2.on}" fill="url(#lg)"/>`; });""",
)
# ── 02 西門紅樓：西門町徒步區 ──
SPOTS["ximen"] = dict(
    scene=block("ximen_video.html", "// ── 天空＋光（上午→正午）──", "// ── 2D 貼片：章魚（每格重畫）、鴿子 ──"),
    extra=block("ximen_video.html", "const INK = '#2b2a35';", "async function spriteMesh"),
    cfg="""const CFG = { id: 'ximen', style: 'ximen', seed: 23, stamp: 1, streetFrom: 22, streetTo: 104, Z0: 98, Z1: 13.4, x0: .4, x1: .8,
  station: '西門站 6', stationEn: 'Ximen Sta. Exit 6', stationX: 4.6, stationZ: 93,
  endCam: [5.5, 2.0, 34], endLook: [0, 5.2, 0],
  signs: ['珍奶', '拉麵', '球鞋', '電影', '唱片', '古著', '漫畫', '甜點', '眼鏡', '服飾', '雞排', '相機'],
  banners: ['西門町 徒步區', '週末市集', '街頭藝人 表演中', '電影街'],
  stampTwist: () => `<circle cx="150" cy="140" r="112" fill="#dff6ff" fill-opacity=".18" stroke="#fff" stroke-width="5"/><g transform="translate(150,22) scale(.1)">${pigeon(false)}</g>`,
  zh: { place: '往西門紅樓', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '早安，西門町', '吸 4 步，吐 6 步，走去紅樓'], [40, 48, '街頭藝人的泡泡，', '飄過頭頂'], [72, 80, '到了：', '西門紅樓'], [81, 89, '下一站：', '中正紀念堂']] },
  en: { place: 'To Ximen Red House', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good morning, Ximending', 'in for 4 steps, out for 6'], [40, 48, "A street artist's bubbles", 'float overhead'], [72, 80, 'Here we are:', 'Ximen Red House'], [81, 89, 'Next stop:', 'CKS Memorial Hall']] } };""",
    street="""// 西門町：珍奶攤、泡泡藝人（泡泡飄過頭頂）、鴿子在前面帶路
box(1.6, 1.1, .9, 0xf2c94c, -5.6, .55, 78); for (let q = 0; q < 5; q++) cyl(.1, .08, .3, q % 2 ? 0xc9a27a : 0xe8d4b0, -6.1 + q * .25, 1.25, 78, 10);
const BUSK = V(5.4, 0, 54); box(.8, .9, .6, 0x7a4ab0, BUSK.x, .45, BUSK.z); cyl(.3, .25, .4, 0x3fa596, BUSK.x - .6, .2, BUSK.z + .5, 12);
const BMAT = new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: .16, roughness: .05, metalness: .2, depthWrite: false });
const BUBS = [...Array(14)].map((_, i) => ({ m: add(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), BMAT)), r: .25 + (i * 37 % 10) / 22, t0: 28 + i * 1.6, dx: -(.4 + (i * 13 % 7) * .15), ph: i * 1.3 }));
const PIG = [0, 1, 2].map(i => ({ peck: null, stand: null, x: -1.2 + i * 1.4, z: 70 - i * 3 }));
for (const p of PIG) { p.peck = await spriteM(pigeon(true), '-320 -150 640 430', .5); p.stand = await spriteM(pigeon(false), '-320 -150 640 430', .5); }""",
    frame3d="""// 泡泡：藝人那邊冒出來，斜斜飄過街道上空
  G.bub = []; BUBS.forEach(B2 => { const age = G.b - B2.t0; if (age < 0 || age > 26) { B2.m.visible = false; return; } const u = age / 26;
    const p = V(Math.max(-4, BUSK.x + B2.dx * age), 1.5 + age * .07 + Math.sin(age * .6 + B2.ph) * .25, BUSK.z - age * 1.05 + Math.sin(age * .4 + B2.ph) * .8); if (camera.position.distanceTo(p) < 2.6) { B2.m.visible = false; return; } B2.m.visible = true; B2.m.position.copy(p); B2.m.scale.setScalar(B2.r); G.bub.push([p, B2.r, Math.min(1, age, 26 - age)]); });
  // 鴿子：在前面啄地，章魚靠近就往前跳幾步（帶路）
  PIG.forEach((p, i) => { p.peck.visible = p.stand.visible = false; const lead = Math.max(0, p.z - G.a.z + 6); const hop = G.a.z < p.z + 6 ? (p.z - (G.a.z - 6)) : 0;
    const z = Math.min(p.z, G.a.z - 4.5 - i * 1.2), done = G.b >= 74; const zz = done ? 16.5 - i * .3 : Math.max(z, 15 + i); const m = (Math.floor(G.b * 1.5 + i) % 3 === 0 || z < p.z) ? p.stand : p.peck;
    putS(m, [done ? -1.5 + i * 1.2 + (i === 1 ? 3.0 : 0) : p.x, Math.max(0, z < p.z && !done ? Math.abs(Math.sin(G.b * 4 + i)) * .15 : 0), zz], i % 2 === 0); });""",
    frame2d="""const RB = '<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3e6"/><stop offset=".33" stop-color="#9fe8ff"/><stop offset=".66" stop-color="#c9ffb3"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient></defs>'; o += RB;
  (G.bub || []).forEach(([c, r, op]) => { const [x, y, z] = prj(c); if (z > 1) return; const R2 = r / camera.position.distanceTo(c) / Math.tan(camera.fov * Math.PI / 360) * VH / 2; if (R2 < 2 || R2 > 160) return;
    o += `<g opacity="${cl(op)}"><circle cx="${x}" cy="${y}" r="${R2}" fill="none" stroke="url(#rb)" stroke-width="${Math.max(2, R2 * .06)}" opacity=".85"/><path d="M${x - R2 * .62},${y - R2 * .18} a${R2 * .66},${R2 * .66} 0 0 1 ${R2 * .45},-${R2 * .45}" stroke="#fff" stroke-width="${Math.max(2, R2 * .09)}" fill="none" stroke-linecap="round" opacity=".9"/></g>`; });""",
)

# ── 03 中正紀念堂：林蔭大道 → 自由廣場大門 → 大廣場 → 爬上階梯（中午）──
SPOTS["cks"] = dict(
    scene="""// 中正紀念堂（中午）：白色兩層台基＋大階梯、白色主體、藍色八角雙層屋頂＋金頂；自由廣場五門牌樓（z=72）；兩側戲劇院／音樂廳（紅柱黃瓦）
scene.background = tex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#3f86d6'], [.55, '#9cc9ec'], [1, '#e8f1f6']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0xe3edf4, 90, 240);
add(new THREE.HemisphereLight(0xffffff, 0x9a9a8a, 1.25));
const sun = new THREE.DirectionalLight(0xfff6e8, 2.6); sun.position.set(-10, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); add(sun);
const PLZ = tex(512, 512, (g, w, h) => { g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#bfbab0'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
PLZ.wrapS = PLZ.wrapT = THREE.RepeatWrapping; PLZ.repeat.set(16, 18);
const plz = add(new THREE.Mesh(new THREE.PlaneGeometry(130, 150), new THREE.MeshStandardMaterial({ map: PLZ, roughness: .95 }))); plz.rotation.x = -Math.PI / 2; plz.position.set(0, 0, 30); plz.receiveShadow = true;
const walk = add(new THREE.Mesh(new THREE.PlaneGeometry(7, 56), mat(0xc9c2b4))); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .01, 44);
const WH = mat(0xf4f2ec, { flatShading: false }), BLUE = mat(0x2f5fae), GOLD = mat(0xe8b13a, { metalness: .4, roughness: .4 });
box(30, 2.5, 30, WH, 0, 1.25, -6); box(24, 2.5, 24, WH, 0, 3.75, -6);
for (let i = 0; i < 20; i++) box(8, (i + 1) * .25, .5, mat(0xeceae3), 0, (i + 1) * .125, 16 - (i + .5) * .5);
[-1, 1].forEach(s2 => { for (let i = 0; i < 10; i++) box(.6, (i + 1) * .5 + .4, 1, WH, s2 * 4.3, ((i + 1) * .5 + .4) / 2, 16 - (i + .5) * 1); });
box(16, 9, 16, WH, 0, 9.5, -6);
box(4, 6, .2, mat(0x1e2f5a), 0, 8, 2.1); const arc = cyl(2, 2, .2, mat(0x1e2f5a), 0, 11, 2.1, 24); arc.rotation.x = Math.PI / 2;
const r1 = cyl(7.2, 11.8, 2.4, BLUE, 0, 15.2, -6, 8); r1.rotation.y = Math.PI / 8; const rb = cyl(7, 7, 1.6, WH, 0, 17.2, -6, 8); rb.rotation.y = Math.PI / 8;
const r2 = cyl(1.2, 8.6, 3.2, BLUE, 0, 19.6, -6, 8); r2.rotation.y = Math.PI / 8; cyl(.25, .5, 1.4, GOLD, 0, 21.9, -6, 12); const fin = sh(new THREE.Mesh(new THREE.SphereGeometry(.45, 16, 12), GOLD)); fin.position.set(0, 22.8, -6); add(fin);
// 自由廣場牌樓：五個門洞（中間最大）、藍瓦屋頂
{ const Z = 72, O = [[-12, 3.6, 5.5], [-6, 3.6, 5.5], [0, 5, 7], [6, 3.6, 5.5], [12, 3.6, 5.5]]; let x = -15.5;
  for (const [c, w, h] of O) { const l = c - w / 2; if (l > x) box(l - x, 10, 3.5, WH, (x + l) / 2, 5, Z); box(w, 10 - h, 3.5, WH, c, h + (10 - h) / 2, Z); x = c + w / 2; }
  box(15.5 - x, 10, 3.5, WH, (x + 15.5) / 2, 5, Z);
  const roof = (w, y, d) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(0, 1, 1, 4), BLUE)); m.rotation.y = Math.PI / 4; m.scale.set(w * .72, 2.2, d * .72); m.position.set(0, y, Z); add(m); return m; };
  roof(33, 11.1, 5.2); const top = roof(12, 13.2, 4.4); top.position.y = 13.2; box(12.6, 1.2, 4, WH, 0, 12.2, Z);
  const T = tex(1024, 192, (g, w, h) => { g.fillStyle = '#2f5fae'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b13a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.font = '900 120px PingFang TC'; g.textAlign = 'center'; g.fillText('自 由 廣 場', w / 2, 140); });
  box(7.6, 1.4, .1, new THREE.MeshStandardMaterial({ map: T }), 0, 8.6, Z + 1.8); }
// 兩側：國家戲劇院／音樂廳（紅柱黃瓦）
[-1, 1].forEach(s2 => { const X = s2 * 26; box(16, 9, 30, mat(0xf0e6d8), X, 4.5, 40); for (let k = 0; k < 9; k++) cyl(.45, .45, 9, mat(0xb8382a), X - s2 * 8.6, 4.5, 27 + k * 3.2, 12);
  const rf = sh(new THREE.Mesh(new THREE.CylinderGeometry(0, 1, 1, 4), mat(0xe8b13a))); rf.rotation.y = Math.PI / 4; rf.scale.set(15, 5, 25); rf.position.set(X, 11.5, 40); add(rf); });
// 廣場兩排樹、路燈
for (let z = 20; z < 68; z += 6) [-1, 1].forEach(s2 => { cyl(.25, .32, 2.6, 0x6b4a2a, s2 * 9, 1.3, z); const tr = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), mat(0x4f8a3e))); tr.position.set(s2 * 9, 4.1, z); add(tr); });
for (let z = 22; z < 68; z += 8) [-1, 1].forEach(s2 => { cyl(.07, .09, 4, 0x4a5258, s2 * 4.6, 2, z, 8); cyl(.28, .28, .4, mat(0xfff6d8, { emissive: 0xfff0c0, emissiveIntensity: .3 }), s2 * 4.6, 4.1, z, 10); });""",
    extra="""function kite() { return `<g><path d="M0,-120 L80,0 L0,120 L-80,0 Z" fill="#d6402f" stroke="#2b2a35" stroke-width="8"/><path d="M0,-120 L0,120 M-80,0 L80,0" stroke="#2b2a35" stroke-width="5"/><path d="M0,-120 L80,0 L0,0 Z" fill="#f2c94c"/><path d="M0,120 L-80,0 L0,0 Z" fill="#2f6db0"/>
  <path d="M0,120 q30,40 0,80 q-30,40 0,80" stroke="#2b2a35" stroke-width="5" fill="none"/>${[0, 1, 2].map(k => `<path d="M${-14},${150 + k * 50} l14,10 l14,-10" fill="#e86a9a" stroke="#2b2a35" stroke-width="3"/>`).join('')}</g>`; }""",
    cfg="""const CFG = { id: 'cks', style: 'boulevard', seed: 31, stamp: 2, streetFrom: 74, streetTo: 104, Z0: 100, Z1: 8, x0: .4, x1: 0,
  yAt: z => z >= 16 ? 0 : z <= 6 ? 5 : (16 - z) * .5,
  station: '中正紀念堂站', stationEn: 'CKS Memorial Hall Sta.', stationX: 3.8, stationZ: 95,
  endCam: [5, 6.5, 40], endLook: [0, 11, -4], signs: [],
  stampTwist: () => `<g transform="translate(62,52) scale(.12) rotate(-15)">${kite()}</g><path d="M66,80 q20,60 -10,170" stroke="#2b2a35" stroke-width="1.2" fill="none"/>`,
  zh: { place: '往中正紀念堂', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '午安，台北', '吸 4 步，吐 6 步，走去中正紀念堂'], [21, 29, '穿過自由廣場的大門', ''], [38, 46, '廣場好大，', '有人在放風箏'], [60, 68, '最後一口氣，', '一步一階往上走'], [72, 80, '到了：', '中正紀念堂'], [81, 89, '下一站：', '貓空纜車']] },
  en: { place: 'To CKS Memorial Hall', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good afternoon, Taipei', 'in for 4 steps, out for 6'], [21, 29, 'Through the Liberty Square gate', ''], [38, 46, 'Such a big square —', 'someone is flying a kite'], [60, 68, 'Last breath:', 'one step, one stair'], [72, 80, 'Here we are:', 'CKS Memorial Hall'], [81, 89, 'Next stop:', 'Maokong Gondola']] } };""",
    street="""// 林蔭大道：右邊馬路、人行道兩排大樹、長椅；空中的風箏（廣場段）
const RD = add(new THREE.Mesh(new THREE.PlaneGeometry(9, ZE - ZS + 6), mat(0x6f6d6a))); RD.rotation.x = -Math.PI / 2; RD.position.set(10.5, .012, (ZS + ZE) / 2 + 3);
const SW = add(new THREE.Mesh(new THREE.PlaneGeometry(10, ZE - ZS + 6), mat(0xc4b8a6))); SW.rotation.x = -Math.PI / 2; SW.position.set(0, .013, (ZS + ZE) / 2 + 3);
for (let z = ZS + 2; z < ZE; z += 4.5) [-4.6, 5.0].forEach(x => { cyl(.28, .36, 3.2, 0x5e4026, x, 1.6, z); const tr = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), mat(0x3f7a34))); tr.position.set(x, 5.0, z); tr.scale.set(1, .85, 1); add(tr); });
for (let z = ZS + 5; z < ZE; z += 13) box(1.6, .45, .5, 0x8a5a2a, -3.6, .45, z);
const KITE = await spriteM(kite(), '-100 -140 200 420', 4.2); const KP = V(-4, 10, 12);""",
    frame3d="""if (G.b > 26 && G.b < 76) { const p = KP.clone().add(V(Math.sin(G.b * .5) * 1.2, Math.sin(G.b * .9) * .8, 0)); putS(KITE, [p.x, p.y, p.z]); KITE.rotateZ(Math.sin(G.b * .7) * .25); } else KITE.visible = false;""",
    frame2d="""// 林蔭大道：樹葉飄下來（螢幕空間，走過樹下時）
  if (G.a.z > 70) for (let i = 0; i < 10; i++) { const ph = (G.b * .22 + i * .137) % 1, x = (i * 173 + G.b * 9) % VW, y = -40 + ph * (VH + 80), r = (G.b * 40 + i * 50) % 360, op = Math.min(1, (G.a.z - 70) / 4);
    o += `<g opacity="${op * .85}" transform="translate(${x + Math.sin(G.b + i) * 40},${y}) rotate(${r})"><path d="M0,-14 C10,-6 10,6 0,14 C-10,6 -10,-6 0,-14 Z" fill="${i % 3 ? '#7fb84a' : '#c9b23a'}"/><path d="M0,-12 L0,12" stroke="#4a6a28" stroke-width="1.5"/></g>`; }
  // 風箏的線（從風箏往下拉出畫面）
  if (KITE.visible) { const [x, y, z] = prj(KITE.position.clone().add(V(0, -1.3, 0))); if (z < 1) o += `<path d="M${x},${y} q${-160},250 ${-520},760" stroke="rgba(40,40,50,.55)" stroke-width="2" fill="none"/>`; }""",
)


# ── 04 貓空纜車：茶園小路上坡 → 山頂纜車站（下午）；頭頂纜車來來往往、路邊茶館、遠方台北盆地＋101 ──
SPOTS["maokong"] = dict(
    scene="""// 貓空（下午）：上坡的山谷地形（中間小路、兩側茶園梯田）、纜車線（兩條鋼索＋鐵塔＋車廂）、山頂貓空站、茶館、遠方台北盆地＋101
scene.background = tex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#5d8fd0'], [.5, '#a9c9e6'], [.85, '#f3d9a8'], [1, '#f6c88a']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0xf0dcc0, 70, 260);
add(new THREE.HemisphereLight(0xfff4e0, 0x6a7a4a, 1.15));
const sun = new THREE.DirectionalLight(0xffd59a, 2.6); sun.position.set(-30, 22, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); add(sun);
const tH = (x, z) => CFG.yAt(Math.min(104, Math.max(-20, z))) + Math.pow(Math.max(0, Math.abs(x) - 2.0), 1.25) * .32;
{ const geo = new THREE.PlaneGeometry(90, 150, 90, 150); geo.rotateX(-Math.PI / 2); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i) + 45; pa.setY(i, tH(x, z)); pa.setZ(i, z); } geo.computeVertexNormals();
  const GT = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a9a48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `hsla(${80 + Math.random() * 30},45%,${30 + Math.random() * 20}%,.5)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  GT.wrapS = GT.wrapT = THREE.RepeatWrapping; GT.repeat.set(20, 30);
  const ter = add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: GT, roughness: .95 }))); ter.receiveShadow = true; }
// 小路（土色、跟著地形）
{ const geo = new THREE.PlaneGeometry(3.2, 130, 1, 130); geo.rotateX(-Math.PI / 2); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i) + 40; pa.setY(i, tH(0, z) + .03); pa.setZ(i, z); } geo.computeVertexNormals(); add(new THREE.Mesh(geo, mat(0xb8976a))).receiveShadow = true; }
// 茶園梯田：兩側一排排茶樹（沿等高線的圓管）
const TEA = mat(0x3f6e2a, { flatShading: false });
for (const s2 of [-1, 1]) for (let r = 0; r < 9; r++) { const x = s2 * (3.2 + r * 1.5), pts = []; for (let z = 104; z >= -10; z -= 4) pts.push([x + Math.sin(z * .07 + r) * .6, tH(x, z) + .3, z]);
  tube(pts, .42, TEA, 80); }
// 纜車線：兩條鋼索（x=7、9）、鐵塔、山頂貓空站
const CAB = (z) => tH(5, z) + 10.5 + 1.5 * Math.sin(z * .02);
for (const cx of [4.2, 5.8]) { const pts = []; for (let z = 120; z >= -6; z -= 6) pts.push([cx, CAB(z), z]); tube(pts, .04, 0x222222, 60); }
for (let z = 100; z > 0; z -= 26) { const y0 = tH(7, z); box(.5, CAB(z) - y0 + .5, .5, 0x9aa3a8, 7, y0 + (CAB(z) - y0) / 2, z); box(3.6, .3, .4, 0x9aa3a8, 5.4, CAB(z) + .3, z); }
{ const y0 = tH(0, -2); box(14, 7, 9, 0xe6e2da, 4, y0 + 3.5, -6); box(15, .6, 10, 0x3a5a6a, 4, y0 + 7.3, -6); box(10, 3, .2, 0x2b3a44, 4, y0 + 4.2, -1.45);
  const T = tex(512, 160, (g, w, h) => { g.fillStyle = '#2f6db0'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 80px PingFang TC'; g.textAlign = 'center'; g.fillText(EN ? 'Maokong Sta.' : '貓空站', w / 2, 112); });
  box(5, 1.4, .12, new THREE.MeshStandardMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .2 }), 0.5, y0 + 6.2, -1.3); }
// 纜車車廂（兩個方向）
const CABT = c => tex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#cfe6ef'; g.fillRect(14, 22, w - 28, 50); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, h - 20, w, 20); });
const CABS = []; ['#e8402f', '#3fa596', '#f2c94c', '#2f6db0', '#e86a9a', '#ffffff', '#e8402f', '#3fa596'].forEach((c, i) => { const g = add(new THREE.Group());
  const body = sh(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.6), new THREE.MeshStandardMaterial({ map: CABT(c), roughness: .5 }))); body.position.y = -1.7; g.add(body);
  const arm = sh(new THREE.Mesh(new THREE.BoxGeometry(.08, 1.0, .08), mat(0x555555))); arm.position.y = -.5; g.add(arm); CABS.push({ g, cx: i % 2 ? 5.8 : 4.2, dir: i % 2 ? 1 : -1, off: i * 16 }); });
// 茶館（路邊左側）：木屋＋紅燈籠＋桌上茶壺
const TEAH = V(-3.4, tH(-3.4, 50), 50);
{ box(5, 3.2, 4, 0x8a5a32, TEAH.x - 2.2, TEAH.y + 1.6, TEAH.z); const rf = sh(new THREE.Mesh(new THREE.CylinderGeometry(0, 1, 1, 4), mat(0x5a3a22))); rf.rotation.y = Math.PI / 4; rf.scale.set(4.4, 1.4, 3.8); rf.position.set(TEAH.x - 2.2, TEAH.y + 3.9, TEAH.z); add(rf);
  for (let k = 0; k < 3; k++) { const l = sh(new THREE.Mesh(new THREE.SphereGeometry(.25, 14, 10), mat(0xff4a2a, { emissive: 0xff5a20, emissiveIntensity: .8 }))); l.scale.set(1, 1.25, 1); l.position.set(TEAH.x + .2, TEAH.y + 2.6, TEAH.z - 1.2 + k * 1.2); add(l); }
  box(1.2, .8, .8, 0x6b4a2a, TEAH.x + .9, TEAH.y + .4, TEAH.z); cyl(.18, .22, .3, 0x5a3a22, TEAH.x + .9, TEAH.y + .95, TEAH.z, 12);
  const T = tex(128, 384, (g, w, h) => { g.fillStyle = '#f1e4c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2a2a'; g.font = '900 96px PingFang TC'; g.textAlign = 'center'; (EN ? ['T', 'E', 'A'] : ['茶', '館']).forEach((c, q) => g.fillText(c, w / 2, 120 + q * 110)); });
  box(.7, 2, .1, new THREE.MeshStandardMaterial({ map: T }), TEAH.x + .3, TEAH.y + 1.6, TEAH.z + 2.2); }
// 遠方：台北盆地＋101（山下、霧裡）
{ const cy = -26; for (let k = 0; k < 40; k++) { const x = -90 + k * 4.6, h = 4 + (k * 37 % 9); box(3.6, h, 3.6, k % 3 ? 0xb9c2cc : 0xcfd2d6, x, cy + h / 2, -170 - (k % 4) * 6); }
  const T1 = mat(0x5f9a8e, { metalness: .3, roughness: .4 }), X1 = -30, Z1b = -210; let y = cy; box(9, 16, 9, T1, X1, y + 8, Z1b); y += 16;
  for (let k = 0; k < 8; k++) { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.2, 7, 4), T1)); m.rotation.y = Math.PI / 4; m.position.set(X1, y + 3.5, Z1b); add(m); y += 7; }
  box(3.4, 4, 3.4, T1, X1, y + 2, Z1b); y += 4; cyl(.5, .8, 12, 0xd8dde0, X1, y + 6, Z1b, 8); }""",
    extra="""function camVis(b) { CABS.forEach(C => { const span = 130, u = ((b * 1.1 * C.dir + C.off) % span + span) % span, z = 120 - u; C.g.position.set(C.cx, CAB(z) - .1, z); C.g.rotation.z = Math.sin(b * .9 + C.off) * .04; }); }""",
    cfg="""const CFG = { id: 'maokong', style: 'boulevard', seed: 41, stamp: 3, streetFrom: 70, streetTo: 104, Z0: 98, Z1: 6.5, x0: 0, x1: 0,
  yAt: z => (104 - Math.min(104, Math.max(-20, z))) * .065,
  station: EN ? 'Maokong Trail' : '貓空步道', stationEn: EN ? '' : 'Maokong Trail', stationX: 2.4, stationZ: 93, stationColor: '#6b4a2a',
  endCam: [0, 9.5, 26], endLook: [-3, 9.5, -30], signs: [],
  stampTwist: () => `<circle cx="210" cy="96" r="7" fill="#f7b6d6" stroke="#2b2a35" stroke-width="1.5"/><path d="M204,95 h12" stroke="#fff" stroke-width="2.5"/><path d="M217,90 l5,-5" stroke="#2b2a35" stroke-width="1.5" stroke-linecap="round"/>`,
  zh: { place: '往貓空纜車', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '下午好，貓空', '吸 4 步，吐 6 步，走茶園小路'], [22, 30, '頭頂上，', '纜車慢慢經過'], [40, 48, '茶館的茶香，', '飄過來了'], [48, 56, '遠遠的，', '看得到台北 101'], [72, 80, '到了：', '貓空纜車'], [81, 89, '下一站：', '淡水情人橋']] },
  en: { place: 'To Maokong Gondola', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good afternoon, Maokong', 'in for 4 steps, out for 6'], [22, 30, 'Overhead,', 'the gondolas drift by'], [40, 48, 'The scent of tea', 'from the teahouse'], [48, 56, 'Far away,', 'you can see Taipei 101'], [72, 80, 'Here we are:', 'Maokong Gondola'], [81, 89, 'Next stop:', "Tamsui Lover's Bridge"]] } };""",
    street="",
    frame3d="camVis(G.b);",
    frame2d="""{ const p = TEAH.clone().add(V(.9, 1.2, 0)), [x, y, z] = prj(p); if (z < 1) { const d = camera.position.distanceTo(p), sc = 12 / d; for (let j = 0; j < 3; j++) { const ph = G.b * .8 + j * 2.1; o += `<path d="M${x - 8 * sc + j * 8 * sc},${y} c${-16 * sc},${-36 * sc} ${24 * sc + Math.sin(ph) * 8 * sc},${-70 * sc} ${Math.sin(ph) * 12 * sc},${-110 * sc}" stroke="#fff" stroke-width="${5 * sc}" fill="none" stroke-linecap="round" opacity="${.55 - j * .13}"/>`; } } }""",
)


# ── 05 淡水情人橋：沿淡水河岸（左河右老街）→ 走上白色斜張情人橋（夕陽）──
SPOTS["tamsui"] = dict(
    scene="""// 淡水（夕陽）：河面（全區）、右岸陸地、木棧道＋欄杆、情人橋（拱起的橋面、斜塔、扇形鋼索、橋燈）、落海的太陽、遠方觀音山
scene.background = tex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#3a3f7a'], [.35, '#b8638a'], [.62, '#f39a5a'], [.8, '#ffc870'], [1, '#ffe0a0']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0xf0a070, 80, 330);
add(new THREE.HemisphereLight(0xffd0a8, 0x5a4a6a, 1.05));
const sun = new THREE.DirectionalLight(0xffb070, 2.4); sun.position.set(-12, 14, -60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); add(sun);
const WATER = add(new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x6a6aa8, roughness: .2, metalness: .5, emissive: 0x3a2a5a, emissiveIntensity: .35 }))); WATER.rotation.x = -Math.PI / 2; WATER.position.set(0, -.6, -150);
const land = add(new THREE.Mesh(new THREE.PlaneGeometry(70, 92), mat(0x9a8f80))); land.rotation.x = -Math.PI / 2; land.position.set(31.5, 0, 66); land.receiveShadow = true;
box(.5, 1, 92, 0x7a6a5a, -3.6, -.1, 66);   // 河堤
const SUN = add(new THREE.Mesh(new THREE.CircleGeometry(22, 48), new THREE.MeshBasicMaterial({ color: 0xffb050, toneMapped: false, fog: false }))); SUN.position.set(-14, 9, -270);
{ const g = new THREE.BufferGeometry(), pos = []; for (let k = 0; k <= 30; k++) { const x = -260 + k * 18; pos.push(x, -.6, -300, x, 8 + 10 * Math.sin(k * .37) ** 2 + (k > 4 && k < 12 ? 14 : 0), -300); }
  const idx = []; for (let k = 0; k < 30; k++) idx.push(k * 2, k * 2 + 2, k * 2 + 1, k * 2 + 1, k * 2 + 2, k * 2 + 3); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x6a4a7a, fog: true }))); }   // 觀音山剪影
// 情人橋：橋面跟著 yAt 拱起、兩側欄杆＋橋燈、右側斜塔、扇形鋼索
const BL = [];
for (let z = 22; z > -72; z -= 1) { const y = CFG.yAt(z); box(4.2, .35, 1.02, 0xf2f0ea, 0, y - .18, z); if (Math.round(z) % 3 === 0) [-1, 1].forEach(s2 => { box(.08, 1.1, .08, 0xdddddd, s2 * 2.05, y + .55, z);
    const lm = new THREE.MeshStandardMaterial({ color: 0x777777, emissive: 0xffe9b0, emissiveIntensity: 0 }); const l = add(new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), lm)); l.position.set(s2 * 2.05, y + 1.15, z); BL.push({ m: lm, z }); }); }
[-1, 1].forEach(s2 => { const pts = []; for (let z = 22; z > -72; z -= 3) pts.push([s2 * 2.05, CFG.yAt(z) + 1.1, z]); tube(pts, .04, 0xdddddd, 60); });
const PY = V(5.2, 0, -14); { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(.25, 1.1, 34, 10), mat(0xf6f4ee, { flatShading: false }))); m.position.set(PY.x + 1.6, 16.5, PY.z); m.rotation.z = .1; add(m); cyl(1.4, 1.8, 3, 0xd8d4cc, PY.x, -.6, PY.z, 12); }
for (let k = 0; k < 12; k++) { const z = 18 - k * 7.5; if (Math.abs(z - PY.z) < 3) continue; tube([[PY.x + 3.2 - .3 * k / 12, 31 - k * .6, PY.z], [2.1, CFG.yAt(z) + .2, z]], .03, 0xf0f0f0, 4); }
// 渡輪（河上來回）
const FERRY = add(new THREE.Group()); { const h = sh(new THREE.Mesh(new THREE.BoxGeometry(3, 1, 8), mat(0xf2f0ea))); h.position.y = .1; FERRY.add(h); const c = sh(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 4), mat(0x2f6db0))); c.position.set(0, 1.2, -.5); FERRY.add(c); }""",
    extra="""function gull(flap) { const w = flap ? 40 : -10; return `<g><path d="M-90,${w} Q-45,-30 0,8 Q45,-30 90,${w}" fill="none" stroke="#2b2a35" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="0" cy="14" rx="22" ry="12" fill="#fff" stroke="#2b2a35" stroke-width="6"/><path d="M18,10 l16,4 l-16,4 Z" fill="#f2c94c"/></g>`; }""",
    cfg="""const CFG = { id: 'tamsui', style: 'river', seed: 53, stamp: 4, streetFrom: 24, streetTo: 104, Z0: 98, Z1: -4, x0: .6, x1: 0,
  yAt: z => z >= 20 ? 0 : z <= -70 ? 0 : 3.2 * Math.sin(Math.PI * (20 - z) / 90),
  station: '淡水站', stationEn: 'Tamsui Sta.', stationX: 3.4, stationZ: 93,
  endCam: [-13, 6, 16], endLook: [3, 5, -32],
  signs: ['阿給', '魚丸', '鐵蛋', '蝦捲', '酸梅湯', '老街', '冰', '烤魷魚', '書店', '咖啡', '古早味', '糖葫蘆'],
  stampTwist: () => `<g transform="translate(205,60) scale(.18)">${gull(true)}</g>`,
  zh: { place: '往淡水情人橋', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '傍晚好，淡水', '吸 4 步，吐 6 步，沿著河邊走'], [20, 28, '老街的小吃攤，', '熱騰騰的'], [36, 44, '一隻海鷗，', '跟著我們飛'], [56, 64, '太陽要落海了', ''], [72, 80, '到了：', '淡水情人橋'], [81, 89, '下一站：', '台北 101']] },
  en: { place: "To Tamsui Lover's Bridge", steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good evening, Tamsui', 'in for 4 steps, out for 6'], [20, 28, 'Old-street snacks,', 'steaming hot'], [36, 44, 'A seagull', 'is flying along with us'], [56, 64, 'The sun is setting into the sea', ''], [72, 80, 'Here we are:', "Tamsui Lover's Bridge"], [81, 89, 'Next stop:', 'Taipei 101']] } };""",
    street="""// 河岸：木棧道＋欄杆、小吃攤蒸氣
const WD = tex(256, 256, (g, w, h) => { g.fillStyle = '#a0784e'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = `hsl(28,${35 + Math.random() * 10}%,${36 + Math.random() * 10}%)`; g.fillRect(0, y + 1, w, 14); } }); WD.wrapS = WD.wrapT = THREE.RepeatWrapping; WD.repeat.set(2, 40);
const deck = add(new THREE.Mesh(new THREE.PlaneGeometry(7, 84), new THREE.MeshStandardMaterial({ map: WD, roughness: .9 }))); deck.rotation.x = -Math.PI / 2; deck.position.set(0, .015, 64); deck.receiveShadow = true;
for (let z = 24; z < 104; z += 2.5) box(.1, 1, .1, 0x5a4a3a, -3.4, .5, z); tube([[-3.4, 1, 104], [-3.4, 1, 24]], .05, 0x5a4a3a, 4);
const STALL = V(4.6, 0, 66); box(1.8, 1, .9, 0xd6402f, STALL.x, .5, STALL.z); cyl(.4, .4, .5, 0xc0c0c0, STALL.x, 1.25, STALL.z, 16);
const GULL1 = await spriteM(gull(true), '-100 -40 200 80', .9), GULL2 = await spriteM(gull(false), '-100 -40 200 80', .9);""",
    frame3d="""BL.forEach(L2 => { L2.m.emissiveIntensity = 1.8 * cl((G.b - 70 - (20 - L2.z) * .06) / 1.2); });
  FERRY.position.set(-24, -.4, 60 - G.b * 1.1); FERRY.rotation.y = 0;
  GULL1.visible = GULL2.visible = false; if (G.b > 30) { const p = [G.a.x - 2.2 + Math.sin(G.b * .4) * .8, 4.4 + CFG.yAt(G.a.z) + Math.sin(G.b * .9) * .4, G.a.z - 3.5]; putS(Math.floor(G.b * 3) % 2 ? GULL1 : GULL2, p); }""",
    frame2d="""{ const [x, y, z] = prj(STALL.clone().add(V(0, 1.6, 0))); if (z < 1) { const d = camera.position.distanceTo(STALL), sc = 14 / d; for (let j = 0; j < 3; j++) { const ph = G.b * .8 + j * 2.1; o += `<path d="M${x - 10 * sc + j * 10 * sc},${y} c${-20 * sc},${-40 * sc} ${30 * sc + Math.sin(ph) * 10 * sc},${-80 * sc} ${Math.sin(ph) * 14 * sc},${-130 * sc}" stroke="#fff" stroke-width="${6 * sc}" fill="none" stroke-linecap="round" opacity="${.5 - j * .13}"/>`; } } }
  // 夕陽倒影：河面上一條金色光帶（太陽在畫面上的 x）
  { const [sx, sy, sz] = prj(SUN.position); if (sz < 1 && sx > -200 && sx < 1280) { for (let j = 0; j < 9; j++) { const yy = sy + 30 + j * 26, w = 60 + j * 22; o += `<rect x="${sx - w / 2 + Math.sin(G.b * 2 + j) * 14}" y="${yy}" width="${w}" height="6" rx="3" fill="#ffd27a" opacity="${.55 - j * .05}"/>`; } } }
  // 橋燈光暈
  o += '<defs><radialGradient id="bl"><stop offset="0" stop-color="#fff2c0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>';
  BL.forEach(L2 => { if (L2.m.emissiveIntensity < .05) return; const p = V(0, 0, 0); p.set(0, 0, 0); });
  BL.forEach((L2, i) => { const I = L2.m.emissiveIntensity / 1.8; if (I < .05) return; const pos = V((i % 2 ? 1 : -1) * 2.05, CFG.yAt(L2.z) + 1.15, L2.z), [x, y, z] = prj(pos); if (z > 1) return; o += `<circle cx="${x}" cy="${y}" r="${Math.min(40, 160 / camera.position.distanceTo(pos)) * I}" fill="url(#bl)"/>`; });""",
)


# ── 06 台北 101：信義區空中步道（夜景）→ 101 每吐一口亮一節 → 抵達、煙火（終站）──
SPOTS["t101"] = dict(
    scene="""// 信義區（夜）：星空、地面車道（車燈流動）、兩側亮窗大樓＋LED 看板、空中步道（玻璃欄杆＋燈條）、台北 101（8 節＋頂部＋塔尖，逐節亮燈）
scene.background = tex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#070b24'], [.6, '#16224a'], [1, '#3a3260']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0x1a2148, 90, 330);
add(new THREE.HemisphereLight(0x8a9ad8, 0x2a2238, .55));
const sun = new THREE.DirectionalLight(0xaab8ff, .6); sun.position.set(-20, 40, 30); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); add(sun);
{ const pos = []; for (let k = 0; k < 400; k++) { const a = Math.random() * Math.PI * 2, e = .15 + Math.random() * .9; pos.push(Math.cos(a) * Math.cos(e) * 300, Math.sin(e) * 300, Math.sin(a) * Math.cos(e) * 300 - 50); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6d0, size: 1.2, fog: false }))); }
const gnd = add(new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0x1a1c26))); gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, 0); gnd.receiveShadow = true;
for (let z = -10; z < 120; z += 6) box(.25, .02, 3, 0xd8d0a0, 0, .02, z);
[-1, 1].forEach(s2 => box(5, .2, 140, 0x4a4a52, s2 * 9.5, .1, 50));
const WIN = (warm) => tex(256, 512, (g, w, h) => { g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 20) { if (Math.random() < .55) { g.fillStyle = warm ? `hsl(${38 + Math.random() * 12},90%,${55 + Math.random() * 25}%)` : `hsl(${190 + Math.random() * 30},70%,${55 + Math.random() * 25}%)`; g.fillRect(x, y, 12, 14); } } });
const TW = [WIN(true), WIN(false), WIN(true)];
for (const s2 of [-1, 1]) for (let z = 4, i = 0; z < 110; i++) { const w = 9 + (i * 7 % 5), h = 26 + (i * 13 % 6) * 8, T = TW[(i + (s2 > 0 ? 1 : 0)) % 3];
  const m = new THREE.MeshStandardMaterial({ color: 0x1a1e34, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .9, roughness: .4, metalness: .4 }); box(10, h, w, m, s2 * (17 + (i % 2) * 2), h / 2, z + w / 2);
  if (i % 3 === 1) { const LC = ['#e86a9a', '#3fd6c8', '#f2c94c', '#7a6aff'][i % 4], LT = tex(256, 512, (g, ww, hh) => { const gr = g.createLinearGradient(0, 0, ww, hh); gr.addColorStop(0, LC); gr.addColorStop(1, '#1a1e34'); g.fillStyle = gr; g.fillRect(0, 0, ww, hh); g.fillStyle = '#fff'; g.font = '900 70px PingFang TC'; g.textAlign = 'center'; ['信', '義'].forEach((c, q) => g.fillText(c, ww / 2, 200 + q * 110)); });
    box(.3, 12, 5, new THREE.MeshStandardMaterial({ map: LT, emissive: 0xffffff, emissiveMap: LT, emissiveIntensity: 1.1 }), s2 * (11.8 + (i % 2) * 2), 14, z + w / 2); }
  cyl(.15, .15, .3, mat(0xff2a2a, { emissive: 0xff2a2a, emissiveIntensity: 2 }), s2 * (17 + (i % 2) * 2), h + .2, z + w / 2, 8); z += w + 1.5; }
// 遠方城市燈海（從高處看時鋪滿地面）
{ const WF = [WIN(true), WIN(false)]; for (let gx = -260; gx <= 260; gx += 22) for (let gz = -300; gz <= 220; gz += 22) { if (Math.abs(gx) < 34 && gz > -90 && gz < 120) continue; if (Math.abs(gx) < 30 && Math.abs(gz + 60) < 30) continue;
    const h = 8 + ((gx * 7 + gz * 13) % 5 + 5) % 5 * 6; box(14, h, 14, new THREE.MeshStandardMaterial({ color: 0x151a30, emissive: 0xffffff, emissiveMap: WF[(gx + gz) / 22 & 1], emissiveIntensity: .75 }), gx, h / 2, gz); } }
// 台北 101：裙樓、基座、8 節（倒梯形）、頂部、塔尖
const T1X = 0, T1Z = -60, SEG = [], SEGC = [0xff5a5a, 0xffa040, 0xffe060, 0x6aff8a, 0x5ac8ff, 0x6a7aff, 0xc07aff, 0xfff2c0];
const TY = -26; box(44, 12, 34, new THREE.MeshStandardMaterial({ color: 0x2a3040, emissive: 0xffffff, emissiveMap: WIN(true), emissiveIntensity: .7 }), T1X, 6 + TY, T1Z);
{ let y = 12 + TY; const base = box(13, 26, 13, new THREE.MeshStandardMaterial({ color: 0x2e4a4a, emissive: 0xffffff, emissiveMap: WIN(false), emissiveIntensity: .5, metalness: .4, roughness: .3 }), T1X, y + 13, T1Z); y += 26;
  for (let k = 0; k < 8; k++) { const m = new THREE.MeshStandardMaterial({ color: 0x2e4a4a, emissive: SEGC[k], emissiveIntensity: 0, metalness: .4, roughness: .3 }); const seg = sh(new THREE.Mesh(new THREE.CylinderGeometry(6.6, 4.8, 9, 4), m)); seg.rotation.y = Math.PI / 4; seg.position.set(T1X, y + 4.5, T1Z); add(seg); SEG.push(m); y += 9; }
  const top = new THREE.MeshStandardMaterial({ color: 0x2e4a4a, emissive: 0xfff2c0, emissiveIntensity: 0 }); box(5, 6, 5, top, T1X, y + 3, T1Z); SEG.push(top); y += 6;
  const pin = new THREE.MeshStandardMaterial({ color: 0xcfd6dc, emissive: 0xffffff, emissiveIntensity: 0 }); const pm = cyl(.5, 1.3, 22, pin, T1X, y + 11, T1Z, 8); SEG.push(pin); }
// 空中步道（y=6）：橋面、玻璃欄杆、燈條、支柱；終點平台接 101 裙樓
const SY = 6; box(4.4, .4, 106, 0x8a8f9a, 0, SY - .2, 54); box(12, .4, 10, 0x8a8f9a, 0, SY - .2, 0);
const GL = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: .22, roughness: .1, metalness: .3, depthWrite: false });
[-1, 1].forEach(s2 => { box(.06, 1.1, 106, GL, s2 * 2.2, SY + .55, 54); box(.08, .06, 106, mat(0x6ae8ff, { emissive: 0x6ae8ff, emissiveIntensity: 1.5 }), s2 * 2.2, SY + 1.1, 54); });
for (let z = 100; z > 4; z -= 12) box(.8, SY - .4, .8, 0x6a6f7a, 0, (SY - .4) / 2, z);
// 車流（步道正下方兩個方向）
const CARS = [...Array(24)].map((_, i) => { const dir = i % 2 ? 1 : -1, g = add(new THREE.Group()); const body = sh(new THREE.Mesh(new THREE.BoxGeometry(1.7, .9, 3.8), mat([0x2b2b33, 0xd8d8de, 0x3a5a8a, 0x8a2a2a][i % 4]))); body.position.y = .55; g.add(body);
  const lc = dir > 0 ? 0xffffff : 0xff3030; [-.55, .55].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(.35, .2, .1), new THREE.MeshBasicMaterial({ color: lc, toneMapped: false })); l.position.set(x, .6, dir > 0 ? 1.95 : -1.95); g.add(l); });
  return { g, dir, x: dir > 0 ? 3.2 : -3.2, off: i * 11.3, v: 5 + (i % 5) * .6 }; });""",
    extra="""function fw(cx, cy, r, col, op) { let s = ''; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; s += `<path d="M${cx + Math.cos(a) * r * .25},${cy + Math.sin(a) * r * .25} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}" stroke="${col}" stroke-width="${Math.max(1.5, r * .05)}" stroke-linecap="round" opacity="${op}"/>`; } return s; }""",
    cfg="""const CFG = { id: 't101', style: 'boulevard', seed: 61, stamp: 5, streetFrom: 0, streetTo: 104, Z0: 100, Z1: 8, x0: .4, x1: 0,
  yAt: z => 6,
  station: '信義商圈', stationEn: 'Xinyi District', stationX: 1.9, stationZ: 94, stationColor: '#3a2a6a',
  endCam: [10, 14, 104], endLook: [0, 34, -58], endCamW: [0, 96, 150], endLookW: [0, 44, -58], signs: [],
  stampTwist: () => fw(70, 50, 26, '#ffd77a', .95) + fw(235, 40, 20, '#ff8ac0', .95) + fw(150, 22, 14, '#8cf0ff', .95),
  zh: { place: '往台北 101', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐',
    caps: [[0, 8, '晚安，台北', '吸 4 步，吐 6 步，走空橋去 101'], [20, 28, '腳下的車燈，', '一條一條流過'], [36, 44, '每吐一口氣，', '101 就亮一節'], [56, 64, '最後一段路，', '抬頭看'], [72, 80, '到了：', '台北 101'], [81, 89, '台北，', '6 枚郵票集滿了！']] },
  en: { place: 'To Taipei 101', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT',
    caps: [[0, 8, 'Good night, Taipei', 'in for 4 steps, out for 6'], [20, 28, 'Car lights below,', 'flowing by one by one'], [36, 44, 'Every breath out', 'lights up one more section'], [56, 64, 'The last stretch —', 'look up'], [72, 80, 'Here we are:', 'Taipei 101'], [81, 89, 'Taipei:', 'all 6 stamps collected!']] } };""",
    street="",
    frame3d="""// 101：第 k 節在第 k 口吐完時亮；最後一節＋頂部＋塔尖在抵達時亮
  SEG.forEach((m, k) => { const t0 = k < 7 ? 2 + 10 * k + 9.6 : 72 + (k - 7) * .5; m.emissiveIntensity = .14 + (k >= 8 ? 1.3 : 1.0) * cl((G.b - t0) / .8) * (1 + .06 * Math.sin(G.b * 2 + k)); });
  CARS.forEach(C => { const span = 150, u = ((G.b * C.v * BEAT * C.dir * 3 + C.off) % span + span) % span; C.g.position.set(C.x, 0, C.dir > 0 ? -20 + u : 130 - u); C.g.rotation.y = 0; });""",
    frame2d="""// 101 每節亮起時的光暈；抵達後的煙火
  o += '<defs><radialGradient id="tg"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  if (G.b >= 74) { const cols = ['#ffd77a', '#ff8ac0', '#8cf0ff', '#9dff8a', '#c9a0ff']; for (let k = 0; k < 7; k++) { const t0 = 74 + k * 1.6, u = G.b - t0; if (u < 0 || u > 2.6) continue; const p = prj(V(T1X + [-40, 34, -18, 44, -52, 12, 28][k], 74 + [10, 0, 24, 14, 4, 30, 18][k], T1Z - 10)), r = 40 + 170 * ease(u / 1.2);
    o += fw(p[0], p[1], r, cols[k % 5], Math.max(0, 1 - u / 2.6)); } }""",
)

spot = sys.argv[1]; S = SPOTS[spot]
page = open(f"{H}/roam_walk_runtime.js").read()
for k, v in (("/*__CFG__*/", S["cfg"]), ("/*__SCENE__*/", S["scene"]), ("/*__EXTRA__*/", S["extra"]), ("/*__STREET_EXTRA__*/", S["street"]), ("/*__FRAME3D__*/", S["frame3d"]), ("/*__FRAME2D__*/", S["frame2d"])):
    page = page.replace(k, v)
open(f"{H}/roam_walk_{spot}.html", "w").write(page); print("→", f"roam_walk_{spot}.html", len(page))
