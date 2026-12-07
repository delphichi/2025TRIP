// FeelFul《CalmQuest》LV.10 萬聖節連連看 Halloween Connect（2026-10-20 用戶提案）。
// 玩法：4×4 萬聖節圖案盤，章魚是「連線筆」。
//   吸 4 秒：章魚沿格線游過去，拖出發光線，把兩個一樣的圖案連起來
//   停 4 秒：畫面凍結（章魚完全不動），被連起的一對微微發光
//   吐 6 秒：章魚往另一個方向游，連起下一對，邊游邊吹泡泡
// 一輪消兩對，3 輪＝6 對＝盤面清空＋煙火。開場 3 秒＋3×14 秒＝45 秒（吐完不停）。
// ★10/20 用戶改玩法：章魚只走空格、走過的路就是線；先碰第一個圖案再走到第二個；停完那對才消失。
// 連線照連連看規則：最多轉兩個彎、只走空格（可走盤面上方那一條外圈）。
// 圖案全部自己畫（參考圖只取氣氛），走可愛不嚇人路線；章魚戴小巫師帽。
// HalloweenSheet＝三格確認圖（吸／停／吐）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#2a1650";
const C = "#f07a1a"; // 南瓜橘（大字顏色）
export const H_IN = 4, H_HOLD = 4, H_OUT = 6, H_START = 5, H_N = 3, H_END = 5; // 開場 5 秒（中文開場配音 4.5 秒）
export const H_CYC = H_IN + H_HOLD + H_OUT;
export const H_DUR_S = H_START + H_N * H_CYC + H_END;
export const H_DUR = Math.round(H_DUR_S * 30);

// 盤面：4×4，格子 170，左上角 (160,760)。r = -1 是盤面上方外圈通道
export const CELL = 170, BX = 160, BY = 800;
export const cellXY = (c: number, r: number) => ({ x: BX + CELL / 2 + c * CELL, y: BY + CELL / 2 + r * CELL });

