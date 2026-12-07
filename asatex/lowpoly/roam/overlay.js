// 地圖漫遊共用疊字層：標題、中英字幕、呼吸圈（吸 4 拍／吐 6 拍數拍）、片尾品牌。drawOverlay(ctx, tl, t)
window.drawOverlay = (g, TL, t, W = 1920, H = 1080) => {
  g.clearRect(0, 0, W, H);
  const ez = (x) => Math.max(0, Math.min(1, x)), fadeIO = (a, b, d = 0.35) => ez((t - a) / d) * ez((b - t) / d);
  const txt = (s, x, y, size, col = '#fff', w = 800, a = 1, font = '"PingFang TC","Noto Sans TC",sans-serif') => { g.save(); g.globalAlpha = a; g.font = `${w} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,35,60,.75)'; g.lineWidth = size * 0.16; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  // 字幕／標題
  for (const c of TL.caps) { const a = fadeIO(c.t0, c.t1); if (a <= 0) continue;
    if (c.kind === 'title') { txt(c.zh, W / 2, H * 0.2, 96, '#ffe07a', 900, a); txt(c.en, W / 2, H * 0.2 + 86, 40, '#ffffff', 700, a); }
    else if (c.kind === 'end') { g.save(); g.globalAlpha = a * 0.55; g.fillStyle = '#0f3d4c'; g.fillRect(0, H * 0.33, W, 220); g.restore(); txt(c.zh, W / 2, H * 0.33 + 85, 70, '#ffe07a', 900, a); txt(c.en, W / 2, H * 0.33 + 160, 36, '#ffffff', 700, a); }
    else if (c.kind === 'shop') { txt(c.zh, W / 2, H - 128, 64, '#ffe07a', 900, a); txt(c.en, W / 2, H - 62, 32, '#ffffff', 700, a); }
    else { txt(c.zh, W / 2, H - 120, 56, '#ffffff', 800, a); txt(c.en, W / 2, H - 62, 30, '#d9f3ff', 600, a); } }
  // 呼吸圈（右下）
  for (const b of TL.breaths) { const t1 = b.t0 + b.tin + b.tout; const a = ez((t - b.t0 + 0.4) / 0.4) * ez((t1 + 0.5 - t) / 0.5); if (a <= 0) continue;
    const inn = t < b.t0 + b.tin, u = inn ? ez((t - b.t0) / b.tin) : 1 - ez((t - b.t0 - b.tin) / b.tout), cnt = inn ? Math.min(4, 1 + Math.floor((t - b.t0) / TL.beat)) : Math.min(6, 1 + Math.floor((t - b.t0 - b.tin) / TL.beat));
    const cx = W - 170, cy = H - 190, r = 46 + 56 * u; g.save(); g.globalAlpha = a;
    g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.fillStyle = 'rgba(15,61,76,.45)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke();
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, inn ? 'rgba(255,224,122,.95)' : 'rgba(140,220,255,.95)'); gr.addColorStop(1, inn ? 'rgba(255,170,90,.55)' : 'rgba(90,160,230,.5)');
    g.beginPath(); g.arc(cx, cy, Math.max(4, r), 0, 7); g.fillStyle = gr; g.fill(); g.restore();
    txt(inn ? '吸氣' : '吐氣', cx, cy - 18, 40, '#ffffff', 900, a); txt(String(cnt), cx, cy + 30, 44, '#ffffff', 900, a); }
  // 片尾品牌
  const e = ez((t - TL.end0) / 0.6); if (e > 0) { txt('FeelFul', W / 2, H * 0.83, 54, '#ffffff', 900, e); txt('深呼吸，用遊戲學習', W / 2, H * 0.83 + 52, 30, '#cfeeff', 700, e); }
};
