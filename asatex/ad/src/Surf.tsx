// FeelFul《CalmQuest》LV.4 衝浪（Surf Wave）側面版：熱帶海＋從後方捲過來的大浪，章魚站在衝浪板上，整體往右前進。
// 吸氣＝往左、浪越長越高、沿浪面衝上浪尖頂端，星星從右邊迎面飛來；吐氣＝往右滑回平靜海面、吹泡泡，左邊的浪越來越平。
// 雲／小島／海面浪紋往左捲＝一直往前衝浪；大浪跟著章魚一起推進。
// （俯視版概念圖 v2 用戶說沒有衝浪感，封存在 SurfTopDown.tsx。）
// SurfSheet＝兩格確認圖；SurfTest＝10 秒試片（吸 4＋吐 6 一輪）；SurfWave＝正式 53 秒（中／英）。
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, breath, CYCLE, DUR_S, FPS, IN, N, OUT, RND, SANS, sec, START, voTable } from "./FeelFul";

const INK = "#3b2466";
const C = "#0f8fb5";
const SPEED = 260;
const wrap = (x: number, w: number) => ((x % w) + w) % w;
const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

// 浪面：fill=0 低（浪腳）、1 高（浪管下方）；回傳章魚在浪面上的位置與板子斜度
// 浪只壓扁「高度」：底部固定在海平面 BASE，吸氣往上長、吐氣壓平（用戶：往左吸氣浪越來越大衝到上尖，往右吐氣左邊的浪越來越平）
const BASE = 1450;
export const waveH = (fill: number) => 0.06 + 0.64 * fill; // 最高 0.70：浪尖頂端不碰到上方大字
export const squash = (y: number, h: number) => BASE - (BASE - y) * h;
// 章魚路線（浪原尺寸座標）：右下平靜海面 → 沿浪面 → 左上浪尖頂端；再套上同一個壓扁
export const rawPath = (fill: number) => {
  const u = fill, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  return { x: a * 790 + b * 470 + c * 350, y: a * 1340 + b * 1150 + c * 596 };
};
export const facePoint = (fill: number) => {
  const r = rawPath(fill);
  return { x: r.x, y: squash(r.y, waveH(fill)), slope: 4 + 110 * fill * (1 - fill) }; // 平靜海面／浪尖頂端板子近乎水平，半山腰最斜
};

