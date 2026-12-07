// FeelFul《CalmQuest》LV.11 跳水母 Jelly Jump（2026-10-20 用戶提案，參考攀岩牆圓球岩點＋水上樂園配色）。
// 水上樂園的藍色攀岩牆（像泳池），一隻隻彩色水母當岩點，左右交錯往上排。
//   吸 4：往上跳到下一隻水母，身體拉長變瘦（觸手併攏）
//   停 4：站在水母上不動（畫面凍結）
//   吐 6：站在水母上，身體慢慢變胖變大，吹泡泡；水母被壓得扁扁的
// 吐完不停，接著吸氣再往上跳。鏡頭跟著章魚往上。
// JellySheet＝三格確認圖；JellyJumpGame（JellyJump／JellyJumpEN）＝正式版 52 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";
import { Fireworks } from "./Halloween";

const INK = "#123a6b";
const C = "#1f8fe0";
const JCOL: [string, string][] = [["#ff8a3d", "#c9531a"], ["#3fa9ff", "#1a6fc9"], ["#ffd23f", "#c99a12"], ["#ff5a7a", "#c42a4a"], ["#4cd28a", "#1f9a5a"]];
// 水母位置（世界座標，往上越來越高）：左右交錯
export const JELLY = Array.from({ length: 6 }, (_, i) => ({ x: i % 2 ? 690 : 390, y: 1380 - i * 440 }));
export const STAND = 92; // 章魚腳底到水母中心的高度

// 背景：水上樂園彎曲水道（用戶 10/20：彎曲水道視覺效果比較好；配色參考攀岩館粉紅／湖水藍／深藍斜帶）
// 三條滑水道從上彎到下，裡面白色水紋往下流；cam＝鏡頭往上移的量（水道跟著捲）
const CHANNELS = [
  { x: 250, a: 150, p: 900, ph: 0, w: 230, c: "#f6a6c6", e: "#e47aa6" },
  { x: 600, a: 190, p: 1100, ph: 2.1, w: 260, c: "#5fbcef", e: "#3a8fd0" },
  { x: 900, a: 120, p: 800, ph: 4.0, w: 180, c: "#2f7fd0", e: "#1f5fa8" },
];
const chX = (ch: (typeof CHANNELS)[number], wy: number) => ch.x + ch.a * Math.sin((wy / ch.p) * Math.PI * 2 + ch.ph);
// ★10/20 用戶看完說「畫面太亂」→ 停用（保留不刪），背景改回 PoolWall 磁磚牆
export const CurvyWall: React.FC<{ f: number; cam: number }> = ({ f, cam }) => (
  <g>
    <defs>
      <linearGradient id="jjCurvy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bff0ea" /><stop offset="1" stopColor="#7fd8d0" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#jjCurvy)" />
    {CHANNELS.map((ch, i) => {
      const ys = Array.from({ length: 41 }, (_, k) => -60 + k * 51);
      const L = ys.map((y) => `${(chX(ch, y - cam) - ch.w / 2).toFixed(1)},${y}`);
      const R = ys.map((y) => `${(chX(ch, y - cam) + ch.w / 2).toFixed(1)},${y}`).reverse();
      const mid = (dx: number) => "M" + ys.map((y) => `${(chX(ch, y - cam) + dx).toFixed(1)},${y}`).join(" L");
      return (
        <g key={i}>
          <path d={`M${L.join(" L")} L${R.join(" L")} Z`} fill={ch.c} />
          <path d={mid(-ch.w / 2)} stroke={ch.e} strokeWidth={10} fill="none" />
          <path d={mid(ch.w / 2)} stroke={ch.e} strokeWidth={10} fill="none" />
          {/* 往下流的水紋 */}
          {[-0.25, 0.05, 0.3].map((r, k) => <path key={k} d={mid(ch.w * r)} stroke="#fff" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="60 140" strokeDashoffset={-(f * 6 + k * 70)} />)}
        </g>
      );
    })}
    {/* 氣泡往上飄 */}
    {Array.from({ length: 16 }, (_, i) => {
      const x = 120 + ((i * 197) % 840), y = 1920 - ((f * (1.5 + (i % 3)) + i * 230 + cam) % 2100);
      return <circle key={i} cx={x + Math.sin(f / 15 + i) * 12} cy={y} r={6 + (i % 4) * 4} fill="#fff" fillOpacity={0.2} stroke="#fff" strokeOpacity={0.7} strokeWidth={3} />;
    })}
  </g>
);

