// 呼吸滑板 EP2 大迴圈 Miami：地形＋時間軸（10/30 用戶：巨型坡道太像 Iquique → 換 360° 大迴圈）
// 一圈：平台（吸 4）→ 長下坡（吐 8，長吐氣）→ 坡底 → 繞大迴圈倒過來（停）→ 出口緩坡爬回下一個平台（停的後段）
export const TOP = 500, LOW = 900, R = 250, AIR_H = 0, LIP = TOP;
export const SEG = { deck: 520, down: 760, flat: 140, exit: 120, up: 520 } as const;
type SegName = keyof typeof SEG;
export const X: Record<SegName, [number, number]> = (() => {
  const o = {} as Record<SegName, [number, number]>; let a = 0;
  (Object.keys(SEG) as SegName[]).forEach((k) => { o[k] = [a, a + SEG[k]]; a += SEG[k]; });
  return o;
})();
export const L = X.up[1];            // 一圈 2060 px
export const LOOP_X = X.flat[1];     // 迴圈入口（圓心 x）
export const LOOP_CY = LOW - R;      // 圓心 y
const ez = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
const wrapK = (x: number) => ((x % L) + L) % L;
const seg = (k: number): [SegName, number] => {
  for (const n of Object.keys(X) as SegName[]) if (k >= X[n][0] && k < X[n][1]) return [n, (k - X[n][0]) / SEG[n]];
  return ["deck", 0];
};
/** 地面高度（迴圈另外畫） */
export const groundAt = (x: number): number | null => {
  const [n, u] = seg(wrapK(x));
  if (n === "deck") return TOP;
  if (n === "down") return TOP + (LOW - TOP) * ez(u);
  if (n === "flat" || n === "exit") return LOW;
  return LOW - (LOW - TOP) * ez(u);
};
export const riderAt = (x: number) => { const [n, u] = seg(wrapK(x)); return { y: groundAt(x) as number, n: n as string, u }; };
export const angAt = (x: number) => (Math.atan2((groundAt(x + 6) as number) - (groundAt(x - 6) as number), 12) * 180) / Math.PI;

// ── 時間軸：開場 15 → 11 圈（吸4 吐8 停 2×4／3×4／4×3）→ 收尾 9 ≈ 3 分 08 秒 ──
export const INTRO = 15, END = 9, IN = 4, OUT = 8;
export const HOLDS = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4];
export const ROUNDS = HOLDS.length;
export const CS: number[] = (() => { const a = [INTRO]; HOLDS.forEach((h, i) => a.push(a[i] + IN + OUT + h)); return a; })();
export const PLAY_END = CS[ROUNDS], TOTAL = PLAY_END + END;
export const STAGE_START = [0, 4, 8];
export const stageOf = (c: number) => (c >= STAGE_START[2] ? 2 : c >= STAGE_START[1] ? 1 : 0);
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
const DECK0 = 130, LOOP_SHARE = 0.62; // 停的前 62% 繞迴圈，後面出口＋爬坡＋上平台
/** 角色姿態：世界 x、y（板底）、板子角度（度）、在哪一段、段內進度；迴圈時 theta＝已繞的角度 */
export const riderPose = (t: number) => {
  const b = breathAt(t);
  let x: number;
  if (b.phase === "intro") x = 20 + (DECK0 - 20) * b.k;
  else if (b.phase === "end") x = ROUNDS * L + DECK0 + 380 * (1 - Math.pow(1 - b.k, 2.2));
  else if (b.phase === "in") x = b.c * L + DECK0 + (X.deck[1] - DECK0) * b.k;
  else if (b.phase === "out") x = b.c * L + X.down[0] + (LOOP_X - X.down[0]) * (0.35 * b.k + 0.65 * b.k * b.k);
  else {
    const o = b.c * L;
    if (b.k < LOOP_SHARE) {
      const th = 2 * Math.PI * (b.k / LOOP_SHARE);
      const cx = o + LOOP_X;
      const rr = R - 22 * Math.sin(th / 2); // 迴圈裡板子貼內側：越接近頂端往圓心收一點（透視下才不會看起來在圈外）
      return { x: cx + rr * Math.sin(th), y: LOOP_CY + rr * Math.cos(th), ang: (-th * 180) / Math.PI, n: "loop", u: th / (2 * Math.PI), theta: th };
    }
    x = o + LOOP_X + (L + DECK0 - LOOP_X) * ((b.k - LOOP_SHARE) / (1 - LOOP_SHARE));
  }
  const r = riderAt(x);
  return { x, y: r.y, ang: angAt(x), n: r.n, u: r.u, theta: 0 };
};
export const riderX = (t: number) => riderPose(t).x;
export const breathsDone = (t: number) => { let n = 0; for (let c = 0; c < ROUNDS; c++) if (t >= CS[c + 1]) n++; return n; };
export const progress = (t: number) => Math.max(0, Math.min(1, (t - INTRO) / (PLAY_END - INTRO)));
