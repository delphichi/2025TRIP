// 呼吸衝浪 EP1 乘浪上下 Waikiki：浪的形狀＋時間軸
// 呼吸法＝共振呼吸 5-5（沒有停氣）。一口：吸 5 秒沿浪面爬上浪頂（浪管下）→ 吐 5 秒滑回浪底。浪一直往右推進，鏡頭跟著浪。
// 座標同滑板：px，y 往下；3D 單位＝px/100，高度＝(SEA - y)/100
export const SEA = 900, H = 380, FACE = 520, BACK = 760;
/** 浪面（浪頂右邊）：s=0 浪頂、s=1 浪底 */
export const faceY = (s: number) => SEA - H * Math.pow(1 - Math.max(0, Math.min(1, s)), 2.4);
/** 浪背（浪頂左邊）：lx∈[-BACK,0] */
export const backY = (lx: number) => SEA - H * (0.5 + 0.5 * Math.cos((Math.PI * Math.max(-BACK, Math.min(0, lx))) / BACK));
/** 浪的剖面（局部 x，浪頂在 0）：不含浪唇 */
export const waveY = (lx: number) => (lx <= 0 ? backY(lx) : faceY(lx / FACE));

// ── 時間軸：開場 15 → 16 口 × 10 秒（吸 5 吐 5）→ 收尾 9 ＝ 184 秒 ──
export const INTRO = 15, END = 9, IN = 5, OUT = 5, ROUND = IN + OUT, ROUNDS = 16;
export const HOLDS = Array(ROUNDS).fill(0) as number[];
export const CS: number[] = Array.from({ length: ROUNDS + 1 }, (_, i) => INTRO + i * ROUND);
export const PLAY_END = CS[ROUNDS], TOTAL = PLAY_END + END;
export const STAGE_START = [0, 6, 11];
export const stageOf = (c: number) => (c >= STAGE_START[2] ? 2 : c >= STAGE_START[1] ? 1 : 0);
export type Phase = "intro" | "in" | "out" | "hold" | "end";
export const breathAt = (t: number) => {
  if (t < INTRO) return { phase: "intro" as Phase, c: -1, k: t / INTRO, s0: 0, len: INTRO };
  if (t >= PLAY_END) return { phase: "end" as Phase, c: ROUNDS, k: Math.min(1, (t - PLAY_END) / END), s0: PLAY_END, len: END };
  const c = Math.min(ROUNDS - 1, Math.floor((t - INTRO) / ROUND)), w = t - CS[c];
  return w < IN ? { phase: "in" as Phase, c, k: w / IN, s0: CS[c], len: IN } : { phase: "out" as Phase, c, k: (w - IN) / OUT, s0: CS[c] + IN, len: OUT };
};
const ez = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
/** 浪頂的世界 x：一直往右推進（開場慢慢加速） */
export const SPEED = 260;
export const waveX = (t: number) => 600 + SPEED * (t < 4 ? (t * t) / 8 : t - 2);
/** 在浪面上的高度 0（浪底）～1（浪頂下）：吸＝爬上、吐＝滑下（正弦，跟呼吸計同一條線） */
export const fillAt = (t: number) => {
  const b = breathAt(t);
  if (b.phase === "intro") return 0.15 + 0.2 * ez(t / INTRO);
  if (b.phase === "end") return 0.35 * (1 - ez(b.k * 2));
  return b.phase === "in" ? ez(b.k) : 1 - ez(b.k);
};
/** 角色姿態：世界 x、y、板子角度（貼著浪面）、f */
export const riderPose = (t: number) => {
  const f = fillAt(t), s = 1 - 0.82 * f, lx = s * FACE;
  const y = faceY(s), dy = faceY(s + 0.01) - faceY(s - 0.01), ang = (Math.atan2(dy, 0.02 * FACE) * 180) / Math.PI;
  return { x: waveX(t) + lx, y, ang: ang * 0.8, f, n: "face", u: s, theta: 0 };
};
export const breathsDone = (t: number) => { let n = 0; for (let c = 0; c < ROUNDS; c++) if (t >= CS[c + 1]) n++; return n; };
export const progress = (t: number) => Math.max(0, Math.min(1, (t - INTRO) / (PLAY_END - INTRO)));
