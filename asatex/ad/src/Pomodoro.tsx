// FeelFul〈Pomodoro with Awaluz7〉正式版（2026-12-04 用戶：「番茄鐘 shots 跟 25 分鐘長片 做成影片」）
// PomoLong 16:9 30:50＝開場 15s → 專注 25:00（Awaluz7 看書／打字、6 分與 18 分舉 Phone down 牌、12:30 Halfway）→ 送貝殼＝地毯 → 休息 5 分吸4吐6 29 口 → 片尾留言名字
// PomoShort 9:16 58s＝鉤子 → 4 輪縮時（每輪多一件家具）→ 一口呼吸 → 房間完成導長片
// 時間表 levels/pomo.json（asatex/pomodoro/gen_pomo.py）。Awaluz7＝OctoV2。
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { OctoV2 } from "./OctoV2";
import { LOOKS } from "./FamilySheet";
import { RND } from "./FeelFul";
import P from "./levels/pomo.json";

const INK = "#3b2466";
const PINK = "#e0558f";
const BLUE = "#3fa7d6";
const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const stroke = (w: number, c = INK) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });
const mmss = (s: number) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, "0")}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
export const POMO_FPS = 30;
export const POMO_LONG_DUR = Math.round(P.long.total * POMO_FPS);
export const POMO_SHORT_DUR = Math.round(P.short.total * POMO_FPS);

// ── 版面：H＝1920×1080、V＝1080×1920 ──
type Lay = {
  W: number; H: number; floorY: number; win: [number, number, number, number]; deskX: [number, number]; deskY: number; chairX: number; octo: { x: number; s: number }; laptopX: number; mugX: number;
  rug: [number, number, number, number]; breakOcto: { x: number; y: number; s: number }; shelf: [number, number, number, number]; lamp: { x: number; desk: boolean };
  tank: [number, number, number, number]; plant: [number, number]; notes: [number, number, number]; timerTop: number;
};
const LH: Lay = {
  W: 1920, H: 1080, floorY: 760, win: [300, 150, 420, 360], deskX: [820, 1440], deskY: 680, chairX: 1005, octo: { x: 1005, s: 0.42 }, laptopX: 1200, mugX: 1140,
  rug: [960, 930, 560, 95], breakOcto: { x: 960, y: 940, s: 0.5 }, shelf: [90, 330, 190, 440], lamp: { x: 700, desk: false },
  tank: [1610, 520, 240, 200], plant: [1520, 800], notes: [1230, 330, 140], timerTop: 40,
};
const LV: Lay = {
  W: 1080, H: 1920, floorY: 1250, win: [80, 440, 400, 320], deskX: [230, 1000], deskY: 1150, chairX: 545, octo: { x: 545, s: 0.45 }, laptopX: 780, mugX: 700,
  rug: [540, 1580, 470, 110], breakOcto: { x: 540, y: 1600, s: 0.55 }, shelf: [25, 800, 185, 450], lamp: { x: 300, desk: true },
  tank: [600, 450, 400, 190], plant: [985, 1320], notes: [665, 790, 135], timerTop: 110,
};

const Awaluz7: React.FC<{ x: number; y: number; s: number; fill: number; phase: string; f: number; rot?: number }> = ({ x, y, s, fill, phase, f, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}><g transform={`translate(0,${-170 * s}) scale(${s})`}><OctoV2 fill={fill} phase={phase} f={f} look={LOOKS.octo} /></g></g>
);
const Shell: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,-34 L30,18 Q0,34 -30,18 Z" fill="#ffd9c2" stroke="#d98a6a" strokeWidth={4} strokeLinejoin="round" />
    {[-16, -6, 6, 16].map((dx, i) => <path key={i} d={`M0,-30 L${dx},22`} stroke="#e8a888" strokeWidth={3} />)}
    <rect x={-12} y={20} width={24} height={10} rx={4} fill="#ffd9c2" stroke="#d98a6a" strokeWidth={3} />
  </g>
);
const Sparkles: React.FC<{ x: number; y: number; r: number; f: number; o?: number }> = ({ x, y, r, f, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: 12 }, (_, i) => { const a = i * 0.53 + f / 40, d = r + 14 * Math.sin(f / 9 + i);
    return <path key={i} transform={`translate(${x + Math.cos(a) * d},${y + Math.sin(a) * d * 0.5}) rotate(${f * 3 + i * 30})`} d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#fff6b0" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />; })}</g>
);

// 家具出現程度 0..1（彈出）
type Items = { rug: number; lamp: number; tank: number; plant: number; shelf: number; notes: number };
const pop = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 0.25 * Math.sin(Math.PI * k) - 0.0 * k) * Math.min(1, k * 3);

