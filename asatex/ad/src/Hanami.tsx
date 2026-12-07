// FeelFul《CalmQuest》LV.16 富士山野餐冥想 Hanami Calm（2026-10-20 用戶提案，參考賞櫻野餐插圖；合併 30 企劃的「櫻花雨／吹氣」）。
// 富士山＋兩側櫻花樹，草地上藍色野餐墊（便當、茶），章魚、花枝、軟絲三位坐著閉眼冥想（10/20 用戶指定）：
//   吸 4：空中的櫻花瓣慢慢聚到章魚身邊，身體鼓起來
//   吐 6：噘嘴輕輕吹，花瓣往外飛滿畫面，再像雨一樣飄落
// 吹氣呼吸 吸 4／吐 6，5 輪＋開場＝53 秒。吸氣閉眼、吐氣張開眼睛（10/20 用戶）。
// HanamiSheet＝兩格確認圖；HanamiCalm（HanamiCalm／HanamiCalmEN）＝正式版 60 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { Squid } from "./Squid";
import { LOOKS } from "./FamilySheet";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#3b2466";
const C = "#e0558f";
export const SEAT = { x: 540, y: 1250 }; // 主角章魚坐的位置（腳底）

// 一片櫻花瓣
export const Petal: React.FC<{ r?: number }> = ({ r = 14 }) => (
  <path d={`M0,${-r} Q${r * 0.9},${-r * 0.4} ${r * 0.35},${r * 0.7} L0,${r * 0.35} L${-r * 0.35},${r * 0.7} Q${-r * 0.9},${-r * 0.4} 0,${-r} Z`} fill="#ffc4da" stroke="#f08ab4" strokeWidth={2} />
);

