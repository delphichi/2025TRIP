// FeelFul〈Pomodoro with Awaluz7〉分鏡（2026-12-04 用戶點子：番茄鐘＋Awaluz7 陪你讀書、完成送禮、貝殼換家具佈置房間）
// 長片 16:9：專注 25 分（Awaluz7 跳上椅子陪讀）→ 完成送貝殼＝房間多一件家具 → 休息 5 分＝吸4吐6 呼吸 → 4 輪後房間完成。
// 只有分鏡（shot=0..3）；用戶說「做成影片」才寫正式版。Awaluz7 一律用 OctoV2（固定 IP，不另畫）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OctoV2 } from "./OctoV2";
import { LOOKS } from "./FamilySheet";
import { RND } from "./FeelFul";

const INK = "#3b2466";
const PINK = "#e0558f";
const stroke = (w: number, c = INK) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });

const Awaluz7: React.FC<{ x: number; y: number; s: number; fill: number; phase: string; f: number }> = ({ x, y, s, fill, phase, f }) => (
  <g transform={`translate(${x},${y})`}><g transform={`translate(0,${-170 * s}) scale(${s})`}><OctoV2 fill={fill} phase={phase} f={f} look={LOOKS.octo} /></g></g>
);

const Shell: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,-34 L30,18 Q0,34 -30,18 Z" fill="#ffd9c2" stroke="#d98a6a" strokeWidth={4} strokeLinejoin="round" />
    {[-16, -6, 6, 16].map((dx, i) => <path key={i} d={`M0,-30 L${dx},22`} stroke="#e8a888" strokeWidth={3} />)}
    <rect x={-12} y={20} width={24} height={10} rx={4} fill="#ffd9c2" stroke="#d98a6a" strokeWidth={3} />
  </g>
);