type Kind = "pumpkin" | "ghost" | "candy" | "bat" | "eye" | "skull";
// 初始盤面（. ＝空格，O＝章魚起點，站在南瓜旁邊）
//   r0: B  G  O  P
//   r1: E  .  C  S
//   r2: B  G  .  P
//   r3: E  C  S  .
export const OCTO_START: [number, number] = [2, 0];
export const TILES: { k: Kind; c: number; r: number }[] = [
  { k: "bat", c: 0, r: 0 }, { k: "ghost", c: 1, r: 0 }, { k: "pumpkin", c: 3, r: 0 },
  { k: "eye", c: 0, r: 1 }, { k: "candy", c: 2, r: 1 }, { k: "skull", c: 3, r: 1 },
  { k: "bat", c: 0, r: 2 }, { k: "ghost", c: 1, r: 2 }, { k: "pumpkin", c: 3, r: 2 },
  { k: "eye", c: 0, r: 3 }, { k: "candy", c: 1, r: 3 }, { k: "skull", c: 2, r: 3 },
];
// 用戶 2026-10-20 規則：章魚只走空格；一次只串一種圖案。
// route＝章魚這一步走的格子（從上一步停的地方出發），a＝route 裡第一個圖案的位置，最後一格＝第二個圖案。
// 發光線只畫 a → 終點（章魚走到第一個圖案才開始拉線）。吸那對停 4 秒後消失；吐那對吐完就消失（吐完不停）。
//   吸：幽靈（往左碰幽靈 → 往下到另一隻）→ 吐：糖果（往下碰糖果 → 往上繞到另一顆）
//   吸：南瓜 → 吐：蝙蝠 → 吸：眼球 → 吐：骷髏 → 盤面清空
// 章魚停在第二個圖案「前一格」（不蓋住圖案），發光線伸進第二個圖案；下一步從那一格出發。
export const PAIRS: { k: Kind; route: [number, number][]; a: number }[] = [
  { k: "ghost", route: [[2, 0], [1, 0], [1, 1], [1, 2]], a: 1 },
  { k: "candy", route: [[1, 1], [1, 2], [1, 3], [1, 2], [2, 2], [2, 1]], a: 2 },
  { k: "pumpkin", route: [[2, 2], [3, 2], [2, 2], [2, 1], [2, 0], [3, 0]], a: 1 },
  { k: "bat", route: [[2, 0], [1, 0], [1, 1], [1, 2], [0, 2], [1, 2], [1, 1], [1, 0], [0, 0]], a: 4 },
  { k: "eye", route: [[1, 0], [0, 0], [0, 1], [0, 2], [0, 3]], a: 2 },
  { k: "skull", route: [[0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1]], a: 3 },
];
// 章魚的位置：最多走到終點前一格
export const octoD = (route: [number, number][], d: number) => Math.min(d, pathLen(route) - CELL);
const ends = (i: number) => { const p = PAIRS[i]; return [p.route[p.a], p.route[p.route.length - 1]]; };
const pts = (path: [number, number][]) => path.map(([c, r]) => cellXY(c, r));
const segLen = (p: { x: number; y: number }[]) => p.slice(1).map((q, i) => Math.hypot(q.x - p[i].x, q.y - p[i].y));
export const pathLen = (path: [number, number][]) => segLen(pts(path)).reduce((a, b) => a + b, 0);
// 沿路線走到距離 d 的位置
export const pathAt = (path: [number, number][], d: number) => {
  const p = pts(path), L = segLen(p);
  let left = Math.max(0, d);
  for (let i = 0; i < L.length; i++) {
    if (left <= L[i]) { const k = left / L[i]; return { x: p[i].x + (p[i + 1].x - p[i].x) * k, y: p[i].y + (p[i + 1].y - p[i].y) * k, dx: Math.sign(p[i + 1].x - p[i].x), dy: Math.sign(p[i + 1].y - p[i].y) }; }
    left -= L[i];
  }
  const e = p[p.length - 1];
  return { x: e.x, y: e.y, dx: 0, dy: 0 };
};
// 畫到距離 d 為止的折線
const pathD = (path: [number, number][], d: number) => {
  const p = pts(path), L = segLen(p);
  const out = [p[0]];
  let left = d;
  for (let i = 0; i < L.length && left > 0; i++) {
    if (left >= L[i]) { out.push(p[i + 1]); left -= L[i]; } else { const k = left / L[i]; out.push({ x: p[i].x + (p[i + 1].x - p[i].x) * k, y: p[i].y + (p[i + 1].y - p[i].y) * k }); left = 0; }
  }
  return "M" + out.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" L");
};

