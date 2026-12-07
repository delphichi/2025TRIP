// 郵輪分鏡共用 HUD：左上樓層牌、下方中英字幕、大標題。window.cruiseHud(ctx, {deck, place, zh, en, title, sub})
window.cruiseHud = (g, o, W = 1920, H = 1080) => {
  const txt = (s, x, y, size, col = '#fff', al = 'center', w = 900) => { g.save(); g.font = `${w} ${size}px "PingFang TC",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,30,55,.75)'; g.lineWidth = size * 0.16; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  if (o.deck) { g.save(); g.fillStyle = 'rgba(15,45,70,.78)'; g.beginPath(); g.roundRect(56, 52, 400, 108, 22); g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.roundRect(70, 66, 120, 80, 16); g.fill(); g.restore();
    txt('DECK', 130, 88, 22, '#16324a', 'center', 900); g.save(); g.font = '900 46px sans-serif'; g.fillStyle = '#16324a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(o.deck), 130, 124); g.restore();
    txt(o.place, 212, 92, 36, '#ffffff', 'left', 900); txt(o.placeEn || '', 212, 132, 22, '#cfeeff', 'left', 700); }
  if (o.title) { txt(o.title, W / 2, 150, 88, '#ffe07a'); txt(o.sub || '', W / 2, 232, 38, '#fff', 'center', 700); }
  if (o.zh) { txt(o.zh, W / 2, H - 118, 54); txt(o.en || '', W / 2, H - 60, 30, '#d9f3ff', 'center', 600); }
};
// ── 影片版：時間 t 的整個 HUD（樓層牌淡入、字幕、呼吸圈、片尾品牌、場景切換暗場）──
window.cruiseHudAt = (g, TL, t, W = 1920, H = 1080) => {
  g.clearRect(0, 0, W, H); const ez = (x) => Math.max(0, Math.min(1, x)), fio = (a, b, d = 0.35) => ez((t - a) / d) * ez((b - t) / d);
  const txt = (s, x, y, size, col = '#fff', al = 'center', w = 900, a = 1) => { g.save(); g.globalAlpha = a; g.font = `${w} ${size}px "PingFang TC",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,30,55,.75)'; g.lineWidth = size * 0.16; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  const sc = TL.scenes.find((s) => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1];
  if (sc.deck && t < TL.end0) { const a = fio(sc.t0 + 0.3, sc.t1 - 0.2); g.save(); g.globalAlpha = a; g.translate(-30 * (1 - ez((t - sc.t0 - 0.3) / 0.5)), 0); window.cruiseHud(g, { deck: sc.deck[0], place: sc.deck[1], placeEn: sc.deck[2] }, W, H); g.restore(); }
  for (const c of TL.caps) { const a = fio(c.t0, c.t1); if (a <= 0) continue;
    if (c.kind === 'title') { txt(c.zh, W / 2, 150, 88, '#ffe07a', 'center', 900, a); txt(c.en, W / 2, 232, 38, '#fff', 'center', 700, a); }
    else if (c.kind === 'end') { g.save(); g.globalAlpha = a * 0.55; g.fillStyle = '#0f3d4c'; g.fillRect(0, H * 0.3, W, 220); g.restore(); txt(c.zh, W / 2, H * 0.3 + 85, 70, '#ffe07a', 'center', 900, a); txt(c.en, W / 2, H * 0.3 + 160, 36, '#fff', 'center', 700, a); }
    else { txt(c.zh, W / 2, H - 118, 54, '#fff', 'center', 800, a); txt(c.en, W / 2, H - 60, 30, '#d9f3ff', 'center', 600, a); } }
  for (const b of TL.breaths) { const t1 = b.t0 + b.tin + b.tout, a = ez((t - b.t0 + 0.4) / 0.4) * ez((t1 + 0.5 - t) / 0.5); if (a <= 0) continue;
    const inn = t < b.t0 + b.tin, u = inn ? ez((t - b.t0) / b.tin) : 1 - ez((t - b.t0 - b.tin) / b.tout), n = inn ? Math.min(4, 1 + Math.floor(t - b.t0)) : Math.min(6, 1 + Math.floor(t - b.t0 - b.tin)), cx = W - 170, cy = H - 190;
    g.save(); g.globalAlpha = a; g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.fillStyle = 'rgba(15,61,76,.5)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke();
    g.beginPath(); g.arc(cx, cy, Math.max(4, 46 + 56 * u), 0, 7); g.fillStyle = inn ? 'rgba(255,214,110,.9)' : 'rgba(140,220,255,.9)'; g.fill(); g.restore(); txt(inn ? '吸氣' : '吐氣', cx, cy - 18, 40, '#fff', 'center', 900, a); txt(String(n), cx, cy + 30, 44, '#fff', 'center', 900, a); }
  const e = ez((t - TL.end0 - 0.3) / 0.6); if (e > 0) { txt('FeelFul', W / 2, H * 0.83, 54, '#fff', 'center', 900, e); txt('深呼吸，用遊戲學習', W / 2, H * 0.83 + 52, 30, '#cfeeff', 'center', 700, e); }
  // 換場：0.35 秒深藍暗場
  for (const s of TL.scenes) { const d = Math.min(Math.abs(t - s.t0), Math.abs(t - s.t1)); if (s.t0 > 0 && Math.abs(t - s.t0) < 0.35) { g.fillStyle = `rgba(12,30,48,${1 - Math.abs(t - s.t0) / 0.35})`; g.fillRect(0, 0, W, H); } if (Math.abs(t - s.t1) < 0.35 && s.t1 < TL.total) { g.fillStyle = `rgba(12,30,48,${1 - Math.abs(t - s.t1) / 0.35})`; g.fillRect(0, 0, W, H); } }
  const fo = ez((t - (TL.total - 1.2)) / 1.2); if (fo > 0) { g.fillStyle = `rgba(10,40,50,${fo})`; g.fillRect(0, 0, W, H); }
};
// 預先做好的 Awaluz7 貼圖組（固定 viewBox：吸／吐 9 格 × 姿勢）
window.cruiseBake = async (T, poses) => { const svgT = (inner, vb = '-480 -420 960 1000') => new Promise((ok) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 1152; c.height = 1200; c.getContext('2d').drawImage(im, 0, 0, 1152, 1200); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; ok(t); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="1200" viewBox="${vb}">${inner}</svg>`); });
  const A7 = (o) => window.awaluz7({ x: 0, y: 0, s: 1, f: 6, fill: 0.6, lively: 1, ...o }), TX = {}, J = [];
  for (const [base, top] of poses) for (let k = 0; k <= 8; k++) { const u = k / 8; for (const st of ['in', 'out']) J.push(svgT(A7({ state: st, pose: top ? window.aw7Tween(base, top, u) : base, fill: u })).then((t) => TX[base + st + k] = t)); J.push(svgT(A7({ state: 'happy', pose: top ? window.aw7Tween(base, 'jump', u * 0.6) : base })).then((t) => TX[base + 'hop' + k] = t)); }
  for (const p of ['wave', 'idle', 'sit', 'jump']) J.push(svgT(A7({ state: 'happy', pose: p })).then((t) => TX['happy' + p] = t));
  await Promise.all(J); return TX; };
window.cruiseBreathKey = (TL, t, base, hopping) => { const ez = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = ez(x); return x * x * (3 - 2 * x); };
  const b = TL.breaths.find((b) => t >= b.t0 && t < b.t0 + b.tin + b.tout);
  if (b) { const k = t < b.t0 + b.tin ? 'in' + Math.round(sm((t - b.t0) / b.tin) * 8) : 'out' + Math.round((1 - ez((t - b.t0 - b.tin) / b.tout)) * 8); return [base + k, b, t < b.t0 + b.tin ? 'in' : 'out']; }
  if (hopping) return [base + 'hop' + Math.round(Math.abs(Math.sin(Math.PI * t * 1.6)) * 8), null, null]; return ['happy' + (base === 'sit' ? 'sit' : 'wave'), null, null]; };
