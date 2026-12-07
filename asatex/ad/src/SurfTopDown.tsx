// 【封存，未註冊】LV.4 衝浪俯視版（概念圖 v2）——用戶說「沒有衝浪的感覺」改回側面版（Surf.tsx）。要恢復：在 Root.tsx import { SurfSheetTopDown } from "./SurfTopDown" 並註冊 Composition。
// FeelFul《CalmQuest》LV.4 衝浪（Surf Wave）：直向往前（往上）衝浪，玩法同 LV.3 天空賽道但在海上。
// 吸氣＝左邊湧起大浪（吸越飽浪越高）、黃色星星排在浪上，章魚往左衝上浪收星星；
// 吐氣＝章魚往右滑到平靜海面、嘴巴吹泡泡，左邊的浪慢慢變小退下去。浪本身就是呼吸量表。
// （第一版是側面大浪捲過來，用戶指出「沒有前進方向」→ 改成這版。）
// 元件（Ocean／SideWave／Rider）之後直接拿去做 53 秒影片；SurfSheet 是給用戶確認造型的兩格並排圖。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OctoV2 } from "./OctoV2";
import { BigText, RND } from "./FeelFul";

const INK = "#3b2466";
const C = "#0f8fb5";
export const SURF_LEFT = 360, SURF_RIGHT = 760, SURF_Y = 1150;
export const waveEdge = (fill: number) => 120 + 360 * fill; // 浪的右緣（浪唇）x
export const riderX = (fill: number) => SURF_RIGHT + (SURF_LEFT - SURF_RIGHT) * fill;

const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

// ── 海面（俯視，往下捲＝往前衝）──
export const Ocean: React.FC<{ t: number; f: number; v?: number }> = ({ t, f, v = 300 }) => {
  const sc = t * v;
  return (
    <g>
      <defs>
        <linearGradient id="oceanS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fe0ec" /><stop offset="0.5" stopColor="#2bb3d4" /><stop offset="1" stopColor="#0d7fb0" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#oceanS)" />
      {/* 波紋 */}
      {Array.from({ length: 46 }, (_, i) => {
        const x = (i * 197) % 1080, y = (((i * 331) % 2000) + sc) % 2000 - 60;
        return <path key={i} d={`M${x - 40},${y} q20,-12 40,0 q20,12 40,0`} stroke="#e6fbff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.45} />;
      })}
      {/* 陽光閃點 */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = (i * 263 + 40) % 1080, y = (((i * 419) % 2000) + sc * 0.98) % 2000 - 60, o = Math.max(0, Math.sin(f / 6 + i * 1.7));
        return <path key={i} d={`M${x},${y - 12} l3,9 l9,3 l-9,3 l-3,9 l-3,-9 l-9,-3 l9,-3 Z`} fill="#ffffff" opacity={o * 0.9} />;
      })}
      {/* 右側路過的小島（椰子樹）＋浮標 */}
      {[[930, 0], [880, 1150]].map(([x, y0], i) => {
        const y = ((y0 + sc * 1) % 2600) - 300;
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <ellipse rx={150} ry={110} fill="#f7e2a6" /><ellipse rx={120} ry={84} fill="#3fae7a" />
            {[[-30, -10], [36, 18]].map(([px, py], k) => (
              <g key={k} transform={`translate(${px},${py}) rotate(${k * 30 + Math.sin(f / 30) * 4})`}>
                {[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d="M0,0 Q22,-30 0,-66 Q-22,-30 0,0 Z" fill={j % 2 ? "#2f8f5b" : "#45b06c"} transform={`rotate(${j * 60})`} />)}
                <circle r={10} fill="#8a5a2b" />
              </g>
            ))}
          </g>
        );
      })}
      {(() => { const y = ((700 + sc) % 2400) - 200; return <g transform={`translate(${640},${y})`}><circle r={26} fill="#ff6f8f" stroke={INK} strokeWidth={5} /><path d="M-26,0 L26,0" stroke="#fff" strokeWidth={8} /><circle r={26} fill="none" stroke={INK} strokeWidth={5} /></g>; })()}
    </g>
  );
};

