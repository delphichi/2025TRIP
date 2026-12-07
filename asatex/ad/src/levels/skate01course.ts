// 滑板長征 Iquique 5K：地形＋時間軸（2D 靜態圖 asatex/skate-long/frames.js 同一套地形；改這裡要一起改）
// 規則（用戶 10/30）：平台＝吸、往下滑＝吐、衝上去飛＝停。角色位置完全由呼吸時間決定，所以地形永遠跟呼吸對齊。

// ── 地形（世界座標 px；3D 單位＝px/100，高度＝(LOW - y)/100）──
export const TOP = 500, MID = 620, LOW = 900, LIP = 470, RAIL_LIFT = 78, AIR_H = 170;
export const SEG = { deck: 520, drop: 170, rail: 640, flat: 90, qp: 380, air: 300 } as const;
type SegName = keyof typeof SEG;
export const X: Record<SegName, [number, number]> = (() => {
  const o = {} as Record<SegName, [number, number]>; let a = 0;
  (Object.keys(SEG) as SegName[]).forEach((k) => { o[k] = [a, a + SEG[k]]; a += SEG[k]; });
  return o;
})();
export const L = X.air[1]; // 一圈 2100 px
const sin = (u: number) => Math.sin((Math.PI / 2) * u), cosU = (u: number) => 1 - Math.cos((Math.PI / 2) * u);
const wrapK = (x: number) => ((x % L) + L) % L;
const seg = (k: number): [SegName, number] => {
  for (const n of Object.keys(X) as SegName[]) if (k >= X[n][0] && k < X[n][1]) return [n, (k - X[n][0]) / SEG[n]];
  return ["deck", 0];
};
/** 地面高度（樓梯是階梯；空中段沒有地面＝null） */
export const groundAt = (x: number): number | null => {
  const [n, u] = seg(wrapK(x));
  if (n === "deck") return TOP;
  if (n === "drop") return TOP + (MID - TOP) * sin(u);
  if (n === "rail") return MID + (LOW - MID) * Math.min(1, Math.floor(u * 9) / 8);
  if (n === "flat") return LOW;
  if (n === "qp") return LOW - (LOW - LIP) * cosU(u);
  return null;
};
/** 角色路線（滑板底） */
export const riderAt = (x: number) => {
  const [n, u] = seg(wrapK(x));
  let y: number;
  if (n === "deck") y = TOP;
  else if (n === "drop") y = TOP + (MID - TOP) * sin(u) - RAIL_LIFT * u;
  else if (n === "rail") y = MID - RAIL_LIFT + (LOW - MID) * u;
  else if (n === "flat") y = LOW;
  else if (n === "qp") y = LOW - (LOW - LIP) * cosU(u);
  else y = LIP + (TOP - LIP) * u - AIR_H * 4 * u * (1 - u);
  return { y, n, u };
};
export const angAt = (x: number) => (Math.atan2(riderAt(x + 6).y - riderAt(x - 6).y, 12) * 180) / Math.PI;

// ── 時間軸：開場 15 秒 → 12 圈（吸4 吐6 停 2/3/4，各 4 圈）→ 收尾 9 秒 ＝ 180 秒 ──
export const INTRO = 15, END = 9, IN = 4, OUT = 6;
export const HOLDS = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4];
export const ROUNDS = HOLDS.length;
export const CS: number[] = (() => { const a = [INTRO]; HOLDS.forEach((h, i) => a.push(a[i] + IN + OUT + h)); return a; })();
export const PLAY_END = CS[ROUNDS], TOTAL = PLAY_END + END;
export const stageOf = (c: number) => Math.max(0, Math.min(2, Math.floor(c / 4)));
export type Phase = "intro" | "in" | "out" | "hold" | "end";
export const breathAt = (t: number) => {
  if (t < INTRO) return { phase: "intro" as Phase, c: -1, k: t / INTRO, s0: 0, len: INTRO };
  if (t >= PLAY_END) return { phase: "end" as Phase, c: ROUNDS, k: Math.min(1, (t - PLAY_END) / END), s0: PLAY_END, len: END };
  let c = 0; while (c < ROUNDS - 1 && t >= CS[c + 1]) c++;
  const w = t - CS[c];
  if (w < IN) return { phase: "in" as Phase, c, k: w / IN, s0: CS[c], len: IN };
  if (w < IN + OUT) return { phase: "out" as Phase, c, k: (w - IN) / OUT, s0: CS[c] + IN, len: OUT };
  return { phase: "hold" as Phase, c, k: (w - IN - OUT) / HOLDS[c], s0: CS[c] + IN + OUT, len: HOLDS[c] };
};
/** 呼吸時間 → 角色世界 x（px）。吸＝平台 130→520；吐＝落坡到坡底 520→1420（越滑越快）；停＝衝上坡＋飛＋落到下一個平台 1420→L+130 */
const DECK0 = 130, HOLD_END = L + DECK0;
export const riderX = (t: number) => {
  const b = breathAt(t);
  if (b.phase === "intro") return 20 + (DECK0 - 20) * b.k;
  if (b.phase === "end") { const e = 1 - Math.pow(1 - b.k, 2.2); return ROUNDS * L + DECK0 + 380 * e; }
  const o = b.c * L;
  if (b.phase === "in") return o + DECK0 + (X.deck[1] - DECK0) * b.k;
  if (b.phase === "out") return o + X.drop[0] + (X.flat[1] - X.drop[0]) * (0.45 * b.k + 0.55 * b.k * b.k);
  return o + X.qp[0] + (HOLD_END - X.qp[0]) * b.k;
};
/** 已完成幾口呼吸（連擊數） */
export const breathsDone = (t: number) => { let n = 0; for (let c = 0; c < ROUNDS; c++) if (t >= CS[c + 1]) n++; return n; };
/** 進度 0..1（里程＝5 km × 進度） */
export const progress = (t: number) => Math.max(0, Math.min(1, (t - INTRO) / (PLAY_END - INTRO)));
