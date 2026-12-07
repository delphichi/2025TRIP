/* 〈美人魚〉立體骨架人物＋會跟鏡頭轉的世界（2026-11-28）。orbit.html（繞圈）、story.html（整支故事）共用。需先載入 awaluz7.js、mermaid_lib.js */
let F = 1400, D = 14, CAMY = 2.7, HZ = 470;      // 焦距（px）、鏡頭距離、鏡頭高度（身體座標 y，往下為正，腳底 y=8）、海平線
const ZS = 1.6;                                    // 水線在她身後 1.6 單位（世界 -z 是海）
const SUIT = '#2fb7b0', HCOL = { base: '#eab552', shade: '#b97f2e', deep: '#8a5a22', hi: '#ffe49a' };
const SUN_PSI = .3;                               // 太陽方位（0＝正對海）
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let TH = 0, CX = 1140;                             // 目前鏡頭方位、人物畫面中心
// 人物整體變換（游泳躺平、移動）：p' = R·(p − 軸心) + 軸心 + t；只在畫人物時打開
let MODEL = null; const PIVOT = [0, 4, 0];
const mat = { x: a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], y: a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], z: a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]],
  mul: (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), ap: (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), tr: A => [0, 1, 2].map(i => [A[0][i], A[1][i], A[2][i]]) };
const toWorld = p => { if (!MODEL) return p; const q = mat.ap(MODEL.R, [p[0] - PIVOT[0], p[1] - PIVOT[1], p[2] - PIVOT[2]]); return [q[0] + PIVOT[0] + MODEL.t[0], q[1] + PIVOT[1] + MODEL.t[1], q[2] + PIVOT[2] + MODEL.t[2]]; };
const toModelDir = v => MODEL ? mat.ap(mat.tr(MODEL.R), v) : v;
// 投影：世界 (x, y, z) → 螢幕 [sx, sy, 深度(朝鏡頭為正), 每單位像素]
function P(p0) { const [x, y, z] = toWorld(p0); const c = Math.cos(TH), s = Math.sin(TH); const xs = x * c - z * s, d = x * s + z * c, k = F / (D - d); return [CX + xs * k, HZ + (y - CAMY) * k, d, k]; }
const CAM = () => toModelDir([Math.sin(TH), 0, Math.cos(TH)]);
function PW(p) { const m = MODEL; MODEL = null; const r = P(p); MODEL = m; return r; }   // 世界座標投影（背景用）
// 光：夕陽在她左後方（世界方向），換算成螢幕上的 2D 光向
let SUN3 = norm([-Math.sin(SUN_PSI) * .9, -.35, -Math.cos(SUN_PSI) * .9]);
const SUNM = () => toModelDir(SUN3);
const L2 = () => { if (SHEET) return [-.6, -.35]; const c = Math.cos(TH), s = Math.sin(TH); const lx = SUN3[0] * c - SUN3[2] * s; return [Math.max(-1, Math.min(1, lx * 2.5)) || -.4, -.35]; };

/* ───────── 立體骨架 ───────── */
const TORSO = [ // [y, 半寬, 前深, 後深]
  [1.3, .17, .16, .16], [1.42, .5, .26, .26], [1.6, .74, .3, .3], [2.0, .62, .36, .33], [2.4, .55, .34, .3], [2.8, .46, .3, .25],
  [3.1, .44, .29, .24], [3.5, .56, .31, .3], [3.85, .78, .33, .4], [4.15, .72, .28, .38], [4.38, .44, .2, .24]];
const secAt = (row, phi) => { const [y, a, f, b] = row, sn = Math.sin(phi), cs = Math.cos(phi); return [a * Math.sign(sn) * Math.abs(sn) ** .85, y, (cs > 0 ? f : b) * Math.sign(cs) * Math.abs(cs) ** .85]; };
const BALLS = { bustL: [.25, 2.14, .3, .25], bustR: [-.25, 2.14, .3, .25], buttL: [.25, 4.02, -.3, .34], buttR: [-.25, 4.02, -.3, .34], shL: [.7, 1.62, 0, .17], shR: [-.7, 1.62, 0, .17] };
const LIMBS = {
  legR: [[-.34, 4.0, -.02, .46], [-.31, 4.6, 0, .4], [-.24, 5.3, .02, .29], [-.21, 5.85, .02, .21], [-.23, 6.3, -.03, .25], [-.21, 6.95, -.02, .17], [-.19, 7.6, 0, .1], [-.18, 7.86, 0, .09], [-.18, 7.92, .2, .065]],
  legL: [[.34, 4.0, -.02, .46], [.29, 4.6, .04, .4], [.16, 5.3, .1, .29], [.06, 5.85, .14, .21], [.02, 6.3, .09, .25], [-.04, 6.95, .08, .17], [-.08, 7.55, .06, .1], [-.1, 7.8, .08, .085], [-.12, 7.95, .26, .055]],
  armL: [[.78, 1.62, 0, .19], [.9, 2.3, -.04, .16], [.96, 2.85, -.06, .13], [.97, 3.35, -.02, .11], [.96, 3.75, 0, .09], [.95, 3.95, .02, .1], [.93, 4.22, .04, .085]],
  armR: [[-.78, 1.62, 0, .19], [-.95, 2.3, -.08, .16], [-1.08, 2.85, -.14, .13], [-.9, 3.25, -.04, .11], [-.72, 3.55, .06, .09], [-.6, 3.68, .14, .1], [-.5, 3.72, .2, .08]],
  neck: [[0, .98, -.02, .19], [0, 1.42, 0, .21]],
};
const Q = new URLSearchParams(location.search), HSC = 1.13;            // 頭放大 → 約 7 頭身（參考：轉身設定表）
const HEADC = [0, .4 - .66 * (HSC - 1) + .1, 0], HR = [.48 * HSC, .66 * HSC, .52 * HSC];
let WIND = +(Q.get('wind') ?? 1); const SHEET = Q.get('sheet') === '1';
// 體型（?body=）：依部位放大縮小軀幹寬／厚、胸臀球、手腳粗細（參考：體型對照表）
const BODYTYPES = {
  skinny:   { sh: .95, chest: .9, waist: .9, hip: .86, depth: .85, bust: .8, butt: .82, arm: .85, leg: .84 },
  toned:    { sh: 1, chest: 1, waist: 1, hip: 1, depth: 1, bust: 1, butt: 1, arm: 1, leg: 1 },
  fit:      { sh: 1, chest: 1.04, waist: .95, hip: 1.1, depth: 1.05, bust: 1.18, butt: 1.18, arm: 1.02, leg: 1.12 },
  athletic: { sh: 1.12, chest: 1.06, waist: 1.04, hip: 1.02, depth: 1.05, bust: .95, butt: 1.08, arm: 1.18, leg: 1.12 },
  chubby:   { sh: 1.12, chest: 1.22, waist: 1.5, hip: 1.3, depth: 1.4, bust: 1.3, butt: 1.28, arm: 1.32, leg: 1.3 },
};
const BT = BODYTYPES[Q.get('body') || 'toned'] || BODYTYPES.toned;
// 姿勢庫：hip（一手插腰、腿交叉）、relaxed（手自然垂下、腿站直）、wave（揮手）；walk 由 relaxed 加擺動
const POSE_HIP = { armL: LIMBS.armL, armR: LIMBS.armR, legL: LIMBS.legL, legR: LIMBS.legR };
const POSE_RELAXED = (() => { const armL = [[.74, 1.62, 0, .19], [.88, 2.3, -.02, .16], [.96, 2.85, -.03, .13], [.99, 3.35, .01, .11], [.99, 3.8, .05, .09], [.98, 4.0, .07, .1], [.96, 4.28, .08, .085]];
  const legR = [[-.34, 4.0, -.02, .46], [-.31, 4.6, 0, .4], [-.25, 5.3, .02, .29], [-.21, 5.85, .02, .21], [-.22, 6.3, -.03, .25], [-.2, 6.95, -.02, .17], [-.18, 7.6, 0, .1], [-.17, 7.86, -.02, .09], [-.18, 7.92, .2, .065]];
  return { armL, armR: armL.map(([x, y, z, r]) => [-x, y, z, r]), legR, legL: legR.map(([x, y, z, r]) => [-x, y, z, r]) }; })();
