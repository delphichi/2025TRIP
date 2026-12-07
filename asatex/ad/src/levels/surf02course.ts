// 呼吸衝浪 EP2 鑽進浪管 Tahiti（Teahupo'o）：管浪的形狀＋時間軸
// 呼吸法＝4-7-8 呼吸。一道浪：吸 4 秒（浪長高、浪唇開始拋出、角色被浪接起爬進口袋）→ 停 7 秒（浪唇整個蓋下來＝在浪管裡）→ 吐 8 秒（從浪管衝出去、浪變小變白浪）。
// 座標同 EP1：px，y 往下；3D 單位＝px/100，高度＝(SEA - y)/100
export const SEA = 900, H = 420, FACE = 540, BACK = 760;
const clamp = (u: number) => Math.max(0, Math.min(1, u));
const ez = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));

// ── 時間軸：開場 15 → 9 道浪 × 19 秒（吸 4 停 7 吐 8）→ 收尾 9 ＝ 195 秒 ──
export const INTRO = 15, END = 9, IN = 4, HOLD = 7, OUT = 8, ROUND = IN + HOLD + OUT, ROUNDS = 9;
export const HOLDS = Array(ROUNDS).fill(HOLD) as number[];
export const CS: number[] = Array.from({ length: ROUNDS + 1 }, (_, i) => INTRO + i * ROUND);
export const PLAY_END = CS[ROUNDS], TOTAL = PLAY_END + END;
export const STAGE_START = [0, 3, 6];
export const stageOf = (c: number) => (c >= STAGE_START[2] ? 2 : c >= STAGE_START[1] ? 1 : 0);
export type Phase = "intro" | "in" | "out" | "hold" | "end";
export const breathAt = (t: number) => {
  if (t < INTRO) return { phase: "intro" as Phase, c: -1, k: t / INTRO, s0: 0, len: INTRO };
  if (t >= PLAY_END) return { phase: "end" as Phase, c: ROUNDS, k: Math.min(1, (t - PLAY_END) / END), s0: PLAY_END, len: END };
  const c = Math.min(ROUNDS - 1, Math.floor((t - INTRO) / ROUND)), w = t - CS[c];
  if (w < IN) return { phase: "in" as Phase, c, k: w / IN, s0: CS[c], len: IN };
  if (w < IN + HOLD) return { phase: "hold" as Phase, c, k: (w - IN) / HOLD, s0: CS[c] + IN, len: HOLD };
  return { phase: "out" as Phase, c, k: Math.min(1, (w - IN - HOLD) / OUT), s0: CS[c] + IN + HOLD, len: OUT };
};

/** 浪頂的世界 x：一直往右推進 */
export const SPEED = 240;
export const waveX = (t: number) => 600 + SPEED * (t < 4 ? (t * t) / 8 : t - 2);

/** 浪的狀態：h＝高度比例、L＝浪唇拋出程度（0 沒有唇、1 蓋到海面＝浪管關起來） */
const H0 = 0.42;
export const waveState = (t: number) => {
  const b = breathAt(t);
  if (b.phase === "intro") return { h: H0 + 0.3 * ez(b.k), L: 0.25 * ez(b.k) };
  if (b.phase === "in") return { h: H0 + (1 - H0) * ez(b.k), L: ez((b.k - 0.2) / 0.8) };
  if (b.phase === "hold") return { h: 1, L: 1 };
  if (b.phase === "out") return { h: 1 - (1 - H0) * ez(b.k / 0.85), L: 1 - ez((b.k - 0.12) / 0.55) };
  return { h: H0 * (1 - 0.4 * ez(b.k)), L: 0 };
};

/** 浪面（浪頂右邊，lx∈[0,FACE]）、浪背（lx∈[-BACK,0]）—— h 縮放高度 */
export const faceY = (lx: number, h = 1) => SEA - H * h * Math.pow(1 - clamp(lx / FACE), 2.4);
export const backY = (lx: number, h = 1) => SEA - H * h * (0.5 + 0.5 * Math.cos((Math.PI * Math.max(-BACK, Math.min(0, lx))) / BACK));

