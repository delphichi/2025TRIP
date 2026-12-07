/* Awaluz7 標準造型（固定 IP，2026-10-26）— 所有 2D 影片共用這一個函式，不准重畫。
   ＝ CalmQuest LV4 衝浪的身體（ad/src/OctoV2.tsx：高圓頂頭＋斑點高光、大星空眼＋睫毛、6 隻短捲觸手＋吸盤、腮紅）
   ＋ 10/24 最新 Vision Pro 面罩（品牌/gen_logo.js simple 彩色版＝logo-simple-color.svg）
   用法（瀏覽器或 node 都可）：
     awaluz7({ state, x, y, s, f, fill, lively, flip })  → 回傳一段 <g> SVG 字串（自帶 defs，可在同一張圖放很多隻）
     view：'front'（預設）｜'back' 背影（11/07，跟拍用）
     state：'in' 吸（睜大、嘴 o）｜'hold' 停（半闔專注）｜'out' 吐（閉眼、吹氣泡）｜'rest' 休息（閉眼微笑）｜'happy' 開心（^^）｜'shock' 驚訝
     pose：'idle'|'crouch'|'stretch'|'push'|'sit'|'jump'|'wave' 或 aw7Tween(a,b,u)／aw7PoseAt([[秒,姿勢],…], t) 補出來的姿勢
     x,y 位置；s 縮放（1＝頭寬約 540px）；f 影格（觸手擺動）；fill 0–1 吸飽程度（觸手張開、嘴 o 大小）；lively 觸手活潑度；flip 左右翻
   原點在頭的中心，觸手往下約 +360。 */
