<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>章魚漫遊・台北 街頭走到龍山寺（漫遊感測試）</title>
<!-- 範本：python3 build_walk_test.py 把 longshan25d.html 的龍山寺場景塞進 /*__SCENE__*/ → walk_test.html。?lang=zh|en&shot=秒
     11/27 用戶：「應該是在台北街頭漫遊，走到一個景點才對」→ 主角是走在路上：清晨萬華老街（騎樓、磁磚、鐵窗、冷氣、直立招牌、機車、早餐店蒸籠、電線、斑馬線＋小綠人），
     龍山寺一開始就在街底，越走越近；走出街口到廣場，鏡頭升起、看見整座廟、郵票蓋章。HUD 只留「往龍山寺・還有 N 步」＋右上郵票＋小呼吸提示。
     92 BPM 一步一拍：站 2 拍＋4 口（每口 10 拍＝吸 4 吐 6，一直在走）＋抵達 6 拍＝48 拍≈31 秒。 -->
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}canvas,svg{display:block;position:absolute;left:0;top:0}</style>
<script src="../品牌/角色標準/awaluz7.js"></script>
<script src="taipei_stamps.js"></script>
</head><body>
<svg id="ov" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:2"></svg>
<script type="module">
import * as THREE from '../park/vendor/three.module.js';
const VW = 1080, VH = 1920, Q = new URLSearchParams(location.search), EN = Q.get('lang') === 'en';
const BPM = 92, BEAT = 60 / BPM, TB = 48; window.TOTAL = TB * BEAT;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(VW, VH); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(56, VW / VH, 0.05, 400);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const add = (m, p) => { (p || scene).add(m); return m; };
const box = (w, h, d, c, x, y, z) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const cyl = (rt, rb, h, c, x, y, z, seg = 16) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const tube = (pts, r, c, seg = 64) => add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 8, false), typeof c === 'object' ? c : mat(c, { flatShading: false }))));
const S = { lit: 0 };
/*__SCENE__*/
sun.shadow.camera.far = 160; Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 70, bottom: -30 }); sun.position.set(-20, 26, 40); sun.target.position.set(0, 0, 25); add(sun.target);
scene.fog = new THREE.Fog(0xffe2c4, 60, 160);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// ── 萬華老街：馬路＋騎樓＋街屋 ──
const ROAD = tex(256, 1024, (g, w, h) => { g.fillStyle = '#6f6d6a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},.04)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.fillStyle = '#f2c94c'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y, 6, 64); g.fillStyle = '#e9e4da'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); });
ROAD.wrapT = THREE.RepeatWrapping; ROAD.repeat.set(1, 6);
const road = add(new THREE.Mesh(new THREE.PlaneGeometry(8, 66), new THREE.MeshStandardMaterial({ map: ROAD, roughness: .95 }))); road.rotation.x = -Math.PI / 2; road.position.set(0, .012, 50); road.receiveShadow = true;
for (let k = 0; k < 7; k++) box(.9, .02, 3.4, 0xf4f1ea, -3 + k * 1.0, .03, 34);   // 斑馬線
[-1, 1].forEach(s => box(3.2, .16, 66, 0xb7ab98, s * 5.6, .08, 50));            // 騎樓人行道
const SIGNS = ['早餐', '豆漿', '藥局', '麵', '五金', '書局', '茶', '眼鏡', '水果', '旅社', '咖啡', '牙科', '冰', '鐘錶'], SIGNC = ['#d6402f', '#2f6db0', '#f2c94c', '#3fa596', '#ffffff', '#e86a9a', '#7a4ab0', '#f08a2a'];
const WTILE = ['#e9e1d3', '#f3d9cf', '#d9e5d6', '#e6e0ec', '#efe6c8', '#d8dfe6'];
function facade(col) { return tex(256, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let f = 0; f < 4; f++) { const y = 30 + f * 120; g.fillStyle = '#3b4650'; g.fillRect(40, y, 176, 70); g.strokeStyle = '#9aa3a8'; g.lineWidth = 3; for (let x = 40; x <= 216; x += 16) { g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y + 76); g.stroke(); } g.beginPath(); g.moveTo(36, y - 6); g.lineTo(220, y - 6); g.moveTo(36, y + 76); g.lineTo(220, y + 76); g.stroke();
    if (rnd() > .4) { g.fillStyle = '#5f8a3e'; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(60 + p * 36, y + 82, 10, 0, 7); g.fill(); } } } }); }