// 背景：水上樂園攀岩牆（藍色泳池磁磚＋兩側彩色直條＋光紋＋氣泡），cam＝鏡頭往上移的量
export const PoolWall: React.FC<{ f: number; cam: number }> = ({ f, cam }) => {
  const off = ((cam % 120) + 120) % 120;
  return (
    <g>
      <defs>
        <linearGradient id="jjWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd6ff" /><stop offset="1" stopColor="#2a8fe0" /></linearGradient>
        <linearGradient id="jjRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#jjWall)" />
      {Array.from({ length: 18 }, (_, i) => <line key={"h" + i} x1={0} x2={1080} y1={i * 120 + off - 120} y2={i * 120 + off - 120} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={3} />)}
      {Array.from({ length: 10 }, (_, i) => <line key={"v" + i} y1={0} y2={1920} x1={i * 120} x2={i * 120} stroke="#ffffff" strokeOpacity={0.1} strokeWidth={3} />)}
      {[160, 420, 700, 900].map((x, i) => <path key={i} d={`M${x + Math.sin(f / 30 + i) * 30},0 L${x + 90 + Math.sin(f / 30 + i) * 30},0 L${x + 40},1920 L${x - 30},1920 Z`} fill="url(#jjRay)" opacity={0.5} />)}
      {[0, 1].map((side) => (
        <g key={side} transform={`translate(${side ? 1080 - 70 : 0},0)`}>
          {Array.from({ length: 12 }, (_, i) => {
            const y = ((i * 260 + cam * 1) % 3120) - 300;
            return <rect key={i} x={side ? 12 : 8} y={y} width={50} height={250} rx={10} fill={["#ff5a5a", "#ffd23f", "#4cd28a", "#ff8a3d"][(i + side) % 4]} />;
          })}
        </g>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const x = 120 + ((i * 197) % 840), y = 1920 - ((f * (1.5 + (i % 3)) + i * 230 + cam) % 2100);
        return <circle key={i} cx={x + Math.sin(f / 15 + i) * 12} cy={y} r={6 + (i % 4) * 4} fill="#fff" fillOpacity={0.15} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />;
      })}
    </g>
  );
};

// 彩色水母（像攀岩圓球岩點：圓頂＋圓點＋可愛臉＋飄動觸手）；squash＝被踩扁的程度 0..1
export const Jelly: React.FC<{ i: number; f: number; squash?: number }> = ({ i, f, squash = 0 }) => {
  const [c1, c2] = JCOL[i % JCOL.length];
  const sy = 1 - 0.18 * squash, sx = 1 + 0.12 * squash;
  return (
    <g>
      {Array.from({ length: 5 }, (_, k) => {
        const x0 = -60 + k * 30;
        return <path key={k} d={`M${x0},20 Q${x0 + Math.sin(f / 9 + k) * 18},70 ${x0 + Math.sin(f / 7 + k) * 10},120 Q${x0 + Math.sin(f / 8 + k + 1) * 16},150 ${x0},175`} stroke={c1} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />;
      })}
      <g transform={`scale(${sx},${sy})`}>
        <path d="M-105,22 Q-110,-95 0,-98 Q110,-95 105,22 Q80,34 52,22 Q26,36 0,22 Q-26,36 -52,22 Q-80,34 -105,22 Z" fill={c1} stroke={c2} strokeWidth={6} />
        <ellipse cx={-40} cy={-58} rx={30} ry={16} fill="#fff" opacity={0.45} transform="rotate(-20,-40,-58)" />
        {[[-62, -20], [58, -36], [20, -70], [-20, 6]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={11} fill={c2} opacity={0.55} />)}
        <circle cx={-24} cy={-14} r={8} fill={INK} /><circle cx={24} cy={-14} r={8} fill={INK} />
        <circle cx={-21} cy={-17} r={3} fill="#fff" /><circle cx={27} cy={-17} r={3} fill="#fff" />
        <path d="M-10,2 Q0,10 10,2" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={-44} cy={0} rx={10} ry={6} fill="#ffb3d1" /><ellipse cx={44} cy={0} rx={10} ry={6} fill="#ffb3d1" />
      </g>
    </g>
  );
};