function setPose(name, t = 0, amt = 1) {
  const base = name === 'hip' ? POSE_HIP : POSE_RELAXED, cp = a => a.map(j => j.slice());
  const P0 = { armL: cp(base.armL), armR: cp(base.armR), legL: cp(base.legL), legR: cp(base.legR) };
  if (name === 'swim') { P0.armL = [[.74, 1.62, 0, .19], [.84, 1.0, .1, .16], [.76, .36, .16, .13], [.6, -.22, .18, .11], [.5, -.58, .17, .09], [.44, -.78, .16, .1]]; P0.armR = P0.armL.map(([x, y, z, r]) => [-x, y, z, r]); }
  if (name === 'wave') { const s = Math.sin(t * 7) * amt; P0.armL = [[.74, 1.62, 0, .19], [1.0, 1.25, .02, .16], [1.16, .78, .05, .13], [1.24 + .14 * s, .3, .08, .11], [1.28 + .2 * s, .08, .1, .09], [1.3 + .22 * s, -.1, .1, .1]]; }
  if (name === 'walk') { const s = Math.sin(t), c = Math.cos(t);
    for (const [k, sg] of [['legL', 1], ['legR', -1]]) P0[k].forEach((j, i) => { const u = i / (P0[k].length - 1); j[2] += sg * s * .55 * u * amt; j[1] -= Math.max(0, sg * c) * .25 * Math.sin(Math.PI * u) * amt; });
    for (const [k, sg] of [['armL', -1], ['armR', 1]]) P0[k].forEach((j, i) => { const u = i / (P0[k].length - 1); j[2] += sg * s * .35 * u * amt; }); }
  for (const k of ['armL', 'armR']) P0[k].forEach(j => { j[0] *= BT.sh; j[3] *= BT.arm; });
  for (const k of ['legL', 'legR']) P0[k].forEach((j, i) => { if (i < 3) j[0] *= BT.hip ** .8; j[3] *= BT.leg; });
  Object.assign(LIMBS, P0);
}
function applyBody() {
  for (const row of TORSO) { const y = row[0], k = y < 1.8 ? BT.sh : y < 2.6 ? BT.chest : y < 3.3 ? BT.waist : BT.hip; row[1] *= k; row[2] *= BT.depth * (y > 2.6 && y < 3.6 ? BT.waist ** .7 : 1); row[3] *= BT.depth; }
  for (const k of ['bustL', 'bustR']) { const b = BALLS[k]; b[3] *= BT.bust; b[2] *= (BT.depth + BT.bust) / 2; b[0] *= BT.chest; }
  for (const k of ['buttL', 'buttR']) { const b = BALLS[k]; b[3] *= BT.butt; b[2] *= (BT.depth + BT.butt) / 2; b[0] *= BT.hip; }
  for (const k of ['shL', 'shR']) { BALLS[k][0] *= BT.sh; BALLS[k][3] *= BT.arm; }
}
applyBody(); setPose(Q.get('pose') === 'relaxed' ? 'relaxed' : 'hip');
const onHead = (yaw, pitch, k = 1) => { const d = [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]; return { p: [HEADC[0] + HR[0] * d[0] * k, HEADC[1] + HR[1] * d[1] * k, HEADC[2] + HR[2] * d[2] * k], n: norm([d[0] / HR[0], d[1] / HR[1], d[2] / HR[2]]) }; };
// 頭髮：固定亂數做好髮束（每格只重新投影）
const HAIR = (() => {
  let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const W3 = [.62, 0, -.55], out = [];
  for (let i = 0; i < 26; i++) {
    const yaw = Math.PI * (.35 + 1.3 * r()), pitch = .15 + .9 * r(); const { p } = onHead(yaw, pitch, .95);
    const len = WIND < .5 ? 1.25 + .12 * r() : .9 + .9 * r(), dn = WIND < .5 ? 1.0 + .1 * r() : .4 + .9 * r();
    const pts = [0, 1, 2, 3].map(k => { const u = k / 3; return [p[0] + W3[0] * len * 1.6 * u * WIND + (r() - .5) * .15, p[1] + (dn * 1.7 * WIND + (1 - WIND) * (1.5 + .8 * r())) * u * u + .25 * u, p[2] + (W3[2] * len * 1.6 * WIND - (1 - WIND) * .25) * u + (r() - .5) * .15]; });
    out.push({ pts, w: .13 + .09 * r(), tone: i % 3 });
  }
  out.push({ pts: [[-.42, .2, .18], [-.5, .7, .16], [-.56, 1.2, .14], [-.52, 1.6, .12]], w: .14, tone: 1, front: true });   // 垂在右肩前那一束
  return out;
})();
// 頭頂髮量：貼在頭殼上半部與後腦的一圈球
const CAP = (() => { const o = []; for (let az = 0; az < 360; az += 24) for (const el of [80, 58, 35, 12, -12, -35]) { const yaw = az * Math.PI / 180, pitch = el * Math.PI / 180; const cy = Math.cos(yaw); if (cy > .3 && el < 45) continue; if (cy > -.3 && el < 0) continue; o.push(onHead(yaw, pitch, .93).p); } return o; })();

