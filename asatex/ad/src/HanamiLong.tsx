// FeelFul 長片〈Do You Really Want to Calm Down? 20-Minute Breathing Challenge〉（2026-12-03 用戶定案）
// 畫面沿用 LV.16 富士山賞櫻（Hanami.tsx），改成 16:9 寬景；語言英文。
// 分段：暖身 4-6 → 6-2-8（輕停 2）→ 最後關卡 6-7-8（8 口就好，閉氣是「輕停」，頭暈就跳過）→ 收操 4-6 → 發現＋片尾。
// 時間由早晨 → 正午 → 黃昏 → 夜櫻，每過一關換一次光。伏筆：右邊櫻花樹上一顆最大的花苞，最後一口氣才開。
// 這支目前只有分鏡（HanamiLongBoard，shot=0..6）；用戶說「做成影片」才寫正式版。
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import TL from "./levels/hanami20.json";
import { Petal, Sakura, SitMeditate } from "./Hanami";
import { RND } from "./FeelFul";

// ── 時間表（秒）── 全片 20:04
export const HL_INTRO = 25;
export const HL_STAGES = [
  { key: "warm", name: "WARM-UP", rule: "4 · 6", inS: 4, hold: 0, outS: 6, n: 29 }, // 4:50
  { key: "mid", name: "LEVEL 2", rule: "6 · 2 · 8", inS: 6, hold: 2, outS: 8, n: 40 }, // 10:40
  { key: "boss", name: "FINAL BOSS", rule: "6 · 7 · 8", inS: 6, hold: 7, outS: 8, n: 8 }, // 2:48
  { key: "cool", name: "COOL DOWN", rule: "4 · 6", inS: 4, hold: 0, outS: 6, n: 3 }, // 0:30
];
export const HL_OUTRO = 25;
export const hlStageDur = (s: (typeof HL_STAGES)[number]) => (s.inS + s.hold + s.outS) * s.n;
export const HL_TOTAL = HL_INTRO + HL_STAGES.reduce((a, s) => a + hlStageDur(s), 0) + HL_OUTRO; // 1204 秒
export const HL_BREATHS = HL_STAGES.reduce((a, s) => a + s.n, 0); // 82 口

const INK = "#3b2466";
const PINK = "#e0558f";

// 四種光：0 早晨 1 正午 2 黃昏 3 夜櫻
const SKY = [["#ffd9e8", "#fff6f0"], ["#9fd8ff", "#eaf7ff"], ["#ff9e7a", "#ffd9a8"], ["#0e1a46", "#3a3570"]];
const TINT = [null, null, { c: "#ff7a3a", o: 0.16 }, { c: "#0a1238", o: 0.5 }];

