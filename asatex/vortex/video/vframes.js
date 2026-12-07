// 六款呼吸面板的「逐格版」：window.VDRAW[k](g, S) 畫背景＋HUD，回傳角色 SVG 片段（畫布座標），由 vid.html 疊上。
// S = { n 第幾口, NB 總口數, p 'in'|'hold'|'out', u 這一段 0..1, t 秒, done 已完成口數, prog 全部呼吸進度 0..1, el 呼吸開始後秒數, last 最後一口, cap 本段字幕, TL }
// 從 index／funnel／ring／hud3.html 改來：畫面一樣，只把「狀態」換成連續的時間。隨機數每格重設，星點／光絲不會閃。
(function () {
const W = 1080, H = 1920, MONO = '"SF Mono",Menlo,monospace', CJK = '"PingFang TC","Noto Sans TC",sans-serif';
const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, frac = (x) => x - Math.floor(x);
const fillOf = (S) => S.p === 'in' ? 0.2 + 0.7 * sm(S.u) : S.p === 'hold' ? 0.92 : 0.9 - 0.7 * sm(S.u);
const AW = (S, x, y, s) => window.awaluz7({ x, y, s, f: 6, state: S.p, fill: fillOf(S), lively: 1, pose: S.p === 'in' ? window.aw7Tween('idle', 'stretch', sm(S.u)) : 'idle' });
const rnd = (sd) => { let seed = sd; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; };
const inness = (S) => S.p === 'in' ? sm(S.u) : S.p === 'hold' ? 1 : 1 - sm(S.u);
const secs = (S) => { const d = S.TL.ph.find(([p]) => p === S.p)[1]; return [Math.min(d, 1 + Math.floor(S.u * d)), d]; };
const D = {};

// ───────────── 01 旋風呼吸艙 ─────────────
D['01'] = (g, S) => {
  const R = rnd(7), CX = 540, CY = 900, k = inness(S), TAGS = S.TL.tags, rot = S.t * 0.25;
  g.fillStyle = '#080a1c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,140,255,.05)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (const [col, a] of [['255,120,160', 0.32 * k], ['60,200,190', 0.25 * (1 - k)]]) { const vg = g.createRadialGradient(CX, CY, 40, CX, CY, 620); vg.addColorStop(0, `rgba(${col},${a})`); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  const cols = ['#4fd1c5', '#ff8fab', '#a7e8ff', '#ffd29d'], tight = 0.35 + 0.65 * k;
  for (let j = 0; j < 7; j++) { g.beginPath(); const a0 = j / 7 * Math.PI * 2 + rot;
    for (let u = 0; u <= 1; u += 0.004) { const r = 70 + u * lerp(620, 470, k), a = a0 + (1 - u) * lerp(4, 9, k) * tight + u * 2, x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * 0.62; u ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.strokeStyle = cols[j % 4]; g.globalAlpha = 0.13 + 0.2 * k; g.lineWidth = lerp(1.4, 2.2, k); g.shadowColor = cols[j % 4]; g.shadowBlur = lerp(4, 14, k); g.stroke(); }
  g.shadowBlur = 0; g.globalAlpha = 1;
  for (let i = 0; i < 1400; i++) { const b = R(), a0 = R() * Math.PI * 2, u = Math.pow(b, lerp(0.6, 1.6, k)), r = 80 + u * lerp(700, 480, k), sp = lerp(0.18, 0.5, k) * (1 - u * 0.6), a = a0 + S.t * sp * 0.9;
    g.strokeStyle = cols[i % 4]; g.globalAlpha = lerp(0.12 + 0.25 * u, 0.25 + 0.6 * (1 - u), k); g.lineWidth = 1.6; g.beginPath();
    for (let s = 0; s <= 6; s++) { const aa = a - s * sp * 0.08, rr = r + lerp(-s * 6, s * 4, k), x = CX + Math.cos(aa) * rr, y = CY + Math.sin(aa) * rr * 0.62; s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
  // 念頭膠囊：第 i 口吐氣時，第 i 個被甩出畫面
  TAGS.forEach((t, i) => { const gone = S.n > i + 1 || (S.n === i + 1 && S.p === 'out'), fp = S.post ? 1 : S.n > i + 1 ? 1 : gone ? sm(S.u * 1.7) : 0;
    const a = i / TAGS.length * Math.PI * 2 + 0.4 + S.t * 0.12, r = lerp(470 + (i % 2) * 70, 300 + (i % 2) * 90, k) + fp * 760, al = (gone && fp < 1 ? 1 : lerp(0.45, 1, k)) * (1 - fp); if (al < 0.02) return;
    const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * 0.62; g.globalAlpha = al; g.font = `600 30px ${CJK}`; const w = g.measureText(t).width + 56;
    g.fillStyle = 'rgba(14,14,34,.85)'; g.strokeStyle = cols[i % 4]; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - 26, w, 52, 26); g.fill(); g.stroke();
    g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(x - w / 2 + 24, y, 7, 0, 7); g.fill(); g.fillStyle = '#dfe9f5'; g.fillText(t, x - w / 2 + 40, y + 10); });
  g.globalAlpha = 1;
  g.strokeStyle = k > 0.5 ? '#ff8fab' : '#4fd1c5'; g.lineWidth = 3; g.shadowColor = g.strokeStyle; g.shadowBlur = 30; const cr = lerp(230, 190, k);
  g.beginPath(); g.ellipse(CX, CY, cr, cr * 0.62, 0, 0, 7); g.stroke(); g.shadowBlur = 0;
  const panel = (x, y, w, h, nn, title) => { g.fillStyle = 'rgba(14,14,34,.88)'; g.strokeStyle = 'rgba(185,164,255,.28)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.stroke();
    g.fillStyle = '#ffd29d'; g.fillRect(x + 14, y + 14, 40, 28); g.fillStyle = '#080a1c'; g.font = `700 20px ${MONO}`; g.fillText(nn, x + 22, y + 35); g.fillStyle = '#9fb3c8'; g.font = `600 24px ${CJK}`; g.fillText(title, x + 66, y + 37); };
  g.fillStyle = '#ffd29d'; g.font = `800 44px ${MONO}`; g.fillText('FEELFUL', 40, 82); g.fillStyle = '#ff8fab'; g.font = `800 44px ${CJK}`; g.fillText('// 旋風呼吸艙', 250, 82);
  g.fillStyle = '#6f6a9a'; g.font = `500 24px ${CJK}`; g.fillText('腦中的念頭，跟著呼吸慢慢轉回核心', 40, 124);
  const IN = S.p === 'in', [sc, sd] = secs(S);
  panel(40, 160, 480, 190, '01', '呼吸狀態'); g.fillStyle = IN ? '#ff8fab' : '#4fd1c5'; g.font = `800 64px ${CJK}`; g.fillText(IN ? '吸 · 收緊' : '吐 · 放開', 64, 280);
  g.fillStyle = '#9fb3c8'; g.font = `600 28px ${MONO}`; g.fillText(`${sc}s  ` + '▮'.repeat(sc) + '▯'.repeat(sd - sc), 64, 326);
  panel(560, 160, 480, 190, '02', '慢下來'); g.strokeStyle = 'rgba(79,209,197,.2)'; g.lineWidth = 4;
  const curve = (m) => { g.beginPath(); for (let i = 0; i <= m; i++) { const x = 590 + i * 10.5, y = 320 - i * 2.2 - Math.sin(i * 0.9) * 10 * (1 - i / 40); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  curve(40); g.strokeStyle = '#4fd1c5'; curve(Math.max(1, Math.round(40 * S.prog)));
  panel(40, 1440, 480, 420, '03', '口數地圖');
  for (let i = 0; i < S.NB; i++) { const dn = i < S.done, cur = i === S.n - 1 && !S.post && !S.pre, x = 70 + (i % 3) * 145, y = 1520 + Math.floor(i / 3) * 130;
    g.fillStyle = dn ? cols[i % 4] : cur ? 'rgba(255,210,157,.35)' : 'rgba(120,160,200,.12)'; g.globalAlpha = dn ? 0.9 : 1; g.beginPath(); g.roundRect(x, y, 125, 110, 12); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#dfe9f5'; g.font = `700 30px ${CJK}`; g.fillText(`第 ${S.n} 口 / ${S.NB}`, 70, 1840);
  panel(560, 1440, 480, 420, '04', '念頭紀錄');
  const left = TAGS.length - S.done - (S.p === 'out' && S.u > 0.4 ? 1 : 0);
  const log = IN ? ['吸 4s 念頭被拉回核心', `還在轉的念頭：${Math.max(0, left)} 個`, '核心亮度上升'] : [`吐 6s 念頭甩到外圈`, `「${TAGS[S.n - 1]}」離開視線`, `已甩掉 ${S.done + (S.u > 0.4 ? 1 : 0)} 個`];
  g.font = `500 26px ${CJK}`; log.forEach((l, i) => { g.fillStyle = i ? '#9fb3c8' : '#ffd29d'; g.fillText((i ? '· ' : '▸ ') + l, 584, 1530 + i * 62); });
  g.fillStyle = 'rgba(8,10,28,.7)'; g.fillRect(0, 1270, W, 120); g.fillStyle = '#fff'; g.font = `700 52px ${CJK}`; g.textAlign = 'center'; g.fillText(S.cap.zh, CX, 1348); g.textAlign = 'left';
  return [AW(S, CX, CY - 7, 0.344)];
};

// ───────────── 02 呼吸漏斗 ─────────────
D['02'] = (g, S) => {
  const R = rnd(11), CX = 540, CY = 900, OR = '#b9a4ff', CR = '#ece8ff', TOP = 380, BOT = 1420, RIM = 400, WAIST = 46, CLEAR = 170;
  const LV = { in: [0.55, 0.1, 0.25], hold: [0.3, 0.1, 0.55], out: [0.12, 0.55, 0.25] }, PREV = { in: 'out', hold: 'in', out: 'hold' }, bl = sm(S.u / 0.3);
  const [up, dn, core] = [0, 1, 2].map((i) => lerp(LV[PREV[S.p]][i], LV[S.p][i], S.pre ? 1 : bl));
  g.fillStyle = '#080a1c'; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(CX, CY, 20, CX, CY, 700); vg.addColorStop(0, 'rgba(150,130,255,.22)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(0, TOP, 0, BOT); gr.addColorStop(0, `rgba(215,205,255,${up * 0.5})`); gr.addColorStop(0.45, `rgba(195,185,255,${(up + dn) * 0.6})`); gr.addColorStop(1, `rgba(165,195,255,${dn * 0.5})`);
  g.strokeStyle = gr; g.lineWidth = 1; const tw = S.t * 0.05;
  for (let i = 0; i < 520; i++) { const a1 = R() * 6.283 + tw, twist = 1.4 + R() * 0.6; g.beginPath(); let started = false;
    for (let u = 0; u <= 1; u += 0.01) { const y = TOP + (BOT - TOP) * u, kk = Math.abs(u - 0.5) * 2, r = WAIST + (RIM - WAIST) * Math.pow(kk, 1.6), a = a1 + twist * u, x = CX + Math.cos(a) * r, yy = y + Math.sin(a) * r * 0.18;
      if (Math.hypot(x - CX, yy - CY) < CLEAR) { started = false; continue; } started ? g.lineTo(x, yy) : g.moveTo(x, yy); started = true; }
    g.stroke(); }
  for (let i = 0; i < 900; i++) { const b = R(), a0 = R() * 6.283, j = R(), c1 = R(), c2 = R();
    let u; if (S.p === 'in') u = frac(b + S.t * 0.12) * 0.48; else if (S.p === 'out') u = 0.52 + frac(b + S.t * 0.08) * 0.48; else u = 0.42 + j * 0.16;
    const kk = Math.abs(u - 0.5) * 2, r = WAIST + (RIM - WAIST) * Math.pow(kk, 1.6) + (S.p === 'out' ? j * 60 * kk : 0), a = a0 + S.t * 0.2, x = CX + Math.cos(a) * r, y = TOP + (BOT - TOP) * u + Math.sin(a) * r * 0.18;
    if (Math.hypot(x - CX, y - CY) < CLEAR) continue; g.fillStyle = `rgba(${190 + c1 * 60 | 0},200,255,${0.3 + c2 * 0.6})`; g.fillRect(x, y, 2.4, 2.4); }
  const gl = g.createRadialGradient(CX, CY, 0, CX, CY, CLEAR + 40); gl.addColorStop(0, `rgba(205,185,255,${core})`); gl.addColorStop(1, 'rgba(140,120,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(CX, CY, CLEAR + 40, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-over';
  const [sc] = secs(S); g.font = `600 26px ${MONO}`; g.fillStyle = OR; g.fillText(S.p === 'in' ? `IN ▾ 吸 ${sc} / 4 秒` : 'IN', 60, TOP + 20); g.fillText(S.p === 'out' ? `OUT ▾ 吐 ${sc} / 8 秒` : 'OUT', 60, BOT - 20);
  if (S.p === 'hold') { g.fillText(`輕停 ${sc} / 4 秒`, 60, CY); }
  const panel = (x, y, w, h, title, live) => { g.fillStyle = 'rgba(14,14,34,.9)'; g.strokeStyle = 'rgba(185,164,255,.35)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke();
    g.fillStyle = OR; g.font = `700 22px ${MONO}`; g.fillText('◆ ' + title, x + 18, y + 36); if (live) { g.strokeStyle = OR; g.strokeRect(x + w - 92, y + 16, 74, 30); g.fillText('LIVE', x + w - 80, y + 39); } };
  g.fillStyle = OR; g.fillRect(40, 44, 64, 64); g.fillStyle = '#080a1c'; g.font = `800 30px ${MONO}`; g.fillText('FF', 52, 88);
  g.fillStyle = CR; g.font = `800 44px ${CJK}`; g.fillText('awaluz7 // 呼吸漏斗', 124, 92); g.fillStyle = '#6f6a9a'; g.font = `500 24px ${CJK}`; g.fillText('一整天的雜事，從上面進、從下面慢慢放掉', 124, 130);
  panel(40, 170, 1000, 150, '節奏 · 4-4-8', true);
  let px = 70; [['吸', 4, 'in'], ['停', 4, 'hold'], ['吐', 8, 'out']].forEach(([t, s, kk]) => { const w = s * 46, on = kk === S.p;
    g.fillStyle = 'rgba(185,164,255,.15)'; g.fillRect(px, 230, w - 10, 56); if (on) { g.fillStyle = OR; g.fillRect(px, 230, (w - 10) * S.u, 56); }
    g.fillStyle = on ? '#ffffff' : '#a9a3d0'; g.font = `800 32px ${CJK}`; g.fillText(`${t} ${s}`, px + 16, 270); px += w; });
  g.fillStyle = CR; g.font = `700 30px ${MONO}`; g.fillText(`第 ${S.n} 口 / ${S.NB}`, 820, 270);
  panel(40, 1540, 1000, 330, '倒進漏斗的事', false);
  const rows = [['09:12', '會議改時間'], ['11:40', '沒回的訊息'], ['14:05', '被唸了一句'], ['16:20', '約好的電話'], ['17:30', '明天的報告']];
  rows.forEach(([t, s], i) => { const y = 1628 + i * 50; let st = '排隊';
    if (i < S.done || S.post) st = '已放下'; else if (i === S.n - 1 && !S.pre) st = S.p === 'in' ? '倒進漏斗' : S.p === 'hold' ? '在漏斗裡' : '放下中…';
    g.font = `500 28px ${MONO}`; g.fillStyle = '#6f6a9a'; g.fillText(t, 70, y); g.font = `600 30px ${CJK}`; g.fillStyle = CR; g.fillText(s, 200, y); g.fillStyle = st.startsWith('已') ? '#9ff0d0' : st === '排隊' ? '#6f6a9a' : OR; g.fillText(st, 820, y); });
  g.fillStyle = '#fff'; g.font = `700 50px ${CJK}`; g.textAlign = 'center'; g.fillText(S.cap.zh, CX, 1500); g.textAlign = 'left';
  return [AW(S, CX, CY - 6, 0.292)];
};

// ───────────── 03 呼吸光譜環 ─────────────
D['03'] = (g, S) => {
  const R = rnd(5), AMB = '#9fe3b0', SAL = '#f6a6bd', DIM = '#4f4c80', CR = '#e6f3ea', k = inness(S), IN = S.p === 'in';
  g.fillStyle = '#080a1c'; g.fillRect(0, 0, W, H);
  const RCX = -420, RCY = 880, RR = 1020, FX = RCX + RR, FY = RCY, P = (a, r) => [RCX + Math.cos(a) * r, RCY + Math.sin(a) * r];
  g.strokeStyle = 'rgba(159,227,176,.06)'; g.lineWidth = 1;
  for (let j = 0; j < 40; j++) { const a = -0.9 + j * 0.045; const [x1, y1] = P(a, 200), [x2, y2] = P(a, RR - 140); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) { const sy = 200 + R() * 1400, r1 = R(), r2 = R(), al = lerp(0.015 + r1 * 0.03, 0.05 + r2 * 0.18, k) * (0.85 + 0.15 * Math.sin(S.t * 3 + i));
    const gr = g.createLinearGradient(-40, sy, FX, FY); gr.addColorStop(0, 'rgba(159,227,176,0)'); gr.addColorStop(1, `rgba(190,245,205,${al * 2})`);
    g.strokeStyle = gr; g.lineWidth = lerp(0.8, 1.4, k); g.beginPath(); g.moveTo(-40, sy); g.lineTo(FX - 150, FY + (sy - FY) * 0.05); g.stroke(); }
  for (let i = 0; i < 300; i++) { const a = -0.8 + i / 300 * 1.6, near = Math.exp(-Math.pow(a / 0.35, 2)), r1 = R(), r2 = R();
    const len = lerp(60 + near * 420 * (0.6 + r2 * 0.6) * (0.85 + 0.15 * Math.sin(S.t * 2 + i * 0.3)), 30 + r1 * 50, k), [x1, y1] = P(a, RR + 14), [x2, y2] = P(a, RR + 14 + len);
    g.strokeStyle = `rgba(246,166,189,${lerp(0.35 + near * 0.4, 0.25, k)})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  [[RR, 3, AMB], [RR - 26, 1.5, DIM], [RR - 150, 1.5, DIM]].forEach(([r, w, col]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(RCX, RCY, r, -1.0, 1.0); g.stroke(); });
  for (let j = 0; j < 26; j++) { const a = -0.95 + j * 0.076, [x, y] = P(a, RR - 13); g.strokeStyle = 'rgba(230,243,234,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); }
  // 格子帶：一口 5 欄；完成的口粉紅、這一口跟著秒數亮綠
  const per = 5, cur = S.pre ? 0 : S.post ? S.NB * per : (S.n - 1) * per + Math.floor((IN ? S.u * 0.5 : 0.5 + S.u * 0.5) * per);
  for (let col = 0; col < S.NB * per; col++) { const a = -0.62 + col * 0.042;
    for (let row = 0; row < 5; row++) { const [x, y] = P(a, RR - 50 - row * 20), dn = col < S.done * per, on = !dn && col < cur;
      g.fillStyle = dn ? 'rgba(246,166,189,.85)' : on ? AMB : 'rgba(62,90,75,.35)'; g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-7, -7, 14, 14); g.restore(); } }
  const gl = g.createRadialGradient(FX, FY, 0, FX, FY, 260); gl.addColorStop(0, `rgba(${k > 0.5 ? '190,245,205' : '246,166,189'},${lerp(0.25, 0.45, k)})`); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(FX, FY, 260, 0, 7); g.fill();
  const box = (x, y, w, h, t1, t2) => { g.fillStyle = 'rgba(8,10,28,.9)'; g.strokeStyle = AMB; g.lineWidth = 1.5; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.fillStyle = AMB; g.font = `700 20px ${MONO}`; g.fillText(t1, x + 16, y + 32); g.fillStyle = CR; g.font = `600 30px ${CJK}`; g.fillText(t2, x + 16, y + 74); };
  const [sc] = secs(S); box(640, IN ? 520 : 1170, 400, 96, IN ? `BREATH IN · ${sc}/5s` : `BREATH OUT · ${sc}/5s`, IN ? `光聚到身上 · 第 ${S.n} 口` : '光譜放出去 · 慢慢的');
  { const hg = g.createLinearGradient(0, 230, 0, 290); hg.addColorStop(0, '#080a1c'); hg.addColorStop(1, 'rgba(8,10,28,0)'); g.fillStyle = '#080a1c'; g.fillRect(0, 0, W, 230); g.fillStyle = hg; g.fillRect(0, 230, W, 60); }
  g.fillStyle = CR; g.font = `800 40px ${MONO}`; g.fillText('FEELFUL / 呼吸光譜環', 40, 76); g.fillStyle = DIM; g.font = `500 22px ${CJK}`; g.fillText('共振呼吸 5-5 · 一分鐘 6 口 · 跟著光走', 40, 114);
  [['口數', `${S.n}/${S.NB}`], ['每分', '6'], ['節奏', '5-5'], ['已跟', `${Math.floor(S.el)} 秒`]].forEach(([kk, v], i) => { const x = 40 + i * 255; g.fillStyle = DIM; g.font = `600 20px ${CJK}`; g.fillText(kk, x, 160); g.fillStyle = i === 3 ? SAL : CR; g.font = `700 40px ${MONO}`; g.fillText(v, x, 204);
    g.fillStyle = 'rgba(62,90,75,.5)'; g.fillRect(x, 220, 220, 3); if (i === 0 || i === 3) { g.fillStyle = SAL; g.fillRect(x, 220, 220 * S.prog, 3); } });
  const panel = (x, y, w, h, t) => { g.fillStyle = 'rgba(14,14,34,.94)'; g.strokeStyle = 'rgba(159,227,176,.25)'; g.lineWidth = 1.5; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); g.fillStyle = AMB; g.font = `700 20px ${MONO}`; g.fillText(t, x + 16, y + 30); };
  panel(40, 1500, 490, 380, '呼吸波形 / WAVE'); g.strokeStyle = SAL; g.lineWidth = 3; g.beginPath();
  const wy = (i) => 1690 - Math.sin(i / 100 * Math.PI * 2 * 3 - Math.PI / 2) * -90;
  for (let i = 0; i <= 100; i++) { const x = 60 + i * 4.5; i ? g.lineTo(x, wy(i)) : g.moveTo(x, wy(i)); } g.stroke();
  { const i = (S.el % 10) / 10 * (100 / 3) + Math.floor((S.el % 30) / 10) * (100 / 3); g.fillStyle = AMB; g.beginPath(); g.arc(60 + i * 4.5, wy(i), 11, 0, 7); g.fill(); }
  g.fillStyle = DIM; g.font = `500 22px ${MONO}`; g.fillText('IN 5s ─── OUT 5s', 60, 1850);
  panel(550, 1500, 490, 380, '今天放進環裡的 / LOG');
  ['起床', '通勤', '午餐後', '開會前', '下班路上', '現在'].forEach((t, i) => { const y = 1570 + i * 50; let s = ''; if (i < S.done) s = '✓'; else if (i === S.n - 1 && !S.pre) s = IN ? '吸…' : '吐…';
    g.font = `500 24px ${MONO}`; g.fillStyle = DIM; g.fillText(String(i + 1).padStart(2, '0'), 570, y); g.font = `600 28px ${CJK}`; g.fillStyle = CR; g.fillText(t, 630, y); g.fillStyle = s === '✓' ? AMB : SAL; g.fillText(s, 960, y); });
  g.fillStyle = 'rgba(8,10,28,.75)'; g.fillRect(0, 1350, W, 110); g.fillStyle = '#fff'; g.font = `700 50px ${CJK}`; g.textAlign = 'center'; g.fillText(S.cap.zh, W / 2, 1424); g.textAlign = 'left';
  return [AW(S, FX - 10, FY, 0.3125)];
};

// ───────────── 04 感謝星圖 ─────────────
D['04'] = (g, S) => {
  const R = rnd(3), BG = '#080a1c', GOLD = '#ffcf7a', BLUE = '#8fb4ff', TX = '#e9edff', DIM = '#4a5585', CJ = CJK;
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { const a = R(), x = R() * W, y = R() * H; g.fillStyle = `rgba(200,215,255,${a * 0.5 * (0.7 + 0.3 * Math.sin(S.t * 1.5 + i))})`; g.fillRect(x, y, 1.6, 1.6); }
  const CX = 540, CY = 960, names = S.TL.names.concat(['小時候的狗', '醫生']), ang = [[-0.5, 330], [0.35, 360], [1.05, 340], [1.75, 370], [2.5, 330], [3.2, 360], [3.9, 340], [4.6, 360]];
  const pill = (x, y, t, fg, bd, bgc, fs = 28) => { g.font = `600 ${fs}px ${CJ}`; const w = g.measureText(t).width + 44; g.fillStyle = bgc; g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - fs * 0.95, w, fs * 1.75, 12); g.fill(); g.stroke(); g.fillStyle = fg; g.fillText(t, x - w / 2 + 22, y + fs * 0.3); };
  let lit = 0;
  names.forEach((t, i) => { const [a, r] = ang[i], x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * 1.35;
    const on = S.post ? i < S.NB : i < S.n - 1 || (i === S.n - 1 && S.p === 'out'), cur = !S.pre && !S.post && i === S.n - 1 && S.p === 'in', glow = on && i === S.n - 1 && S.p === 'out' ? Math.sin(Math.PI * Math.min(1, S.u * 1.5)) : 0; if (on) lit++;
    for (let j = 0; j < 40; j++) { const aa = R() * 6.28, rr = 20 + R() * 70, r3 = R(), sz = R(); g.fillStyle = on ? `rgba(255,207,122,${0.2 + r3 * 0.6})` : cur ? `rgba(143,180,255,${0.2 + r3 * 0.5})` : `rgba(74,85,133,${0.3 + r3 * 0.4})`; g.beginPath(); g.arc(x + Math.cos(aa) * rr * (1 + glow * 0.3), y + Math.sin(aa) * rr * (1 + glow * 0.3), 1.5 + sz * 2.5, 0, 7); g.fill(); }
    g.strokeStyle = on ? 'rgba(255,207,122,.75)' : cur ? BLUE : 'rgba(74,85,133,.5)'; g.lineWidth = on ? 3 : cur ? 4 : 1.5; g.setLineDash(on || cur ? [] : [6, 8]);
    g.beginPath(); g.moveTo(CX, CY); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    if (cur) { const u = sm(S.u); g.fillStyle = '#fff'; g.shadowColor = BLUE; g.shadowBlur = 30; g.beginPath(); g.arc(CX + (x - CX) * (0.35 + 0.65 * u), CY + (y - CY) * (0.35 + 0.65 * u), 11, 0, 7); g.fill(); g.shadowBlur = 0; }
    g.fillStyle = on ? GOLD : cur ? BLUE : DIM; g.shadowColor = g.fillStyle; g.shadowBlur = on || cur ? 24 + glow * 40 : 0; g.beginPath(); g.arc(x, y, (on || cur ? 13 : 8) + glow * 8, 0, 7); g.fill(); g.shadowBlur = 0;
    pill(x, y - 52, t + '/', on ? GOLD : cur ? '#fff' : DIM, on ? 'rgba(255,207,122,.6)' : cur ? BLUE : 'rgba(74,85,133,.6)', 'rgba(11,16,38,.9)', 26); });
  g.fillStyle = 'rgba(11,16,38,.6)'; g.beginPath(); g.arc(CX, CY, 150, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, 150, 0, 7); g.stroke();
  g.fillStyle = TX; g.font = `800 42px ${MONO}`; g.fillText('THANKS MAP', 40, 80); g.fillStyle = GOLD; g.font = `800 42px ${CJ}`; g.fillText('感謝星圖', 330, 80);
  g.fillStyle = DIM; g.font = `500 24px ${MONO}`; g.fillText(`stars ${lit}/8 · links ${lit} · breath 4-6`, 40, 124);
  const [sc] = secs(S), nm = names[Math.min(S.n, S.NB) - 1];
  if (!S.post) pill(CX, 1500, S.p === 'in' ? `吸 ${sc} / 4 秒 · 想起第 ${S.n} 個人` : `吐 ${sc} / 6 秒 · 謝謝${nm}`, '#fff', S.p === 'in' ? BLUE : GOLD, 'rgba(11,16,38,.95)', 30);
  g.font = `700 52px ${CJ}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(S.cap.zh, W / 2, 1650); g.textAlign = 'left';
  return [AW(S, CX, CY - 20, 0.42)];
};

// ───────────── 05 一口氣，傳給家人 ─────────────
D['05'] = (g, S) => {
  const BG = '#080a1c', TC = '#c8643b', SAGE = '#7d9b76', INK = '#ece8ff', DIM = '#6f6a9a', HX = 760, HY = 900;
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  g.fillStyle = INK; g.font = `800 44px ${CJK}`; g.fillText('一口氣，傳給家人', 60, 110); g.fillStyle = DIM; g.font = `500 26px ${MONO}`; g.fillText('family_link/ · 4 members · breath 4-6', 60, 156);
  const mem = [['calmar', 'Calmar'], ['sereno', 'Sereno'], ['aire', 'Aire'], ['scallop', '小扇貝']], TG = S.post ? 99 : S.n - 1, chars = [];
  const pill = (x, y, t, fg, bd, bgc, fs = 28) => { g.font = `600 ${fs}px ${CJK}`; const w = g.measureText(t).width + 44; g.fillStyle = bgc; g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - fs * 0.95, w, fs * 1.75, 12); g.fill(); g.stroke(); g.fillStyle = fg; g.fillText(t, x - w / 2 + 22, y + fs * 0.3); };
  mem.forEach(([who, name], i) => { const x = 220, y = 380 + i * 370, got = i < S.done, act = i === TG && !S.pre;
    const st = got ? '已收到 ✓' : act ? (S.p === 'out' ? '傳送中…' : '準備收…') : '等一下';
    g.strokeStyle = act ? TC : got ? SAGE : DIM; g.lineWidth = act ? 4 : 3; g.setLineDash([10, 12]); g.lineDashOffset = act && S.p === 'out' ? S.t * 40 : 0; g.beginPath(); g.moveTo(HX - 130, HY); g.bezierCurveTo(560, HY, 500, y, x + 110, y); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    if (act && S.p === 'out') for (let j = 0; j < 3; j++) { const u = Math.min(1, Math.max(0, sm(S.u) * 1.15 - j * 0.07)), p0 = [HX - 130, HY], p1 = [560, HY], p2 = [500, y], p3 = [x + 110, y];
      const bx = (1 - u) ** 3 * p0[0] + 3 * (1 - u) ** 2 * u * p1[0] + 3 * (1 - u) * u * u * p2[0] + u ** 3 * p3[0], by = (1 - u) ** 3 * p0[1] + 3 * (1 - u) ** 2 * u * p1[1] + 3 * (1 - u) * u * u * p2[1] + u ** 3 * p3[1];
      g.fillStyle = TC; g.globalAlpha = 1 - j * 0.25; g.shadowColor = TC; g.shadowBlur = 20; g.beginPath(); g.arc(bx, by, 14 - j * 3, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1; }
    const rec = act && S.p === 'out' && S.u > 0.9 ? (S.u - 0.9) / 0.1 : 0;
    g.fillStyle = '#14163a'; g.strokeStyle = act ? TC : got ? SAGE : '#2c2f5c'; g.lineWidth = 3 + rec * 4; g.shadowColor = TC; g.shadowBlur = rec * 30; g.beginPath(); g.roundRect(x - 110, y - 110, 220, 220, 36); g.fill(); g.stroke(); g.shadowBlur = 0;
    chars.push(window.aw7family({ who, x, y: y - (who === 'scallop' ? 10 : 35), s: who === 'scallop' ? 0.26 : 0.19, f: 6, fill: 0.5, state: 'ready', lively: 1 }));
    g.fillStyle = INK; g.font = `700 28px ${CJK}`; g.textAlign = 'center'; g.fillText(name, x, y + 150); g.fillStyle = act ? TC : got ? SAGE : DIM; g.font = `600 24px ${CJK}`; g.fillText(st, x, y + 186); g.textAlign = 'left'; });
  g.fillStyle = '#14163a'; g.strokeStyle = TC; g.lineWidth = 4; g.beginPath(); g.arc(HX, HY, 170, 0, 7); g.fill(); g.stroke();
  const pulse = S.p === 'in' ? sm(S.u) : 1 - sm(S.u);
  g.strokeStyle = `rgba(200,100,59,${0.15 + 0.3 * pulse})`; g.lineWidth = 2; for (const r of [210, 250]) { g.beginPath(); g.arc(HX, HY, r + pulse * 12, 0, 7); g.stroke(); }
  chars.push(AW(S, HX, HY - 25, 0.44));
  const [sc] = secs(S); if (!S.post) pill(HX, HY + 230, S.p === 'out' ? `吐 ${sc} / 6 秒 → ${mem[TG][1]}` : `吸 ${sc} / 4 秒 · 存一口`, '#fff', TC, S.p === 'out' ? TC : '#14163a', 30);
  g.fillStyle = INK; g.font = `700 52px ${CJK}`; g.textAlign = 'center'; g.fillText(S.cap.zh, W / 2, 1850); g.textAlign = 'left';
  return chars;
};

// ───────────── 06 呼吸技能庫 ─────────────
D['06'] = (g, S) => {
  const BG = '#080a1c', PE = '#ffb38a', RO = '#f07fa0', TX = '#f6e6ec', DIM = '#6f6a9a', OUTP = S.p === 'out';
  const pill = (x, y, t, fg, bd, bgc, fs = 28) => { g.font = `600 ${fs}px ${CJK}`; const w = g.measureText(t).width + 44; g.fillStyle = bgc; g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - fs * 0.95, w, fs * 1.75, 12); g.fill(); g.stroke(); g.fillStyle = fg; g.fillText(t, x - w / 2 + 22, y + fs * 0.3); };
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  g.fillStyle = PE; g.fillRect(50, 60, 56, 56); g.fillStyle = BG; g.font = `800 28px ${MONO}`; g.fillText('FF', 60, 98);
  g.fillStyle = TX; g.font = `800 42px ${MONO}`; g.fillText('BREATH-SKILLS', 126, 102); 
  g.fillStyle = DIM; g.font = `500 26px ${CJK}`; g.fillText('★ 這週  ·  放鬆、睡眠、專注、親子、運動', 60, 160);
  const CX = 330, CY = 520, RR = 210, total = 128 + S.done, goal = 168, bump = OUTP && S.u > 0.97 ? 1 : 0;
  g.strokeStyle = 'rgba(90,86,140,.5)'; g.lineWidth = 22; g.beginPath(); g.arc(CX, CY, RR, 0, 7); g.stroke();
  const segs = [[RO, 0.32 + 0.01 * S.done], [PE, 0.22], ['#c9a3ff', 0.12], ['#9fe3b0', 0.1]]; let a = -Math.PI / 2;
  segs.forEach(([col, f]) => { g.strokeStyle = col; g.beginPath(); g.arc(CX, CY, RR, a, a + f * Math.PI * 2 - 0.03); g.stroke(); a += f * Math.PI * 2; });
  const sc_ = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (S.t - S.lastDoneT) / 0.5)));
  g.save(); g.translate(CX, CY + 50); g.scale(sc_, sc_); g.fillStyle = TX; g.font = `800 150px ${MONO}`; g.textAlign = 'center'; g.fillText(String(total), 0, 0); g.restore();
  g.fillStyle = DIM; g.font = `600 32px ${CJK}`; g.textAlign = 'center'; g.fillText('口 / 目標 ' + goal, CX, CY + 110); g.textAlign = 'left';
  const fol = [['放鬆 4-6', 41 + S.done, RO], ['睡眠 4-7-8', 28, PE], ['專注 方塊 4-4-4-4', 16, '#c9a3ff'], ['親子 吸2吐2', 13, '#9fe3b0'], ['共振 5-5', 18, RO], ['運動 吸4停2吐6', 12, PE]];
  fol.forEach(([t, n, col], i) => { const y = 340 + i * 66; g.fillStyle = col; g.fillRect(600, y - 22, 26, 20); g.fillRect(600, y - 26, 12, 6); g.fillStyle = TX; g.font = `600 28px ${CJK}`; g.fillText(t + '/', 642, y); g.fillStyle = i ? DIM : PE; g.font = `600 26px ${MONO}`; g.fillText(String(n), 990, y); });
  g.fillStyle = 'rgba(255,179,138,.08)'; g.strokeStyle = 'rgba(255,179,138,.3)'; g.lineWidth = 2; g.beginPath(); g.roundRect(50, 800, 980, 220, 14); g.fill(); g.stroke();
  g.fillStyle = DIM; g.font = `600 24px ${MONO}`; g.fillText(OUTP ? 'saving breath…' : 'loading next breath', 80, 850);
  g.fillStyle = PE; g.font = `700 32px ${MONO}`; g.fillText('$ breathe --method 4-6 --count 1', 80, 910);
  const dur = OUTP ? 6 : 4; g.fillStyle = 'rgba(90,86,140,.5)'; g.fillRect(80, 950, 860, 22); g.fillStyle = OUTP ? PE : RO; g.fillRect(80, 950, 860 * (S.post ? 1 : S.u), 22);
  g.fillStyle = TX; g.font = `600 24px ${MONO}`; if (!S.post) g.fillText(`${OUTP ? '吐' : '吸'} ${(S.u * dur).toFixed(1)} / ${dur} 秒`, 790, 850);
  for (let i = 0; i < S.NB; i++) { g.fillStyle = i < S.done ? PE : 'rgba(90,86,140,.6)'; g.beginPath(); g.arc(540 - 150 + i * 60, 1610, 14, 0, 7); g.fill(); }
  g.fillStyle = DIM; g.font = `600 24px ${CJK}`; g.textAlign = 'center'; g.fillText(`今天 ${S.done} / ${S.NB} 口`, W / 2, 1660); g.textAlign = 'left';
  if (S.done >= S.NB) pill(540, 1100, '★ 今天存滿 6 口', BG, '#9fe3b0', '#9fe3b0', 34);
  pill(540, 1540, `第 ${128 + Math.min(S.n, S.NB)} 口 · 放鬆 4-6`, BG, PE, PE, 30);
  g.fillStyle = TX; g.font = `700 52px ${CJK}`; g.textAlign = 'center'; g.fillText(S.cap.zh, W / 2, 1740); g.textAlign = 'left';
  return [AW(S, 540, 1260, 0.5)];
};
window.VDRAW = D;
})();