// 櫻花樹（樹幹＋一團團花）
export const Sakura: React.FC<{ x: number; y: number; s: number; flip?: boolean }> = ({ x, y, s, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M0,0 Q-10,-160 30,-300 M20,-200 Q90,-260 170,-280 M10,-120 Q-60,-180 -120,-190" stroke="#7a4a3a" strokeWidth={26} fill="none" strokeLinecap="round" />
    {[[30, -320, 110], [160, -300, 90], [-110, -210, 80], [90, -380, 80], [-30, -380, 70], [230, -250, 60]].map(([cx, cy, r], i) => (
      <g key={i}><circle cx={cx} cy={cy} r={r} fill={i % 2 ? "#ffc1d8" : "#ffb0cc"} />{Array.from({ length: 5 }, (_, k) => <circle key={k} cx={cx + Math.cos(k * 1.3 + i) * r * 0.55} cy={cy + Math.sin(k * 1.3 + i) * r * 0.5} r={9} fill="#fff0f5" />)}</g>
    ))}
  </g>
);

// 場景：天空、富士山、櫻花樹、草地、野餐墊（便當、茶）
export const HanamiScene: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="hnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6ff" /><stop offset="1" stopColor="#fff4f8" /></linearGradient>
      <linearGradient id="hnFuji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa6d8" /><stop offset="1" stopColor="#5a7fb8" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#hnSky)" />
    <circle cx={820} cy={620} r={56} fill="#ffd84a" opacity={0.9} />
    {[[200, 640], [700, 700]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 20},${y})`}><ellipse rx={90} ry={26} fill="#fff" /><ellipse cx={-30} cy={-18} rx={50} ry={26} fill="#fff" /></g>)}
    {/* 富士山 */}
    <path d="M90,1060 L440,700 Q540,640 640,700 L990,1060 Z" fill="url(#hnFuji)" />
    <path d="M440,700 Q540,640 640,700 L700,762 Q660,742 630,770 Q600,740 570,772 Q540,742 510,772 Q480,742 450,770 Q420,742 380,762 Z" fill="#ffffff" />
    {/* 遠方草地 */}
    <path d="M0,1020 Q300,980 540,1010 Q800,1040 1080,990 L1080,1920 L0,1920 Z" fill="#a8dc8a" />
    <path d="M0,1100 Q400,1060 1080,1100 L1080,1920 L0,1920 Z" fill="#94d07a" />
    <Sakura x={40} y={1110} s={0.72} />
    <Sakura x={1040} y={1110} s={0.72} flip />
    {/* 野餐墊（藍色、格紋）*/}
    <path d="M140,1460 L300,1160 L780,1160 L940,1460 Z" fill="#4f7fd6" stroke="#2f5aa8" strokeWidth={6} strokeLinejoin="round" />
    {[0.25, 0.5, 0.75].map((k, i) => <path key={i} d={`M${300 + 480 * k},1160 L${140 + 800 * k},1460`} stroke="#6f9ae6" strokeWidth={5} />)}
    {[0.33, 0.66].map((k, i) => <path key={i} d={`M${300 - 160 * k},${1160 + 300 * k} L${780 + 160 * k},${1160 + 300 * k}`} stroke="#6f9ae6" strokeWidth={5} />)}
    {/* 便當＋茶 */}
    <g transform="translate(400,1420)"><rect x={-50} y={-30} width={100} height={44} rx={6} fill="#d83a3a" stroke="#8a1f1f" strokeWidth={4} /><rect x={-42} y={-24} width={84} height={14} fill="#fff4e0" />{[-24, 0, 24].map((x, i) => <circle key={i} cx={x} cy={-17} r={6} fill={["#f5c64a", "#5fb85a", "#ff9ab8"][i]} />)}</g>
    <g transform="translate(680,1430)"><rect x={-16} y={-70} width={32} height={70} rx={8} fill="#eef4ff" stroke="#8aa0c8" strokeWidth={4} /><rect x={-16} y={-46} width={32} height={18} fill="#2f5aa8" />
      {[-56, 52].map((x, i) => <g key={i} transform={`translate(${x},0)`}><path d="M-16,-26 L16,-26 L12,0 L-12,0 Z" fill="#fff" stroke="#8aa0c8" strokeWidth={4} />{[0, 1].map((k) => <path key={k} d={`M${-4 + k * 8},-34 q-6,-14 0,-26`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 + 0.4 * Math.sin(f / 15 + k)} />)}</g>)}
    </g>
  </g>
);

// 坐著冥想（閉眼）；who＝章魚／花枝（淺藍小烏賊）／軟絲（淺紫）。10/20 用戶指定三位：章魚、花枝、軟絲
// open＝眼睛張開（10/20 用戶：吐氣眼睛張開；吸氣閉眼）
export const SitMeditate: React.FC<{ fill: number; f: number; scale: number; who?: "octo" | "cuttle" | "reef"; open?: boolean }> = ({ fill, f, scale, who = "octo", open = false }) => {
  const ph = open ? "ready" : "out";
  return (
  <g>
    <ellipse cx={0} cy={0} rx={190 * scale} ry={40 * scale} fill="#2f5aa8" opacity={0.25} />
    <g transform={`translate(0,${-170 * scale}) scale(${(0.86 + 0.16 * fill) * scale})`}>
      {who === "octo" && <OctoV2 fill={0.25 + 0.5 * fill} phase={ph} f={f} look={LOOKS.octo} />}
      {who === "cuttle" && <g transform="translate(0,-60)"><Squid boy fill={0.25 + 0.5 * fill} phase={ph} f={f} look={LOOKS.squid} /></g>}
      {who === "reef" && <g transform="translate(0,-40)"><Squid kind="reef" boy fill={0.25 + 0.5 * fill} phase={ph} f={f} look={LOOKS.reef} /></g>}
    </g>
  </g>
  );
};

// 花瓣：吸氣往章魚身邊聚（k 0..1）；吐氣往外吹散再飄落（k 0..1）
const Petals: React.FC<{ f: number; mode: "in" | "out"; k: number }> = ({ f, mode, k }) => (
  <g>
    {Array.from({ length: 26 }, (_, i) => {
      const a = i * 0.97 + 0.3, far = 360 + (i % 5) * 70;
      let x: number, y: number;
      if (mode === "in") { const d = far * (1 - 0.72 * k); x = SEAT.x + Math.cos(a + k * 1.2) * d; y = SEAT.y - 200 + Math.sin(a + k * 1.2) * d * 0.75; }
      else { const d = 160 + 300 * Math.min(1, k * 1.4); x = SEAT.x + Math.cos(a) * d + Math.sin(f / 12 + i) * 20; y = SEAT.y - 200 + Math.sin(a) * d * 0.7 + 260 * k * k; }
      return <g key={i} transform={`translate(${x},${y}) rotate(${f * 3 + i * 40})`}><Petal r={12 + (i % 3) * 4} /></g>;
    })}
  </g>
);

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.16 Hanami Calm</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>🌸 {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// ── 確認圖：兩格 吸（花瓣聚過來）／吐（輕輕吹出去、花瓣雨）──
export const HanamiSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { mode: "in" as const, k: 0.65, fill: 0.7, big: "吸 2", en: "INHALE · 花瓣聚過來", label: "吸 4 秒：櫻花瓣慢慢聚到身邊" },
    { mode: "out" as const, k: 0.55, fill: 0.3, big: "吐 3", en: "EXHALE · 輕輕吹出去", label: "吐 6 秒：噘嘴輕輕吹，花瓣像雨飄落" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => (
        <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
            <HanamiScene f={f} />
            {/* 家人坐兩側（小一點）*/}
            <g transform="translate(320,1330)"><SitMeditate fill={p.fill} f={f} scale={0.3} who="cuttle" open={p.mode === "out"} /></g>
            <g transform="translate(770,1340)"><SitMeditate fill={p.fill} f={f} scale={0.3} who="reef" open={p.mode === "out"} /></g>
            <g transform={`translate(${SEAT.x},${SEAT.y})`}><SitMeditate fill={p.fill} f={f} scale={0.42} open={p.mode === "out"} /></g>
            {p.mode === "out" && <g transform={`translate(${SEAT.x + 50},${SEAT.y - 110})`}>{[0, 1, 2].map((k) => <path key={k} d={`M0,${k * 14 - 14} q40,-6 80,${k * 10 - 10}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />)}</g>}
            <Petals f={f} mode={p.mode} k={p.k} />
          </svg>
          <Hud score={p.mode === "in" ? 10 : 30} />
          <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ── 正式版（60 秒）：開場 5＋5 輪（吸 4 閉眼、花瓣聚過來／吐 6 張眼、輕輕吹出去）＋結尾 5 ──
