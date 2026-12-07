// FeelFul 長片 #01《10 分鐘睡前呼吸》三段場景概念圖（企劃：asatex/FeelFul-長片01-10分鐘睡前呼吸-企劃-20261019.md）
// 第一段 深海（Calmar4 帶，吸 4 吐 6）→ 第二段 夜晚星空（Aire8 帶，吸 4 吐 8）→ 第三段 夜晚獨木舟（Awaluz7 帶，4-7-8）
// 睡前版規則：沒有分數、沒有收集物；畫面一段比一段暗（overlay 0.15 → 0.3 → 0.5）；只留左上半透明 FeelFul 標誌。
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate as itp, staticFile, useCurrentFrame } from "remotion";
import { Deep, Space, RND, SANS } from "./FeelFul";
import { Squid } from "./Squid";
import { LOOKS } from "./FamilySheet";
import { CanoeRider, CanoeSea, CanoeWave } from "./Canoe";
// @ts-ignore
import aw from "./kit/awaluz7.gen.js";

const INK = "#1c1633";

// 星芒（用戶：天上星不要只是白點）：四芒閃爍
export const Sparkle: React.FC<{ x: number; y: number; r: number; f: number; i: number }> = ({ x, y, r, f, i }) => {
  const tw = 0.55 + 0.45 * Math.abs(Math.sin(f / 18 + i * 1.7));
  const R = r * (0.8 + 0.4 * tw);
  return <g transform={`translate(${x},${y})`} opacity={tw}>
    <circle r={R * 0.9} fill="#fff" opacity={0.18} />
    <path d={`M0,${-R * 2.2} Q${R * 0.22},${-R * 0.22} ${R * 2.2},0 Q${R * 0.22},${R * 0.22} 0,${R * 2.2} Q${-R * 0.22},${R * 0.22} ${-R * 2.2},0 Q${-R * 0.22},${-R * 0.22} 0,${-R * 2.2} Z`} fill="#fffbe8" />
  </g>;
};
export const SparkleField: React.FC<{ f: number; w: number; h: number; n: number; seed?: number }> = ({ f, w, h, n, seed = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => <Sparkle key={i} i={i + seed} f={f} x={((i * 263 + seed * 97) % 1000) / 1000 * w} y={((i * 541 + seed * 31) % 1000) / 1000 * h} r={2 + ((i * 7) % 5)} />)}</g>
);
// 夜晚星空：沿用 LV.1 星空，疊深藍夜色 + 月亮
const NightSky: React.FC<{ t: number; f: number; moon?: boolean }> = ({ t, f, moon = true }) => (
  <g>
    <Space t={t} f={f} />
    <rect width={1080} height={1920} fill="#0b1238" opacity={0.55} />
    <SparkleField f={f} w={1080} h={1500} n={26} seed={3} />
    {moon && <>
    <circle cx={800} cy={780} r={150} fill="#fff6d0" opacity={0.12} />
    <circle cx={800} cy={780} r={70} fill="#fff6d0" opacity={0.9} />
    <circle cx={830} cy={765} r={62} fill="#1a1f4e" />
    </>}
  </g>
);

const Chip: React.FC<{ text: string; sub: string; dim: number }> = ({ text, sub, dim }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: 1 - dim * 0.6 }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 120, color: "#e8e2ff", WebkitTextStroke: "10px #2a2160", paintOrder: "stroke fill" }}>{text}</div>
    <div style={{ marginTop: 6, fontFamily: RND, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: "#cfc6f5" }}>{sub}</div>
  </div>
);

