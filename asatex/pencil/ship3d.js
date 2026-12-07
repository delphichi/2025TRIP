// 三桅帆船 3D 骨架 → 鉛筆／色鉛筆筆觸（2026-11-30）
// 用法：drawShip(ctx, {x, y, s, yaw, pitch, color, seed})  x,y＝畫面上水線中心；s＝縮放；yaw＝船頭方向（0＝船頭朝右、側面）
// 做法：船身＝橫切面拉成網格、帆＝鼓起的曲面格、桅／桁／繩＝線；全部投影成 2D 後由遠到近畫（畫家演算法），
//      每個面依受光決定紙色深淺＋排線，邊用抖動鉛筆線。任何角度都是同一艘船。
(function () {
  const L = 20, B = 6.2, KEEL = -6, WL = -3.6;
  const sheer = (x) => (x < 0 ? 5.5 * Math.pow(-x / L, 2.4) : 2.6 * Math.pow(x / L, 2.2));
  const halfB = (x) => B * Math.pow(Math.max(1 - Math.pow(Math.abs(x / L), x < 0 ? 4 : 2.2), 0), 0.5) + (x < 0 ? 1.2 * Math.pow(-x / L, 3) : 0);
  const MASTS = [[11, 44], [0, 50], [-11, 40]];          // x、桅高（從甲板起）
  const SAILS = [[[0.30, 9.0, 10], [0.55, 8.0, 8.2], [0.76, 6.0, 6.2]], [[0.28, 10, 11], [0.52, 9.0, 9.0], [0.74, 6.5, 7.0]], [[0.32, 8.0, 8.6], [0.57, 7.0, 7.0], [0.78, 5.0, 5.4]]]; // 帆底比例高、帆高、半寬

  function build() {
    const F = []; // 面：{p:[[x,y,z]...], kind, col, line?}
    // ---- 船身：橫切面
    const NS = 22, NP = 10, rings = [];
    for (let i = 0; i <= NS; i++) {
      const x = -L + 2 * L * i / NS, b = halfB(x), top = sheer(x), r = [];
      for (let j = 0; j <= NP; j++) { const ph = -Math.PI / 2 + Math.PI * j / NP, c = Math.cos(ph); r.push([x, top - (top - KEEL) * Math.pow(c, 0.65), b * Math.sin(ph) * (0.75 + 0.25 * Math.pow(c, 0.3))]); }
      rings.push(r);
    }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NP; j++) {
      const p = [rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]], ym = (p[0][1] + p[2][1]) / 2;
      const kind = ym < WL - 0.3 ? 'hullLow' : 'hull';
      F.push({ p, kind, plank: true, port: (j === 2 || j === NP - 2) && i > 2 && i < NS - 2 && i % 2 === 0 });
    }
    // 甲板
    for (let i = 0; i < NS; i++) F.push({ p: [rings[i][0], rings[i + 1][0], rings[i + 1][NP], rings[i][NP]], kind: 'deck' });
    // 船尾板（含窗）＋船尾樓
    F.push({ p: rings[0].slice(), kind: 'transom' });
    // 船首斜桅
    F.push({ line: [[L, sheer(L) - 0.5, 0], [L + 13, sheer(L) + 6, 0]], w: 0.55, kind: 'spar' });
    // ---- 桅＋桁＋帆
    MASTS.forEach(([mx, mh], mi) => {
      const y0 = sheer(mx), y1 = y0 + mh;
      F.push({ line: [[mx, y0, 0], [mx, y1, 0]], w: 0.75 - mi * 0.05, kind: 'spar' });
      F.push({ p: [[mx - 2, y0 + mh * 0.42, -2], [mx + 2, y0 + mh * 0.42, -2], [mx + 2, y0 + mh * 0.42, 2], [mx - 2, y0 + mh * 0.42, 2]], kind: 'top' });
      SAILS[mi].forEach(([hb, sh, sw]) => {
        const yb = y0 + mh * hb, yt = yb + sh, brace = 0.62;   // 帆桁斜轉（真帆船會調帆），正側面才看得到帆面
        const ca = Math.cos(brace), sa = Math.sin(brace);
        const P = (u, v) => { // u：-1..1 寬、v：0 底..1 頂；鼓起往船頭
          const z = sw * u * (1 - 0.08 * v), bil = 1.6 * Math.sin(Math.PI * (u + 1) / 2) * Math.sin(Math.PI * Math.min(1, v * 1.1)) + 0.3;
          return [mx + bil * ca - z * sa, yb + sh * v - 0.6 * (1 - Math.cos(Math.PI * u / 2)) * (1 - v), z * ca + bil * sa];
        };
        F.push({ line: [P(-1.08, 1), P(1.08, 1)], w: 0.35, kind: 'spar' });
        const NU = 6, NV = 4, edge = [];
        for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) { const u0 = -1 + 2 * a / NU, u1 = -1 + 2 * (a + 1) / NU, v0 = b / NV, v1 = (b + 1) / NV; F.push({ p: [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], kind: 'sail', seam: true }); }
        for (let a = 0; a <= NU; a++) edge.push(P(-1 + 2 * a / NU, 0)); for (let b = 0; b <= NV; b++) edge.push(P(1, b / NV)); for (let a = NU; a >= 0; a--) edge.push(P(-1 + 2 * a / NU, 1)); for (let b = NV; b >= 0; b--) edge.push(P(-1, b / NV));
        F.push({ outline: edge, kind: 'sailEdge' });
      });
      // 旗
      const fy = y1, fl = [[mx, fy, 0], [mx - 5, fy - 0.6, 0.4], [mx - 4.6, fy - 2.6, 0.2], [mx, fy - 2.4, 0]];
      F.push({ p: fl, kind: 'flag' });
      // 繩：桅頂 → 兩舷
      for (const sd of [-1, 1]) for (const dx of [-4, 0, 4]) F.push({ line: [[mx, y1 * 0.97, 0], [mx + dx - 3, sheer(mx + dx - 3) + 0.5, sd * halfB(mx + dx - 3)]], w: 0.07, kind: 'rope' });
    });
    // 前帆（三角）：前桅頂 → 斜桅
    const fm = MASTS[0], ft = sheer(fm[0]) + fm[1] * 0.7;
    for (const k of [0, 1]) { const tip = [L + 6 + k * 6, sheer(L) + 3 + k * 3, 0], top = [fm[0] + 0.5, ft - k * 8, 0], low = [fm[0] + 4 + k * 3, sheer(fm[0] + 4) + 3 + k * 2, 0];
      F.push({ p: [tip, top, low], kind: 'sail' }); F.push({ outline: [tip, top, low, tip], kind: 'sailEdge' }); F.push({ line: [top, tip], w: 0.08, kind: 'rope' }); }
    return F;
  }
  const GEO = build();

  function drawShip(g, o) {
    const { x: OX, y: OY, s, yaw = 0, pitch = 0.18, color = true } = o;
    let sd = o.seed || 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), DIST = 160;
    const T = ([x, y, z]) => { const X = x * cy - z * sy, Z = x * sy + z * cy; const Y2 = y * cp - Z * sp, Z2 = y * sp + Z * cp; const k = DIST / (DIST + Z2); return [OX + X * s * k, OY - (Y2 - WL * cp) * s * k, Z2]; };
    const Rv = ([x, y, z]) => { const X = x * cy - z * sy, Z = x * sy + z * cy; return [X, y * cp - Z * sp, y * sp + Z * cp]; };
    const LIGHT = (() => { const v = [-0.5, 0.75, -0.45], l = Math.hypot(...v); return v.map((a) => a / l); })();
    const pen = color ? '#3a2f26' : '#2c2c2c';
    const jl = (pts, w, col, a = 0.85, passes = 2) => { for (let k = 0; k < passes; k++) { g.strokeStyle = col; g.globalAlpha = a * (k ? 0.5 : 1); g.lineWidth = w * (k ? 0.7 : 1); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => { const X = x + (R() - 0.5) * 1.1, Y = y + (R() - 0.5) * 1.1; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); } g.globalAlpha = 1; };
    const hatch = (pts, dark, col, ang = 1.05) => {
      if (dark < 0.08) return; g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const gap = Math.max(2, 5.5 - dark * 4.5), ca = Math.cos(ang), sa = Math.sin(ang), D = Math.hypot(x1 - x0, y1 - y0) + 4, cx = (x0 + x1) / 2, cy2 = (y0 + y1) / 2;
      g.strokeStyle = col; g.lineWidth = 1.1; g.globalAlpha = 0.35 + 0.6 * dark;
      for (let t = -D; t < D; t += gap) { g.beginPath(); g.moveTo(cx - sa * t - ca * D, cy2 + ca * t - sa * D); g.lineTo(cx - sa * t + ca * D, cy2 + ca * t + sa * D); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
    };
    const COL = color ? { hull: [150, 96, 58], hullLow: [92, 70, 52], deck: [205, 170, 120], transom: [176, 120, 64], sail: [246, 238, 220], flag: [214, 76, 58], top: [120, 84, 52] }
      : { hull: [236, 230, 216], hullLow: [226, 220, 206], deck: [242, 237, 224], transom: [236, 230, 216], sail: [246, 241, 230], flag: [226, 220, 206], top: [230, 224, 210] };
    // 水面：船底一圈白浪
    g.strokeStyle = color ? 'rgba(90,140,180,.7)' : 'rgba(80,80,80,.6)'; g.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = T([Math.cos(a) * (L + 3 + k * 3), WL, Math.sin(a) * (B + 2 + k * 3)]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.globalAlpha = 0.5 - k * 0.12; g.stroke(); } g.globalAlpha = 1;
    // 投影＋排序（遠的先畫）
    const items = GEO.map((f) => {
      if (f.p) { const P = f.p.map(T), z = P.reduce((a, q) => a + q[2], 0) / P.length; return { f, P, z }; }
      const pts = (f.line || f.outline).map(T); return { f, P: pts, z: pts.reduce((a, q) => a + q[2], 0) / pts.length - (f.kind === 'sailEdge' ? 0.4 : 0) };
    }).sort((a, b) => b.z - a.z);
    for (const { f, P } of items) {
      if (f.p) {
        // 法線（相機空間）→ 受光
        const A = Rv(f.p[0]), Bv = Rv(f.p[1]), C = Rv(f.p[2]);
        const u = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map((a) => a / nl);
        let lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; if (f.kind === 'sail' || f.kind === 'flag') lit = Math.abs(lit); else lit = Math.max(0, n[2] < 0 ? lit : -lit * 0.3 + 0.1);
        const base = COL[f.kind] || COL.hull, k = 0.62 + 0.42 * lit;
        g.fillStyle = `rgb(${base.map((c) => Math.min(255, Math.round(c * k))).join(',')})`;
        g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.8; g.stroke();
        hatch(P, 0.15 + (1 - lit) * (f.kind === 'sail' ? 0.5 : 0.85), color ? (f.kind === 'sail' ? '#a89a80' : '#4a2e1a') : '#555', f.kind === 'sail' ? 1.35 : 1.05);
        if (f.plank) jl([P[0], P[1]], 0.9, pen, 0.45, 1);
        if (f.port) { const m = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2], w = Math.abs(P[1][0] - P[0][0]) * 0.35 + 1, h = 0.55 * s; g.fillStyle = '#1f1712'; g.fillRect(m[0] - w / 2, m[1] - h / 2, w, h); }
        if (f.seam) jl([P[3], P[2]], 0.5, color ? '#b9ab90' : '#999', 0.5, 1);
        if (f.kind === 'transom') { jl([...P, P[0]], 1.4, pen, 0.9); const c = P.reduce((a, q) => [a[0] + q[0] / P.length, a[1] + q[1] / P.length], [0, 0]); g.fillStyle = color ? '#f2c75a' : '#ddd'; for (let k2 = -1; k2 <= 1; k2++) g.fillRect(c[0] + k2 * 0.12 * s * 4 - 0.15 * s, c[1] - 0.5 * s, 0.3 * s, 0.6 * s); }
        if (f.kind === 'flag' || f.kind === 'top') jl([...P, P[0]], 1, pen, 0.8, 1);
      } else if (f.line) jl(P, Math.max(0.6, f.w * s * (f.kind === 'rope' ? 1 : 0.5)), f.kind === 'rope' ? (color ? '#6b5a48' : '#777') : pen, f.kind === 'rope' ? 0.55 : 0.9, f.kind === 'rope' ? 1 : 2);
      else jl(P, 1.2, pen, 0.85, 2);
    }
    // 船身輪廓（舷緣線、水線）
    const sheerL = [], sheerR = [], wl = []; for (let i = 0; i <= 30; i++) { const x = -L + 2 * L * i / 30; sheerL.push(T([x, sheer(x), -halfB(x)])); sheerR.push(T([x, sheer(x), halfB(x)])); }
    const near = Math.sin(yaw) >= 0 ? sheerL : sheerR; jl(near, 1.8, pen, 0.95);
    const keel = []; for (let i = 0; i <= 30; i++) { const x = -L + 2 * L * i / 30; keel.push(T([x, KEEL + 0.2, 0])); } jl(keel, 1.4, pen, 0.6, 1);
    return { bow: T([L - 4, sheer(L - 4) + 0.3, 0]), T };
  }
  window.drawShip = drawShip;
})();
