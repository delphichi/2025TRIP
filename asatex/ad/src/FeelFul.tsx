// FeelFul《CalmQuest》呼吸遊戲（9:16，60 秒內，YT Shorts／IG Reels／FB Reels 通用）：
// 粉紅小章魚（護目鏡、星空大眼）在粉紫星空裡游——吸 4 秒鼓起上浮、觸手張開、一路收進黃色星星、穿過星星光圈；吐 6 秒慢慢沉、吹出白色泡泡。
// 開場 3 秒鉤子＋5 輪呼吸＝53 秒，結尾回到最低點可循環。文字全部避開安全區（上 210、下 440、右 120）。
// world="deep"＝LV.2 深海水溝：越潛越暗（0→500 公尺）、護目鏡頭燈、發光海星／水母光圈、海雪、遠處水母與燈籠魚。
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";

loadFont({ family: "Montserrat", url: staticFile("showroom/Montserrat.ttf"), weight: "100 900" });
export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
export const IN = 4, OUT = 6, START = 3.0, N = 5, CYCLE = IN + OUT;
export const DUR_S = START + N * CYCLE;
export const FF_DUR = sec(DUR_S);
export const SANS = '"PingFang TC", "Noto Sans TC", sans-serif';
export const RND = "Montserrat, Arial, sans-serif";

const LOW = 1340, HIGH = 830, CX = 360, SPEED = 260;
const inOut = Easing.inOut(Easing.sin);
export const breath = (t: number) => {
  if (t < START) return { phase: "ready" as const, k: t / START, fill: 0, n: 0 };
  const u = t - START, n = Math.min(N - 1, Math.floor(u / CYCLE)), r = u - n * CYCLE;
  if (r < IN) return { phase: "in" as const, k: r / IN, fill: inOut(r / IN), n };
  return { phase: "out" as const, k: (r - IN) / OUT, fill: 1 - inOut((r - IN) / OUT), n };
};
const yAt = (t: number) => LOW + (HIGH - LOW) * breath(t).fill;
const RINGS = Array.from({ length: N }, (_, i) => START + i * CYCLE + IN);
const STARS = Array.from({ length: N }, (_, i) => Array.from({ length: 6 }, (__, j) => START + i * CYCLE + 0.45 + j * 0.6)).flat();
// 英文版配音（scripts/feelful_en_vo.sh 產生；dur 是實測秒數，用來控制字幕顯示多久）
export type Vo = { id: string; at: number; dur: number; text: string; sub: boolean };
export const voTable = (hook: [string, number], ins: [string, number][], outs: [string, number][], end: [string, number]): Vo[] => [
  { id: "hook", at: 0.05, dur: hook[1], text: hook[0], sub: false },
  ...ins.map(([text, dur], i) => ({ id: `in${i + 1}`, at: START + i * CYCLE + 0.15, dur, text, sub: true })),
  ...outs.map(([text, dur], i) => ({ id: `out${i + 1}`, at: START + i * CYCLE + IN + 0.15, dur, text, sub: true })),
  { id: "end", at: DUR_S - 3.6, dur: end[1], text: end[0], sub: false },
];
// 深海版英文配音（scripts/feelful_deep_vo.sh）
const EN_VO_DEEP = voTable(["Dive into the deep trench with every breath.", 2.88],
  [["Breathe in through your nose.", 1.63], ["Breathe in. Catch the glowing stars.", 2.79], ["Gently in.", 1.3], ["Fill up softly.", 1.44], ["One last breath in.", 1.53]],
  [["Slowly breathe out. Watch the bubbles rise.", 3.3], ["Breathe out. Sink a little deeper.", 2.74], ["And out. It's quiet down here.", 2.88], ["Let it all go.", 1.25], ["And all the way out.", 1.3]],
  ["500 meters deep. Well done.", 2.83]);
