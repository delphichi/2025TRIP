// FeelFul《CalmQuest》LV.5 滑板（Skate Park）概念圖：玩法照 LV.4 衝浪改——浪換成左邊的粉紫 U 型坡道（quarter pipe）。
// 吸氣＝坡道跟著長高，章魚往左滑上坡、沿路收星星，衝上坡頂平台；吐氣＝往右滑下坡回平地、吹泡泡，坡道慢慢變矮。
// SkateSheet＝兩格確認圖；SkatePark＝正式 53 秒（中／英，節奏同 LV.1～4）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, breath, CYCLE, DUR_S, FPS, IN, N, OUT, RND, SANS, sec, START, voTable } from "./FeelFul";

const INK = "#3b2466";
const C = "#8a4fd8";
const BASE = 1450; // 地面
const SPEED = 260;
const wrap = (x: number, w: number) => ((x % w) + w) % w;
const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;
export const rampH = (fill: number) => 0.08 + 0.62 * fill;
export const squash = (y: number, h: number) => BASE - (BASE - y) * h;

// 坡面曲線（原尺寸）：地面右邊 (980,1450) → 坡頂邊緣 (300,600)
const curve = (u: number) => {
  const p = [[980, 1450], [470, 1450], [300, 1080], [300, 600]];
  const a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3;
  return { x: a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], y: a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1] };
};
// 章魚路線（原尺寸）：fill 0＝坡腳右邊平地，0.9＝坡頂邊緣，1＝站上坡頂平台
export const rawSkate = (fill: number) => fill > 0.9 ? { x: 300 - 70 * ((fill - 0.9) / 0.1), y: 600 } : curve(0.12 + (fill / 0.9) * 0.88);
export const skatePoint = (fill: number) => {
  const h = rampH(fill);
  if (fill > 0.9) { const r = rawSkate(fill); return { x: r.x, y: squash(r.y, h), slope: 0 }; }
  const u = 0.12 + (fill / 0.9) * 0.88, p = curve(u), q = curve(Math.min(1, u + 0.01));
  const ang = (Math.atan2(squash(p.y, h) - squash(q.y, h), p.x - q.x) * 180) / Math.PI; // 坡面斜度
  return { x: p.x, y: squash(p.y, h), slope: Math.max(-78, Math.min(78, ang)) };
};

