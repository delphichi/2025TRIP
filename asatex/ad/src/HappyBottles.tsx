// HAPPY BOTTLES：「套上鳥嘴披風，瓶瓶罐罐都能變超人」系列（照 public/mascots/happybottles-原圖.webp 重畫）。
// 共用零件 HeroCape＝背後披風＋臉上兜帽（往下兩翼包住臉、中間尖）＋正中鳥嘴＋兩側鉚釘；各容器只畫身體和蓋子。
// 新角色＝加一個 Vessel（body／lid 形狀＋色票），套 HeroCape 就完成。
// 六隻：Pill Bottle 藥罐（綠）、Water Flask 水壺（藍）、Coffee Cup 咖啡杯（黃）、Soup Pot 湯鍋（紫）、Boba Cup 珍奶杯（粉）、Soda Bottle 汽水瓶（橘）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const LINE = "#2a2340";
type Pal = { body: string; dark: string; light: string; cape: string };
const PALS: Record<string, Pal> = {
  pill: { body: "#9fdcc8", dark: "#5fb39c", light: "#cdeee3", cape: "#56a68f" },
  flask: { body: "#a9cdf2", dark: "#6fa3db", light: "#d6e8fa", cape: "#5e93cf" },
  coffee: { body: "#f7e08a", dark: "#e4bd45", light: "#fbefbd", cape: "#e2b43a" },
  soup: { body: "#b7a6e6", dark: "#8873cc", light: "#d9cff5", cape: "#7a63c2" },
  boba: { body: "#f6b6cd", dark: "#e486a8", light: "#fbd9e6", cape: "#de7aa0" },
  soda: { body: "#f6b48c", dark: "#e58a5a", light: "#fbd5bd", cape: "#df7e4c" },
};

// ── 共用：鳥嘴兜帽披風（座標以臉中心 0,0；w＝臉寬一半）──
export const HeroCape: React.FC<{ pal: Pal; w: number; top: number; back?: boolean; arms?: number }> = ({ pal, w, top, back = false, arms = 20 }) => back ? (
  <g>
    {[-1, 1].map((d) => (
      <path key={d} d={`M${d * (w - 10)},${top + 70} C${d * (w + 60)},${top + 150} ${d * (w + 70)},${top + 260} ${d * (w + 50)},${top + 330} C${d * (w + 25)},${top + 305} ${d * (w + 10)},${top + 315} ${d * (w - 5)},${top + 340} C${d * (w - 15)},${top + 250} ${d * (w - 25)},${top + 160} ${d * (w - 40)},${top + 110} Z`} fill={pal.cape} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
    ))}
    {/* 小手 */}
    {[-1, 1].map((d) => (
      <path key={"h" + d} d={`M${d * (w - 6)},${top + 170} C${d * (w + 30)},${top + 150 - arms} ${d * (w + 46)},${top + 120 - arms * 1.5} ${d * (w + 56)},${top + 100 - arms * 2} C${d * (w + 70)},${top + 96 - arms * 2} ${d * (w + 74)},${top + 112 - arms * 2} ${d * (w + 66)},${top + 124 - arms * 1.8} C${d * (w + 50)},${top + 160 - arms} ${d * (w + 26)},${top + 200} ${d * (w - 6)},${top + 210} Z`} fill={pal.body} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
    ))}
  </g>
) : (
  <g>
    {/* 兜帽：從頂端往下兩翼包住臉、中間往下尖 */}
    <path d={`M${-w},${top} C${-w - 6},${top + 70} ${-w + 6},${top + 130} ${-w + 30},${top + 160} C${-w + 50},${top + 120} ${-60},${top + 96} ${-34},${top + 92} L0,${top + 130} L34,${top + 92} C60,${top + 96} ${w - 50},${top + 120} ${w - 30},${top + 160} C${w - 6},${top + 130} ${w + 6},${top + 70} ${w},${top} Z`}
      fill={pal.cape} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${-w + 20},${top + 14} C${-w / 2},${top + 4} ${w / 2},${top + 4} ${w - 20},${top + 14}`} stroke={pal.light} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
    {/* 鳥嘴 */}
    <path d={`M-40,${top + 6} Q0,${top - 6} 40,${top + 6} L0,${top + 80} Z`} fill="#f6c335" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M-30,${top + 18} Q0,${top + 30} 30,${top + 18}`} stroke={LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M-26,${top + 10} Q-12,${top + 5} -4,${top + 7}`} stroke={pal.light} strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* 兩側鉚釘 */}
    {[-1, 1].map((d) => <g key={d}><circle cx={d * (w - 36)} cy={top + 46} r={15} fill={pal.light} stroke={LINE} strokeWidth={5} /><circle cx={d * (w - 36)} cy={top + 46} r={6} fill={pal.dark} /><circle cx={d * (w - 40)} cy={top + 41} r={3.5} fill="#ffffff" /></g>)}
  </g>
);

// 臉：笑眼或圓眼＋腮紅＋張嘴笑
const Face: React.FC<{ y: number; eyes: "happy" | "round" | "lash" }> = ({ y, eyes }) => (
  <g>
    {[-1, 1].map((d) => eyes === "happy"
      ? <path key={d} d={`M${d * 44 - 20},${y} Q${d * 44},${y - 20} ${d * 44 + 20},${y}`} stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
      : <g key={d}><ellipse cx={d * 44} cy={y - 4} rx={15} ry={18} fill={LINE} /><circle cx={d * 44 - 5} cy={y - 11} r={6} fill="#fff" /><circle cx={d * 44 + 5} cy={y + 3} r={2.5} fill="#fff" />
        {eyes === "lash" && <path d={`M${d * 58},${y - 18} l${d * 10},-8 M${d * 60},${y - 8} l${d * 12},-3`} stroke={LINE} strokeWidth={4} strokeLinecap="round" />}</g>)}
    {[-1, 1].map((d) => <ellipse key={"b" + d} cx={d * 72} cy={y + 24} rx={17} ry={10} fill="#f59aaf" opacity={0.75} />)}
    <path d={`M-22,${y + 20} Q0,${y + 54} 22,${y + 20} Z`} fill="#8a2f3a" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M-11,${y + 36} Q0,${y + 44} 11,${y + 36} Q0,${y + 31} -11,${y + 36} Z`} fill="#f08a9a" />
  </g>
);