const EN_VO: Vo[] = [
  { id: "hook", at: 0.05, dur: 2.97, text: "This level only opens when you breathe right.", sub: false },
  ...[["Breathe in through your nose.", 1.49], ["Breathe in. Collect the stars.", 2.37], ["Gently in.", 1.02], ["Fill up softly.", 1.3], ["One last breath in.", 1.53]].map(([text, dur], i) =>
    ({ id: `in${i + 1}`, at: START + i * CYCLE + 0.15, dur: dur as number, text: text as string, sub: true })),
  ...[["And slowly breathe out. Blow the bubbles.", 3.39], ["Breathe out. Let your shoulders drop.", 2.65], ["And out. Nice and slow.", 2.69], ["Let it all go.", 1.11], ["And all the way out.", 1.3]].map(([text, dur], i) =>
    ({ id: `out${i + 1}`, at: START + i * CYCLE + IN + 0.15, dur: dur as number, text: text as string, sub: true })),
  { id: "end", at: DUR_S - 3.6, dur: 2.69, text: "Five calm breaths. Well done.", sub: false },
];
const MAX_DEPTH = 500;
const scoreAt = (t: number) => STARS.filter((c) => c <= t).length * 10 + RINGS.filter((r) => r <= t).length * 50;

// ── 粉紅小章魚（精緻版 OctoV2，照 brand.jpg）──
const OCTO_K = 0.6; // OctoV2 原尺寸約 520 寬，縮到跟舊版差不多大
const Octo: React.FC<{ fill: number; phase: string; f: number; lamp?: number }> = ({ fill, phase, f, lamp = 0 }) => {
  const s = (0.86 + 0.26 * fill) * OCTO_K;
  const calm = phase === "out";
  return (
    <g transform={`scale(${s})`}>
      {/* 深海：護目鏡頭燈往前照（越深越亮）*/}
      {lamp > 0 && <g opacity={lamp}>
        <defs>
          <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="1200" y2="0"><stop offset="0" stopColor="#e9fbff" stopOpacity="0.55" /><stop offset="0.5" stopColor="#9eeaff" stopOpacity="0.18" /><stop offset="1" stopColor="#9eeaff" stopOpacity="0" /></linearGradient>
          <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="1" stopColor="#bdf3ff" stopOpacity="0" /></radialGradient>
        </defs>
        <path d="M200,-20 L1250,-380 L1250,420 L200,60 Z" fill="url(#beam)" />
        <circle cx={214} cy={18} r={70} fill="url(#lampGlow)" />
      </g>}
      <OctoV2 fill={fill} phase={phase} f={f} />
      {/* 吐氣：從嘴巴吹出白色泡泡，往前方飄上去 */}
      {calm && Array.from({ length: 7 }, (_, i) => {
        const p = (f / 40 + i / 7) % 1;
        const r = 16 + 44 * Math.min(1, p * 2.2);
        const bx = 40 + p * 600, by = 160 - p * 280 + Math.sin(f / 11 + i * 2) * 26;
        const o = interpolate(p, [0, 0.1, 0.8, 1], [0, 0.95, 0.85, 0], clamp);
        return (
          <g key={i} opacity={o}>
            <circle cx={bx} cy={by} r={r} fill="#ffffff" fillOpacity={0.28} stroke="#ffffff" strokeWidth={8} />
            <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill="#ffffff" />
          </g>
        );
      })}
    </g>
  );
};

