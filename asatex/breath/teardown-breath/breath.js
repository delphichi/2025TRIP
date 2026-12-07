// 呼吸的數學：一個輸入（呼吸法＋時間）算出所有姿勢和面板數字。這裡不碰 three.js。
// 數值來源：Guyton & Hall《醫學生理學》、West《呼吸生理學》的常見教科書值。
//   潮氣量約 500 mL、功能殘氣量約 2.3–2.5 L、肺順應性約 200 mL/cmH2O、
//   胸膜腔壓吸氣前約 −5、吸氣末約 −7.5 cmH2O、吸氣時肺泡壓約 −1 cmH2O、
//   平靜呼吸橫膈膜下降約 1–2 cm，約七成潮氣量由橫膈膜負責。
// 示意值（沒有單一標準數字）：慢呼吸時的潮氣量、心跳隨呼吸起伏（RSA）的幅度。

export const P = {
  FRC: 2400, // mL，吐完一口平常的氣後肺裡剩的量
  area: 300, // cm2，橫膈膜等效活塞面積
  diaShare: 0.7, // 橫膈膜負責的潮氣量比例
  CL: 200, // mL/cmH2O，肺順應性
  Raw: 2, // cmH2O·s/L，呼吸道阻力
  Ppl0: -5, // cmH2O，吸氣前胸膜腔壓
  HR0: 66, // bpm，基礎心跳
  lag: 1.0, // s，心跳跟著肺容量的延遲
};

export const PATTERNS = {
  normal: {name: '平常呼吸', en: 'EUPNEA', seg: [['in', 2], ['out', 3]], vt: 500, rsa: 4},
  f478: {name: '4-7-8 呼吸', en: '4-7-8', seg: [['in', 4], ['hold', 7], ['out', 8]], vt: 1500, rsa: 8},
  box: {name: '箱式呼吸', en: 'BOX 4-4-4-4', seg: [['in', 4], ['hold', 4], ['out', 4], ['rest', 4]], vt: 1000, rsa: 7},
  res: {name: '共振呼吸 5-5', en: 'RESONANCE', seg: [['in', 5], ['out', 5]], vt: 1000, rsa: 12},
};
export const ORDER = ['normal', 'f478', 'box', 'res'];
export const PHASE_ZH = {in: '吸氣', hold: '憋氣', out: '吐氣', rest: '停'};

const cycleOf = (p) => p.seg.reduce((s, [, d]) => s + d, 0);

// 這口氣吸進了幾成（0 = 吐完、1 = 吸滿），平滑的餘弦曲線
function frac(p, t) {
  const T = cycleOf(p);
  let tc = ((t % T) + T) % T;
  let lvl = 0;
  for (const [k, d] of p.seg) {
    if (tc < d) {
      const u = tc / d;
      if (k === 'in') return {f: (1 - Math.cos(Math.PI * u)) / 2, k, u, left: d - tc, d};
      if (k === 'out') return {f: (1 + Math.cos(Math.PI * u)) / 2, k, u, left: d - tc, d};
      return {f: lvl, k, u, left: d - tc, d};
    }
    tc -= d;
    lvl = k === 'in' ? 1 : k === 'out' ? 0 : lvl;
  }
  return {f: 0, k: 'rest', u: 1, left: 0, d: 1};
}

export function breathAt(key, t) {
  const p = PATTERNS[key];
  const a = frac(p, t);
  const h = 0.02;
  const f1 = frac(p, t + h).f;
  const f0 = frac(p, t - h).f;
  const dV = a.f * p.vt; // mL，比吐完時多出來的
  const flow = ((f1 - f0) / (2 * h)) * p.vt / 1000; // L/s，正＝吸進
  const dia = (P.diaShare * dV) / P.area; // cm
  const Ppl = P.Ppl0 - dV / P.CL; // cmH2O
  const Palv = -P.Raw * flow; // cmH2O
  const fl = frac(p, t - P.lag).f;
  const HR = P.HR0 + p.rsa * (fl - 0.5);
  return {
    key,
    phase: a.k,
    u: a.u,
    left: a.left,
    segDur: a.d,
    f: a.f,
    V: P.FRC + dV,
    dV,
    vt: p.vt,
    flow,
    dia,
    Ppl,
    Palv,
    HR,
    rate: 60 / cycleOf(p),
    cycle: cycleOf(p),
    working: a.k === 'in' ? 'diaphragm' : a.k === 'out' ? 'lungs' : 'none',
  };
}
