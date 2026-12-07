// 鳥嘴披風（精緻版，照 public/mascots/herocape-原圖.webp）：「套上鳥嘴披風，瓶瓶罐罐都能變超人」的核心零件。
// 結構：背後喇叭狀長披風（多道褶、下襬波浪、內裡色）→ 兜帽（頂部兩角是鉚釘耳、往下包住臉兩側、肩部攤開接披風）
// → 臉部開口（V 形上緣，單獨展示時是亮面黑色護目罩；套到角色身上時開口露出角色的臉）→ 正中鳥嘴（上下兩色、高光、尖端往下壓進開口）。
// HeroCape 元件：color（主色）、dark（陰影）、light（高光）、lining（內裡）、visor＝true 時畫黑色護目罩。座標原點＝臉部開口中心，整體約 600 寬。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const LINE = "#2a1d24";

export type CapeColors = { color: string; dark: string; light: string; lining: string };
// 鳥嘴一律黃色（用戶 2026-10-18），不跟披風顏色走
export type BeakColors = { color: string; dark: string; light: string };
export const BEAK: BeakColors = { color: "#f6c335", dark: "#d99a1f", light: "#fff0b0" };
// 角色本身是黃色系（蜂蜜、咖啡…）時鳥嘴會撞色 → 改用深一點的橘金色（用戶：鳥嘴遇到黃色要變深一點）
export const BEAK_DEEP: BeakColors = { color: "#e0821c", dark: "#b25e0c", light: "#ffc77a" };
const isYellowish = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.15) return false;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
  return h >= 30 && h <= 70;
};
export const beakFor = (bodyColor: string) => (isYellowish(bodyColor) ? BEAK_DEEP : BEAK);
export const CAPE_RED: CapeColors = { color: "#d9433f", dark: "#a92e32", light: "#f07a6e", lining: "#7a1f28" };

// 套在角色身上用的兜帽：下緣中間不連起來（用戶：披風中間不用連起來）
export const HOOD_OPEN = "M-268,-150 C-292,-160 -300,-128 -290,-100 C-305,-20 -300,60 -262,110 C-245,140 -222,160 -198,172 C-210,100 -212,20 -205,-40 C-200,-95 -150,-118 -95,-112 C-60,-108 -30,-85 0,-48 C30,-85 60,-108 95,-112 C150,-118 200,-95 205,-40 C212,20 210,100 198,172 C222,160 245,140 262,110 C300,60 305,-20 290,-100 C300,-128 292,-160 268,-150 C230,-175 170,-170 120,-150 L-120,-150 C-170,-170 -230,-175 -268,-150 Z";
// 臉部開口外框（V 形上緣、圓底）—— 單獨展示（visor）時用
export const FACE_HOLE = "M-205,-40 C-200,-95 -150,-118 -95,-112 C-60,-108 -30,-85 0,-48 C30,-85 60,-108 95,-112 C150,-118 200,-95 205,-40 C212,40 190,110 140,140 C80,172 -80,172 -140,140 C-190,110 -212,40 -205,-40 Z";