const Room: React.FC<{ L: Lay; f: number; it: Items; sky: number; laptopOpen: boolean; screenGlow: number }> = ({ L, f, it, sky, laptopOpen, screenGlow }) => {
  const [wx, wy, ww, wh] = L.win, sea = wy + wh * 0.6;
  const sunX = wx + ww * (0.25 + 0.5 * sky), sunY = wy + wh * (0.45 - 0.25 * Math.sin(Math.PI * sky));
  const sc = (k: number, cx: number, cy: number) => `translate(${cx},${cy}) scale(${pop(k)}) translate(${-cx},${-cy})`;
  return (
    <g>
      <defs>
        <linearGradient id="pmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6eef2" /><stop offset="1" stopColor="#eef8f6" /></linearGradient>
        <linearGradient id="pmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="1" stopColor="#dff4ff" /></linearGradient>
        <radialGradient id="pmGlow"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient>
        <clipPath id="pmWin"><rect x={wx} y={wy} width={ww} height={wh} rx={18} /></clipPath>
      </defs>
      <rect width={L.W} height={L.floorY + 20} fill="url(#pmWall)" />
      <g clipPath="url(#pmWin)">
        <rect x={wx} y={wy} width={ww} height={wh} fill="url(#pmSky)" />
        <circle cx={sunX} cy={sunY} r={34} fill="#ffd84a" />
        {[0, 1].map((c) => <g key={c} transform={`translate(${wx + ((f * 0.3 + c * ww * 0.6) % (ww + 200)) - 100},${wy + 50 + c * 40})`}><ellipse rx={60} ry={18} fill="#fff" /><ellipse cx={-22} cy={-12} rx={32} ry={18} fill="#fff" /></g>)}
        <path d={`M${wx},${sea} ${Array.from({ length: 9 }, (_, i) => `Q${wx + (i + 0.5) * ww / 8},${sea + 8 * Math.sin(f / 15 + i)} ${wx + (i + 1) * ww / 8},${sea}`).join(" ")} L${wx + ww},${wy + wh} L${wx},${wy + wh} Z`} fill={BLUE} />
      </g>
      <rect x={wx} y={wy} width={ww} height={wh} rx={18} fill="none" stroke="#fff" strokeWidth={16} />
      <path d={`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh / 2} L${wx + ww},${wy + wh / 2}`} stroke="#fff" strokeWidth={10} />
      <path d={`M${wx - 30},${wy - 10} Q${wx},${wy + wh / 2} ${wx - 20},${wy + wh + 30} L${wx - 50},${wy + wh + 30} L${wx - 50},${wy - 10} Z`} fill="#f7b8c8" />
      <path d={`M${wx + ww + 30},${wy - 10} Q${wx + ww},${wy + wh / 2} ${wx + ww + 20},${wy + wh + 30} L${wx + ww + 50},${wy + wh + 30} L${wx + ww + 50},${wy - 10} Z`} fill="#f7b8c8" />
      <rect y={L.floorY} width={L.W} height={L.H - L.floorY} fill="#c99a68" />
      {Array.from({ length: Math.ceil((L.H - L.floorY) / 38) }, (_, i) => <path key={i} d={`M0,${L.floorY + 30 + i * 38} L${L.W},${L.floorY + 30 + i * 38}`} stroke="#b5875a" strokeWidth={3} />)}
      <rect y={L.floorY - 8} width={L.W} height={16} fill="#f2e6d8" />
      {it.shelf > 0 && <g transform={sc(it.shelf, L.shelf[0] + L.shelf[2] / 2, L.shelf[1] + L.shelf[3])}>
        <rect x={L.shelf[0]} y={L.shelf[1]} width={L.shelf[2]} height={L.shelf[3]} rx={8} fill="#a8754a" stroke="#7a5230" strokeWidth={5} />
        {[0, 1, 2, 3].map((r) => <g key={r}><rect x={L.shelf[0] + 10} y={L.shelf[1] + 18 + r * 104} width={L.shelf[2] - 20} height={8} fill="#7a5230" />{Array.from({ length: Math.floor((L.shelf[2] - 20) / 27) }, (_, b) => <rect key={b} x={L.shelf[0] + 18 + b * 26} y={L.shelf[1] + 30 + r * 104 + (b % 3) * 6} width={20} height={86 - (b % 3) * 6} rx={3} fill={["#e0558f", "#6a3fd8", "#3fa7d6", "#ffb347", "#5aa846", "#ff8fb8"][(b + r) % 6]} />)}</g>)}
      </g>}
      {it.notes > 0 && <g transform={sc(it.notes, L.notes[0] + L.notes[2], L.notes[1] + 60)}>
        {["Ana", "Kenji", "Sofía", "Leo", "Mei", "Tom"].map((n, i) => <g key={i} transform={`translate(${L.notes[0] + (i % 3) * L.notes[2]},${L.notes[1] + Math.floor(i / 3) * 115}) rotate(${i % 2 ? 4 : -5})`}>
          <rect x={-58} y={-48} width={116} height={96} fill={["#fff38a", "#ffc4da", "#b8f0d0"][i % 3]} /><rect x={-18} y={-56} width={36} height={14} fill="rgba(255,255,255,.7)" />
          <text y={12} textAnchor="middle" fontFamily={RND} fontWeight={800} fontSize={30} fill={INK}>{n}</text></g>)}
      </g>}
      {it.tank > 0 && <g transform={sc(it.tank, L.tank[0] + L.tank[2] / 2, L.tank[1] + L.tank[3])}>
        <rect x={L.tank[0] - 10} y={L.tank[1] + L.tank[3]} width={L.tank[2] + 20} height={30} fill="#7a5230" />
        <rect x={L.tank[0]} y={L.tank[1]} width={L.tank[2]} height={L.tank[3]} rx={10} fill="#bfe9ff" stroke="#fff" strokeWidth={8} />
        <rect x={L.tank[0] + 4} y={L.tank[1] + 36} width={L.tank[2] - 8} height={L.tank[3] - 40} fill={BLUE} opacity={0.6} />
        {[0, 1, 2].map((i) => { const x = L.tank[0] + 30 + ((f * (1 + i * 0.3) + i * 70) % (L.tank[2] - 60)); return <g key={i} transform={`translate(${x},${L.tank[1] + 70 + i * 36})`}><ellipse rx={16} ry={9} fill={["#ffb347", "#ff6b6b", "#ffd84a"][i]} /><path d="M-16,0 L-28,-8 L-28,8 Z" fill={["#ffb347", "#ff6b6b", "#ffd84a"][i]} /></g>; })}
        {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={L.tank[0] + 40 + i * (L.tank[2] - 80) / 4} cy={L.tank[1] + L.tank[3] - 10 - ((f * 1.5 + i * 30) % (L.tank[3] - 50))} r={5} fill="#fff" opacity={0.7} />)}
      </g>}
      {it.plant > 0 && <g transform={`translate(${L.plant[0]},${L.plant[1]}) scale(${pop(it.plant)})`}>
        <path d="M-40,0 L40,0 L30,-70 L-30,-70 Z" fill="#e07a5a" />
        {[-60, -25, 10, 45].map((a, i) => <path key={i} d={`M0,-70 Q${a},-170 ${a * 1.6},-${200 + (i % 2) * 40}`} stroke="#4c9a3c" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        {[-60, -25, 10, 45].map((a, i) => <ellipse key={"l" + i} cx={a * 1.6} cy={-200 - (i % 2) * 40} rx={26} ry={14} fill="#5aa846" transform={`rotate(${a + Math.sin(f / 40 + i) * 4},${a * 1.6},${-200 - (i % 2) * 40})`} />)}
      </g>}
      {it.rug > 0 && <g transform={sc(it.rug, L.rug[0], L.rug[1])}><ellipse cx={L.rug[0]} cy={L.rug[1]} rx={L.rug[2]} ry={L.rug[3]} fill="#7fc4d6" stroke="#4f97a8" strokeWidth={6} />{[0.75, 0.5, 0.25].map((k, i) => <ellipse key={i} cx={L.rug[0]} cy={L.rug[1]} rx={L.rug[2] * k} ry={L.rug[3] * k} fill="none" stroke={["#fff", "#ffd84a", "#fff"][i]} strokeWidth={6} opacity={0.8} />)}</g>}
      {it.lamp > 0 && !L.lamp.desk && <g transform={sc(it.lamp, L.lamp.x, L.floorY + 40)}>
        <circle cx={L.lamp.x} cy={430} r={180} fill="url(#pmGlow)" />
        <rect x={L.lamp.x - 6} y={440} width={12} height={360} fill="#5a4a3a" /><ellipse cx={L.lamp.x} cy={800} rx={50} ry={12} fill="#5a4a3a" />
        <path d={`M${L.lamp.x - 60},440 L${L.lamp.x + 60},440 L${L.lamp.x + 30},370 L${L.lamp.x - 30},370 Z`} fill="#ffe08a" stroke="#c9a040" strokeWidth={4} />
      </g>}
      {/* 椅子＋書桌 */}
      <rect x={L.chairX - 75} y={L.deskY - 120} width={150} height={150} rx={20} fill="#f2a65a" stroke="#c97a3a" strokeWidth={6} />
      <rect x={L.deskX[0]} y={L.deskY} width={L.deskX[1] - L.deskX[0]} height={30} rx={6} fill="#b5875a" stroke="#8a6440" strokeWidth={5} />
      <rect x={L.deskX[0] + 30} y={L.deskY + 30} width={24} height={100} fill="#8a6440" /><rect x={L.deskX[1] - 54} y={L.deskY + 30} width={24} height={100} fill="#8a6440" />
      {it.lamp > 0 && L.lamp.desk && <g transform={sc(it.lamp, L.lamp.x, L.deskY)}>
        <circle cx={L.lamp.x + 30} cy={L.deskY - 120} r={170} fill="url(#pmGlow)" />
        <ellipse cx={L.lamp.x} cy={L.deskY - 4} rx={36} ry={9} fill="#5a4a3a" /><path d={`M${L.lamp.x},${L.deskY - 4} L${L.lamp.x - 10},${L.deskY - 110} L${L.lamp.x + 40},${L.deskY - 150}`} stroke="#5a4a3a" strokeWidth={10} fill="none" />
        <path d={`M${L.lamp.x + 10},${L.deskY - 170} L${L.lamp.x + 80},${L.deskY - 150} L${L.lamp.x + 60},${L.deskY - 110} Z`} fill="#ffe08a" stroke="#c9a040" strokeWidth={4} />
      </g>}
      {laptopOpen
        ? <g><path d={`M${L.laptopX},${L.deskY} L${L.laptopX + 160},${L.deskY} L${L.laptopX + 140},${L.deskY - 100} L${L.laptopX + 20},${L.deskY - 100} Z`} fill="#c8ccd8" stroke="#8a90a0" strokeWidth={4} />
            <path d={`M${L.laptopX + 30},${L.deskY - 10} L${L.laptopX + 130},${L.deskY - 10} L${L.laptopX + 118},${L.deskY - 88} L${L.laptopX + 42},${L.deskY - 88} Z`} fill={`rgba(160,220,255,${0.25 + 0.6 * screenGlow})`} />
            <rect x={L.laptopX - 15} y={L.deskY - 8} width={190} height={10} rx={4} fill="#8a90a0" /></g>
        : <rect x={L.laptopX} y={L.deskY - 12} width={160} height={14} rx={4} fill="#8a90a0" />}
      <g transform={`translate(${L.mugX},${L.deskY - 4})`}><rect x={-20} y={-44} width={40} height={44} rx={6} fill="#fff" stroke="#8a90a0" strokeWidth={4} />{[0, 1].map((k) => <path key={k} d={`M${-6 + k * 12},-52 q-6,-14 0,-26`} stroke="#c8ccd8" strokeWidth={4} fill="none" opacity={0.5 + 0.4 * Math.sin(f / 15 + k)} />)}</g>
    </g>
  );
};

// 看書：書在 Awaluz7 前面（桌上），每 15 秒翻一頁
const Book: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const flip = (t % 15) / 15, page = flip > 0.93 ? (flip - 0.93) / 0.07 : 0;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M-70,0 L0,8 L70,0 L70,-50 L0,-42 L-70,-50 Z" fill="#fff" stroke="#6a3fd8" strokeWidth={5} strokeLinejoin="round" />
      <path d="M0,8 L0,-42" stroke="#6a3fd8" strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-60},${-36 + i * 10} L${-12},${-32 + i * 10} M12,${-32 + i * 10} L60,${-36 + i * 10}`} stroke="#c9b8ef" strokeWidth={3} />)}
      {page > 0 && <path d={`M0,8 L${70 * Math.cos(Math.PI * page)},0 L${70 * Math.cos(Math.PI * page)},-50 L0,-42 Z`} fill="#f4efff" stroke="#6a3fd8" strokeWidth={4} />}
    </g>
  );
};

const Timer: React.FC<{ L: Lay; time: string; label: string; p: number; c?: string; size?: number }> = ({ L, time, label, p, c = PINK, size = 130 }) => {
  const v = L === LV;
  return (
    <div style={{ position: "absolute", top: L.timerTop, left: 0, right: 0, textAlign: "center" }}>
      {false && <svg width={180} height={180} viewBox="-90 -90 180 180" style={{ position: "absolute", left: 960 - 480, top: 6 }}>
        <circle r={70} fill="rgba(255,255,255,.85)" stroke="#e6dcf5" strokeWidth={14} />
        <circle r={70} fill="none" stroke={c} strokeWidth={14} strokeDasharray={`${p * 440} 440`} transform="rotate(-90)" strokeLinecap="round" />
        <text y={14} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={40} fill={INK}>{Math.round(p * 100)}%</text>
      </svg>}
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: size, lineHeight: 1, color: "#fff", ...stroke(16, c) }}>{time}</div>
      <div style={{ marginTop: 8, fontFamily: RND, fontWeight: 800, fontSize: v ? 40 : 36, color: "#fff", letterSpacing: 2, ...stroke(8) }}>{label}</div>
      {<div style={{ margin: "16px auto 0", width: v ? 600 : 520, height: 22, borderRadius: 11, border: `4px solid ${INK}`, background: "rgba(255,255,255,.8)", overflow: "hidden" }}><div style={{ width: `${p * 100}%`, height: "100%", background: c }} /></div>}
    </div>
  );
};

const Hud: React.FC<{ L: Lay; shells: number; done: number }> = ({ L, shells, done }) => (
  <>
    <div style={{ position: "absolute", top: L === LV ? 40 : 30, left: 40, fontFamily: RND, fontWeight: 900, fontSize: 48, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: L === LV ? 40 : 34, right: 44, textAlign: "right", fontFamily: RND, fontWeight: 900, color: "#fff" }}>
      <div style={{ fontSize: 44, ...stroke(8) }}>🐚 × {shells}</div>
      <div style={{ marginTop: 8, display: "flex", gap: 10, justifyContent: "flex-end" }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 15, border: `4px solid ${INK}`, background: i < done ? PINK : "rgba(255,255,255,.8)" }} />)}</div>
    </div>
  </>
);

const Line: React.FC<{ text: string; o: number; c?: string; bottom?: number; size?: number }> = ({ text, o, c = PINK, bottom = 50, size = 46 }) => (
  <div style={{ position: "absolute", bottom, left: 30, right: 30, textAlign: "center", opacity: o, fontFamily: RND, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: "#fff", ...stroke(9, c) }}>{text}</div>
);
const fadeIO = (t: number, a: number, b: number, d = 0.5) => interpolate(t, [a, a + d, b - d, b], [0, 1, 1, 0], CL);

// 呼吸狀態
const breathAt = (t: number, list: { t0: number; in: number; out: number }[]) => {
  const b = list.find((x) => t >= x.t0 && t < x.t0 + x.in + x.out);
  if (!b) return null;
  const w = t - b.t0, inn = w < b.in;
  return { inn, k: inn ? ease(w / b.in) : ease((w - b.in) / b.out), remain: Math.ceil(inn ? b.in - w - 0.001 : b.in + b.out - w - 0.001), n: list.indexOf(b) };
};
const Bubbles: React.FC<{ x: number; y: number; f: number; o: number }> = ({ x, y, f, o }) => (
  <g opacity={o}>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x - 60 + i * 18 + Math.sin(f / 10 + i) * 8} cy={y - ((f * 2 + i * 40) % 260)} r={6 + (i % 3) * 3} fill="#fff" stroke="#9fd8ff" strokeWidth={3} opacity={0.8} />)}</g>
);

// ══════════ 長片 16:9 ══════════
export const PomoLong: React.FC = () => {
  const f = useCurrentFrame(), t = f / POMO_FPS, L = LH, D = P.long;
  const focusing = t >= D.focus0 && t < D.focus1;
  const remain = t < D.focus0 ? 1500 : t < D.focus1 ? D.focus1 - t : 0;
  const pf = Math.max(0, Math.min(1, (t - D.focus0) / (D.focus1 - D.focus0)));
  const rugK = interpolate(t, [D.focus1 + 3.5, D.focus1 + 4.3], [0, 1], CL);
  const onBreak = t >= D.reward1;
  const br = breathAt(t, D.breaths);
  // Awaluz7：跳上椅子（2–4 秒）→ 專注（看書 45s／打字 15s 循環）→ 休息走到地毯
  const jump = interpolate(t, [2, 4], [0, 1], CL);
  const typing = focusing && (t - D.focus0) % 60 > 45;
  const toRug = interpolate(t, [D.reward1, D.reward1 + 3], [0, 1], CL);
  const fill = br ? (br.inn ? 0.25 + 0.75 * br.k : 1 - 0.75 * br.k) : 0.45 + 0.05 * Math.sin(t * 1.3);
  const phase = br ? (br.inn ? "in" : "out") : typing ? "ready" : "ready";
  const ox = toRug > 0 ? L.octo.x + (L.breakOcto.x - L.octo.x) * ease(toRug) : jump < 1 ? 620 + (L.octo.x - 620) * jump : L.octo.x;
  const oy = toRug > 0 ? L.deskY + 10 + (L.breakOcto.y - L.deskY - 10) * ease(toRug) - 120 * Math.sin(Math.PI * toRug) : jump < 1 ? 900 + (L.deskY + 10 - 900) * jump - 380 * Math.sin(Math.PI * jump) : L.deskY + 10 + (typing ? 4 * Math.sin(t * 9) : 3 * Math.sin(t * 1.3));
  const os = toRug > 0 ? L.octo.s + (L.breakOcto.s - L.octo.s) * toRug : L.octo.s;
  const shellK = interpolate(t, [D.focus1 + 0.5, D.focus1 + 3.5], [0, 1], CL);
  const phone = D.phone.find((p) => t >= p && t < p + 8);
  const items: Items = { rug: rugK, lamp: 0, tank: 0, plant: 0, shelf: 0, notes: 0 };
  const endA = interpolate(t, [D.total - 2.5, D.total], [0, 1], CL);
  return (
    <AbsoluteFill style={{ background: "#d6eef2" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <Room L={L} f={f} it={items} sky={pf} laptopOpen={!onBreak} screenGlow={typing ? 1 : 0.3} />
        <Awaluz7 x={ox} y={oy} s={os} fill={fill} phase={phase} f={f} rot={jump < 1 ? -15 * Math.sin(Math.PI * jump) : 0} />
        {focusing && !typing && <Book x={L.octo.x} y={L.deskY - 2} t={t} />}
        {phone && <g transform={`translate(${L.octo.x - 300},${L.deskY - 150}) rotate(${-6 + 3 * Math.sin(t * 2)})`} opacity={fadeIO(t, phone, phone + 8)}>
          <rect x={-8} y={60} width={16} height={110} fill="#8a6440" /><rect x={-110} y={-50} width={220} height={120} rx={16} fill="#fff" stroke={INK} strokeWidth={6} />
          <text y={0} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={34} fill={PINK}>PHONE DOWN</text><text y={48} textAnchor="middle" fontSize={40}>📵</text></g>}
        {shellK > 0 && shellK < 1 && <g><Shell x={L.octo.x + (L.rug[0] - L.octo.x) * shellK} y={L.deskY - 200 + (L.rug[1] - L.deskY + 200) * shellK - 200 * Math.sin(Math.PI * shellK)} s={1.3} /><Sparkles x={L.octo.x + (L.rug[0] - L.octo.x) * shellK} y={L.deskY - 200 + (L.rug[1] - L.deskY + 200) * shellK - 200 * Math.sin(Math.PI * shellK)} r={60} f={f} /></g>}
        {rugK > 0 && <Sparkles x={L.rug[0]} y={L.rug[1]} r={420} f={f} o={interpolate(t, [D.focus1 + 4, D.focus1 + 9], [1, 0], CL)} />}
        {onBreak && <Bubbles x={L.breakOcto.x} y={L.breakOcto.y - 260} f={f} o={br && !br.inn ? 1 : 0.3} />}
      </svg>
      <Hud L={L} shells={t >= D.focus1 + 3.5 ? 1 : 0} done={t >= D.focus1 ? 1 : 0} />
      {!onBreak && <Timer L={L} time={t >= D.focus1 ? "DONE!" : mmss(Math.ceil(remain))} label={t < D.focus0 ? "25 MIN POMODORO · STUDY WITH ME" : t >= D.focus1 ? "FOCUS ✓  +1 🐚" : "FOCUS · STUDY WITH ME"} p={pf} />}
      {onBreak && t < D.break1 && <Timer L={L} time={br ? `${br.inn ? "IN" : "OUT"} ${br.remain}` : "BREAK"} label={`BREAK ${mmss(Math.ceil(D.break1 - t))} · BREATHE 4-6`} p={(t - D.reward1) / (D.break1 - D.reward1)} c={BLUE} />}
      {t >= D.break1 && <Timer L={L} time="1 / 4 ✓" label="READY FOR ANOTHER ROUND?" p={1} />}
      <Line o={fadeIO(t, 0.3, D.focus0)} text="Awaluz7 hops on the chair. Let's start." />
      <Line o={fadeIO(t, D.half, D.half + 6)} text="Halfway ✓ Keep going." c={BLUE} />
      <Line o={fadeIO(t, D.focus1 + 2.5, D.reward1)} text="A gift for you → 🐚 = a new rug!" />
      <Line o={fadeIO(t, D.reward1 + 0.5, D.breath0 + 10)} text="Laptop closed. Breathe with Awaluz7." c={BLUE} />
      <Line o={fadeIO(t, D.break1 + 1, D.total - 0.3)} text="Comment your name — it goes on the wall next time ✍️" size={42} />
      <AbsoluteFill style={{ background: "#000", opacity: endA }} />
    </AbsoluteFill>
  );
};

// ══════════ Short 9:16 ══════════
const ORDER: (keyof Items)[][] = [["rug"], ["lamp"], ["tank", "plant"], ["shelf", "notes"]];
export const PomoShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / POMO_FPS, L = LV, S = P.short;
  const items: Items = { rug: 0, lamp: 0, tank: 0, plant: 0, shelf: 0, notes: 0 };
  let done = 0, roundIdx = -1, rw = 0;
  S.rounds.forEach((r, i) => {
    const at = r.t0 + r.race;
    if (t >= at) { done = i + 1; ORDER[i].forEach((k) => { items[k] = interpolate(t, [at + 0.3, at + 1.1], [0, 1], CL); }); }
    if (t >= r.t0 && t < r.t0 + 10) { roundIdx = i; rw = t - r.t0; }
  });
  const racing = roundIdx >= 0 && rw < 8;
  const remain = racing ? 1500 * (1 - ease(rw / 8)) : 0;
  const B = S.breath, bw = t - B.t0, inB = bw >= 0 && bw < B.in + B.out;
  const bIn = inB && bw < B.in, bk = inB ? (bIn ? ease(bw / B.in) : ease((bw - B.in) / B.out)) : 0;
  const toRug = interpolate(t, [B.t0 - 1.2, B.t0], [0, 1], CL);
  const fill = inB ? (bIn ? 0.25 + 0.75 * bk : 1 - 0.75 * bk) : 0.45 + 0.05 * Math.sin(t * 1.3);
  const ox = L.octo.x + (L.breakOcto.x - L.octo.x) * ease(toRug), oy = L.deskY + 10 + (L.breakOcto.y - L.deskY - 10) * ease(toRug) - 120 * Math.sin(Math.PI * toRug) + (racing ? 5 * Math.sin(t * 14) : 0);
  const os = L.octo.s + (L.breakOcto.s - L.octo.s) * toRug;
  const ding = roundIdx >= 0 && rw >= 8;
  const endA = interpolate(t, [S.total - 1.2, S.total], [0, 1], CL);
  return (
    <AbsoluteFill style={{ background: "#d6eef2" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Room L={L} f={f} it={items} sky={roundIdx >= 0 ? (rw / 8) % 1 : 0.5} laptopOpen={t < B.t0 - 1.2 || t >= S.end0} screenGlow={racing ? 1 : 0.3} />
        <Awaluz7 x={ox} y={oy} s={os} fill={fill} phase={inB ? (bIn ? "in" : "out") : "ready"} f={f} />
        {racing && <Book x={L.octo.x} y={L.deskY - 2} t={rw * 6} />}
        {ding && <g><Shell x={L.octo.x + 170} y={L.deskY - 260} s={1.4} /><Sparkles x={L.octo.x + 170} y={L.deskY - 260} r={70} f={f} /></g>}
        {inB && <Bubbles x={L.breakOcto.x} y={L.breakOcto.y - 300} f={f} o={bIn ? 0.3 : 1} />}
        {t >= S.end0 && <Sparkles x={540} y={1000} r={430} f={f} />}
      </svg>
      <Hud L={L} shells={done} done={done} />
      {t < S.hook && <Timer L={L} time="25:00" label="STUDY WITH ME" p={0} size={150} />}
      {roundIdx >= 0 && <Timer L={L} time={ding ? "DONE!" : mmss(remain)} label={`ROUND ${roundIdx + 1} / 4${ding ? "  +1 🐚" : ""}`} p={racing ? rw / 8 : 1} size={150} />}
      {inB && <Timer L={L} time={`${bIn ? "IN" : "OUT"} ${Math.ceil(bIn ? B.in - bw - 0.001 : B.in + B.out - bw - 0.001)}`} label="BREAK · BREATHE 4-6" p={bw / 10} c={BLUE} size={150} />}
      {t >= S.end0 && <Timer L={L} time="DONE! 🏠" label="ROOM COMPLETE · 4 / 4" p={1} size={120} />}
      <Line o={fadeIO(t, 0, S.hook + 0.3, 0.2)} bottom={200} size={58} text="Study with me until this room is complete 🐚" />
      <Line o={fadeIO(t, S.end0 + 0.3, S.total)} bottom={160} size={48} text="Full 25-min session on the channel ▶" />
      <AbsoluteFill style={{ background: "#000", opacity: endA }} />
    </AbsoluteFill>
  );
};