const Sparkles: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g>{Array.from({ length: 10 }, (_, i) => { const a = i * 0.63 + f / 40, d = r + 14 * Math.sin(f / 9 + i);
    return <path key={i} transform={`translate(${x + Math.cos(a) * d},${y + Math.sin(a) * d * 0.5}) rotate(${f * 3 + i * 30})`} d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#fff6b0" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />; })}</g>
);

type Items = { rug?: boolean; lamp?: boolean; tank?: boolean; shelf?: boolean; plant?: boolean; notes?: boolean };

const Room: React.FC<{ f: number; it: Items; dusk?: boolean; laptopOpen?: boolean }> = ({ f, it, dusk, laptopOpen = true }) => (
  <g>
    <defs>
      <linearGradient id="pmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? "#f3d9d0" : "#d6eef2"} /><stop offset="1" stopColor={dusk ? "#f8e8dc" : "#eef8f6"} /></linearGradient>
      <linearGradient id="pmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? "#ff9e7a" : "#8fd3ff"} /><stop offset="1" stopColor={dusk ? "#ffd9a8" : "#dff4ff"} /></linearGradient>
      <radialGradient id="pmGlow"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1920} height={780} fill="url(#pmWall)" />
    {/* 窗：外面是海 */}
    <g>
      <rect x={300} y={150} width={420} height={360} rx={18} fill="url(#pmSky)" stroke="#fff" strokeWidth={16} />
      <path d={`M308,${380} Q420,${370 + Math.sin(f / 20) * 6} 510,380 T712,380 L712,502 L308,502 Z`} fill={dusk ? "#5a7fb8" : "#3fa7d6"} />
      <circle cx={dusk ? 600 : 620} cy={dusk ? 360 : 230} r={36} fill={dusk ? "#ff6a3a" : "#ffd84a"} />
      <path d="M510,150 L510,510 M300,330 L720,330" stroke="#fff" strokeWidth={10} />
      <path d="M270,140 Q300,330 280,540 L250,540 L250,140 Z" fill="#f7b8c8" /><path d="M750,140 Q720,330 740,540 L770,540 L770,140 Z" fill="#f7b8c8" />
    </g>
    {/* 地板 */}
    <rect y={760} width={1920} height={320} fill="#c99a68" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0,${790 + i * 38} L1920,${790 + i * 38}`} stroke="#b5875a" strokeWidth={3} />)}
    <rect y={752} width={1920} height={16} fill="#f2e6d8" />
    {it.shelf && <g>
      <rect x={90} y={330} width={190} height={440} rx={8} fill="#a8754a" stroke="#7a5230" strokeWidth={5} />
      {[0, 1, 2, 3].map((r) => <g key={r}><rect x={100} y={348 + r * 104} width={170} height={8} fill="#7a5230" />{Array.from({ length: 6 }, (_, b) => <rect key={b} x={108 + b * 26} y={360 + r * 104 + (b % 3) * 6} width={20} height={86 - (b % 3) * 6} rx={3} fill={["#e0558f", "#6a3fd8", "#3fa7d6", "#ffb347", "#5aa846", "#ff8fb8"][(b + r) % 6]} />)}</g>)}
    </g>}
    {it.notes && <g>
      {["Ana", "Kenji", "Sofía", "Leo", "Mei", "Tom"].map((n, i) => <g key={i} transform={`translate(${1230 + (i % 3) * 140},${330 + Math.floor(i / 3) * 115}) rotate(${(i % 2 ? 4 : -5)})`}>
        <rect x={-58} y={-48} width={116} height={96} fill={["#fff38a", "#ffc4da", "#b8f0d0"][i % 3]} /><rect x={-18} y={-56} width={36} height={14} fill="rgba(255,255,255,.7)" />
        <text y={12} textAnchor="middle" fontFamily={RND} fontWeight={800} fontSize={30} fill={INK}>{n}</text></g>)}
    </g>}
    {it.rug && <g><ellipse cx={960} cy={930} rx={560} ry={95} fill="#7fc4d6" stroke="#4f97a8" strokeWidth={6} />{[0.75, 0.5, 0.25].map((k, i) => <ellipse key={i} cx={960} cy={930} rx={560 * k} ry={95 * k} fill="none" stroke={["#fff", "#ffd84a", "#fff"][i]} strokeWidth={6} opacity={0.8} />)}</g>}
    {it.lamp && <g>
      <circle cx={700} cy={430} r={180} fill="url(#pmGlow)" />
      <rect x={694} y={440} width={12} height={360} fill="#5a4a3a" /><ellipse cx={700} cy={800} rx={50} ry={12} fill="#5a4a3a" />
      <path d="M640,440 L760,440 L730,370 L670,370 Z" fill="#ffe08a" stroke="#c9a040" strokeWidth={4} />
    </g>}
    {it.plant && <g transform="translate(1520,800)">
      <path d="M-40,0 L40,0 L30,-70 L-30,-70 Z" fill="#e07a5a" />
      {[-60, -25, 10, 45].map((a, i) => <path key={i} d={`M0,-70 Q${a},-170 ${a * 1.6},-${200 + (i % 2) * 40}`} stroke="#4c9a3c" strokeWidth={10} fill="none" strokeLinecap="round" />)}
      {[-60, -25, 10, 45].map((a, i) => <ellipse key={"l" + i} cx={a * 1.6} cy={-200 - (i % 2) * 40} rx={26} ry={14} fill="#5aa846" transform={`rotate(${a},${a * 1.6},${-200 - (i % 2) * 40})`} />)}
    </g>}
    {it.tank && <g>
      <rect x={1600} y={720} width={260} height={60} fill="#7a5230" />
      <rect x={1610} y={520} width={240} height={200} rx={10} fill="#bfe9ff" stroke="#fff" strokeWidth={8} opacity={0.95} />
      <rect x={1614} y={560} width={232} height={156} fill="#3fa7d6" opacity={0.6} />
      {[0, 1, 2].map((i) => { const x = 1650 + ((f * (1 + i * 0.3) + i * 70) % 170); return <g key={i} transform={`translate(${x},${600 + i * 36})`}><ellipse rx={16} ry={9} fill={["#ffb347", "#ff6b6b", "#ffd84a"][i]} /><path d="M-16,0 L-28,-8 L-28,8 Z" fill={["#ffb347", "#ff6b6b", "#ffd84a"][i]} /></g>; })}
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={1660 + i * 40} cy={700 - ((f * 1.5 + i * 30) % 140)} r={5} fill="#fff" opacity={0.7} />)}
    </g>}
    {/* 椅子＋書桌（Awaluz7 坐在書桌後面）*/}
    <rect x={930} y={560} width={150} height={150} rx={20} fill="#f2a65a" stroke="#c97a3a" strokeWidth={6} />
    <rect x={820} y={680} width={620} height={30} rx={6} fill="#b5875a" stroke="#8a6440" strokeWidth={5} />
    <rect x={850} y={710} width={24} height={100} fill="#8a6440" /><rect x={1386} y={710} width={24} height={100} fill="#8a6440" />
    {laptopOpen
      ? <g><path d="M1200,680 L1360,680 L1340,580 L1220,580 Z" fill="#c8ccd8" stroke="#8a90a0" strokeWidth={4} /><rect x={1185} y={672} width={190} height={10} rx={4} fill="#8a90a0" /></g>
      : <rect x={1200} y={668} width={160} height={14} rx={4} fill="#8a90a0" />}
    <g transform="translate(1140,676)"><rect x={-20} y={-44} width={40} height={44} rx={6} fill="#fff" stroke="#8a90a0" strokeWidth={4} />{[0, 1].map((k) => <path key={k} d={`M${-6 + k * 12},-52 q-6,-14 0,-26`} stroke="#c8ccd8" strokeWidth={4} fill="none" opacity={0.5 + 0.4 * Math.sin(f / 15 + k)} />)}</g>
  </g>
);

const Timer: React.FC<{ time: string; label: string; p: number; c?: string }> = ({ time, label, p, c = PINK }) => (
  <div style={{ position: "absolute", top: 40, left: 0, right: 0, textAlign: "center" }}>
    <svg width={180} height={180} viewBox="-90 -90 180 180" style={{ position: "absolute", left: 960 - 480, top: 6 }}>
      <circle r={70} fill="rgba(255,255,255,.85)" stroke="#e6dcf5" strokeWidth={14} />
      <circle r={70} fill="none" stroke={c} strokeWidth={14} strokeDasharray={`${p * 440} 440`} transform="rotate(-90)" strokeLinecap="round" />
      <text y={14} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={40} fill={INK}>{Math.round(p * 100)}%</text>
    </svg>
    <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 130, lineHeight: 1, color: "#fff", ...stroke(16, c) }}>{time}</div>
    <div style={{ marginTop: 6, fontFamily: RND, fontWeight: 800, fontSize: 36, color: "#fff", letterSpacing: 2, ...stroke(8, INK) }}>{label}</div>
  </div>
);

const Hud: React.FC<{ shells: number; done: number }> = ({ shells, done }) => (
  <>
    <div style={{ position: "absolute", top: 30, left: 40, fontFamily: RND, fontWeight: 900, fontSize: 48, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 34, right: 44, textAlign: "right", fontFamily: RND, fontWeight: 900, color: "#fff" }}>
      <div style={{ fontSize: 44, ...stroke(8) }}>🐚 × {shells}</div>
      <div style={{ marginTop: 8, display: "flex", gap: 10, justifyContent: "flex-end" }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 15, border: `4px solid ${INK}`, background: i < done ? PINK : "rgba(255,255,255,.8)" }} />)}</div>
    </div>
  </>
);

export const POMO_SHOTS = ["0:00 空書房・跳上椅子", "25:00 第一輪完成・送貝殼＝地毯", "27:00 休息 5 分・呼吸 4-6", "2:00:00 四輪完成・房間佈置好"];

export const PomodoroBoard: React.FC<{ shot?: number }> = ({ shot = 0 }) => {
  const f = useCurrentFrame() + 40;
  const items: Items[] = [{}, { rug: true }, { rug: true }, { rug: true, lamp: true, tank: true, shelf: true, plant: true, notes: true }];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <Room f={f} it={items[shot]} dusk={shot === 3} laptopOpen={shot !== 2} />
        {shot === 0 && <g>
          <path d="M620,900 Q760,420 1005,560" stroke="#fff" strokeWidth={6} strokeDasharray="18 16" fill="none" opacity={0.9} />
          <g transform="rotate(-12,860,560)"><Awaluz7 x={860} y={640} s={0.42} fill={0.8} phase="in" f={f} /></g>
        </g>}
        {shot === 1 && <g>
          <Awaluz7 x={1005} y={690} s={0.42} fill={0.5} phase="ready" f={f} />
          <Shell x={1090} y={470} s={1.3} /><Sparkles x={1090} y={470} r={70} f={f} />
          <Sparkles x={960} y={930} r={420} f={f} />
          <path d="M1090,520 Q1100,700 1000,860" stroke="#fff" strokeWidth={5} strokeDasharray="14 12" fill="none" />
        </g>}
        {shot === 2 && <g>
          <Awaluz7 x={960} y={940} s={0.5} fill={0.9} phase="in" f={f} />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={900 + i * 18} cy={700 - ((f * 2 + i * 40) % 260)} r={6 + (i % 3) * 3} fill="#fff" stroke="#9fd8ff" strokeWidth={3} opacity={0.8} />)}
        </g>}
        {shot === 3 && <g>
          <Awaluz7 x={1005} y={690} s={0.42} fill={0.5} phase="ready" f={f} />
          <Sparkles x={960} y={600} r={600} f={f} />
        </g>}
      </svg>
      <Hud shells={[0, 1, 1, 4][shot]} done={[0, 1, 1, 4][shot]} />
      {shot === 0 && <>
        <Timer time="25:00" label="FOCUS 1 / 4 · STUDY WITH ME" p={0} />
        <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 46, color: "#fff", ...stroke(9, PINK) }}>Awaluz7 hops on the chair. Let's start.</div>
      </>}
      {shot === 1 && <>
        <Timer time="00:00" label="FOCUS 1 / 4 ✓  +1 🐚" p={1} />
        <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 46, color: "#fff", ...stroke(9, PINK) }}>A gift for you → 🐚 = a new rug!</div>
      </>}
      {shot === 2 && <>
        <Timer time="IN 3" label="BREAK 4:12 · BREATHE 4-6" p={0.16} c="#3fa7d6" />
        <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 44, color: "#fff", ...stroke(9, "#3fa7d6") }}>Laptop closed. Breathe with Awaluz7.</div>
      </>}
      {shot === 3 && <>
        <Timer time="DONE!" label="4 / 4 · ROOM COMPLETE 🏠" p={1} />
        <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: RND, fontWeight: 900, fontSize: 42, color: "#fff", ...stroke(9, PINK) }}>Comment your name — it goes on the wall next time ✍️</div>
      </>}
      <div style={{ position: "absolute", left: 18, bottom: 10, fontFamily: '"PingFang TC", sans-serif', fontSize: 22, color: "#fff", background: "rgba(0,0,0,.45)", padding: "2px 10px", borderRadius: 8 }}>分鏡 {shot + 1}/4 · {POMO_SHOTS[shot]}</div>
    </AbsoluteFill>
  );
};