/** 浪唇圓弧的圓心與半徑（浪管＝這個圓裡面、浪面上面的空間） */
export const tube = (h: number) => {
  const cx = 0.42 * FACE * (0.6 + 0.4 * h), cy = SEA - 0.4 * H * h;
  const ax = 0, ay = SEA - H * h, R = Math.hypot(ax - cx, ay - cy);
  const a0 = Math.atan2(ay - cy, ax - cx), a1 = Math.asin(Math.min(0.99, (SEA - 6 - cy) / R));
  return { cx, cy, R, a0, a1 };
};

/** 浪唇厚度：a＝沿弧位置 0（浪頂）～1（唇尖） */
export const lipThick = (a: number, h: number, L: number) => (125 - 75 * a) * Math.sqrt(h) * (0.35 + 0.65 * Math.min(1, L * 3));

/** 浪的剖面上緣（從浪背左邊到前面海面），含浪唇外弧→唇尖→內弧→浪面；給 3D 擠出用 */
export const profile = (h: number, L: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let lx = -BACK - 200; lx < 0; lx += 20) pts.push([lx, backY(lx, h)]);
  const { cx, cy, R, a0, a1 } = tube(h), at = a0 + (a1 - a0) * L, n = 28;
  const tk = (a: number) => lipThick(a, h, L);
  let faceFrom = 0;
  if (L > 0.02) {
    for (let i = 0; i <= n; i++) { const a = i / n, th = a0 + (at - a0) * a; pts.push([cx + R * Math.cos(th), cy + R * Math.sin(th)]); }
    for (let i = n; i >= 0; i--) {   // 內弧：從唇尖往回，碰到浪面就停
      const a = i / n, th = a0 + (at - a0) * a, r = R - tk(a), x = cx + r * Math.cos(th), y = cy + r * Math.sin(th);
      if (x > 0 && y >= faceY(x, h) - 2) { faceFrom = x; break; }
      pts.push([x, y]); faceFrom = Math.max(0, x);
    }
  } else pts.push([0, SEA - H * h]);
  for (let s = faceFrom / FACE; s <= 1.0001; s += 0.03) pts.push([s * FACE, faceY(s * FACE, h)]);
  pts.push([FACE + 600, SEA]);
  return pts;
};

// 角色在浪上的位置（浪的局部 x）
export const POCKET = 0.4 * FACE, AHEAD = FACE + 170;
export const rideY = (lx: number, h: number) => (lx < FACE ? faceY(lx, h) : SEA);
export const riderPose = (t: number) => {
  const b = breathAt(t), { h } = waveState(t);
  let lx: number;
  if (b.phase === "intro") lx = AHEAD - 60 * ez(b.k);
  else if (b.phase === "in") lx = AHEAD + (POCKET - AHEAD) * ez(b.k);          // 浪追上來把角色接起、爬進口袋
  else if (b.phase === "hold") lx = POCKET + 8 * Math.sin(t * 1.6);              // 在浪管裡穩住
  else if (b.phase === "out") lx = POCKET + (AHEAD - POCKET) * (1 - Math.pow(1 - b.k, 2.2)); // 從浪管衝出去
  else lx = AHEAD + 260 * ez(b.k);
  const y = rideY(lx, h), dy = rideY(lx + 4, h) - rideY(lx - 4, h), ang = (Math.atan2(dy, 8) * 180) / Math.PI;
  return { x: waveX(t) + lx, lx, y, ang: ang * 0.8, h };
};
export const breathsDone = (t: number) => { let n = 0; for (let c = 0; c < ROUNDS; c++) if (t >= CS[c + 1]) n++; return n; };
export const progress = (t: number) => Math.max(0, Math.min(1, (t - INTRO) / (PLAY_END - INTRO)));