export const SkateScene: React.FC<{ t: number; f: number; swell: number }> = ({ t, f, swell }) => {
  const h = rampH(swell), sc = t * SPEED;
  // 坡面：從坡頂往下畫到坡腳
  const face = (() => { const pts = Array.from({ length: 41 }, (_, i) => curve(1 - i / 40)); return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L"); })();
  return (
    <g>
      <defs>
        <linearGradient id="skyK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="0.7" stopColor="#dff2ff" /><stop offset="1" stopColor="#ffe6f2" /></linearGradient>
        <linearGradient id="rampK" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#d9c8ff" /><stop offset="0.6" stopColor="#b79cf5" /><stop offset="1" stopColor="#9a7be8" /></linearGradient>
        <linearGradient id="groundK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e4f2" /><stop offset="1" stopColor="#cfc6e2" /></linearGradient>
        <radialGradient id="sunK"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.5" stopColor="#ffe98a" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe98a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#skyK)" />
      <circle cx={860} cy={470} r={170} fill="url(#sunK)" /><circle cx={860} cy={470} r={70} fill="#fff6c0" />
      {[[200, 330, 1], [700, 250, 0.8], [1250, 400, 0.9]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${wrap(x - sc * 0.05, 1500) - 200},${y}) scale(${k})`}>
          {[[-60, 10, 50], [0, -14, 66], [62, 8, 48], [10, 24, 54]].map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill="#ffffff" />)}
        </g>
      ))}
      {/* 遠景城市剪影（往左）*/}
      {Array.from({ length: 12 }, (_, i) => {
        const w = 90 + (i * 37) % 70, hh = 180 + (i * 89) % 240, x = wrap(i * 150 - sc * 0.15, 1800) - 200;
        return <g key={i}>
          <rect x={x} y={1150 - hh} width={w} height={hh + 300} rx={8} fill={i % 2 ? "#c9b8f0" : "#b6c8f2"} />
          {Array.from({ length: Math.floor(hh / 60) }, (_, j) => <rect key={j} x={x + 18} y={1150 - hh + 24 + j * 60} width={w - 36} height={18} rx={4} fill="#ffffff" opacity={0.55} />)}
        </g>;
      })}
      {/* 中景樹（往左）*/}
      {Array.from({ length: 6 }, (_, i) => {
        const x = wrap(i * 260 + 80 - sc * 0.45, 1560) - 120;
        return <g key={i} transform={`translate(${x},1300)`}>
          <rect x={-10} y={0} width={20} height={150} fill="#9a6b44" />
          <circle cy={-30} r={70} fill="#6fcf8a" /><circle cx={-40} cy={10} r={50} fill="#5bbf78" /><circle cx={40} cy={6} r={52} fill="#7fd99a" />
        </g>;
      })}
      {/* 地面（不跟著縮放）＋伸縮縫往左 */}
      <rect y={BASE} width={1080} height={1920 - BASE} fill="url(#groundK)" />
      <path d={`M0,${BASE} L1080,${BASE}`} stroke="#ffffff" strokeWidth={6} opacity={0.8} />
      {Array.from({ length: 6 }, (_, i) => { const x = wrap(i * 240 - sc * 1.0, 1440) - 180; return <path key={i} d={`M${x},${BASE + 10} L${x - 140},1920`} stroke="#bdb2d6" strokeWidth={5} />; })}
      {/* 交通錐（往左）*/}
      {[0, 1].map((i) => { const x = wrap(820 + i * 700 - sc * 1.0, 1400) - 160; return <g key={i} transform={`translate(${x},${BASE + 60})`}>
        <path d="M-34,40 L-12,-50 L12,-50 L34,40 Z" fill="#ff8a5c" stroke={INK} strokeWidth={5} /><rect x={-24} y={-14} width={48} height={14} fill="#fff" /><rect x={-46} y={36} width={92} height={14} rx={5} fill="#ff8a5c" stroke={INK} strokeWidth={5} />
      </g>; })}
      {/* U 型坡道：只壓扁高度，底部貼地 */}
      <g transform={`translate(0,${BASE}) scale(1,${h}) translate(0,${-BASE})`}>
        <path d={`M-80,1460 L-80,600 L300,600 L${face} L1000,1460 Z`} fill="url(#rampK)" stroke={INK} strokeWidth={7} vectorEffect="non-scaling-stroke" />
        {/* 夾板接縫 */}
        {[0.3, 0.55, 0.78].map((u, i) => { const p = curve(u); return <path key={i} d={`M${p.x},${p.y} L${p.x - 400},${p.y}`} stroke="#ffffff" strokeWidth={4} vectorEffect="non-scaling-stroke" opacity={0.35} />; })}
        {/* 側面支架 */}
        {[40, 160].map((x) => <path key={x} d={`M${x},620 L${x},1450`} stroke="#7d5fd0" strokeWidth={10} vectorEffect="non-scaling-stroke" opacity={0.5} />)}
        <path d="M-80,600 L300,600" stroke="#6a4cc0" strokeWidth={16} vectorEffect="non-scaling-stroke" />
      </g>
      {/* 坡頂金屬邊（coping，不壓扁形狀）＋塗鴉 */}
      <circle cx={300} cy={squash(600, h)} r={10 + 6 * h} fill="#d7dbe6" stroke={INK} strokeWidth={5} />
      <text x={110} y={squash(1100, h) + 10} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={40 * Math.max(0.5, h + 0.2)} fill="#ffffff" opacity={0.85} transform={`rotate(-8,110,${squash(1100, h)})`}>FeelFul</text>
    </g>
  );
};

// 章魚踩滑板（側面），板子沿坡面斜
export const SkateOcto: React.FC<{ fill: number; phase: string; f: number; slope: number }> = ({ fill, phase, f, slope }) => {
  const calm = phase === "out";
  const spin = f * 14;
  return (
    <g transform={`rotate(${slope}) translate(0,-62)`}>
      {/* 原點＝輪子著地點（往上移 62，讓輪子剛好貼坡面）*/}
      {/* 吐氣：嘴巴吹泡泡往後上飄 */}
      {calm && Array.from({ length: 8 }, (_, i) => {
        const p = (f / 34 + i / 8) % 1, r = 10 + 26 * Math.min(1, p * 2);
        return <g key={i} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5} transform={`rotate(${-slope})`}>
          <circle cx={-60 - p * 260} cy={-120 - p * 200 + Math.sin(f / 9 + i) * 16} r={r} fill="#fff" fillOpacity={0.3} stroke="#ffffff" strokeWidth={5} />
          <circle cx={-60 - p * 260 - r * 0.35} cy={-120 - p * 200 + Math.sin(f / 9 + i) * 16 - r * 0.35} r={r * 0.22} fill="#fff" />
        </g>;
      })}
      {/* 速度線 */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${-150 - i * 20},${-20 - i * 26} l-${70 + i * 20},0`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />)}
      {/* 滑板：板身＋前後翹板＋輪子 */}
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 110},40)`}>
        <rect x={-16} y={-20} width={32} height={14} rx={4} fill="#9aa0b8" stroke={INK} strokeWidth={4} />
        <circle r={22} fill="#ffd84a" stroke={INK} strokeWidth={5} />
        <path d={`M0,0 L${Math.cos((spin * Math.PI) / 180) * 14},${Math.sin((spin * Math.PI) / 180) * 14}`} stroke={INK} strokeWidth={4} />
        <circle r={6} fill={INK} />
      </g>)}
      <path d="M-178,-6 Q-196,-30 -168,-34 L-150,-14 L150,-14 L168,-34 Q196,-30 178,-6 Q170,12 150,12 L-150,12 Q-170,12 -178,-6 Z" fill="#ff7eb6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-140,-2 L140,-2" stroke="#ffffff" strokeWidth={6} strokeDasharray="22 16" opacity={0.8} />
      {/* 章魚（觸手踩在板上）*/}
      <g transform={`rotate(${-slope * 0.6}) translate(0,-160) scale(0.46)`}><OctoV2 fill={fill} phase={phase} f={f} /></g>
    </g>
  );
};

// 確認用：吸氣／吐氣兩格並排
export const SkateSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { fill: 0.5, phase: "in", label: "吸氣：坡道長高，滑上坡收星星", big: "吸 2", en: "INHALE" },
    { fill: 0.12, phase: "out", label: "吐氣：滑下坡回平地，吹泡泡", big: "吐 4", en: "EXHALE" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const pt = skatePoint(p.fill);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <SkateScene t={2} f={f} swell={p.fill} />
              {p.phase === "in" && [0.66, 0.8, 0.94].map((ff, k) => {
                const s = rawSkate(ff), y = squash(s.y, rampH(p.fill)) - 100;
                return <g key={k} transform={`translate(${s.x + 70},${y}) rotate(${f * 2 + k * 30})`}><path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" /></g>;
              })}
              <g transform={`translate(${pt.x},${pt.y})`}><SkateOcto fill={p.fill} phase={p.phase} f={f} slope={pt.slope} /></g>
            </svg>
            <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
            <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.5 Skate Park</div>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版 53 秒 ──
const RINGS = Array.from({ length: N }, (_, i) => START + i * CYCLE + IN);
const STARS = Array.from({ length: N }, (_, i) => Array.from({ length: 6 }, (__, j) => START + i * CYCLE + 0.45 + j * 0.6)).flat();
const EN_VO = voTable(["Breathe and roll.", 0],
  [["Breathe in, and roll up the ramp.", 0], ["Breathe in. Grab the stars.", 0], ["Gently in.", 0], ["Rise softly.", 0], ["One last ride. Breathe in.", 0]],
  [["Breathe out slowly. Roll back down.", 0], ["Breathe out. Easy and smooth.", 0], ["And out. Nice and slow.", 0], ["Let it all go.", 0], ["And all the way out.", 0]],
  ["Five smooth rides. Well done.", 0]);
// 實測秒數（scripts/feelful_skate_vo.sh 印出來後填回）
const EN_DUR: Record<string, number> = { hook: 1.13, in1: 1.96, out1: 2.7, in2: 2.27, out2: 2.37, in3: 1.13, out3: 2.33, in4: 1.22, out4: 1.06, in5: 2.3, out5: 1.14, end: 2.38 };
const fillAt = (t: number) => breath(Math.max(0, Math.min(DUR_S - 0.01, t))).fill;

export const SkatePark: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const b = breath(t);
  const r = skatePoint(b.fill);
  const remain = b.phase === "in" ? Math.ceil(IN - b.k * IN - 0.001) : b.phase === "out" ? Math.ceil(OUT - b.k * OUT - 0.001) : 0;
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, START - 0.2, START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [DUR_S - 4, DUR_S - 3.4, DUR_S - 0.4, DUR_S], [0, 1, 1, 0], clamp);
  const score = STARS.filter((c) => c <= t).length * 10 + RINGS.filter((x) => x <= t).length * 50;
  const lastRing = RINGS.filter((x) => x <= t + 0.05).pop();
  const burst = lastRing !== undefined ? interpolate(t, [lastRing - 0.05, lastRing + 0.7], [1, 0], clamp) : 0;
  const vo = EN_VO.map((v) => ({ ...v, dur: EN_DUR[v.id] }));
  return (
    <AbsoluteFill style={{ background: "#8fd3ff", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <SkateScene t={t} f={f} swell={b.fill} />
        {/* 星星長在坡面上章魚等一下會經過的位置，跟著坡道一起升起 */}
        {STARS.map((c, i) => {
          const raw = rawSkate(fillAt(c)), x = raw.x + 50, y = squash(raw.y, rampH(b.fill)) - 100;
          const show = interpolate(t, [c - 2.8, c - 2.2], [0, 1], clamp);
          const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
          if (pop <= 0 || show <= 0) return null;
          return (
            <g key={i} transform={`translate(${got ? r.x : x},${y - (got ? (1 - pop) * 80 : 0)}) rotate(${f * 2 + i * 30}) scale(${(got ? 1 + (1 - pop) * 0.8 : 1) * (0.4 + 0.6 * show)})`} opacity={pop * show}>
              <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
            </g>
          );
        })}
        {burst > 0 && <g transform={`translate(${r.x},${r.y - 160})`} opacity={burst}>
          <circle r={90 + 160 * (1 - burst)} fill="none" stroke="#fff6c8" strokeWidth={12} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={star(16)} fill="#fff6c8" transform={`rotate(${k * 45}) translate(${120 + 120 * (1 - burst)},0)`} />)}
        </g>}
        <g transform={`translate(${r.x},${r.y})`}><SkateOcto fill={b.fill} phase={b.phase} f={f} slope={r.slope} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.5 Skate Park</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
        </div>
      </div>
      {b.phase !== "ready" && endMsg < 0.05 && <BigText c={C} top={330} k={pulse}
        zh={`${b.phase === "in" ? (en ? "IN" : "吸") : en ? "OUT" : "吐"} ${remain}`}
        en={en ? (b.phase === "in" ? "BREATHE IN" : "BREATHE OUT") : b.phase === "in" ? "INHALE" : "EXHALE"} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 72 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Breathe<br />and roll</> : <>跟著呼吸<br />一起溜滑板</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Five smooth rides.<br />Well done 🛹</> : <>五次都滑上去了<br />做得很好 🛹</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.35} />
      <Audio src={staticFile("feelful/skate/roll.wav")} volume={0.25} />
      {Array.from({ length: N }, (_, i) => (
        <React.Fragment key={i}>
          <Sequence from={sec(START + i * CYCLE)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.45} /></Sequence>
          <Sequence from={sec(START + i * CYCLE + IN)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/skate/zh/hook.wav")} volume={0.9} />
        <Sequence from={sec(START + 0.1)}><Audio src={staticFile("feelful/skate/zh/in.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(START + IN + 0.2)}><Audio src={staticFile("feelful/skate/zh/out.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(DUR_S - 3.6)}><Audio src={staticFile("feelful/skate/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && vo.map((v) => <Sequence key={v.id} from={sec(v.at)}><Audio src={staticFile(`feelful/skate/en/${v.id}.wav`)} volume={1} /></Sequence>)}
      {en && vo.filter((v) => v.sub).map((v) => {
        const o = interpolate(t, [v.at - 0.1, v.at + 0.1, v.at + v.dur + 0.5, v.at + v.dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && (
          <div key={"sub" + v.id} style={{ position: "absolute", left: 36, right: 120, top: 1560, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff", textAlign: "center", background: "rgba(59,36,102,.66)", borderRadius: 30, padding: "14px 30px", whiteSpace: "pre-line" }}>{v.text.replace(/\. (?=\S)/g, ".\n")}</div>
          </div>
        );
      })}
      {RINGS.map((x, i) => <Sequence key={"rs" + i} from={sec(x)}><Audio src={staticFile("feelful/ring.wav")} volume={0.45} /></Sequence>)}
      {STARS.map((c, i) => <Sequence key={"cs" + i} from={sec(c)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
