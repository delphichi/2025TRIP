// FeelFul 寵物：小扇貝（用戶：一家四口有了——粉紅章魚＋淺藍小烏賊＋淺紫軟絲＋淡綠小卷，再畫一隻同風格扇貝當寵物）。
// 經典扇形貝殼（波浪上緣、放射肋紋、底部兩片小耳），蜜桃色；殼下緣露出一圈粉紅外套膜，上面一排藍色小點＝扇貝真實的小眼睛（彩蛋）。
// 殼上一張臉：圓圓大眼＋反光、腮紅、小嘴，頭頂一顆小珍珠。
// props 同主角：fill（吸飽程度→殼微微張開、身體鼓起）、phase（out＝閉眼吐泡泡）、f（影格）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const INK = "#3b2466";
const C = { s0: "#fff1e6", s1: "#ffd3b8", s2: "#f7b392", s3: "#e8916f", rib: "#e39a7a", ribL: "#fff6ee", mantle: "#f6a9c4", mantleD: "#e488ad", dot: "#4a8fe0", ear: "#f4b796" };

export const Scallop: React.FC<{ fill: number; phase: string; f: number }> = ({ fill, phase, f }) => {
  const calm = phase === "out";
  const N = 9, R = 300, A = 66; // 9 片波浪、半徑、半張角（度）
  const hinge = { x: 0, y: 210 };
  const ang = (i: number) => ((-A + (2 * A * i) / N) * Math.PI) / 180;
  const pt = (a: number, r: number) => [hinge.x + Math.sin(a) * r, hinge.y - Math.cos(a) * r] as const;
  // 扇形外緣：每片一個圓凸
  const edge = Array.from({ length: N }, (_, i) => {
    const a0 = ang(i), a1 = ang(i + 1), am = (a0 + a1) / 2;
    const [x1, y1] = pt(a1, R), [cx, cy] = pt(am, R + 46);
    return `Q${cx.toFixed(1)},${cy.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }).join(" ");
  const [sx, sy] = pt(ang(0), R);
  const shell = `M${hinge.x - 40},${hinge.y} L${sx.toFixed(1)},${sy.toFixed(1)} ${edge} L${hinge.x + 40},${hinge.y} Z`;
  const open = 6 + 16 * fill; // 吸氣時殼張開一點，露出外套膜
  const breathe = 0.94 + 0.08 * fill;
  return (
    <g transform={`scale(${breathe})`}>
      <defs>
        <radialGradient id="scShell" cx="0.4" cy="0.25" r="0.9"><stop offset="0" stopColor={C.s0} /><stop offset="0.45" stopColor={C.s1} /><stop offset="0.85" stopColor={C.s2} /><stop offset="1" stopColor={C.s3} /></radialGradient>
      </defs>
      {/* 下殼（只露出一點弧）＋外套膜一圈藍色小眼睛 */}
      <path d={`M-250,${120} Q0,${220 + open} 250,${120} Q240,${190 + open} 0,${236 + open} Q-240,${190 + open} -250,${120} Z`} fill={C.s2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-236,${116} Q0,${206 + open * 1.4} 236,${116}`} stroke={C.mantleD} strokeWidth={14 + open} fill="none" strokeLinecap="round" />
      <path d={`M-236,${116} Q0,${206 + open * 1.4} 236,${116}`} stroke={C.mantle} strokeWidth={8 + open * 0.8} fill="none" strokeLinecap="round" />
      {Array.from({ length: 13 }, (_, i) => { const t = (i + 1) / 14, x = -236 + 472 * t, y = 116 + (90 + open * 1.4) * 4 * t * (1 - t) * 0.98; return <circle key={i} cx={x} cy={y} r={4.5} fill={C.dot} opacity={0.6 + 0.4 * fill} />; })}

      {/* 上殼 */}
      <path d={shell} fill="url(#scShell)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* 放射肋紋 */}
      {Array.from({ length: N - 1 }, (_, i) => { const a = ang(i + 1), [x, y] = pt(a, R - 6); return <path key={i} d={`M${hinge.x + Math.sin(a) * 40},${hinge.y - Math.cos(a) * 40} L${x.toFixed(1)},${y.toFixed(1)}`} stroke={C.rib} strokeWidth={6} strokeLinecap="round" opacity={0.75} />; })}
      {Array.from({ length: N }, (_, i) => { const a = (ang(i) + ang(i + 1)) / 2, [x, y] = pt(a, R + 6); return <path key={"h" + i} d={`M${hinge.x + Math.sin(a) * 120},${hinge.y - Math.cos(a) * 120} L${x.toFixed(1)},${y.toFixed(1)}`} stroke={C.ribL} strokeWidth={5} strokeLinecap="round" opacity={0.45} />; })}
      {/* 殼頂高光 */}
      <path d="M-170,-40 C-120,-80 -60,-96 -10,-98" stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* 底部兩片小耳（鉸鏈）*/}
      {[-1, 1].map((d) => <path key={"e" + d} d={`M${d * 30},${hinge.y - 6} L${d * 110},${hinge.y - 26} L${d * 104},${hinge.y + 22} L${d * 30},${hinge.y + 22} Z`} fill={C.ear} stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
      {[-1, 1].map((d) => <path key={"el" + d} d={`M${d * 48},${hinge.y + 2} L${d * 92},${hinge.y - 8}`} stroke={C.rib} strokeWidth={4} strokeLinecap="round" />)}

      {/* 頭頂小珍珠 */}
      <g transform="translate(0,-112)">
        <circle r={26} fill="#fbf6ff" stroke={INK} strokeWidth={6} />
        <circle cx={-8} cy={-8} r={8} fill="#ffffff" />
        <circle cx={8} cy={10} r={6} fill="#e6dcf5" />
      </g>

      {/* 臉 */}
      {[-1, 1].map((d) => {
        const x = d * 70;
        return calm
          ? <path key={"y" + d} d={`M${x - 30},44 Q${x},70 ${x + 30},44`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          : <g key={"y" + d}>
            <ellipse cx={x} cy={40} rx={34} ry={38} fill={INK} />
            <ellipse cx={x} cy={52} rx={24} ry={20} fill="#4a3a66" />
            <circle cx={x - 12} cy={26} r={12} fill="#ffffff" />
            <circle cx={x + 12} cy={56} r={5.5} fill="#ffffff" />
          </g>;
      })}
      {/* 同款透明護目鏡（白框＋側扣帶＋玻璃反光，跟家人一樣）*/}
      <g transform="translate(0,34) scale(0.64)">
        {[-1, 1].map((o) => <g key={"st" + o}><rect x={o > 0 ? 196 : -236} y={-24} width={40} height={88} rx={14} fill="#fffaff" stroke={INK} strokeWidth={8} /><rect x={o > 0 ? 207 : -225} y={-8} width={18} height={56} rx={6} fill="#d9cdee" /></g>)}
        {(() => {
          const lens = "M-196,-14 Q-200,-72 -136,-76 Q0,-88 136,-76 Q200,-72 196,-14 L192,50 Q188,98 136,100 L56,100 Q28,100 15,82 Q0,66 -15,82 Q-28,100 -56,100 L-136,100 Q-188,98 -192,50 Z";
          return <>
            <path d={lens} fill="#ffffff" fillOpacity={0.22} />
            <path d={lens} fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="round" />
            <path d={lens} fill="none" stroke="#fffaff" strokeWidth={22} strokeLinejoin="round" />
          </>;
        })()}
        <path d="M-140,-62 L-100,-64 L-158,86 L-184,82 Z" fill="#fff" opacity={0.28} />
        <path d="M-84,-66 L-70,-66 L-126,88 L-140,88 Z" fill="#fff" opacity={0.22} />
      </g>
      {[-1, 1].map((d) => <ellipse key={"b" + d} cx={d * 128} cy={104} rx={30} ry={15} fill="#ff8fb2" opacity={0.6} />)}
      {phase === "in"
        ? <ellipse cx={0} cy={118} rx={11 + 6 * fill} ry={10 + 7 * fill} fill={INK} />
        : <path d="M-22,112 Q0,132 22,112" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}

      {/* 吐氣：從殼縫吐出小泡泡 */}
      {calm && Array.from({ length: 6 }, (_, i) => {
        const p = (f / 32 + i / 6) % 1, r = 8 + 20 * Math.min(1, p * 2);
        return <g key={"bb" + i} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5}>
          <circle cx={180 + p * 120 + Math.sin(f / 9 + i) * 12} cy={130 - p * 360} r={r} fill="#fff" fillOpacity={0.3} stroke="#ffffff" strokeWidth={4} />
          <circle cx={180 + p * 120 + Math.sin(f / 9 + i) * 12 - r * 0.35} cy={130 - p * 360 - r * 0.35} r={r * 0.22} fill="#fff" />
        </g>;
      })}
    </g>
  );
};

export const ScallopSheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#fff4ec 0%,#fde3d6 55%,#f6cdbd 100%)" }}>
      <svg width={1600} height={900} viewBox="0 0 1600 900">
        {[[420, "in", 0.8], [1180, "out", 0.2]].map(([x, ph, fl]) => (
          <g key={x as number} transform={`translate(${x},${470}) scale(0.95)`}>
            <ellipse cx={0} cy={300} rx={230} ry={24} fill="#c0704e" opacity={0.15} />
            <Scallop fill={fl as number} phase={ph as string} f={f} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
