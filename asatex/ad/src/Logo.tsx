// FeelFul logo 草圖（2026-10-23）：A 頭像徽章、B 橫式字標、C 極簡潛水鏡圖示（＋三系列配色）。
// 原則：沿用 OctoV2 的 Awaluz7；招牌＝潛水鏡（鏡框＋側扣帶），避開 OctoStudio（扁平彩虹腳、白圈大眼）與 Octopus Energy（純粉紅色塊）。
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { OctoV2 } from "./OctoV2";

const INK = "#3b2466";
const FONT = `@font-face{font-family:'MontLogo';src:url('${staticFile("showroom/Montserrat.ttf")}');font-weight:100 900;}`;
const WORD: React.CSSProperties = { fontFamily: "MontLogo, Montserrat, 'Avenir Next', Arial", fontWeight: 900, letterSpacing: -2 };

// 極簡圖示：粉紅圓頭＋潛水鏡（只用 3 色，縮到 32px 也認得）
const MiniMark: React.FC<{ head?: string; rim?: string; lens?: string; size?: number }> = ({ head = "#f4a6cf", rim = "#ffffff", lens = "#5b47c9", size = 1 }) => (
  <g transform={`scale(${size})`}>
    <path d="M-120,30 C-136,-60 -100,-150 0,-150 C100,-150 136,-60 120,30 C116,100 64,122 0,122 C-64,122 -116,100 -120,30 Z" fill={head} stroke={INK} strokeWidth={10} />
    {[-1, 1].map((o) => <rect key={o} x={o > 0 ? 108 : -132} y={-22} width={24} height={52} rx={9} fill={rim} stroke={INK} strokeWidth={7} />)}
    <path d="M-110,-14 Q-112,-50 -76,-52 Q0,-58 76,-52 Q112,-50 110,-14 L108,24 Q106,52 76,54 L32,54 Q16,54 8,42 Q0,32 -8,42 Q-16,54 -32,54 L-76,54 Q-106,52 -108,24 Z" fill={lens} stroke={INK} strokeWidth={22} strokeLinejoin="round" />
    <path d="M-110,-14 Q-112,-50 -76,-52 Q0,-58 76,-52 Q112,-50 110,-14 L108,24 Q106,52 76,54 L32,54 Q16,54 8,42 Q0,32 -8,42 Q-16,54 -32,54 L-76,54 Q-106,52 -108,24 Z" fill="none" stroke={rim} strokeWidth={12} strokeLinejoin="round" />
    <path d="M-80,-40 L-58,-41 L-88,40 L-102,38 Z" fill="#fff" opacity={0.45} />
    <path d="M-16,84 Q0,96 16,84" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

const Label: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="PingFang TC, sans-serif" fontSize={26} fill="#6b5a8a">{t}</text>
);

export const LogoSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#fbf7ff" }}>
    <style>{FONT}</style>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="lgWord" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8fc8" /><stop offset="1" stopColor="#8a5cf0" /></linearGradient>
        <radialGradient id="lgBadge" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stopColor="#3a2a7a" /><stop offset="1" stopColor="#140d36" /></radialGradient>
        <clipPath id="lgClip"><circle cx={0} cy={0} r={250} /></clipPath>
      </defs>

      {/* A 頭像徽章：深夜藍圓＋Awaluz7 頭（YouTube／IG 大頭貼）*/}
      <g transform="translate(330,420)">
        <circle r={262} fill="#ffd6ec" />
        <circle r={250} fill="url(#lgBadge)" />
        <g clipPath="url(#lgClip)">
          {[[-150, -150, 3], [120, -180, 2], [180, -60, 2.5], [-190, 40, 2], [60, -210, 1.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.8} />)}
          <g transform="translate(0,95) scale(0.62)"><OctoV2 fill={0.6} phase="ready" f={0} /></g>
        </g>
        <Label x={0} y={330} t="A｜頭像徽章（頻道大頭貼）" />
      </g>

      {/* B 橫式字標：Awaluz7 頭＋FeelFul＋章魚學習法 */}
      <g transform="translate(700,250)">
        <g transform="translate(130,170) scale(0.4)"><OctoV2 fill={0.6} phase="ready" f={0} /></g>
        <text x={260} y={190} style={WORD} fontSize={150} fill="url(#lgWord)">FeelFul</text>
        <text x={268} y={258} fontFamily="PingFang TC, sans-serif" fontWeight={700} fontSize={44} fill={INK} letterSpacing={6}>章魚學習法・點燈學習</text>
        <Label x={500} y={330} t="B｜橫式字標（影片片頭、網站、電子報）" />
      </g>

      {/* C 極簡潛水鏡圖示＋三系列配色 */}
      <g transform="translate(330,880)">
        <MiniMark size={0.62} />
      </g>
      <g transform="translate(780,880)">
        <MiniMark size={0.48} head="#ffd27a" lens="#3b2466" />
        <text y={130} textAnchor="middle" fontFamily="PingFang TC, sans-serif" fontWeight={700} fontSize={30} fill={INK}>書情對談</text>
      </g>
      <g transform="translate(1080,880)">
        <MiniMark size={0.48} head="#9fdcff" lens="#2a4fa8" />
        <text y={130} textAnchor="middle" fontFamily="PingFang TC, sans-serif" fontWeight={700} fontSize={30} fill={INK}>諧英梗</text>
      </g>
      <g transform="translate(1380,880)">
        <MiniMark size={0.48} head="#9ff0c8" lens="#1f7a5c" />
        <text y={130} textAnchor="middle" fontFamily="PingFang TC, sans-serif" fontWeight={700} fontSize={30} fill={INK}>Feel呼</text>
      </g>
      {/* 縮小測試：32px／64px 還認不認得 */}
      <g transform="translate(1640,860)"><MiniMark size={0.12} /></g>
      <g transform="translate(1740,860)"><MiniMark size={0.24} /></g>
      <Label x={1690} y={950} t="縮小測試" />
      <Label x={860} y={1060} t="C｜極簡潛水鏡圖示（浮水印、App 圖示）＋三系列配色" />
    </svg>
  </AbsoluteFill>
);