const rowAtG = y => { for (let i = 0; i < TORSO.length - 1; i++) if (y <= TORSO[i + 1][0]) { const u = (y - TORSO[i][0]) / (TORSO[i + 1][0] - TORSO[i][0]); return TORSO[i].map((v, j) => v + (TORSO[i + 1][j] - v) * u); } return TORSO[TORSO.length - 1]; };
/* 髮型（2026-11-28 v4）：頭殼一層＋齊瀏海＋從耳後垂到背上的一整片髮簾；每塊依光分亮暗、頭頂一圈亮光 */
let WINDV = [.55, -.15, -.5];
const HAIR_CAP = (() => {
  const q = [], D2R = Math.PI / 180, K = 1.07;
  const hp = (yaw, el, k = K) => { const d = [Math.sin(yaw) * Math.cos(el), -Math.sin(el), Math.cos(yaw) * Math.cos(el)]; return [HEADC[0] + HR[0] * k * d[0], HEADC[1] + HR[1] * k * d[1], HEADC[2] + HR[2] * k * d[2]]; };
  // 髮際線（度）：前面齊瀏海在眉上、往側邊平滑降到耳下、後面到後頸
  const elMin = (yawD) => { const a = Math.abs(((yawD + 540) % 360) - 180), sm = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); return 21 - 27 * sm((a - 40) / 40) - 8 * sm((a - 90) / 40); };
  const STEP = 5, NV0 = 16;
  for (let yd = -180; yd < 180; yd += STEP) for (let i = 0; i < NV0; i++) {
    const e = (Y, v) => (90 - v * (90 - elMin(Y))) * D2R, Y0 = yd, Y1 = yd + STEP, v0 = i / NV0, v1 = (i + 1) / NV0;
    const pts = [hp(Y0 * D2R, e(Y0, v0)), hp(Y1 * D2R, e(Y1, v0)), hp(Y1 * D2R, e(Y1, v1)), hp(Y0 * D2R, e(Y0, v1))];
    const ym = (yd + STEP / 2) * D2R, em = e(yd + STEP / 2, (v0 + v1) / 2);
    q.push({ pts, n: [Math.sin(ym) * Math.cos(em), -Math.sin(em), Math.cos(ym) * Math.cos(em)], kind: 'cap', ring: em > 44 * D2R && em < 56 * D2R });
  }
  return q;
})();
let _hairKey = '', _hairCur = [];
function hairQuads() {
  const key = WINDV.map(v => v.toFixed(2)).join() + WIND; if (key === _hairKey) return _hairCur;
  const q = [...HAIR_CAP], D2R = Math.PI / 180, K = 1.07, STEP = 5;
  const hp = (yaw, el, k = K) => { const d = [Math.sin(yaw) * Math.cos(el), -Math.sin(el), Math.cos(yaw) * Math.cos(el)]; return [HEADC[0] + HR[0] * k * d[0], HEADC[1] + HR[1] * k * d[1], HEADC[2] + HR[2] * k * d[2]]; };
  const elMin = (yawD) => { const a = Math.abs(((yawD + 540) % 360) - 180), sm = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); return 21 - 27 * sm((a - 40) / 40) - 8 * sm((a - 90) / 40); };
  // 髮簾：側邊＋後面的每一欄，從耳／後頸往下垂，越下面越往外（避開肩膀、貼著背），風往左後方吹
  const NV = 12, hemY = HEADC[1] + 2.05;
  for (let yd = 60; yd < 300; yd += STEP) {
    const cols = [yd, yd + STEP].map((Y, ci) => {
      const yaw = Y * D2R, top = hp(yaw, (elMin(Y) + 10) * D2R), sx = Math.sin(yaw), cz = Math.cos(yaw);
      const rBody = 1 / Math.sqrt((sx / .8) ** 2 + (cz / .4) ** 2) + .07, rTop = Math.hypot(top[0], top[2]);
      return Array.from({ length: NV + 1 }, (_, i) => { const v = i / NV, sm = v * v * (3 - 2 * v), r = rTop + (rBody - rTop) * Math.min(1, sm * 1.6);
        const y = top[1] + (hemY + .07 * Math.sin(Y * .21) - top[1]) * v; const w = WIND * v ** 1.5;
        return [sx * r + w * WINDV[0], y + w * WINDV[1], cz * r + w * WINDV[2]]; });
    });
    for (let i = 0; i < NV; i++) { const ym = (yd + STEP / 2) * D2R; q.push({ pts: [cols[0][i], cols[1][i], cols[1][i + 1], cols[0][i + 1]], n: [Math.sin(ym), 0, Math.cos(ym)], kind: 'curtain', col: yd }); }
  }
  _hairKey = key; _hairCur = q; return q;
}
function hairPass(g, near) {
  const cam = CAM(), hd = P(HEADC)[2], Lw = SUNM();
  const list = [];
  for (const h of hairQuads()) {
    const f = dot(h.n, cam); if (h.kind === 'cap' && f < -.05) continue;
    const pr = h.pts.map(P), dep = pr.reduce((a, b) => a + b[2], 0) / 4;
    if ((dep >= hd - .05) !== near) continue;
    list.push({ h, pr, dep, f });
  }
  list.sort((a, b) => a.dep - b.dep);
  for (const { h, pr, f } of list) {
    const lit = dot(h.n, Lw) * -1 + .15;   // 逆光時背光那面
    let c = h.kind === 'curtain' && f < 0 ? HCOL.shade : (lit > .1 || f > .75 ? HCOL.base : HCOL.shade);
    if (h.ring && f > .2) c = mix(HCOL.base, HCOL.hi, .55);
    g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); pr.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke();
  }
  // 髮絲亮線（髮簾每隔幾欄一條）
  if (near) { g.save(); g.strokeStyle = HCOL.hi; g.globalAlpha = .45; g.lineCap = 'round'; const byCol = {}; for (const { h, pr, f } of list) if (h.kind === 'curtain' && f > .2 && h.col % 20 === 0) (byCol[h.col] = byCol[h.col] || []).push(pr[0]); for (const k in byCol) { const pts = byCol[k]; g.lineWidth = pts[0][3] * .02; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); } g.restore(); }
}
/* 部位 → 螢幕路徑 */
function cr4(P0, n) { const out = []; for (let i = 0; i < P0.length - 1; i++) { const p0 = P0[Math.max(0, i - 1)], p1 = P0[i], p2 = P0[i + 1], p3 = P0[Math.min(P0.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2, 3].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } } out.push(P0[P0.length - 1]); return out; }
function limbPath(J) { const p = new Path2D(); for (const [x, y, z, r] of cr4(J, 10)) { const [sx, sy, , k] = P([x, y, z]); p.moveTo(sx + r * k, sy); p.arc(sx, sy, r * k, 0, 7); } return p; }
function ballPath(list, p = new Path2D()) { for (const [x, y, z, r] of list) { const [sx, sy, , k] = P([x, y, z]); p.moveTo(sx + r * k, sy); p.arc(sx, sy, r * k, 0, 7); } return p; }
function torsoPath() {
  const R = [], Lf = [];
  const rows = []; for (let i = 0; i < TORSO.length - 1; i++) for (let k = 0; k < 4; k++) { const u = k / 4; rows.push(TORSO[i].map((v, j) => v + (TORSO[i + 1][j] - v) * u)); } rows.push(TORSO[TORSO.length - 1]);
  for (const row of rows) { let mn = [1e9], mx = [-1e9]; for (let a = 0; a < 32; a++) { const q = P(secAt(row, a / 32 * Math.PI * 2)); if (q[0] < mn[0]) mn = q; if (q[0] > mx[0]) mx = q; } R.push(mx); Lf.push(mn); }
  const p = new Path2D(); R.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); Lf.reverse().forEach(q => p.lineTo(q[0], q[1])); p.closePath();
  return p;
}
function skinPart(g, path, L, S) { g.fillStyle = SK.base; g.fill(path); celShade(g, path, S, L, SK.shade, .09); rimHi(g, path, S, L, SK.hi, .03); }
// 曲面上的小塊（泳裝）：每塊依 3D 法線打光、背對鏡頭的不畫
function patch(g, quads) {
  const cam = CAM();
  for (const { pts, n } of quads) {
    const f = dot(n, cam); if (f <= .02) continue;
    const lit = Math.max(0, dot(n, SUNM()));
    g.fillStyle = mix('#18706e', '#9fe6de', Math.min(1, .3 + .7 * Math.max(lit, .2 + .5 * f)));
    g.beginPath(); pts.forEach((q, i) => { const s = P(q); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 1.6; g.stroke();
  }
}
function capQuads(c, r, axis, maxAng, triangle = false) {   // 球面上一個圓帽（泳裝罩杯）
  const ax = norm(axis), t1 = norm(Math.abs(ax[1]) < .9 ? [ax[2], 0, -ax[0]] : [1, 0, 0]), t2 = [ax[1] * t1[2] - ax[2] * t1[1], ax[2] * t1[0] - ax[0] * t1[2], ax[0] * t1[1] - ax[1] * t1[0]];
  const dir = (rho, al) => norm(ax.map((v, i) => v * Math.cos(rho) + (t1[i] * Math.cos(al) + t2[i] * Math.sin(al)) * Math.sin(rho)));
  const q = []; const NR = 6, NA = 36;
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a0 = j / NA * 6.283, a1 = (j + 1) / NA * 6.283, tri = a => triangle ? .5 / Math.cos(((a - 4.712 + 6.283 * 3) % 2.094) - 1.047) : 1;
    const ds = [dir(maxAng * tri(a0) * i / NR, a0), dir(maxAng * tri(a0) * (i + 1) / NR, a0), dir(maxAng * tri(a1) * (i + 1) / NR, a1), dir(maxAng * tri(a1) * i / NR, a1)];
    q.push({ pts: ds.map(d => c.map((v, k) => v + d[k] * r * 1.02)), n: dir(maxAng * tri((a0 + a1) / 2) * (i + .5) / NR, (a0 + a1) / 2) });
  }
  return q;
}
function bottomQuads() {   // 比基尼下半：腰圍以下、依方位決定下緣（前後是三角、側邊是細繩）；布料包住臀部的球面
  const q = [], NA = 72, NV = 8, bot = phi => { const c = Math.cos(phi); return 3.9 + .48 * Math.max(0, Math.abs(c) - .42) / .58; };
  const onBody = ([x, y, z]) => { let p = [x * 1.03, y, z * 1.03]; for (const k of ['buttL', 'buttR']) { const [cx, cy, cz, r] = BALLS[k]; const d = [p[0] - cx, p[1] - cy, p[2] - cz], l = Math.hypot(...d); if (l < r * 1.02) p = [cx + d[0] / l * r * 1.03, cy + d[1] / l * r * 1.03, cz + d[2] / l * r * 1.03]; } return p; };
  const pt = (a, v) => { const y = 3.82 + v * (bot(a) - 3.82); return onBody(secAt(rowAtG(y), a)); };
  for (let j = 0; j < NA; j++) {
    const a0 = j / NA * 6.283, a1 = (j + 1) / NA * 6.283;
    for (let i = 0; i < NV; i++) { const v0 = i / NV, v1 = (i + 1) / NV; const pts = [pt(a0, v0), pt(a1, v0), pt(a1, v1), pt(a0, v1)]; const am = (a0 + a1) / 2; q.push({ pts, n: norm([Math.sin(am), -.1, Math.cos(am)]) }); }
  }
  return q;
}
function strap(g, pts3, w) { const cam = CAM(); g.strokeStyle = '#1f8f8a'; g.lineCap = 'round'; for (let i = 0; i < pts3.length - 1; i++) { const a = pts3[i], b = pts3[i + 1]; const n = norm([(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]); if (dot(n, cam) < -.05) continue; const A = P(a), B2 = P(b); g.lineWidth = w * A[3]; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B2[0], B2[1]); g.stroke(); } }

/* 魚尾：腰以下換成一條會擺的尾巴＋兩片尾鰭（模型座標，跟身體一起轉） */
let TAILA = 0, KICK = 0;   // TAILA 0..1＝魚尾不透明度；KICK＝擺尾相位
function tailGeom() {
  const J = [[0, 3.95, -.02, .66], [0, 4.55, 0, .54], [0, 5.25, .02, .41], [0, 5.95, 0, .29], [0, 6.55, -.03, .19], [0, 7.05, -.05, .11]];
  J.forEach((j, i) => { const u = i / (J.length - 1); j[2] += Math.sin(KICK - u * 2.2) * .42 * u ** 1.4; j[0] *= BT.hip; j[3] *= (BT.hip + BT.leg) / 2; });
  const e = J[J.length - 1], fz = Math.sin(KICK - 2.6) * .55;
  const fin = [[0, 0], [-.3, .18], [-.8, .9], [-.38, .76], [0, .5], [.38, .76], [.8, .9], [.3, .18]].map(([x, y]) => [x, e[1] + y, e[2] + fz * (y / .9)]);
  return { J, fin };
}
function drawTail(g, L, S, alpha) {
  const { J, fin } = tailGeom(), tl = mk(), t = tl.getContext('2d');
  const body = limbPath(J), fp = new Path2D(); fin.map(P).forEach((q, i) => i ? fp.lineTo(q[0], q[1]) : fp.moveTo(q[0], q[1])); fp.closePath();
  const a = P(J[0]), b = P(fin[2]), gr = t.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, '#46d0c0'); gr.addColorStop(.6, '#1f9fb0'); gr.addColorStop(1, '#5a7fd8');
  t.fillStyle = gr; t.fill(fp); t.fill(body);
  t.save(); t.clip(fp); t.strokeStyle = 'rgba(255,255,255,.35)'; t.lineWidth = S * .014; const e = P(J[J.length - 1]); for (const q of [fin[2], fin[3], fin[5], fin[6]].map(P)) { t.beginPath(); t.moveTo(e[0], e[1]); t.lineTo(q[0], q[1]); t.stroke(); } t.restore();
  t.save(); t.clip(body); t.strokeStyle = 'rgba(210,255,250,.4)'; t.lineWidth = S * .014; const k = a[3];
  for (let i = 0; i < J.length - 1; i++) for (let u = 0; u < 1; u += .2) { const p = J[i].map((v, j) => v + (J[i + 1][j] - v) * u), r = p[3]; for (let x = -r; x <= r; x += .17) { const q = P([p[0] + x, p[1], p[2] + Math.sqrt(Math.max(0, r * r - x * x))]); t.beginPath(); t.arc(q[0], q[1], k * .08, .25, Math.PI - .25); t.stroke(); } }
  t.restore();
  const both = new Path2D(); both.addPath(body); both.addPath(fp);
  celShade(t, both, S, L, 'rgba(10,60,90,.55)', .09); rimHi(t, both, S, L, '#c8fff6', .03);
  t.save(); t.globalCompositeOperation = 'source-atop'; t.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 26; i++) { const q = P([(Math.sin(i * 7.3) * .55) * BT.hip, 3.9 + (i % 3) * .06, .3]); t.beginPath(); t.arc(q[0], q[1], S * .016, 0, 7); t.fill(); } t.restore();
  g.save(); g.globalAlpha = alpha; g.drawImage(tl, 0, 0); g.restore();
}
/* ───────── 整個人物（一格）───────── */
function drawFigure3D() {
  const L = L2(), S = P([0, 4, 0])[3], cam = CAM();
  const ly = mk(); const g = ly.getContext('2d');
  // 依深度排序：遠的先畫
  const depth = J => J.reduce((s, j) => s + P(j)[2], 0) / J.length;
  const hairDepth = h => P(h.pts[2])[2];
  const headD = P(HEADC)[2], b0 = P(PIVOT)[2];   // 以人物自己的中心為基準排前後（人物移動後也對）
  const items = [];
  for (const k of (TAILA >= 1 ? ['armL', 'armR'] : ['legR', 'legL', 'armL', 'armR'])) items.push({ d: k.startsWith('leg') ? -20 + depth(LIMBS[k]) : depth(LIMBS[k]) + .05, draw: () => skinPart(g, limbPath(LIMBS[k]), L, S) });
  items.push({ d: b0, draw: () => {
    const tp = torsoPath(); ballPath(TAILA >= 1 ? [BALLS.bustL, BALLS.bustR, BALLS.shL, BALLS.shR] : [BALLS.bustL, BALLS.bustR, BALLS.buttL, BALLS.buttR, BALLS.shL, BALLS.shR], tp); tp.addPath(limbPath(LIMBS.neck));
    skinPart(g, tp, L, S);
    // 鎖骨、肚臍（朝鏡頭才畫）
    g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = SK.shade; g.lineCap = 'round';
    const nav = [0, 3.3, .3]; if (dot([0, 0, 1], cam) > .2 && TAILA < 1) { const q = P(nav); g.fillStyle = SK.shade; g.globalAlpha = .6; g.beginPath(); g.ellipse(q[0], q[1], .018 * q[3] * Math.max(.3, cam[2]), .04 * q[3], 0, 0, 7); g.fill(); }
    g.restore();
    // 泳裝
    patch(g, capQuads(BALLS.bustL.slice(0, 3), BALLS.bustL[3], [.25, .1, 1], 1.5, true)); patch(g, capQuads(BALLS.bustR.slice(0, 3), BALLS.bustR[3], [-.25, .1, 1], 1.5, true));
    if (TAILA < 1) patch(g, bottomQuads());
    const band = []; for (let a = 0; a <= 64; a++) { const p = secAt(rowAtG(2.36), a / 64 * 6.283); band.push([p[0] * 1.03, 2.36, p[2] * 1.03]); } strap(g, band, .022);
    strap(g, [[.25, 1.92, .48], [.17, 1.5, .26], [.08, 1.22, -.1], [0, 1.2, -.2]], .02); strap(g, [[-.25, 1.92, .48], [-.17, 1.5, .26], [-.08, 1.22, -.1], [0, 1.2, -.2]], .02);
  } });
  items.push({ d: b0 - 5, draw: () => hairPass(g, false) });
  if (TAILA > 0) items.push({ d: b0 + .3, draw: () => drawTail(g, L, S, TAILA) });
  items.push({ d: headD + .01, draw: () => drawHead(g, L, S) });
  items.push({ d: headD + .02, draw: () => hairPass(g, true) });
  items.sort((a, b) => a.d - b.d).forEach(it => it.draw());
  // 夕陽暖邊
  const sil = mk(); const q = sil.getContext('2d'); q.drawImage(ly, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffd59a'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out'; q.drawImage(ly, -L[0] * S * .02, -L[1] * S * .02);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .7; g.drawImage(sil, 0, 0); g.restore();
  return ly;
}
function hairRibbon(g, h, L, S) {
  const C = cr4(h.pts.map(p => [...p, 0]), 10).map(p => P(p)); const up = [], dn = [];
  C.forEach((q, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; const u = i / (C.length - 1), w = h.w * q[3] * (WIND < .5 ? 1.25 - .35 * u : (1.15 - u) ** .6) * (1 + .04 * Math.sin(u * 9)); up.push([q[0] + nx / nl * w, q[1] + ny / nl * w]); dn.push([q[0] - nx / nl * w, q[1] - ny / nl * w]); });
  const p = new Path2D(); up.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); dn.reverse().forEach(q => p.lineTo(...q)); p.closePath();
  g.fillStyle = h.tone === 0 ? mix(HCOL.base, HCOL.shade, .45) : HCOL.base; g.fill(p);
  g.save(); g.clip(p); g.strokeStyle = h.tone === 2 ? HCOL.hi : HCOL.shade; g.globalAlpha = .35; g.lineWidth = S * .012; g.beginPath(); C.slice(1, -2).forEach((q, i) => i ? g.lineTo(q[0], q[1] + S * .01) : g.moveTo(q[0], q[1] + S * .01)); g.stroke(); g.restore();
}
function drawHead(g, L, S) {
  const cam = CAM(), hd = mk(); const d = hd.getContext('2d');
  // 頭殼（橢球的投影：用一圈球近似）＋下巴＋鼻子
  const head = new Path2D(); const hb = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; for (const b of [-.9, -.45, 0, .45, .9]) { const p = [HEADC[0] + HR[0] * .78 * Math.cos(b) * Math.sin(a), HEADC[1] + HR[1] * .8 * Math.sin(b), HEADC[2] + HR[2] * .78 * Math.cos(b) * Math.cos(a)]; hb.push([...p, .2]); } }
  for (const [x, y, z, r] of [[0, .55, .08, .38], [0, .76, .14, .27], [.17, .62, .16, .25], [-.17, .62, .16, .25], [0, .48, .5, .07], [0, .56, .5, .06]]) hb.push([x * HSC, HEADC[1] + (y - .4) * HSC, z * HSC, r * HSC]);
  ballPath(hb, head);
  const hd0 = P(HEADC)[2], capBack = CAP.filter(p => P(p)[2] < hd0), capFront = CAP.filter(p => P(p)[2] >= hd0);
  const hairCap = (list) => { const cap = ballPath(list.map(p => [p[0] * .96, HEADC[1] + (p[1] - HEADC[1]) * .96, p[2] * .96, .3])); const hl = mk(); const h = hl.getContext('2d'); h.fillStyle = HCOL.base; h.fill(cap); celShade(h, cap, S, L, HCOL.shade, .06); rimHi(h, cap, S, L, HCOL.hi, .03);
    h.save(); h.clip(cap); h.strokeStyle = HCOL.shade; h.globalAlpha = .55; h.lineWidth = S * .012; for (let az = 0; az < 360; az += 15) { const pts = [80, 55, 30, 5, -25].map(el => P(onHead(az * Math.PI / 180, el * Math.PI / 180, 1.08).p)); h.beginPath(); pts.forEach((q, i) => i ? h.lineTo(q[0], q[1]) : h.moveTo(q[0], q[1])); h.stroke(); } h.restore(); return hl; };
  const sk = mk(); const e = sk.getContext('2d'); e.fillStyle = SK.base; e.fill(head); celShade(e, head, S, L, SK.shade, .07); rimHi(e, head, S, L, SK.hi, .03); d.drawImage(sk, 0, 0);
  d.save(); d.globalCompositeOperation = 'source-atop';
  const face = (o, fn) => { const f = dot(o.n, cam); if (f < .12) return; const q = P(o.p); fn(q[0], q[1], q[3], Math.min(1, f * 1.1), Math.sign(dot(o.n, [Math.cos(TH), 0, -Math.sin(TH)])) ); };
  // 腮紅
  for (const sd of [-1, 1]) face(onHead(sd * .55, -.3), (x, y, k, f) => { d.fillStyle = 'rgba(240,110,110,.28)'; d.filter = `blur(${k * .05}px)`; d.beginPath(); d.ellipse(x, y, .11 * k * f, .06 * k, 0, 0, 7); d.fill(); d.filter = 'none'; });
  // 眼睛：大杏眼（左右鏡像）、彎眉
  for (const sd of [-1, 1]) face(onHead(sd * .36, -.02), (x, y, k, f) => {
    const ew = .15 * k * f, eh = .12 * k, X_ = v => -sd * v;   // X_(正)＝往內（鼻子那側）
    d.save(); d.translate(x, y);
    const eye = new Path2D(); eye.moveTo(X_(ew), eh * .1); eye.bezierCurveTo(X_(ew * .6), -eh * 1.15, X_(-ew * .7), -eh * 1.2, X_(-ew * 1.05), -eh * .15); eye.bezierCurveTo(X_(-ew * .6), eh * .9, X_(ew * .5), eh * .95, X_(ew), eh * .1);
    d.fillStyle = '#fffdf8'; d.fill(eye);
    d.save(); d.clip(eye); const ir = .085 * k; const ig = d.createRadialGradient(0, -eh * .05, ir * .2, 0, 0, ir); ig.addColorStop(0, '#6fb59a'); ig.addColorStop(1, '#2d6e58');
    d.fillStyle = ig; d.beginPath(); d.ellipse(0, -eh * .05, ir * f, ir * 1.05, 0, 0, 7); d.fill(); d.fillStyle = '#132019'; d.beginPath(); d.ellipse(0, -eh * .05, ir * .45 * f, ir * .5, 0, 0, 7); d.fill();
    d.fillStyle = '#fff'; d.beginPath(); d.arc(X_(-ir * .3), -eh * .4, .022 * k, 0, 7); d.fill(); d.beginPath(); d.arc(X_(ir * .35), eh * .25, .011 * k, 0, 7); d.fill(); d.restore();
    d.strokeStyle = '#2a1610'; d.lineCap = 'round'; d.lineJoin = 'round'; d.lineWidth = .03 * k;
    d.beginPath(); d.moveTo(X_(ew * 1.02), eh * .05); d.bezierCurveTo(X_(ew * .6), -eh * 1.2, X_(-ew * .7), -eh * 1.25, X_(-ew * 1.08), -eh * .2); d.lineTo(X_(-ew * 1.3), -eh * .55); d.stroke();
    d.lineWidth = .012 * k; d.beginPath(); d.moveTo(X_(-ew * .9), eh * .45); d.quadraticCurveTo(0, eh * .95, X_(ew * .7), eh * .55); d.globalAlpha = .4; d.stroke(); d.globalAlpha = 1;
    d.strokeStyle = '#9a6a3a'; d.lineWidth = .024 * k; d.beginPath(); d.moveTo(X_(ew * .95), -eh * 2.05); d.quadraticCurveTo(X_(-ew * .1), -eh * 2.75, X_(-ew * 1.15), -eh * 2.1); d.stroke();
    d.restore();
  });
  // 鼻子：小小一筆
  face(onHead(0, -.2), (x, y, k, f) => { d.strokeStyle = SK.deep; d.globalAlpha = .7; d.lineWidth = .015 * k; d.beginPath(); d.moveTo(x - .01 * k, y + .05 * k); d.quadraticCurveTo(x + .025 * k, y + .055 * k, x + .03 * k, y + .03 * k); d.stroke(); d.globalAlpha = 1; });
  // 嘴：笑口（上排牙齒＋嘴唇）
  face({ p: [0, HEADC[1] + .34 * HSC, .44 * HSC], n: norm([0, .2, 1]) }, (x, y, k, f) => {
    const mw = .1 * k * f; const m = new Path2D(); m.moveTo(x - mw, y - .01 * k); m.quadraticCurveTo(x, y + .015 * k, x + mw, y - .01 * k); m.quadraticCurveTo(x + mw * .2, y + .1 * k, x - mw, y - .01 * k);
    d.fillStyle = '#8e2f3c'; d.fill(m); d.save(); d.clip(m); d.fillStyle = '#fff'; d.fillRect(x - mw, y - .02 * k, mw * 2, .035 * k); d.fillStyle = '#e06a7a'; d.beginPath(); d.ellipse(x, y + .085 * k, mw * .5, .03 * k, 0, 0, 7); d.fill(); d.restore();
    d.strokeStyle = '#b9505e'; d.lineWidth = .012 * k; d.stroke(m);
  });
  d.restore();
  // 頭頂髮量（前半蓋在頭殼上）
  // 太陽眼鏡（朝鏡頭才畫）
  for (const sd of [-1, 1]) face(onHead(sd * .32, .78, 1.05), (x, y, k, f) => { d.fillStyle = 'rgba(40,120,140,.9)'; d.strokeStyle = '#d23b3b'; d.lineWidth = .03 * k; d.beginPath(); d.ellipse(x, y, .14 * k * f, .07 * k, 0, 0, 7); d.fill(); d.stroke(); });
  g.drawImage(hd, 0, 0);
}