// ── 圖案（每個畫在 ±60 的框裡，可愛版）──
export const Icon: React.FC<{ k: Kind; f: number }> = ({ k, f }) => {
  const bob = Math.sin(f / 12) * 2;
  if (k === "pumpkin") return (
    <g transform={`translate(0,${bob})`}>
      <path d="M-4,-44 Q0,-60 10,-62" stroke="#3f7a2a" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M6,-50 Q22,-62 30,-50 Q20,-46 6,-50 Z" fill="#6cc04a" />
      {[-30, -12, 12, 30].map((x, i) => <ellipse key={i} cx={x} cy={4} rx={26} ry={44} fill={i % 3 ? "#ff9a2e" : "#f28418"} stroke="#b9560c" strokeWidth={3} />)}
      <ellipse cx={0} cy={4} rx={22} ry={45} fill="#ffa63f" stroke="#b9560c" strokeWidth={3} />
      <path d="M-30,-8 L-16,-24 L-6,-6 Z M30,-8 L16,-24 L6,-6 Z" fill="#5a2a08" />
      <path d="M-28,14 Q0,40 28,14 L18,20 L10,12 L0,22 L-10,12 L-18,20 Z" fill="#5a2a08" />
      <path d="M-26,-8 L-18,-18 L-12,-8 Z M26,-8 L18,-18 L12,-8 Z" fill="#ffd36b" opacity={0.8} />
    </g>
  );
  if (k === "ghost") return (
    <g transform={`translate(0,${bob * 2})`}>
      <path d="M-40,46 L-40,-8 Q-40,-56 0,-56 Q40,-56 40,-8 L40,46 Q30,36 20,46 Q10,56 0,46 Q-10,36 -20,46 Q-30,56 -40,46 Z" fill="#fbf7ff" stroke="#9c8cc8" strokeWidth={4} />
      <ellipse cx={-14} cy={-12} rx={7} ry={11} fill={INK} /><ellipse cx={14} cy={-12} rx={7} ry={11} fill={INK} />
      <circle cx={-12} cy={-16} r={3} fill="#fff" /><circle cx={16} cy={-16} r={3} fill="#fff" />
      <ellipse cx={0} cy={10} rx={7} ry={9} fill={INK} />
      <ellipse cx={-26} cy={4} rx={8} ry={5} fill="#ffb3d1" /><ellipse cx={26} cy={4} rx={8} ry={5} fill="#ffb3d1" />
      <path d="M-40,0 Q-58,-6 -56,-22" stroke="#9c8cc8" strokeWidth={4} fill="#fbf7ff" />
    </g>
  );
  if (k === "candy") return (
    <g transform={`rotate(${-20 + bob * 2})`}>
      <path d="M-30,0 L-60,-24 L-54,0 L-60,24 Z" fill="#ff6fae" stroke="#b83c78" strokeWidth={3} strokeLinejoin="round" />
      <path d="M30,0 L60,-24 L54,0 L60,24 Z" fill="#ff6fae" stroke="#b83c78" strokeWidth={3} strokeLinejoin="round" />
      <circle r={32} fill="#ffd84a" stroke="#c98a12" strokeWidth={4} />
      {[-16, 0, 16].map((x, i) => <path key={i} d={`M${x - 8},-30 Q${x + 10},0 ${x - 8},30`} stroke="#ff8a3d" strokeWidth={6} fill="none" />)}
      <ellipse cx={-12} cy={-14} rx={8} ry={5} fill="#fff" opacity={0.7} />
    </g>
  );
  if (k === "bat") {
    const flap = Math.sin(f / 5) * 10;
    return (
      <g transform={`translate(0,${bob})`}>
        <path d={`M-14,-4 Q-40,${-34 - flap} -62,${-14 - flap} Q-52,-4 -54,10 Q-42,0 -34,14 Q-26,4 -14,12 Z`} fill="#7a4cc2" stroke={INK} strokeWidth={3} />
        <path d={`M14,-4 Q40,${-34 - flap} 62,${-14 - flap} Q52,-4 54,10 Q42,0 34,14 Q26,4 14,12 Z`} fill="#7a4cc2" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={4} rx={24} ry={28} fill="#5b3596" stroke={INK} strokeWidth={3} />
        <path d="M-18,-18 L-14,-36 L-4,-22 Z M18,-18 L14,-36 L4,-22 Z" fill="#5b3596" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={-9} cy={-2} r={8} fill="#fff" /><circle cx={9} cy={-2} r={8} fill="#fff" />
        <circle cx={-8} cy={0} r={4} fill={INK} /><circle cx={10} cy={0} r={4} fill={INK} />
        <path d="M-5,14 L-3,20 L-1,14 M1,14 L3,20 L5,14" stroke="#fff" strokeWidth={2.5} fill="#fff" />
      </g>
    );
  }
  if (k === "eye") {
    const look = Math.sin(f / 20) * 6;
    return (
      <g transform={`translate(0,${bob})`}>
        <circle r={46} fill="#fffafa" stroke="#c9a2b8" strokeWidth={4} />
        {[[-40, -14, -22, -6], [38, 18, 22, 8], [-30, 30, -18, 16], [30, -32, 18, -18]].map(([a, b, c2, d], i) => <path key={i} d={`M${a},${b} Q${(a + c2) / 2 + 4},${(b + d) / 2 - 4} ${c2},${d}`} stroke="#ff7a8a" strokeWidth={3} fill="none" />)}
        <circle cx={look} cy={2} r={22} fill="#4cc28a" stroke="#2a7a55" strokeWidth={3} />
        <circle cx={look} cy={2} r={11} fill={INK} />
        <circle cx={look - 6} cy={-5} r={5} fill="#fff" />
      </g>
    );
  }
  // skull：圓圓的卡通骷髏
  return (
    <g transform={`translate(0,${bob})`}>
      <path d="M-42,-4 Q-44,-50 0,-50 Q44,-50 42,-4 Q42,18 26,24 L26,40 L-26,40 L-26,24 Q-42,18 -42,-4 Z" fill="#f5f0ff" stroke="#9c8cc8" strokeWidth={4} />
      <ellipse cx={-16} cy={-6} rx={13} ry={15} fill="#4a3a7a" /><ellipse cx={16} cy={-6} rx={13} ry={15} fill="#4a3a7a" />
      <circle cx={-12} cy={-10} r={5} fill="#7fe0ff" /><circle cx={20} cy={-10} r={5} fill="#7fe0ff" />
      <path d="M-5,16 L0,8 L5,16 Z" fill="#4a3a7a" />
      {[-16, -5, 6].map((x, i) => <line key={i} x1={x + 5} y1={26} x2={x + 5} y2={40} stroke="#9c8cc8" strokeWidth={3} />)}
      <ellipse cx={-28} cy={10} rx={7} ry={4} fill="#ffb3d1" /><ellipse cx={28} cy={10} rx={7} ry={4} fill="#ffb3d1" />
    </g>
  );
};