export const SleepLongSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { dim: 0.15, label: "第一段 0:40　深海・慢慢沉下去", guide: "Calmar4 帶領", big: "吸 4・吐 6", sub: "BREATHE IN 4 · OUT 6" },
    { dim: 0.3, label: "第二段 3:50　夜晚星空・延長吐氣", guide: "Aire8 帶領", big: "吸 4・吐 8", sub: "IN 4 · OUT 8" },
    { dim: 0.5, label: "第三段 7:00　夜晚獨木舟・4-7-8", guide: "Awaluz7 帶領", big: "停 5", sub: "HOLD · 4-7-8" },
  ];
  return (
    <AbsoluteFill style={{ background: "#000", flexDirection: "row" }}>
      {panels.map((p, i) => (
        <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
            {i === 0 && <>
              <Deep t={30} f={f} />
              <g transform="translate(540,1180) scale(0.62)"><Squid boy fill={0.5} phase="out" f={f} lively={1.4} look={LOOKS.squid} /></g>
            </>}
            {i === 1 && <>
              <NightSky t={8} f={f} />
              <g transform="translate(540,1120) scale(0.6)"><Squid kind="mini" boy fill={0.4} phase="out" f={f} lively={1.3} look={LOOKS.mini} /></g>
            </>}
            {i === 2 && <>
              <CanoeSea t={3} f={f} night whale={{ y: 1180, k: 0.75 }} />
              <CanoeWave fill={1} t={3} f={f} night />
              <g transform="translate(400,1040)"><CanoeRider fill={1} phase="ready" f={0} still /></g>
            </>}
            {/* 一段比一段暗 */}
            <rect width={1080} height={1920} fill="#05030f" opacity={p.dim} />
          </svg>
          <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 56, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", opacity: 0.55 }}>FeelFul</div>
          <Chip text={p.big} sub={p.sub} dim={p.dim} />
          {/* 概念圖說明（影片不放）*/}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#d8d0ff" }}>{p.guide}・亮度 {Math.round((1 - p.dim) * 100)}%</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ── 16:9 版（用戶：直式延伸、主角放中間可直接剪成 Shorts、兩旁站其他家族成員）──
// 中間一欄＝原本的 9:16 畫面（高 1080 → 寬 607.5），剪 Shorts 時直接裁這一欄；
// 兩側用同一場景「鏡像接續」延伸（接縫處左右對稱，看不出斷層），再壓暗一點，前面站其他家族成員。
// ★ 正式輸出建議 4K（3840×2160），中間欄才有 1215×2160，裁成 Shorts 不糊。
import { OctoV2 } from "./OctoV2";
import { Scallop } from "./Scallop";

const COL = 1080 * (1080 / 1920); // 607.5
const X0 = (1920 - COL) / 2; // 656.25
const K = 1080 / 1920; // 0.5625

const Tiles: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    {/* 遠側正向 ｜ 鏡像 ｜ 中間正向 ｜ 鏡像 ｜ 遠側正向 */}
    <g transform={`translate(${X0 - 2 * COL},0) scale(${K})`}>{children}</g>
    <g transform={`translate(${X0},0) scale(${-K},${K})`}>{children}</g>
    <g transform={`translate(${X0},0) scale(${K})`}>{children}</g>
    <g transform={`translate(${X0 + 2 * COL},0) scale(${-K},${K})`}>{children}</g>
    <g transform={`translate(${X0 + 2 * COL},0) scale(${K})`}>{children}</g>
  </g>
);

type Seg = 0 | 1 | 2;
// 物理感呼吸（用戶）：吸氣上升時身體變瘦拉高、腳收攏（jet）；吐氣放鬆回復。fill＝吸飽程度 0..1
export const Breather: React.FC<{ who: string; f: number; fill: number; phase: string }> = ({ who, f, fill, phase }) => {
  const sx = 1 - 0.12 * fill, sy = 1 + 0.2 * fill, rise = -190 * fill; // 用戶：增加吸氣上浮
  const body = who === "awaluz" ? <OctoV2 fill={fill} phase={phase} f={f} lively={1.4} look={LOOKS.octo} jet />
    : who === "calmar" ? <Squid boy fill={fill} phase={phase} f={f} lively={1.3} look={LOOKS.squid} jet />
    : who === "sereno" ? <Squid kind="reef" boy fill={fill} phase={phase} f={f} lively={1.3} look={LOOKS.reef} jet />
    : who === "aire" ? <Squid kind="mini" boy fill={fill} phase={phase} f={f} lively={1.3} look={LOOKS.mini} jet />
    : <Scallop fill={fill} phase={phase} f={f} />;
  // 扇貝沒有腳：只微微長高
  const k = who === "operla" ? 0.4 : 1;
  return <g transform={`translate(0,${rise * k}) scale(${1 - (1 - sx) * k},${1 + (sy - 1) * k})`}>{body}</g>;
};

// 段落順序（用戶）：傍晚獨木舟 → 深海 → 夜晚星空；不另做廣告轉場，只逐步變暗
const SEG_INFO = [
  { big: "IN 3", sub: "BREATHE IN · 4-6", dim: 0.0, center: "canoe", left: ["calmar", "operla"], right: ["sereno", "aire"], label: "Part 1  Sunset Canoe · Awaluz7" },
  { big: "IN 3", sub: "BREATHE IN · 4-8", dim: 0.2, center: "calmar", left: ["awaluz", "operla"], right: ["sereno", "aire"], label: "Part 2  Deep Sea · Calmar4" },
  { big: "IN 3", sub: "4-7-8 SLEEP BREATH", dim: 0.4, center: "aire", left: ["calmar", "operla"], right: ["awaluz", "sereno"], label: "Part 3  Night Sky · Aire8" },
];
const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

export const SleepWideFrame: React.FC<{ seg: Seg; f: number; fill?: number; phase?: string; guides?: boolean; score?: number; big?: string; sub?: string; starsLeft?: number; pops?: number[]; dim?: number; bare?: boolean }> = ({ seg, f, fill = 0.9, phase = "in", guides = false, score = 120, big, sub, starsLeft = 3, pops = [], dim, bare = false }) => {
  const s = { ...SEG_INFO[seg], ...(big !== undefined ? { big } : {}), ...(sub !== undefined ? { sub } : {}), ...(dim !== undefined ? { dim } : {}) };
  const sideY = 860, sideK = 0.3;
  const sides = [...s.left.map((w, i) => ({ w, x: 170 + i * 270 })), ...s.right.map((w, i) => ({ w, x: 1750 - i * 270 }))];
  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden", background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {seg === 0 && <Tiles><CanoeSea t={3} f={f} sunset whale={{ y: 1500, k: 0.6 }} /></Tiles>}
        {seg === 0 && <g transform={`translate(${X0},0) scale(${K})`}><CanoeWave fill={fill} t={3} f={f} /></g>}
        {seg === 0 && <g>
          <circle cx={1580} cy={190} r={170} fill="#ffd7a0" opacity={0.22} />
          <circle cx={1580} cy={190} r={80} fill="#ffb27a" opacity={0.85} />
        </g>}
        {seg === 1 && <Tiles><Deep t={30} f={f} /></Tiles>}
        {seg === 2 && <Tiles><NightSky t={13} f={f} moon={false} /></Tiles>}
        {seg === 2 && <g>
          <circle cx={1560} cy={230} r={150} fill="#fff6d0" opacity={0.1} />
          <circle cx={1560} cy={230} r={72} fill="#fff6d0" opacity={0.9} />
          <circle cx={1592} cy={214} r={64} fill="#1a1f4e" />
        </g>}
        <rect x={0} y={0} width={X0} height={1080} fill="#05030f" opacity={0.25} />
        <rect x={X0 + COL} y={0} width={X0} height={1080} fill="#05030f" opacity={0.25} />
        {/* 兩旁家族：跟主角同步吸吐（吸氣變瘦拉高、腳收攏）*/}
        {sides.map(({ w, x }) => (
          <g key={w} transform={`translate(${x},${w === "operla" ? sideY + 60 : sideY}) scale(${w === "operla" ? sideK * 0.75 : sideK})`}><Breather who={w} f={f} fill={fill} phase={phase} /></g>
        ))}
        {/* 中間欄：主角＋星星（剪 Shorts 會帶走）*/}
        <g transform={`translate(${X0},0) scale(${K})`}>
          {[0, 1, 2].map((i) => (i >= 3 - starsLeft || (pops[i] ?? 0) > 0) && <g key={i} opacity={i >= 3 - starsLeft ? 1 : pops[i]} transform={`translate(${seg === 0 ? 470 - i * 10 : 560 + i * 20},${(seg === 0 ? 900 : 900) - i * 130 - (i < 3 - starsLeft ? (1 - (pops[i] ?? 0)) * 60 : 0)}) rotate(${f * 2 + i * 30}) scale(${i < 3 - starsLeft ? 1 + (1 - (pops[i] ?? 0)) * 0.8 : 1})`}>
            <path d={star(40)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(16)} fill="#fff8d8" />
          </g>)}
          {bare ? null : seg === 0
            ? <g transform={`translate(${760 - 400 * fill},${1060 - 110 * fill})`}><CanoeRider fill={fill} phase={phase} f={f} /></g>
            : <g transform={`translate(540,${seg === 1 ? 1200 : 1160}) scale(0.62)`}><Breather who={s.center} f={f} fill={fill} phase={phase} /></g>}
        </g>
        {/* 傍晚：整個畫面疊暖色夕照 */}
        {seg === 0 && <>
          <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a5c" stopOpacity="0.45" /><stop offset="0.55" stopColor="#e87aa8" stopOpacity="0.3" /><stop offset="1" stopColor="#6a4fc0" stopOpacity="0.35" /></linearGradient></defs>
          <rect width={1920} height={1080} fill="url(#dusk)" />
        </>}
        <rect width={1920} height={1080} fill="#05030f" opacity={s.dim} />
        {guides && <>
          <rect x={X0} y={2} width={COL} height={1076} fill="none" stroke="#ffd84a" strokeWidth={4} strokeDasharray="18 12" />
          <text x={X0 + COL / 2} y={1066} textAnchor="middle" fontFamily={RND} fontWeight={800} fontSize={22} fill="#ffd84a">Shorts crop (9:16)</text>
        </>}
      </svg>
      {/* HUD 也在中間欄（用戶：FeelFul、吃星星分數維持在中間）；bare＝封面用，藏掉中間角色與 HUD */}
      {!bare && <>
      <div style={{ position: "absolute", left: X0 + 20, width: COL - 40, top: 40, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 36, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "2px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 13, color: "#fff", letterSpacing: 1, marginTop: 3 }}>🎮 CalmQuest · Sleep 10</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 14, color: "#fff", letterSpacing: 1, WebkitTextStroke: "3px #3b2466", paintOrder: "stroke fill" }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 22, color: "#fff", WebkitTextStroke: "4px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: X0, width: COL, top: 150, textAlign: "center", opacity: 1 - s.dim * 0.5 }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, color: "#e8e2ff", WebkitTextStroke: "6px #2a2160", paintOrder: "stroke fill" }}>{s.big}</div>
        <div style={{ marginTop: 2, fontFamily: RND, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: "#f2ecff", WebkitTextStroke: "3px #2a2160", paintOrder: "stroke fill" }}>{s.sub}</div>
      </div>
      </>}
      {guides && <div style={{ position: "absolute", top: 40, left: 40, fontFamily: RND, fontWeight: 900, fontSize: 28, color: "#fff", WebkitTextStroke: "6px #1c1633", paintOrder: "stroke fill" }}>{s.label}</div>}
    </div>
  );
};

// 物理感對照：每隻 吐氣放鬆 vs 吸氣拉高
export const PhysicsSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const who = ["awaluz", "calmar", "sereno", "aire", "operla"];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg,#f6effc,#dde8f6)" }}>
      <svg width={2000} height={1100} viewBox="0 0 2000 1100">
        {who.map((w, i) => [0.05, 0.95].map((fl, j) => (
          <g key={w + j} transform={`translate(${200 + i * 400 + (j ? 90 : -90)},${600}) scale(${w === "operla" ? 0.28 : 0.36})`}>
            <Breather who={w} f={f} fill={fl} phase={j ? "in" : "out"} />
          </g>
        )))}
        {who.map((w, i) => <text key={w} x={200 + i * 400} y={1000} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={34} fill="#3b2466">{["Awaluz7", "Calmar4", "Sereno6", "Aire8", "Operla"][i]}</text>)}
        {who.map((w, i) => <text key={w + "s"} x={200 + i * 400} y={1045} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill="#7a6a99">吐（放鬆）｜吸（拉高收腳）</text>)}
      </svg>
    </AbsoluteFill>
  );
};

export const SleepWideSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (
    <AbsoluteFill style={{ background: "#000", flexDirection: "column" }}>
      {[0, 1, 2].map((i) => <SleepWideFrame key={i} seg={i as Seg} f={f} guides />)}
    </AbsoluteFill>
  );
};

// ── 開場：一家五口在傍晚海面打招呼（接 Part 1 傍晚獨木舟）──
// 夕陽正好落在中間欄 Awaluz7 背後當光圈；大家浮在水面上輕輕上下晃，頭上有名牌，Awaluz7 有「Hi!」對話框。
export const SleepOpening: React.FC<{ guides?: boolean }> = ({ guides = true }) => {
  const f = useCurrentFrame() + 40;
  const HORIZON = 600;
  const bob = (i: number) => Math.sin(f / 18 + i * 1.3) * 8;
  const cast = [
    { who: "calmar", name: "Calmar4", x: 230, k: 0.27 },
    { who: "operla", name: "Operla", x: 470, k: 0.2 },
    { who: "sereno", name: "Sereno6", x: 1450, k: 0.27 },
    { who: "aire", name: "Aire8", x: 1690, k: 0.25 },
  ];
  return (
    <AbsoluteFill style={{ background: "#2a1f55" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="opSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b3a8f" /><stop offset="0.45" stopColor="#c46aa0" /><stop offset="0.85" stopColor="#ffab7a" /><stop offset="1" stopColor="#ffd2a0" /></linearGradient>
          <linearGradient id="opSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8829a" /><stop offset="0.35" stopColor="#8a5fb8" /><stop offset="1" stopColor="#2c2a6e" /></linearGradient>
          <radialGradient id="opSun"><stop offset="0" stopColor="#fff2c8" /><stop offset="0.35" stopColor="#ffc98a" stopOpacity="0.9" /><stop offset="1" stopColor="#ff9a7a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={1920} height={HORIZON} fill="url(#opSky)" />
        {/* 雲 */}
        {[[300, 170, 1.2], [1500, 130, 1], [1180, 380, 0.6]].map(([x, y, k], i) => (
          <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 10},${y}) scale(${k})`} opacity={0.75}>
            {[[-70, 10, 50], [0, -12, 66], [72, 8, 48]].map(([cx, cy, r], j) => <ellipse key={j} cx={cx} cy={cy} rx={r * 1.4} ry={r * 0.7} fill="#ffd9e6" />)}
          </g>
        ))}
        {/* 第一顆星 */}
        <SparkleField f={f} w={1920} h={300} n={14} seed={11} />
        {/* 夕陽：剛好在中間欄、落在海平線上 */}
        <circle cx={960} cy={HORIZON} r={330} fill="url(#opSun)" />
        <circle cx={960} cy={HORIZON - 10} r={120} fill="#ffcf8a" />
        <rect y={HORIZON} width={1920} height={1080 - HORIZON} fill="url(#opSea)" />
        {/* 海面夕陽倒影＋波紋 */}
        {Array.from({ length: 12 }, (_, i) => { const y = HORIZON + 20 + i * 34, w = 260 - i * 16 + Math.sin(f / 10 + i) * 20; return <rect key={i} x={960 - w / 2 + Math.sin(f / 14 + i) * 10} y={y} width={w} height={8} rx={4} fill="#ffd9a0" opacity={0.55 - i * 0.035} />; })}
        {Array.from({ length: 40 }, (_, i) => { const x = (i * 197) % 1920, y = HORIZON + 30 + ((i * 89) % 420); return <path key={i} d={`M${x - 30},${y} q15,-8 30,0 q15,8 30,0`} stroke="#ffe0ec" strokeWidth={3} fill="none" opacity={0.35} />; })}
        {/* 兩旁家族：浮在水面上，名牌 */}
        {cast.map((c, i) => (
          <g key={c.who} transform={`translate(${c.x},${HORIZON + 170 + bob(i)})`}>
            <ellipse cx={0} cy={c.who === "operla" ? 50 : 130} rx={c.who === "operla" ? 70 : 100} ry={14} fill="#2c2a6e" opacity={0.35} />
            <g transform={`scale(${c.k})`}><Breather who={c.who} f={f} fill={0.3} phase="ready" /></g>
            <g transform={`translate(0,${c.who === "operla" ? -110 : -205})`}>
              <rect x={-70} y={-22} width={140} height={40} rx={20} fill="#ffffff" opacity={0.85} />
              <text x={0} y={7} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={22} fill="#3b2466">{c.name}</text>
            </g>
          </g>
        ))}
        {/* 中間欄：Awaluz7 在夕陽前揮手打招呼 */}
        <g transform={`translate(960,${HORIZON + 150 + bob(9)})`}>
          <ellipse cx={0} cy={150} rx={130} ry={16} fill="#2c2a6e" opacity={0.35} />
          <g transform={`rotate(${Math.sin(f / 8) * 6}) scale(0.4)`}><Breather who="awaluz" f={f} fill={0.3} phase="ready" /></g>
          <g transform="translate(150,-170)">
            <path d="M-110,-50 Q-110,-82 -78,-82 L78,-82 Q110,-82 110,-50 L110,20 Q110,52 78,52 L-30,52 L-60,84 L-56,52 L-78,52 Q-110,52 -110,20 Z" fill="#ffffff" stroke="#3b2466" strokeWidth={5} />
            <text x={0} y={-12} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={34} fill="#6a3fd8">Hi! I'm</text>
            <text x={0} y={30} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={34} fill="#e0457b">Awaluz7</text>
          </g>
        </g>
        {guides && <>
          <rect x={X0} y={2} width={COL} height={1076} fill="none" stroke="#ffd84a" strokeWidth={4} strokeDasharray="18 12" />
          <text x={X0 + COL / 2} y={1066} textAnchor="middle" fontFamily={RND} fontWeight={800} fontSize={22} fill="#ffd84a">Shorts crop (9:16)</text>
        </>}
      </svg>
      {/* HUD（中間欄）*/}
      <div style={{ position: "absolute", left: X0 + 20, width: COL - 40, top: 40, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 36, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "2px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 13, color: "#fff", letterSpacing: 1, marginTop: 3 }}>🎮 CalmQuest · Sleep 10</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 14, color: "#fff", letterSpacing: 1, WebkitTextStroke: "3px #3b2466", paintOrder: "stroke fill" }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 22, color: "#fff", WebkitTextStroke: "4px #3b2466", paintOrder: "stroke fill" }}>★ 0000</div>
        </div>
      </div>
      {/* 片名（中間欄）*/}
      <div style={{ position: "absolute", left: X0, width: COL, top: 140, textAlign: "center" }}>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: "#fff", WebkitTextStroke: "7px #6a3fd8", paintOrder: "stroke fill" }}>10-Minute<br />Sleep Breathing</div>
        <div style={{ marginTop: 10, fontFamily: RND, fontWeight: 800, fontSize: 20, color: "#fff4e6", WebkitTextStroke: "3px #6a3fd8", paintOrder: "stroke fill" }}>Lie down · Close your eyes · Follow along</div>
      </div>
    </AbsoluteFill>
  );
};

// ── 30 秒試片：開場 11 秒（英文招呼）→ Part 1 傍晚獨木舟 吸 4 吐 6 兩輪（20 秒）──
const T_OPEN = 11, T_IN = 4, T_OUT = 6, T_N = 2;
export const SLEEP_TEST_DUR = Math.round((T_OPEN + T_N * (T_IN + T_OUT)) * 30);
const ease = Easing.inOut(Easing.sin);
export const SleepTest: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / 30;
  const u = t - T_OPEN, n = Math.min(T_N - 1, Math.max(0, Math.floor(u / (T_IN + T_OUT)))), r = u - n * (T_IN + T_OUT);
  const inhale = u >= 0 && r < T_IN;
  const fill = u < 0 ? 0 : inhale ? ease(r / T_IN) : 1 - ease(Math.min(1, (r - T_IN) / T_OUT));
  const remain = u < 0 ? 0 : inhale ? Math.ceil(T_IN - r - 0.001) : Math.ceil(T_IN + T_OUT - r - 0.001);
  // 星星：每次吸氣在 1.2／2.4／3.6 秒各吃一顆；吸飽 +50
  const eatAt = [1.2, 2.4, 3.6];
  const eaten = u < 0 ? 0 : eatAt.filter((e) => inhale && r >= e).length + (inhale ? 0 : 3);
  const pops = eatAt.map((e) => (inhale && r >= e ? itp(r - e, [0, 0.35], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0));
  const done = u < 0 ? 0 : n * 3 + eaten;
  const score = done * 10 + (u < 0 ? 0 : n * 50 + (inhale ? 0 : 50));
  const xfade = itp(t, [T_OPEN - 1, T_OPEN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = itp(t, [SLEEP_TEST_DUR / 30 - 1, SLEEP_TEST_DUR / 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 1 - xfade }}><SleepOpening guides={false} /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: xfade }}>
        <SleepWideFrame seg={0} f={fr} fill={fill} phase={inhale ? "in" : "out"} score={score}
          big={u < 0 ? "READY" : `${inhale ? "IN" : "OUT"} ${remain}`} sub={u < 0 ? "BREATHE IN 4 · OUT 6" : inhale ? "BREATHE IN" : "BREATHE OUT"}
          starsLeft={inhale ? 3 - eatAt.filter((e) => r >= e).length : u < 0 ? 3 : r - T_IN > 3 ? 3 : 0} pops={inhale ? pops : [0, 0, 0]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
      <Audio src={staticFile("feelful/pad.wav")} volume={0.3} />
      <Sequence from={15}><Audio src={staticFile("feelful/sleep10/en/open.wav")} volume={1} /></Sequence>
      {Array.from({ length: T_N }, (_, i) => {
        const st = T_OPEN + i * (T_IN + T_OUT);
        return <React.Fragment key={i}>
          <Sequence from={Math.round(st * 30)} durationInFrames={T_IN * 30}><Audio src={staticFile("feelful/inhale.wav")} volume={0.35} /></Sequence>
          <Sequence from={Math.round((st + T_IN) * 30)} durationInFrames={T_OUT * 30}><Audio src={staticFile("feelful/exhale.wav")} volume={0.35} /></Sequence>
          <Sequence from={Math.round((st + 0.2) * 30)}><Audio src={staticFile(`feelful/sleep10/en/p1in${i + 1}.wav`)} volume={1} /></Sequence>
          <Sequence from={Math.round((st + T_IN + 0.3) * 30)}><Audio src={staticFile(`feelful/sleep10/en/p1out${i + 1}.wav`)} volume={1} /></Sequence>
          {eatAt.map((e, k) => <Sequence key={k} from={Math.round((st + e) * 30)}><Audio src={staticFile("feelful/coin.wav")} volume={0.15} /></Sequence>)}
          <Sequence from={Math.round((st + T_IN) * 30)}><Audio src={staticFile("feelful/ring.wav")} volume={0.3} /></Sequence>
        </React.Fragment>;
      })}
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════
// 完整版《10-Minute Sleep Breathing》英文（16:9）
// 開場 11 ─ P1 傍晚獨木舟（準備 6＋吸4吐6 ×20）─ P2 深海（準備 7＋吸4吐8 ×16）─ P3 夜晚星空（準備 8＋4-7-8 ×8）─ 結尾 30
// 段落之間 2 秒交叉淡化；全片亮度一路往下（不做廣告轉場，YouTube 自己找）
// 引導語越來越少：每段前 2 輪完整、第 3～6 輪只說 In/Out、之後沉默
// ════════════════════════════════════════════════════════════════
type Part = { seg: Seg; ready: number; inS: number; holdS: number; outS: number; n: number; voDir: string };
const PARTS: Part[] = [
  { seg: 0, ready: 6, inS: 4, holdS: 0, outS: 6, n: 20, voDir: "p1" },
  { seg: 1, ready: 7, inS: 4, holdS: 0, outS: 8, n: 16, voDir: "p2" },
  { seg: 2, ready: 8, inS: 4, holdS: 7, outS: 8, n: 8, voDir: "p3" },
];
const OPEN_S = 11, END_S = 30, XF = 2;
const partLen = (p: Part) => p.ready + p.n * (p.inS + p.holdS + p.outS);
const PART_START = PARTS.reduce<number[]>((a, p, i) => (a.push(i ? a[i - 1] + partLen(PARTS[i - 1]) : OPEN_S), a), []);
const END_START = PART_START[2] + partLen(PARTS[2]);
export const SLEEP_FULL_S = END_START + END_S;
export const SLEEP_FULL_DUR = Math.round(SLEEP_FULL_S * 30);
const EAT = [0.3, 0.55, 0.85]; // 吸氣進度到哪裡吃星星
const clampI = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const globalDim = (t: number) => itp(t, [OPEN_S, END_START, SLEEP_FULL_S], [0, 0.5, 0.75], clampI);

// 算某一段在時間 t 的狀態
const partState = (p: Part, t0: number, t: number) => {
  const u = t - t0 - p.ready;
  if (u < 0) return { stage: "ready" as const, fill: 0, remain: 0, cyc: -1, k: 0, r: 0 };
  const L = p.inS + p.holdS + p.outS, cyc = Math.min(p.n - 1, Math.floor(u / L)), r = u - cyc * L;
  if (r < p.inS) return { stage: "in" as const, fill: ease(r / p.inS), remain: Math.ceil(p.inS - r - 0.001), cyc, k: r / p.inS, r };
  if (r < p.inS + p.holdS) return { stage: "hold" as const, fill: 1, remain: Math.ceil(p.inS + p.holdS - r - 0.001), cyc, k: 0, r };
  const k = Math.min(1, (r - p.inS - p.holdS) / p.outS);
  return { stage: "out" as const, fill: 1 - ease(k), remain: Math.ceil(L - r - 0.001), cyc, k, r };
};
// 累計分數：每輪 3 顆星×10＋吸飽 50
const scoreAt = (t: number) => {
  let sc = 0;
  PARTS.forEach((p, i) => {
    const t0 = PART_START[i];
    for (let c = 0; c < p.n; c++) {
      const cs = t0 + p.ready + c * (p.inS + p.holdS + p.outS);
      EAT.forEach((e) => { if (t >= cs + e * p.inS) sc += 10; });
      if (t >= cs + p.inS) sc += 50;
    }
  });
  return sc;
};

const PartView: React.FC<{ p: Part; t0: number; t: number; fr: number }> = ({ p, t0, t, fr }) => {
  const st = partState(p, t0, t);
  const holdFrame = Math.round((t0 + p.ready + Math.max(0, st.cyc) * (p.inS + p.holdS + p.outS) + p.inS) * 30);
  const f = st.stage === "hold" ? holdFrame : fr; // 停住時整個畫面凍結
  const big = st.stage === "ready" ? "READY" : `${st.stage === "in" ? "IN" : st.stage === "hold" ? "HOLD" : "OUT"} ${st.remain}`;
  const sub = st.stage === "ready" ? (p.seg === 0 ? "BREATHE IN 4 · OUT 6" : p.seg === 1 ? "BREATHE IN 4 · OUT 8" : "4-7-8 SLEEP BREATH")
    : st.stage === "in" ? "BREATHE IN" : st.stage === "hold" ? "HOLD STILL" : "BREATHE OUT";
  const eaten = st.stage === "in" ? EAT.filter((e) => st.k >= e).length : 0;
  const starsLeft = st.stage === "in" ? 3 - eaten : st.stage === "out" && st.k > 0.55 ? 3 : st.stage === "ready" ? 3 : 0;
  const pops = EAT.map((e) => (st.stage === "in" && st.k >= e ? itp((st.k - e) * p.inS, [0, 0.35], [1, 0], clampI) : 0));
  return <SleepWideFrame seg={p.seg} f={f} fill={st.fill} phase={st.stage === "in" ? "in" : st.stage === "out" ? "out" : "ready"}
    score={scoreAt(t)} big={big} sub={sub} starsLeft={starsLeft} pops={pops} dim={globalDim(t)} />;
};

export const SleepFull: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / 30;
  const layers: React.ReactNode[] = [];
  // 開場
  if (t < OPEN_S + XF) layers.push(<AbsoluteFill key="op" style={{ opacity: itp(t, [OPEN_S, OPEN_S + XF], [1, 0], clampI) }}><SleepOpening guides={false} /></AbsoluteFill>);
  PARTS.forEach((p, i) => {
    const t0 = PART_START[i], t1 = t0 + partLen(p);
    if (t >= t0 - XF && t < t1 + XF) {
      const op = Math.min(itp(t, [t0 - XF, t0], [0, 1], clampI), itp(t, [t1, t1 + XF], [1, 0], clampI));
      layers.push(<AbsoluteFill key={"p" + i} style={{ opacity: op }}><PartView p={p} t0={t0} t={t} fr={fr} /></AbsoluteFill>);
    }
  });
  // 結尾：夜空、全家閉眼，Good night，畫面慢慢暗到黑
  const endK = itp(t, [END_START, END_START + 3], [0, 1], clampI);
  const toBlack = itp(t, [SLEEP_FULL_S - 12, SLEEP_FULL_S], [0, 1], clampI);
  // 音量：越後面越小
  const vol = (base: number) => base * itp(t, [OPEN_S, SLEEP_FULL_S], [1, 0.45], clampI);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {layers}
      {/* 結尾：夜空保留、全家閉眼放鬆（fill 0），不再倒數 */}
      {t >= END_START - XF && <AbsoluteFill style={{ opacity: itp(t, [END_START - XF, END_START], [0, 1], clampI) }}>
        <SleepWideFrame seg={2} f={fr} fill={0} phase="out" score={scoreAt(t)} big="" sub="" starsLeft={0} dim={globalDim(t)} />
      </AbsoluteFill>}
      {t >= END_START && <AbsoluteFill style={{ opacity: endK }}>
        <div style={{ position: "absolute", left: X0, width: COL, top: 230, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 64, color: "#e8e2ff", WebkitTextStroke: "6px #2a2160", paintOrder: "stroke fill", opacity: 0.85 }}>Good night 🌙</div>
      </AbsoluteFill>}
      <AbsoluteFill style={{ background: "#000", opacity: toBlack }} />

      {/* 聲音 */}
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => vol(0.28) * itp(f / 30, [0, 2], [0, 1], clampI)} />
      <Audio src={staticFile("feelful/sleep10/sea_soft.wav")} loop volume={(f) => vol(0.3) * itp(f / 30, [0, 3], [0, 1], clampI)} />
      <Sequence from={15}><Audio src={staticFile("feelful/sleep10/en/open.wav")} /></Sequence>
      {PARTS.map((p, i) => {
        const t0 = PART_START[i], L = p.inS + p.holdS + p.outS;
        const out: React.ReactNode[] = [];
        out.push(<Sequence key={"bowl" + i} from={Math.round(t0 * 30)}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.2} /></Sequence>);
        if (i > 0) out.push(<Sequence key={"intro" + i} from={Math.round((t0 + 0.4) * 30)}><Audio src={staticFile(`feelful/sleep10/en/${p.voDir}intro.wav`)} /></Sequence>);
        for (let c = 0; c < p.n; c++) {
          const cs = t0 + p.ready + c * L;
          const g = Math.max(0.15, 1 - (cs - OPEN_S) / (SLEEP_FULL_S - OPEN_S)); // 遊戲音效越後面越輕
          out.push(<Sequence key={`ih${i}-${c}`} from={Math.round(cs * 30)} durationInFrames={p.inS * 30}><Audio src={staticFile("feelful/inhale.wav")} volume={0.3 * g} /></Sequence>);
          out.push(<Sequence key={`eh${i}-${c}`} from={Math.round((cs + p.inS + p.holdS) * 30)} durationInFrames={p.outS * 30}><Audio src={staticFile("feelful/exhale.wav")} volume={0.3 * g} /></Sequence>);
          EAT.forEach((e, k) => out.push(<Sequence key={`c${i}-${c}-${k}`} from={Math.round((cs + e * p.inS) * 30)}><Audio src={staticFile("feelful/coin.wav")} volume={0.12 * g} /></Sequence>));
          out.push(<Sequence key={`r${i}-${c}`} from={Math.round((cs + p.inS) * 30)}><Audio src={staticFile("feelful/ring.wav")} volume={0.2 * g} /></Sequence>);
          // 引導語：前 2 輪完整、3～6 輪只說 In/Out、之後沉默
          const full = c < 2, shortCue = c >= 2 && c < 6;
          const inF = full ? `${p.voDir}in${c + 1}` : shortCue ? "in" : "";
          const outF = full ? (p.voDir === "p3" ? "p3out1" : `${p.voDir}out${c + 1}`) : shortCue ? "out" : "";
          if (p.voDir === "p3" && c >= 1 && full) { /* p3 只錄了第 1 輪完整句 */ }
          const inFile = p.voDir === "p3" && c === 1 ? "in" : inF;
          const outFile = p.voDir === "p3" && c === 1 ? "out" : outF;
          if (inFile) out.push(<Sequence key={`vi${i}-${c}`} from={Math.round((cs + 0.2) * 30)}><Audio src={staticFile(`feelful/sleep10/en/${inFile}.wav`)} /></Sequence>);
          if (p.holdS && c < 2) out.push(<Sequence key={`vh${i}-${c}`} from={Math.round((cs + p.inS + 0.2) * 30)}><Audio src={staticFile(`feelful/sleep10/en/${c === 0 ? "p3hold1" : "hold"}.wav`)} /></Sequence>);
          if (outFile) out.push(<Sequence key={`vo${i}-${c}`} from={Math.round((cs + p.inS + p.holdS + 0.3) * 30)}><Audio src={staticFile(`feelful/sleep10/en/${outFile}.wav`)} /></Sequence>);
        }
        return <React.Fragment key={"a" + i}>{out}</React.Fragment>;
      })}
      <Sequence from={Math.round((END_START + 1) * 30)}><Audio src={staticFile("feelful/sleep10/en/ending.wav")} /></Sequence>
      <Sequence from={Math.round(END_START * 30)}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
    </AbsoluteFill>
  );
};

// 10/31 YouTube 封面（EN 長片 g0LnQQyxhTA）：夜空背景＋新版 Awaluz7（白框面罩、開心）＋大字
export const SleepCover: React.FC = () => {
  const INK2 = "#1c1633", R2 = RND;
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const hero = aw.awaluz7({ state: "happy", x: 900, y: 540, s: 0.95, f: 0, pose: "wave" });
  const steps = [["4-6", "#ff8a5c"], ["4-8", "#3f8fd8"], ["4-7-8", "#8a6cff"]];
  const svg = `<defs><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a0720" stop-opacity=".75"/></linearGradient>
      <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="1920" height="1080" fill="#140d33" opacity=".25"/><circle cx="900" cy="520" r="380" fill="url(#glow)"/>
    ${hero}
    <rect width="1920" height="1080" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK2}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK2}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${R2}" font-weight="900" font-size="52" fill="${INK2}">FeelFul</text>
      <text x="160" y="118" font-family="${R2}" font-weight="800" font-size="26" fill="${INK2}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1880,175)" text-anchor="end" font-family="${R2}" font-weight="900">
      <text font-size="150" fill="#ffd84a" stroke="${INK2}" stroke-width="14" paint-order="stroke">10 MIN</text>
      <text y="62" font-size="38" letter-spacing="5" fill="#fff" stroke="${INK2}" stroke-width="8" paint-order="stroke">SLEEP BREATHING</text></g>
    <g transform="translate(1880,300)" font-family="${R2}" font-weight="900" font-size="40" text-anchor="middle">
      ${steps.map(([t, c], i) => { const x = -95 - (2 - i) * 215; return `<rect x="${x - 90}" y="0" width="180" height="70" rx="35" fill="${c}" stroke="#fff" stroke-width="5"/><text x="${x}" y="50" fill="#fff">${t}</text>` + (i < 2 ? `<text x="${x + 108}" y="50" fill="#fff" stroke="${INK2}" stroke-width="6" paint-order="stroke">›</text>` : ""); }).join("")}</g>
    <g font-family="${R2}" font-weight="900">
      <text x="50" y="1010" font-size="120" fill="#fff" stroke="${INK2}" stroke-width="18" paint-order="stroke">FALL ASLEEP</text>
      <rect x="945" y="${1010 - 108}" width="540" height="134" rx="14" fill="#8a6cff" stroke="#fff" stroke-width="5"/>
      <text x="975" y="1010" font-size="120" fill="#fff">FASTER</text></g>`;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, filter: "blur(5px)", transform: "scale(1.03)" }}><SleepWideFrame seg={2} f={0} fill={0} phase="out" big="" sub="" starsLeft={0} dim={0.1} bare /></div>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: svg }} />
    </AbsoluteFill>
  );
};
