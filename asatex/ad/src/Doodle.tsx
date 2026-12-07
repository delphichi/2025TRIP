// FeelFul《CalmQuest》LV.13 塗鴉 Doodle Color（2026-10-20 用戶提案，參考手機塗色遊戲：麥克筆塗線稿＋「please?」對話框）。
// 粉紅小烏賊在對話框裡請你畫章魚朋友，麥克筆替它塗色（原本是魚，10/20 用戶改成粉紅章魚）：
//   吸 4：麥克筆在線稿區塊裡來回塗，塗滿一塊
//   吐 6：筆停住不動（抬起一點），剛塗好的那塊閃一下
// 章魚分 5 塊（頭→觸手→護目鏡→鏡片→臉頰斑點），5 輪塗完。放鬆呼吸 吸 4／吐 6，開場 3＋5×10＝53 秒。
// DoodleSheet＝兩格確認圖；DoodleColor（DoodleColor／DoodleColorEN）＝正式版 60 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2, tentacle } from "./OctoV2";
import { Squid } from "./Squid";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#2a2a3a";
const C = "#ff7a2e";
// ★10/20 用戶：「LV.13 改畫粉紅章魚」（原本畫魚，舊版魚的線稿在 git／概念圖 v1）
// 粉紅章魚的五個區塊（照塗色順序）：path、顏色、範圍框（塗鴉來回的範圍）、線寬
// 觸手照角色 OctoV2 的 tentacle()（往外捲）產生，座標在 OctoV2 裡，用 LEG_TF 放到畫紙上
const LEG_D = [{ bx: -150, side: -1, k: 2 }, { bx: -92, side: -1, k: 1 }, { bx: -32, side: -1, k: 0 }, { bx: 32, side: 1, k: 0 }, { bx: 92, side: 1, k: 1 }, { bx: 150, side: 1, k: 2 }]
  .map(({ bx, side, k }) => tentacle(bx, side, (4 + k * 16) * 0.7, 170 + k * 30, (250 + (2 - k) * 16) * 0.8, 0).d).join(" ");
const LEG_TF = "translate(540,953) scale(0.85)";
export const REGIONS: { name: string; zh: string; d: string; tf?: string; c: string; box: number[]; w: number }[] = [
  { name: "head", zh: "頭", d: "M330,1000 C300,840 400,760 540,760 C680,760 780,840 750,1000 C745,1080 660,1110 540,1110 C420,1110 335,1080 330,1000 Z", c: "#f9b8d8", box: [326, 756, 756, 1114], w: 14 },
  { name: "legs", zh: "觸手", d: LEG_D, tf: LEG_TF, c: "#ef8fc0", box: [296, 1070, 784, 1310], w: 12 },
  { name: "goggle", zh: "護目鏡", d: "M350,920 Q350,878 400,878 L680,878 Q730,878 730,920 L728,990 Q725,1032 690,1032 L582,1032 Q562,1032 552,1014 Q540,1000 528,1014 Q518,1032 498,1032 L390,1032 Q354,1032 352,990 Z", c: "#c9b8ff", box: [346, 872, 734, 1036], w: 14 },
  { name: "lens", zh: "鏡片", d: "M384,955 A66,52 0 1 0 516,955 A66,52 0 1 0 384,955 Z M564,955 A66,52 0 1 0 696,955 A66,52 0 1 0 564,955 Z", c: "#8d7cf0", box: [380, 900, 700, 1010], w: 10 },
  { name: "cheek", zh: "臉頰", d: "M386,1066 A32,17 0 1 0 450,1066 A32,17 0 1 0 386,1066 Z M630,1066 A32,17 0 1 0 694,1066 A32,17 0 1 0 630,1066 Z M452,818 A18,18 0 1 0 488,818 A18,18 0 1 0 452,818 Z M606,800 A14,14 0 1 0 634,800 A14,14 0 1 0 606,800 Z M684,850 A12,12 0 1 0 708,850 A12,12 0 1 0 684,850 Z", c: "#ff7aa8", box: [380, 780, 712, 1086], w: 7 },
];
const OUTLINE = REGIONS.map((r) => ({ d: r.d, w: r.w, tf: r.tf }));