const Lanterns: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs><radialGradient id="hlGlow"><stop offset="0" stopColor="#ffcf70" stopOpacity={0.55} /><stop offset="1" stopColor="#ffcf70" stopOpacity={0} /></radialGradient></defs>
    <path d="M300,500 Q960,620 1620,500" stroke="#2a1c3a" strokeWidth={3} fill="none" />
    {Array.from({ length: 11 }, (_, i) => {
      const x = 300 + i * 132, y = 500 + Math.sin((i / 10) * Math.PI) * 60 + 18, sw = Math.sin(f / 40 + i) * 3;
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${sw})`}>
          <circle cy={28} r={70} fill="url(#hlGlow)" />
          <rect x={-22} y={0} width={44} height={56} rx={18} fill={i % 2 ? "#ff6b6b" : "#ffe08a"} stroke="#7a2a2a" strokeWidth={3} />
          <rect x={-14} y={-6} width={28} height={8} fill="#3a2a2a" />
        </g>
      );
    })}
  </g>
);

// 伏筆花苞（右樹上）：k 0..0.5 花苞慢慢長大；0.5..1 開花展開
const Bud: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const b = Math.min(1, k / 0.5), o = Math.max(0, Math.min(1, (k - 0.5) / 0.5)), e = 1 - Math.pow(1 - o, 3);
  return (
    <g transform="translate(1690,455)">
      <circle r={44 + 26 * b + 50 * e} fill="#fff0f6" opacity={0.1 + 0.06 * Math.sin(f / 20) + 0.2 * e} />
      {o < 1 && <g transform={`scale(${(0.7 + 0.5 * b) * (1 - 0.6 * e)})`} opacity={1 - e}><path d="M0,-40 Q34,-6 0,36 Q-34,-6 0,-40 Z" fill="#ff8fb8" stroke="#c2477a" strokeWidth={4} /></g>}
      {o > 0 && <g transform={`scale(${0.25 + 0.75 * e}) rotate(${-30 + 30 * e})`}>
        {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`rotate(${i * 72}) translate(0,-44)`}><Petal r={46} /></g>)}
        <circle r={18} fill="#ffd84a" />
      </g>}
      {e > 0.6 && Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + f / 60, d = 110 + 10 * Math.sin(f / 10 + i); return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={4} fill="#fff6c0" opacity={0.5 + 0.5 * Math.sin(f / 8 + i)} />; })}
    </g>
  );
};

// 月牙（遮罩挖掉一塊，背景是什麼顏色都不會留黑圓）
const Moon: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    <defs><mask id="hlMoonMask"><rect x={1380} y={90} width={160} height={160} fill="#fff" /><circle cx={1480} cy={160} r={46} fill="#000" /></mask></defs>
    <circle cx={1460} cy={170} r={52} fill="#fff6d0" mask="url(#hlMoonMask)" />
  </g>
);
// 連續的太陽／月亮／星星（tf 0 早晨 → 1 正午 → 2 黃昏 → 3 夜）：兩層交疊時位置一樣，不會出現兩顆
const Celestial: React.FC<{ tf: number; f: number }> = ({ tf, f }) => {
  const L = (a: number, b: number, u: number) => a + (b - a) * Math.max(0, Math.min(1, u));
  const sx = tf < 1 ? 1500 : L(1500, 1300, tf - 1), sy = tf < 1 ? L(230, 110, tf) : tf < 2 ? L(110, 520, tf - 1) : L(520, 800, tf - 2);
  const warm = Math.max(0, Math.min(1, tf - 1));
  const sc = `rgb(255,${Math.round(216 - 110 * warm)},${Math.round(74 - 16 * warm)})`;
  const night = Math.max(0, Math.min(1, (tf - 2.3) / 0.7));
  return (
    <g>
      {night > 0 && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 389) % 1920} cy={(i * 97) % 380} r={2 + (i % 3)} fill="#fff" opacity={night * (0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i)))} />)}
      {tf < 2.9 && <circle cx={sx} cy={sy} r={60} fill={sc} opacity={0.9} />}
      {night > 0 && <Moon o={night} />}
    </g>
  );
};

export const WideScene: React.FC<{ f: number; tod: number; bud?: number | null; tf?: number }> = ({ f, tod, bud = 0, tf }) => (
  <g>
    <defs>
      <linearGradient id="hlSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[tod][0]} /><stop offset="1" stopColor={SKY[tod][1]} /></linearGradient>
      <linearGradient id="hlFuji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa6d8" /><stop offset="1" stopColor="#5a7fb8" /></linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#hlSky)" />
    {tf == null ? (tod === 3
      ? <g>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 389) % 1920} cy={(i * 97) % 380} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />)}<Moon o={1} /></g>
      : <circle cx={tod === 2 ? 1300 : 1500} cy={tod === 2 ? 520 : tod === 1 ? 110 : 230} r={60} fill={tod === 2 ? "#ff6a3a" : "#ffd84a"} opacity={0.9} />)
      : <Celestial tf={tf} f={f} />}
    {tod !== 3 && [[300, 180], [1200, 240], [1700, 140]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 20},${y})`} opacity={0.9}><ellipse rx={90} ry={26} fill="#fff" /><ellipse cx={-30} cy={-18} rx={50} ry={26} fill="#fff" /></g>)}
    {/* 富士山（原 1080 版縮 0.9 放中間）*/}
    <g transform="translate(474,-260) scale(0.9)">
      <path d="M90,1060 L440,700 Q540,640 640,700 L990,1060 Z" fill="url(#hlFuji)" />
      <path d="M440,700 Q540,640 640,700 L700,762 Q660,742 630,770 Q600,740 570,772 Q540,742 510,772 Q480,742 450,770 Q420,742 380,762 Z" fill="#ffffff" />
    </g>
    <path d="M0,690 Q500,650 960,680 Q1400,710 1920,660 L1920,1080 L0,1080 Z" fill="#a8dc8a" />
    <path d="M0,760 Q700,720 1920,760 L1920,1080 L0,1080 Z" fill="#94d07a" />
    <Sakura x={560} y={720} s={0.42} />
    <Sakura x={1380} y={720} s={0.42} flip />
    <Sakura x={170} y={900} s={0.95} />
    <Sakura x={1750} y={900} s={0.95} flip />
    {/* 野餐墊 */}
    <path d="M640,1010 L760,820 L1160,820 L1280,1010 Z" fill="#4f7fd6" stroke="#2f5aa8" strokeWidth={5} strokeLinejoin="round" />
    {[0.25, 0.5, 0.75].map((k, i) => <path key={i} d={`M${760 + 400 * k},820 L${640 + 640 * k},1010`} stroke="#6f9ae6" strokeWidth={4} />)}
    <g transform="translate(700,990) scale(0.8)"><rect x={-50} y={-30} width={100} height={44} rx={6} fill="#d83a3a" stroke="#8a1f1f" strokeWidth={4} /><rect x={-42} y={-24} width={84} height={14} fill="#fff4e0" /></g>
    <g transform="translate(1220,990) scale(0.8)"><rect x={-16} y={-70} width={32} height={70} rx={8} fill="#eef4ff" stroke="#8aa0c8" strokeWidth={4} /><rect x={-16} y={-46} width={32} height={18} fill="#2f5aa8" /></g>
    {/* 前景草＋落花 */}
    {Array.from({ length: 40 }, (_, i) => {
      const x = (i * 211 + 30) % 1940 - 10, y = 960 + ((i * 53) % 110), h = 22 + (i % 4) * 8, sw = Math.sin(f / 25 + i) * 5;
      return <path key={i} d={`M${x - 7},${y} Q${x - 3 + sw},${y - h} ${x + sw * 1.5},${y - h - 5} Q${x + 2},${y - h * 0.5} ${x + 7},${y} Z`} fill={i % 2 ? "#5aa846" : "#4c9a3c"} />;
    })}
    {Array.from({ length: 18 }, (_, i) => <g key={i} transform={`translate(${(i * 331 + 60) % 1880},${930 + ((i * 71) % 130)}) rotate(${i * 47}) scale(0.7)`} opacity={0.85}><Petal r={11} /></g>)}
    {TINT[tod] && <rect width={1920} height={1080} fill={TINT[tod]!.c} opacity={TINT[tod]!.o} />}
    {tod === 3 && <Lanterns f={f} />}
    {bud != null && <Bud k={bud} f={f} />}
  </g>
);