// 章魚：thin＝變瘦（吸氣跳起來）、fat＝變胖（吐氣），兩者 0..1；腳底在 (0,0)
export const JumpOcto: React.FC<{ thin: number; fat: number; phase: string; f: number; bubbles?: boolean }> = ({ thin, fat, phase, f, bubbles = false }) => {
  const sx = 1 - 0.25 * thin + 0.3 * fat, sy = 1 + 0.22 * thin - 0.08 * fat;
  const moving = phase !== "ready";
  return (
    <g>
      <g transform={`scale(${sx},${sy}) translate(0,-88) scale(0.36)`}>
        <OctoV2 fill={thin > 0 ? 1 - thin * 0.3 : fat} phase={phase} f={f} lively={moving ? 2.6 : 1} jet={thin > 0} />
      </g>
      {bubbles && Array.from({ length: 6 }, (_, i) => {
        const p = (f / 30 + i / 6) % 1, r = 8 + 18 * Math.min(1, p * 2);
        return <circle key={i} cx={70 + p * 150} cy={-110 - p * 160 + Math.sin(f / 8 + i) * 10} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={4} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5} />;
      })}
    </g>
  );
};

// 跳躍弧線：從第 i 隻水母頂跳到第 i+1 隻，k＝0..1
export const jumpAt = (i: number, k: number) => {
  const a = JELLY[i], b = JELLY[i + 1];
  const x = a.x + (b.x - a.x) * k;
  const y = a.y - STAND + (b.y - a.y) * k - 260 * Math.sin(Math.PI * k);
  return { x, y };
};