// ── 左邊的浪：寬度／浪花跟著吸氣量長大 ──
export const SideWave: React.FC<{ fill: number; t: number; f: number; v?: number }> = ({ fill, t, f, v = 300 }) => {
  const sc = t * v, W = waveEdge(fill);
  const ys = Array.from({ length: 52 }, (_, i) => -80 + i * 40);
  const edge = ys.map((y) => W + (18 + 22 * fill) * Math.sin((y + sc) / 130));
  const pts = ys.map((y, i) => `${edge[i].toFixed(1)},${y}`);
  const body = `M-20,-80 L${pts.join(" L")} L-20,${ys[ys.length - 1]} Z`;
  return (
    <g>
      <defs>
        <linearGradient id="waveFace" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1596bf" stopOpacity="0" /><stop offset="0.7" stopColor="#56d3e6" /><stop offset="1" stopColor="#a8f3f4" /></linearGradient>
        <linearGradient id="waveL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#065f8c" /><stop offset="0.6" stopColor="#1596bf" /><stop offset="1" stopColor="#5fd6e6" /></linearGradient>
      </defs>
      {/* 浪在右邊海面投下的影子 */}
      <path d={`M-20,-80 L${ys.map((y, i) => `${(edge[i] + 40 + 50 * fill).toFixed(1)},${y + 20}`).join(" L")} L-20,${ys[ys.length - 1]} Z`} fill="#06587f" opacity={0.25 + 0.2 * fill} />
      <path d={body} fill="url(#waveL)" />
      {/* 浪面亮部（靠浪唇那一段，浪越大越寬）*/}
      <path d={`M${ys.map((y, i) => `${(edge[i] - 60 - 170 * fill).toFixed(1)},${y}`).join(" L")} L${pts.slice().reverse().join(" L")} Z`} fill="url(#waveFace)" />
      {/* 浪面直紋（往下捲）*/}
      {Array.from({ length: 5 }, (_, k) => {
        const x = W * (0.25 + k * 0.15);
        return <path key={k} d={ys.filter((_, i) => i % 2 === 0).map((y, i) => `${i ? "L" : "M"}${(x + 10 * Math.sin((y + sc) / 90 + k)).toFixed(1)},${y}`).join(" ")} stroke="#bff6f8" strokeWidth={5} fill="none" opacity={0.25} strokeDasharray="60 50" strokeDashoffset={-sc % 110} />;
      })}
      {/* 往右捲出去的半透明浪唇＋底下陰影 */}
      {(() => {
        const lip = ys.map((y, i) => `${(edge[i] + 14 + 70 * fill).toFixed(1)},${y + 6}`);
        return <>
          <path d={`M${pts.join(" L")} L${lip.slice().reverse().join(" L")} Z`} fill="#c9fbfa" opacity={0.6} />
          <polyline points={lip.join(" ")} fill="none" stroke="#04557d" strokeWidth={10 + 10 * fill} opacity={0.18} transform="translate(10,12)" />
          {/* 浪頂白浪花（浪越大越厚）*/}
          <polyline points={lip.join(" ")} fill="none" stroke="#ffffff" strokeWidth={14 + 30 * fill} strokeLinejoin="round" />
          {ys.map((y, i) => (
            <circle key={i} cx={edge[i] + 14 + 70 * fill + Math.sin(f / 5 + i) * 5} cy={y + 6} r={(8 + 20 * fill) * (0.65 + 0.35 * Math.abs(Math.sin(i * 1.7)))} fill="#ffffff" />
          ))}
          <polyline points={pts.join(" ")} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.6} />
        </>;
      })()}
      {/* 浪花飛沫 */}
      {fill > 0.3 && Array.from({ length: 14 }, (_, i) => {
        const y = ((i * 151 + sc * 1.1) % 2000) - 40, j = Math.round((y + 80) / 40);
        const ex = edge[Math.max(0, Math.min(edge.length - 1, j))];
        return <circle key={i} cx={ex + 100 * fill + 30 + ((i * 37) % 50) * fill} cy={y} r={4 + (i % 3) * 3} fill="#ffffff" opacity={0.8 * fill} />;
      })}
    </g>
  );
};

// ── 章魚踩衝浪板（從後面看，往上衝）──
export const Rider: React.FC<{ fill: number; phase: string; f: number }> = ({ fill, phase, f }) => {
  const calm = phase === "out";
  const bob = Math.sin(f / 9) * 6;
  return (
    <g>
      {/* 板尾 V 字浪痕 */}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 30},290 Q${s * 70},420 ${s * 140},580`} stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />)}
      {/* 吐氣：嘴巴吹泡泡，往後（下方）飄 */}
      {calm && Array.from({ length: 8 }, (_, i) => {
        const p = (f / 36 + i / 8) % 1, side = i % 2 ? 1 : -1;
        const r = 10 + 26 * Math.min(1, p * 2);
        const bx = side * (30 + p * 140) + Math.sin(f / 9 + i) * 14, by = 60 + p * 420;
        return <g key={i} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5}>
          <circle cx={bx} cy={by} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={5} />
          <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill="#fff" />
        </g>;
      })}
      <ellipse cx={14} cy={30} rx={100} ry={260} fill="#05496b" opacity={0.18} />
      {/* 衝浪板（俯視，板頭朝前＝朝上）*/}
      <path d="M0,-230 C84,-170 96,110 70,250 Q0,300 -70,250 C-96,110 -84,-170 0,-230 Z" fill="#ffd84a" stroke={INK} strokeWidth={8} />
      <path d="M0,-196 L0,262" stroke="#ff7eb6" strokeWidth={18} strokeLinecap="round" />
      <path d="M-44,-120 Q0,-140 44,-120" stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M-14,276 l14,34 l14,-34 Z" fill="#ff7eb6" stroke={INK} strokeWidth={5} />
      <g transform={`translate(0,${10 + bob}) scale(0.42)`}><OctoV2 fill={fill} phase={phase} f={f} /></g>
    </g>
  );
};

// 確認用：吸氣／吐氣兩格並排
export const SurfSheetTopDown: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const t = 6.5;
  const panels = [
    { fill: 0.95, phase: "in", label: "吸氣：左邊浪湧起，衝上浪收星星", big: "← 吸 2", en: "INHALE · 往左上浪" },
    { fill: 0.12, phase: "out", label: "吐氣：往右滑，吹泡泡，浪變小", big: "吐 4 →", en: "EXHALE · 往右" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const x = riderX(p.fill), steer = p.phase === "in" ? -10 : 8;
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <Ocean t={t} f={f} />
              <SideWave fill={p.fill} t={t} f={f} />
              {p.phase === "in" && [0, 1, 2].map((k) => (
                <g key={k} transform={`translate(${x - 6 - k * 6},${SURF_Y - 260 - k * 200}) rotate(${f * 2 + k * 30})`}>
                  <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
                </g>
              ))}
              <g transform={`translate(${x},${SURF_Y}) rotate(${steer})`}><Rider fill={p.fill} phase={p.phase} f={f} /></g>
            </svg>
            <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
            <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #075b82", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.4 Surf Wave</div>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 48, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
