/* ── 子彈時間：Awaluz7 翻身跳下 iPhone Duo（15 秒，綁 4-4-6 呼吸）──
   畫面只有兩個物件：Awaluz7＋iPhone Duo（2026-10-26 用戶：物件太多會分散注意力）
   0–4 吸：站在立著的摺疊機頂端 → 蹲、起跳、開始翻身
   4–8 停：倒立凍在空中，鏡頭繞完整 360°
   8–14 吐：時間恢復，慢慢翻完、落地；14–15 停在落地畫面
   用法：bt.html?ar=16x9|9x16&t=秒；&render=1 整段輸出 */
const BT_END = 15, H0 = 4, H1 = 8;

const STAGE = new THREE.Group(); scene.add(STAGE);
seaFloor(STAGE, -3.2, false);
/* 聚光：地上一圈柔光，像照片裡站在光圈中央 */
{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(220,245,255,0.35)'); g.addColorStop(1, 'rgba(220,245,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const tx = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-1.6, -3.19, 0.3); STAGE.add(m); }
const spot = new THREE.SpotLight(0xffffff, 60, 30, 0.5, 0.6); spot.position.set(-1, 9, 3); spot.target.position.set(-1.5, -3, 0); STAGE.add(spot, spot.target);
/* 平板螢幕＝FeelFul 廣告：整面 1200×800 畫好，左右兩片螢幕各貼一半（左：徽章、右：品牌字）*/
const adLogo = new Image(); adLogo.src = '../../品牌/logo-simple-color-whitevisor.svg'; await new Promise(r => { adLogo.onload = r; adLogo.onerror = r; });
const AD = document.createElement('canvas'); AD.width = 1200; AD.height = 800;
{ const x = AD.getContext('2d'); const g = x.createLinearGradient(0, 0, 1200, 800); g.addColorStop(0, '#1d1446'); g.addColorStop(1, '#120c30'); x.fillStyle = g; x.fillRect(0, 0, 1200, 800);
  for (let i = 0; i < 18; i++) { const px = hash(i) * 1200, py = hash(i + 30) * 800, r = 4 + hash(i + 60) * 14; x.fillStyle = `rgba(190,170,255,${0.15 + 0.2 * hash(i + 9)})`; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
  if (adLogo.width) x.drawImage(adLogo, 300 - 230, 400 - 230, 460, 460);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 150px "Avenir Next", "Montserrat", sans-serif'; const tg = x.createLinearGradient(660, 0, 1140, 0); tg.addColorStop(0, '#ff8cc8'); tg.addColorStop(1, '#9b6bff'); x.fillStyle = tg; x.fillText('FeelFul', 900, 330);
  x.font = '800 54px "PingFang TC", sans-serif'; x.fillStyle = '#fff3fb'; x.fillText('深呼吸，用遊戲學習', 900, 470);
  x.font = '700 30px "Avenir Next", sans-serif'; x.fillStyle = 'rgba(200,185,255,0.9)'; x.fillText('BREATHE IN · DREAM OUT', 900, 560); }
const adHalf = (k) => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; c.getContext('2d').drawImage(AD, k * 600, 0, 600, 800, 0, 0, 600, 800); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t }); };

/* ── iPhone Duo（這支片專用）：攤開＝一台 iPad mini ──
   兩半各 1.0×1.3，只有「外側」兩角是圓角、轉軸那側是直角 → 攤開拼成一個完整圓角長方形（不會變兩個 D）
   B＝左半（固定，x -1..0）；A＝右半，繞 x=0 的轉軸往前翻：闔起時蓋在 B 前面、螢幕朝內，A 的背面有雙鏡頭 */