(function (root) {
  const INK = '#3b2466';
  const HEAD = 'M-235,40 C-268,-110 -205,-298 0,-298 C205,-298 268,-110 235,40 C228,170 130,212 0,212 C-130,212 -228,170 -235,40 Z';
  const VISOR = 'M-150,0 C-150,-56 -116,-80 -60,-84 C-20,-87 20,-87 60,-84 C116,-80 150,-56 150,0 C150,48 122,68 80,68 C50,68 36,56 22,42 C12,32 -12,32 -22,42 C-36,56 -50,68 -80,68 C-122,68 -150,48 -150,0 Z';
  const VT = 'translate(0,12) scale(1.6,1.42)';
  let uid = 0;

  /* ── 關鍵姿勢庫：6 隻觸手（左外→右外）的張角 a0、捲曲 curl、長度倍率 len ＋ 身體位移 dy、壓扁 sq、傾斜 rot ──
     a0：0＝往正下、90＝往外水平、>90＝往上；curl 越大尖端越捲 */
  const P6 = (a, c, l) => ({ a0: a, curl: c, len: l });
  const POSES = {
    idle:    { ...P6([36, 20, 4, 4, 20, 36], [230, 200, 170, 170, 200, 230], [1, 1, 1, 1, 1, 1]), dy: 0, sq: 1, rot: 0 },          /* 待機 */
    crouch:  { ...P6([60, 40, 18, 18, 40, 60], [260, 240, 220, 220, 240, 260], [0.8, 0.8, 0.8, 0.8, 0.8, 0.8]), dy: 40, sq: 0.88, rot: 0 }, /* 蹲下蓄力 */
    stretch: { ...P6([70, 45, 14, 14, 45, 70], [120, 110, 100, 100, 110, 120], [1.15, 1.15, 1.15, 1.15, 1.15, 1.15]), dy: -40, sq: 1.07, rot: 0 }, /* 吸飽伸展 */
    push:    { ...P6([20, 10, 2, 40, 80, 105], [200, 180, 160, 60, 30, 20], [0.9, 0.9, 1, 1.2, 1.3, 1.3]), dy: 0, sq: 1, rot: -6 },  /* 往右推出（發射）*/
    sit:     { ...P6([85, 78, 70, 70, 78, 85], [70, 60, 50, 50, 60, 70], [1, 1, 1, 1, 1, 1]), dy: 70, sq: 0.94, rot: 0 },          /* 坐下休息 */
    jump:    { ...P6([12, 8, 3, 3, 8, 12], [40, 30, 20, 20, 30, 40], [1.15, 1.15, 1.15, 1.15, 1.15, 1.15]), dy: -90, sq: 1.08, rot: 0 }, /* 跳起 */
    wave:    { ...P6([36, 20, 4, 4, 20, 150], [230, 200, 170, 170, 200, 60], [1, 1, 1, 1, 1, 1.1]), dy: 0, sq: 1, rot: 3 },       /* 揮手 */
  };
  /* 補間：兩個姿勢之間每個數字都用 smoothstep 內插；u＝0..1 */
  const sm = u => u * u * (3 - 2 * u);
  function tween(a, b, u) {
    const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b, e = sm(Math.min(1, Math.max(0, u)));
    const L = (x, y) => x + (y - x) * e, LA = (x, y) => x.map((v, i) => L(v, y[i]));
    return { a0: LA(A.a0, B.a0), curl: LA(A.curl, B.curl), len: LA(A.len, B.len), dy: L(A.dy, B.dy), sq: L(A.sq, B.sq), rot: L(A.rot, B.rot) };
  }
  /* 依時間表取姿勢：keys＝[[秒, 姿勢名], …] → 補好的姿勢 */
  function poseAt(keys, t) {
    if (t <= keys[0][0]) return POSES[keys[0][1]];
    for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return tween(keys[i][1], keys[i + 1][1], (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    return POSES[keys[keys.length - 1][1]];
  }

  /* 觸手：沿中心線積分、由粗到細、末端往外捲（照 OctoV2）*/
  function tentacle(bx, side, a0, curl, len, wig) {
    const n = 36, ds = len / n, pts = [];
    let x = bx, y = 150;
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = side * (a0 + curl * Math.pow(s, 2.3)) + wig * s, w = 52 * (1 - s) + 14;
      pts.push({ x, y, a, w });
      x += Math.sin(a * Math.PI / 180) * ds; y += Math.cos(a * Math.PI / 180) * ds;
    }
    const off = (p, k) => { const r = p.a * Math.PI / 180; return [p.x + Math.cos(r) * k, p.y - Math.sin(r) * k]; };
    const L = pts.map(p => off(p, p.w / 2)), R = pts.map(p => off(p, -p.w / 2)), tip = pts[n];
    const d = `M${L.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L')} A${tip.w / 2},${tip.w / 2} 0 0 1 ${R[n][0].toFixed(1)},${R[n][1].toFixed(1)} L${R.slice().reverse().map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L')} Z`;
    const suckers = pts.filter((_, i) => i > n * 0.38 && i % 4 === 0).map(p => { const [sx, sy] = off(p, side * p.w * 0.2); return { x: sx, y: sy, r: p.w * 0.2, a: p.a }; });
    const hi = pts.slice(2, Math.round(n * 0.7)).map(p => off(p, -side * p.w * 0.22));
    return { d, suckers, hi };
  }

  function eye(x, state, id) {
    const o = x > 0 ? 1 : -1;
    const closed = (up) => `<path d="M${x - 50},${up ? 24 : 10} Q${x},${up ? -18 : 52} ${x + 50},${up ? 24 : 10}" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      [0, 1, 2].map(j => `<path d="M${x + o * (34 + j * 8)},${(up ? 10 : 18) - j * 6} l${o * (14 + j * 2)},${-6 - j * 4}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('');
    if (state === 'out' || state === 'rest') return closed(false);
    if (state === 'happy') return closed(true);
    const big = state === 'shock' ? 1.08 : 1;
    const open = `<g transform="translate(${x},10) scale(${big}) translate(${-x},-10)">
      <ellipse cx="${x}" cy="10" rx="68" ry="74" fill="url(#${id}eye)"/><ellipse cx="${x}" cy="10" rx="68" ry="74" fill="url(#${id}eyeLow)"/>
      ${[[-24, 8, 2.8], [20, 22, 2.2], [-6, 40, 2], [30, -6, 1.7], [-34, 30, 1.5], [8, 56, 1.8], [38, 36, 1.5], [-18, 58, 1.4]].map(([sx, sy, r]) => `<circle cx="${x + sx * o}" cy="${sy}" r="${r}" fill="#fff" opacity="0.9"/>`).join('')}
      <path d="M${x + 24 * o},-22 l4,13 l13,4 l-13,4 l-4,13 l-4,-13 l-13,-4 l13,-4 Z" fill="#fff"/>
      <ellipse cx="${x - 22 * o}" cy="-24" rx="22" ry="19" fill="#fff"/><circle cx="${x + 20 * o}" cy="46" r="8" fill="#fff" opacity="0.85"/>
      <ellipse cx="${x}" cy="10" rx="68" ry="74" fill="none" stroke="${INK}" stroke-width="6"/></g>`;
    const lashes = (y0) => [0, 1, 2].map(j => `<path d="M${x + o * (50 + j * 10)},${y0 + j * 15} q${o * 16},-4 ${o * 24},${-16 + j * 3}" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
    if (state === 'hold') {   /* 半闔專注：上眼皮蓋住上半，平直眼線 */
      return `<clipPath id="${id}lid${o}"><rect x="${x - 80}" y="-6" width="160" height="110"/></clipPath><g clip-path="url(#${id}lid${o})">${open}</g>
        <path d="M${x - 72},-6 Q${x},-14 ${x + 72},-6" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>${lashes(-20)}`;
    }
    return open + `<path d="M${x - 70},-4 Q${x},-80 ${x + 70},-4" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>${lashes(-40)}`;
  }

  function awaluz7(opt = {}) {
    const { state = 'in', x = 0, y = 0, s = 1, f = 0, fill = state === 'in' ? 0.8 : state === 'hold' ? 1 : 0.3, lively = 1, flip = false, pose = null, view = 'front' } = opt;
    const P = pose ? (typeof pose === 'string' ? POSES[pose] : pose) : null;
    const id = `aw7${uid++}`;
    const calm = state === 'out' || state === 'rest';
    /* 10/31：面罩框線（螢幕像素）跟著角色大小縮，角色小時白框才不會被深紫線吃掉 */
    /* 11/10 根治：面罩框線跟著角色等比例縮放。原本 non-scaling-stroke＋vsw 只看 s，呼叫端用外層 scale(k) 縮小時框線不縮 → 小章魚面罩變粗變紫（EP1–6 都中）。
       現在不管用 s 還是外層 transform 縮放，看起來都跟 logo 一樣；kit/check_awaluz7.js 擋回歸（make_breath check 會跑）。 */
    const spread = 0.4 + 0.6 * fill;
    const legs = [[-150, -1, 2], [-92, -1, 1], [-32, -1, 0], [32, 1, 0], [92, 1, 1], [150, 1, 2]];
    const dy = P ? P.dy : 0, sq = P ? P.sq : 1, rot = P ? P.rot : 0;
    let g = `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(0,${dy}) rotate(${rot}) scale(${1 + (1 - sq) * 0.5},${sq})"><defs>
      <radialGradient id="${id}head" cx="0.36" cy="0.22" r="0.95"><stop offset="0" stop-color="#ffeef7"/><stop offset="0.35" stop-color="#fbc4df"/><stop offset="0.75" stop-color="#ef9fca"/><stop offset="1" stop-color="#cf78b0"/></radialGradient>
      <linearGradient id="${id}leg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b3d6"/><stop offset="1" stop-color="#e48fc0"/></linearGradient>
      <radialGradient id="${id}eye" cx="0.5" cy="0.38" r="0.75"><stop offset="0" stop-color="#8d7cf0"/><stop offset="0.45" stop-color="#4c3aa8"/><stop offset="0.85" stop-color="#241a63"/><stop offset="1" stop-color="#150f40"/></radialGradient>
      <linearGradient id="${id}eyeLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3b8ff" stop-opacity="0"/><stop offset="1" stop-color="#e3b8ff" stop-opacity="0.85"/></linearGradient>
      <linearGradient id="${id}glass" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#dff3ff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#cfc6ff" stop-opacity="0.16"/><stop offset="1" stop-color="#b9a8ff" stop-opacity="0.3"/></linearGradient>
      <pattern id="${id}knit" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#b9b2d6"/><path d="M0,4 L4,0 M4,8 L8,4" stroke="#d6d1ea" stroke-width="2"/></pattern>
      <clipPath id="${id}clip"><path d="${HEAD}"/></clipPath></defs>`;
    /* 觸手 */
    legs.forEach(([bx, side, k], i) => {
      let a0 = (4 + k * 16) * spread + (lively - 1) * 9 * Math.sin(f / 7 + i * 1.1);
      let curl = 170 + k * 30 + (lively - 1) * 22 * Math.sin(f / 8 + i * 0.9);
      let len = (250 + (2 - k) * 16) * 0.8;
      if (P) { a0 = P.a0[i]; curl = P.curl[i]; len = (250 + (2 - k) * 16) * 0.8 * P.len[i]; }
      const wig = Math.sin(f / (10 / Math.sqrt(lively)) + i * 1.3) * (calm ? 9 : 5) * lively;
      const t = tentacle(bx, side, a0, curl, len, wig);
      g += `<path d="${t.d}" fill="url(#${id}leg)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <polyline points="${t.hi.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.45"/>` +
        t.suckers.map(u => `<g transform="translate(${u.x.toFixed(1)},${u.y.toFixed(1)}) rotate(${(-u.a).toFixed(1)})"><ellipse rx="${(u.r * 1.15).toFixed(1)}" ry="${u.r.toFixed(1)}" fill="#fde3f0" stroke="#c76aa3" stroke-width="2.5"/><ellipse rx="${(u.r * 0.45).toFixed(1)}" ry="${(u.r * 0.4).toFixed(1)}" fill="#e9a3c9"/></g>`).join('');
    });
    /* 頭：漸層＋斑點＋底部陰影＋邊緣反光 → 外框 → 頭頂高光 */
    g += `<path d="${HEAD}" fill="url(#${id}head)"/><g clip-path="url(#${id}clip)">
      ${[[160, -170, 24], [196, -118, 16], [180, -222, 12], [212, -70, 10], [126, -230, 9]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r * 1.15}" fill="#d9789f" opacity="0.42"/>`).join('')}
      <ellipse cx="0" cy="236" rx="270" ry="80" fill="#b9629d" opacity="0.22"/><path d="M200,-120 C232,-60 238,0 226,40" stroke="#fff" stroke-width="8" fill="none" opacity="0.35" stroke-linecap="round"/></g>
      <path d="${HEAD}" fill="none" stroke="${INK}" stroke-width="9"/>
      <ellipse cx="-96" cy="-196" rx="66" ry="28" fill="#fff" opacity="0.75" transform="rotate(-28,-96,-196)"/><ellipse cx="-6" cy="-252" rx="18" ry="10" fill="#fff" opacity="0.7" transform="rotate(-8,-6,-252)"/><circle cx="-172" cy="-120" r="9" fill="#fff" opacity="0.6"/>`;
    /* 11/07 背影（男友視角跟拍用）：不畫臉，後腦勺斑點＋針織頭帶繞到後面 */
    if (view === 'back') {
      g += `<g clip-path="url(#${id}clip)">${[[-120, -150, 22], [90, -190, 16], [150, -60, 12], [-60, -240, 10], [-170, -40, 14]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r * 1.15}" fill="#d9789f" opacity="0.42"/>`).join('')}</g>
        <path d="M-252,-14 Q0,40 252,-14 L248,44 Q0,100 -248,44 Z" fill="url(#${id}knit)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      return g + '</g>';
    }
    /* Vision Pro 面罩（10/31 用戶規則：外框永遠白色、框內反光一律灰色）：兩側針織頭帶 → 銀白外框底 → 內圈臉色 → 眼睛 → 透亮玻璃 → 深紫雙框線 → 反光 */
    g += [-1, 1].map(o => `<rect x="${o > 0 ? 236 : -262}" y="-22" width="26" height="62" rx="10" fill="url(#${id}knit)" stroke="${INK}" stroke-width="7"/>`).join('');
    g += `<path d="${VISOR}" transform="${VT}" fill="#ffffff"/><path d="${VISOR}" transform="${VT} scale(0.89,0.86)" fill="#f7c3de"/>`;
    g += eye(-98, state, id) + eye(98, state, id);
    g += `<path d="${VISOR}" transform="${VT} scale(0.89,0.86)" fill="url(#${id}glass)"/>
      <path d="${VISOR}" transform="${VT}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="${VISOR}" transform="${VT} scale(0.89,0.86)" fill="none" stroke="${INK}" stroke-width="3.05" stroke-linejoin="round"/>
      <path d="M-136,-72 C-55,-82 55,-82 132,-72" fill="none" stroke="#9a98a8" stroke-width="6" stroke-linecap="round" stroke-dasharray="140 20 16 20" opacity="0.9"/>
      <path d="M-188,-30 C-191,-10 -189,10 -184,26" fill="none" stroke="#9a98a8" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      <rect x="-212" y="-118" width="46" height="22" rx="11" fill="${INK}" transform="rotate(-26 -189 -107)"/>`;
    /* 腮紅＋嘴 */
    g += `<ellipse cx="-130" cy="140" rx="30" ry="13" fill="#ff86b6" opacity="0.45"/><ellipse cx="130" cy="140" rx="30" ry="13" fill="#ff86b6" opacity="0.45"/>`;
    if (state === 'in') g += `<ellipse cx="0" cy="152" rx="${10 + 6 * fill}" ry="${9 + 7 * fill}" fill="${INK}"/>`;
    else if (state === 'shock') g += `<ellipse cx="0" cy="156" rx="20" ry="24" fill="${INK}"/><ellipse cx="0" cy="166" rx="10" ry="7" fill="#ff86b6"/>`;
    else if (state === 'hold') g += `<path d="M-16,150 L16,150" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
    else if (state === 'out') g += `<ellipse cx="0" cy="152" rx="9" ry="8" fill="${INK}"/>${[[44, 120, 12], [70, 96, 8], [92, 74, 10]].map(([a, b, r]) => `<circle cx="${a}" cy="${b + 20}" r="${r}" fill="#e8f7ff" stroke="${INK}" stroke-width="4"/>`).join('')}`;
    else if (state === 'happy') g += `<path d="M-30,140 Q0,180 30,140 Z" fill="${INK}"/><path d="M-14,160 Q0,170 14,160" stroke="#ff86b6" stroke-width="6" fill="none"/>`;
    else g += `<path d="M-24,144 Q0,166 24,144" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    return g + '</g>';
  }
  root.awaluz7 = awaluz7; root.AW7_POSES = POSES; root.aw7Tween = tween; root.aw7PoseAt = poseAt;
  if (typeof module !== 'undefined') module.exports = { awaluz7, POSES, tween, poseAt };
})(typeof window !== 'undefined' ? window : globalThis);