// ── 粉紫星空（視差捲動）──
export const Space: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const sc = t * SPEED;
  const wrap = (x: number, w: number) => ((x % w) + w) % w;
  const stars = Array.from({ length: 70 }, (_, i) => [(i * 157) % 1400, (i * 263) % 1920, 1.5 + (i % 4), (i % 3) * 0.12 + 0.08] as const);
  return (
    <g>
      <defs>
        <linearGradient id="spaceBg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#3a2878" /><stop offset="0.45" stopColor="#7b5bc4" /><stop offset="0.8" stopColor="#d9a6e0" /><stop offset="1" stopColor="#f6cfe6" /></linearGradient>
        <radialGradient id="neb1"><stop offset="0" stopColor="#ff9fd2" stopOpacity="0.55" /><stop offset="1" stopColor="#ff9fd2" stopOpacity="0" /></radialGradient>
        <radialGradient id="neb2"><stop offset="0" stopColor="#8fb3ff" stopOpacity="0.45" /><stop offset="1" stopColor="#8fb3ff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#spaceBg)" />
      <ellipse cx={wrap(300 - sc * 0.05, 1600) - 200} cy={700} rx={520} ry={360} fill="url(#neb1)" />
      <ellipse cx={wrap(1100 - sc * 0.05, 1600) - 200} cy={1050} rx={480} ry={320} fill="url(#neb2)" />
      {stars.map(([x, y, r, sp], i) => <circle key={i} cx={wrap(x - sc * sp, 1400) - 160} cy={y} r={r} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 15 + i))} />)}
      {/* 行星 */}
      {[[200, 360, 70, "#c86bb0", 0.12], [900, 520, 54, "#6f6fd6", 0.18], [600, 1500, 90, "#9a70d8", 0.08]].map(([x, y, r, c, sp], i) => {
        const cx = wrap((x as number) - sc * (sp as number), 1500) - 200;
        return (
          <g key={i} transform={`translate(${cx},${y})`}>
            <circle r={r as number} fill={c as string} />
            <circle r={r as number} fill="url(#neb1)" opacity={0.6} />
            <ellipse rx={(r as number) * 1.7} ry={(r as number) * 0.4} fill="none" stroke="#ffd6f0" strokeWidth={6} opacity={0.8} transform="rotate(-15)" />
          </g>
        );
      })}
      {/* 底部粉色雲海 */}
      {[0, 1, 2].map((i) => {
        const off = -wrap(sc * 0.5, 900) + i * 900;
        return <path key={i} d={`M${off},1920 L${off},1640 Q${off + 120},1560 ${off + 240},1620 Q${off + 380},1540 ${off + 520},1610 Q${off + 680},1550 ${off + 900},1630 L${off + 900},1920 Z`} fill="#fbe1f0" opacity={0.92} />;
      })}
    </g>
  );
};