// 花瓣位置一輪接一輪連續：吸氣從上一輪吹落的位置聚回身邊，吐氣從身邊吹出去再飄落。
export const HN_IN = 4, HN_OUT = 6, HN_START = 5, HN_N = 5, HN_END = 5;
export const HN_CYC = HN_IN + HN_OUT;
export const HN_DUR_S = HN_START + HN_N * HN_CYC + HN_END;
export const HN_DUR = Math.round(HN_DUR_S * 30);
const HSEG = (n: number, s: number) => HN_START + n * HN_CYC + (s ? HN_IN : 0);
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const PC = { x: SEAT.x, y: SEAT.y - 200 }; // 花瓣圍繞的中心
const NP = 30, SWIRL = 1.2;
const pFar = (i: number) => 360 + (i % 5) * 70;
const pAng = (i: number) => i * 0.97 + 0.3;
const ring = (i: number, a: number, d: number) => ({ x: PC.x + Math.cos(a) * d, y: PC.y + Math.sin(a) * d * 0.72 });
const gather = (i: number, a: number) => ring(i, a, pFar(i) * 0.28);
// 吐氣：從身邊往外吹（k 0..1），再像雨一樣往下飄
const blown = (i: number, a: number, k: number, f: number) => {
  const d0 = pFar(i) * 0.28, d1 = 460 + (i % 5) * 40, d = d0 + (d1 - d0) * Math.min(1, k * 1.4);
  const p = ring(i, a, d);
  return { x: p.x + Math.sin(f / 12 + i) * 20 * Math.sin(Math.PI * k), y: p.y + 260 * k * k };
};
const ES_LINES = ["Cierra los ojos. Inhala.", "Abre los ojos. Sopla suave.", "Inhala. Los pétalos se acercan.", "Exhala. Déjalos volar.", "Inhala, despacio.",
  "Exhala, suave.", "Inhala.", "Sóplalos lejos.", "La última. Inhala.", "Exhala, hasta el final."];