export const Scene: React.FC<{ t: number; f: number; swell: number }> = ({ t, f, swell }) => {
  const h = waveH(swell);
  const sc = t * SPEED;
  return (
    <g>
      <defs>
        <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5cc8f2" /><stop offset="1" stopColor="#c6f2ff" /></linearGradient>
        <linearGradient id="seaS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#36c2df" /><stop offset="1" stopColor="#0b6f9e" /></linearGradient>
        <linearGradient id="waveS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0a7aa8" /><stop offset="0.45" stopColor="#1fb3cf" /><stop offset="1" stopColor="#7fe3e8" /></linearGradient>
        <linearGradient id="nearSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2bbad6" /><stop offset="1" stopColor="#0e86b2" /></linearGradient>
        <radialGradient id="sunS"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.5" stopColor="#ffe98a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe98a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#skyS)" />
      <circle cx={840} cy={460} r={190} fill="url(#sunS)" />
      <circle cx={840} cy={460} r={78} fill="#fff6c0" />
      {/* 雲（慢慢往左）*/}
      {[[180, 330, 1], [620, 250, 0.8], [960, 680, 0.7], [1300, 420, 0.9]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${wrap(x - sc * 0.06, 1500) - 200},${y}) scale(${k})`}>
          {[[-60, 10, 50], [0, -14, 66], [62, 8, 48], [10, 24, 54]].map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill="#ffffff" />)}
        </g>
      ))}
      {/* 遠方小島＋椰子樹（往左）*/}
      {(() => {
        const ix = wrap(820 - sc * 0.18, 1700) - 300;
        return (
          <g transform={`translate(${ix},0)`}>
            <path d="M-100,900 Q0,800 110,820 Q190,830 260,900 Z" fill="#3fae7a" />
            {[[20, 812, -8], [85, 822, 10]].map(([x, y, a], i) => (
              <g key={i} transform={`translate(${x},${y}) rotate(${a + Math.sin(f / 20 + i) * 2})`}>
                <path d="M0,0 Q6,-60 0,-120" stroke="#7a5230" strokeWidth={10} fill="none" />
                {[-60, -20, 20, 60, 100].map((r, j) => <path key={j} d={`M0,-120 q${Math.cos((r * Math.PI) / 180) * 40},${-30} ${Math.cos((r * Math.PI) / 180) * 80},${Math.sin((r * Math.PI) / 180) * 30}`} stroke="#2f8f5b" strokeWidth={14} fill="none" strokeLinecap="round" />)}
              </g>
            ))}
          </g>
        );
      })()}
      {/* 遠景海＋浪紋（往左）*/}
      <rect y={890} width={1080} height={1030} fill="url(#seaS)" />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${wrap((i * 211) - sc * (0.4 + (i % 3) * 0.15), 1240) - 80},${930 + (i * 53) % 260} l46,0`} stroke="#e8fbff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}
      {/* 大浪：浪頂往右捲（浪管），只壓扁高度；跟著章魚一起推進 */}
      <g transform={`translate(0,${BASE}) scale(1,${h}) translate(0,${-BASE})`}>
        <path d="M-80,1700 L-80,1000 C40,820 170,640 340,600 C480,568 600,610 650,700 C680,756 668,812 626,830 C596,842 572,826 574,800 C578,776 604,770 612,784 C560,800 500,850 480,930 C470,1010 520,1120 640,1230 C760,1330 920,1390 1160,1420 L1160,1700 Z"
          fill="url(#waveS)" stroke="#075b82" strokeWidth={6} vectorEffect="non-scaling-stroke" />
        {/* 浪面亮紋（往左流＝浪在往前推）*/}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${470 + i * 34},${960 + i * 70} C${540 + i * 40},${1100 + i * 60} ${700 + i * 40},${1240 + i * 40} ${980 + i * 30},${1330 + i * 26}`} stroke="#bff6f8" strokeWidth={6} vectorEffect="non-scaling-stroke" fill="none" opacity={0.35 - i * 0.06} strokeLinecap="round" strokeDasharray="120 80" strokeDashoffset={sc * 0.8} />)}
        {/* 浪頂白浪花帶 */}
        <path d="M120,760 C200,670 290,618 360,606 C470,588 590,630 640,712 C660,748 662,790 640,814" stroke="#ffffff" strokeWidth={10 + 24 * h} vectorEffect="non-scaling-stroke" fill="none" strokeLinecap="round" />
        {/* 浪管裡的深色 */}
        <path d="M612,784 C560,800 520,840 506,900 C540,860 580,836 626,830 Z" fill="#055a80" opacity={0.6} />
      </g>
      {/* 浪花圓點與水花（不壓扁形狀，只跟著位置走）*/}
      {Array.from({ length: 16 }, (_, i) => {
        const k = i / 15, x = 140 + k * 500 + Math.sin(f / 5 + i) * 7, y = 760 - Math.sin(k * Math.PI * 0.95) * 170 + (k > 0.8 ? (k - 0.8) * 300 : 0);
        return <circle key={i} cx={x} cy={squash(y - 14 + Math.cos(f / 6 + i * 2) * 4, h)} r={(10 + (i % 3) * 6 + 3 * Math.sin(f / 8 + i)) * (0.35 + 0.65 * h)} fill="#ffffff" />;
      })}
      {h > 0.3 && Array.from({ length: 8 }, (_, i) => {
        const p = (f / 22 + i / 8) % 1;
        return <circle key={i} cx={650 + p * 120} cy={squash(760 - p * 60 + p * p * 160, h)} r={(7 * (1 - p) + 3) * h} fill="#ffffff" opacity={1 - p} />;
      })}
      {/* 前景海面（海平面以下，不跟著壓扁）*/}
      <rect y={BASE} width={1080} height={1920 - BASE} fill="url(#nearSea)" />
      <path d={`M0,${BASE} L1080,${BASE}`} stroke="#c9f6fb" strokeWidth={6} opacity={0.6} />
      {/* 前景小浪（往左）*/}
      {[0, 1, 2, 3, 4].map((i) => {
        const off = wrap(i * 300 - sc * 1.1, 1500) - 200;
        return <path key={i} d={`M${off},${1560 + (i % 3) * 110} q60,-40 120,0 q60,40 120,0`} stroke="#d8fbff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />;
      })}
    </g>
  );
};

// 章魚＋衝浪板（板子沿浪面斜，章魚站在上面）
export const SurfOcto: React.FC<{ fill: number; phase: string; f: number; slope: number }> = ({ fill, phase, f, slope }) => {
  const calm = phase === "out";
  return (
    <g transform={`rotate(${slope})`}>
      {/* 板尾浪花＋泡泡（吐氣時明顯）*/}
      {Array.from({ length: calm ? 12 : 5 }, (_, i) => {
        const p = (f / 30 + i / (calm ? 12 : 5)) % 1;
        return <circle key={i} cx={-190 - p * 260} cy={10 - p * 120 + Math.sin(i * 2) * 20} r={(calm ? 26 : 14) * (1 - p) + 6} fill="#fff" fillOpacity={calm ? 0.35 : 0.8} stroke="#fff" strokeWidth={calm ? 5 : 0} opacity={1 - p} />;
      })}
      <path d="M-200,20 Q-120,-40 0,-30 Q-120,-10 -200,20 Z" fill="#ffffff" opacity={0.8} />
      {/* 衝浪板 */}
      <ellipse cx={0} cy={8} rx={200} ry={30} fill="#ffd84a" stroke={INK} strokeWidth={7} />
      <path d="M-170,4 Q0,-6 172,4" stroke="#ff7eb6" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d="M-120,30 l-30,26 l50,-8 Z" fill="#ff7eb6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* 章魚（觸手踩在板上）*/}
      <g transform={`rotate(${-slope * 0.6}) translate(0,-150) scale(0.46)`}><OctoV2 fill={fill} phase={phase} f={f} /></g>
    </g>
  );
};

// 確認用：吸氣／吐氣兩格並排
export const SurfSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { fill: 0.95, phase: "in", label: "吸氣：衝上浪頂，收星星", big: "吸 2", en: "INHALE" },
    { fill: 0.15, phase: "out", label: "吐氣：順著浪滑下來，吹泡泡", big: "吐 4", en: "EXHALE" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const pt = facePoint(p.fill);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <Scene t={0} f={f} swell={p.fill} />
              <g transform={`translate(${pt.x},${pt.y})`}><SurfOcto fill={p.fill} phase={p.phase} f={f} slope={pt.slope} /></g>
            </svg>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 10 秒試片：吸 4 秒＋吐 6 秒一輪 ──
const T_IN = 4, T_OUT = 6;
export const SURF_TEST_DUR = (T_IN + T_OUT) * 30;
const inOut = Easing.inOut(Easing.sin);
const tb = (t: number) => t < T_IN
  ? { phase: "in" as const, k: t / T_IN, fill: inOut(t / T_IN) }
  : { phase: "out" as const, k: Math.min(1, (t - T_IN) / T_OUT), fill: 1 - inOut(Math.min(1, (t - T_IN) / T_OUT)) };
// 章魚在時間 t 的畫面位置（含浪隆起）
const riderAt = (t: number) => facePoint(tb(Math.max(0, Math.min(T_IN + T_OUT, t))).fill);
const T_STARS = Array.from({ length: 6 }, (_, j) => 0.45 + j * 0.6);

export const SurfTest: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / 30;
  const b = tb(t);
  const r = riderAt(t);
  const remain = b.phase === "in" ? Math.ceil(T_IN - b.k * T_IN - 0.001) : Math.ceil(T_OUT - b.k * T_OUT - 0.001);
  const pulse = spring({ frame: f % 30, fps, config: { damping: 12 } });
  const burst = interpolate(t, [T_IN - 0.05, T_IN + 0.7], [1, 0], clamp) * (t >= T_IN - 0.05 ? 1 : 0);
  const score = T_STARS.filter((c) => c <= t).length * 10 + (t >= T_IN ? 50 : 0);
  return (
    <AbsoluteFill style={{ background: "#5cc8f2", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Scene t={t} f={f} swell={b.fill} />
        {/* 星星：長在浪面上章魚「等一下會經過」的位置，跟著浪一起往上長出來（用戶：星星跟著浪往上出現）*/}
        {T_STARS.map((c, i) => {
          const raw = rawPath(tb(c).fill), x = raw.x + 40, y = squash(raw.y, waveH(b.fill)) - 70;
          const show = interpolate(t, [c - 2.8, c - 2.2], [0, 1], clamp);
          const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
          if (pop <= 0 || show <= 0) return null;
          return (
            <g key={i} transform={`translate(${got ? r.x : x},${y - (got ? (1 - pop) * 80 : 0)}) rotate(${f * 2 + i * 30}) scale(${(got ? 1 + (1 - pop) * 0.8 : 1) * (0.4 + 0.6 * show)})`} opacity={pop * show}>
              <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
            </g>
          );
        })}
        {/* 衝到浪尖頂端：閃光 */}
        {burst > 0 && <g transform={`translate(${r.x + 40},${r.y - 120})`} opacity={burst}>
          <circle r={90 + 160 * (1 - burst)} fill="none" stroke="#fff6c8" strokeWidth={12} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={star(16)} fill="#fff6c8" transform={`rotate(${k * 45}) translate(${120 + 120 * (1 - burst)},0)`} />)}
        </g>}
        <g transform={`translate(${r.x},${r.y + Math.sin(f / 8) * 4})`}><SurfOcto fill={b.fill} phase={b.phase} f={f} slope={r.slope} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4, WebkitTextStroke: "5px #075b82", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.4 Surf Wave</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
        </div>
      </div>
      <BigText zh={`${b.phase === "in" ? "吸" : "吐"} ${remain}`} en={b.phase === "in" ? "INHALE" : "EXHALE"} top={330} k={pulse} c={C} />
      <Audio src={staticFile("feelful/surf/ocean10.wav")} volume={0.6} />
      <Audio src={staticFile("feelful/inhale.wav")} volume={0.45} />
      <Sequence from={T_IN * 30}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
      <Sequence from={3}><Audio src={staticFile("feelful/in.wav")} volume={0.9} /></Sequence>
      <Sequence from={T_IN * 30 + 6}><Audio src={staticFile("feelful/out.wav")} volume={0.9} /></Sequence>
      <Sequence from={T_IN * 30}><Audio src={staticFile("feelful/ring.wav")} volume={0.45} /></Sequence>
      {T_STARS.map((c, i) => <Sequence key={i} from={Math.round(c * 30)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};

// ── 正式版 53 秒：開場 3 秒＋5 輪（節奏同 LV.1～3）──
const RINGS = Array.from({ length: N }, (_, i) => START + i * CYCLE + IN);
const STARS = Array.from({ length: N }, (_, i) => Array.from({ length: 6 }, (__, j) => START + i * CYCLE + 0.45 + j * 0.6)).flat();
const EN_VO = voTable(["Breathe with the wave.", 0],
  [["Breathe in, and ride up the wave.", 0], ["Breathe in. Catch the stars.", 0], ["Gently in.", 0], ["Rise softly.", 0], ["One last wave. Breathe in.", 0]],
  [["Breathe out slowly. Let the wave settle.", 0], ["Breathe out. Glide back down.", 0], ["And out. Feel the calm sea.", 0], ["Let it all go.", 0], ["And all the way out.", 0]],
  ["Five waves ridden. Well done.", 0]);
// 實測秒數（scripts/feelful_surf_vo.sh 印出來後填回）
const EN_DUR: Record<string, number> = { hook: 1.27, in1: 2.22, out1: 2.88, in2: 2.09, out2: 2.44, in3: 0.87, out3: 2.4, in4: 1.09, out4: 0.91, in5: 2.33, out5: 1.13, end: 2.89 };
const fillAt = (t: number) => breath(Math.max(0, Math.min(DUR_S - 0.01, t))).fill;

export const SurfWave: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const b = breath(t);
  const r = facePoint(b.fill);
  const remain = b.phase === "in" ? Math.ceil(IN - b.k * IN - 0.001) : b.phase === "out" ? Math.ceil(OUT - b.k * OUT - 0.001) : 0;
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, START - 0.2, START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [DUR_S - 4, DUR_S - 3.4, DUR_S - 0.4, DUR_S], [0, 1, 1, 0], clamp);
  const score = STARS.filter((c) => c <= t).length * 10 + RINGS.filter((x) => x <= t).length * 50;
  const lastRing = RINGS.filter((x) => x <= t + 0.05).pop();
  const burst = lastRing !== undefined ? interpolate(t, [lastRing - 0.05, lastRing + 0.7], [1, 0], clamp) : 0;
  const vo = EN_VO.map((v) => ({ ...v, dur: EN_DUR[v.id] }));
  return (
    <AbsoluteFill style={{ background: "#5cc8f2", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Scene t={t} f={f} swell={b.fill} />
        {/* 星星長在浪面上章魚等一下會經過的位置，跟著浪一起升起 */}
        {STARS.map((c, i) => {
          const raw = rawPath(fillAt(c)), x = raw.x + 40, y = squash(raw.y, waveH(b.fill)) - 70;
          const show = interpolate(t, [c - 2.8, c - 2.2], [0, 1], clamp);
          const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
          if (pop <= 0 || show <= 0) return null;
          return (
            <g key={i} transform={`translate(${got ? r.x : x},${y - (got ? (1 - pop) * 80 : 0)}) rotate(${f * 2 + i * 30}) scale(${(got ? 1 + (1 - pop) * 0.8 : 1) * (0.4 + 0.6 * show)})`} opacity={pop * show}>
              <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
            </g>
          );
        })}
        {burst > 0 && <g transform={`translate(${r.x + 40},${r.y - 120})`} opacity={burst}>
          <circle r={90 + 160 * (1 - burst)} fill="none" stroke="#fff6c8" strokeWidth={12} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={star(16)} fill="#fff6c8" transform={`rotate(${k * 45}) translate(${120 + 120 * (1 - burst)},0)`} />)}
        </g>}
        <g transform={`translate(${r.x},${r.y + Math.sin(f / 8) * 4})`}><SurfOcto fill={b.fill} phase={b.phase} f={f} slope={r.slope} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4, WebkitTextStroke: "5px #075b82", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.4 Surf Wave</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
        </div>
      </div>
      {b.phase !== "ready" && endMsg < 0.05 && <BigText c={C} top={330} k={pulse}
        zh={`${b.phase === "in" ? (en ? "IN" : "吸") : en ? "OUT" : "吐"} ${remain}`}
        en={en ? (b.phase === "in" ? "BREATHE IN" : "BREATHE OUT") : b.phase === "in" ? "INHALE" : "EXHALE"} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Breathe<br />with the wave</> : <>跟著海浪<br />一起呼吸</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Five waves ridden.<br />Well done 🌊</> : <>五個海浪都衝完了<br />做得很好 🌊</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.35} />
      <Audio src={staticFile("feelful/surf/ocean.wav")} volume={0.3} />
      {Array.from({ length: N }, (_, i) => (
        <React.Fragment key={i}>
          <Sequence from={sec(START + i * CYCLE)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.45} /></Sequence>
          <Sequence from={sec(START + i * CYCLE + IN)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/surf/zh/hook.wav")} volume={0.9} />
        <Sequence from={sec(START + 0.1)}><Audio src={staticFile("feelful/surf/zh/in.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(START + IN + 0.2)}><Audio src={staticFile("feelful/surf/zh/out.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(DUR_S - 3.6)}><Audio src={staticFile("feelful/surf/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && vo.map((v) => <Sequence key={v.id} from={sec(v.at)}><Audio src={staticFile(`feelful/surf/en/${v.id}.wav`)} volume={1} /></Sequence>)}
      {en && vo.filter((v) => v.sub).map((v) => {
        const o = interpolate(t, [v.at - 0.1, v.at + 0.1, v.at + v.dur + 0.5, v.at + v.dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && (
          <div key={"sub" + v.id} style={{ position: "absolute", left: 36, right: 120, top: 1420, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff", textAlign: "center", background: "rgba(5,70,105,.66)", borderRadius: 30, padding: "14px 30px", whiteSpace: "pre-line" }}>{v.text.replace(/\. (?=\S)/g, ".\n")}</div>
          </div>
        );
      })}
      {RINGS.map((x, i) => <Sequence key={"rs" + i} from={sec(x)}><Audio src={staticFile("feelful/ring.wav")} volume={0.45} /></Sequence>)}
      {STARS.map((c, i) => <Sequence key={"cs" + i} from={sec(c)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
