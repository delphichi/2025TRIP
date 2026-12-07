// FeelFul《CalmQuest》LV.6 公園靜坐（Park Calm）概念圖：清晨公園，章魚閉眼坐在坐墊上，前面一個頌缽，樹枝上兩隻小鳥。
// 不往前移動——靜坐本身就是重點。吸氣＝身體慢慢鼓起、金色光點飄進來；吐氣＝閉嘴哼「嗯——」（呼音／蜂鳴呼吸），
// 身邊擴散一圈圈聲波光環、頌缽泛金色波紋、小鳥唱出音符。之後的關卡：方形呼吸 4-4-4-4、睡前 4-7-8。
// MeditateSheet＝兩格確認圖；ParkCalm＝正式 53 秒（中／英）。聲音：scripts/park_sounds.py（頌缽／哼聲引導／鳥叫）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, breath, CYCLE, DUR_S, FPS, IN, N, OUT, RND, SANS, sec, START, voTable } from "./FeelFul";

const INK = "#3b2466";
const C = "#d9734e";
export const SIT = { x: 520, y: 1170 };

export const ParkScene: React.FC<{ f: number; light: number }> = ({ f, light }) => (
  <g>
    <defs>
      <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9d8ff" /><stop offset="0.55" stopColor="#ffe3d3" /><stop offset="1" stopColor="#ffd2b8" /></linearGradient>
      <radialGradient id="sunM"><stop offset="0" stopColor="#fff7d6" /><stop offset="0.45" stopColor="#ffd9a0" stopOpacity="0.8" /><stop offset="1" stopColor="#ffd9a0" stopOpacity="0" /></radialGradient>
      <linearGradient id="grassM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a6dd8f" /><stop offset="1" stopColor="#6fbf6a" /></linearGradient>
      <radialGradient id="pondM"><stop offset="0" stopColor="#bfeaf5" /><stop offset="1" stopColor="#7cc7e0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#skyM)" />
    {/* 日出（吸氣時微亮）*/}
    <circle cx={540} cy={1010} r={260 + 30 * light} fill="url(#sunM)" opacity={0.8 + 0.2 * light} />
    <circle cx={540} cy={1010} r={90} fill="#fff4cf" />
    {/* 遠山 */}
    <path d="M-40,1080 Q160,900 360,1020 Q520,930 700,1010 Q880,920 1120,1060 L1120,1200 L-40,1200 Z" fill="#c9b6e6" />
    <path d="M-40,1110 Q220,990 460,1080 Q700,1000 1120,1100 L1120,1200 L-40,1200 Z" fill="#b2a3dc" />
    {/* 草地 */}
    <path d="M-40,1120 Q540,1060 1120,1120 L1120,1920 L-40,1920 Z" fill="url(#grassM)" />
    {/* 左右的樹 */}
    {[[90, 1020, 1.25], [990, 1000, 1.35]].map(([x, y, k], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
        <rect x={-14} y={0} width={28} height={190} rx={8} fill="#9a6b44" />
        {i === 1 && <path d="M0,40 Q-60,24 -150,34" stroke="#9a6b44" strokeWidth={14} fill="none" strokeLinecap="round" />}
        <circle cy={-40} r={110} fill="#6fcf8a" /><circle cx={-70} cy={10} r={80} fill="#5bbf78" /><circle cx={70} cy={0} r={86} fill="#7fd99a" />
        <circle cx={-30} cy={-90} r={40} fill="#9be6ad" opacity={0.7} />
      </g>
    ))}
    {/* 池塘＋荷葉 */}
    <ellipse cx={170} cy={1560} rx={230} ry={90} fill="url(#pondM)" />
    {[[110, 1550, 0], [230, 1585, 40], [180, 1520, -30]].map(([x, y, a], i) => (
      <g key={i} transform={`translate(${x},${y + Math.sin(f / 30 + i) * 3}) rotate(${a})`}>
        <path d="M0,0 L34,-6 A34,18 0 1 1 30,10 Z" fill="#5bbf78" />
      </g>
    ))}
    <circle cx={230} cy={1570} r={10} fill="#ffb3d1" />
    {/* 小花 */}
    {Array.from({ length: 14 }, (_, i) => {
      const x = 380 + ((i * 167) % 700), y = 1480 + ((i * 97) % 380);
      return <g key={i} transform={`translate(${x},${y})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.sin(k * 1.26) * 9} cy={Math.cos(k * 1.26) * 9} r={7} fill={["#ffb3d1", "#fff3a0", "#d8c4ff"][i % 3]} />)}<circle r={5} fill="#ffd84a" /></g>;
    })}
  </g>
);

// 樹枝上的兩隻小鳥（吐氣時唱出音符）
export const Birds: React.FC<{ f: number; sing: number }> = ({ f, sing }) => (
  <g>
    {[[930, 1022, 1], [870, 1030, -1]].map(([x, y, d], i) => {
      const hop = Math.max(0, Math.sin(f / 18 + i * 2)) * 6;
      return (
        <g key={i} transform={`translate(${x},${y - hop}) scale(${d},1)`}>
          <ellipse cx={0} cy={0} rx={30} ry={26} fill={i ? "#ffcf6e" : "#8fd0ff"} stroke={INK} strokeWidth={4} />
          <path d="M-6,4 Q-24,-4 -28,10 Q-14,16 -6,4 Z" fill={i ? "#f5b54a" : "#6bb8f0"} />
          <circle cx={12} cy={-6} r={4} fill={INK} /><path d="M26,-2 l14,4 l-14,4 Z" fill="#ff9a4a" />
          <path d="M-8,24 l-4,10 M6,24 l2,10" stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
    {sing > 0 && [0, 1, 2].map((k) => {
      const p = (f / 40 + k / 3) % 1;
      return <text key={k} x={950 + p * 60 + k * 10} y={980 - p * 160} fontSize={44} fill="#6a3fd8" opacity={sing * (1 - p)} fontFamily={RND}>{k % 2 ? "♪" : "♫"}</text>;
    })}
  </g>
);

// 頌缽（吐氣時泛金色波紋）
export const Bowl: React.FC<{ f: number; ring: number }> = ({ f, ring }) => (
  <g>
    {ring > 0 && [0, 1, 2].map((k) => {
      const p = (f / 45 + k / 3) % 1;
      return <ellipse key={k} cx={0} cy={-20} rx={70 + p * 220} ry={26 + p * 80} fill="none" stroke="#f2b84b" strokeWidth={6} opacity={ring * (1 - p) * 0.8} />;
    })}
    <ellipse cx={0} cy={40} rx={86} ry={22} fill="#b46a8a" stroke={INK} strokeWidth={5} />
    <path d="M-90,-30 Q-86,40 0,44 Q86,40 90,-30 Z" fill="#e3a94f" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-30} rx={90} ry={22} fill="#c98a2f" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-28} rx={70} ry={14} fill="#8a5a1f" />
    <path d="M-60,0 Q0,18 60,0" stroke="#ffe3a0" strokeWidth={6} fill="none" opacity={0.7} />
    {/* 木槌 */}
    <g transform="translate(110,10) rotate(-30)"><rect x={-8} y={-90} width={16} height={110} rx={8} fill="#9a6b44" stroke={INK} strokeWidth={4} /><rect x={-14} y={-112} width={28} height={36} rx={12} fill="#c7a6ff" stroke={INK} strokeWidth={4} /></g>
  </g>
);

// 靜坐的章魚：觸手盤在坐墊上，兩個階段都閉眼；吸氣身體微鼓、吐氣閉嘴哼
export const SitOcto: React.FC<{ fill: number; f: number; hum: number }> = ({ fill, f, hum }) => (
  <g>
    {/* 呼音聲波光環 */}
    {hum > 0 && [0, 1, 2, 3].map((k) => {
      const p = (f / 36 + k / 4) % 1;
      return <circle key={k} cx={0} cy={-40} r={190 + p * 330} fill="none" stroke="#ffffff" strokeWidth={8 - 5 * p} opacity={hum * (1 - p) * 0.75} />;
    })}
    {hum > 0 && (() => { const p = (f / 50) % 1; return <text x={150 + p * 40} y={-200 - p * 80} fontSize={54} fontWeight={900} fontFamily={'"PingFang TC", sans-serif'} fill="#ffffff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={hum * Math.sin(p * Math.PI)}>嗯～</text>; })()}
    {/* 坐墊 */}
    <ellipse cx={0} cy={190} rx={230} ry={56} fill="#9a7be8" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={176} rx={200} ry={40} fill="#b79cf5" />
    <g transform={`scale(${(0.86 + 0.16 * fill) * 0.78})`}><OctoV2 fill={0.25 + 0.5 * fill} phase="out" f={f} /></g>
  </g>
);

// 吸氣時飄進來的金色光點
const Motes: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    {Array.from({ length: 10 }, (_, i) => {
      const a = i * 0.63 + f / 80, d = 420 - 300 * ((k + i / 10) % 1);
      return <g key={i} transform={`translate(${SIT.x + Math.cos(a) * d},${SIT.y - 60 + Math.sin(a) * d * 0.7})`} opacity={0.4 + 0.6 * Math.sin(((k + i / 10) % 1) * Math.PI)}>
        <circle r={40} fill="#fff1a8" opacity={0.45} /><path d="M0,-26 L7,-7 L26,0 L7,7 L0,26 L-7,7 L-26,0 L-7,-7 Z" fill="#ffd84a" stroke="#c98a12" strokeWidth={3} />
      </g>;
    })}
  </g>
);

// 確認用：吸氣／吐氣兩格並排
export const MeditateSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { fill: 0.75, phase: "in", label: "吸氣：身體慢慢鼓起，光點飄進來", big: "吸 2", en: "INHALE" },
    { fill: 0.3, phase: "out", label: "吐氣：閉嘴哼「嗯——」，頌缽和鳥一起唱", big: "嗯 4", en: "HUM · 吐氣" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const hum = p.phase === "out" ? 1 : 0;
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <ParkScene f={f} light={p.fill} />
              <Birds f={f} sing={hum} />
              {p.phase === "in" && <Motes f={f} k={0.3} />}
              <g transform={`translate(${SIT.x},${SIT.y})`}><SitOcto fill={p.fill} f={f} hum={hum} /></g>
              <g transform={`translate(${SIT.x + 300},${SIT.y + 300})`}><Bowl f={f} ring={hum} /></g>
            </svg>
            <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
            <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.6 Park Calm</div>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 48, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版 53 秒 ──
const HUMS = Array.from({ length: N }, (_, i) => START + i * CYCLE + IN);
const EN_VO = voTable(["Sit with the singing bowl.", 0],
  [["Breathe in through your nose.", 0], ["Breathe in. Feel the morning light.", 0], ["Gently in.", 0], ["Fill up softly.", 0], ["One last breath in.", 0]],
  [["Close your lips. Hum softly as you breathe out.", 0], ["Breathe out and hum. Feel the gentle buzz.", 0], ["And hum. Nice and slow.", 0], ["Hum it all out.", 0], ["And a long, soft hum.", 0]],
  ["Five calm hums. Well done.", 0]);
// 實測秒數（scripts/feelful_park_vo.sh 印出來後填回）
const EN_DUR: Record<string, number> = { hook: 1.44, in1: 1.41, out1: 3.63, in2: 2.52, out2: 3.53, in3: 0.88, out3: 2.35, in4: 1.11, out4: 0.8, in5: 1.39, out5: 1.83, end: 2.55 };

export const ParkCalm: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const b = breath(t);
  const remain = b.phase === "in" ? Math.ceil(IN - b.k * IN - 0.001) : b.phase === "out" ? Math.ceil(OUT - b.k * OUT - 0.001) : 0;
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, START - 0.2, START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [DUR_S - 4, DUR_S - 3.4, DUR_S - 0.4, DUR_S], [0, 1, 1, 0], clamp);
  const hum = b.phase === "out" ? interpolate(b.k, [0, 0.06, 0.9, 1], [0, 1, 1, 0], clamp) : 0;
  const motes = b.phase === "in" ? Math.sin(Math.PI * b.k) : 0;
  // 分數：每次吸氣吸進 6 顆光點（10 分）、每次哼完一輪（50 分）
  const inDone = Array.from({ length: N }, (_, i) => Math.max(0, Math.min(6, Math.floor((t - (START + i * CYCLE)) / (IN / 6)))));
  const score = inDone.reduce((a, c) => a + c, 0) * 10 + HUMS.filter((h) => h + OUT <= t + 0.01).length * 50;
  const vo = EN_VO.map((v) => ({ ...v, dur: EN_DUR[v.id] }));
  return (
    <AbsoluteFill style={{ background: "#a9d8ff", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <ParkScene f={f} light={b.fill} />
        <Birds f={f} sing={hum} />
        {motes > 0 && <g opacity={motes}><Motes f={f} k={t * 0.45} /></g>}
        <g transform={`translate(${SIT.x},${SIT.y})`}><SitOcto fill={b.fill} f={f} hum={hum} /></g>
        <g transform={`translate(${SIT.x + 300},${SIT.y + 300})`}><Bowl f={f} ring={hum} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.6 Park Calm</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
        </div>
      </div>
      {b.phase !== "ready" && endMsg < 0.05 && <BigText c={C} top={330} k={pulse}
        zh={`${b.phase === "in" ? (en ? "IN" : "吸") : en ? "HUM" : "嗯"} ${remain}`}
        en={en ? (b.phase === "in" ? "BREATHE IN" : "BREATHE OUT · HUM") : b.phase === "in" ? "INHALE" : "HUM · 吐氣"} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 72, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Sit with<br />the singing bowl</> : <>安靜坐下來<br />跟著聲音呼吸</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Five calm hums.<br />Well done 🌿</> : <>五次呼吸<br />好好休息一下 🌿</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.3} />
      <Audio src={staticFile("feelful/park/birds.wav")} volume={0.18} />
      <Audio src={staticFile("feelful/park/bowl.wav")} volume={0.5} />
      {Array.from({ length: N }, (_, i) => (
        <React.Fragment key={i}>
          <Sequence from={sec(START + i * CYCLE)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(HUMS[i])}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.55} /></Sequence>
          <Sequence from={sec(HUMS[i])}><Audio src={staticFile("feelful/park/hum.wav")} volume={0.35} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/park/zh/hook.wav")} volume={0.9} />
        <Sequence from={sec(START + 0.25)}><Audio src={staticFile("feelful/park/zh/in.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(START + IN + 0.2)}><Audio src={staticFile("feelful/park/zh/out.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(DUR_S - 3.6)}><Audio src={staticFile("feelful/park/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && vo.map((v) => <Sequence key={v.id} from={sec(v.at)}><Audio src={staticFile(`feelful/park/en/${v.id}.wav`)} volume={1} /></Sequence>)}
      {en && vo.filter((v) => v.sub).map((v) => {
        const o = interpolate(t, [v.at - 0.1, v.at + 0.1, v.at + v.dur + 0.5, v.at + v.dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && (
          <div key={"sub" + v.id} style={{ position: "absolute", left: 36, right: 120, top: 650, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff", textAlign: "center", background: "rgba(59,36,102,.62)", borderRadius: 30, padding: "14px 30px", whiteSpace: "pre-line" }}>{v.text.replace(/\. (?=\S)/g, ".\n")}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