// ── 深海水溝（左→右游、越潛越暗）──
const noise = (x: number) => 0.5 + 0.22 * Math.sin(x * 0.0123) + 0.16 * Math.sin(x * 0.031 + 1.3) + 0.08 * Math.sin(x * 0.077 + 2.1) + 0.04 * Math.sin(x * 0.19 + 0.4);
const ridge = (sc: number, par: number, base: number, amp: number, top: boolean, seed: number) => {
  const pts: string[] = [];
  for (let x = -60; x <= 1140; x += 30) pts.push(`${x},${(base + (top ? 1 : -1) * amp * noise((x + sc * par) * 1 + seed)).toFixed(1)}`);
  return top ? `M-60,0 L${pts.join(" L")} L1140,0 Z` : `M-60,1920 L${pts.join(" L")} L1140,1920 Z`;
};
export const Deep: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const sc = t * SPEED, d = Math.min(1, t / DUR_S);
  const wrap = (x: number, w: number) => ((x % w) + w) % w;
  const snow = Array.from({ length: 90 }, (_, i) => [(i * 173) % 1200, (i * 389) % 1920, 1.4 + (i % 3) * 0.9, 0.15 + (i % 4) * 0.08] as const);
  const jellies = [[260, 560, 0.1, "#ff9fd8", 1], [880, 980, 0.16, "#8ff0ff", 0.8], [560, 1300, 0.07, "#c7a6ff", 0.7]] as const;
  return (
    <g>
      <defs>
        <linearGradient id="seaA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa6c9" /><stop offset="0.5" stopColor="#15608f" /><stop offset="1" stopColor="#0a3460" /></linearGradient>
        <linearGradient id="seaB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e2d57" /><stop offset="0.55" stopColor="#071a3a" /><stop offset="1" stopColor="#030b1f" /></linearGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6fbff" stopOpacity="0.5" /><stop offset="1" stopColor="#e6fbff" stopOpacity="0" /></linearGradient>
        <radialGradient id="glowC"><stop offset="0" stopColor="#8ff0ff" stopOpacity="0.9" /><stop offset="1" stopColor="#8ff0ff" stopOpacity="0" /></radialGradient>
        <radialGradient id="glowP"><stop offset="0" stopColor="#ff9fd8" stopOpacity="0.9" /><stop offset="1" stopColor="#ff9fd8" stopOpacity="0" /></radialGradient>
        <radialGradient id="glowY"><stop offset="0" stopColor="#fff2a0" stopOpacity="1" /><stop offset="1" stopColor="#ffd84a" stopOpacity="0" /></radialGradient>
        <radialGradient id="vign" cx="0.4" cy="0.55" r="0.75"><stop offset="0.45" stopColor="#000814" stopOpacity="0" /><stop offset="1" stopColor="#000814" stopOpacity="0.85" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#seaA)" />
      <rect width={1080} height={1920} fill="url(#seaB)" opacity={interpolate(d, [0, 0.85], [0.05, 1], clamp)} />
      {/* 從水面斜射下來的光（越深越淡）*/}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 120 + i * 230 + Math.sin(f / 50 + i) * 30 - wrap(sc * 0.04, 230);
        return <path key={i} d={`M${x},0 L${x + 90},0 L${x + 260},1500 L${x + 120},1500 Z`} fill="url(#ray)" opacity={0.35 * (1 - d) ** 1.5} />;
      })}
      {/* 遠景水溝岩壁（上方垂下＋下方海床）*/}
      <path d={ridge(sc, 0.12, 120, 150, true, 0)} fill="#0b2c52" opacity={0.75} />
      <path d={ridge(sc, 0.12, 1580, 220, false, 500)} fill="#0b2c52" opacity={0.75} />
      {/* 遠處燈籠魚（後半段出現）*/}
      {(() => {
        const ax = wrap(1300 - sc * 0.18, 2200) - 300, ay = 700 + Math.sin(f / 40) * 30, o = interpolate(d, [0.45, 0.6], [0, 1], clamp);
        return o > 0 && <g transform={`translate(${ax},${ay}) scale(-1,1)`} opacity={o}>
          <path d="M-70,0 Q-40,-50 30,-30 Q70,-10 70,10 Q60,40 0,40 Q-50,36 -70,0 Z M-70,0 L-110,-26 L-104,0 L-110,26 Z" fill="#06142b" />
          <path d="M40,-28 Q70,-80 110,-70" stroke="#06142b" strokeWidth={5} fill="none" />
          <circle cx={112} cy={-68} r={40} fill="url(#glowY)" /><circle cx={112} cy={-68} r={9} fill="#fffbe0" />
          <circle cx={46} cy={-4} r={6} fill="#bfe9ff" opacity={0.7} />
        </g>;
      })()}
      {/* 水母 */}
      {jellies.map(([x0, y0, sp, c, k], i) => {
        const x = wrap(x0 - sc * sp, 1400) - 160, y = y0 + Math.sin(f / 35 + i * 2) * 40, pump = 1 + 0.08 * Math.sin(f / 9 + i);
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${k})`} opacity={0.85}>
            <circle r={110} fill={i === 0 ? "url(#glowP)" : "url(#glowC)"} opacity={0.35} />
            {[-30, -10, 10, 30].map((tx, j) => <path key={j} d={`M${tx},10 q${8 * Math.sin(f / 12 + j)},40 0,80 q${-8 * Math.sin(f / 12 + j)},40 0,80`} stroke={c} strokeWidth={4} fill="none" opacity={0.7} />)}
            <path d={`M-${50 * pump},10 Q-${52 * pump},-60 0,-62 Q${52 * pump},-60 ${50 * pump},10 Q25,0 0,12 Q-25,0 -${50 * pump},10 Z`} fill={c} opacity={0.55} stroke="#fff" strokeWidth={3} />
            <ellipse cx={-16} cy={-36} rx={14} ry={7} fill="#fff" opacity={0.6} />
          </g>
        );
      })}
      {/* 近景海床＋發光海葵／管蟲 */}
      <path d={ridge(sc, 0.5, 1700, 140, false, 1200)} fill="#051530" />
      {Array.from({ length: 14 }, (_, i) => {
        const wx = i * 160, x = wrap(wx - sc * 0.5, 2240) - 100;
        if (x < -80 || x > 1160) return null;
        const gy = 1700 - 140 * noise(x + sc * 0.5 + 1200) + 6;
        const pink = i % 3 === 0;
        return (
          <g key={i} transform={`translate(${x},${gy})`}>
            <circle r={46} fill={pink ? "url(#glowP)" : "url(#glowC)"} opacity={0.5 + 0.3 * Math.sin(f / 14 + i)} />
            {[-14, -5, 4, 13].map((dx, j) => <path key={j} d={`M${dx},0 q${6 * Math.sin(f / 16 + i + j)},-22 ${dx * 0.6},-${30 + (j % 2) * 10}`} stroke={pink ? "#ffb3e0" : "#9ff5ff"} strokeWidth={5} strokeLinecap="round" fill="none" />)}
          </g>
        );
      })}
      <path d={ridge(sc, 0.5, 70, 110, true, 2400)} fill="#051530" />
      {/* 海雪 */}
      {snow.map(([x0, y0, r, sp], i) => <circle key={i} cx={wrap(x0 - sc * sp + Math.sin(f / 30 + i) * 6, 1200) - 60} cy={wrap(y0 + t * 18, 1920)} r={r} fill="#dff6ff" opacity={0.35 + 0.3 * Math.abs(Math.sin(f / 20 + i))} />)}
      {/* 越深四周越暗 */}
      <rect width={1080} height={1920} fill="url(#vign)" opacity={interpolate(d, [0.1, 1], [0, 0.9], clamp)} />
    </g>
  );
};

const Items: React.FC<{ t: number; f: number; deep?: boolean }> = ({ t, f, deep = false }) => {
  const sx = (when: number) => CX + (when - t) * SPEED;
  const seaStar = (r: number) => Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2, rr = k % 2 ? r * 0.45 : r; return `${k ? "L" : "M"}${(Math.sin(a) * rr).toFixed(1)},${(-Math.cos(a) * rr).toFixed(1)}`; }).join(" ") + " Z";
  const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;
  return (
    <g>
      {RINGS.map((r, i) => {
        const x = sx(r);
        if (x < -220 || x > 1300) return null;
        const passed = t >= r, glow = passed ? interpolate(t - r, [0, 0.7], [1, 0], clamp) : 0;
        return (
          <g key={"r" + i} transform={`translate(${x},${HIGH})`}>
            {deep && <ellipse rx={80} ry={170} fill="none" stroke="#8ff0ff" strokeWidth={46} opacity={0.18} />}
            <ellipse rx={80} ry={170} fill="none" stroke={deep ? "#8ff0ff" : "#ffe6a8"} strokeWidth={22} opacity={passed ? 0.45 : 1} />
            <ellipse rx={80} ry={170} fill="none" stroke="#fff" strokeWidth={6} />
            {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={star(14)} fill={deep ? "#d8fbff" : "#fff6c8"} transform={`translate(${Math.sin((k / 6) * Math.PI * 2 + f / 20) * 80},${Math.cos((k / 6) * Math.PI * 2 + f / 20) * 170})`} />)}
            {glow > 0 && <ellipse rx={80 + 140 * (1 - glow)} ry={170 + 140 * (1 - glow)} fill="none" stroke="#ffd6f0" strokeWidth={10} opacity={glow} />}
          </g>
        );
      })}
      {STARS.map((c, i) => {
        const x = sx(c), y = yAt(c);
        if (x < -100 || x > 1200) return null;
        const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
        if (pop <= 0) return null;
        return (
          <g key={"s" + i} transform={`translate(${x},${y - (got ? (1 - pop) * 70 : 0)}) rotate(${f * 2 + i * 30}) scale(${got ? 1 + (1 - pop) * 0.8 : 1})`} opacity={pop}>
            {deep ? <>
              <circle r={70} fill="url(#glowY)" opacity={0.55} />
              <path d={seaStar(46)} fill="#ffd84a" stroke="#c98a12" strokeWidth={4} strokeLinejoin="round" />
              {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.sin((k / 5) * Math.PI * 2) * 22} cy={-Math.cos((k / 5) * Math.PI * 2) * 22} r={4} fill="#fff6c0" />)}
              <circle r={7} fill="#fff6c0" />
            </> : <>
              <path d={star(44)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} />
              <path d={star(18)} fill="#fff8d8" />
            </>}
          </g>
        );
      })}
    </g>
  );
};

export const BigText: React.FC<{ zh: string; en: string; top: number; k: number; c?: string }> = ({ zh, en, top, k, c = "#6a3fd8" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", transform: `scale(${0.88 + 0.12 * k})` }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 180, lineHeight: 1, color: c, WebkitTextStroke: "18px #ffffff", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(60,30,120,.2)" }}>{zh}</div>
    <div style={{ marginTop: 10, fontFamily: RND, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: "#fff", WebkitTextStroke: `8px ${c}`, paintOrder: "stroke fill" }}>{en}</div>
  </div>
);

export const FeelFul: React.FC<{ lang?: "zh" | "en"; world?: "space" | "deep" }> = ({ lang = "zh", world = "space" }) => {
  const en = lang === "en";
  const deep = world === "deep";
  const C = deep ? "#1f63c4" : "#6a3fd8";
  const vo = deep ? EN_VO_DEEP : EN_VO;
  const voDir = deep ? "feelful/deep/en" : "feelful/en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const b = breath(t);
  const y = yAt(t);
  const tilt = b.phase === "in" ? -6 : b.phase === "out" ? 4 : 0;
  const remain = b.phase === "in" ? Math.ceil(IN - b.k * IN - 0.001) : b.phase === "out" ? Math.ceil(OUT - b.k * OUT - 0.001) : 0;
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, START - 0.2, START + 0.2], [0, 1, 1, 0], clamp);
  const depth = Math.round(interpolate(t, [START, DUR_S - 4], [0, MAX_DEPTH], clamp) / 5) * 5;
  const endMsg = interpolate(t, [DUR_S - 4, DUR_S - 3.4, DUR_S - 0.4, DUR_S], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: deep ? "#0a3460" : "#3a2878", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {deep ? <Deep t={t} f={f} /> : <Space t={t} f={f} />}
        <Items t={t} f={f} deep={deep} />
        <g transform={`translate(${CX},${y}) rotate(${tilt}) scale(1.15)`}><Octo fill={b.fill} phase={b.phase} f={f} lamp={deep ? interpolate(t, [START, DUR_S * 0.6], [0.25, 1], clamp) : 0} /></g>
      </svg>
      {/* 品牌＋HUD（上方安全區 210 以下）*/}
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4 }}>🎮 CalmQuest · {deep ? "LV.2 Deep Trench" : "LV.1"}</div>
          {deep && <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#9ff5ff", letterSpacing: 1, marginTop: 6, WebkitTextStroke: "5px #04122b", paintOrder: "stroke fill" }}>⬇ {depth} m</div>}
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(scoreAt(t)).padStart(4, "0")}</div>
        </div>
      </div>
      {/* 呼吸量表 */}
      <div style={{ position: "absolute", left: 44, top: 560, width: 54, height: 680, borderRadius: 27, background: "rgba(255,255,255,.35)", border: "6px solid #fff", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${b.fill * 100}%`, background: deep ? "linear-gradient(0deg,#1f63c4,#8ff0ff)" : "linear-gradient(0deg,#6a3fd8,#ffb6dc)" }} />
      </div>
      {b.phase !== "ready" && endMsg < 0.05 && <BigText zh={en ? `${b.phase === "in" ? "IN" : "OUT"} ${remain}` : `${b.phase === "in" ? "吸" : "吐"} ${remain}`} en={en ? (b.phase === "in" ? "BREATHE IN" : "BREATHE OUT") : b.phase === "in" ? "INHALE" : "EXHALE"} top={330} k={pulse} c={C} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 60 : 64, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>{deep ? (en ? <>Dive into the deep trench<br />with every breath</> : <>跟著呼吸<br />潛進深海</>) : en ? <>This level only opens<br />when you breathe right</> : <>這一關<br />只有呼吸對了才過得去</>}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{deep ? (en ? <>500 meters deep.<br />Well done 🌊</> : <>你潛到了 500 公尺<br />做得很好 🌊</>) : en ? <>Five calm breaths.<br />Well done 🌿</> : <>你剛剛完成了<br />5 次放鬆呼吸 🌿</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={deep ? 0.3 : 0.5} />
      {deep && <Audio src={staticFile("feelful/deep/ambience.wav")} volume={0.55} />}
      {!en && <Audio src={staticFile(deep ? "feelful/deep/zh/hook.wav" : "feelful/hook.wav")} volume={0.9} />}
      {Array.from({ length: N }, (_, i) => (
        <React.Fragment key={i}>
          <Sequence from={sec(START + i * CYCLE)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.45} /></Sequence>
          <Sequence from={sec(START + i * CYCLE + IN)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <Sequence from={sec(START + 0.1)}><Audio src={staticFile(deep ? "feelful/deep/zh/in.wav" : "feelful/in.wav")} volume={0.9} /></Sequence>}
      {!en && <Sequence from={sec(START + IN + 0.2)}><Audio src={staticFile(deep ? "feelful/deep/zh/out.wav" : "feelful/out.wav")} volume={0.9} /></Sequence>}
      {!en && deep && <Sequence from={sec(DUR_S - 3.6)}><Audio src={staticFile("feelful/deep/zh/end.wav")} volume={0.9} /></Sequence>}
      {en && vo.map((v) => <Sequence key={v.id} from={sec(v.at)}><Audio src={staticFile(`${voDir}/${v.id}.wav`)} volume={1} /></Sequence>)}
      {/* 英文字幕（開場／結尾已有大字，不重複）*/}
      {en && vo.filter((v) => v.sub).map((v) => {
        const o = interpolate(t, [v.at - 0.1, v.at + 0.1, v.at + v.dur + 0.5, v.at + v.dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && (
          <div key={"sub" + v.id} style={{ position: "absolute", left: 36, right: 120, top: 1400, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff", textAlign: "center", background: deep ? "rgba(4,22,52,.66)" : "rgba(59,36,102,.62)", borderRadius: 30, padding: "14px 30px", whiteSpace: "pre-line" }}>{v.text.replace(/\. (?=\S)/g, ".\n")}</div>
          </div>
        );
      })}
      {RINGS.map((r, i) => <Sequence key={"rs" + i} from={sec(r)}><Audio src={staticFile("feelful/ring.wav")} volume={0.45} /></Sequence>)}
      {STARS.map((c, i) => <Sequence key={"cs" + i} from={sec(c)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
