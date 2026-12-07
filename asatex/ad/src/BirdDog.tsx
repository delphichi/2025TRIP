// 白色法鬥鳥人（貼紙風）向量版：照 public/mascots/birddog-原圖.png 重畫。
// 白色法國鬥牛犬戴鳥型頭盔（白底、紅色鳥嘴面罩、藍色側片、頭頂紅冠）＋藍色翅膀，粗白邊貼紙＋淡陰影。
// ⚠ 頭盔造型近似《科學小飛俠》，商業使用前建議改成更原創的設計。
// BirdDog 元件可直接拿去做動畫（wing＝翅膀拍動角度、blink＝眨眼 0..1）；BirdDogSheet 是存檔用的單張圖。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const INK = "#2a2340";
const BLUE = "#3b5cc4", BLUE_D = "#2a439c", RED = "#d9353b";

const Shapes: React.FC<{ wing: number; blink: number; outline?: boolean }> = ({ wing, blink, outline = false }) => {
  // outline＝貼紙白邊那一層：同樣的形狀，用很粗的白色描邊畫在最底下
  const st = outline ? { stroke: "#ffffff", strokeWidth: 44, strokeLinejoin: "round" as const, fill: "#ffffff" } : null;
  const s = (fill: string, w = 7) => (st ? st : { fill, stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const });
  return (
    <g>
      {/* 翅膀（在身體後面）*/}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${500 + d * 170},620) scale(${-d},1) rotate(${-wing})`}>
          <path d="M0,0 C-60,-70 -170,-90 -230,-60 C-200,-30 -190,0 -170,10 C-200,20 -205,50 -185,70 C-150,70 -130,80 -120,100 C-80,100 -30,80 0,40 Z" {...s(BLUE)} />
          {!outline && <path d="M-40,10 C-90,0 -140,0 -175,15 M-30,40 C-80,45 -120,60 -140,80 M-60,-30 C-110,-50 -160,-55 -205,-48" stroke={BLUE_D} strokeWidth={7} fill="none" strokeLinecap="round" />}
        </g>
      ))}
      {/* 身體＋肚子＋前腳 */}
      <ellipse cx={500} cy={700} rx={215} ry={170} {...s("#ffffff")} />
      {!outline && <>
        <ellipse cx={500} cy={760} rx={90} ry={62} fill="#dfe0e8" />
        {[435, 565].map((x) => <path key={x} d={`M${x},805 L${x},862`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
      </>}
      {/* 耳朵 */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${500 + d * 150},250) scale(${d},1)`}>
          <path d="M-40,60 C-80,-10 -70,-110 -20,-130 C30,-120 60,-40 50,40 Z" {...s("#ffffff")} />
          {!outline && <path d="M-22,30 C-50,-20 -40,-80 -14,-95 C14,-85 30,-30 26,20 Z" fill="#f7b9c4" />}
        </g>
      ))}
      {/* 頭 */}
      <circle cx={500} cy={440} r={215} {...s("#ffffff")} />
      {!outline && <>
        {/* 頭盔：藍色側片（紅邊）*/}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(500,0) scale(${d},1)`}>
            <path d="M-205,420 C-215,330 -180,270 -120,250 C-140,300 -150,350 -140,410 Z" fill={BLUE} stroke={INK} strokeWidth={6} />
            <path d="M-120,250 C-90,250 -60,270 -40,300 L-140,410 C-150,350 -140,300 -120,250 Z" fill={RED} stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {/* 紅色鳥嘴面罩（往下尖，蓋在額頭）*/}
        <path d="M500,430 L380,315 C430,280 570,280 620,315 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M500,405 L420,320 C460,302 540,302 580,320 Z" fill="#e8555a" />
        <ellipse cx={470} cy={320} rx={22} ry={8} fill="#ffffff" opacity={0.6} transform="rotate(-12,470,320)" />
        {/* 頭頂紅冠 */}
        <path d="M478,232 C482,180 494,150 500,140 C506,150 518,180 522,232 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M500,150 C496,175 494,200 494,226" stroke="#f07a7e" strokeWidth={5} fill="none" />
        {/* 頭盔邊緣線 */}
        <path d="M300,455 C330,410 380,400 420,420 M700,455 C670,410 620,400 580,420" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* 眼睛（可眨眼）*/}
        {[420, 580].map((x) => blink > 0.5
          ? <path key={x} d={`M${x - 24},478 Q${x},492 ${x + 24},478`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          : <g key={x}><ellipse cx={x} cy={476} rx={27} ry={30} fill={INK} /><circle cx={x - 9} cy={465} r={9} fill="#ffffff" /><circle cx={x + 9} cy={488} r={4} fill="#ffffff" /></g>)}
        {/* 腮紅 */}
        <ellipse cx={360} cy={545} rx={34} ry={18} fill="#f7a8b8" opacity={0.75} />
        <ellipse cx={640} cy={545} rx={34} ry={18} fill="#f7a8b8" opacity={0.75} />
        {/* 灰色口鼻＋鼻子＋嘴 */}
        <path d="M400,560 C400,500 600,500 600,560 C600,620 560,640 500,640 C440,640 400,620 400,560 Z" fill="#d7d8e0" stroke={INK} strokeWidth={6} />
        <path d="M468,530 C468,512 532,512 532,530 C532,548 512,556 500,556 C488,556 468,548 468,530 Z" fill={INK} />
        <ellipse cx={488} cy={524} rx={9} ry={5} fill="#ffffff" opacity={0.7} />
        <path d="M500,556 L500,578 M470,596 Q500,580 530,596" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M455,582 Q440,575 432,560 M545,582 Q560,575 568,560" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      </>}
    </g>
  );
};

export const BirdDog: React.FC<{ wing?: number; blink?: number }> = ({ wing = 0, blink = 0 }) => (
  <g>
    <defs>
      <filter id="stickerShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#2a2340" floodOpacity="0.22" /></filter>
    </defs>
    <g filter="url(#stickerShadow)"><Shapes wing={wing} blink={blink} outline /></g>
    <Shapes wing={wing} blink={blink} />
  </g>
);

export const BirdDogSheet: React.FC = () => {
  const f = useCurrentFrame();
  const spark = (x: number, y: number, r: number, c: string) => <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill={c} />;
  return (
    <AbsoluteFill style={{ background: "#eef0f6" }}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        {spark(70, 80, 34, BLUE)}{spark(930, 690, 36, BLUE)}{spark(110, 690, 20, "#8fd8c8")}{spark(860, 860, 18, "#f2b8c6")}
        {[[150, 40, "#f2b8c6"], [880, 90, "#8fd8c8"], [930, 210, "#3b5cc4"], [60, 880, "#f2d16b"], [200, 900, "#8fd8c8"], [900, 600, "#f2d16b"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={9} fill={c as string} />)}
        <BirdDog wing={-22 + Math.sin(f / 6) * 0} blink={0} />
      </svg>
    </AbsoluteFill>
  );
};
