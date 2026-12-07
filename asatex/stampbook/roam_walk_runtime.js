<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>章魚漫遊・台北 街頭漫遊 Short</title>
<!-- 範本（2026-11-27）：python3 build_roam_walk.py longshan|ximen → roam_walk_<id>.html。?lang=zh|en&shot=秒
     11/27 用戶：「應該是在台北街頭漫遊，走到一個景點才對」「兩支整個重做」→ 主角是走在路上：Awaluz7 一步一拍真的往前走、鏡頭跟在後面、街景往後流，
     景點一開始就在街底，越走越近；走出街口抵達、鏡頭升起、郵票蓋章。不計數、不卡關；HUD 只留「往 X・還有 N 步」＋右上郵票＋小呼吸提示。
     92 BPM：站 2 拍＋7 口（每口 10 拍＝吸 4 吐 6，一直在走）＋抵達 18 拍＝90 拍≈58.7 秒。
     /*__SCENE__*/＝終點景點場景（龍山寺取自 longshan25d.html；西門紅樓取自 ximen_video.html），/*__EXTRA__*/＝角色函式（廟貓／鴿子），/*__CFG__*/＝這一站的設定。 -->
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}canvas,svg{display:block;position:absolute;left:0;top:0}</style>
<script src="../品牌/角色標準/awaluz7.js"></script>
<script src="taipei_stamps.js"></script>
</head><body>
<svg id="ov" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:2"></svg>
<script type="module">
import * as THREE from '../park/vendor/three.module.js';
const Q = new URLSearchParams(location.search), EN = Q.get('lang') === 'en', WIDE = Q.get('wide') === '1', VW = WIDE ? 1920 : 1080, VH = WIDE ? 1080 : 1920;
Object.assign(document.body.style, { width: VW + 'px', height: VH + 'px' }); document.documentElement.style.width = VW + 'px'; document.documentElement.style.height = VH + 'px';
{ const ov = document.getElementById('ov'); ov.setAttribute('width', VW); ov.setAttribute('height', VH); ov.setAttribute('viewBox', `0 0 ${VW} ${VH}`); }
const BPM = 92, BEAT = 60 / BPM, TB = 90; window.TOTAL = TB * BEAT;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(VW, VH); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(WIDE ? 38 : 56, VW / VH, 0.05, 400);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const add = (m, p) => { (p || scene).add(m); return m; };
const box = (w, h, d, c, x, y, z) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const cyl = (rt, rb, h, c, x, y, z, seg = 16) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const tube = (pts, r, c, seg = 64) => add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 8, false), typeof c === 'object' ? c : mat(c, { flatShading: false }))));
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => (u = cl(u), u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2), lerp = (a, b, u) => a + (b - a) * u;
const win = (t, a, b, fi = .4, fo = .4) => cl((t - a) / fi) * cl((b - t) / fo);
const S = { lit: 0 };
/*__CFG__*/
/*__SCENE__*/
/*__EXTRA__*/
const svgImg = (inner, vb, w, h) => new Promise(res => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`); });
async function spriteM(inner, vb, h) { const [, , vw, vh] = vb.split(' ').map(Number); const img = await svgImg(inner, vb, vw * 2, vh * 2); const c = document.createElement('canvas'); c.width = vw * 2; c.height = vh * 2; c.getContext('2d').drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = add(new THREE.Mesh(new THREE.PlaneGeometry(h * vw / vh, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .05, toneMapped: false, side: THREE.DoubleSide }))); m.visible = false; m.userData.h = h; return m; }
const putS = (m, p, flip = false) => { const h = m.userData.h; m.position.set(p[0], p[1] + h / 2, p[2]); m.quaternion.copy(camera.quaternion); m.scale.set(flip ? -1 : 1, 1, 1); m.visible = true; };
sun.shadow.camera.far = 200; Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 90, bottom: -30 }); sun.position.set(-20, 30, 50); sun.target.position.set(0, 0, 35); add(sun.target);
let seed = CFG.seed; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ZS = CFG.streetFrom, ZE = CFG.streetTo;   // 街道範圍（z）
// ── 街道（兩種：萬華老街／西門町徒步區）──
const W_SIGNC = ['#d6402f', '#2f6db0', '#f2c94c', '#3fa596', '#ffffff', '#e86a9a', '#7a4ab0', '#f08a2a'];
const W_TILE = ['#e9e1d3', '#f3d9cf', '#d9e5d6', '#e6e0ec', '#efe6c8', '#d8dfe6'];
function facade(col, grills) { return tex(256, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let f = 0; f < 4; f++) { const y = 30 + f * 120; g.fillStyle = '#3b4650'; g.fillRect(40, y, 176, 70); if (grills) { g.strokeStyle = '#9aa3a8'; g.lineWidth = 3; for (let x = 40; x <= 216; x += 16) { g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y + 76); g.stroke(); } g.beginPath(); g.moveTo(36, y - 6); g.lineTo(220, y - 6); g.moveTo(36, y + 76); g.lineTo(220, y + 76); g.stroke(); }
    if (rnd() > .4) { g.fillStyle = '#5f8a3e'; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(60 + p * 36, y + 82, 10, 0, 7); g.fill(); } } } }); }
const shopT = (c, lit) => tex(256, 256, (g, w, h) => { g.fillStyle = '#2b2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, 50); g.fillStyle = lit; g.fillRect(20, 70, w - 40, h - 70); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) g.fillRect(30 + i * 34, 90 + (i % 2) * 30, 22, 60); });
const vSign = (txt, sc, x, y, z, w = .9, hh = 3.4) => { const T = tex(128, 512, (g, ww, h2) => { g.fillStyle = sc; g.fillRect(0, 0, ww, h2); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, ww - 12, h2 - 12); g.fillStyle = sc === '#ffffff' || sc === '#f2c94c' ? '#c22' : '#fff'; g.font = '900 96px PingFang TC'; g.textAlign = 'center'; [...txt].forEach((ch, q) => g.fillText(ch, ww / 2, h2 / 2 + 34 + (q - (txt.length - 1) / 2) * 112)); });
  return box(w, hh, .14, new THREE.MeshStandardMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .25 }), x, y, z); };
const STREET_W = CFG.style === 'ximen' ? 12 : 8;   // 兩邊樓面的距離（中心到樓面 = STREET_W/2 + 騎樓）
if (CFG.style === 'wanhua') {
  const ROAD = tex(256, 1024, (g, w, h) => { g.fillStyle = '#6f6d6a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.fillStyle = '#f2c94c'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y, 6, 64); g.fillStyle = '#e9e4da'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); });
  ROAD.wrapT = THREE.RepeatWrapping; ROAD.repeat.set(1, (ZE - ZS) / 11);
  const road = add(new THREE.Mesh(new THREE.PlaneGeometry(8, ZE - ZS), new THREE.MeshStandardMaterial({ map: ROAD, roughness: .95 }))); road.rotation.x = -Math.PI / 2; road.position.set(0, .012, (ZS + ZE) / 2); road.receiveShadow = true;
  for (let k = 0; k < 7; k++) box(.9, .02, 3.4, 0xf4f1ea, -3 + k * 1.0, .03, CFG.crossZ);
  [-1, 1].forEach(s => box(3.2, .16, ZE - ZS, 0xb7ab98, s * 5.6, .08, (ZS + ZE) / 2));
}
const SIGN_TXT = CFG.signs;
for (let s of (CFG.style === 'boulevard' ? [] : CFG.style === 'river' ? [1] : [-1, 1])) for (let z = ZS, i = 0; z < ZE; i++) {
  const w = 4.6 + rnd() * 1.6, hgt = 9 + Math.floor(rnd() * 4) * 3, cz = z + w / 2, col = CFG.style === 'ximen' ? ['#d8d4cc', '#c9ced6', '#e6dccb', '#cfd8d2', '#e2d2d8'][i % 5] : W_TILE[Math.floor(rnd() * W_TILE.length)];
  const fx = STREET_W / 2 + 3, ft = facade(col, CFG.style === 'wanhua');
  const body = sh(new THREE.Mesh(new THREE.BoxGeometry(8, hgt - 3.2, w), [0, 1, 2, 3, 4, 5].map(q => q === (s > 0 ? 1 : 0) ? new THREE.MeshStandardMaterial({ map: ft, roughness: .85 }) : new THREE.MeshStandardMaterial({ color: col }))));
  body.position.set(s * (fx + 4), 3.2 + (hgt - 3.2) / 2, cz); add(body);
  box(.2, 3.2, w - .4, new THREE.MeshStandardMaterial({ map: shopT(W_SIGNC[i % W_SIGNC.length], CFG.style === 'ximen' ? '#fff3d6' : '#ffe9b0'), roughness: .8 }), s * (fx + .1), 1.6, cz);
  box(.35, 3.2, .35, col, s * (fx - 1), 1.6, z + .2); box(1.2, .25, w, 0xd8d0c0, s * (fx - .5), 3.15, cz);
  if (CFG.style === 'wanhua' || CFG.style === 'river') { if (rnd() > .25) vSign(SIGN_TXT[(i * 3 + (s > 0 ? 5 : 0)) % SIGN_TXT.length], W_SIGNC[i % W_SIGNC.length], s * (fx - 1.4), 6.2 + rnd() * 2, z + 1 + rnd() * (w - 2));
    for (let f = 0; f < 3; f++) if (rnd() > .35) box(.5, .45, .8, 0xe6e6e0, s * (fx - .1), 4.6 + f * 3, cz + (rnd() - .5) * 2); }
  else { // 西門町：大看板＋LED 牆＋直立招牌
    const bc = W_SIGNC[(i + (s > 0 ? 3 : 0)) % W_SIGNC.length], txt = SIGN_TXT[(i * 2 + (s > 0 ? 7 : 0)) % SIGN_TXT.length];
    const BT = tex(512, 256, (g, ww, h2) => { const gr = g.createLinearGradient(0, 0, ww, h2); gr.addColorStop(0, bc); gr.addColorStop(1, W_SIGNC[(i + 5) % W_SIGNC.length]); g.fillStyle = gr; g.fillRect(0, 0, ww, h2); g.fillStyle = bc === '#ffffff' || bc === '#f2c94c' ? '#222' : '#fff'; g.font = '900 120px PingFang TC'; g.textAlign = 'center'; g.fillText(txt, ww / 2, 170); });
    const bb = box(.2, 2.6, w - .6, new THREE.MeshStandardMaterial({ map: BT, emissive: 0xffffff, emissiveMap: BT, emissiveIntensity: .35 }), s * (fx - .15), 5.4 + (i % 2) * 2.4, cz);
    if (rnd() > .3) vSign(SIGN_TXT[(i * 5 + 1) % SIGN_TXT.length], W_SIGNC[(i + 2) % W_SIGNC.length], s * (fx - 1.4), 9.5 + rnd() * 2, z + 1 + rnd() * (w - 2), 1.0, 3.6); }
  z += w + .05; }
// 萬華：機車＋電線；西門町：頭頂橫幅
const SC = [0x3a6fb0, 0xd9d4c8, 0xc23b2c, 0x2b2b2b, 0x8fb8a0, 0xf2c94c];
function scooter(x, z, c, flip) { const g = add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = flip ? Math.PI / 2 : -Math.PI / 2;
  const p = (w, h, d, col, px, py, pz) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col))); m.position.set(px, py, pz); g.add(m); };
  p(.4, .3, 1.1, c, 0, .4, 0); p(.36, .12, .6, 0x222222, 0, .62, -.15); p(.36, .5, .2, c, 0, .62, .48); p(.55, .04, .05, 0x333333, 0, .92, .52);
  [-.42, .46].forEach(zz => { const wh = sh(new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .1, 14), mat(0x1e1e1e))); wh.rotation.z = Math.PI / 2; wh.position.set(0, .19, zz); g.add(wh); }); return g; }
if (CFG.style === 'wanhua') {
  for (const s of [-1, 1]) for (let z = ZS + 2; z < ZE; z += .8) if (rnd() > .5 && Math.abs(z - CFG.crossZ) > 2.5 && Math.abs(z - CFG.catZ) > 1) scooter(s * 4.45, z, SC[Math.floor(rnd() * SC.length)], s > 0);
  for (let z = ZS + 6; z < ZE; z += 16) { const pts = []; for (let q = 0; q <= 12; q++) { const u = q / 12; pts.push([-7 + 14 * u, 10 - 1.0 * 4 * u * (1 - u), z]); } tube(pts, .02, 0x333333, 24); }
} else if (CFG.style === 'ximen') {
  const PT = tex(512, 1024, (g, w, h) => { g.fillStyle = '#c9c1b8'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = (x / 64 + y / 64) % 2 ? '#d8cfc4' : '#bdb3a8'; g.fillRect(x + 1, y + 1, 62, 62); } });
  PT.wrapT = THREE.RepeatWrapping; PT.repeat.set(1, (ZE - ZS) / 10);
  const pv = add(new THREE.Mesh(new THREE.PlaneGeometry(STREET_W + 6, ZE - ZS), new THREE.MeshStandardMaterial({ map: PT, roughness: .95 }))); pv.rotation.x = -Math.PI / 2; pv.position.set(0, .012, (ZS + ZE) / 2); pv.receiveShadow = true;
  for (let z = ZS + 8; z < ZE; z += 14) { const txt = CFG.banners[Math.floor(z / 14) % CFG.banners.length], c = W_SIGNC[Math.floor(z / 7) % W_SIGNC.length];
    const T = tex(1024, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c === '#ffffff' || c === '#f2c94c' ? '#222' : '#fff'; g.font = '900 84px PingFang TC'; g.textAlign = 'center'; g.fillText(txt, w / 2, 96); });
    box(STREET_W + 4, 1.0, .06, new THREE.MeshStandardMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .25 }), 0, 8.8, z); [-1, 1].forEach(s => cyl(.03, .03, 1.6, 0x333333, s * (STREET_W / 2 + 2), 9.6, z, 6)); }
}
// 街口站牌（捷運出口，出發點）
{ const T = tex(512, 256, (g, w, h) => { g.fillStyle = CFG.stationColor || '#1f5fa8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 96px PingFang TC'; g.textAlign = 'center'; g.fillText(CFG.station, w / 2, 130); g.font = '800 48px PingFang TC'; g.fillText(CFG.stationEn, w / 2, 210); });
  const sy0 = CFG.yAt ? CFG.yAt(CFG.stationZ) : 0; cyl(.08, .08, 3.4, 0x6a7178, CFG.stationX, 1.7 + sy0, CFG.stationZ, 8); const stn = box(1.8, .9, .1, new THREE.MeshStandardMaterial({ map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: .2 }), CFG.stationX, 3.3 + sy0, CFG.stationZ); stn.rotation.y = -.5; }
/*__STREET_EXTRA__*/
// ── 章魚貼片 ──
const AWC = document.createElement('canvas'); AWC.width = 700; AWC.height = 760; const AWT = new THREE.CanvasTexture(AWC); AWT.colorSpace = THREE.SRGBColorSpace;
const AW = add(new THREE.Mesh(new THREE.PlaneGeometry(700 / 760, 1), new THREE.MeshBasicMaterial({ map: AWT, transparent: true, alphaTest: .05, toneMapped: false })));
async function raster(inner, w, h) { const img = await svgImg(`<defs>${DEFS}</defs>${inner}`, `0 0 ${w} ${h}`, w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png'); }
const miniStamp = (gray, twist) => { let s = `<rect width="340" height="290" fill="${gray ? '#efe9dc' : CREAM}"/>`; for (let k = 0; k <= 17; k++) s += `<circle cx="${k * 20}" cy="0" r="7" fill="#d9ccb2"/><circle cx="${k * 20}" cy="290" r="7" fill="#d9ccb2"/>`; for (let k = 0; k <= 14; k++) s += `<circle cx="0" cy="${k * 290 / 14}" r="7" fill="#d9ccb2"/><circle cx="340" cy="${k * 290 / 14}" r="7" fill="#d9ccb2"/>`;
  return s + `<g transform="translate(20,20)"><clipPath id="m"><rect width="300" height="240"/></clipPath><g clip-path="url(#m)" ${gray ? 'filter="url(#gray)" opacity=".7"' : ''}>${ART[CFG.stamp]()}${twist ? CFG.stampTwist() : ''}</g><rect width="300" height="240" fill="none" stroke="${K}" stroke-width="4"/></g>`; };
const ST = { g: await raster(miniStamp(true), 340, 290), c: await raster(miniStamp(false, true), 340, 290) };
// ── 時間軸 ──
const B0 = 2, WALK_END = 72, STEPS = WALK_END - B0;
const awAt = b => { const u = cl((b - B0) / STEPS), uu = u < .92 ? u : .92 + (1 - Math.pow(1 - (u - .92) / .08, 2)) * .08; return V(lerp(CFG.x0, CFG.x1, ease(cl((u - .6) / .4))), 0, lerp(CFG.Z0, CFG.Z1, uu)); };
const SANS = 'PingFang TC, sans-serif', HUDC = '#8cf0ff', HUDB = 'rgba(8,30,70,.55)';
const t2 = (x, y, s, size, c = '#fff', a = 'middle', wt = 800, extra = '') => `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="${wt}" fill="${c}" text-anchor="${a}" ${extra}>${s}</text>`;
const prj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * VW, (1 - p.y) / 2 * VH, p.z]; };
const L = EN ? CFG.en : CFG.zh;
window.CAPS = L.caps.map(([a, b, x, y]) => [a * BEAT, b * BEAT, y ? `${x}${EN ? ' ' : ''}${y}` : x]);
const G = {};   // 給 STREET_EXTRA / FRAME_EXTRA 用的共用狀態
const EC = WIDE && CFG.endCamW ? CFG.endCamW : CFG.endCam, EL = WIDE && CFG.endLookW ? CFG.endLookW : CFG.endLook;
window.setFrame = async (t) => {
  const b = t / BEAT, walking = b >= B0 && b < WALK_END, k = Math.floor((b - B0) / 10), kb = b - B0 - 10 * k, inn = walking && kb < 4;
  const fill = !walking ? .3 : inn ? .3 + .7 * ease(kb / 4) : 1 - .7 * ease((kb - 4) / 6), step = walking ? Math.floor(inn ? kb : kb - 4) + 1 : 0;
  const a = awAt(b);
  const ay = CFG.yAt ? CFG.yAt(a.z) : 0, cy = CFG.yAt ? CFG.yAt(a.z + 6.4) : 0, follow = [a.x + .9, 1.7 + Math.max(ay, cy), a.z + 6.4], fLook = [a.x - .3, 1.55 + ay, a.z - 8], u = ease((b - 66) / 12);
  camera.position.set(lerp(follow[0], EC[0], u), lerp(follow[1], EC[1], u), lerp(follow[2], EC[2], u));
  camera.lookAt(lerp(fLook[0], EL[0], u), lerp(fLook[1], EL[1], u), lerp(fLook[2], EL[2], u)); camera.updateMatrixWorld();
  const bob = walking ? Math.abs(Math.sin(b * Math.PI)) * .06 : Math.sin(b * .8) * .015, h = 1.25, sway = walking ? Math.sin(b * Math.PI) * .05 : 0;
  const g = AWC.getContext('2d'), img = await svgImg(window.awaluz7({ view: b >= 76 ? 'front' : 'back', state: b >= 76 ? 'happy' : inn ? 'in' : walking ? 'out' : 'in', fill, pose: 'idle', f: b * 6, lively: walking ? 1.2 : .8 }), '-350 -330 700 760', 700, 760);
  g.clearRect(0, 0, 700, 760); g.drawImage(img, 0, 0); AWT.needsUpdate = true; AW.scale.set(h, h, 1); AW.position.set(a.x + sway, h / 2 + bob + ay, a.z); AW.quaternion.copy(camera.quaternion); AW.rotateZ(sway * .6);
  Object.assign(G, { b, a, ay, walking, inn, kb, fill });
  /*__FRAME3D__*/
  renderer.render(scene, camera);
  let o = '';
  /*__FRAME2D__*/
  // HUD：往 X・還有 N 步（進度條）＋右上郵票
  const left = Math.max(0, Math.ceil(WALK_END - Math.max(b, B0))), arrived = b >= WALK_END, prog = cl((b - B0) / STEPS);
  o += `<g transform="translate(0,${WIDE ? -66 : 0})"><rect x="36" y="118" width="${EN ? 640 : 560}" height="74" rx="37" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".5" stroke-width="2"/>${t2(70, 150, `📍 ${L.place}`, EN ? 24 : 28, '#fff', 'start')}${t2(EN ? 650 : 570, 150, arrived ? L.here : L.steps(left), EN ? 22 : 26, arrived ? '#7dff9a' : HUDC, 'end')}
    <rect x="70" y="166" width="${EN ? 580 : 500}" height="10" rx="5" fill="rgba(255,255,255,.15)"/><rect x="70" y="166" width="${(EN ? 580 : 500) * prog}" height="10" rx="5" fill="${arrived ? '#7dff9a' : HUDC}"/></g>`;
  const SB = 77, col = cl((b - SB) / .5), pop = b >= SB ? 1 + .35 * Math.exp(-(b - SB) * 3) : 1;
  o += `<g transform="translate(${WIDE ? 1790 : 918},${WIDE ? 112 : 170}) scale(${pop}) rotate(4)" style="filter:drop-shadow(3px 6px 6px rgba(0,0,0,.35))"><image href="${ST.g}" x="-90" y="-77" width="180" height="154"/><image href="${ST.c}" x="-90" y="-77" width="180" height="154" opacity="${col}"/>
    ${b >= SB ? `<g transform="rotate(-14,52,-42)" opacity="${.9 * cl((b - SB) / .15)}"><circle cx="52" cy="-42" r="30" fill="none" stroke="#6b3a6a" stroke-width="3"/>${t2(52, -44, 'TAIPEI', 9, '#6b3a6a', 'middle', 900)}${t2(52, -32, '2026.12', 8, '#6b3a6a')}</g>` : ''}</g>`;
  if (b >= SB - .6 && b < SB + 1.4) { const sb = b - (SB - .6), drop = sb < .6 ? -70 * (1 - ease(sb / .6)) : -60 * ease((sb - .6) / .8), op = cl(sb / .2) * cl((2 - sb) / .4);
    o += `<g opacity="${op}" transform="translate(${WIDE ? 1842 : 970},${(WIDE ? 50 : 108) + drop}) rotate(12)"><rect x="-16" y="-8" width="32" height="44" rx="8" fill="#c8553d" stroke="${K}" stroke-width="3"/><rect x="-25" y="34" width="50" height="13" rx="3" fill="#6b3a26" stroke="${K}" stroke-width="3"/><circle cx="0" cy="-15" r="13" fill="#e8b13a" stroke="${K}" stroke-width="3"/></g>`; }
  // 呼吸小提示（走路時）
  const pa = b < B0 ? cl(b) : b < WALK_END ? 1 : 1 - cl(b - WALK_END);
  if (pa > 0) { const y0 = 1420; o += `<g opacity="${pa}" transform="translate(${WIDE ? 420 : 0},${WIDE ? -490 : 0})"><rect x="290" y="${y0}" width="500" height="96" rx="48" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".5" stroke-width="2"/>${t2(360, y0 + 60, walking ? (inn ? L.IN : L.OUT) : L.IN, EN ? 28 : 34, inn || !walking ? '#7dd3ff' : '#ffb86b', 'middle', 900)}`;
    for (let i = 0; i < 10; i++) { const x = 430 + i * 30 + (i >= 4 ? 14 : 0), on = walking && (inn ? i < step : i < 4 + step), c = i < 4 ? '#7dd3ff' : '#ffb86b'; o += `<circle cx="${x}" cy="${y0 + 48}" r="${on && (inn ? i === step - 1 : i === 3 + step) ? 13 : 10}" fill="${on ? c : 'rgba(255,255,255,.12)'}" stroke="${c}" stroke-width="2"/>`; }
    o += '</g>'; }
  for (const [a0, a1, c1, c2] of L.caps) { const op = win(b, a0, a1, .5, .5); if (op <= 0) continue; o += `<g opacity="${op}" transform="translate(${WIDE ? 420 : 0},${WIDE ? -170 : 0})"><rect x="120" y="270" width="840" height="${c2 ? 150 : 100}" rx="30" fill="rgba(255,255,255,.9)"/>${t2(540, c2 ? 336 : 338, c1, EN ? 40 : 46, '#2b2150', 'middle', 900)}${c2 ? t2(540, 394, c2, EN ? 30 : 34, '#b8312a', 'middle', 900) : ''}</g>`; }
  const fade = Math.max(1 - cl(b / .6), cl((b - 88.6) / 1.4));
  o += `<rect width="${VW}" height="${VH}" fill="#000" opacity="${fade}"/>`;
  document.getElementById('ov').innerHTML = o;
};
await window.setFrame(+(Q.get('shot') || 0));
window.ready = true;
</script></body></html>