const SHOP = (c) => tex(256, 256, (g, w, h) => { g.fillStyle = '#2b2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, 50); g.fillStyle = '#ffe9b0'; g.fillRect(20, 70, w - 40, h - 70); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) g.fillRect(30 + i * 34, 90 + (i % 2) * 30, 22, 60); });
const BLD = [];
for (let s of [-1, 1]) for (let z = 22, i = 0; z < 82; i++) {
  const w = 4.6 + rnd() * 1.6, hgt = 9 + Math.floor(rnd() * 4) * 3, cz = z + w / 2, col = WTILE[Math.floor(rnd() * WTILE.length)];
  const ft = facade(col); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(1, 1);
  const body = sh(new THREE.Mesh(new THREE.BoxGeometry(8, hgt - 3.2, w), [new THREE.MeshStandardMaterial({ color: col }), new THREE.MeshStandardMaterial({ color: col }), mat(0x8a8a8a), mat(0x8a8a8a), new THREE.MeshStandardMaterial({ color: col }), new THREE.MeshStandardMaterial({ color: col })]));
  body.material[s > 0 ? 1 : 0] = new THREE.MeshStandardMaterial({ map: ft, roughness: .85 }); body.position.set(s * 11, 3.2 + (hgt - 3.2) / 2, cz); add(body);
  const shop = box(.2, 3.2, w - .4, new THREE.MeshStandardMaterial({ map: SHOP(SIGNC[i % SIGNC.length]), roughness: .8 }), s * 8.1, 1.6, cz);
  box(.35, 3.2, .35, col, s * 7.1, 1.6, z + .2);                                  // 騎樓柱
  box(1.2, .25, w, 0xd8d0c0, s * 7.6, 3.15, cz);                                   // 騎樓天花
  if (rnd() > .25) { const sc = SIGNC[i % SIGNC.length], txt = SIGNS[(i * 3 + (s > 0 ? 5 : 0)) % SIGNS.length];   // 直立招牌（面向街道兩頭）
    const T = tex(128, 512, (g, ww, hh) => { g.fillStyle = sc; g.fillRect(0, 0, ww, hh); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, ww - 12, hh - 12); g.fillStyle = sc === '#ffffff' || sc === '#f2c94c' ? '#c22' : '#fff'; g.font = '900 96px PingFang TC'; g.textAlign = 'center'; [...txt].forEach((ch, q) => g.fillText(ch, ww / 2, 130 + q * 130 - (txt.length - 1) * 30)); });
    const sg = box(.9, 3.4, .14, new THREE.MeshStandardMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .25 }), s * 6.6, 6.2 + rnd() * 2, z + 1 + rnd() * (w - 2)); }
  for (let f = 0; f < 3; f++) if (rnd() > .35) box(.5, .45, .8, 0xe6e6e0, s * 6.9, 4.6 + f * 3, cz + (rnd() - .5) * 2);   // 冷氣機
  BLD.push(body); z += w + .05; }
// 機車（停在騎樓前，垂直路邊）
const SC = [0x3a6fb0, 0xd9d4c8, 0xc23b2c, 0x2b2b2b, 0x8fb8a0, 0xf2c94c];
function scooter(x, z, c, flip) { const g = add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = flip ? Math.PI / 2 : -Math.PI / 2;
  const p = (w, h, d, col, px, py, pz) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col))); m.position.set(px, py, pz); g.add(m); };
  p(.45, .35, 1.3, c, 0, .45, 0); p(.4, .14, .7, 0x222222, 0, .7, -.2); p(.4, .6, .25, c, 0, .7, .55); p(.6, .05, .06, 0x333333, 0, 1.05, .6);
  [-.5, .55].forEach(zz => { const wh = sh(new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .12, 14), mat(0x1e1e1e))); wh.rotation.z = Math.PI / 2; wh.position.set(0, .22, zz); g.add(wh); }); return g; }