// ── 六種容器（身體＋蓋子），座標：身體中心 x=0，臉在 y≈0 附近 ──
type V = { key: string; name: string; tag: [string, string]; eyes: "happy" | "round" | "lash"; w: number; top: number; Body: React.FC<{ p: Pal; f: number }> };
const VESSELS: V[] = [
  { key: "pill", name: "PILL BOTTLE", tag: ["TINY HELPER", "HEALTH BLAST"], eyes: "happy", w: 118, top: -90, Body: ({ p }) => <g>
    <rect x={-122} y={-110} width={244} height={250} rx={48} fill={p.body} stroke={LINE} strokeWidth={7} />
    <rect x={-104} y={-160} width={208} height={56} rx={16} fill={p.dark} stroke={LINE} strokeWidth={7} />
    {[-70, -35, 0, 35, 70].map((x) => <path key={x} d={`M${x},-154 L${x},-110`} stroke={LINE} strokeWidth={4} opacity={0.45} />)}
    <rect x={-90} y={60} width={180} height={50} rx={12} fill={p.light} opacity={0.7} />
  </g> },
  { key: "flask", name: "WATER FLASK", tag: ["COOL REFRESHER", "ALWAYS ACTIVE"], eyes: "round", w: 120, top: -86, Body: ({ p }) => <g>
    <path d="M-60,-150 L60,-150 L66,-118 C130,-104 136,-60 134,-20 L130,110 Q126,146 92,146 L-92,146 Q-126,146 -130,110 L-134,-20 C-136,-60 -130,-104 -66,-118 Z" fill={p.body} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-46} y={-188} width={92} height={42} rx={12} fill={p.dark} stroke={LINE} strokeWidth={7} />
    <path d="M-46,-176 C-90,-180 -96,-140 -64,-136" stroke={LINE} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M-46,-176 C-90,-180 -96,-140 -64,-136" stroke={p.dark} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g> },
  { key: "coffee", name: "COFFEE CUP", tag: ["ENERGY BOOST", "WARM & COZY"], eyes: "happy", w: 116, top: -84, Body: ({ p }) => <g>
    <path d="M-130,-120 L130,-120 L110,140 Q106,152 92,152 L-92,152 Q-106,152 -110,140 Z" fill={p.body} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-124,40 L124,40 L118,110 L-118,110 Z" fill={p.light} stroke={LINE} strokeWidth={6} />
    <rect x={-144} y={-150} width={288} height={36} rx={14} fill={p.light} stroke={LINE} strokeWidth={7} />
    <path d="M-120,-150 Q0,-196 120,-150 Z" fill={p.dark} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <rect x={20} y={-180} width={46} height={14} rx={7} fill={LINE} />
  </g> },
  { key: "soup", name: "SOUP POT", tag: ["WARM HEARTED", "SOUPY SMILES"], eyes: "round", w: 132, top: -78, Body: ({ p, f }) => <g>
    <path d="M-160,-90 C-170,40 -130,150 0,150 C130,150 170,40 160,-90 Z" fill={p.body} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 158},-40 C${d * 200},-46 ${d * 206},4 ${d * 160},10`} stroke={LINE} strokeWidth={22} fill="none" strokeLinecap="round" />)}
    {[-1, 1].map((d) => <path key={"i" + d} d={`M${d * 158},-40 C${d * 200},-46 ${d * 206},4 ${d * 160},10`} stroke={p.dark} strokeWidth={10} fill="none" strokeLinecap="round" />)}
    <path d="M-176,-96 C-150,-160 150,-160 176,-96 Z" fill={p.dark} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={-150} rx={24} ry={14} fill={p.light} stroke={LINE} strokeWidth={6} />
    {[-1, 1].map((d) => <path key={"s" + d} d={`M${d * 200},${-70 + Math.sin(f / 8) * 4} l${d * 14},-10 M${d * 206},${-40} l${d * 16},-2`} stroke={LINE} strokeWidth={4} strokeLinecap="round" />)}
  </g> },
  { key: "boba", name: "BOBA CUP", tag: ["SWEET & BUBBLY", "POP OF JOY"], eyes: "lash", w: 118, top: -82, Body: ({ p }) => <g>
    <path d="M-126,-110 L126,-110 L106,150 Q102,160 88,160 L-88,160 Q-102,160 -106,150 Z" fill={p.body} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    {[[-60, 112], [-24, 120], [12, 112], [48, 120], [-40, 140], [-4, 144], [32, 140], [76, 108], [-80, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill={p.dark} stroke={LINE} strokeWidth={4} />)}
    <rect x={-140} y={-130} width={280} height={30} rx={12} fill={p.light} stroke={LINE} strokeWidth={7} />
    <path d="M-124,-130 C-120,-210 120,-210 124,-130 Z" fill={p.light} stroke={LINE} strokeWidth={7} opacity={0.95} />
    <rect x={-10} y={-260} width={30} height={150} rx={10} fill={p.dark} stroke={LINE} strokeWidth={6} transform="rotate(8,5,-185)" />
  </g> },
  { key: "soda", name: "SODA BOTTLE", tag: ["FIZZY FUN", "HAPPY BUBBLES"], eyes: "round", w: 112, top: -80, Body: ({ p }) => <g>
    <path d="M-34,-230 L34,-230 L38,-170 C110,-150 128,-100 128,-60 L124,130 Q120,156 92,156 L-92,156 Q-120,156 -124,130 L-128,-60 C-128,-100 -110,-150 -38,-170 Z" fill={p.body} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-44,-262 L44,-262 L40,-228 L-40,-228 Z" fill={p.dark} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x},-260 L${x},-230`} stroke={LINE} strokeWidth={3} opacity={0.5} />)}
    <rect x={-104} y={70} width={208} height={60} rx={14} fill={p.light} opacity={0.7} />
  </g> },
];

