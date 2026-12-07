// FeelFul《CalmQuest》LV.9 雨中舞蹈（Rain Dance）概念圖：傍晚下雨的公園，章魚撐小傘跳舞。
// 用戶指定呼吸：快 10 次 → 慢 5 次 → 快 10 次 → 閉氣 30 秒，後改為 快 5／慢 2／快 5／閉氣 20（提神型，類似 Wim Hof；我加：閉氣前先吸飽、最後 3 秒恢復呼吸、安全提醒）。
// 快呼吸＝每下小跳一步踩水花；慢呼吸＝撐傘慢慢轉圈搖擺；閉氣＝定格在舞姿（角色不動，雨照下），大字倒數 30。
// RainSheet＝三格確認圖；RainDance＝正式約 62 秒（中／英）。聲音 scripts/rain_sounds.py、配音 scripts/feelful_rain_vo.sh。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#3b2466";
const C = "#4f7cff";
export const GROUND = 1420;

export const RainScene: React.FC<{ f: number; still?: boolean }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3d4f8a" /><stop offset="0.6" stopColor="#7a86c2" /><stop offset="1" stopColor="#b9a8d6" /></linearGradient>
      <linearGradient id="groundR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6c7aa8" /><stop offset="1" stopColor="#4a5687" /></linearGradient>
      <radialGradient id="lampR"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#skyR)" />
    {/* 雲 */}
    {[[160, 260, 1.2], [620, 200, 1], [980, 300, 1.1]].map(([x, y, k], i) => (
      <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 12},${y}) scale(${k})`}>
        {[[-80, 10, 70], [0, -20, 90], [86, 8, 66], [20, 30, 74]].map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill="#5a6aa6" />)}
      </g>
    ))}
    {/* 遠景樹＋路燈 */}
    {[[90, 1180], [300, 1210], [820, 1200], [1010, 1180]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <rect x={-12} y={0} width={24} height={240} fill="#4a3f6e" />
        <circle cy={-40} r={110} fill="#5f6fae" /><circle cx={-60} cy={10} r={80} fill="#56669f" /><circle cx={60} cy={4} r={84} fill="#6878b6" />
      </g>
    ))}
    {[[200, 1060], [880, 1060]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <circle cy={0} r={150} fill="url(#lampR)" />
        <rect x={-8} y={0} width={16} height={360} fill="#2e2a4a" />
        <rect x={-30} y={-26} width={60} height={34} rx={10} fill="#ffe7a8" stroke="#2e2a4a" strokeWidth={6} />
      </g>
    ))}
    {/* 地面＋水窪（雨滴打出漣漪）*/}
    <rect y={GROUND} width={1080} height={1920 - GROUND} fill="url(#groundR)" />
    {[[540, 1500, 260, 46], [160, 1640, 140, 30], [900, 1600, 160, 32]].map(([x, y, rx, ry], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#8fa2d6" opacity={0.8} />
        {[0, 1, 2].map((k) => { const p = (f / 30 + k / 3 + i * 0.3) % 1, ox = ((i * 97 + k * 61) % (rx * 1.2)) - rx * 0.6; return <ellipse key={k} cx={x + ox} cy={y} rx={10 + p * 50} ry={3 + p * 10} fill="none" stroke="#e3ecff" strokeWidth={3} opacity={1 - p} />; })}
      </g>
    ))}
    {/* 雨絲 */}
    {Array.from({ length: 90 }, (_, i) => {
      const x = (i * 137) % 1180 - 50, y = ((i * 251) % 2000 + f * 38) % 2000 - 80;
      return <path key={i} d={`M${x},${y} l-10,46`} stroke="#e3ecff" strokeWidth={3} strokeLinecap="round" opacity={0.55} />;
    })}
  </g>
);

// 跳舞的章魚：mode＝fast（小跳踩水花）／slow（轉圈搖擺）／hold（定格）
// beat：快呼吸時這一口氣的進度 0..1（一口氣跳一下）；沒給就用 f 自己跳
export const Dancer: React.FC<{ mode: "fast" | "slow" | "hold"; fill: number; f: number; beat?: number }> = ({ mode, fill, f, beat }) => {
  const hop = mode === "fast" ? (beat !== undefined ? Math.sin(Math.PI * beat) * 46 : Math.abs(Math.sin(f / 4)) * 40) : 0;
  const sway = mode === "slow" ? Math.sin(f / 20) * 14 : mode === "hold" ? -10 : Math.sin(f / 4) * 6;
  const spin = mode === "slow" ? Math.sin(f / 20) * 30 : 0;
  return (
    <g>
      <ellipse cx={0} cy={150} rx={130 - hop} ry={24} fill="#2e2a4a" opacity={0.3} />
      {mode === "fast" && hop < 8 && [-1, 1].map((s) => [0, 1, 2].map((k) => <circle key={`${s}${k}`} cx={s * (80 + k * 26)} cy={140 - k * 22} r={12 - k * 3} fill="#e3ecff" />))}
      <g transform={`translate(0,${-hop}) rotate(${sway})`}>
        {/* 小傘 */}
        <g transform={`translate(150,-150) rotate(${-14 + spin})`}>
          <path d="M0,0 L0,230 Q0,262 -26,258" stroke="#2e2a4a" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M-170,10 Q-160,-120 0,-130 Q160,-120 170,10 Q140,-16 113,10 Q85,-16 57,10 Q28,-16 0,10 Q-28,-16 -57,10 Q-85,-16 -113,10 Q-140,-16 -170,10 Z" fill="#ff7eb6" stroke={INK} strokeWidth={7} />
          <path d="M0,-130 Q-50,-60 -57,10 M0,-130 Q50,-60 57,10" stroke="#ffc2dc" strokeWidth={6} fill="none" />
        </g>
        <g transform="scale(0.6)"><OctoV2 fill={fill} phase={mode === "hold" ? "ready" : fill > 0.5 ? "in" : "out"} f={mode === "hold" ? 0 : f} lively={mode === "hold" ? 1 : 2.6} /></g>
      </g>
    </g>
  );
};

// 安全提醒小條
export const SafetyNote: React.FC<{ en?: boolean }> = ({ en = false }) => (
  <div style={{ position: "absolute", left: 50, right: 150, top: 600, padding: "10px 18px", borderRadius: 22, background: "rgba(30,30,70,.6)", textAlign: "center", fontFamily: en ? RND : '"PingFang TC", sans-serif', fontWeight: 800, fontSize: 28, color: "#fff6d0", lineHeight: 1.4 }}>
    {en ? "Sit or lie down · Stop if dizzy · Breathe anytime you need" : "請坐著或躺著做・頭暈就停・想呼吸隨時呼吸"}
  </div>
);

// 確認用：快／慢／閉氣三格
export const RainSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { mode: "fast" as const, fill: 0.8, big: "快吸 3/10", en: "FAST BREATHS · 小跳踩水花" },
    { mode: "slow" as const, fill: 0.6, big: "慢吸 3", en: "SLOW · 撐傘轉圈" },
    { mode: "hold" as const, fill: 1, big: "閉氣 24", en: "HOLD · 定格不動" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => (
        <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
            <RainScene f={f} />
            <g transform={`translate(500,${GROUND - 10})`}><Dancer mode={p.mode} fill={p.fill} f={p.mode === "fast" ? 10 : f} /></g>
          </svg>
          <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #2e2a4a", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.9 Rain Dance</div>
          <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
            <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {["0030", "0150", "0250"][i]}</div>
          </div>
          <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
          <SafetyNote />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ── 正式版：開場 3＋快 5＋慢 2＋快 5＋深吸 2＋閉氣 20＋恢復 3＋結尾 3 ≈ 62 秒 ──
type Seg = { kind: "hook" | "fin" | "fout" | "sin" | "sout" | "deep" | "hold" | "rec" | "end"; dur: number; block?: "A" | "B"; n?: number };
const SEGS: Seg[] = [{ kind: "hook", dur: 3 }];
const fast = (block: "A" | "B") => { for (let n = 1; n <= 5; n++) SEGS.push({ kind: "fin", dur: 0.75, block, n }, { kind: "fout", dur: 0.75, block, n }); };
fast("A");
for (let n = 1; n <= 2; n++) SEGS.push({ kind: "sin", dur: 4, n }, { kind: "sout", dur: 4, n });
fast("B");
SEGS.push({ kind: "deep", dur: 2 }, { kind: "hold", dur: 20 }, { kind: "rec", dur: 3 }, { kind: "end", dur: 3 });
const STARTS = SEGS.reduce<number[]>((a, s, i) => (a.push(i ? a[i - 1] + SEGS[i - 1].dur : 0), a), []);
export const RAIN_DUR_S = STARTS[STARTS.length - 1] + SEGS[SEGS.length - 1].dur;
export const RAIN_DUR = Math.round(RAIN_DUR_S * 30);
const startOf = (pred: (s: Seg) => boolean) => STARTS[SEGS.findIndex(pred)];
const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
const VO_AT: Record<string, number> = { hook: 0.05, fastA: startOf((s) => s.block === "A") + 0.05, slow: startOf((s) => s.kind === "sin") + 0.1, fastB: startOf((s) => s.block === "B") + 0.05,
  deep: startOf((s) => s.kind === "deep") + 0.05, hold: startOf((s) => s.kind === "hold") + 0.4, recover: startOf((s) => s.kind === "rec") + 0.1, end: startOf((s) => s.kind === "end") + 0.1 };
const EN_SUB: Record<string, [string, number]> = { fastA: ["Quick breaths. In, out. Five times.", 3.79], slow: ["Slow breath in, and out.", 2.13], fastB: ["Five more quick ones.", 1.47],
  deep: ["Big breath in.", 0.97], hold: ["Hold. Breathe anytime you need.", 2.62], recover: ["Slowly breathe out. Back to normal.", 2.75] };

export const RainDance: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  let i = STARTS.findIndex((st, j) => t >= st && (j === SEGS.length - 1 || t < STARTS[j + 1]));
  if (i < 0) i = SEGS.length - 1;
  const seg = SEGS[i], k = Math.min(1, (t - STARTS[i]) / seg.dur);
  const fill = seg.kind === "fin" || seg.kind === "sin" || seg.kind === "deep" ? ease(k) : seg.kind === "fout" || seg.kind === "sout" || seg.kind === "rec" ? 1 - ease(k) : seg.kind === "hold" ? 1 : 0;
  const mode = seg.kind === "fin" || seg.kind === "fout" ? "fast" : seg.kind === "hold" ? "hold" : "slow";
  const beat = seg.kind === "fin" ? k / 2 : seg.kind === "fout" ? 0.5 + k / 2 : undefined;
  const holdF = Math.round(startOf((s) => s.kind === "hold") * 30);
  const remain = Math.ceil(seg.dur - k * seg.dur - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hookO = interpolate(t, [0, 0.2, 2.8, 3.2], [0, 1, 1, 0], clamp);
  const endO = interpolate(t, [RAIN_DUR_S - 3.2, RAIN_DUR_S - 2.8, RAIN_DUR_S - 0.4, RAIN_DUR_S], [0, 1, 1, 0], clamp);
  const breathsDone = SEGS.filter((s, j) => STARTS[j] + s.dur <= t && (s.kind === "fout" || s.kind === "sout" || s.kind === "deep")).length;
  const score = breathsDone * 10 + (t >= startOf((s) => s.kind === "rec") ? 100 : 0);
  const big = (() => {
    if (seg.kind === "fin" || seg.kind === "fout") return { zh: `${seg.kind === "fin" ? "快吸" : "快吐"} ${seg.n}/5`, en: `${seg.kind === "fin" ? "IN" : "OUT"} ${seg.n}/5`, subZh: "FAST · 小跳踩水花", subEn: "QUICK BREATHS" };
    if (seg.kind === "sin" || seg.kind === "sout") return { zh: `${seg.kind === "sin" ? "慢吸" : "慢吐"} ${remain}`, en: `${seg.kind === "sin" ? "SLOW IN" : "SLOW OUT"} ${remain}`, subZh: "SLOW · 撐傘轉圈", subEn: "SLOW BREATH" };
    if (seg.kind === "deep") return { zh: `深吸 ${remain}`, en: `BIG IN ${remain}`, subZh: "DEEP BREATH · 吸飽", subEn: "FILL UP" };
    if (seg.kind === "hold") return { zh: `閉氣 ${remain}`, en: `HOLD ${remain}`, subZh: "HOLD · 想呼吸隨時呼吸", subEn: "BREATHE ANYTIME YOU NEED" };
    if (seg.kind === "rec") return { zh: `慢慢吐 ${remain}`, en: `BREATHE OUT ${remain}`, subZh: "RECOVER · 恢復正常呼吸", subEn: "BACK TO NORMAL" };
    return null;
  })();
  return (
    <AbsoluteFill style={{ background: "#3d4f8a" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <RainScene f={f} />
        <g transform={`translate(500,${GROUND - 10})`}><Dancer mode={mode} fill={fill} f={mode === "hold" ? holdF : f} beat={beat} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
      <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #2e2a4a", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.9 Rain Dance</div>
      <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
        <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
      </div>
      {big && <BigText c={C} top={330} k={mode === "hold" ? 1 : pulse} zh={en ? big.en : big.zh} en={en ? big.subEn : big.subZh} />}
      <SafetyNote en={en} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: hookO, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Rainy Day<br />Energy Breathing</> : <>下雨天<br />提神呼吸</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endO }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Nice work.<br />Feel the energy ☔</> : <>做得很好<br />精神來了 ☔</>}</div>
      </div>
      {/* 英文字幕：安全提醒下面 */}
      {en && Object.entries(EN_SUB).map(([id, [text, dur]]) => {
        const at = VO_AT[id], o = interpolate(t, [at - 0.1, at + 0.1, at + dur + 0.5, at + dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && <div key={id} style={{ position: "absolute", left: 36, right: 120, top: 700, display: "flex", justifyContent: "center", opacity: o }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 38, lineHeight: 1.3, color: "#fff", textAlign: "center", background: "rgba(46,42,74,.7)", borderRadius: 28, padding: "12px 26px", whiteSpace: "pre-line" }}>{text.replace(/\. (?=\S)/g, ".\n")}</div>
        </div>;
      })}
      <Audio src={staticFile("feelful/pad.wav")} volume={0.25} />
      <Audio src={staticFile("feelful/rain/rain.wav")} volume={0.3} />
      {SEGS.map((sg, j) => {
        const from = sec(STARTS[j]), d = sec(sg.dur);
        if (sg.kind === "fin") return <Sequence key={j} from={from}><Audio src={staticFile("feelful/rain/qin.wav")} volume={0.5} /><Audio src={staticFile("feelful/canoe/paddle.wav")} volume={0.18} /></Sequence>;
        if (sg.kind === "fout") return <Sequence key={j} from={from}><Audio src={staticFile("feelful/rain/qout.wav")} volume={0.5} /></Sequence>;
        if (sg.kind === "sin" || sg.kind === "deep") return <Sequence key={j} from={from} durationInFrames={d}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>;
        if (sg.kind === "sout" || sg.kind === "rec") return <Sequence key={j} from={from} durationInFrames={d}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>;
        if (sg.kind === "hold") return <Sequence key={j} from={from}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>;
        if (sg.kind === "end") return <Sequence key={j} from={from}><Audio src={staticFile("feelful/ring.wav")} volume={0.4} /></Sequence>;
        return null;
      })}
      {Object.entries(VO_AT).map(([id, at]) => <Sequence key={"v" + id} from={sec(at)}><Audio src={staticFile(`feelful/rain/${en ? "en" : "zh"}/${id}.wav`)} volume={en ? 1 : 0.9} /></Sequence>)}
    </AbsoluteFill>
  );
};