for (const s of [-1, 1]) for (let z = 24; z < 80; z += .75) if (rnd() > .35 && Math.abs(z - 34) > 2.5) scooter(s * 4.35, z, SC[Math.floor(rnd() * SC.length)], s > 0);
// 早餐店蒸籠（左邊街口附近）
const STEAM = V(-4.9, 1.6, 55); for (let k = 0; k < 3; k++) cyl(.42, .42, .22, 0xd9b77a, STEAM.x, 1.0 + k * .24, STEAM.z, 18); box(1.2, 1, .8, 0xc0c0c0, STEAM.x, .5, STEAM.z);
// 電線
for (let z = 26; z < 80; z += 9) for (let j = 0; j < 3; j++) { const pts = []; for (let q = 0; q <= 12; q++) { const u = q / 12; pts.push([-7 + 14 * u, 8.5 + j * .4 - 1.2 * 4 * u * (1 - u), z + j * 1.5]); } tube(pts, .025, 0x222222, 24); }
// 紅綠燈＋小綠人（斑馬線旁）
cyl(.08, .1, 3.6, 0x4a5258, 4.2, 1.8, 35.8, 8);
const PEDC = document.createElement('canvas'); PEDC.width = 128; PEDC.height = 192; const PEDT = new THREE.CanvasTexture(PEDC); PEDT.colorSpace = THREE.SRGBColorSpace;
const ped = box(.55, .8, .3, [mat(0x2b2f33), mat(0x2b2f33), mat(0x2b2f33), mat(0x2b2f33), new THREE.MeshStandardMaterial({ map: PEDT, emissive: 0xffffff, emissiveMap: PEDT, emissiveIntensity: .9 }), mat(0x2b2f33)], 4.2, 3.2, 35.8);
function drawPed(b) { const g = PEDC.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#2b2b2b'; g.fillRect(14, 10, 100, 80); g.fillStyle = '#5dff7a';
  const ph = Math.floor(b * 2) % 2, x = 64; g.beginPath(); g.arc(x, 112, 10, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#5dff7a'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, 124); g.lineTo(x, 152); g.moveTo(x, 132); g.lineTo(x + (ph ? 14 : -12), 146); g.moveTo(x, 132); g.lineTo(x - (ph ? 14 : -12), 144); g.moveTo(x, 152); g.lineTo(x + (ph ? 14 : -12), 178); g.moveTo(x, 152); g.lineTo(x - (ph ? 12 : -14), 178); g.stroke();
  g.fillStyle = '#5dff7a'; g.font = 'bold 30px monospace'; g.textAlign = 'center'; g.fillText(String(30 - Math.floor(b / 2) % 30).padStart(2, '0'), 64, 62); PEDT.needsUpdate = true; }
// 廣場（街口到廟前）
const plaza = add(new THREE.Mesh(new THREE.PlaneGeometry(30, 8), mat(0xcbbfa8))); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .011, 18.5);
// ── 2D 貼片：章魚 ──
const svgImg = (inner, vb, w, h) => new Promise(res => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`); });
const AWC = document.createElement('canvas'); AWC.width = 700; AWC.height = 760; const AWT = new THREE.CanvasTexture(AWC); AWT.colorSpace = THREE.SRGBColorSpace;
const AW = add(new THREE.Mesh(new THREE.PlaneGeometry(700 / 760, 1), new THREE.MeshBasicMaterial({ map: AWT, transparent: true, alphaTest: .05, toneMapped: false })));
async function raster(inner, w, h) { const img = await svgImg(`<defs>${DEFS}</defs>${inner}`, `0 0 ${w} ${h}`, w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png'); }
const miniStamp = gray => { let s = `<rect width="340" height="290" fill="${gray ? '#efe9dc' : CREAM}"/>`; for (let k = 0; k <= 17; k++) s += `<circle cx="${k * 20}" cy="0" r="7" fill="#d9ccb2"/><circle cx="${k * 20}" cy="290" r="7" fill="#d9ccb2"/>`; for (let k = 0; k <= 14; k++) s += `<circle cx="0" cy="${k * 290 / 14}" r="7" fill="#d9ccb2"/><circle cx="340" cy="${k * 290 / 14}" r="7" fill="#d9ccb2"/>`;
  return s + `<g transform="translate(20,20)"><clipPath id="m"><rect width="300" height="240"/></clipPath><g clip-path="url(#m)" ${gray ? 'filter="url(#gray)" opacity=".7"' : ''}>${ART[0]()}</g><rect width="300" height="240" fill="none" stroke="${K}" stroke-width="4"/></g>`; };
const ST = { g: await raster(miniStamp(true), 340, 290), c: await raster(miniStamp(false), 340, 290) };
// ── 時間軸 ──
const B0 = 2, WALK_END = 42, Z0 = 60, Z1 = 6.8, STEPS = WALK_END - B0;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => (u = cl(u), u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2), lerp = (a, b, u) => a + (b - a) * u;
const win = (t, a, b, fi = .4, fo = .4) => cl((t - a) / fi) * cl((b - t) / fo);
const awAt = b => { const u = cl((b - B0) / STEPS), uu = u < .9 ? u : .9 + (1 - Math.pow(1 - (u - .9) / .1, 2)) * .1; return V(lerp(2.2, .3, ease(cl((u - .55) / .45))), 0, lerp(Z0, Z1, uu)); };
const TXT = EN ? { place: 'To Longshan Temple', steps: n => `${n} steps to go`, here: 'Arrived', IN: 'IN', OUT: 'OUT', pin: 'Breathe in', pout: 'Breathe out', c1: ['Good morning, Taipei', 'in for 4 steps, out for 6'], c2: ['Here we are:', 'Longshan Temple'] }
  : { place: '往龍山寺', steps: n => `還有 ${n} 步`, here: '到了', IN: '吸', OUT: '吐', pin: '吸氣', pout: '吐氣', c1: ['早安，台北', '吸 4 步，吐 6 步，走去龍山寺'], c2: ['到了：', '龍山寺'] };
const SANS = 'PingFang TC, sans-serif', HUDC = '#8cf0ff', HUDB = 'rgba(8,30,70,.55)';
const t2 = (x, y, s, size, c = '#fff', a = 'middle', wt = 800, extra = '') => `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="${wt}" fill="${c}" text-anchor="${a}" ${extra}>${s}</text>`;
const prj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * VW, (1 - p.y) / 2 * VH, p.z]; };
window.setFrame = async (t) => {
  const b = t / BEAT, walking = b >= B0 && b < WALK_END, k = Math.floor((b - B0) / 10), kb = b - B0 - 10 * k, inn = walking && kb < 4;
  const fill = !walking ? .3 : inn ? .3 + .7 * ease(kb / 4) : 1 - .7 * ease((kb - 4) / 6), step = walking ? Math.floor(inn ? kb : kb - 4) + 1 : 0;
  const a = awAt(b);
  // 鏡頭：跟在後面走；抵達後升起來看整座廟
  const follow = [a.x + 1.1, 1.75, a.z + 6.2], fLook = [a.x - .4, 1.5, a.z - 8], end = [2.6, 2.4, 22], eLook = [0, 4.9, 0], u = ease((b - 36) / 10);
  camera.position.set(lerp(follow[0], end[0], u), lerp(follow[1], end[1], u), lerp(follow[2], end[2], u) + (u > 0 ? 0 : 0));
  camera.position.z = Math.max(camera.position.z, lerp(follow[2], end[2], u)); camera.lookAt(lerp(fLook[0], eLook[0], u), lerp(fLook[1], eLook[1], u), lerp(fLook[2], eLook[2], u)); camera.updateMatrixWorld();
  const bob = walking ? Math.abs(Math.sin(b * Math.PI)) * .06 : Math.sin(b * .8) * .015, h = 1.25, sway = walking ? Math.sin(b * Math.PI) * .05 : 0;
  const g = AWC.getContext('2d'), img = await svgImg(window.awaluz7({ view: 'back', state: inn ? 'in' : walking ? 'out' : 'in', fill, pose: 'idle', f: b * 6, lively: walking ? 1.2 : .8 }), '-350 -330 700 760', 700, 760);
  g.clearRect(0, 0, 700, 760); g.drawImage(img, 0, 0); AWT.needsUpdate = true; AW.scale.set(h, h, 1); AW.position.set(a.x + sway, h / 2 + bob, a.z); AW.quaternion.copy(camera.quaternion); AW.rotateZ(sway * .6);
  drawPed(b);
  renderer.render(scene, camera);
  let o = '';
  // 蒸籠冒煙
  { const [x, y, z] = prj(STEAM.clone().add(V(0, .5, 0))); if (z < 1) { const d = camera.position.distanceTo(STEAM), sc = 14 / d; for (let j = 0; j < 3; j++) { const ph = b * .8 + j * 2.1; o += `<path d="M${x - 10 * sc + j * 10 * sc},${y} c${-20 * sc},${-40 * sc} ${30 * sc + Math.sin(ph) * 10 * sc},${-80 * sc} ${Math.sin(ph) * 14 * sc},${-130 * sc} s${-16 * sc},${-60 * sc} ${10 * sc},${-110 * sc}" stroke="#fff" stroke-width="${6 * sc}" fill="none" stroke-linecap="round" opacity="${.55 - j * .13}"/>`; } } }
  // HUD：往龍山寺・還有 N 步（進度條）＋右上郵票
  const left = Math.max(0, Math.ceil(WALK_END - Math.max(b, B0))), arrived = b >= WALK_END, prog = cl((b - B0) / STEPS);
  o += `<g><rect x="36" y="118" width="560" height="74" rx="37" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".5" stroke-width="2"/>${t2(70, 150, `📍 ${TXT.place}`, 28, '#fff', 'start')}${t2(570, 150, arrived ? TXT.here : TXT.steps(left), 26, arrived ? '#7dff9a' : HUDC, 'end')}
    <rect x="70" y="166" width="500" height="10" rx="5" fill="rgba(255,255,255,.15)"/><rect x="70" y="166" width="${500 * prog}" height="10" rx="5" fill="${arrived ? '#7dff9a' : HUDC}"/></g>`;
  const col = cl((b - 44.5) / .5), pop = b >= 44.5 ? 1 + .3 * Math.exp(-(b - 44.5) * 3) : 1;
  o += `<g transform="translate(900,160) scale(${pop}) rotate(4)" style="filter:drop-shadow(3px 6px 6px rgba(0,0,0,.35))"><image href="${ST.g}" x="-85" y="-72" width="170" height="145"/><image href="${ST.c}" x="-85" y="-72" width="170" height="145" opacity="${col}"/>
    ${b >= 44.5 ? `<g transform="rotate(-14,48,-40)" opacity="${.9 * cl((b - 44.5) / .15)}"><circle cx="48" cy="-40" r="28" fill="none" stroke="#6b3a6a" stroke-width="3"/>${t2(48, -42, 'TAIPEI', 9, '#6b3a6a', 'middle', 900)}${t2(48, -31, '2026.12', 8, '#6b3a6a')}</g>` : ''}</g>`;
  // 呼吸小提示（走路時）
  const pa = b < B0 ? cl(b) : b < WALK_END ? 1 : 1 - cl(b - WALK_END);
  if (pa > 0) { const y0 = 1420; o += `<g opacity="${pa}"><rect x="290" y="${y0}" width="500" height="96" rx="48" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".5" stroke-width="2"/>${t2(360, y0 + 60, walking ? (inn ? TXT.IN : TXT.OUT) : TXT.IN, 34, inn || !walking ? '#7dd3ff' : '#ffb86b', 'middle', 900)}`;
    for (let i = 0; i < 10; i++) { const x = 430 + i * 30 + (i >= 4 ? 14 : 0), on = walking && (inn ? i < step : i < 4 + step), c = i < 4 ? '#7dd3ff' : '#ffb86b'; o += `<circle cx="${x}" cy="${y0 + 48}" r="10" fill="${on ? c : 'rgba(255,255,255,.12)'}" stroke="${c}" stroke-width="2"/>`; }
    o += '</g>'; }
  // 字幕（只在開頭跟抵達）
  [[0, 8, ...TXT.c1], [43, 48, ...TXT.c2]].forEach(([a0, a1, c1, c2]) => { const op = win(b, a0, a1, .5, .5); if (op <= 0) return; o += `<g opacity="${op}"><rect x="140" y="260" width="800" height="150" rx="30" fill="rgba(255,255,255,.9)"/>${t2(540, 326, c1, 48, '#2b2150', 'middle', 900)}${t2(540, 384, c2, 34, '#b8312a', 'middle', 900)}</g>`; });
  const fade = Math.max(1 - cl(b / .6), cl((b - 47) / 1));
  o += `<rect width="1080" height="1920" fill="#000" opacity="${fade}"/>`;
  document.getElementById('ov').innerHTML = o;
};
await window.setFrame(+(Q.get('shot') || 0));
window.ready = true;
</script></body></html>
