// 呼吸滑板 EP3 碗池擺盪 Rio de Janeiro：地形＋時間軸
// 呼吸法＝方塊呼吸 4-4-4-4。一圈：平台吸 4 → 站上碗池邊緣停 4（axle stall）→ 衝下碗池擺到對面吐 4 → 停在對面邊緣 4 → 滾上下一個平台
export const TOP = 500, D = 380, LOW = TOP + D, AIR_H = 0, LIP = TOP;
export const SEG = { deck: 480, bowl: 900 } as const;
type SegName = keyof typeof SEG;
export const X: Record<SegName, [number, number]> = { deck: [0, SEG.deck], bowl: [SEG.deck, SEG.deck + SEG.bowl] };
export const L = X.bowl[1];            // 一圈 1380 px
const wrapK = (x: number) => ((x % L) + L) % L;
const seg = (k: number): [SegName, number] => (k < X.deck[1] ? ["deck", k / SEG.deck] : ["bowl", (k - X.bowl[0]) / SEG.bowl]);
/** 碗池剖面：平底、邊緣陡（四次方 U） */
const bowlY = (u: number) => TOP + D * (1 - Math.pow(2 * u - 1, 4));
export const groundAt = (x: number): number | null => { const [n, u] = seg(wrapK(x)); return n === "deck" ? TOP : bowlY(u); };
export const riderAt = (x: number) => { const [n, u] = seg(wrapK(x)); return { y: groundAt(x) as number, n: n as string, u }; };
export const angAt = (x: number) => (Math.atan2((groundAt(x + 4) as number) - (groundAt(x - 4) as number), 8) * 180) / Math.PI;

// ── 時間軸：開場 15 → 10 圈 × 16 秒（吸4 停4 吐4 停4）→ 收尾 9 ＝ 184 秒 ──
export const INTRO = 15, END = 9, IN = 4, HOLD1 = 4, OUT = 4, HOLD2 = 4, ROUND = IN + HOLD1 + OUT + HOLD2;
export const ROUNDS = 10;
export const HOLDS = Array(ROUNDS).fill(HOLD2) as number[];
export const CS: number[] = Array.from({ length: ROUNDS + 1 }, (_, i) => INTRO + i * ROUND);
export const PLAY_END = CS[ROUNDS], TOTAL = PLAY_END + END;
export const STAGE_START = [0, 4, 7];
export const stageOf = (c: number) => (c >= STAGE_START[2] ? 2 : c >= STAGE_START[1] ? 1 : 0);
export type Phase = "intro" | "in" | "out" | "hold" | "end";
/** side：方塊的第幾邊（0 吸、1 停、2 吐、3 停） */
export const breathAt = (t: number) => {
  if (t < INTRO) return { phase: "intro" as Phase, c: -1, k: t / INTRO, s0: 0, len: INTRO, side: -1 };
  if (t >= PLAY_END) return { phase: "end" as Phase, c: ROUNDS, k: Math.min(1, (t - PLAY_END) / END), s0: PLAY_END, len: END, side: -1 };
  const c = Math.min(ROUNDS - 1, Math.floor((t - INTRO) / ROUND)), w = t - CS[c];
  const P: [Phase, number][] = [["in", IN], ["hold", HOLD1], ["out", OUT], ["hold", HOLD2]];
  let a = 0;
  for (let i = 0; i < 4; i++) { const [ph, len] = P[i]; if (w < a + len || i === 3) return { phase: ph, c, k: Math.min(1, (w - a) / len), s0: CS[c] + a, len, side: i }; a += len; }
  throw new Error("unreachable");
};
const ez = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
const DECK0 = 40, WALL = (Math.atan(8 * D / SEG.bowl) * 180) / Math.PI; // 邊緣牆角度 ≈ 73°
/** 角色姿態：世界 x、y（板底）、板子角度、在哪一段、段內進度、stall＝停在邊緣 */
export const riderPose = (t: number) => {
  const b = breathAt(t);
  const pose = (x: number, ang?: number, n?: string) => { const r = riderAt(x); return { x, y: r.y, ang: ang ?? angAt(x), n: n ?? r.n, u: r.u, theta: 0 }; };
  if (b.phase === "intro") return pose(20 + (DECK0 + 60 - 20) * b.k);
  if (b.phase === "end") return pose(ROUNDS * L + DECK0 + 380 * (1 - Math.pow(1 - b.k, 2.2)));
  const o = b.c * L, lipA = o + X.deck[1], lipB = o + L;
  if (b.side === 0) return pose(o + DECK0 + (lipA - 8 - o - DECK0) * (1 - Math.pow(1 - b.k, 1.6)), 0, "deck");
  if (b.side === 1) {                 // 站上邊緣：板尾卡在 coping，最後 30% 往前壓、板頭指向碗底（drop in）
    const tip = ez((b.k - 0.7) / 0.3);
    return { ...pose(lipA - 8 + 8 * tip, WALL * tip * 0.85 + Math.sin(t * 5) * 1.2 * (1 - tip), "stallA"), y: TOP };
  }
  if (b.side === 2) return pose(lipA + 2 + (SEG.bowl - 4) * ez(b.k), undefined, "bowl"); // 擺盪：兩端慢、碗底最快
  // 對面邊緣：前 30% 從牆面轉平（rock），停住，最後滾上下一個平台
  const rock = ez(b.k / 0.3), roll = ez((b.k - 0.85) / 0.15);
  return { ...pose(lipB - 2 + (DECK0 + 2) * roll, -WALL * (1 - rock), "stallB"), y: TOP };
};
export const riderX = (t: number) => riderPose(t).x;
export const breathsDone = (t: number) => { let n = 0; for (let c = 0; c < ROUNDS; c++) if (t >= CS[c + 1]) n++; return n; };
export const progress = (t: number) => Math.max(0, Math.min(1, (t - INTRO) / (PLAY_END - INTRO)));
