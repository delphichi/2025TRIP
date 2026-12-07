<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>章魚漫遊・台北 01 龍山寺 Short（影片）</title>
<!-- 這個檔是範本：python3 build_longshan_video.py 會把 longshan25d.html 的 3D 場景塞進 /*__SCENE__*/、廟貓塞進 /*__CAT__*/，輸出 longshan_video.html。改場景改 longshan25d.html，改動畫改這裡。
     ?lang=zh|en；window.TOTAL、window.setFrame(t)、window.CAPS。92 BPM 一步一拍：開場 2 拍＋7 口（每口 10 拍＝吸 4 吐 6）＋結尾 18 拍＝90 拍≈58.7 秒。 -->
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}canvas,svg{display:block;position:absolute;left:0;top:0}</style>
<script src="../品牌/角色標準/awaluz7.js"></script>
<script src="taipei_stamps.js"></script>
</head><body>
<svg id="ov" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:2"></svg>
<script type="module">
import * as THREE from '../park/vendor/three.module.js';
const VW = 1080, VH = 1920, Q = new URLSearchParams(location.search), EN = Q.get('lang') === 'en';
const BPM = 92, BEAT = 60 / BPM, TB = 90; window.TOTAL = TB * BEAT;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(VW, VH); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, VW / VH, 0.05, 400);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o });
const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const add = (m, p) => { (p || scene).add(m); return m; };
const box = (w, h, d, c, x, y, z) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const cyl = (rt, rb, h, c, x, y, z, seg = 16) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : mat(c))); m.position.set(x, y, z); return add(m); };
const tube = (pts, r, c, seg = 64) => add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 8, false), typeof c === 'object' ? c : mat(c, { flatShading: false }))));
/*__SCENE__*/
/*__CAT__*/
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => (u = cl(u), u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2), lerp = (a, b, u) => a + (b - a) * u;
const win = (t, a, b, fi = .4, fo = .4) => cl((t - a) / fi) * cl((b - t) / fo);
// ── 2D 貼片：章魚每格重畫到同一張畫布；廟貓三種姿勢先畫好 ──
const svgImg = (inner, vb, w, h) => new Promise(res => { const img = new Image(); img.onload = () => res(img); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`); });
const AWC = document.createElement('canvas'); AWC.width = 700; AWC.height = 760; const AWT = new THREE.CanvasTexture(AWC); AWT.colorSpace = THREE.SRGBColorSpace;
const AW = add(new THREE.Mesh(new THREE.PlaneGeometry(700 / 760, 1), new THREE.MeshBasicMaterial({ map: AWT, transparent: true, alphaTest: .05, toneMapped: false })));
async function catMesh(pose, back, vb, h) { const [, , vw, vh] = vb.split(' ').map(Number); const img = await svgImg(cat(pose, back), vb, vw * 2, vh * 2); const c = document.createElement('canvas'); c.width = vw * 2; c.height = vh * 2; c.getContext('2d').drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = add(new THREE.Mesh(new THREE.PlaneGeometry(h * vw / vh, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .05, toneMapped: false }))); m.visible = false; return m; }
const CAT_LOAF = await catMesh('loaf', false, '-350 -40 700 330', .55), CAT_BACK = await catMesh('sit', true, '-260 -230 520 680', .85), CAT_FRONT = await catMesh('sit', false, '-260 -230 520 680', .85);
const place = (m, p, h, sy = 1) => { m.scale.set(1, sy, 1); m.position.set(p[0], p[1] + h * sy / 2, p[2]); m.quaternion.copy(camera.quaternion); };
// 郵票（灰／彩／彩＋貓）先點陣化
async function raster(inner, w, h) { const img = await svgImg(`<defs>${DEFS}</defs>${inner}`, `0 0 ${w} ${h}`, w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png'); }
function stampSVG(gray, withCat) {
  let s = `<rect width="540" height="460" fill="${gray ? '#efe9dc' : CREAM}"/>`;
  for (let k = 0; k <= 27; k++) s += `<circle cx="${k * 20}" cy="0" r="9" fill="#e7dcc4"/><circle cx="${k * 20}" cy="460" r="9" fill="#e7dcc4"/>`;
  for (let k = 0; k <= 23; k++) s += `<circle cx="0" cy="${k * 20}" r="9" fill="#e7dcc4"/><circle cx="540" cy="${k * 20}" r="9" fill="#e7dcc4"/>`;
  s += `<g transform="translate(30,30) scale(1.6)"><clipPath id="sc"><rect width="300" height="240"/></clipPath><g clip-path="url(#sc)" ${gray ? 'filter="url(#gray)" opacity=".7"' : ''}>${ART[0]()}${withCat ? `<g transform="translate(232,196) scale(.11)">${cat('sit')}</g>` : ''}</g><rect width="300" height="240" fill="none" stroke="${K}" stroke-width="3"/></g>`;
  s += txt(40, 446, '01', 28, gray ? '#9a9286' : '#b8312a', 'start', 900) + txt(500, 446, EN ? 'Longshan' : '龍山寺', 28, gray ? '#9a9286' : K, 'end', 800);
  return s;
}
const STAMP = { g: await raster(stampSVG(true, false), 540, 460), c: await raster(stampSVG(false, false), 540, 460), k: await raster(stampSVG(false, true), 540, 460) };
// ── 時間軸（拍）──
const B0 = 2, breathStart = k => B0 + 10 * k;                 // 第 k 口（0..6）
const LIT_AT = [0, 1, 2, 3, 4, 5].map(k => breathStart(k) + 9.6).concat([breathStart(6) + 9.6, breathStart(6) + 9.6]);
const TXT = EN ? {
  place: '01 Longshan Temple · Morning', lant: 'LANTERNS', bell: 'BELL', left: n => `${n} breath${n === 1 ? '' : 's'} left`, rang: 'Bell rang · stamped ✓', IN: 'IN', OUT: 'OUT', pin: n => `Breathe in · step ${n}`, pout: n => `Breathe out · step ${n}`,
  caps: [[0, 6, 'At Longshan Temple,', 'every breath out lights a lantern'], [6, 14, 'Light all 8 before the morning bell', 'and the stamp is yours'], [22, 32, 'The temple cat is breathing too…', 'breathe out together = double light'],
    [40, 50, 'Walk with me:', 'in for 4 steps, out for 6'], [62, 66, '2 lanterns to go,', 'only one breath left'], [66, 72, 'Breathe out together—', ''], [72, 77, 'The morning bell rings', ''], [78, 84, 'Thank you', 'for breathing with me'], [84, 90, 'Next stop:', 'Ximen Red House']]
} : {
  place: '01 龍山寺・早晨', lant: '燈籠', bell: '晨鐘', left: n => `還剩 ${n} 口`, rang: '鐘響了 · 郵戳 ✓', IN: '吸', OUT: '吐', pin: n => `吸氣・第 ${n} 步`, pout: n => `吐氣・第 ${n} 步`,
  caps: [[0, 6, '在龍山寺，', '每吐一口氣，就亮一盞燈籠'], [6, 14, '晨鐘響之前亮滿 8 盞，', '郵戳才會蓋下來'], [22, 32, '廟貓也在呼吸……', '一起吐氣，燈會亮兩倍'],
    [40, 50, '跟著走：', '吸 4 步，吐 6 步'], [62, 66, '還差 2 盞，', '只剩最後一口氣'], [66, 72, '一起吐——', ''], [72, 77, '晨鐘響了', ''], [78, 84, '謝謝你，', '陪我一起呼吸'], [84, 90, '下一站：', '西門紅樓']]
};
window.CAPS = TXT.caps.map(([a, b, x, y]) => [a * BEAT, b * BEAT, y ? `${x}${EN ? ' ' : ''}${y}` : x]);
// 鏡頭：A 斜角看燕尾脊／B 看鐘樓／C 天公爐＋廟貓／D 正面全景／E 主觀抬頭看屋脊／F 台基前正面
const CAM = { A: [[6.5, 1.6, 21], [3.4, 4.6, 0]], B: [[2.2, 1.6, 19.5], [-2.6, 3.9, 3]], C: [[.6, 3.0, 15.6], [-2.4, 1.3, 8.2]], D: [[0, 1.6, 22], [0, 4.4, 0]], E: [[0, 1.4, 9.5], [0, 6.6, 0]], F: [[0, 1.2, 11], [0, 2.2, 0]] };
function shot(b) {   // 回傳 [cam, look, aw 位置, aw 高, aw 視角, 廟貓狀態]
  const mix = (P, Qq, u) => P.map((v, i) => v.map((x, j) => lerp(x, Qq[i][j], u)));
  const drift = (c, dz, u) => [[c[0][0], c[0][1], c[0][2] - dz * u], c[1]];
  if (b < 12) return [drift(CAM.A, 1.5, b / 12), [1.0, .6, 3.75], 1.8, 'back', 'loaf'];
  if (b < 22) { const u = ease((b - 12) / 3); return [mix(CAM.A, CAM.B, u), [lerp(1.0, -.6, u), .6, 3.75], 1.8, 'back', 'loaf']; }
  if (b < 32) return [drift(CAM.C, .8, (b - 22) / 10), [-1.05, 0, 9.2], 1.0, 'front', 'loaf'];
  if (b < 62) return [drift(CAM.D, 4, (b - 32) / 30), [-.3, .6, 3.75], 1.7, 'back', 'loaf'];
  if (b < 66) return [drift(CAM.E, .4, (b - 62) / 4), null, 0, 'back', 'loaf'];
  if (b < 72) return [drift(CAM.F, .8, (b - 66) / 6), [-.6, .6, 3.75], 1.3, 'back', 'walk'];
  return [drift([[0, 1.2, 10.2], CAM.F[1]], -.6, ease((b - 72) / 18)), [-.6, .6, 3.75], 1.3, 'front', b < 73 ? 'back' : 'front'];
}
const SANS = 'PingFang TC, sans-serif', HUDC = '#8cf0ff', HUDB = 'rgba(8,30,70,.62)';
const t2 = (x, y, s, size, c = '#fff', a = 'middle', wt = 800, extra = '') => `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="${wt}" fill="${c}" text-anchor="${a}" ${extra}>${s}</text>`;
const prj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * VW, (1 - p.y) / 2 * VH, p.z]; };
const DEFS2 = `<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffe04a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
  <radialGradient id="sunr" cx=".5" cy="0"><stop offset="0" stop-color="#fff2c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></radialGradient></defs>`;
window.setFrame = async (t) => {
  const b = t / BEAT;
  // 呼吸狀態
  const k = Math.floor((b - B0) / 10), kb = b - B0 - 10 * k, breathing = b >= B0 && k < 7;
  const inn = breathing && kb < 4, step = breathing ? Math.floor(inn ? kb : kb - 4) + 1 : 0;
  const fill = !breathing ? .3 : inn ? .3 + .7 * ease(kb / 4) : 1 - .7 * ease((kb - 4) / 6);
  const lit = LIT_AT.filter(x => b >= x).length, done = Math.max(0, Math.min(7, Math.floor((b - B0) / 10))), left = 7 - done;
  // 鏡頭＋角色
  const [[cp, lk], awp, awh, view, catSt] = shot(b);
  camera.position.set(...cp); camera.lookAt(...lk); camera.updateMatrixWorld();
  if (awp) { const bob = breathing ? Math.abs(Math.sin(b * Math.PI)) * .04 : Math.sin(b * .8) * .015;
    const g = AWC.getContext('2d'), img = await svgImg(window.awaluz7({ view, state: b >= 72 ? 'happy' : inn ? 'in' : breathing ? 'out' : 'in', fill, pose: 'idle', f: b * 6, lively: .8, flip: view === 'front' && b < 32 }), '-350 -330 700 760', 700, 760);
    g.clearRect(0, 0, 700, 760); g.drawImage(img, 0, 0); AWT.needsUpdate = true; AW.visible = true; AW.scale.set(awh, awh, 1); AW.position.set(awp[0], awp[1] + awh / 2 + bob, awp[2]); AW.quaternion.copy(camera.quaternion);
  } else AW.visible = false;
  [CAT_LOAF, CAT_BACK, CAT_FRONT].forEach(m => m.visible = false);
  if (catSt === 'loaf') place(CAT_LOAF, [-1.5, .45, 8.0], .55, 1 + .06 * (fill - .3)), CAT_LOAF.visible = true;   // 肚子跟著一起一伏
  else if (catSt === 'walk') { const u = ease((b - 66) / 1.6); place(CAT_BACK, [lerp(3.2, .55, u), .6 + (u < 1 ? Math.abs(Math.sin(b * 6)) * .05 : 0), 3.75], .85); CAT_BACK.visible = true; }
  else if (catSt === 'back') { place(CAT_BACK, [.55, .6, 3.75], .85); CAT_BACK.visible = true; }
  else { place(CAT_FRONT, [.6, .6, 3.75], .85); CAT_FRONT.visible = true; }
  // 燈籠
  LMAT.forEach((m, i) => { const u = cl((b - LIT_AT[i]) / .5); m.color.setHex(u > 0 ? 0xff4a2a : 0x7a2a22); m.emissiveIntensity = 1.6 * u * (1 + .06 * Math.sin(b * 3 + i)); });
  renderer.render(scene, camera);
  // ── 疊層 ──
  let o = DEFS2;
  LANT.forEach((v, i) => { const u = cl((b - LIT_AT[i]) / .5); if (u <= 0) return; const [x, y, z] = prj(v); if (z > 1) return; const d = camera.position.distanceTo(v), pop = 1 + .5 * Math.exp(-(b - LIT_AT[i]) * 2.5), big = b >= 71 && b < 76 ? 1.5 : 1;
    o += `<circle cx="${x}" cy="${y}" r="${1400 / d * u * pop * big * (1 + .04 * Math.sin(b * 4 + i))}" fill="url(#lg)"/>`; });
  if (b > 72) o += `<rect width="1080" height="900" fill="url(#sunr)" opacity="${ease((b - 72) / 4)}"/>`;
  { const [x, y, z] = prj(V(-3.6, 2.2, 8.6)); if (z < 1 && x > -150 && x < 1230 && !(b >= 62 && b < 66)) { const [ax] = awp ? prj(V(awp[0], 1, awp[2])) : [x]; const dir = Math.sign(ax - x) || 1, pull = inn ? 90 * ease(kb / 4) : 0, ph = b * .9;
    for (let j = 0; j < 3; j++) { const w = 26 + j * 12, sw = Math.sin(ph + j * 1.7) * 18; o += `<path d="M${x - 16 + j * 16},${y} c${-w + sw},-80 ${w + sw + dir * pull * .5},-160 ${dir * pull * .4 + sw},-240 s${-w + dir * pull * .3},-150 ${dir * pull + sw * 1.5},-260" stroke="#fff" stroke-width="${9 - j * 2}" fill="none" stroke-linecap="round" opacity="${.5 - j * .12}"/>`; } } }
  // 晨鐘：一圈一圈的聲波
  if (b >= 72 && b < 78) for (let j = 0; j < 3; j++) { const u = cl((b - 72 - j * .6) / 3); if (u > 0 && u < 1) o += `<circle cx="540" cy="760" r="${80 + 700 * u}" fill="none" stroke="#fff6d0" stroke-width="${10 * (1 - u)}" opacity="${.7 * (1 - u)}"/>`; }
  // HUD
  o += `<g><rect x="36" y="118" width="${EN ? 500 : 380}" height="54" rx="27" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".6" stroke-width="2"/><circle cx="66" cy="145" r="8" fill="${inn ? '#7dd3ff' : breathing ? '#ffb86b' : '#7dff9a'}"/>${t2(84, 156, TXT.place, EN ? 24 : 28, '#fff', 'start')}</g>`;
  const hx = EN ? 556 : 560, hw = 1044 - hx;
  o += `<g><rect x="${hx}" y="118" width="${hw}" height="54" rx="27" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".6" stroke-width="2"/>${t2(hx + 24, 156, TXT.lant, EN ? 18 : 24, 'rgba(255,255,255,.8)', 'start')}`;
  for (let i = 0; i < 8; i++) { const on = i < lit, pop = on ? 1 + .4 * Math.exp(-(b - LIT_AT[i]) * 3) : 1; o += `<ellipse cx="${EN ? 700 + i * 30 : 668 + i * 33}" cy="145" rx="${11 * pop}" ry="${14 * pop}" fill="${on ? '#ff6a3a' : 'rgba(255,255,255,.1)'}" stroke="${on ? '#ffd77a' : 'rgba(140,240,255,.5)'}" stroke-width="2"/>`; }
  o += t2(1022, 157, `${lit}/8`, 28, '#ffd77a', 'end', 900) + '</g>';
  const rang = b >= 72;
  o += `<g><rect x="${hx}" y="182" width="${hw}" height="46" rx="23" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".6" stroke-width="2"/>${t2(hx + 24, 214, TXT.bell, EN ? 18 : 22, 'rgba(255,255,255,.8)', 'start')}`;
  for (let i = 0; i < 7; i++) o += `<circle cx="${(EN ? 640 : 664) + i * 26}" cy="205" r="9" fill="${i < left && !rang ? (left === 1 ? '#ffb86b' : HUDC) : 'rgba(255,255,255,.12)'}"/>`;
  o += t2(1022, 214, rang ? TXT.rang : TXT.left(left), EN ? 18 : 22, rang ? '#7dff9a' : left === 1 ? '#ffb86b' : HUDC, 'end', 800) + '</g>';
  // 呼吸面板
  const pa = b < B0 ? cl(b / 1) : b < 72 ? 1 : 1 - cl((b - 72) / 1);
  if (pa > 0) { const y0 = 1370, ph = breathing ? (inn ? 'in' : 'out') : 'in', st = breathing ? step : 0, gauge = breathing ? (inn ? kb / 4 : 1 - (kb - 4) / 6) : 0;
    o += `<g opacity="${pa}"><rect x="140" y="${y0}" width="800" height="160" rx="44" fill="${HUDB}" stroke="${HUDC}" stroke-opacity=".7" stroke-width="3"/>`;
    [['in', 236, TXT.IN, '#7dd3ff'], ['out', 844, TXT.OUT, '#ffb86b']].forEach(([kk, x, l, c]) => { const on = breathing && ph === kk; o += `<circle cx="${x}" cy="${y0 + 80}" r="${on ? 56 : 48}" fill="${on ? c : 'rgba(255,255,255,.08)'}" stroke="${c}" stroke-width="4"/>${t2(x, y0 + 80 + (EN ? 10 : 13), l, EN ? 30 : 36, on ? '#1c2540' : c, 'middle', 900)}`; });
    for (let i = 0; i < 10; i++) { const x = 340 + i * 40 + (i >= 4 ? 20 : 0), litd = ph === 'in' ? i < st : i < 4 + st, col = i < 4 ? '#7dd3ff' : '#ffb86b', cur = (ph === 'in' ? i === st - 1 : i === 3 + st); o += `<circle cx="${x}" cy="${y0 + 58}" r="${cur ? 15 : 12}" fill="${litd ? col : 'rgba(255,255,255,.12)'}" stroke="${col}" stroke-width="2"/>`; }
    o += `<rect x="330" y="${y0 + 94}" width="420" height="14" rx="7" fill="rgba(255,255,255,.12)"/><rect x="330" y="${y0 + 94}" width="${420 * gauge}" height="14" rx="7" fill="${ph === 'in' ? '#7dd3ff' : '#ffb86b'}"/>`;
    o += t2(540, y0 + 140, breathing ? (inn ? TXT.pin(st) : TXT.pout(st)) : '', 26, '#fff') + '</g>'; }
  // 字幕
  for (const [a, e, c1, c2] of TXT.caps) { const op = win(b, a, e, .4, .4); if (op <= 0) continue; const cy0 = 250, big = a === 66;
    o += `<g opacity="${op}"><rect x="90" y="${cy0}" width="900" height="${c2 ? 160 : 110}" rx="30" fill="rgba(255,255,255,.93)"/>${t2(540, cy0 + (c2 ? 66 : 76), c1, big ? 60 : EN ? 42 : 48, '#2b2150', 'middle', 900)}${c2 ? t2(540, cy0 + 130, c2, EN ? 34 : 38, '#b8312a', 'middle', 900) : ''}</g>`; }
  // 郵票：74 落下（灰）→ 76.3 印章壓下 → 77 蓋上、變彩 → 78 郵票裡跳出廟貓
  if (b >= 74) { const u = ease((b - 74) / 1.4), y = lerp(-520, 440, u), col = cl((b - 77) / .5), kitty = b >= 78, out = cl((b - 88.5) / 1.5);
    o += `<g opacity="${1 - out}" transform="translate(324,${y}) scale(.8) rotate(-3,270,230)" style="filter:drop-shadow(6px 12px 10px rgba(0,0,0,.35))"><image href="${STAMP.g}" width="540" height="460"/><image href="${kitty ? STAMP.k : STAMP.c}" width="540" height="460" opacity="${col}"/>`;
    if (kitty) { const p = 1 + .5 * Math.exp(-(b - 78) * 4) * Math.cos((b - 78) * 9); o += `<g transform="translate(437,371) scale(${p}) translate(-437,-371)"><circle cx="437" cy="371" r="${60 * Math.exp(-(b - 78) * 2)}" fill="#ffe04a" opacity=".5"/></g>`; }
    if (b >= 77) o += `<g transform="rotate(-14,440,90)" opacity="${.9 * cl((b - 77) / .15)}"><g transform="translate(440,90) scale(${1 + .4 * (1 - cl((b - 77) / .3))}) translate(-440,-90)"><circle cx="440" cy="90" r="80" fill="none" stroke="#6b3a6a" stroke-width="6"/>${t2(440, 82, 'TAIPEI', 26, '#6b3a6a', 'middle', 900)}${t2(440, 116, '2026.12', 22, '#6b3a6a', 'middle', 800)}</g></g>`;
    const sb = b - 76.3; if (sb > 0 && sb < 2) { const drop = sb < .7 ? -120 * (1 - ease(sb / .7)) : -100 * ease((sb - .7) / 1.1), op = cl(sb / .2) * cl((2 - sb) / .4);
      o += `<g opacity="${op}" transform="translate(450,${-10 + drop}) rotate(12)"><rect x="-30" y="-14" width="60" height="80" rx="14" fill="#c8553d" stroke="${K}" stroke-width="4"/><rect x="-46" y="64" width="92" height="24" rx="5" fill="#6b3a26" stroke="${K}" stroke-width="4"/><circle cx="0" cy="-26" r="24" fill="#e8b13a" stroke="${K}" stroke-width="4"/></g>`; }
    if (b >= 77 && b < 78) for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, r0 = 100 + 60 * cl((b - 77) / .6); o += `<path d="M${440 + Math.cos(a) * r0},${90 + Math.sin(a) * r0} l${Math.cos(a) * 26},${Math.sin(a) * 26}" stroke="#ffd77a" stroke-width="8" stroke-linecap="round" opacity="${1 - cl((b - 77) / 1)}"/>`; }
    o += '</g>'; }
  const fade = Math.max(1 - cl(b / .6), cl((b - 88.6) / 1.4));
  o += `<rect width="1080" height="1920" fill="#000" opacity="${fade}"/>`;
  document.getElementById('ov').innerHTML = o;
};
await window.setFrame(0);
window.ready = true;
</script></body></html>