const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.11 Jelly Jump</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// ── 確認圖：三格 吸（跳起來、變瘦）／停（站在水母上不動）／吐（變胖、水母被壓扁）──
export const JellySheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { mode: "in", big: "吸 2", en: "INHALE · 往上跳", label: "吸 4 秒：往上跳到下一隻水母，身體變瘦" },
    { mode: "hold", big: "停 3", en: "HOLD · 停在水母上", label: "停 4 秒：站在水母上，不動" },
    { mode: "out", big: "吐 3", en: "EXHALE · 變大", label: "吐 6 秒：站著慢慢變胖，水母被壓扁" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const pos = p.mode === "in" ? jumpAt(0, 0.55) : { x: JELLY[1].x, y: JELLY[1].y - STAND };
        const cam = 1250 - pos.y; // 讓章魚在畫面 y≈1250
        const ff = p.mode === "hold" ? 40 : f;
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <PoolWall f={ff} cam={cam} />
              <g transform={`translate(0,${cam})`}>
                {JELLY.map((j, k) => <g key={k} transform={`translate(${j.x},${j.y})`}><Jelly i={k} f={ff} squash={k === 1 && p.mode === "out" ? 0.8 : k === 1 && p.mode === "hold" ? 0.3 : 0} /></g>)}
                {p.mode === "in" && [0.75, 0.92].map((k, s) => { const q = jumpAt(0, k); return <g key={s} transform={`translate(${q.x},${q.y - 200}) rotate(${f * 2 + s * 40})`}><circle r={34} fill="#fff6b0" opacity={0.5} /><path d={star(30)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /></g>; })}
                <g transform={`translate(${pos.x},${pos.y})`}>
                  <JumpOcto thin={p.mode === "out" ? 0 : 1} fat={p.mode === "out" ? 0.8 : 0} phase={p.mode === "in" ? "in" : p.mode === "out" ? "out" : "ready"} f={ff} bubbles={p.mode === "out"} />
                </g>
              </g>
            </svg>
            <Hud score={p.mode === "in" ? 10 : 30} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（約 52 秒）：開場 5＋3 輪（吸 4／停 4／吐 6，吐完不停）＋結尾 5 ──
// 吸：從第 n 隻跳到第 n+1 隻（變瘦、沿途收 3 顆星）；停：站在水母上凍結；吐：慢慢變胖、水母被壓扁、吹泡泡。
export const J_IN = 4, J_HOLD = 4, J_OUT = 6, J_START = 5, J_N = 3, J_END = 5;
export const J_CYC = J_IN + J_HOLD + J_OUT;
export const J_DUR_S = J_START + J_N * J_CYC + J_END;
export const J_DUR = Math.round(J_DUR_S * 30);
const JSEG = (n: number, s: number) => J_START + n * J_CYC + [0, J_IN, J_IN + J_HOLD][s];
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const FAT = 0.85; // 吐完的胖度
// 跳躍進度：吸氣第 0.2～3.6 秒在空中
const JUMP0 = 0.2, JUMP_T = 3.4;
const jumpK = (w: number) => easeIO((w - JUMP0) / JUMP_T);
// 每次跳躍沿路 3 顆星（在弧線上 k＝0.3／0.5／0.7），什麼時候被收到
const STAR_K = [0.3, 0.5, 0.7];
const starTime = (m: number, k: number) => JSEG(m, 0) + JUMP0 + (Math.acos(1 - 2 * k) / Math.PI) * JUMP_T;
const LAND = JUMP0 + JUMP_T - 0.15; // 落地音效時間（相對吸氣開始）
// 英文每段一句（秒數為實測，scripts/feelful_jelly_vo.sh）
const EN_LINES: [string, number][] = [["Breathe in. Jump up.", 1.67], ["Hold. Stay still.", 1.71], ["Breathe out. Grow big and round.", 2.85],
  ["Breathe in. Jump again.", 1.87], ["Hold.", 0.42], ["Breathe out. Slowly.", 2.0], ["Last one. Breathe in. Jump!", 2.82], ["Hold gently.", 1.03], ["Breathe out. All the way.", 2.02]];

export const JellyJumpGame: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < J_START;
  const playEnd = J_START + J_N * J_CYC;
  const u = Math.max(0, t - J_START);
  const n = Math.min(J_N - 1, Math.floor(u / J_CYC));
  const w = u - n * J_CYC;
  const seg = t >= playEnd ? 3 : ready ? -1 : w < J_IN ? 0 : w < J_IN + J_HOLD ? 1 : 2; // -1＝開場、3＝結尾
  const hold = seg === 1;
  const af = hold ? Math.round(JSEG(n, 1) * 30) : f; // 停的時候整個畫面凍結
  const w2 = w - J_IN - J_HOLD; // 吐氣已經過幾秒
  const tEnd = t - playEnd;
  // 章魚站哪隻水母、身體形狀
  const kj = seg === 0 ? jumpK(w) : 0;
  const on = seg === -1 ? 0 : seg === 3 ? J_N : seg === 0 ? n : n + 1;
  const pos = seg === 0 ? jumpAt(n, kj) : { x: JELLY[on].x, y: JELLY[on].y - STAND };
  const baseY = seg === 0 ? JELLY[n].y - STAND + (JELLY[n + 1].y - JELLY[n].y) * kj : pos.y;
  const cam = 1250 - baseY; // 鏡頭跟著章魚（不跟跳躍弧線上下晃）
  const thin = seg === 0 ? easeIO(w / 1.2) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO(w2 / 1.5) : 0;
  const fat = seg === 0 ? (n > 0 ? FAT * (1 - easeIO(w / 0.8)) : 0) : seg === 2 ? FAT * easeIO(w2 / J_OUT) : seg === 3 ? FAT * (1 - easeIO(tEnd / 1.5)) : 0;
  const phase = seg === 0 ? "in" : seg === 2 ? "out" : "ready";
  // 水母被壓扁的程度
  const squash = (j: number) => {
    if (seg === -1) return j === 0 ? 0.2 : 0;
    if (seg === 0) {
      if (j === n) return (n === 0 ? 0.2 : 0.8) * Math.max(0, 1 - w / 0.5) - 0.15 * Math.sin(Math.min(1, w / 0.9) * Math.PI * 2) * Math.max(0, 1 - w / 0.9);
      if (j === n + 1) return kj > 0.9 ? 0.3 * (kj - 0.9) / 0.1 : 0;
      return 0;
    }
    if (j !== on) return 0;
    if (seg === 1) return 0.3;
    if (seg === 2) return 0.3 + 0.5 * easeIO(w2 / J_OUT);
    return 0.3 + 0.5 * (1 - easeIO(tEnd / 1.5));
  };
  const remain = seg === 0 ? Math.ceil(J_IN - w - 0.001) : seg === 1 ? Math.ceil(J_IN + J_HOLD - w - 0.001) : Math.ceil(J_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, J_START - 0.3, J_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [playEnd + 0.6, playEnd + 1.1, J_DUR_S - 0.4, J_DUR_S], [0, 1, 1, 0], clamp);
  const stars = Array.from({ length: J_N }, (_, m) => STAR_K.map((k) => ({ m, k, at: starTime(m, k) }))).flat();
  const score = stars.filter((s) => t >= s.at).length * 10 + (t >= playEnd ? 50 : 0);
  const lineIdx = n * 3 + Math.max(0, Math.min(2, seg));
  const sgi = Math.max(0, Math.min(2, seg));
  const bigZh = ["吸", "停", "吐"][sgi], bigEn = ["IN", "HOLD", "OUT"][sgi];
  const subZh = ["INHALE · 變瘦往上跳", "HOLD · 站穩不動", "EXHALE · 慢慢變胖"][sgi];
  return (
    <AbsoluteFill style={{ background: "#2a8fe0" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <PoolWall f={af} cam={cam} />
        <g transform={`translate(0,${cam})`}>
          {JELLY.map((j, k) => <g key={k} transform={`translate(${j.x},${j.y})`}><Jelly i={k} f={af} squash={squash(k)} /></g>)}
          {stars.map((s, i) => {
            const q = jumpAt(s.m, s.k), gone = t - s.at;
            if (gone > 0.35) return null;
            // 只顯示下一跳的星星：上一跳落地後（停的時候）才淡入
            const show = s.m === 0 ? 1 : interpolate(t, [JSEG(s.m - 1, 1), JSEG(s.m - 1, 1) + 0.6], [0, 1], clamp);
            if (show <= 0) return null;
            const sc = gone > 0 ? 1 + gone * 2.5 : show, op = gone > 0 ? 1 - gone / 0.35 : show;
            return <g key={i} transform={`translate(${q.x},${q.y - 130 - (gone > 0 ? gone * 120 : 0)}) rotate(${af * 2 + i * 40}) scale(${sc})`} opacity={op}><circle r={34} fill="#fff6b0" opacity={0.5} /><path d={star(30)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /></g>;
          })}
          <g transform={`translate(${pos.x},${pos.y})`}>
            <JumpOcto thin={thin} fat={fat} phase={phase} f={af} bubbles={seg === 2} />
          </g>
        </g>
        {seg === 3 && <Fireworks t={tEnd} />}
      </svg>
      <Hud score={score} />
      {seg >= 0 && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? bigEn : bigZh} ${remain}`} en={en ? (EN_LINES[lineIdx]?.[0] ?? "").toUpperCase() : subZh} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Jelly Jump<br />Breathing Game</> : <>跳水母<br />呼吸遊戲</>}
        <div style={{ marginTop: 18, fontSize: en ? 38 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "Inhale = jump · Exhale = grow" : "吸氣往上跳・吐氣變胖胖"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>You made it<br />to the top! 🎉</> : <>爬到最上面了<br />好棒 🎉</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.22} />
      <Audio src={staticFile("feelful/jelly/bgm.wav")} volume={0.2} />
      {Array.from({ length: J_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(JSEG(m, 0))} durationInFrames={sec(J_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(JSEG(m, 0) + LAND)}><Audio src={staticFile("feelful/jelly/boing.wav")} volume={0.3} /></Sequence>
          <Sequence from={sec(JSEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          <Sequence from={sec(JSEG(m, 2))} durationInFrames={sec(J_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
        </React.Fragment>
      ))}
      {stars.map((s, i) => <Sequence key={"s" + i} from={sec(s.at)}><Audio src={staticFile("feelful/jelly/star.wav")} volume={0.22} /></Sequence>)}
      {[0, 0.7, 1.4, 2.1, 2.8].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/jelly/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(JSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/jelly/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.8)}><Audio src={staticFile("feelful/jelly/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/jelly/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(JSEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/jelly/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.8)}><Audio src={staticFile("feelful/jelly/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