/* ───────── 會跟著鏡頭轉的世界背景 ───────── */
// 地面多邊形 (x,z) 裁掉鏡頭近平面後方的部分（Sutherland–Hodgman）
function clipNear(poly) { const lim = D - .6, dep = ([x, z]) => x * Math.sin(TH) + z * Math.cos(TH), out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = dep(a), db = dep(b), ia = da < lim, ib = db < lim; if (ia) out.push(a); if (ia !== ib) { const u = (lim - da) / (db - da); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } return out; }
const WORLD = (() => {
  let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const waves = []; for (let i = 0; i < 9000; i++) { const z = -ZS - .4 - 300 * r() ** 2.2, x = (r() - .5) * 2 * Math.max(30, -z * 1.6); waves.push([x, z, r()]); }
  const sand = []; for (let i = 0; i < 5000; i++) { const z = -ZS + 30 * r() ** 1.6 - .2, x = (r() - .5) * 2 * Math.max(10, (z + 5) * 1.6); sand.push([x, z, r()]); }
  const clouds = []; for (let i = 0; i < 70; i++) clouds.push([r() * 6.283, .05 + .3 * r(), .3 + .9 * r(), r()]);
  const palms = [[19, -7, 9.5, -.25], [22, -5, 7, -.12], [-16, 14, 8, .15], [6, 24, 9, -.1], [-4, 32, 7.5, .08], [16, 26, 8.5, .12], [-24, 20, 9, -.15], [-20, -6, 8, .1]];
  return { waves, sand, clouds, palms };
})();
// 某個方位角在螢幕的 x（0＝鏡頭正前方）
const azX = psi => { const vx = -Math.sin(psi), vz = -Math.cos(psi), c = Math.cos(TH), s = Math.sin(TH); const xs = vx * c - vz * s, fw = -(vx * s + vz * c); return fw < .15 ? null : CX + F * xs / fw; };
function world(g) {
  const CamP = [D * Math.sin(TH), D * Math.cos(TH)], camH = 8 - CAMY;
  // 天空
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, '#3d5a86'); gr.addColorStop(.45, '#9a8fa8'); gr.addColorStop(.8, '#f2b98a'); gr.addColorStop(1, '#ffd9a0');
  g.fillStyle = gr; g.fillRect(0, 0, W, HZ + 2);
  const sx = azX(SUN_PSI), sy = HZ - 70;
  // 雲（方位角固定在世界上）
  const cc = mk(); const q = cc.getContext('2d'); q.filter = 'blur(7px)';
  for (const [psi, h, w, k] of WORLD.clouds) { const x = azX(psi); if (x == null) continue; const y = HZ * (1 - h * 2.2); q.fillStyle = sx != null && Math.abs(x - sx) < 500 ? `rgba(255,214,160,${.12 + .12 * k})` : `rgba(230,185,190,${.07 + .1 * k})`; q.beginPath(); q.ellipse(x, y, w * 420, w * 26, 0, 0, 7); q.fill(); }
  g.drawImage(cc, 0, 0);
  if (sx != null && sx > -700 && sx < W + 700) for (const [r, a] of [[620, .18], [300, .28], [120, .5], [46, 1]]) { const s = g.createRadialGradient(sx, sy, 0, sx, sy, r); s.addColorStop(0, `rgba(255,248,225,${a})`); s.addColorStop(.35, `rgba(255,214,150,${a * .6})`); s.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = s; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); }
  // 地面：先鋪滿沙，再把世界座標的「海」多邊形裁掉鏡頭後方的部分後投影上去
  const sg = g.createLinearGradient(0, HZ, 0, H); sg.addColorStop(0, '#b89a7c'); sg.addColorStop(.15, '#d1ab84'); sg.addColorStop(1, '#6e523f'); g.fillStyle = sg; g.fillRect(0, HZ, W, H - HZ);
  const seaPoly = clipNear([[-6000, -ZS], [6000, -ZS], [6000, -6000], [-6000, -6000]]);
  if (seaPoly.length > 2) { const lg = g.createLinearGradient(0, HZ, 0, H); lg.addColorStop(0, '#4e7f8e'); lg.addColorStop(.3, '#2f7f8a'); lg.addColorStop(1, '#3fa6a3'); g.fillStyle = lg; g.beginPath(); seaPoly.forEach(([x, z], i) => { const q = PW([x, 8, z]); i ? g.lineTo(q[0], Math.max(HZ, q[1])) : g.moveTo(q[0], Math.max(HZ, q[1])); }); g.closePath(); g.fill(); }
  // 濕沙（水邊一條比較暗、會反光）
  const wet = clipNear([[-6000, -ZS + 1.2], [6000, -ZS + 1.2], [6000, -ZS], [-6000, -ZS]]);
  if (wet.length > 2) { g.fillStyle = 'rgba(120,95,80,.35)'; g.beginPath(); wet.forEach(([x, z], i) => { const q = PW([x, 8, z]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); }
  // 浪紋與太陽光柱（世界座標的小筆觸）
  for (const [x, z, k] of WORLD.waves) {
    const q2 = PW([x, 8, z]); if (D - q2[2] < 1 || q2[0] < -40 || q2[0] > W + 40 || q2[1] < HZ) continue;
    const s = q2[3] / 100, len = (8 + 30 * k) * s * 2.2, th = Math.max(.6, 2.2 * s);
    const glint = sx != null ? Math.exp(-(((q2[0] - sx) / (120 + 500 * s)) ** 2)) : 0;
    g.strokeStyle = k < .5 ? `rgba(255,${(215 + 40 * glint) | 0},${(170 + 70 * glint) | 0},${(.08 + .7 * glint * k * 2).toFixed(3)})` : `rgba(18,60,72,${(.12 + .2 * Math.min(1, s)).toFixed(3)})`;
    g.lineWidth = th; g.beginPath(); g.moveTo(q2[0], q2[1]); g.quadraticCurveTo(q2[0] + len / 2, q2[1] - th, q2[0] + len, q2[1]); g.stroke();
  }
  // 兩道白浪＋水邊花邊（世界中固定的直線，投影後自然變成曲線）
  for (const [zz, th, amp] of [[-ZS - 6, .35, .9], [-ZS - 2.6, .5, 1], [-ZS - .05, .18, 1]]) {
    const L0 = mk(); const q3 = L0.getContext('2d');
    for (let x = -60; x <= 60; x += .12) { const q2 = PW([x, 8, zz + Math.sin(x * .7) * .15]); if (D - q2[2] < .8 || q2[0] < -30 || q2[0] > W + 30) continue; const k = q2[3]; for (let j = 0; j < 2; j++) { q3.fillStyle = `rgba(255,248,232,${(.35 + .4 * Math.random()) * amp})`; q3.beginPath(); q3.ellipse(q2[0] + (Math.random() - .5) * k * .1, q2[1] - Math.random() * th * k * .12, k * .09, Math.max(1, th * k * .06), 0, 0, 7); q3.fill(); } }
    g.save(); g.filter = 'blur(1.2px)'; g.drawImage(L0, 0, 0); g.restore();
  }
  // 沙地顆粒
  for (const [x, z, k] of WORLD.sand) { const q2 = PW([x, 8, z]); if (D - q2[2] < 1 || q2[1] < HZ) continue; g.fillStyle = k < .5 ? `rgba(255,230,200,${.04 + .08 * k})` : `rgba(60,40,30,${.05 + .08 * k})`; const s = q2[3] / 100; g.fillRect(q2[0], q2[1], 1 + s * 2, 1 + s); }
  // 太陽在濕沙上的反光
  if (sx != null) { g.save(); g.globalCompositeOperation = 'screen'; const rf = g.createRadialGradient(sx, HZ + 260, 10, sx, HZ + 260, 480); rf.addColorStop(0, 'rgba(255,215,160,.45)'); rf.addColorStop(1, 'rgba(255,190,140,0)'); g.fillStyle = rf; g.fillRect(0, HZ, W, H - HZ); g.restore(); }
}
function palms(g, near) {   // 椰子樹：世界座標＋遠近；near 控制只畫她前面或後面的
  const list = WORLD.palms.map(([x, z, h, lean]) => ({ x, z, h, lean, q: PW([x, 8, z]) })).filter(o => D - o.q[2] > 1.5 && (near ? o.q[2] > 0 : o.q[2] <= 0)).sort((a, b) => a.q[2] - b.q[2]);
  for (const o of list) { if (o.q[0] < -500 || o.q[0] > W + 500) continue; seed = 31 + (o.x * 7 | 0); palm(g, o.q[0], o.q[1], o.h * o.q[3], o.lean); }
}
function shadow(g) {   // 長影子往遠離太陽的方向躺
  const dir = [Math.sin(SUN_PSI), Math.cos(SUN_PSI)], side = [dir[1], -dir[0]];
  const pts = [[-.35, 0], [.35, 0], [.6, 7], [-.6, 7]].map(([s, l]) => PW([side[0] * s + dir[0] * l, 8, side[1] * s + dir[1] * l]));
  g.save(); g.fillStyle = 'rgba(42,26,20,.38)'; g.filter = 'blur(14px)'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); g.restore();
}
