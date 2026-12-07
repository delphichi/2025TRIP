// ── 影片版（森林扇貝殼）：Awaluz7 走路呼吸、鏡頭、HUD ──
const kelpU = { value: 0 }, bubs = [], schools = [], hero = null, bells = [];
S.add(new T.AmbientLight(0xffe8d0, view === 'top' || view === 'atrium' ? 0.25 : 0));
const TL = await (await fetch('video_shell/tl.json')).json(), SCN = TL.scenes.find((s) => s.v === view), ov = document.getElementById('ov').getContext('2d');
const TXA = await window.cruiseBake(T, view === 'top' ? [['sit', null]] : [['idle', 'stretch']]);
const AH = view === 'aerial' || view === 'end' ? 0.01 : 1.5;
const aw = new T.Mesh(new T.PlaneGeometry(AH * 0.96, AH), new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.08, toneMapped: false }));
const shadowD = new T.Mesh(new T.CircleGeometry(AH * 0.3, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); S.add(aw, shadowD);
if (AH < 0.1) aw.visible = shadowD.visible = false;
const cam = new T.PerspectiveCamera(view === 'aerial' || view === 'end' ? 38 : 50, W / H, 0.1, 3000);
const ez = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = ez(x); return x * x * (3 - 2 * x); };
const place = (x, y, z) => { aw.position.set(x, y + AH * 0.28, z); shadowD.position.set(x, y + 0.14, z); };
const step = (t) => 0.07 * Math.abs(Math.sin(Math.PI * t));   // 一秒一步
const [px, pz, pr, ph] = PAV[0], y0 = hgt(px, pz), a0 = 0.9, rc = 13.2, A = (a, rad) => [px + Math.cos(a) * rad, pz + Math.sin(a) * rad];
const sunSet = (o) => { sun.position.set(...o.p); sun.target.position.set(...o.t); Object.assign(sun.shadow.camera, o.c); sun.shadow.camera.updateProjectionMatrix(); };
if (view === 'aerial' || view === 'end') sunSet({ p: [-260, 160, -260], t: [0, 0, -20], c: { left: -260, right: 260, top: 260, bottom: -260, near: 10, far: 900 } });
else if (view === 'path' || view === 'gate') { const m = CP.getPointAt((TRK[2] + TRK[3]) / 2); sunSet({ p: [m.x - 120, 60, m.z - 40], t: [m.x, 0, m.z], c: { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 400 } }); }
else sunSet({ p: [px - 40, y0 + 90, pz - 30], t: [px, y0, pz], c: { left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 300 } });
// HUD（問題／動作／挑戰開頭卡、字幕、呼吸圈、第 N/6 口、片尾）
const hud = (g, t) => { g.clearRect(0, 0, W, H); const fio = (a, b, d = 0.35) => ez((t - a) / d) * ez((b - t) / d);
  const txt = (s, x, y, size, col = '#fff', al = 'center', w = 900, a = 1) => { g.save(); g.globalAlpha = a; g.font = `${w} ${size}px "PingFang TC",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,16,48,.8)'; g.lineWidth = size * 0.16; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  const card = TL.caps.filter((c) => 'qac'.includes(c.kind) && c.kind), cEnd = card.length ? card[card.length - 1].t1 : 0;
  const ca = ez((t - card[0].t0) / 0.4) * ez((cEnd - t) / 0.4);
  if (ca > 0) { g.save(); g.globalAlpha = ca * 0.5; g.fillStyle = '#080a1c'; g.fillRect(0, H * 0.2, W, H * 0.52); g.restore(); }
  for (const c of TL.caps) { if (c.kind && 'qac'.includes(c.kind)) { const a = ez((t - c.t0) / 0.4) * ez((cEnd - t) / 0.4); if (a <= 0) continue;
      const Y = { q: [H * 0.30, 100, '#ffe07a'], a: [H * 0.46, 58, '#ffffff'], c: [H * 0.61, 80, '#ffb3d9'] }[c.kind]; txt(c.zh, W / 2, Y[0], Y[1], Y[2], 'center', 900, a); txt(c.en, W / 2, Y[0] + Y[1] * 0.72, 28, '#d9e8ff', 'center', 600, a); continue; }
    const a = fio(c.t0, c.t1); if (a <= 0) continue;
    if (c.kind === 'end') { g.save(); g.globalAlpha = a * 0.55; g.fillStyle = '#080a1c'; g.fillRect(0, H * 0.3, W, 220); g.restore(); txt(c.zh, W / 2, H * 0.3 + 85, 70, '#ffe07a', 'center', 900, a); txt(c.en, W / 2, H * 0.3 + 160, 36, '#fff', 'center', 700, a); }
    else { txt(c.zh, W / 2, H - 118, 54, '#fff', 'center', 800, a); txt(c.en, W / 2, H - 60, 30, '#d9e8ff', 'center', 600, a); } }
  TL.breaths.forEach((b, i) => { const t1 = b.t0 + b.tin + b.tout, a = ez((t - b.t0 + 0.4) / 0.4) * ez((t1 + 0.5 - t) / 0.5); if (a <= 0) return;
    const inn = t < b.t0 + b.tin, u = inn ? ez((t - b.t0) / b.tin) : 1 - ez((t - b.t0 - b.tin) / b.tout), n = inn ? Math.min(4, 1 + Math.floor(t - b.t0)) : Math.min(6, 1 + Math.floor(t - b.t0 - b.tin)), cx = W - 170, cy = H - 190;
    g.save(); g.globalAlpha = a; g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.fillStyle = 'rgba(12,18,60,.55)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke();
    g.beginPath(); g.arc(cx, cy, Math.max(4, 46 + 56 * u), 0, 7); g.fillStyle = inn ? 'rgba(255,214,110,.9)' : 'rgba(150,200,255,.9)'; g.fill(); g.restore();
    txt(inn ? '吸氣' : '吐氣', cx, cy - 18, 40, '#fff', 'center', 900, a); txt(`${n} ${view === 'top' ? '秒' : '步'}`, cx, cy + 30, 40, '#fff', 'center', 900, a); });
  // 第 N / 6 口（挑戰進度）
  const b0 = TL.breaths[0].t0, bl = TL.breaths[TL.breaths.length - 1], pa = ez((t - b0 + 0.5) / 0.5) * ez((TL.end0 + 0.2 - t) / 0.4);
  if (pa > 0) { let k = 0; TL.breaths.forEach((b, i) => { if (t >= b.t0) k = i + 1; }); const done = (i) => t >= TL.breaths[i].t0 + 10;
    g.save(); g.globalAlpha = pa; g.fillStyle = 'rgba(8,10,28,.55)'; g.beginPath(); g.roundRect(W - 420, 44, 370, 110, 24); g.fill(); g.restore();
    txt(`第 ${k} / 6 口`, W - 235, 80, 40, '#ffe07a', 'center', 900, pa);
    for (let i = 0; i < 6; i++) { g.save(); g.globalAlpha = pa; g.beginPath(); g.arc(W - 360 + i * 50, 125, 13, 0, 7); g.fillStyle = done(i) ? '#ffb3d9' : i === k - 1 ? 'rgba(255,224,122,.9)' : 'rgba(255,255,255,.25)'; g.fill(); g.restore(); } }
  const e = ez((t - TL.end0 - 0.3) / 0.6); if (e > 0) { txt('FeelFul', W / 2, H * 0.83, 54, '#fff', 'center', 900, e); txt('深呼吸，用遊戲學習', W / 2, H * 0.83 + 52, 30, '#d9e8ff', 'center', 700, e); }
  for (const s of TL.scenes) { if (s.t0 > 0 && Math.abs(t - s.t0) < 0.35) { g.fillStyle = `rgba(8,10,28,${1 - Math.abs(t - s.t0) / 0.35})`; g.fillRect(0, 0, W, H); } if (Math.abs(t - s.t1) < 0.35 && s.t1 < TL.total) { g.fillStyle = `rgba(8,10,28,${1 - Math.abs(t - s.t1) / 0.35})`; g.fillRect(0, 0, W, H); } }
  const fo = ez((t - (TL.total - 1.2)) / 1.2); if (fo > 0) { g.fillStyle = `rgba(8,10,28,${fo})`; g.fillRect(0, 0, W, H); } };
window.renderAt = (t) => { const s = ez((t - SCN.t0) / (SCN.t1 - SCN.t0));
  kelpU.value = t;
  for (const b of bubs) b.m.position.y = b.y0 + ((b.h + t * b.v) % 25);
  for (const f of schools) { const d = ((t * 1.1 + f.o) % 30) - 15; f.P.position.set(f.x + Math.cos(f.hd) * d, f.y + 0.3 * Math.sin(t * 0.8 + f.o), f.z - Math.sin(f.hd) * d); }
  const key = window.cruiseBreathKey(TL, t, view === 'top' ? 'sit' : 'idle', false)[0];
  if (view === 'aerial') { const k = sm(s); cam.position.set(-105 + 18 * k, 120 - 18 * k, 150 - 22 * k); cam.lookAt(-6, 0, -10); }
  else if (view === 'end') { const k = sm(s); cam.position.set(px + 55 + 25 * k, 75 + 32 * k, pz + 85 + 38 * k); cam.lookAt(px, 0, pz - 5);
    bells.forEach((b, i) => { b.material.emissiveIntensity = 0.25 + 0.6 * sm((t - TL.end0 - 0.3 - i * 0.7) / 0.9); }); }
  else if (view === 'path' || view === 'gate') { const u = TRK[2] + (TRK[3] - TRK[2]) * s, p = CP.getPointAt(u), q = CP.getPointAt(Math.max(0, u - (view === 'path' ? 0.085 : 0.10))), y = hgt(p.x, p.z);
    place(p.x, y + step(t), p.z); const lk = view === 'path' ? [0.6, 3.2] : [0.55, 4.2];
    cam.position.set(q.x, hgt(q.x, q.z) + (view === 'path' ? 1.5 : 1.2), q.z); cam.lookAt(p.x * lk[0] + px * (1 - lk[0]), y + lk[1], p.z * lk[0] + pz * (1 - lk[0]));
    if (hero) { const c = CP.getPointAt(Math.min(1, u + 0.07)), tg = CP.getTangentAt(Math.min(1, u + 0.07)), d = -16 + 32 * ez((t - 23.6) / 6.4); hero.visible = t > 23.4 && t < 30.2;
      hero.position.set(c.x - tg.z * d, hgt(c.x, c.z) + 4.2, c.z + tg.x * d); hero.rotation.y = Math.atan2(-tg.x, -tg.z) - Math.PI / 2; } }
  else if (view === 'atrium') { const fy = ph / 3, aa = a0 - 0.30 - 0.45 * s, [x, z] = A(aa, rc - 0.6); aw.position.set(x, y0 + fy + AH * 0.28 + step(t), z); shadowD.position.set(x, y0 + fy + 0.03, z);
    const [cx, cz] = A(aa + 0.55, rc + 1.2); cam.position.set(cx, y0 + fy + 1.55, cz); cam.lookAt(x * 0.8 + px * 0.2, y0 + fy + 2.2, z * 0.8 + pz * 0.2); }
  else { const fy = ph * 2 / 3, [x, z] = A(a0 - 0.55, 10.0); aw.position.set(x, y0 + fy + AH * 0.28 - 0.22, z); shadowD.position.set(x, y0 + fy + 0.03, z);   // 扇貝殼不透明：鏡頭在殼裡
    const [cx, cz] = A(a0 + 0.5, 10.9); cam.position.set(cx, y0 + fy + 1.5, cz); cam.lookAt(x * 0.92 + px * 0.08, y0 + fy + 2.6, z * 0.92 + pz * 0.08); }
  aw.material.map = TXA[key] || TXA.happywave; aw.material.needsUpdate = true; aw.lookAt(cam.position.x, aw.position.y, cam.position.z);
  rd.render(S, cam); hud(ov, t); };
window.renderAt(SCN.t0 + 3); window.done = true;
</script></body></html>