// 夜晚萬聖節背景：紫色夜空、月亮、鬼屋剪影、蝙蝠、霧
export const HalloweenScene: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="hwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c0f3d" /><stop offset="0.6" stopColor="#3d2270" /><stop offset="1" stopColor="#5a2f7f" /></linearGradient>
      <radialGradient id="hwMoon"><stop offset="0" stopColor="#fff6d6" /><stop offset="0.7" stopColor="#ffe08a" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
      <radialGradient id="hwGlow"><stop offset="0" stopColor="#ffb347" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#hwSky)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 157) % 700 + 60} r={1.5 + (i % 3)} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
    <circle cx={950} cy={700} r={120} fill="url(#hwMoon)" opacity={0.5} />
    <circle cx={950} cy={700} r={62} fill="#ffeaa8" />
    <circle cx={930} cy={684} r={10} fill="#f3d27a" /><circle cx={966} cy={720} r={7} fill="#f3d27a" />
    {/* 飛過月亮的小蝙蝠剪影 */}
    {[0, 1, 2].map((i) => {
      const x = 860 + ((f * 1.2 + i * 120) % 260) - 60, y = 640 + i * 30 + Math.sin(f / 9 + i) * 10, w = Math.sin(f / 3 + i) * 8;
      return <path key={i} d={`M${x},${y} q-12,${-10 - w} -24,-2 q8,0 10,6 q4,-6 14,-4 q10,-2 14,4 q2,-6 10,-6 q-12,-8 -24,2 Z`} fill="#1c0f3d" />;
    })}
    {/* 下方：鬼屋＋墓碑＋草地剪影（在介面區，只放背景）*/}
    <path d="M0,1560 Q200,1500 420,1550 Q700,1600 1080,1530 L1080,1920 L0,1920 Z" fill="#241048" />
    <g transform="translate(110,1480)" fill="#1a0b38">
      <rect x={0} y={0} width={150} height={120} /><path d="M-14,0 L75,-70 L164,0 Z" /><rect x={100} y={-90} width={22} height={50} />
      <rect x={24} y={30} width={30} height={34} fill="#ffcf5a" opacity={0.85} /><rect x={92} y={30} width={30} height={34} fill="#ffcf5a" opacity={0.6} />
    </g>
    {[[760, 1555], [850, 1545], [940, 1560]].map(([x, y], i) => <path key={i} d={`M${x - 26},${y + 40} L${x - 26},${y} Q${x},${y - 34} ${x + 26},${y} L${x + 26},${y + 40} Z`} fill="#3a2366" stroke="#1a0b38" strokeWidth={4} />)}
    {/* 霧 */}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={((f * 0.6 + i * 420) % 1500) - 200} cy={1500 + i * 40} rx={320} ry={40} fill="#c9b8ff" opacity={0.08} />)}
  </g>
);