const DW = 1.0, DH = 1.3, DT = 0.035, DR = 0.13, BZ = 0.03;
function halfShape(w, h, rOut, outerLeft, inset = 0) {
  const s = new THREE.Shape(), x0 = outerLeft ? -w : 0, x1 = outerLeft ? 0 : w, r = rOut, q = 0.004;
  const [rl, rr] = outerLeft ? [r, q] : [q, r];
  const X0 = x0 + (outerLeft ? inset : 0), X1 = x1 - (outerLeft ? 0 : inset), Y0 = inset, Y1 = h - inset;
  const RL = Math.max(q, rl - inset), RR = Math.max(q, rr - inset);
  s.moveTo(X0 + RL, Y0); s.lineTo(X1 - RR, Y0); s.quadraticCurveTo(X1, Y0, X1, Y0 + RR); s.lineTo(X1, Y1 - RR); s.quadraticCurveTo(X1, Y1, X1 - RR, Y1);
  s.lineTo(X0 + RL, Y1); s.quadraticCurveTo(X0, Y1, X0, Y1 - RL); s.lineTo(X0, Y0 + RL); s.quadraticCurveTo(X0, Y0, X0 + RL, Y0); return s;
}
function planeUV(g) { g.computeBoundingBox(); const bb = g.boundingBox, uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)); return g; }
const dBack = new THREE.MeshPhysicalMaterial({ color: 0xb8a2f2, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
const dBezel = new THREE.MeshStandardMaterial({ color: 0x0b0b12, roughness: 0.2 });
const dOff = new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.15, metalness: 0.3 });
function duoHalf(outerLeft, adM) {
  const g = new THREE.Group();
  const body = new THREE.ExtrudeGeometry(halfShape(DW, DH, DR, outerLeft), { depth: DT - 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 16 });
  body.translate(0, 0, -DT + 0.006); g.add(new THREE.Mesh(body, [dBack, pMetal]));
  const bez = new THREE.Mesh(new THREE.ShapeGeometry(halfShape(DW, DH, DR, outerLeft, 0.012), 16), dBezel); bez.position.z = 0.0012; g.add(bez);
  const scr = new THREE.Mesh(planeUV(new THREE.ShapeGeometry(halfShape(DW, DH, DR, outerLeft, BZ), 16)), dOff); scr.position.z = 0.0024; g.add(scr);
  g.userData.scr = scr; g.userData.ad = adM; return g;
}
const DUO = new THREE.Group(); DUO.scale.setScalar(3); DUO.position.set(1.5, -3.2, 0); STAGE.add(DUO);
const DB = duoHalf(true, adHalf(0)); DUO.add(DB);
const DA_PIV = new THREE.Group(); DUO.add(DA_PIV); const DA = duoHalf(false, adHalf(1)); DA_PIV.add(DA);
/* 雙鏡頭：放在 A 的背面靠外側上方 → 闔起時在正面左上角 */
{ const bump = rbox(0.62, 0.3, 0.04, pBump, 0.02); bump.position.set(0.6, DH - 0.24, -DT - 0.012); DA.add(bump);
  for (const x of [0.45, 0.72]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 32), pLens); l.rotation.x = Math.PI / 2; l.position.set(x, DH - 0.24, -DT - 0.04); DA.add(l); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.015, 10, 32), pMetal); rg.position.set(x, DH - 0.24, -DT - 0.06); DA.add(rg); } }
/* 翻開程度 0 闔起 → 1 攤平成平板：起跳開始翻、子彈時間幾乎停住、落下時翻完 */
function duoOpen(t) { return t < 3.0 ? 0 : t < H0 ? 0.3 * eseg(t, 3.0, H0) : t < H1 ? 0.3 + 0.06 * seg(t, H0, H1) : lerp(0.36, 1, eseg(t, H1, 12.0)); }
/* 往前翻：-π（蓋在 B 前面）→ 0（攤平）；中途 A 會轉到鏡頭這側，離落地點遠 */
function setDuo(t) { const k = duoOpen(t); DA_PIV.rotation.y = -Math.PI * (1 - k); const on = k > 0.25; [DB, DA].forEach(h => { h.userData.scr.material = on ? h.userData.ad : dOff; }); }
const DUO_TOP = -3.2 + DH * 3;
STAGE.add(AWA); AWA.visible = false;

/* Awaluz7 路徑：頂端 → 頂點（倒立凍住）→ 左邊海床 */
const A_S = 0.55, START = V(0.4, DUO_TOP + 0.5, 0), APEX = V(-1.0, 3.2, 0.2), LAND = V(-3.6, -3.2 + 0.9 * A_S, 0.5);
function awaPose(t) {
  if (t < 2.4) return { p: START.clone().add(V(0, Math.sin(t * 3) * 0.04, 0)), rz: 0, sy: 1, pose: 'idle' };
  if (t < 3.0) { const u = eseg(t, 2.4, 3.0); return { p: START.clone().add(V(0, -0.12 * u, 0)), rz: 0, sy: 1 - 0.22 * u, pose: 'kick' }; }
  if (t < H0) { const u = seg(t, 3.0, H0); const p = START.clone().lerp(APEX, ease(u)); p.y += Math.sin(Math.PI * u) * 0.6 * (1 - u); return { p, rz: Math.PI * 0.92 * ease(u), sy: 1 + 0.08 * Math.sin(Math.PI * u), pose: 'idle' }; }
  if (t < H1) { const u = seg(t, H0, H1); return { p: APEX.clone().add(V(-0.05 * u, 0.03 * u, 0)), rz: Math.PI * (0.92 + 0.05 * u), sy: 1, pose: 'idle' }; }
  if (t >= 12.2) { const v = seg(t, 12.2, 12.6); return { p: LAND.clone(), rz: 0, sy: 1 - 0.18 * Math.sin(Math.PI * v), pose: 'land' }; }
  /* 先往左飄離手機、再往下落：離手機邊緣最近約 2（觸手半徑約 1），不穿模 */
  const u = seg(t, H1, 12.2), xe = 1 - Math.pow(1 - u, 3), ye = Math.pow(u, 1.8);
  const p = V(lerp(APEX.x, LAND.x, xe), lerp(APEX.y, LAND.y, ye) + Math.sin(Math.PI * u) * 0.4, lerp(APEX.z, LAND.z, u));
  return { p, rz: lerp(Math.PI * 0.97, Math.PI * 2, ease(u)), sy: 1, pose: 'idle' };
}