export const Hero: React.FC<{ v: V; f: number }> = ({ v, f }) => {
  const p = PALS[v.key];
  return (
    <g>
      <HeroCape pal={p} w={v.w} top={v.top} back arms={4} />
      {/* 短腳（畫在身體後面，從身體底部露出來）*/}
      {[-46, 46].map((x) => <path key={x} d={`M${x - 24},120 L${x - 22},178 Q${x},190 ${x + 22},178 L${x + 24},120 Z`} fill={p.dark} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />)}
      <v.Body p={p} f={f} />
      <HeroCape pal={p} w={v.w} top={v.top} />
      <Face y={v.top + 150} eyes={v.eyes} />
    </g>
  );
};

export const HappyBottlesSheet: React.FC = () => {
  const f = useCurrentFrame();
  const title = "HAPPY BOTTLES".split("");
  const tc = ["#f26b5b", "#f58a4e", "#f5b83d", "#7cc77a", "#5aa9e6", "#9a7be8", "#f287b3"];
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <div style={{ position: "absolute", top: 40, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat, Arial Black, sans-serif", fontWeight: 900, fontSize: 104, letterSpacing: 2 }}>
        {title.map((c, i) => <span key={i} style={{ color: tc[i % tc.length], WebkitTextStroke: "10px #2a2340", paintOrder: "stroke fill" }}>{c}</span>)}
      </div>
      <svg width={1200} height={1600} viewBox="0 0 1200 1600" style={{ position: "absolute", top: 0 }}>
        {VESSELS.map((v, i) => {
          const cx = 200 + (i % 3) * 400, cy = i < 3 ? 470 : 1130;
          return <g key={v.key}>
            {[[-150, -150], [140, -170], [-170, 60], [150, 40]].map(([x, y], j) => j % 2
              ? <circle key={j} cx={cx + x} cy={cy + y} r={10} fill="none" stroke="#7fc8d6" strokeWidth={4} />
              : <path key={j} d={`M${cx + x},${cy + y - 14} l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 l10,-4 Z`} fill="#f2a3b8" />)}
            <g transform={`translate(${cx},${cy}) scale(0.82)`}><Hero v={v} f={f} /></g>
            <text x={cx} y={cy + 240} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={44} fill="#111">{v.name}</text>
            <text x={cx} y={cy + 286} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={26} fill="#222">{v.tag[0]}</text>
            <text x={cx} y={cy + 318} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={26} fill="#222">{v.tag[1]}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