// 盤面格子（半透明紫格，像參考圖的玻璃方塊）
const Board: React.FC = () => (
  <g>
    <rect x={BX - 22} y={BY - CELL - 22} width={CELL * 4 + 44} height={CELL * 5 + 44} rx={34} fill="#1c0f3d" opacity={0.35} />
    <rect x={BX - 14} y={BY - 14} width={CELL * 4 + 28} height={CELL * 4 + 28} rx={28} fill="#2d1a5c" opacity={0.75} stroke="#ffb347" strokeWidth={5} />
    {Array.from({ length: 16 }, (_, i) => { const c = i % 4, r = Math.floor(i / 4); return <rect key={i} x={BX + c * CELL + 7} y={BY + r * CELL + 7} width={CELL - 14} height={CELL - 14} rx={20} fill="#ffffff" fillOpacity={0.09} stroke="#c9b8ff" strokeOpacity={0.35} strokeWidth={3} />; })}
  </g>
);

// 一格上的圖案：亮起（被連到）或消失（pop＝1→0）
const Tile: React.FC<{ k: Kind; c: number; r: number; f: number; glow?: number; pop?: number }> = ({ k, c, r, f, glow = 0, pop = 1 }) => {
  const { x, y } = cellXY(c, r);
  if (pop <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${pop < 1 ? 1 + (1 - pop) * 0.5 : 1})`} opacity={pop}>
      {glow > 0 && <circle r={84} fill="url(#hwGlow)" opacity={glow} />}
      {glow > 0 && <rect x={-CELL / 2 + 7} y={-CELL / 2 + 7} width={CELL - 14} height={CELL - 14} rx={20} fill="none" stroke="#ffd84a" strokeWidth={6} opacity={glow} />}
      <g transform="scale(1.05)"><Icon k={k} f={f} /></g>
    </g>
  );
};

// 發光連線：外層暈光＋內層亮線
export const Trail: React.FC<{ path: [number, number][]; d: number; glow?: number }> = ({ path, d, glow = 1 }) => {
  const dd = pathD(path, d);
  return (
    <g>
      <path d={dd} stroke="#ffb347" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.3 * glow} />
      <path d={dd} stroke="#ffd84a" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={dd} stroke="#fffbe0" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// 小巫師帽（畫在 OctoV2 座標裡，頭頂約 y=-298）
const WitchHat: React.FC = () => (
  <g transform="translate(10,-262) rotate(-8)">
    <ellipse cx={0} cy={0} rx={190} ry={40} fill="#5b3596" stroke={INK} strokeWidth={10} />
    <path d="M-110,-6 Q-60,-150 30,-250 Q70,-290 110,-260 Q60,-230 70,-150 Q90,-60 110,-6 Z" fill="#6f42b8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-104,-18 Q0,-50 106,-18 L102,-52 Q0,-84 -96,-52 Z" fill="#f07a1a" stroke={INK} strokeWidth={8} />
    <path d="M30,-150 l10,22 24,2 -18,16 6,24 -22,-12 -22,12 6,-24 -18,-16 24,-2 Z" fill="#ffd84a" />
  </g>
);

// 章魚連線筆：吸氣鼓起、停住凍結、吐氣變小吹泡泡
export const WitchOcto: React.FC<{ fill: number; phase: string; f: number; dx?: number; dy?: number; bubbles?: boolean }> = ({ fill, phase, f, dx = 0, dy = 0, bubbles = false }) => {
  const moving = phase === "in" || phase === "out";
  const tilt = moving ? dx * 8 + Math.sin(f / 5) * 3 : 0;
  return (
    <g transform={`rotate(${tilt})`}>
      <g transform={`translate(0,-26) scale(${0.21 + 0.04 * fill})`}>
        <OctoV2 fill={fill} phase={phase} f={f} lively={moving ? 2.8 : 1} />
        <WitchHat />
      </g>
      {bubbles && Array.from({ length: 6 }, (_, i) => {
        const p = (f / 30 + i / 6) % 1, r = 8 + 18 * Math.min(1, p * 2);
        const bx = 64 + p * 110 - dx * p * 90, by = -20 - dy * p * 90 - p * 70 + Math.sin(f / 8 + i) * 10;
        return <circle key={i} cx={bx} cy={by} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={4} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5} />;
      })}
    </g>
  );
};

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.10 Halloween Connect</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// 第 i 對開始前，盤面上還剩哪些圖案
const tilesBefore = (i: number) => {
  const gone = PAIRS.slice(0, i).flatMap((_, j) => ends(j));
  return TILES.filter((t) => !gone.some(([c, r]) => c === t.c && r === t.r));
};
// 到第一個圖案為止走了多遠（線從這裡開始畫）
const distTo = (route: [number, number][], idx: number) => pathLen(route.slice(0, idx + 1));
// 發光線：從第一個圖案畫到章魚目前位置
const TrailFrom: React.FC<{ route: [number, number][]; a: number; d: number; glow?: number }> = ({ route, a, d, glow = 1 }) => {
  const d0 = distTo(route, a);
  if (d <= d0) return null;
  return <Trail path={route.slice(a)} d={d - d0} glow={glow} />;
};

// ── 確認圖：三格 吸（往下串幽靈中）／停（幽靈串好、凍結發光）／吐（糖果：往下碰到後往上繞）──
export const HalloweenSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { pair: 0, prog: 0.78, phase: "in", fill: 0.7, big: "吸 2", en: "INHALE · 串起幽靈", label: "吸 4 秒：往左碰幽靈，再往下串另一隻" },
    { pair: 0, prog: 1, phase: "ready", fill: 1, big: "停 3", en: "HOLD · 停住不動", label: "停 4 秒：線發光、不動，停完幽靈消失" },
    { pair: 1, prog: 0.68, phase: "out", fill: 0.4, big: "吐 3", en: "EXHALE · 串起糖果", label: "吐 6 秒：往下碰糖果，再往上串另一顆" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const pr = PAIRS[p.pair], L = pathLen(pr.route), d = L * p.prog;
        const at = pathAt(pr.route, octoD(pr.route, d));
        const e = ends(p.pair), d0 = distTo(pr.route, pr.a);
        const ff = p.phase === "ready" ? 40 : f;
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <HalloweenScene f={ff} />
              <Board />
              <TrailFrom route={pr.route} a={pr.a} d={d} glow={p.phase === "ready" ? 1.6 : 1} />
              {tilesBefore(p.pair).map((t, j) => {
                const isA = e[0][0] === t.c && e[0][1] === t.r, isB = e[1][0] === t.c && e[1][1] === t.r;
                const glow = (isA && d >= d0) || (isB && p.prog >= 1) ? 1 : isA || isB ? 0.35 : 0;
                return <Tile key={j} k={t.k} c={t.c} r={t.r} f={ff} glow={glow} />;
              })}
              <g transform={`translate(${at.x},${at.y - 18})`}><WitchOcto fill={p.fill} phase={p.phase} f={ff} dx={at.dx} dy={at.dy} bubbles={p.phase === "out"} /></g>
            </svg>
            <Hud score={p.pair * 10 + (p.prog >= 1 ? 10 : 0)} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（約 52 秒）：開場 5＋3 輪（吸 4／停 4／吐 6，吐完不停）＋結尾煙火 5 ──
const NAME_ZH: Record<Kind, string> = { ghost: "幽靈", candy: "糖果", pumpkin: "南瓜", bat: "蝙蝠", eye: "眼球", skull: "骷髏" };
const NAME_EN: Record<Kind, string> = { ghost: "GHOSTS", candy: "CANDY", pumpkin: "PUMPKINS", bat: "BATS", eye: "EYEBALLS", skull: "SKULLS" };
const SEG = (n: number, s: number) => H_START + n * H_CYC + [0, H_IN, H_IN + H_HOLD][s];
// 第 i 對：開始時間、走完需要幾秒、消失時間（吸那對＝停完；吐那對＝吐完）
const pairStart = (i: number) => SEG(Math.floor(i / 2), i % 2 ? 2 : 0);
const pairLen = (i: number) => (i % 2 ? H_OUT : H_IN);
const popAt = (i: number) => (i % 2 ? SEG(Math.floor(i / 2), 2) + H_OUT : SEG(Math.floor(i / 2), 2));
const POP = 0.4;
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
// 英文每段一句（秒數為實測，scripts/feelful_halloween_vo.sh）
const EN_LINES: [string, number][] = [["Breathe in. Connect the ghosts.", 2.44], ["Hold. Stay still.", 1.76], ["Breathe out. Connect the candy.", 2.33],
  ["Breathe in. The pumpkins.", 2.01], ["Hold.", 0.44], ["Breathe out. The bats.", 1.75], ["Last one. Breathe in. The eyeballs.", 3.74], ["Hold gently.", 1.08], ["Breathe out. The skulls.", 1.91]];

export const Fireworks: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[300, 980, 0], [760, 900, 0.7], [540, 1180, 1.4], [260, 1300, 2.1], [800, 1260, 2.8]].map(([x, y, at], i) => {
      const u = t - at; if (u < 0 || u > 1.8) return null;
      const r = 40 + 200 * (1 - Math.exp(-u * 3)), o = Math.max(0, 1 - u / 1.8);
      const col = ["#ffd84a", "#ff7ab8", "#7fe0ff", "#b98aff", "#ff9a2e"][i];
      return <g key={i} transform={`translate(${x},${y})`} opacity={o}>
        {Array.from({ length: 18 }, (_, j) => { const a = (j / 18) * Math.PI * 2; return <circle key={j} cx={Math.cos(a) * r} cy={Math.sin(a) * r + u * u * 40} r={9 - u * 3} fill={col} />; })}
        <circle r={30 * o} fill="#fff" opacity={0.6} />
      </g>;
    })}
  </g>
);

export const HalloweenConnect: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < H_START;
  const playEnd = H_START + H_N * H_CYC;
  const u = Math.max(0, t - H_START);
  const n = Math.min(H_N - 1, Math.floor(u / H_CYC));
  const w = u - n * H_CYC;
  const seg = t >= playEnd ? 3 : w < H_IN ? 0 : w < H_IN + H_HOLD ? 1 : 2; // 3＝結尾
  const hold = !ready && seg === 1;
  const af = hold ? Math.round(SEG(n, 1) * 30) : f; // 停的時候整個畫面凍結
  // 章魚目前在走哪一對
  const cur = ready ? 0 : seg === 0 ? 2 * n : seg === 1 ? 2 * n : seg === 2 ? 2 * n + 1 : 5;
  const prog = (i: number) => (t < pairStart(i) ? 0 : easeIO((t - pairStart(i)) / pairLen(i)));
  const pr = PAIRS[cur], L = pathLen(pr.route);
  const at = pathAt(pr.route, octoD(pr.route, L * prog(cur)));
  const fill = ready ? 0 : seg === 0 ? easeIO(w / H_IN) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO((w - H_IN - H_HOLD) / H_OUT) : 0;
  const phase = ready || seg === 3 ? "ready" : ["in", "ready", "out"][seg];
  const segLen = [H_IN, H_HOLD, H_OUT][Math.min(2, seg)];
  const segK = seg === 0 ? w / H_IN : seg === 1 ? (w - H_IN) / H_HOLD : (w - H_IN - H_HOLD) / H_OUT;
  const remain = Math.ceil(segLen - segK * segLen - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, H_START - 0.3, H_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [playEnd + 0.6, playEnd + 1.1, H_DUR_S - 0.4, H_DUR_S], [0, 1, 1, 0], clamp);
  const popped = PAIRS.map((_, i) => t >= popAt(i));
  const score = popped.filter(Boolean).length * 10 + (t >= playEnd ? 50 : 0);
  const lineIdx = n * 3 + Math.min(2, seg);
  const k = PAIRS[cur].k;
  const bigZh = ["吸", "停", "吐"][Math.min(2, seg)], bigEn = ["IN", "HOLD", "OUT"][Math.min(2, seg)];
  const subZh = [`INHALE · 串起${NAME_ZH[k]}`, `HOLD · 停住不動`, `EXHALE · 串起${NAME_ZH[k]}`][Math.min(2, seg)];
  return (
    <AbsoluteFill style={{ background: "#1c0f3d" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <HalloweenScene f={af} />
        <Board />
        {/* 發光線：正在串的那對，消失時一起淡掉 */}
        {PAIRS.map((p, i) => {
          if (t < pairStart(i) || t > popAt(i) + POP) return null;
          const o = t > popAt(i) ? 1 - (t - popAt(i)) / POP : 1;
          const d0 = pathLen(p.route.slice(0, p.a + 1)), d = pathLen(p.route) * prog(i);
          if (d <= d0) return null;
          return <g key={i} opacity={o}><Trail path={p.route.slice(p.a)} d={d - d0} glow={i === cur && hold ? 1.6 : 1} /></g>;
        })}
        {TILES.map((tl, j) => {
          const i = PAIRS.findIndex((p) => [p.route[p.a], p.route[p.route.length - 1]].some(([c, r]) => c === tl.c && r === tl.r) && p.k === tl.k);
          const p = PAIRS[i], d0 = pathLen(p.route.slice(0, p.a + 1)), d = pathLen(p.route) * prog(i);
          const isA = p.route[p.a][0] === tl.c && p.route[p.a][1] === tl.r;
          const lit = t >= pairStart(i) && (isA ? d >= d0 : prog(i) >= 0.999);
          const pop = t < popAt(i) ? 1 : 1 - (t - popAt(i)) / POP;
          return <Tile key={j} k={tl.k} c={tl.c} r={tl.r} f={af} glow={lit ? 1 : 0} pop={pop} />;
        })}
        {seg === 3 && <Fireworks t={t - playEnd} />}
        <g transform={`translate(${at.x},${at.y - 18})`}><WitchOcto fill={fill} phase={phase} f={af} dx={at.dx} dy={at.dy} bubbles={!ready && seg === 2} /></g>
      </svg>
      <Hud score={score} />
      {!ready && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? bigEn : bigZh} ${remain}`} en={en ? (EN_LINES[lineIdx]?.[0] ?? "").toUpperCase() : subZh} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 72, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Halloween<br />Breathing Connect</> : <>萬聖節<br />呼吸連連看</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>All clear!<br />Happy Halloween 🎃</> : <>全部連完了<br />萬聖節快樂 🎃</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.25} />
      <Audio src={staticFile("feelful/halloween/musicbox.wav")} volume={0.22} />
      {Array.from({ length: H_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(SEG(m, 0))} durationInFrames={sec(H_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(SEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          <Sequence from={sec(SEG(m, 2))} durationInFrames={sec(H_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
        </React.Fragment>
      ))}
      {PAIRS.map((_, i) => <Sequence key={"p" + i} from={sec(popAt(i))}><Audio src={staticFile("feelful/halloween/pop.wav")} volume={0.35} /></Sequence>)}
      {[0, 0.7, 1.4, 2.1, 2.8].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/halloween/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(SEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/halloween/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.8)}><Audio src={staticFile("feelful/halloween/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/halloween/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(SEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/halloween/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.8)}><Audio src={staticFile("feelful/halloween/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