// 花瓣：圍著章魚（mode in＝聚攏、out＝吹散、hold＝停在身邊慢轉）
const C0 = { x: 960, y: 760 };
const WidePetals: React.FC<{ f: number; mode: "in" | "out" | "hold" | "idle"; k: number }> = ({ f, mode, k }) => (
  <g>
    {Array.from({ length: 30 }, (_, i) => {
      const a = i * 0.97 + 0.3 + (mode === "hold" ? f / 200 : 0), far = 300 + (i % 5) * 70;
      const d = mode === "in" ? far * (1 - 0.7 * k) : mode === "hold" ? far * 0.3 : mode === "out" ? far * 0.3 + far * 0.9 * k : far;
      const x = C0.x + Math.cos(a) * d * 1.3, y = C0.y + Math.sin(a) * d * 0.55 + (mode === "out" ? 140 * k * k : 0);
      return <g key={i} transform={`translate(${x},${y}) rotate(${f * 2 + i * 40})`}><Petal r={11 + (i % 3) * 4} /></g>;
    })}
  </g>
);

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const stroke = (w: number, c = INK) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });

// 上方進度條：四關按時間比例，目前位置＋計時＋花瓣數
const Progress: React.FC<{ t: number; count: number; night?: boolean }> = ({ t, count, night }) => {
  const W = 1060, X = 330, body = HL_TOTAL - HL_INTRO - HL_OUTRO;
  let acc = 0;
  const colors = ["#ffb0cc", "#7fc4ff", "#ff8a4a", "#b9a6ff"];
  const p = Math.max(0, Math.min(1, (t - HL_INTRO) / body));
  return (
    <div style={{ position: "absolute", top: 34, left: X, width: W }}>
      <div style={{ display: "flex", height: 18, borderRadius: 9, overflow: "hidden", border: `3px solid ${night ? "#fff" : INK}` }}>
        {HL_STAGES.map((s, i) => <div key={i} style={{ width: `${(hlStageDur(s) / body) * 100}%`, background: colors[i], opacity: 0.55, borderRight: i < 3 ? `3px solid ${night ? "#fff" : INK}` : undefined }} />)}
      </div>
      <div style={{ position: "absolute", top: -6, left: `calc(${p * 100}% - 15px)`, width: 30, height: 30, borderRadius: 15, background: "#fff", border: `4px solid ${PINK}` }} />
      <div style={{ position: "relative", height: 30, marginTop: 6 }}>
        {HL_STAGES.map((s, i) => {
          const left = (acc / body) * W; acc += hlStageDur(s);
          return <div key={i} style={{ position: "absolute", left: left + 4, fontFamily: RND, fontWeight: 800, fontSize: 20, color: "#fff", whiteSpace: "nowrap", ...stroke(5) }}>{i === 3 ? "" : `${s.name} ${s.rule}`}</div>;
        })}
      </div>
      <div style={{ position: "absolute", top: -10, left: W + 30, fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#fff", whiteSpace: "nowrap", ...stroke(7) }}>{mmss(t)} / 20:00 · 🌸 {count}</div>
      <div style={{ position: "absolute", top: -12, left: -300, fontFamily: RND, fontWeight: 900, fontSize: 44, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    </div>
  );
};

const Big: React.FC<{ top: number; main: string; sub?: string; c?: string; size?: number }> = ({ top, main, sub, c = PINK, size = 120 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
    <div style={{ fontFamily: RND, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: c, ...stroke(16, "#ffffff") }}>{main}</div>
    {sub && <div style={{ marginTop: 12, fontFamily: RND, fontWeight: 800, fontSize: 38, letterSpacing: 2, color: "#fff", ...stroke(8, c) }}>{sub}</div>}
  </div>
);

const Note: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: RND, fontWeight: 800, fontSize: 30, color: "#fff", ...stroke(7) }}>{text}</div>
);

// 分鏡：shot 0..6（標在畫面左下角的時間＝在片中的位置）
export const HL_SHOTS = ["0:02 挑戰", "0:15 門檻＋先量", "2:40 暖身 4-6", "10:53 半場 6-2-8", "17:30 最後關卡 6-7-8", "19:38 最後一口・花開", "19:55 發現＋片尾"];

export const HanamiLongBoard: React.FC<{ shot?: number }> = ({ shot = 0 }) => {
  const f = useCurrentFrame() + 40;
  const cfg = [
    { t: 2, tod: 0, mode: "idle", k: 0, fill: 0.3, open: true, count: 0, bud: 0 },
    { t: 15, tod: 0, mode: "idle", k: 0, fill: 0.3, open: true, count: 0, bud: 0 },
    { t: 160, tod: 0, mode: "in", k: 0.6, fill: 0.7, open: false, count: 13, bud: 0.1 },
    { t: 653, tod: 1, mode: "hold", k: 1, fill: 0.95, open: false, count: 51, bud: 0.3 },
    { t: 1050, tod: 3, mode: "hold", k: 1, fill: 1, open: false, count: 74, bud: 0.4 },
    { t: 1178, tod: 3, mode: "out", k: 0.6, fill: 0.3, open: true, count: 82, bud: 1 },
    { t: 1195, tod: 3, mode: "idle", k: 0, fill: 0.3, open: true, count: 82, bud: 1 },
  ][shot] as { t: number; tod: number; mode: "in" | "out" | "hold" | "idle"; k: number; fill: number; open: boolean; count: number; bud: number };
  const night = cfg.tod === 3;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <WideScene f={f} tod={cfg.tod} bud={cfg.bud} />
        <g transform="translate(730,980)"><SitMeditate fill={cfg.fill} f={f} scale={0.27} who="cuttle" open={cfg.open} /></g>
        <g transform="translate(1190,985)"><SitMeditate fill={cfg.fill} f={f} scale={0.27} who="reef" open={cfg.open} /></g>
        <g transform="translate(960,955)"><SitMeditate fill={cfg.fill} f={f} scale={0.4} open={cfg.open} /></g>
        <WidePetals f={f} mode={cfg.mode} k={cfg.k} />
      </svg>
      {shot >= 2 && shot <= 5 && <Progress t={cfg.t} count={cfg.count} night={night} />}
      {shot === 0 && <Big top={150} size={88} main="Do you really want to calm down?" sub="Most people leave in 30 seconds." />}
      {shot === 1 && <>
        <Big top={120} size={72} c="#6a3fd8" main="Phone face down. Just breathe with us." sub="First, check: are your shoulders up near your ears?" />
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
          {HL_STAGES.slice(0, 3).map((s, i) => <div key={i} style={{ background: "rgba(255,255,255,.85)", border: `4px solid ${INK}`, borderRadius: 22, padding: "10px 26px", fontFamily: RND, fontWeight: 900, fontSize: 30, color: INK }}>{["5 min", "11 min", "3 min"][i]} · {s.name} {s.rule}</div>)}
        </div>
      </>}
      {shot === 2 && <Big top={110} main="IN 3" sub="WARM-UP · petals come close" />}
      {shot === 3 && <>
        <Big top={110} main="PAUSE 2" c="#2f7fd6" sub="soft pause · don't squeeze" />
        <div style={{ position: "absolute", top: 120, right: 90, transform: "rotate(8deg)", background: "#ffd84a", border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 22px", fontFamily: RND, fontWeight: 900, fontSize: 40, color: INK }}>HALFWAY ✓</div>
      </>}
      {shot === 4 && <>
        <Big top={110} main="HOLD 5" c="#ff6a3a" sub="FINAL BOSS 6-7-8 · hold softly" />
        <Note text="Dizzy or tight? Skip the hold — just breathe out." />
      </>}
      {shot === 5 && <Big top={110} main="OUT 6" sub="last breath · the bud opens" />}
      {shot === 6 && <>
        <Big top={110} size={84} main="You stayed. That was your answer." sub="Now check your shoulders again." />
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", ...stroke(8, PINK) }}>Give yourself a minute. Breathe well. 🌸<br />Comment: what minute did you reach?</div>
      </>}
      <div style={{ position: "absolute", left: 18, bottom: 14, fontFamily: '"PingFang TC", sans-serif', fontSize: 22, color: "#fff", background: "rgba(0,0,0,.45)", padding: "2px 10px", borderRadius: 8 }}>分鏡 {shot + 1}/7 · {HL_SHOTS[shot]}</div>
    </AbsoluteFill>
  );
};

// ══════════ 正式版（20:00，讀 levels/hanami20.json）══════════
export const HL_FPS = 30;
export const HL_DUR = Math.round(TL.total * HL_FPS);
const ease = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ST = TL.stages, BR = TL.breaths;
const OUT0 = TL.segs[TL.segs.length - 1].t0;           // 片尾開始
const LAST = BR[BR.length - 1];
const lastOut = LAST.t0 + LAST.in + LAST.hold;           // 最後一口吐氣開始＝花開
const gapOf = (si: number) => TL.segs.find((g) => g.type === "gap" && g.stage === si)!;
const half = BR.find((b) => b.stage === 1 && b.k === 19)!;
const halfT = half.t0 + half.in + half.hold;

// 光（連續值）：暖身早晨 0 → 第 2 關正午 1 → 第 2 關最後 2 分鐘轉黃昏 2 → Boss 前轉夜櫻 3
const todAt = (t: number) => {
  const g1 = gapOf(1), g2 = gapOf(2);
  if (t < g1.t0) return 0;
  if (t < g1.t1) return (t - g1.t0) / TL.gap;
  if (t < ST[1].t1 - 120) return 1;
  if (t < ST[1].t1) return 1 + (t - (ST[1].t1 - 120)) / 120;
  if (t < g2.t1) return 2 + (t - g2.t0) / TL.gap;
  return 3;
};

// 全片圓周花瓣（角度一直慢慢轉，模式切換不跳）
const FlowPetals: React.FC<{ f: number; t: number; mode: "in" | "out" | "hold" | "idle"; k: number }> = ({ f, t, mode, k }) => (
  <g>
    {Array.from({ length: 30 }, (_, i) => {
      const a = i * 0.97 + 0.3 + t * 0.04, far = 300 + (i % 5) * 70, near = far * 0.3;
      const d = mode === "in" ? far + (near - far) * k : mode === "hold" ? near : mode === "out" ? near + (far - near) * k : far;
      const x = C0.x + Math.cos(a) * d * 1.3 + Math.sin(f / 40 + i) * 8, y = C0.y + Math.sin(a) * d * 0.55 + (mode === "out" ? 110 * Math.sin(Math.PI * k) : 0) + Math.cos(f / 50 + i) * 6;
      return <g key={i} transform={`translate(${x},${y}) rotate(${f * 2 + i * 40})`}><Petal r={11 + (i % 3) * 4} /></g>;
    })}
  </g>
);

const LiveProgress: React.FC<{ t: number; count: number; night: boolean; names?: string[] }> = ({ t, count, night, names }) => {
  const W = 1060, X = 330, a = TL.intro, z = ST[ST.length - 1].t1, body = z - a;
  const colors = ["#ffb0cc", "#7fc4ff", "#ff8a4a", "#b9a6ff"];
  const p = Math.max(0, Math.min(1, (t - a) / body));
  const line = night ? "#fff" : INK;
  return (
    <div style={{ position: "absolute", top: 34, left: X, width: W }}>
      <div style={{ display: "flex", height: 18, borderRadius: 9, overflow: "hidden", border: `3px solid ${line}` }}>
        {ST.map((s, i) => { const s0 = i ? ST[i - 1].t1 : a; const done = Math.max(0, Math.min(1, (t - s0) / (s.t1 - s0)));
          return <div key={i} style={{ width: `${((s.t1 - s0) / body) * 100}%`, background: `linear-gradient(90deg, ${colors[i]} ${done * 100}%, rgba(255,255,255,.35) ${done * 100}%)`, borderRight: i < 3 ? `3px solid ${line}` : undefined }} />; })}
      </div>
      <div style={{ position: "absolute", top: -6, left: `calc(${p * 100}% - 15px)`, width: 30, height: 30, borderRadius: 15, background: "#fff", border: `4px solid ${PINK}` }} />
      <div style={{ position: "relative", height: 30, marginTop: 6 }}>
        {ST.slice(0, 3).map((s, i) => <div key={i} style={{ position: "absolute", left: (((i ? ST[i - 1].t1 : a) - a) / body) * W + 4, fontFamily: RND, fontWeight: 800, fontSize: 20, color: "#fff", whiteSpace: "nowrap", ...stroke(5) }}>{`${names ? names[i] : s.name} ${s.rule}`}</div>)}
      </div>
      <div style={{ position: "absolute", top: -10, left: W + 30, fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#fff", whiteSpace: "nowrap", ...stroke(7) }}>{mmss(t)} / 20:00 · 🌸 {count}</div>
      <div style={{ position: "absolute", top: -12, left: -300, fontFamily: RND, fontWeight: 900, fontSize: 44, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    </div>
  );
};

const fadeIO = (t: number, a: number, b: number, d = 0.6) => interpolate(t, [a, a + d, b - d, b], [0, 1, 1, 0], CL);

// 多語字串（en 是原版；es 12/04 加，下週測西語市場）
type HLLang = "en" | "es" | "zh";
const HS = {
  en: { hook: "Do you really want to calm down?", hookSub: "Most people leave in 30 seconds.", phone: "Phone face down. Just breathe with us.", phoneSub: "First, check: are your shoulders up near your ears?",
    names: ["WARM-UP", "LEVEL 2", "FINAL BOSS", "COOL DOWN"], IN: "IN", OUT: "OUT", HOLD: "HOLD", PAUSE: "PAUSE",
    sIn: "petals come close", sHold: "hold softly · don't squeeze", sPause: "soft pause", sOut: "blow them gently away",
    about11: "about 11 minutes", breaths: "breaths", dizzyGap: " · dizzy? skip the hold", half: "HALFWAY ✓", note: "Dizzy or tight? Skip the hold — just breathe out.",
    check: "Check your shoulders again.", checkSub: "Did anything change?", stayed: "You stayed. That was your answer.", brand: "Give yourself a minute. Breathe well. 🌸", comment: "Comment: what minute did you reach?", hookSize: 88, stayedSize: 84 },
  es: { hook: "¿De verdad quieres calmarte?", hookSub: "La mayoría se va en 30 segundos.", phone: "Teléfono boca abajo. Solo respira con nosotros.", phoneSub: "Primero: ¿tus hombros están cerca de tus orejas?",
    names: ["CALENTAMIENTO", "NIVEL 2", "JEFE FINAL", "VUELTA A LA CALMA"], IN: "INHALA", OUT: "EXHALA", HOLD: "RETÉN", PAUSE: "PAUSA",
    sIn: "los pétalos se acercan", sHold: "retén suave · sin apretar", sPause: "pausa suave", sOut: "sóplalos suavemente",
    about11: "unos 11 minutos", breaths: "respiraciones", dizzyGap: " · ¿mareo? salta la pausa", half: "¡MITAD! ✓", note: "¿Mareo o tensión? Salta la pausa — solo exhala.",
    check: "Siente tus hombros otra vez.", checkSub: "¿Cambió algo?", stayed: "Te quedaste. Esa fue tu respuesta.", brand: "Regálate un minuto. Respira bien. 🌸", comment: "Comenta: ¿a qué minuto llegaste?", hookSize: 88, stayedSize: 76 },
  zh: { hook: "你真的想靜下來嗎？", hookSub: "大部分人 30 秒就滑走了。", phone: "手機螢幕朝下，跟我們一起呼吸。", phoneSub: "先檢查：肩膀是不是快貼到耳朵了？",
    names: ["暖身", "第二關", "最後魔王", "收操"], IN: "吸", OUT: "吐", HOLD: "輕停", PAUSE: "輕停",
    sIn: "花瓣靠過來", sHold: "輕輕停住 · 不要用力憋", sPause: "輕輕停一下", sOut: "把花瓣輕輕吹走",
    about11: "約 11 分鐘", breaths: "口", dizzyGap: " · 頭暈就跳過停氣", half: "過一半了 ✓", note: "頭暈或胸口緊？跳過停氣，直接吐氣就好。",
    check: "再感覺一次肩膀。", checkSub: "有什麼不一樣嗎？", stayed: "你留下來了。這就是你的答案。", brand: "給自己一分鐘，好好呼吸。🌸", comment: "留言：你撐到第幾分鐘？", hookSize: 96, stayedSize: 84 },
};

export const HanamiLong: React.FC<{ lang?: HLLang; bare?: boolean }> = ({ lang = "en", bare = false }) => {  // bare＝封面用：只要畫面、不要字
  const L = HS[lang];
  const f = useCurrentFrame();
  const t = f / HL_FPS;
  // 現在這一口
  const b = BR.find((x) => t >= x.t0 && t < x.t0 + x.in + x.hold + x.out);
  let mode: "in" | "out" | "hold" | "idle" = "idle", w = 0, k = 0, remain = 0;
  if (b) {
    w = t - b.t0;
    if (w < b.in) { mode = "in"; k = ease(w / b.in); remain = Math.ceil(b.in - w - 0.001); }
    else if (w < b.in + b.hold) { mode = "hold"; k = 1; remain = Math.ceil(b.in + b.hold - w - 0.001); }
    else { mode = "out"; const wo = w - b.in - b.hold; k = ease(wo / b.out); remain = Math.ceil(b.out - wo - 0.001); }
  }
  const fill = mode === "in" ? 0.25 + 0.75 * k : mode === "hold" ? 1 : mode === "out" ? 1 - 0.75 * k : 0.28 + 0.04 * Math.sin(t * 1.2);
  const open = !(mode === "in" || mode === "hold");
  const count = BR.filter((x) => t >= x.t0 + x.in + x.hold + x.out).length;
  // 花苞：全片慢慢長大到 0.45，最後一口吐氣開花（2.5 秒展開）
  const bud = t < lastOut ? 0.05 + 0.4 * (t / lastOut) : Math.min(1, 0.5 + (t - lastOut) / 5);
  const tf = todAt(t), base = Math.floor(tf), mix = tf - base;
  const night = tf > 2.5;
  // 文字
  const stage = b ? ST[b.stage] : null;
  const early = b ? b.k < 6 : false;
  const label = mode === "in" ? L.IN : mode === "out" ? L.OUT : mode === "hold" ? (b!.stage === 2 ? L.HOLD : L.PAUSE) : "";
  const col = mode === "in" ? PINK : mode === "out" ? "#6a3fd8" : b && b.stage === 2 ? "#ff6a3a" : "#2f7fd6";
  const sub = !stage ? "" : early ? (mode === "in" ? L.sIn : mode === "hold" ? (b!.stage === 2 ? L.sHold : L.sPause) : L.sOut) : `${L.names[b!.stage]} · ${stage.rule}`;
  const gap = TL.segs.find((g) => g.type === "gap" && t >= g.t0 && t < g.t1);
  const gs = gap ? ST[gap.stage!] : null;
  const endA = interpolate(t, [TL.total - 2.5, TL.total], [0, 1], CL);
  return (
    <AbsoluteFill style={{ background: "#0e1a46" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <WideScene f={f} tod={base} bud={null} tf={tf} />
        {mix > 0.001 && base < 3 && <g opacity={mix}><WideScene f={f} tod={base + 1} bud={null} tf={tf} /></g>}
        <Bud k={bud} f={f} />
        <g transform="translate(730,980)"><SitMeditate fill={fill} f={f} scale={0.27} who="cuttle" open={open} /></g>
        <g transform="translate(1190,985)"><SitMeditate fill={fill} f={f} scale={0.27} who="reef" open={open} /></g>
        <g transform="translate(960,955)"><SitMeditate fill={fill} f={f} scale={0.4} open={open} /></g>
        {mode === "out" && k < 0.85 && <g transform="translate(1010,860)" opacity={Math.min(1, (1 - k) * 3)}>{[0, 1, 2].map((q) => <path key={q} d={`M0,${q * 12 - 12} q34,-5 68,${q * 9 - 9}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-f * 4} opacity={0.85} />)}</g>}
        <FlowPetals f={f} t={t} mode={mode} k={k} />
      </svg>
      {!bare && <>
      {t >= TL.intro - 1 && <div style={{ opacity: interpolate(t, [TL.intro - 1, TL.intro], [0, 1], CL) }}><LiveProgress t={Math.min(t, ST[3].t1)} count={count} night={night} names={L.names} /></div>}
      {/* 開場 ①挑戰 ②門檻 */}
      <div style={{ opacity: fadeIO(t, 0, 7.2, 0.4) }}><Big top={150} size={L.hookSize} main={L.hook} sub={L.hookSub} /></div>
      <div style={{ opacity: fadeIO(t, 7.2, TL.intro - 0.3) }}>
        <Big top={120} size={72} c="#6a3fd8" main={L.phone} sub={L.phoneSub} />
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, opacity: interpolate(t, [15.3, 16], [0, 1], CL) }}>
          {ST.slice(0, 3).map((s, i) => <div key={i} style={{ background: "rgba(255,255,255,.85)", border: `4px solid ${INK}`, borderRadius: 22, padding: "10px 26px", fontFamily: RND, fontWeight: 900, fontSize: 30, color: INK }}>{["5 min", "11 min", "3 min"][i]} · {L.names[i]} {s.rule}</div>)}
        </div>
      </div>
      {/* 呼吸提示 */}
      {b && <Big top={110} size={early ? 120 : 84} main={`${label} ${remain}`} c={col} sub={sub} />}
      {/* 關卡卡片 */}
      {gap && gs && <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", opacity: fadeIO(t, gap.t0, gap.t1, 0.5) }}>
        <div style={{ display: "inline-block", background: "rgba(255,255,255,.9)", border: `6px solid ${INK}`, borderRadius: 36, padding: "26px 70px" }}>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 90, color: gap.stage === 2 ? "#ff6a3a" : PINK, lineHeight: 1 }}>{L.names[gap.stage!]}</div>
          <div style={{ marginTop: 14, fontFamily: RND, fontWeight: 800, fontSize: 44, color: INK }}>{L.IN} {gs.in}{gs.hold ? ` · ${gap.stage === 2 ? L.HOLD : L.PAUSE} ${gs.hold}` : ""} · {L.OUT} {gs.out}</div>
          <div style={{ marginTop: 8, fontFamily: RND, fontWeight: 700, fontSize: 30, color: "#7a6a9a" }}>{gap.stage === 1 ? L.about11 : `${gs.n} ${L.breaths}`}{gap.stage === 2 ? L.dizzyGap : ""}</div>
        </div>
      </div>}
      {t >= halfT && t < halfT + 12 && <div style={{ position: "absolute", top: 120, right: 90, transform: "rotate(8deg)", opacity: fadeIO(t, halfT, halfT + 12), background: "#ffd84a", border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 22px", fontFamily: RND, fontWeight: 900, fontSize: 40, color: INK }}>{L.half}</div>}
      {b && b.stage === 2 && <Note text={L.note} />}
      {/* 片尾 ④發現 ⑤記憶點 */}
      <div style={{ opacity: fadeIO(t, OUT0 + 0.5, OUT0 + 7.3) }}><Big top={150} size={84} main={L.check} sub={L.checkSub} /></div>
      <div style={{ opacity: fadeIO(t, OUT0 + 7.3, TL.total - 0.5) }}>
        <Big top={110} size={L.stayedSize} main={L.stayed} />
        <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 44, color: "#fff", ...stroke(8, PINK), opacity: interpolate(t, [OUT0 + 11.3, OUT0 + 12], [0, 1], CL) }}>{L.brand}</div>
        <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", ...stroke(8, INK), opacity: interpolate(t, [OUT0 + 15.8, OUT0 + 16.5], [0, 1], CL) }}>{L.comment}</div>
      </div>
      </>}
      <AbsoluteFill style={{ background: "#000", opacity: endA }} />
    </AbsoluteFill>
  );
};