// part：all＝整件；back＝只畫披風（放在角色身體後面）；front＝只畫兜帽＋鉚釘＋鳥嘴（放在角色身體前面，開口露出 children）
export const HeroCape: React.FC<{ c?: CapeColors; visor?: boolean; sway?: number; part?: "all" | "back" | "front"; bottom?: number; beak?: BeakColors; children?: React.ReactNode }> = ({ c = CAPE_RED, visor = true, sway = 0, part = "all", bottom = 452, beak = BEAK, children }) => {
  const ky = (bottom - 90) / (452 - 90); // 披風下襬拉到指定高度（用戶：披風要到標籤下緣）
  const sw = Math.sin(sway) * 8;
  return (
    <g>
      {part !== "front" && <g transform={`translate(0,90) scale(1,${ky}) translate(0,-90)`}>
      {/* ── 披風（最後面）── */}
      <path d={`M-230,90 C-310,160 -360,300 -390,${410 + sw} C-300,${400 + sw} -270,${425 + sw} -245,${438} C-200,${418} -165,${440} -130,${448} C-90,${430} -45,${450} 0,${452} C45,${450} 90,${430} 130,${448} C165,${440} 200,${418} 245,${438} C270,${425 - sw} 300,${400 - sw} 390,${410 - sw} C360,300 310,160 230,90 Z`}
        fill={c.color} stroke={LINE} strokeWidth={8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {/* 下襬內裡（翻出來的一點點）*/}
      {[-1, 1].map((d) => <path key={d} d={`M${d * 390},${410 - d * sw} C${d * 355},${392} ${d * 315},${400} ${d * 285},${418} C${d * 310},${428} ${d * 340},${420} ${d * 390},${410 - d * sw} Z`} fill={c.lining} stroke={LINE} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
      {/* 褶子 */}
      {[-200, -120, -40, 40, 120, 200].map((x, i) => <path key={i} d={`M${x * 0.55},${150 + Math.abs(x) * 0.1} C${x * 0.7},${250} ${x * 0.95},${340} ${x * 1.02},${425}`} stroke={c.dark} strokeWidth={6} vectorEffect="non-scaling-stroke" fill="none" strokeLinecap="round" opacity={0.75} />)}
      {/* 左側高光 */}
      <path d="M-250,170 C-280,240 -300,320 -310,385" stroke={c.light} strokeWidth={10} vectorEffect="non-scaling-stroke" fill="none" strokeLinecap="round" opacity={0.55} />

      </g>}
      {part !== "back" && <>
      {/* ── 兜帽 ── */}
      {visor
        ? <path d="M-268,-150 C-292,-160 -300,-128 -290,-100 C-305,-20 -300,60 -262,110 C-230,150 -170,170 -120,175 L120,175 C170,170 230,150 262,110 C300,60 305,-20 290,-100 C300,-128 292,-160 268,-150 C230,-175 170,-170 120,-150 L-120,-150 C-170,-170 -230,-175 -268,-150 Z"
          fill={c.color} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
        : /* 套在角色身上：兜帽下緣中間不連起來（兩側垂片＋臉上方的帽沿），臉和身體直接露出 */
          <path d={HOOD_OPEN} fill={c.color} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />}
      {/* 兜帽頂部高光＋側面陰影 */}
      <path d="M-240,-138 C-190,-158 -150,-150 -130,-140" stroke={c.light} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M-282,-60 C-288,10 -275,70 -245,110" stroke={c.dark} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d="M282,-60 C288,10 275,70 245,110" stroke={c.dark} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />

      {/* ── 臉部開口：護目罩（或角色的臉）── */}
      {visor ? <g>
        <path d={FACE_HOLE} fill="#2b2b33" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-175,-50 C-170,-85 -140,-98 -110,-96 C-140,-70 -160,-20 -165,40 C-180,10 -180,-20 -175,-50 Z" fill="#c98a5e" opacity={0.85} />
        <path d="M-150,95 C-80,130 80,130 150,95" stroke="#4a4a56" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
      </g> : <g>
        {children}
      </g>}

      {/* ── 鉚釘耳（兜帽頂部兩角）── */}
      {[-1, 1].map((d) => (
        <g key={"r" + d} transform={`translate(${d * 222},-118)`}>
          <circle r={34} fill={c.dark} stroke={LINE} strokeWidth={6} />
          <circle r={22} fill="#3a2a30" />
          <circle cx={-7} cy={-8} r={9} fill="#ffffff" />
          <circle cx={9} cy={8} r={3.5} fill="#ffffff" opacity={0.7} />
        </g>
      ))}

      {/* ── 鳥嘴（上半亮、下半暗，尖端壓進開口 V 字）── */}
      <path d="M-118,-150 C-92,-198 -34,-246 0,-256 C34,-246 92,-198 118,-150 C95,-118 50,-82 0,-30 C-50,-82 -95,-118 -118,-150 Z" fill={beak.color} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M0,-256 C34,-246 92,-198 118,-150 C95,-118 50,-82 0,-30 Z" fill={beak.dark} opacity={0.55} />
      <path d="M-118,-150 C-80,-140 -40,-138 0,-140 C40,-138 80,-140 118,-150" stroke={LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M0,-252 L0,-142" stroke={LINE} strokeWidth={4} opacity={0.35} />
      <path d="M-82,-188 C-60,-212 -30,-222 -12,-222 C-30,-205 -48,-190 -60,-170 Z" fill="#ffffff" opacity={0.7} />
      <circle cx={-26} cy={-118} r={5} fill={LINE} /><circle cx={26} cy={-118} r={5} fill={LINE} />
      </>}
    </g>
  );
};

export const HeroCapeSheet: React.FC = () => {
  const f = useCurrentFrame();
  const spark = (x: number, y: number, r: number) => <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill="#e07a6e" stroke={LINE} strokeWidth={4} />;
  return (
    <AbsoluteFill style={{ background: "#fbf8f6" }}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        <defs><filter id="capeShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#2a1d24" floodOpacity="0.18" /></filter></defs>
        {spark(150, 170, 42)}{spark(860, 190, 38)}
        {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${790 + Math.cos(k) * 26},${70 + Math.sin(k) * 26} l${Math.cos(k) * 22},${Math.sin(k) * 22}`} stroke={LINE} strokeWidth={4} strokeLinecap="round" />)}
        <g transform="translate(500,430) scale(1.1)" filter="url(#capeShadow)"><HeroCape sway={f / 12} /></g>
      </svg>
    </AbsoluteFill>
  );
};

// ── 套上披風的罐子（蜂蜜罐）：披風在後 → 罐身 → 兜帽在前，臉從開口露出來 ──
const JAR = { glass: "#f4b942", deep: "#d9902a", light: "#fde3a3", lid: "#f6efe2", lidD: "#d8cdb8" };
const JarFace: React.FC = () => (
  <g>
    {/* 臉直接畫在罐身上（兜帽下方是開的）；眼睛嘴巴放大、往下移 */}
    {[-1, 1].map((d) => <g key={d}>
      <ellipse cx={d * 88} cy={78} rx={40} ry={47} fill={LINE} />
      <circle cx={d * 88 - 13} cy={60} r={16} fill="#ffffff" /><circle cx={d * 88 + 13} cy={100} r={6.5} fill="#ffffff" />
      <ellipse cx={d * 150} cy={150} rx={36} ry={19} fill="#f2848f" opacity={0.7} />
    </g>)}
    <path d="M-52,142 Q0,220 52,142 Z" fill="#8a2f3a" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-28,182 Q0,202 28,182 Q0,170 -28,182 Z" fill="#f08a9a" />
  </g>
);
export const JarHero: React.FC<{ sway?: number }> = ({ sway = 0 }) => (
  <g>
    <HeroCape part="back" sway={sway} bottom={600} />
    {/* 罐身：往上長出肩膀和瓶口（披風綁在胸口），往下比披風長 */}
    {[-75, 75].map((x) => <path key={x} d={`M${x - 36},640 L${x - 32},694 Q${x},710 ${x + 32},694 L${x + 36},640 Z`} fill={JAR.deep} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />)}
    <path d="M-150,-372 L150,-372 L150,-340 C215,-328 240,-290 240,-240 L240,590 Q240,660 170,660 L-170,660 Q-240,660 -240,590 L-240,-240 C-240,-290 -215,-328 -150,-340 Z" fill={JAR.glass} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-208,-250 C-214,-200 -214,-170 -210,-140" stroke={JAR.light} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} />
    <path d="M-208,240 C-214,380 -210,500 -190,600" stroke={JAR.light} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} />
    {/* 瓶口螺紋＋蓋子 */}
    <rect x={-128} y={-404} width={256} height={40} fill={JAR.deep} stroke={LINE} strokeWidth={7} />
    <rect x={-155} y={-478} width={310} height={80} rx={22} fill={JAR.lid} stroke={LINE} strokeWidth={8} />
    {[-100, -50, 0, 50, 100].map((x) => <path key={x} d={`M${x},-470 L${x},-406`} stroke={JAR.lidD} strokeWidth={6} />)}
    {/* 標籤（在披風下面露出來的那段）*/}
    <rect x={-130} y={490} width={260} height={100} rx={18} fill={JAR.lid} stroke={LINE} strokeWidth={6} />
    <text x={0} y={556} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={44} fill={JAR.deep}>HONEY</text>
    <HeroCape part="front" visor={false} sway={sway} beak={beakFor(JAR.glass)}><JarFace /></HeroCape>
  </g>
);

export const JarHeroSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#fbf8f6" }}>
      <svg width={1000} height={1300} viewBox="0 0 1000 1300">
        <defs><filter id="jarShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#2a1d24" floodOpacity="0.18" /></filter></defs>
        <g transform="translate(500,540) scale(0.95)" filter="url(#jarShadow)"><JarHero sway={f / 12} /></g>
      </svg>
    </AbsoluteFill>
  );
};

// ── 通用：任何瓶瓶罐罐套上鳥嘴披風（同一套比例：披風綁胸口、兜帽下緣不連、披風到標籤下緣 y=600、瓶身比披風長）──
type Pal = { body: string; deep: string; light: string; cap: string; capD: string; cape: CapeColors };
const cape = (color: string, dark: string, light: string, lining: string): CapeColors => ({ color, dark, light, lining });
export type Vessel = { key: string; name: string; label: string; tag: [string, string]; pal: Pal; Shape: React.FC<{ p: Pal }> };
const BODY = (p: Pal, d: string) => <path d={d} fill={p.body} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />;
const SHINE = (p: Pal) => <><path d="M-205,-240 C-212,-190 -212,-160 -208,-130" stroke={p.light} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} /><path d="M-205,240 C-212,380 -208,480 -192,580" stroke={p.light} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} /></>;
export const VESSELS: Vessel[] = [
  { key: "pill", name: "PILL BOTTLE", label: "VITAMIN", tag: ["TINY HELPER", "HEALTH BLAST"],
    pal: { body: "#a6e3cf", deep: "#4fa58b", light: "#dcf5ec", cap: "#5fb39c", capD: "#3f8a74", cape: cape("#4fa58b", "#357a66", "#8fd3bd", "#2a5f50") },
    Shape: ({ p }) => <g>{BODY(p, "M-220,-330 L220,-330 Q240,-330 240,-300 L240,590 Q240,660 170,660 L-170,660 Q-240,660 -240,590 L-240,-300 Q-240,-330 -220,-330 Z")}{SHINE(p)}
      <rect x={-200} y={-440} width={400} height={118} rx={30} fill={p.cap} stroke={LINE} strokeWidth={8} />
      {[-140, -84, -28, 28, 84, 140].map((x) => <path key={x} d={`M${x},-430 L${x},-332`} stroke={p.capD} strokeWidth={8} />)}</g> },
  { key: "flask", name: "WATER FLASK", label: "WATER", tag: ["COOL REFRESHER", "ALWAYS ACTIVE"],
    pal: { body: "#b3d6f5", deep: "#4f8fcf", light: "#e2f0fc", cap: "#6fa3db", capD: "#4a7fbd", cape: cape("#4f8fcf", "#386fa8", "#8fbde8", "#2b5684") },
    Shape: ({ p }) => <g>{BODY(p, "M-110,-372 L110,-372 L118,-330 C215,-310 240,-260 240,-200 L240,590 Q240,660 170,660 L-170,660 Q-240,660 -240,590 L-240,-200 C-240,-260 -215,-310 -118,-330 Z")}{SHINE(p)}
      <rect x={-96} y={-450} width={192} height={84} rx={20} fill={p.cap} stroke={LINE} strokeWidth={8} />
      <path d="M-96,-426 C-190,-436 -200,-350 -130,-342" stroke={LINE} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M-96,-426 C-190,-436 -200,-350 -130,-342" stroke={p.cap} strokeWidth={10} fill="none" strokeLinecap="round" /></g> },
  { key: "coffee", name: "COFFEE CUP", label: "COFFEE", tag: ["ENERGY BOOST", "WARM & COZY"],
    pal: { body: "#f6dc86", deep: "#c7932f", light: "#fbefc0", cap: "#fff4d8", capD: "#e2c995", cape: cape("#e0a83a", "#b88227", "#f2cb72", "#8a5f1a") },
    Shape: ({ p }) => <g>{BODY(p, "M-250,-330 L250,-330 L215,610 Q212,660 165,660 L-165,660 Q-212,660 -215,610 Z")}
      <path d="M-238,280 L238,280 L228,470 L-228,470 Z" fill={p.deep} stroke={LINE} strokeWidth={6} opacity={0.85} />
      <rect x={-275} y={-370} width={550} height={56} rx={22} fill={p.cap} stroke={LINE} strokeWidth={8} />
      <path d="M-240,-370 Q0,-470 240,-370 Z" fill={p.cap} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      <rect x={40} y={-436} width={90} height={22} rx={11} fill={LINE} /></g> },
  { key: "soup", name: "SOUP POT", label: "SOUP", tag: ["WARM HEARTED", "SOUPY SMILES"],
    pal: { body: "#c0b0ec", deep: "#7a63c2", light: "#e3daf8", cap: "#9a85d8", capD: "#6c56b2", cape: cape("#7a63c2", "#5b47a0", "#ad9be3", "#3f2f75") },
    Shape: ({ p }) => <g>
      {[-1, 1].map((d) => <g key={d}><path d={`M${d * 238},-200 C${d * 330},-210 ${d * 335},-90 ${d * 240},-80`} stroke={LINE} strokeWidth={40} fill="none" strokeLinecap="round" /><path d={`M${d * 238},-200 C${d * 330},-210 ${d * 335},-90 ${d * 240},-80`} stroke={p.cap} strokeWidth={22} fill="none" strokeLinecap="round" /></g>)}
      {BODY(p, "M-250,-320 L250,-320 L245,560 Q240,660 140,660 L-140,660 Q-240,660 -245,560 Z")}{SHINE(p)}
      <path d="M-285,-320 C-250,-430 250,-430 285,-320 Z" fill={p.cap} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={0} cy={-418} rx={44} ry={24} fill={p.light} stroke={LINE} strokeWidth={7} /></g> },
  { key: "boba", name: "BOBA CUP", label: "BOBA", tag: ["SWEET & BUBBLY", "POP OF JOY"],
    pal: { body: "#f8bfd3", deep: "#d9709a", light: "#fde2ec", cap: "#fde8f0", capD: "#efc3d4", cape: cape("#d9709a", "#b4527b", "#f0a3c2", "#83385a") },
    Shape: ({ p }) => <g>
      <rect x={10} y={-640} width={48} height={300} rx={16} fill={p.deep} stroke={LINE} strokeWidth={7} transform="rotate(10,34,-490)" />
      {BODY(p, "M-250,-330 L250,-330 L215,610 Q212,660 165,660 L-165,660 Q-212,660 -215,610 Z")}
      {[[-150, 625], [-90, 638], [-30, 625], [30, 638], [90, 625], [150, 612]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="#5a3a2e" stroke={LINE} strokeWidth={4} />)}
      <rect x={-275} y={-370} width={550} height={50} rx={20} fill={p.cap} stroke={LINE} strokeWidth={8} />
      <path d="M-250,-370 C-240,-520 240,-520 250,-370 Z" fill={p.cap} stroke={LINE} strokeWidth={8} opacity={0.95} /></g> },
  { key: "soda", name: "SODA BOTTLE", label: "SODA", tag: ["FIZZY FUN", "HAPPY BUBBLES"],
    pal: { body: "#f8be98", deep: "#df7e4c", light: "#fde0cc", cap: "#e6915f", capD: "#b9663a", cape: cape("#df7e4c", "#b65f33", "#f2a983", "#7f3f1f") },
    Shape: ({ p }) => <g>{BODY(p, "M-70,-500 L70,-500 L80,-400 C215,-360 240,-280 240,-200 L240,590 Q240,660 170,660 L-170,660 Q-240,660 -240,590 L-240,-200 C-240,-280 -215,-360 -80,-400 Z")}{SHINE(p)}
      <path d="M-86,-560 L86,-560 L80,-496 L-80,-496 Z" fill={p.cap} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      {[-56, -28, 0, 28, 56].map((x) => <path key={x} d={`M${x},-556 L${x},-500`} stroke={p.capD} strokeWidth={5} />)}</g> },
];

export const VesselHero: React.FC<{ v: Vessel; sway?: number }> = ({ v, sway = 0 }) => {
  const p = v.pal;
  return (
    <g>
      <HeroCape part="back" c={p.cape} sway={sway} bottom={600} />
      {[-75, 75].map((x) => <path key={x} d={`M${x - 36},640 L${x - 32},694 Q${x},710 ${x + 32},694 L${x + 36},640 Z`} fill={p.deep} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />)}
      <v.Shape p={p} />
      <rect x={-140} y={490} width={280} height={100} rx={18} fill="#fffaf2" stroke={LINE} strokeWidth={6} />
      <text x={0} y={556} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={v.label.length > 6 ? 36 : 44} fill={p.deep}>{v.label}</text>
      <HeroCape part="front" visor={false} c={p.cape} sway={sway} beak={beakFor(p.body)}><JarFace /></HeroCape>
    </g>
  );
};

export const HappyBottlesV2: React.FC = () => {
  const f = useCurrentFrame();
  const tc = ["#f26b5b", "#f58a4e", "#f5b83d", "#7cc77a", "#5aa9e6", "#9a7be8", "#f287b3"];
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat, Arial Black, sans-serif", fontWeight: 900, fontSize: 104 }}>
        {"HAPPY BOTTLES".split("").map((ch, i) => <span key={i} style={{ color: tc[i % tc.length], WebkitTextStroke: "10px #2a1d24", paintOrder: "stroke fill" }}>{ch}</span>)}
      </div>
      <svg width={1200} height={1700} viewBox="0 0 1200 1700" style={{ position: "absolute" }}>
        {VESSELS.map((v, i) => {
          const cx = 200 + (i % 3) * 400, cy = i < 3 ? 520 : 1200;
          return <g key={v.key}>
            <g transform={`translate(${cx},${cy}) scale(0.36)`}><VesselHero v={v} sway={f / 12 + i} /></g>
            <text x={cx} y={cy + 300} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={42} fill="#111">{v.name}</text>
            <text x={cx} y={cy + 342} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={25} fill="#222">{v.tag[0]}</text>
            <text x={cx} y={cy + 372} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={25} fill="#222">{v.tag[1]}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ── 披風展開＝翅膀（用戶：披風休息時垂下；展開變翅膀，參考 mascots/herocape-翅膀參考.png）──
// open：0＝收起、1＝全開；flap：拍動角度（做動畫用）。從肩膀（±200, 150）往兩側上揚，三層羽毛，底下一片小尾羽。
export const CapeWings: React.FC<{ c?: CapeColors; open?: number; flap?: number }> = ({ c = CAPE_RED, open = 1, flap = 0 }) => {
  // 用戶：翅膀「上面長、中間一般、下面短，最下面的小披風更短」——三片寬羽毛像手指一樣上下排，往外伸
  const feather = (len: number, w: number) => `M0,${-w / 2} C${len * 0.45},${-w * 0.62} ${len * 0.85},${-w * 0.5} ${len},${-w * 0.08} C${len * 1.02},${w * 0.12} ${len * 0.92},${w * 0.4} ${len * 0.78},${w * 0.46} C${len * 0.5},${w * 0.56} ${len * 0.2},${w * 0.54} 0,${w / 2} Z`;
  // 三片從同一個肩點像扇子張開：上片最往上翹、中片斜上、下片接近水平
  const rows = [{ y: 0, a: -42, len: 520, w: 128 }, { y: 34, a: -20, len: 400, w: 118 }, { y: 66, a: 2, len: 280, w: 106 }]; // 用戶：張開更長才飛得起來
  return (
    <g>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 205},60) scale(${d},1) rotate(${-flap * open})`}>
          {/* 最下面的小披風（更短，往下斜）*/}
          <path d="M-10,110 C40,116 84,136 104,176 C86,188 72,186 60,200 C46,188 30,192 18,206 C8,186 -4,160 -10,140 Z" fill={c.dark} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
          {/* 三片羽毛：下（短）→ 中 → 上（長），上面的蓋在下面的上 */}
          {rows.slice().reverse().map((r, i) => (
            <g key={i} transform={`translate(0,${r.y}) rotate(${r.a * open})`}>
              <path d={feather(r.len * (0.35 + 0.65 * open), r.w)} fill={c.color} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
              <path d={`M18,${-r.w * 0.18} C${r.len * 0.35},${-r.w * 0.3} ${r.len * 0.65},${-r.w * 0.26} ${r.len * 0.82},${-r.w * 0.06}`} stroke={c.light} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

// 展開版：同一個角色，披風換成翅膀
export const VesselHeroWings: React.FC<{ v: Vessel; flap?: number }> = ({ v, flap = 0 }) => {
  const p = v.pal;
  return (
    <g>
      <CapeWings c={p.cape} flap={flap} />
      {[-75, 75].map((x) => <path key={x} d={`M${x - 36},640 L${x - 32},694 Q${x},710 ${x + 32},694 L${x + 36},640 Z`} fill={p.deep} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />)}
      <v.Shape p={p} />
      <rect x={-140} y={490} width={280} height={100} rx={18} fill="#fffaf2" stroke={LINE} strokeWidth={6} />
      <text x={0} y={556} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={v.label.length > 6 ? 36 : 44} fill={p.deep}>{v.label}</text>
      <HeroCape part="front" visor={false} c={p.cape} beak={beakFor(p.body)}><JarFace /></HeroCape>
    </g>
  );
};

const HONEY: Vessel = { key: "honey", name: "HONEY JAR", label: "HONEY", tag: ["", ""],
  pal: { body: "#f4b942", deep: "#d9902a", light: "#fde3a3", cap: "#f6efe2", capD: "#d8cdb8", cape: CAPE_RED },
  Shape: ({ p }) => <g>{BODY(p, "M-150,-372 L150,-372 L150,-340 C215,-328 240,-290 240,-240 L240,590 Q240,660 170,660 L-170,660 Q-240,660 -240,590 L-240,-240 C-240,-290 -215,-328 -150,-340 Z")}{SHINE(p)}
    <rect x={-128} y={-404} width={256} height={40} fill={p.deep} stroke={LINE} strokeWidth={7} />
    <rect x={-155} y={-478} width={310} height={80} rx={22} fill={p.cap} stroke={LINE} strokeWidth={8} />
    {[-100, -50, 0, 50, 100].map((x) => <path key={x} d={`M${x},-470 L${x},-406`} stroke={p.capD} strokeWidth={6} />)}</g> };

// 對照：休息（披風）vs 展開（翅膀）
export const CapeModesSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#fbf8f6" }}>
      <svg width={1800} height={1100} viewBox="0 0 1800 1100">
        <g transform="translate(420,500) scale(0.62)"><VesselHero v={HONEY} sway={f / 12} /></g>
        <g transform="translate(1260,520) scale(0.62)"><VesselHeroWings v={HONEY} flap={0} /></g>
        <text x={420} y={1050} textAnchor="middle" fontFamily='"PingFang TC", sans-serif' fontWeight={900} fontSize={48} fill={LINE}>休息：披風垂下</text>
        <text x={1260} y={1050} textAnchor="middle" fontFamily='"PingFang TC", sans-serif' fontWeight={900} fontSize={48} fill={LINE}>展開：變成翅膀</text>
      </svg>
    </AbsoluteFill>
  );
};

// 六隻展開翅膀版（翅膀很寬，格子放大、角色縮小一點）
export const HappyBottlesWings: React.FC = () => {
  const tc = ["#f26b5b", "#f58a4e", "#f5b83d", "#7cc77a", "#5aa9e6", "#9a7be8", "#f287b3"];
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat, Arial Black, sans-serif", fontWeight: 900, fontSize: 110 }}>
        {"HAPPY BOTTLES".split("").map((ch, i) => <span key={i} style={{ color: tc[i % tc.length], WebkitTextStroke: "10px #2a1d24", paintOrder: "stroke fill" }}>{ch}</span>)}
      </div>
      <svg width={1800} height={1700} viewBox="0 0 1800 1700" style={{ position: "absolute" }}>
        {VESSELS.map((v, i) => {
          const cx = 300 + (i % 3) * 600, cy = i < 3 ? 540 : 1220;
          return <g key={v.key}>
            <g transform={`translate(${cx},${cy}) scale(0.33)`}><VesselHeroWings v={v} /></g>
            <text x={cx} y={cy + 290} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={46} fill="#111">{v.name}</text>
            <text x={cx} y={cy + 334} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={27} fill="#222">{v.tag[0]}</text>
            <text x={cx} y={cy + 366} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={27} fill="#222">{v.tag[1]}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