function camAng(t) { return t < H0 ? lerp(-0.25, 0, eseg(t, 2.4, H0)) : t < H1 ? Math.PI * 2 * eseg(t, H0, H1) : 0; }

function frameBT(t) {
  scene.background = BG.under; scene.fog = FOG; FOG.density = 0.02;
  for (const g of Object.values(SETS)) g.visible = false;

  setDuo(t);
  const A = awaPose(t); AWA.userData.set(A.pose); AWA.visible = true;
  AWA.position.copy(A.p); AWA.rotation.set(0, 0, A.rz); AWA.scale.set(A_S, A_S * A.sy, A_S);

  /* 前 4 秒正面跟拍；停住時繞 360° 並微微升降；吐氣時跟著落地 */
  const D = PORTRAIT ? 11.5 : 10.5, DH = PORTRAIT ? 8.2 : 6.8;
  const ang = camAng(t); let hy, look, dd;
  if (t < H0) { const k = eseg(t, 2.6, H0); hy = lerp(0.6, 1.2, k); look = V(lerp(0.0, APEX.x, k), lerp(-0.6, APEX.y, k), 0); dd = lerp(D + 2, DH, eseg(t, 2.4, H0)); }
  else if (t < H1) { const u = eseg(t, H0, H1); hy = 1.2 + Math.sin(Math.PI * u) * 1.4; look = APEX.clone(); dd = DH; }
  else { const u = eseg(t, H1, 12.6); hy = lerp(1.2, 0.8, u); look = APEX.clone().lerp(V(PORTRAIT ? 0.3 : 0.2, -1.2, 0.3), u); dd = lerp(DH, D + (PORTRAIT ? 9 : 3.2), u); }
  camera.position.set(look.x + Math.sin(ang) * dd, look.y + hy, look.z + Math.cos(ang) * dd); camera.lookAt(look);
  if (t > 12.2 && t < 12.45) camera.position.y -= Math.sin((t - 12.2) / 0.25 * Math.PI) * 0.06;

  renderer.render(scene, camera);
  o.drawImage(renderer.domElement, 0, 0);
  hudBT(t);
}

function hudBT(t) {
  const hold = clamp((t - H0) / 0.12) * clamp((H1 + 0.3 - t) / 0.4);
  if (hold > 0) {
    /* 子彈時間色調：偏綠＋暗角，不加其他東西 */
    o.globalAlpha = hold;
    o.fillStyle = 'rgba(70,255,170,0.08)'; o.fillRect(0, 0, W, H);
    const g = o.createRadialGradient(CX, H / 2, Math.min(W, H) * 0.3, CX, H / 2, Math.max(W, H) * 0.72); g.addColorStop(0, 'rgba(0,40,30,0)'); g.addColorStop(1, 'rgba(0,30,24,0.6)'); o.fillStyle = g; o.fillRect(0, 0, W, H);
    o.globalAlpha = 1;
  }
  const ta = clamp((t - H0) / 0.15) * clamp((H0 + 1.8 - t) / 0.4);
  if (ta > 0) { o.globalAlpha = ta; const k = 1 + 0.08 * Math.max(0, 1 - (t - H0) * 5); o.save(); o.translate(CX, SYS_Y); o.scale(k, k); txt('BULLET TIME', 0, 0, 78, '#b6ffda', '#0f4a38', 12, 900, '"Avenir Next"'); o.restore(); o.globalAlpha = 1; }
  if (t > 12.4) { o.globalAlpha = clamp((t - 12.4) / 0.15) * clamp((BT_END - t) / 0.3); const k = 1 + 0.08 * Math.max(0, 1 - (t - 12.4) * 5); o.save(); o.translate(CX, SYS_Y); o.scale(k, k); txt('PERFECT LANDING!', 0, 0, 76, '#fff36b', '#e8467a', 12, 900, '"Avenir Next"'); o.restore(); o.globalAlpha = 1; }
  o.font = `700 ${34 * S}px "Avenir Next"`; o.textAlign = 'left'; o.fillStyle = 'rgba(255,255,255,0.75)'; o.fillText('FeelFul', 48 * S, H - 50 * S);
}

const S = PORTRAIT ? 1 : 0.9, CX = W / 2, SYS_Y = PORTRAIT ? 300 : 215;
function txt(str, x, y, size, fill = '#fff', stroke = '#3a2f7a', sw = 10, weight = 900, font = '"PingFang TC", sans-serif', align = 'center') {
  o.font = `${weight} ${size * S}px ${font}`; o.textAlign = align; o.textBaseline = 'middle'; o.lineJoin = 'round';
  if (sw) { o.lineWidth = sw * S; o.strokeStyle = stroke; o.strokeText(str, x, y); } o.fillStyle = fill; o.fillText(str, x, y);
}

if (Q.get('render')) {
  const total = Math.round(BT_END * FPS);
  for (let f = 0; f < total; f++) { frameBT(f / FPS); const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.92)); await fetch('/frame?i=' + f, { method: 'POST', body: blob }); document.title = `frame ${f}/${total}`; }
  await fetch('/done', { method: 'POST' });
} else { frameBT(+(Q.get('t') || 5)); document.title = 'READY'; }