// 來回塗的鋸齒線（在範圍框裡一行一行來回）
export const scribble = (box: number[], gap = 30) => {
  const [x0, y0, x1, y1] = box, pts: [number, number][] = [];
  let left = true;
  for (let y = y0; y <= y1 + gap; y += gap) { pts.push(left ? [x0 - 10, y] : [x1 + 10, y]); pts.push(left ? [x1 + 10, y + gap / 2] : [x0 - 10, y + gap / 2]); left = !left; }
  return pts;
};
const plen = (p: [number, number][]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const scribbleAt = (p: [number, number][], k: number) => {
  let left = plen(p) * Math.max(0, Math.min(1, k));
  for (let i = 1; i < p.length; i++) {
    const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (left <= L) { const u = left / L; return { x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u }; }
    left -= L;
  }
  const e = p[p.length - 1];
  return { x: e[0], y: e[1] };
};

// 線稿＋已塗的顏色。filled＝每塊塗到哪裡（0..1）；flash＝剛塗好那塊的閃光
export const FishArt: React.FC<{ filled: number[]; flash?: number; flashIdx?: number }> = ({ filled, flash = 0, flashIdx = -1 }) => {
  // 一塊的顏色（塗鴉線＋閃光）
  const fillOf = (i: number) => {
    const r = REGIONS[i], k = filled[i] ?? 0;
    if (k <= 0) return null;
    const p = scribble(r.box), L = plen(p);
    return (
      <g key={"f" + i} clipPath={`url(#dz${i})`}>
        <path d={"M" + p.map((q) => q.join(",")).join(" L")} stroke={r.c} strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * k} ${L}`} />
        {i === flashIdx && flash > 0 && <path d={r.d} transform={r.tf} fill="#fff" opacity={0.18 * flash} />}
      </g>
    );
  };
  const line = (i: number) => { const r = REGIONS[i]; return <path key={"o" + i} d={r.d} transform={r.tf} fill="none" stroke={INK} strokeWidth={r.tf ? r.w / 0.85 : r.w} strokeLinejoin="round" />; };
  const legs = REGIONS.findIndex((r) => r.name === "legs"), rest = REGIONS.map((_, i) => i).filter((i) => i !== legs);
  return (
    <g>
      <defs>
        {REGIONS.map((r, i) => <clipPath key={i} id={`dz${i}`}><path d={r.d} transform={r.tf} /></clipPath>)}
      </defs>
      <rect x={200} y={700} width={820} height={670} rx={40} fill="#ffffff" stroke="#e3e6f0" strokeWidth={6} />
      {/* 觸手在頭後面：先畫觸手（顏色＋線），再用白色的頭蓋住觸手上端 */}
      {fillOf(legs)}{line(legs)}
      <path d={REGIONS[0].d} fill="#fff" />
      {rest.map(fillOf)}
      {rest.map(line)}
      {/* 鏡片反光＋嘴巴（線稿細節）*/}
      {[[420, 930], [600, 930]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={10} fill="#fff" opacity={0.9} />)}
      <path d="M520,1062 Q540,1080 560,1062" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
  );
};

// 麥克筆：筆尖在原點，筆身往右下；color＝這支筆的顏色
export const Marker: React.FC<{ color: string }> = ({ color }) => (
  <g transform="rotate(-32)">
    <ellipse cx={30} cy={60} rx={40} ry={200} fill="#000" opacity={0.08} transform="translate(40,260)" />
    <path d="M-14,0 Q0,-26 14,0 L18,40 L-18,40 Z" fill={color} stroke={INK} strokeWidth={5} />
    <path d="M-30,40 L30,40 L38,110 L-38,110 Z" fill="#9fdcf5" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={108} width={80} height={330} rx={26} fill={color} stroke={INK} strokeWidth={6} />
    <rect x={-26} y={128} width={14} height={280} rx={7} fill="#fff" opacity={0.35} />
  </g>
);

// 對話框：小章魚頭像＋魚＋please?
export const Request: React.FC<{ f: number; text?: string }> = ({ f, text = "please?" }) => (
  <g transform="translate(540,600)">
    <rect x={-200} y={-58} width={400} height={104} rx={40} fill="#fff" stroke="#d8dce8" strokeWidth={5} />
    <path d="M-150,44 L-170,76 L-120,46 Z" fill="#fff" stroke="#d8dce8" strokeWidth={5} strokeLinejoin="round" />
    <g transform="translate(-140,8) scale(0.12)"><Squid fill={0.5} phase="ready" f={f} kind="squidPink" /></g>
    <g transform="translate(-30,8) scale(0.12)"><OctoV2 fill={0.5} phase="ready" f={f} /></g>
    <text x={60} y={14} fontFamily={RND} fontWeight={800} fontSize={40} fill={INK}>{text}</text>
  </g>
);

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.13 Doodle Color</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// 背景：柔和紙桌面（乾淨）
export const Desk: React.FC = () => (
  <g>
    <defs><linearGradient id="dkBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dff3ff" /><stop offset="1" stopColor="#fbefff" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#dkBg)" />
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={(i * 233) % 1080} cy={420 + ((i * 377) % 1400)} r={10 + (i % 3) * 6} fill={["#ffd6e8", "#d6ecff", "#fff1c4"][i % 3]} />)}
  </g>
);

// ── 確認圖：兩格 吸（塗魚身中）／吐（筆停住不動、魚身塗好閃一下）──
export const DoodleSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { k: 0.3, big: "吸 2", en: "INHALE · 塗觸手", label: "吸 4 秒：麥克筆來回塗，把一塊塗滿", still: false },
    { k: 1, big: "吐 4", en: "EXHALE · 筆停住", label: "吐 6 秒：筆停住不動，塗好的那塊閃一下", still: true },
  ];
  const r = REGIONS[1];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const sp = scribbleAt(scribble(r.box), p.k);
        const tip = p.still ? { x: 760, y: 1250 } : { x: Math.max(400, Math.min(680, sp.x)), y: sp.y }; // 確認圖：筆尖放在觸手上
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <Desk />
              <g transform="translate(0,40)">
                <FishArt filled={[1, p.k, 0, 0, 0]} flash={p.still ? 1 : 0} flashIdx={1} />
                <Request f={p.still ? 40 : f} />
                {p.still && [[700, 900], [460, 1120], [620, 1000]].map(([x, y], s) => <path key={s} d={`M${x},${y - 26} l7,19 19,7 -19,7 -7,19 -7,-19 -19,-7 19,-7 Z`} fill="#fff" stroke="#ffd84a" strokeWidth={4} />)}
                <g transform={`translate(${tip.x},${tip.y})`}><Marker color={r.c} /></g>
              </g>
            </svg>
            <Hud score={p.still ? 10 : 0} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: "9px #3b2466", paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（60 秒）：開場 5＋5 輪（吸 4 塗一塊／吐 6 筆放下）＋結尾 5 ──
export const D_IN = 4, D_OUT = 6, D_START = 5, D_END = 5;
export const D_N = REGIONS.length;
export const D_CYC = D_IN + D_OUT;
export const D_DUR_S = D_START + D_N * D_CYC + D_END;
export const D_DUR = Math.round(D_DUR_S * 30);
const DSEG = (n: number, s: number) => D_START + n * D_CYC + (s ? D_IN : 0);
const REACH = 0.4; // 吸氣前 0.4 秒：筆從休息處移到這塊的起點
const REST = { x: 860, y: 1250 }; // 筆休息的位置（畫紙右下）
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const EN_LINES = ["Breathe in. Color the head.", "Breathe out. Rest the pen.", "Breathe in. The tentacles.", "Breathe out, slowly.", "Breathe in. The goggles.",
  "Breathe out. Let it go.", "Breathe in. The lenses.", "Breathe out, gently.", "Last one. Breathe in. The cheeks.", "Breathe out, all the way."];

export const DoodleColor: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < D_START;
  const playEnd = D_START + D_N * D_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(D_N - 1, Math.floor((t - D_START) / D_CYC));
  const w = ready ? 0 : t - DSEG(n, 0);
  const isIn = !ready && !done && w < D_IN;
  const wo = w - D_IN; // 吐氣已經過幾秒
  // 每塊塗到哪裡
  const kOf = (i: number) => (t < DSEG(i, 0) + REACH ? 0 : Math.min(1, (t - DSEG(i, 0) - REACH) / (D_IN - REACH)));
  const filled = REGIONS.map((_, i) => kOf(i));
  const r = REGIONS[n];
  const path = scribble(r.box);
  // 筆尖位置：吸氣＝移到起點再來回塗；吐氣＝抬起移回休息處、不動
  let tip = REST, lift = 0;
  if (isIn) {
    const st = scribbleAt(path, 0);
    tip = w < REACH ? { x: REST.x + (st.x - REST.x) * easeIO(w / REACH), y: REST.y + (st.y - REST.y) * easeIO(w / REACH) } : scribbleAt(path, kOf(n));
  } else if (!ready && !done) {
    const e = scribbleAt(path, 1), k = easeIO(wo / 1);
    tip = { x: e.x + (REST.x - e.x) * k, y: e.y + (REST.y - e.y) * k }; lift = 30 * k;
  }
  const flash = !ready && !done && !isIn ? Math.max(0, 1 - wo / 1.2) : 0;
  const score = REGIONS.filter((_, i) => t >= DSEG(i, 1)).length * 20 + (done ? 50 : 0);
  const remain = isIn ? Math.ceil(D_IN - w - 0.001) : Math.ceil(D_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, D_START - 0.3, D_START + 0.1], [0, 1, 1, 0], clamp);
  const te = t - playEnd;
  const endMsg = interpolate(te, [0.5, 1, D_END - 0.4, D_END], [0, 1, 1, 0], clamp);
  const bounce = done ? 1 + 0.05 * Math.sin(te * 6) * Math.exp(-te * 0.6) : 1;
  const lineIdx = n * 2 + (isIn ? 0 : 1);
  const [bx0, by0, bx1, by1] = r.box, cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
  return (
    <AbsoluteFill style={{ background: "#eef6ff" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Desk />
        <g transform="translate(0,40)">
          <g transform={`translate(540,1035) scale(${bounce}) translate(-540,-1035)`}>
            <FishArt filled={filled} flash={flash} flashIdx={n} />
          </g>
          <Request f={f} text={done ? "thank you!" : "please?"} />
          {/* 塗好一塊：閃光＋小星星 */}
          {flash > 0 && [[-0.35, -0.3], [0.38, -0.1], [0, 0.35]].map(([dx, dy], s) => {
            const x = cx + dx * (bx1 - bx0), y = cy + dy * (by1 - by0), sc = 0.6 + 0.6 * (1 - flash);
            return <path key={s} transform={`translate(${x},${y}) scale(${sc})`} d="M0,-26 l7,19 19,7 -19,7 -7,19 -7,-19 -19,-7 19,-7 Z" fill="#fff" stroke="#ffd84a" strokeWidth={4} opacity={flash} />;
          })}
          {done && Array.from({ length: 10 }, (_, s) => {
            const a = (s / 10) * Math.PI * 2 + te, rr = 330 + 30 * Math.sin(te * 3 + s);
            return <path key={s} transform={`translate(${540 + Math.cos(a) * rr},${1035 + Math.sin(a) * rr * 0.75}) scale(${0.8 + 0.3 * Math.sin(te * 5 + s)})`} d="M0,-26 l7,19 19,7 -19,7 -7,19 -7,-19 -19,-7 19,-7 Z" fill={["#ffd84a", "#ff9ac8", "#9fdcf5"][s % 3]} stroke="#fff" strokeWidth={4} opacity={interpolate(te, [0, 0.5], [0, 1], clamp)} />;
          })}
          {!done && <g transform={`translate(${tip.x},${tip.y - lift})`}><Marker color={r.c} /></g>}
        </g>
      </svg>
      <Hud score={score} />
      {!ready && !done && <BigText c={C} top={330} k={isIn ? pulse : 1}
        zh={`${en ? (isIn ? "IN" : "OUT") : isIn ? "吸" : "吐"} ${remain}`}
        en={en ? EN_LINES[lineIdx].toUpperCase() : isIn ? `INHALE · 塗${r.zh}` : "EXHALE · 把筆放下"} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 310, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Doodle Color<br />Breathing Game</> : <>呼吸塗鴉<br />畫章魚</>}
        <div style={{ marginTop: 18, fontSize: en ? 38 : 44, WebkitTextStroke: "9px #3b2466" }}>{en ? "Inhale = color · Exhale = rest" : "吸氣塗色・吐氣休息"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>All done!<br />So cute 💗</> : <>畫好了<br />好可愛 💗</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/doodle/bgm.wav")} volume={0.22} />
      {REGIONS.map((_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(DSEG(m, 0))} durationInFrames={sec(D_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.35} /></Sequence>
          <Sequence from={sec(DSEG(m, 0) + REACH)} durationInFrames={sec(D_IN - REACH)}><Audio src={staticFile("feelful/doodle/scribble.wav")} volume={0.12} /></Sequence>
          <Sequence from={sec(DSEG(m, 1))}><Audio src={staticFile("feelful/jelly/star.wav")} volume={0.22} /></Sequence>
          <Sequence from={sec(DSEG(m, 1))} durationInFrames={sec(D_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={sec(playEnd)}><Audio src={staticFile("feelful/halloween/pop.wav")} volume={0.3} /></Sequence>
      {!en && <>
        <Audio src={staticFile("feelful/doodle/zh/hook.wav")} volume={0.9} />
        {[0, 1].map((i) => <Sequence key={"z" + i} from={sec(DSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/doodle/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/doodle/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/doodle/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(DSEG(Math.floor(i / 2), i % 2) + 0.15)}><Audio src={staticFile(`feelful/doodle/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/doodle/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
