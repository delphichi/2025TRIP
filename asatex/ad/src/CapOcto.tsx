// 粉紅瓜皮帽章魚（貼紙風）向量版：照 public/mascots/capocto-原圖.png 重畫。
// 寬圓頭、瓜皮帽（分瓣＋帽緣花徽）、頭兩側小翅膀、閃亮大眼＋睫毛、微笑、腮紅、酒紅圍巾、底下捲成螺旋的觸手；全身粉色系＋酒紅描邊。
// CapOcto 元件可直接拿去做動畫（wing＝翅膀拍動角度、sway＝觸手擺動）；CapOctoSheet 是存檔用的單張圖。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const LINE = "#8a3350";
const PINK = "#f2a6b8", PINK_D = "#e2869e", PINK_L = "#f9c9d4", CAP = "#e8909f", SCARF = "#b8475f";

export const CapOcto: React.FC<{ wing?: number; sway?: number }> = ({ wing = 0, sway = 0 }) => {
  const legs = [-1, -1, -1, 1, 1, 1].map((d, i) => ({ d, bx: [-150, -95, -38, 38, 95, 150][i], k: [2, 1, 0, 0, 1, 2][i] }));
  return (
    <g>
      {/* 觸手：往下再捲成螺旋（先畫粗酒紅描邊，再畫粉紅）*/}
      {legs.map(({ d, bx, k }, i) => {
        const sw = Math.sin(sway + i) * 6;
        const x = bx, len = 70 + k * 10, r = 34 - k * 3;
        const path = `M${x},600 C${x},${640 + len * 0.4} ${x + d * (10 + sw)},${640 + len} ${x + d * (40 + k * 10 + sw)},${650 + len} C${x + d * (40 + k * 10 + r * 1.6 + sw)},${652 + len} ${x + d * (40 + k * 10 + r * 1.7 + sw)},${652 + len - r * 1.6} ${x + d * (40 + k * 10 + r * 0.9 + sw)},${652 + len - r * 1.7} C${x + d * (40 + k * 10 + r * 0.2 + sw)},${652 + len - r * 1.7} ${x + d * (40 + k * 10 + r * 0.1 + sw)},${652 + len - r * 0.8} ${x + d * (40 + k * 10 + r * 0.7 + sw)},${652 + len - r * 0.7}`;
        return <g key={i}>
          <path d={path} stroke={LINE} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={path} stroke={i % 2 ? PINK : PINK_D} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>;
      })}
      {/* 小翅膀（頭兩側）*/}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 245},${380}) scale(${d},1) rotate(${-wing})`}>
          <path d="M0,0 C30,-70 90,-110 130,-100 C120,-80 118,-66 126,-56 C110,-48 104,-36 110,-24 C92,-16 86,-4 90,8 C60,20 24,22 0,20 Z" fill={PINK} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
          <path d="M24,0 C50,-40 82,-62 112,-70 M26,12 C54,-6 76,-20 98,-30" stroke={PINK_D} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* 頭 */}
      <path d="M-255,400 C-262,230 -150,140 0,140 C150,140 262,230 255,400 C250,500 160,575 0,580 C-160,575 -250,500 -255,400 Z" fill={PINK} stroke={LINE} strokeWidth={9} />
      {/* 瓜皮帽：帽身分瓣＋帽緣＋花徽 */}
      <path d="M-215,300 C-200,190 -110,140 0,140 C110,140 200,190 215,300 Z" fill={CAP} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      {[-110, -38, 38, 110].map((x) => <path key={x} d={`M${x * 0.55},146 C${x * 0.9},190 ${x},250 ${x * 1.05},300`} stroke={LINE} strokeWidth={6} fill="none" />)}
      <ellipse cx={-70} cy={190} rx={34} ry={14} fill="#ffffff" opacity={0.35} transform="rotate(-20,-70,190)" />
      <rect x={-225} y={290} width={450} height={58} rx={29} fill={PINK_D} stroke={LINE} strokeWidth={8} />
      <g transform="translate(0,262)">
        <circle r={40} fill={PINK_L} stroke={LINE} strokeWidth={7} />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.sin((k / 5) * Math.PI * 2) * 15} cy={-Math.cos((k / 5) * Math.PI * 2) * 15} r={11} fill={SCARF} />)}
        <circle r={7} fill={PINK_L} />
      </g>
      {/* 眼睛 */}
      {[-1, 1].map((d) => {
        const x = d * 95;
        return <g key={d}>
          <ellipse cx={x} cy={420} rx={40} ry={44} fill={LINE} />
          <circle cx={x - 12} cy={404} r={14} fill="#ffffff" />
          <circle cx={x + 14} cy={438} r={6} fill="#ffffff" />
          <path d={`M${x + 16},${398} l3,8 l8,3 l-8,3 l-3,8 l-3,-8 l-8,-3 l8,-3 Z`} fill="#ffffff" />
          {[0, 1].map((j) => <path key={j} d={`M${x + d * (34 + j * 8)},${392 - j * 10} q${d * 12},-4 ${d * 18},-14`} stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </g>;
      })}
      {/* 腮紅＋嘴 */}
      <ellipse cx={-160} cy={480} rx={30} ry={16} fill="#ff8fac" opacity={0.6} />
      <ellipse cx={160} cy={480} rx={30} ry={16} fill="#ff8fac" opacity={0.6} />
      <path d="M-34,476 Q0,512 34,476" stroke={LINE} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* 圍巾 */}
      <path d="M-222,488 C-140,592 140,592 222,488 L214,548 C130,648 -130,648 -214,548 Z" fill={SCARF} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-160,560 C-70,612 70,612 160,560" stroke="#d76b84" strokeWidth={6} fill="none" opacity={0.7} />
    </g>
  );
};

export const CapOctoSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#f6f2f4" }}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        <defs><filter id="capShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#8a3350" floodOpacity="0.18" /></filter></defs>
        <g transform="translate(500,60)" filter="url(#capShadow)"><CapOcto wing={0} sway={f / 10} /></g>
      </svg>
    </AbsoluteFill>
  );
};