const EN_LINES = ["Close your eyes. Breathe in.", "Open your eyes. Blow gently.", "Breathe in. The petals come close.", "Breathe out. Let them fly.", "Breathe in, slowly.",
  "Breathe out, softly.", "Breathe in.", "Blow them away.", "Last one. Breathe in.", "Breathe out, all the way."];

// 前景草地（用戶：背景乾淨但地面要有層次）：深一層草坡＋擺動的草葉＋小花＋地上的落花
const Foreground: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M0,1560 Q300,1520 600,1560 Q850,1590 1080,1540 L1080,1920 L0,1920 Z" fill="#7fc466" />
    <path d="M0,1720 Q400,1680 760,1720 Q930,1740 1080,1700 L1080,1920 L0,1920 Z" fill="#6ab454" />
    {Array.from({ length: 34 }, (_, i) => {
      const x = (i * 157 + 40) % 1100 - 10, y = 1560 + ((i * 89) % 340), h = 26 + (i % 4) * 10, sw = Math.sin(f / 25 + i) * 6;
      return <path key={i} d={`M${x - 8},${y} Q${x - 4 + sw},${y - h} ${x + sw * 1.5},${y - h - 6} Q${x + 2},${y - h * 0.5} ${x + 8},${y} Z`} fill={i % 2 ? "#5aa846" : "#4c9a3c"} />;
    })}
    {Array.from({ length: 12 }, (_, i) => {
      const x = (i * 263 + 90) % 1000 + 40, y = 1600 + ((i * 131) % 280);
      return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 30 + i) * 8})`}>
        <path d={`M0,0 L0,24`} stroke="#4c9a3c" strokeWidth={4} />
        {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={Math.cos(k * 1.257) * 8} cy={Math.sin(k * 1.257) * 8} r={6} fill={i % 3 ? "#ffffff" : "#ffd0e0"} />)}
        <circle r={4} fill="#ffd84a" />
      </g>;
    })}
    {Array.from({ length: 22 }, (_, i) => <g key={i} transform={`translate(${(i * 211 + 30) % 1060},${1580 + ((i * 97) % 320)}) rotate(${i * 47}) scale(0.8)`} opacity={0.85}><Petal r={11} /></g>)}
  </g>
);

export const HanamiCalm: React.FC<{ lang?: "zh" | "en" | "es" }> = ({ lang = "zh" }) => {
  const es = lang === "es"; // 12/04 西文版：開頭改挑戰句、片尾導 20 分鐘長片
  const en = lang === "en" || es;
  const LINES = es ? ES_LINES : EN_LINES;
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < HN_START;
  const playEnd = HN_START + HN_N * HN_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(HN_N - 1, Math.floor((t - HN_START) / HN_CYC));
  const w = ready ? 0 : t - HSEG(n, 0);
  const isIn = !ready && !done && w < HN_IN;
  const wo = w - HN_IN, te = t - playEnd;
  const fill = isIn ? easeIO(w / HN_IN) : !ready && !done ? 1 - easeIO(wo / HN_OUT) : 0;
  const open = ready || done || !isIn; // 吸氣閉眼、吐氣張眼
  // 每片花瓣的位置
  const petal = (i: number) => {
    const a = pAng(i);
    if (ready) { const p = ring(i, a + Math.sin(f / 80) * 0.15, pFar(i)); return { ...p, o: interpolate(t, [0, 1], [0, 1], clamp) }; }
    if (done) { const p = blown(i, a + HN_N * SWIRL, 1, f); return { x: p.x + Math.sin(f / 15 + i) * 15 * Math.min(1, te), y: p.y + 70 * te, o: interpolate(te, [HN_END - 1.5, HN_END - 0.3], [1, 0], clamp) }; }
    if (isIn) {
      const S = n === 0 ? ring(i, a, pFar(i)) : blown(i, a + n * SWIRL, 1, f), G = gather(i, a + (n + 1) * SWIRL), k = easeIO(w / HN_IN);
      return { x: S.x + (G.x - S.x) * k, y: S.y + (G.y - S.y) * k, o: 1 };
    }
    return { ...blown(i, a + (n + 1) * SWIRL, easeIO(wo / HN_OUT), f), o: 1 };
  };
  const score = Array.from({ length: HN_N }, (_, m) => HSEG(m, 1) + HN_OUT).filter((a) => t >= a).length * 20 + (done ? 50 : 0);
  const remain = isIn ? Math.ceil(HN_IN - w - 0.001) : Math.ceil(HN_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, HN_START - 0.3, HN_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(te, [0.5, 1, HN_END - 0.4, HN_END], [0, 1, 1, 0], clamp);
  const lineIdx = n * 2 + (isIn ? 0 : 1);
  const blowing = !ready && !done && !isIn && wo < HN_OUT - 0.5;
  return (
    <AbsoluteFill style={{ background: "#bfe6ff" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <HanamiScene f={f} />
        <Foreground f={f} />
        <g transform="translate(320,1330)"><SitMeditate fill={fill} f={f} scale={0.3} who="cuttle" open={open} /></g>
        <g transform="translate(770,1340)"><SitMeditate fill={fill} f={f} scale={0.3} who="reef" open={open} /></g>
        <g transform={`translate(${SEAT.x},${SEAT.y})`}><SitMeditate fill={fill} f={f} scale={0.42} open={open} /></g>
        {blowing && <g transform={`translate(${SEAT.x + 50},${SEAT.y - 110})`} opacity={Math.min(1, wo / 0.4)}>{[0, 1, 2].map((k) => <path key={k} d={`M0,${k * 14 - 14} q40,-6 80,${k * 10 - 10}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={-f * 4} opacity={0.85} />)}</g>}
        {Array.from({ length: NP }, (_, i) => { const p = petal(i); return <g key={i} transform={`translate(${p.x},${p.y}) rotate(${f * 2 + i * 40})`} opacity={p.o}><Petal r={12 + (i % 3) * 4} /></g>; })}
      </svg>
      <Hud score={score} />
      {!ready && !done && <BigText c={C} top={330} k={isIn ? pulse : 1}
        zh={`${es ? (isIn ? "INHALA" : "EXHALA") : en ? (isIn ? "IN" : "OUT") : isIn ? "吸" : "吐"} ${remain}`}
        en={en ? LINES[lineIdx].toUpperCase() : isIn ? "INHALE · 閉眼，花瓣聚過來" : "EXHALE · 張眼，輕輕吹出去"} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 66 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {es ? <>¿De verdad<br />quieres calmarte?</> : en ? <>Hanami Calm<br />Blow the Petals</> : <>富士山野餐<br />吹櫻花冥想</>}
        <div style={{ marginTop: 18, fontSize: en ? 38 : 44, WebkitTextStroke: `9px ${INK}` }}>{es ? "Aguanta 5 respiraciones 🌸" : en ? "Inhale = gather · Exhale = blow" : "吸氣聚花瓣・吐氣輕輕吹"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{es ? <>¿Quieres más?<br />Reto de 20 min 🌸</> : en ? <>So peaceful<br />See you next spring 🌸</> : <>好舒服<br />明年春天再來 🌸</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/hanami/bgm.wav")} volume={0.25} />
      {Array.from({ length: HN_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(HSEG(m, 0))} durationInFrames={sec(HN_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.35} /></Sequence>
          <Sequence from={sec(HSEG(m, 1))} durationInFrames={sec(HN_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.35} /></Sequence>
          <Sequence from={sec(HSEG(m, 1))} durationInFrames={sec(HN_OUT)}><Audio src={staticFile("feelful/hanami/blow.wav")} volume={0.15} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/hanami/zh/hook.wav")} volume={0.9} />
        {[0, 1].map((i) => <Sequence key={"z" + i} from={sec(HSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/hanami/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/hanami/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile(`feelful/hanami/${lang}/hook.wav`)} volume={1} />
        {LINES.map((_, i) => <Sequence key={"e" + i} from={sec(HSEG(Math.floor(i / 2), i % 2) + 0.15)}><Audio src={staticFile(`feelful/hanami/${lang}/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile(`feelful/hanami/${lang}/end.wav`)} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
