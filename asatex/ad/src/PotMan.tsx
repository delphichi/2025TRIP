// 小盆栽俠（貼紙風）向量版：照 public/mascots/potman-原圖.png 重畫（用戶說靈感來自科學小飛俠 Gatchaman）。
// 赤陶花盆身體、盆口有土和一株兩葉嫩芽、披風連到前面的尖頂兜帽（不是眼罩；用戶更正）、兜帽兩側是鉚釘（看起來像眼睛但不是）、瞇眼大笑＋腮紅、張開雙手、背後小披風、短腳；旁邊有閃光和飄葉。
// PotMan 元件可直接拿去做動畫（sprout＝嫩芽搖擺、arms＝手揮動角度）；PotManSheet 是存檔用的單張圖。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const LINE = "#3a2418";
const CLAY = "#d98a5f", CLAY_D = "#c0724a", CLAY_L = "#e9a57d", CAPE = "#c96f4a", LEAF = "#7cc77a", LEAF_D = "#4f9e57";

export const PotMan: React.FC<{ sprout?: number; arms?: number }> = ({ sprout = 0, arms = 0 }) => (
  <g>
    {/* 披風（身體後面）*/}
    {[-1, 1].map((d) => (
      <path key={"c" + d} d={`M${d * 150},330 C${d * 230},420 ${d * 250},560 ${d * 230},650 C${d * 200},620 ${d * 180},630 ${d * 160},660 C${d * 150},560 ${d * 140},460 ${d * 120},380 Z`} fill={CAPE} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    ))}
    {/* 披風往前接到兜帽（肩上那段）*/}
    {[-1, 1].map((d) => <path key={"s" + d} d={`M${d * 120},330 C${d * 170},330 ${d * 200},360 ${d * 210},400 L${d * 160},420 C${d * 150},390 ${d * 140},370 ${d * 120},370 Z`} fill={CAPE} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />)}
    {/* 手 */}
    {[-1, 1].map((d) => (
      <g key={"a" + d} transform={`translate(${d * 165},420) rotate(${d * (-20 - arms)})`}>
        <path d={`M0,0 C${d * 40},-20 ${d * 70},-60 ${d * 80},-100 C${d * 90},-120 ${d * 110},-115 ${d * 108},-95 C${d * 105},-50 ${d * 80},0 ${d * 30},40 Z`} fill={CLAY} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      </g>
    ))}
    {/* 腳 */}
    {[-60, 60].map((x) => <path key={x} d={`M${x - 34},640 L${x - 30},690 Q${x},708 ${x + 30},690 L${x + 34},640 Z`} fill={CLAY_D} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />)}
    {/* 盆身（上寬下窄的圓角梯形）*/}
    <path d="M-190,230 L190,230 L165,620 Q160,665 115,668 L-115,668 Q-160,665 -165,620 Z" fill={CLAY} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-150,250 L-130,640" stroke={CLAY_L} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
    {/* 披風的兜帽：從背後的披風連過來包住臉、中間往下尖（同披風顏色）*/}
    <path d="M-170,250 C-175,330 -160,420 -120,470 C-100,420 -90,380 -60,360 L0,420 L60,360 C90,380 100,420 120,470 C160,420 175,330 170,250 Z" fill={CAPE} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    {/* 兜帽正中的鳥嘴（往下尖、上下兩片）*/}
    <path d="M-72,268 Q0,250 72,268 L0,392 Z" fill="#f6c335" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-54,280 Q0,300 54,280" stroke={LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-50,272 Q-24,264 -8,266" stroke="#ffe0a0" strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={-17} cy={290} r={4.5} fill={LINE} /><circle cx={17} cy={290} r={4.5} fill={LINE} />
    {/* 兜帽兩側的鉚釘（金屬圓釘＋高光）*/}
    {[-1, 1].map((d) => <g key={"e" + d}><circle cx={d * 120} cy={300} r={20} fill="#b8aa9c" stroke={LINE} strokeWidth={6} /><circle cx={d * 120} cy={300} r={9} fill="#8f8070" /><circle cx={d * 114} cy={293} r={5} fill="#f2ece4" /></g>)}
    {/* 臉：瞇眼大笑＋腮紅 */}
    {[-1, 1].map((d) => <path key={"m" + d} d={`M${d * 70 - 28},440 Q${d * 70},414 ${d * 70 + 28},440`} stroke={LINE} strokeWidth={8} fill="none" strokeLinecap="round" />)}
    <ellipse cx={-110} cy={490} rx={30} ry={16} fill="#f29aa8" opacity={0.8} />
    <ellipse cx={110} cy={490} rx={30} ry={16} fill="#f29aa8" opacity={0.8} />
    <path d="M-36,470 Q0,530 36,470 Z" fill="#8a2f3a" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-18,500 Q0,514 18,500 Q0,492 -18,500 Z" fill="#f08a9a" />
    {/* 盆口：外緣＋土 */}
    <path d="M-215,180 L215,180 Q228,180 226,196 L220,240 Q218,252 205,252 L-205,252 Q-218,252 -220,240 L-226,196 Q-228,180 -215,180 Z" fill={CLAY_L} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={182} rx={200} ry={22} fill="#6b4a33" stroke={LINE} strokeWidth={6} />
    {[[-80, 182], [40, 186], [120, 180]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#8a6447" />)}
    {/* 嫩芽 */}
    <g transform={`translate(0,184) rotate(${sprout})`}>
      <path d="M0,0 C-4,-40 4,-70 0,-100" stroke={LEAF_D} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d="M0,-96 C-30,-140 -110,-150 -130,-120 C-110,-80 -40,-74 0,-96 Z" fill={LEAF} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <path d="M0,-96 C30,-150 110,-160 130,-130 C110,-88 40,-78 0,-96 Z" fill={LEAF} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-10,-100 C-50,-118 -90,-122 -110,-118 M10,-102 C50,-124 90,-130 112,-128" stroke={LEAF_D} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

export const PotManSheet: React.FC = () => {
  const f = useCurrentFrame();
  const spark = (x: number, y: number, r: number) => <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill="#f2c66b" stroke={LINE} strokeWidth={4} />;
  return (
    <AbsoluteFill style={{ background: "#fbf7f2" }}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        <defs><filter id="potShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#3a2418" floodOpacity="0.16" /></filter></defs>
        {spark(130, 230, 40)}{spark(215, 165, 22)}
        {[[770, 150, -20], [840, 200, 30], [880, 280, 60]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx={20} ry={34} fill={LEAF} stroke={LINE} strokeWidth={4} transform={`rotate(${a},${x},${y})`} />)}
        <g transform="translate(500,250) scale(1.15,0.95)" filter="url(#potShadow)"><PotMan sprout={Math.sin(f / 12) * 0} arms={-30} /></g>
      </svg>
    </AbsoluteFill>
  );
};
