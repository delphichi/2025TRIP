// 法鬥鳥人 v2（精緻版）：用戶要求「重畫仔細一點、改配色就不會像 Gatchaman、頭盔上面中間紅色（冠）移除」。
// 配色改成系列風格：奶油白頭盔＋薄荷綠側片（含鉚釘）＋無鳥嘴（用戶拿掉）＋半蝴蝶形耳朵＋U 字腳＋薄荷綠三片式翅膀（上長中短）。
// 舊版（紅藍白、頭頂紅冠）保留在 BirdDog.tsx。
// BirdDogV2 元件：wing＝翅膀拍動角度、blink＝眨眼 0..1；BirdDogV2Sheet＝存檔圖。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const INK = "#2b2433";
const P = {
  helmet: "#fffaf0", helmetS: "#efe6d4", mint: "#5cc2b0", mintD: "#3a9a8a", mintL: "#a8e6da",
  beak: "#f6c335", beakD: "#d99a1f", fur: "#ffffff", furS: "#e9e6f0", muzzle: "#dcd8e4", ear: "#f6b3c2", blush: "#f6a3b6",
};

const Feather: React.FC<{ len: number; w: number; fill: string; hi: string }> = ({ len, w, fill, hi }) => (
  <g>
    <path d={`M0,${-w / 2} C${len * 0.45},${-w * 0.62} ${len * 0.85},${-w * 0.5} ${len},${-w * 0.08} C${len * 1.02},${w * 0.12} ${len * 0.92},${w * 0.4} ${len * 0.78},${w * 0.46} C${len * 0.5},${w * 0.56} ${len * 0.2},${w * 0.54} 0,${w / 2} Z`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M14,${-w * 0.16} C${len * 0.35},${-w * 0.28} ${len * 0.62},${-w * 0.24} ${len * 0.8},${-w * 0.06}`} stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);

const Body: React.FC<{ wing: number; blink: number; outline?: boolean }> = ({ wing, blink, outline = false }) => {
  const st = outline ? { stroke: "#ffffff", strokeWidth: 46, strokeLinejoin: "round" as const, fill: "#ffffff" } : null;
  const s = (fill: string, w = 6) => (st ? st : { fill, stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const });
  // 翅膀放大 30%（用戶）
  const rows = [{ y: 0, a: -38, len: 300, w: 96 }, { y: 39, a: -16, len: 228, w: 88 }, { y: 75, a: 6, len: 156, w: 81 }];
  return (
    <g>
      {/* 翅膀：每邊三片（上長、中一般、下短）從肩膀扇形張開 */}
      {[-1, 1].map((d) => (
        <g key={"w" + d} transform={`translate(${500 + d * 170},560) scale(${d},1) rotate(${-wing})`}>
          {outline
            ? rows.map((r, i) => <g key={i} transform={`translate(0,${r.y}) rotate(${r.a})`}><path d={`M0,${-r.w / 2} C${r.len * 0.45},${-r.w * 0.62} ${r.len},${-r.w * 0.4} ${r.len},0 C${r.len},${r.w * 0.4} ${r.len * 0.45},${r.w * 0.6} 0,${r.w / 2} Z`} {...st!} /></g>)
            : rows.slice().reverse().map((r, i) => <g key={i} transform={`translate(0,${r.y}) rotate(${r.a})`}><Feather len={r.len} w={r.w} fill={i === 2 ? P.mint : i === 1 ? "#4fb3a2" : P.mintD} hi={P.mintL} /></g>)}
        </g>
      ))}
      {/* 身體 */}
      <path d="M300,650 C290,560 380,520 500,520 C620,520 710,560 700,650 C720,770 640,870 500,870 C360,870 280,770 300,650 Z" {...s(P.fur)} />
      {!outline && <>
        <path d="M330,700 C340,780 400,840 470,858" stroke={P.furS} strokeWidth={22} fill="none" strokeLinecap="round" />
        <ellipse cx={500} cy={745} rx={102} ry={78} fill={P.furS} />
        <path d="M470,700 q8,10 0,20 M510,690 q8,10 0,20 M540,712 q6,8 0,16" stroke="#cfcadb" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>}
      {/* 前腳：簡單 U 字型（用戶）*/}
      {[-1, 1].map((d) => (
        <g key={"p" + d} transform={`translate(${500 + d * 72},835)`}>
          <path d="M-40,-36 L-40,22 C-40,48 -22,60 0,60 C22,60 40,48 40,22 L40,-36" {...s(P.fur)} />
        </g>
      ))}
      {/* 耳朵：半隻蝴蝶翅膀形（上片大、往外上方張開，下緣一個內凹再收回耳根）*/}
      {[-1, 1].map((d) => (
        <g key={"e" + d} transform={`translate(${500 + d * 150},270) scale(${d},1) rotate(32) scale(1.15,1)`}>
          <path d="M-20,60 C-40,20 -40,-40 -10,-110 C20,-150 90,-150 120,-100 C140,-60 120,-10 80,10 C110,30 108,60 80,70 C50,80 10,76 -20,60 Z" {...s(P.fur)} />
          {!outline && <>
            <path d="M0,40 C-14,10 -12,-40 8,-90 C30,-118 80,-118 100,-86 C112,-56 96,-20 64,-4 C40,8 20,24 0,40 Z" fill={P.ear} />
            <path d="M20,-80 C40,-100 70,-104 88,-90" stroke="#fbd2db" strokeWidth={8} fill="none" strokeLinecap="round" />
          </>}
        </g>
      ))}
      {/* 頭（頭盔包住）*/}
      <path d="M500,215 C640,215 725,310 725,440 C725,570 630,650 500,650 C370,650 275,570 275,440 C275,310 360,215 500,215 Z" {...s(P.helmet, 7)} />
      {!outline && <>
        {/* 頭盔立體：頂部高光、下緣陰影 */}
        <path d="M380,262 C430,236 480,230 520,232" stroke="#ffffff" strokeWidth={16} fill="none" strokeLinecap="round" />
        {/* 薄荷綠側片（往前包住臉頰）＋鉚釘 */}
        {[-1, 1].map((d) => (
          <g key={"m" + d} transform={`translate(500,0) scale(${d},1)`}>
            <path d="M-222,470 C-232,380 -205,300 -150,262 C-120,300 -108,360 -112,420 C-130,450 -165,475 -222,470 Z" fill={P.mint} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-200,420 C-205,370 -190,320 -160,292" stroke={P.mintL} strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={-160} cy={360} r={17} fill={P.mintD} stroke={INK} strokeWidth={5} />
            <circle cx={-165} cy={354} r={5} fill="#ffffff" />
          </g>
        ))}
        {/* 臉部開口：頭盔前緣（V 字往下）*/}
        <path d="M330,455 C350,400 400,370 455,372 L500,410 L545,372 C600,370 650,400 670,455 C680,540 610,610 500,612 C390,610 320,540 330,455 Z" fill={P.fur} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* 鳥嘴已拿掉（用戶：黃色鳥嘴拿掉）——法鬥鳥人是系列中唯一沒有鳥嘴的 */}
        {/* ── 法鬥臉（用戶：更像法鬥、精緻、兩層三角形嘴、不要腮紅）── */}
        {/* 眉骨（法鬥那種微微八字的表情眉）*/}
        {[-1, 1].map((d) => <path key={"b" + d} d={`M${500 + d * 58},440 Q${500 + d * 86},424 ${500 + d * 118},436`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />)}
        {/* 額頭皺紋（兩眼中間往上的短皺褶）*/}
        <path d="M486,446 Q480,470 488,492 M514,446 Q520,470 512,492" stroke="#cbc6d6" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M472,430 Q500,420 528,430" stroke="#cbc6d6" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* 眼睛：大、圓、分很開、深咖啡色，濕亮反光 */}
        {[-1, 1].map((d) => {
          const x = 500 + d * 92;
          return blink > 0.5
            ? <path key={"y" + d} d={`M${x - 28},490 Q${x},506 ${x + 28},490`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            : <g key={"y" + d}>
              <ellipse cx={x} cy={488} rx={34} ry={36} fill="#2a1d1a" stroke={INK} strokeWidth={4} />
              <ellipse cx={x} cy={498} rx={25} ry={22} fill="#4a3228" />
              <ellipse cx={x} cy={500} rx={13} ry={12} fill="#1a110e" />
              <circle cx={x - 12} cy={474} r={11} fill="#ffffff" /><circle cx={x + 13} cy={503} r={5} fill="#ffffff" />
              <path d={`M${x - 30},${470} Q${x},${450} ${x + 30},${470}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>;
        })}
        {/* 照原圖：灰色鼻吻＝一個圓角三角形（上寬下窄）、黑鼻子、倒 V 嘴（用戶：你看清楚）*/}
        <path d="M418,538 Q414,522 434,522 L566,522 Q586,522 582,538 L552,606 Q532,642 500,642 Q468,642 448,606 Z" fill={P.muzzle} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M438,534 L520,532" stroke="#ecebf2" strokeWidth={9} fill="none" strokeLinecap="round" />
        {/* 黑鼻子（圓圓的倒三角）*/}
        <path d="M464,540 Q462,528 478,528 L522,528 Q538,528 536,540 Q532,560 500,568 Q468,560 464,540 Z" fill={INK} />
        <ellipse cx={487} cy={536} rx={11} ry={4} fill="#ffffff" opacity={0.7} />
        {/* 倒 V 嘴：鼻子下一小段，往兩邊斜下彎 */}
        <path d="M500,568 L500,584 M458,618 Q480,592 500,584 Q520,592 542,618" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* 鬍鬚點 */}
        {[[-54, 556], [-62, 570], [-46, 574], [54, 556], [62, 570], [46, 574]].map(([x, y], i) => <circle key={i} cx={500 + x} cy={y} r={3.5} fill="#9a94a8" />)}
      </>}
    </g>
  );
};

export const BirdDogV2: React.FC<{ wing?: number; blink?: number }> = ({ wing = 0, blink = 0 }) => (
  <g>
    <defs><filter id="sticker2" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#2b2433" floodOpacity="0.2" /></filter></defs>
    <g filter="url(#sticker2)"><Body wing={wing} blink={blink} outline /></g>
    <Body wing={wing} blink={blink} />
  </g>
);

export const BirdDogV2Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const spark = (x: number, y: number, r: number, c: string) => <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill={c} />;
  return (
    <AbsoluteFill style={{ background: "#eef3f2" }}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        {spark(80, 90, 34, "#5cc2b0")}{spark(920, 700, 34, "#f6c335")}{spark(110, 700, 20, "#a8e6da")}{spark(870, 880, 18, "#f6b3c2")}
        {[[160, 50, "#f6b3c2"], [880, 100, "#a8e6da"], [930, 230, "#5cc2b0"], [60, 880, "#f6c335"], [210, 910, "#a8e6da"], [910, 580, "#f6c335"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={9} fill={c as string} />)}
        <g transform="translate(0,20)"><BirdDogV2 wing={Math.sin(f / 6) * 0} /></g>
      </svg>
    </AbsoluteFill>
  );
};
