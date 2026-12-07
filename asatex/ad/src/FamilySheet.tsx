// FeelFul 海洋家族合照：一家四口（粉紅章魚、淺藍小烏賊、淺紫軟絲、淡綠小卷）＋寵物小扇貝，同一比例並排比較。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Look, OctoV2 } from "./OctoV2";
import { Squid } from "./Squid";
import { Scallop } from "./Scallop";

const LABEL = { fontFamily: 'Montserrat, "PingFang TC", sans-serif', fontWeight: 900, fontSize: 40, fill: "#3b2466" } as const;

// 每隻眼睛／鏡框不同色（用戶）
export const LOOKS: Record<string, Look> = {
  // 眼鏡全部恢復白色（用戶）；眼睛：章魚紫、小烏賊藍、軟絲黑、小卷深灰
  octo: { eye: ["#b08cff", "#6a3fd8", "#3a1f8a", "#1f0f55"], eyeLow: "#f0b8ff", rim: ["#ffffff", "#e6dcf5"] },
  squid: { eye: ["#7fc8ff", "#2f7fd6", "#164a8f", "#0b2b5c"], eyeLow: "#a8e6ff", rim: ["#ffffff", "#e6dcf5"] },
  reef: { eye: ["#6a6a78", "#2c2c36", "#15151c", "#08080c"], eyeLow: "#9a9aae", rim: ["#ffffff", "#e6dcf5"] },
  mini: { eye: ["#9a9ea8", "#5c616c", "#3a3e47", "#22252c"], eyeLow: "#c4c8d2", rim: ["#ffffff", "#e6dcf5"] },
};
export const FamilySheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  const y = 620, k = 0.62;
  const cast = [
    { x: 260, name: "Awaluz7", sub: "粉紅章魚・主角", el: <g transform="scale(1.05)"><OctoV2 fill={0.6} phase="ready" f={f} lively={2.4} look={LOOKS.octo} /></g> },
    { x: 680, name: "Calmar4", sub: "淺藍小烏賊", el: <Squid boy fill={0.6} phase="ready" f={f} lively={2.4} look={LOOKS.squid} /> },
    { x: 1100, name: "Sereno6", sub: "淺紫軟絲", el: <Squid kind="reef" boy fill={0.6} phase="ready" f={f} lively={2.4} look={LOOKS.reef} /> },
    { x: 1520, name: "Aire8", sub: "淡綠小卷", el: <Squid kind="mini" boy fill={0.6} phase="ready" f={f} lively={2.4} look={LOOKS.mini} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg,#f6effc 0%,#e6e6f8 50%,#d6e8f4 100%)" }}>
      <svg width={2200} height={1150} viewBox="0 0 2200 1150">
        <text x={1100} y={110} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={76} fill="#6a3fd8">FeelFul Ocean Family</text>
        {cast.map((c) => (
          <g key={c.name}>
            <ellipse cx={c.x} cy={y + 330} rx={170} ry={22} fill="#6a3fd8" opacity={0.1} />
            <g transform={`translate(${c.x},${y}) scale(${k})`}>{c.el}</g>
            <text x={c.x} y={1060} textAnchor="middle" {...LABEL}>{c.name}</text>
            <text x={c.x} y={1110} textAnchor="middle" {...LABEL} fontSize={28} fill="#7a6a99">{c.sub}</text>
          </g>
        ))}
        {/* 寵物小扇貝：比家人小、在右下角（用戶：長高 50% → 0.5→0.75）*/}
        <ellipse cx={1920} cy={950} rx={175} ry={20} fill="#c0704e" opacity={0.15} />
        <g transform="translate(1920,735) scale(0.75)"><Scallop fill={0.6} phase="in" f={f} /></g>
        <text x={1920} y={1060} textAnchor="middle" {...LABEL}>Operla</text>
        <text x={1920} y={1110} textAnchor="middle" {...LABEL} fontSize={28} fill="#7a6a99">小扇貝・寵物</text>
      </svg>
    </AbsoluteFill>
  );
};
