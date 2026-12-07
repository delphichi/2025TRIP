// FeelFul〈拾光的 Awaluz7〉Gathering Light 分鏡（2026-12-04 用戶原創故事，由〈種雲的人〉改寫）
// 太陽不再升起；Awaluz7＋小花枝提一盞小燈走過沉睡的城市。吸 4＝微光飄進燈裡；吐 6＝把光吹到一扇窗前，窗亮。
// 伏筆：窗裡的人胸口有一點光（旅人沒發現）。最後一口氣後天亮——人們胸前都捧著自己的光，Awaluz7 也看見自己胸前的光。
// 只有分鏡（shot=0..5，9:16）；用戶說「做成影片」才寫正式版。角色一律用 OctoV2／Squid 共用元件。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OctoV2 } from "./OctoV2";
import { Squid } from "./Squid";
import { LOOKS } from "./FamilySheet";
import { RND } from "./FeelFul";

const GOLD = "#ffcf70";
const stroke = (w: number, c = "#1a1440") => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });
const rnd = (i: number) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;

// 城市：三層樓房剪影，窗戶 lit 決定哪些亮（-1＝全亮）
const City: React.FC<{ f: number; lit: number; dawn: number; heart?: boolean }> = ({ f, lit, dawn, heart }) => {
  const sky0 = dawn > 0 ? `rgb(${Math.round(20 + 235 * dawn)},${Math.round(22 + 150 * dawn)},${Math.round(64 + 70 * dawn)})` : "#141640";
  const sky1 = dawn > 0 ? `rgb(${Math.round(40 + 215 * dawn)},${Math.round(36 + 190 * dawn)},${Math.round(90 + 60 * dawn)})` : "#2a2560";
  let w = 0;
  return (
    <g>
      <defs>
        <linearGradient id="lbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky0} /><stop offset="1" stopColor={sky1} /></linearGradient>
        <radialGradient id="lbGlow"><stop offset="0" stopColor={GOLD} stopOpacity={0.75} /><stop offset="1" stopColor={GOLD} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#lbSky)" />
      {dawn < 0.5 && Array.from({ length: 50 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 700} r={1.5 + rnd(i + 7) * 2.5} fill="#fff" opacity={(1 - dawn * 2) * (0.3 + 0.5 * Math.abs(Math.sin(f / 30 + i)))} />)}
      {dawn > 0 && <ellipse cx={540} cy={1150} rx={900 * dawn} ry={300 * dawn} fill="url(#lbGlow)" opacity={dawn} />}
      {[0, 1, 2].map((layer) => {
        const base = [1150, 1300, 1460][layer], col = dawn > 0.5 ? ["#8a6a9a", "#6a4a7a", "#4a3260"][layer] : ["#232058", "#1b1848", "#121036"][layer];
        return (
          <g key={layer}>
            {Array.from({ length: 7 - layer }, (_, b) => {
              const bw = 150 + rnd(b + layer * 10) * 60, bx = b * (1080 / (7 - layer)) - 20 + rnd(b * 3 + layer) * 30, bh = 300 + rnd(b + layer * 5) * 420 - layer * 80;
              return (
                <g key={b}>
                  <rect x={bx} y={base - bh} width={bw} height={bh + 600} fill={col} />
                  {layer === 2 && <path d={`M${bx - 6},${base - bh} L${bx + bw / 2},${base - bh - 60} L${bx + bw + 6},${base - bh} Z`} fill={col} />}
                  {Array.from({ length: Math.floor(bh / 110) * 2 }, (_, k) => {
                    const wx = bx + 24 + (k % 2) * (bw / 2), wy = base - bh + 40 + Math.floor(k / 2) * 110, on = lit < 0 || (layer === 2 && w++ < lit);
                    return (
                      <g key={k}>
                        {on && <circle cx={wx + 28} cy={wy + 34} r={70} fill="url(#lbGlow)" opacity={0.7} />}
                        <rect x={wx} y={wy} width={56} height={68} rx={6} fill={on ? "#ffd98a" : dawn > 0.5 ? "#5a4268" : "#0d0c26"} stroke={on ? "#fff2c8" : "none"} strokeWidth={3} />
                        {on && heart && <g><circle cx={wx + 28} cy={wy + 30} r={12} fill="#3a2a40" /><path d={`M${wx + 12},${wy + 68} Q${wx + 28},${wy + 38} ${wx + 44},${wy + 68} Z`} fill="#3a2a40" /><circle cx={wx + 28} cy={wy + 56} r={5 + Math.sin(f / 10 + k) * 1.5} fill="#fff6c0" /></g>}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      })}
      <rect y={1540} width={1080} height={380} fill={dawn > 0.5 ? "#7a5a6a" : "#191636"} />
      <path d="M0,1600 L1080,1600" stroke={dawn > 0.5 ? "#9a7a8a" : "#2a2558"} strokeWidth={6} />
    </g>
  );
};

const Lantern: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={90 + 120 * k} fill="url(#lbGlow)" opacity={0.4 + 0.6 * k} />
    <path d="M0,-70 L0,-40" stroke="#c9a040" strokeWidth={4} /><path d="M-14,-70 Q0,-90 14,-70" stroke="#c9a040" strokeWidth={4} fill="none" />
    <rect x={-30} y={-40} width={60} height={76} rx={14} fill={`rgba(255,${Math.round(200 + 40 * k)},120,${0.35 + 0.6 * k})`} stroke="#c9a040" strokeWidth={5} />
    <rect x={-36} y={-46} width={72} height={10} rx={4} fill="#c9a040" /><rect x={-36} y={34} width={72} height={10} rx={4} fill="#c9a040" />
    <circle r={10 + 8 * k + Math.sin(f / 6) * 2} fill="#fff6c0" />
  </g>
);

// 微光：mode in＝從四周飄向燈；out＝從燈吹向目標窗；k 0..1
const Motes: React.FC<{ f: number; from: { x: number; y: number }; to: { x: number; y: number }; mode: "in" | "out"; k: number }> = ({ f, from, to, mode, k }) => (
  <g>{Array.from({ length: 22 }, (_, i) => {
    const a = i * 0.9, r = 260 + rnd(i) * 300;
    const sx = mode === "in" ? from.x + Math.cos(a) * r : from.x, sy = mode === "in" ? from.y + Math.sin(a) * r * 0.7 : from.y;
    const ex = mode === "in" ? from.x : to.x + Math.cos(a) * 30 * rnd(i + 3), ey = mode === "in" ? from.y : to.y + Math.sin(a) * 30 * rnd(i + 5);
    const kk = Math.max(0, Math.min(1, k * 1.3 - rnd(i + 11) * 0.3)), arc = mode === "out" ? -180 * Math.sin(Math.PI * kk) : 0;
    return <circle key={i} cx={sx + (ex - sx) * kk + Math.sin(f / 8 + i) * 6} cy={sy + (ey - sy) * kk + arc} r={4 + rnd(i + 2) * 6} fill="#fff6c0" opacity={0.5 + 0.5 * Math.sin(f / 5 + i)} />;
  })}</g>
);

const Pair: React.FC<{ f: number; fill: number; phase: string; x?: number; lanternK: number; chest?: boolean }> = ({ f, fill, phase, x = 470, lanternK, chest }) => (
  <g>
    <g transform={`translate(${x},1700)`}><g transform="translate(0,-150) scale(0.5)"><OctoV2 fill={fill} phase={phase} f={f} look={LOOKS.octo} /></g></g>
    <g transform={`translate(${x + 260},1720)`}><g transform="translate(0,-120) scale(0.33)"><Squid boy fill={fill} phase={phase} f={f} look={LOOKS.squid} /></g></g>
    <Lantern x={x + 150} y={1600} k={lanternK} f={f} />
    {chest && <circle cx={x} cy={1610} r={16 + Math.sin(f / 8) * 3} fill="#fff6c0" opacity={0.95} />}
  </g>
);

const Cap: React.FC<{ top: number; main: string; sub?: string; size?: number; c?: string }> = ({ top, main, sub, size = 64, c = GOLD }) => (
  <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center" }}>
    <div style={{ fontFamily: RND, fontWeight: 900, fontSize: size, lineHeight: 1.2, color: c, ...stroke(10) }}>{main}</div>
    {sub && <div style={{ marginTop: 14, fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 40, color: "#fff", ...stroke(8) }}>{sub}</div>}
  </div>
);

export const LIGHT_SHOTS = ["0–3s 太陽不再升起", "3–10s 吸 4・拾起微光", "10–20s 吐 6・放到窗前", "20s 伏筆・窗裡的人胸口有光", "約 50s 最後一口氣", "55–60s 天亮了"];

export const LightBoard: React.FC<{ shot?: number }> = ({ shot = 0 }) => {
  const f = useCurrentFrame() + 40;
  const lantern = { x: 620, y: 1600 };
  const firstWin = { x: 56, y: 1383 }; // 第 1 扇亮的窗（實算）
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <City f={f} lit={[0, 0, 1, 3, 6, -1][shot]} dawn={shot === 5 ? 1 : 0} heart={shot === 3 || shot === 5} />
        {shot === 0 && <Pair f={f} fill={0.3} phase="ready" lanternK={0.15} />}
        {shot === 1 && <><Pair f={f} fill={0.85} phase="in" lanternK={0.6} /><Motes f={f} from={lantern} to={lantern} mode="in" k={0.55} /></>}
        {shot === 2 && <><Pair f={f} fill={0.35} phase="out" lanternK={0.35} /><Motes f={f} from={lantern} to={firstWin} mode="out" k={0.8} /></>}
        {shot === 3 && <><Pair f={f} fill={0.5} phase="ready" x={560} lanternK={0.5} /></>}
        {shot === 4 && <><Pair f={f} fill={0.3} phase="out" lanternK={0.05} /><Motes f={f} from={lantern} to={{ x: 264, y: 1304 }} mode="out" k={0.75} /></>}
        {shot === 5 && <Pair f={f} fill={0.5} phase="ready" lanternK={0.2} chest />}
      </svg>
      {shot === 0 && <Cap top={260} size={70} main="When the sun stopped rising…" sub="當太陽不再升起" />}
      {shot === 1 && <Cap top={240} size={150} main="IN 4" sub="吸氣・拾起路邊的微光" />}
      {shot === 2 && <Cap top={240} size={150} main="OUT 6" sub="吐氣・把光放到窗前　🏠 1/6" />}
      {shot === 3 && <><Cap top={240} size={58} main="Window 3 / 6" sub="（伏筆：窗裡的人胸口有一點光）" />
        <div style={{ position: "absolute", left: 360, top: 1110, width: 300, fontFamily: '"PingFang TC", sans-serif', fontWeight: 800, fontSize: 28, color: "#fff", ...stroke(6) }}>← 旅人沒注意到</div></>}
      {shot === 4 && <Cap top={240} size={70} main="The last breath…" sub="燈快空了，還是吐出最後一口光" />}
      {shot === 5 && <Cap top={220} size={56} c="#fff" main="The light never disappeared. We just forgot how to see it." sub="光從來沒有消失，只是我們忘了怎麼看見它" />}
      <div style={{ position: "absolute", left: 18, bottom: 14, fontFamily: '"PingFang TC", sans-serif', fontSize: 26, color: "#fff", background: "rgba(0,0,0,.5)", padding: "3px 12px", borderRadius: 8 }}>分鏡 {shot + 1}/6 · {LIGHT_SHOTS[shot]}</div>
    </AbsoluteFill>
  );
};
