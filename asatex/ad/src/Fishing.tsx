// FeelFul《CalmQuest》LV.17 釣魚 Just Breathe Fishing（2026-10-20 用戶提案，參考碼頭釣魚遊戲：木桶裝滿魚、藍色小屋）。
//   吸 4：章魚揮竿，浮標飛出去落水，魚鉤沉下去
//   停 4：章魚不動，魚一隻接一隻游過來上鉤（一條線串好幾隻）
//   吐 6：收線拉竿，魚飛出水面掉進木桶
// 吸4停4吐6，4 輪＋開場＝59 秒。側面剖面：上半碼頭，下半看得到水裡。
// FishingSheet＝三格確認圖；CalmFishing（CalmFishing／CalmFishingEN）＝正式版 52 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";
import { Fireworks } from "./Halloween";

const INK = "#3b2466";
const C = "#1f8fe0";
export const WATER = 1010; // 水面 y
export const OCTO = { x: 300, y: 985 }; // 章魚站在碼頭（腳底）
export const TIP = { x: 560, y: 690 }; // 竿尖
export const LINE_X = 760; // 浮標／魚線落水的位置
export const HOOKS = [0.45, 0.65, 0.85, 1]; // 一條線上的鉤（比例＝深度）

// 可愛小魚（朝右）；c＝主色
export const Fish: React.FC<{ c: string; f: number; flip?: boolean }> = ({ c, f, flip }) => {
  const w = Math.sin(f / 4) * 10;
  return (
    <g transform={flip ? "scale(-1,1)" : undefined}>
      <path d={`M-40,0 L-66,${-22 + w} L-62,0 L-66,${22 - w} Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <ellipse rx={46} ry={28} fill={c} stroke={INK} strokeWidth={4} />
      <path d="M-6,-26 Q10,-46 24,-24 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={-6} cy={8} rx={22} ry={10} fill="#fff" opacity={0.35} />
      <circle cx={22} cy={-6} r={8} fill="#fff" /><circle cx={24} cy={-6} r={4} fill={INK} />
      <path d="M36,6 Q42,10 46,4" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};
const FISH_C = ["#ff9a5a", "#5fbcef", "#ffd84a", "#ff7ab8", "#7fd36a", "#b98aff"];

// 木桶（裝了 n 隻魚，魚頭從桶口探出來）
export const Barrel: React.FC<{ n: number; f: number }> = ({ n, f }) => (
  <g>
    {Array.from({ length: Math.min(n, 6) }, (_, i) => (
      <g key={i} transform={`translate(${-50 + (i % 3) * 50},${-150 - Math.floor(i / 3) * 26}) rotate(${-70 + (i % 3) * 50}) scale(0.7)`}><Fish c={FISH_C[i % 6]} f={f + i * 7} /></g>
    ))}
    <path d="M-90,-150 Q-104,-75 -90,0 L90,0 Q104,-75 90,-150 Z" fill="#b4733f" stroke="#6b3f1f" strokeWidth={6} />
    {[-55, 0, 55].map((x, i) => <path key={i} d={`M${x},-150 Q${x * 1.15},-75 ${x},0`} stroke="#8a5530" strokeWidth={4} fill="none" />)}
    {[-120, -30].map((y, i) => <rect key={i} x={-98} y={y} width={196} height={18} rx={6} fill="#7a8090" stroke="#4a4f5c" strokeWidth={3} />)}
    <ellipse cx={0} cy={-150} rx={90} ry={18} fill="#6b3f1f" />
  </g>
);

// 場景：天空、遠方小藍屋、碼頭、水面＋水下
export const DockScene: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd0ff" /><stop offset="1" stopColor="#d8f2ff" /></linearGradient>
      <linearGradient id="fsSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fb8e8" /><stop offset="1" stopColor="#13579a" /></linearGradient>
    </defs>
    <rect width={1080} height={WATER} fill="url(#fsSky)" />
    {[[220, 640], [880, 580]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 16},${y})`}><ellipse rx={90} ry={26} fill="#fff" /><ellipse cx={-30} cy={-18} rx={50} ry={26} fill="#fff" /></g>)}
    {/* 遠方小島＋藍色小屋 */}
    <path d="M760,1010 Q880,920 1080,930 L1080,1010 Z" fill="#7fc76f" />
    <g transform="translate(930,935)">
      <rect x={-60} y={-90} width={120} height={90} fill="#8fc4e8" stroke="#3f74a8" strokeWidth={5} />
      <path d="M-76,-88 L0,-150 L76,-88 Z" fill="#3f5f8f" stroke="#2a4066" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-16} y={-50} width={32} height={50} fill="#d8a070" stroke="#6b3f1f" strokeWidth={4} />
      <circle cx={0} cy={-112} r={14} fill="#fff" stroke="#3f74a8" strokeWidth={4} />
    </g>
    {/* 海 */}
    <rect y={WATER} width={1080} height={1920 - WATER} fill="url(#fsSea)" />
    <path d={`M0,${WATER} ${Array.from({ length: 19 }, (_, i) => `Q${i * 60 + 30},${WATER - 10 + Math.sin(f / 10 + i) * 4} ${i * 60 + 60},${WATER}`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.8} />
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={1920 - ((f * 1.2 + i * 197) % 900)} r={5 + (i % 3) * 3} fill="#fff" opacity={0.25} />)}
    {/* 水底小石頭海草 */}
    {[[120, 1500], [480, 1530], [900, 1490]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={80} ry={24} fill="#0e4580" />{[-20, 0, 20].map((d, k) => <path key={k} d={`M${x + d},${y} q${12 + Math.sin(f / 12 + k) * 8},-50 0,-100`} stroke="#3fae6a" strokeWidth={8} fill="none" strokeLinecap="round" />)}</g>)}
    {/* 碼頭 */}
    <rect x={-10} y={WATER - 30} width={470} height={34} fill="#c08850" stroke="#7a4f2a" strokeWidth={5} />
    {[40, 180, 320, 440].map((x, i) => <rect key={i} x={x} y={WATER - 4} width={22} height={160} fill="#8a5a32" />)}
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={i * 94} y1={WATER - 30} x2={i * 94} y2={WATER + 4} stroke="#7a4f2a" strokeWidth={3} />)}
  </g>
);

// 釣魚的章魚（OctoV2＋草帽）；觸手握竿
const Fisher: React.FC<{ f: number; fill: number; phase: string }> = ({ f, fill, phase }) => (
  <g>
    <g transform={`translate(0,-100) scale(${0.26 + 0.03 * fill})`}>
      <OctoV2 fill={fill} phase={phase} f={f} lively={phase === "ready" ? 1 : 2.2} />
      <g transform="translate(0,-262)"><ellipse rx={250} ry={50} fill="#f2d07a" stroke={INK} strokeWidth={10} /><path d="M-130,-10 Q-120,-130 0,-134 Q120,-130 130,-10 Z" fill="#f5da8a" stroke={INK} strokeWidth={10} /><rect x={-130} y={-44} width={260} height={30} fill="#e05a5a" /></g>
    </g>
  </g>
);

// 魚竿＋魚線：bob＝浮標位置；depth＝魚鉤深度（0..1）；hooked＝已上鉤幾隻；reel＝收線中魚的高度偏移
const RodLine: React.FC<{ bob: { x: number; y: number }; depth: number; hooked: number; f: number; rise?: number }> = ({ bob, depth, hooked, f, rise = 0 }) => {
  const bottom = WATER + 470 * depth - rise;
  return (
    <g>
      <path d={`M${OCTO.x + 30},${OCTO.y - 70} L${TIP.x},${TIP.y}`} stroke="#6b3f1f" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${TIP.x},${TIP.y} Q${(TIP.x + bob.x) / 2},${Math.min(TIP.y, bob.y) + 60} ${bob.x},${bob.y}`} stroke="#fff" strokeWidth={3} fill="none" />
      {bob.y >= WATER - 20 && <line x1={bob.x} y1={bob.y} x2={bob.x} y2={bottom} stroke="#fff" strokeWidth={3} opacity={0.85} />}
      <g transform={`translate(${bob.x},${bob.y})`}><circle r={16} fill="#fff" stroke={INK} strokeWidth={3} /><path d="M-16,0 A16,16 0 0 1 16,0 Z" fill="#e0453a" stroke={INK} strokeWidth={3} /></g>
      {bob.y >= WATER - 20 && HOOKS.map((h, i) => {
        const y = WATER + (bottom - WATER) * h;
        return <g key={i} transform={`translate(${bob.x},${y})`}>
          <path d="M0,0 L0,16 Q0,28 -10,24" stroke="#c9ced8" strokeWidth={4} fill="none" strokeLinecap="round" />
          {i < hooked && <g transform={`translate(${i % 2 ? -40 : 40},20) rotate(${i % 2 ? -20 : 20})`}><Fish c={FISH_C[i]} f={f + i * 9} flip={i % 2 === 0} /></g>}
        </g>;
      })}
    </g>
  );
};

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.17 Calm Fishing</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>🐟 {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// ── 確認圖：三格 吸（下竿）／停（魚一直上鉤）／吐（拉竿、魚進桶）──
export const FishingSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { mode: "in", big: "吸 2", en: "INHALE · 下竿", label: "吸 4 秒：揮竿，浮標落水，魚鉤沉下去", score: 0 },
    { mode: "hold", big: "停 3", en: "HOLD · 魚一直上鉤", label: "停 4 秒：不動，魚一隻接一隻上鉤", score: 0 },
    { mode: "out", big: "吐 3", en: "EXHALE · 拉竿收魚", label: "吐 6 秒：收線拉竿，魚飛進木桶", score: 3 },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const ff = p.mode === "hold" ? 40 : f;
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <DockScene f={ff} />
              <g transform={`translate(150,${WATER - 30})`}><Barrel n={p.mode === "out" ? 3 : 0} f={ff} /></g>
              {/* 游過來的魚 */}
              {p.mode !== "out" && [[520, 1250, 0], [980, 1350, 1], [600, 1420, 2]].map(([x, y, k], j) => <g key={j} transform={`translate(${x + (p.mode === "hold" ? 0 : Math.sin(ff / 20 + j) * 30)},${y})`}><Fish c={FISH_C[(k as number) + 3]} f={ff + j * 5} flip={j === 1} /></g>)}
              {p.mode === "in" && <RodLine bob={{ x: 700, y: 820 }} depth={0} hooked={0} f={ff} />}
              {p.mode === "hold" && <RodLine bob={{ x: LINE_X, y: WATER }} depth={0.9} hooked={3} f={ff} />}
              {p.mode === "out" && <>
                <RodLine bob={{ x: LINE_X, y: WATER }} depth={0.35} hooked={1} f={ff} />
                {/* 飛向木桶的魚（弧線）＋水花 */}
                {[[560, 760, -30], [400, 820, -60]].map(([x, y, r], j) => <g key={j} transform={`translate(${x},${y}) rotate(${r})`}><Fish c={FISH_C[j + 1]} f={ff + j * 6} flip /></g>)}
                <path d="M520,770 Q350,640 200,880" stroke="#fff" strokeWidth={5} strokeDasharray="10 14" fill="none" opacity={0.8} />
                {[-30, 0, 30].map((d, j) => <path key={j} d={`M${LINE_X + d},${WATER} q${d / 2},-40 ${d},-60`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />)}
              </>}
              <g transform={`translate(${OCTO.x},${OCTO.y})`}><Fisher f={ff} fill={p.mode === "in" ? 0.7 : p.mode === "hold" ? 1 : 0.4} phase={p.mode === "in" ? "in" : p.mode === "out" ? "out" : "ready"} /></g>
            </svg>
            <Hud score={p.score} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（52 秒）：開場 5＋3 輪（吸 4 甩竿／停 4 魚上鉤／吐 6 拉上來進桶）＋結尾 5 ──
// 停：章魚和背景凍結，只有魚一隻一隻游過來咬鉤（每輪 4 隻）。
export const F_IN = 4, F_HOLD = 4, F_OUT = 6, F_START = 5, F_N = 3, F_END = 5;
export const F_CYC = F_IN + F_HOLD + F_OUT;
export const F_DUR_S = F_START + F_N * F_CYC + F_END;
export const F_DUR = Math.round(F_DUR_S * 30);
const FSEG = (n: number, s: number) => F_START + n * F_CYC + [0, F_IN, F_IN + F_HOLD][s];
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const REST_BOB = { x: TIP.x + 30, y: TIP.y + 130 }; // 浮標掛在竿尖下
const DEPTH = 0.9;
const BITE = [0.5, 1.4, 2.3, 3.2]; // 停的第幾秒，第 i 隻魚咬鉤
const SWIM = 1.0; // 游過來要幾秒
const REEL = 2.6; // 吐氣前 2.6 秒收線
const LAUNCH = (i: number) => REEL + 0.1 + i * 0.4; // 第 i 隻魚飛出去的時間（吐氣第幾秒）
const FLY = 0.9;
const BARREL = { x: 150, y: WATER - 30 };
const EN_LINES = ["Breathe in. Cast the line.", "Hold. The fish are biting.", "Breathe out. Reel them in.", "Breathe in. Cast again.", "Hold. Stay still.", "Breathe out, slowly.",
  "Last one. Breathe in.", "Hold gently.", "Breathe out, all the way."];

export const CalmFishing: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < F_START;
  const playEnd = F_START + F_N * F_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(F_N - 1, Math.floor((t - F_START) / F_CYC));
  const w = ready ? 0 : t - FSEG(n, 0);
  const seg = ready ? -1 : done ? 3 : w < F_IN ? 0 : w < F_IN + F_HOLD ? 1 : 2;
  const hold = seg === 1;
  const af = hold ? Math.round(FSEG(n, 1) * 30) : f;
  const wh = w - F_IN, wo = w - F_IN - F_HOLD, te = t - playEnd;
  // 浮標位置、魚鉤深度
  let bob = REST_BOB, depth = 0;
  if (seg === 0) {
    const k = easeIO((w - 0.3) / 1.3);
    bob = w < 0.3 ? REST_BOB : { x: REST_BOB.x + (LINE_X - REST_BOB.x) * k, y: REST_BOB.y + (WATER - REST_BOB.y) * k - 220 * Math.sin(Math.PI * k) };
    depth = DEPTH * easeIO((w - 1.6) / 2.4);
  } else if (seg === 1) { bob = { x: LINE_X, y: WATER }; depth = DEPTH; }
  else if (seg === 2) {
    depth = DEPTH * (1 - easeIO(wo / REEL));
    const back = easeIO((wo - (LAUNCH(3) + 0.3)) / 1.2);
    bob = { x: LINE_X + (REST_BOB.x - LINE_X) * back, y: WATER + (REST_BOB.y - WATER) * back };
  }
  // 鉤上有幾隻、飛出去的魚、桶裡幾隻
  const bitten = seg === 1 ? BITE.filter((b) => wh >= b).length : seg === 2 ? 4 : 0;
  const launched = seg === 2 ? [0, 1, 2, 3].filter((i) => wo >= LAUNCH(i)).length : 0;
  const caught = Array.from({ length: F_N }, (_, m) => [0, 1, 2, 3].filter((i) => t >= FSEG(m, 2) + LAUNCH(i) + FLY).length).reduce((a, b) => a + b, 0);
  const hooked = bitten - launched;
  // 正在游過來的魚（停的時候，在咬鉤前 1 秒從兩側游過來）
  const bottom = WATER + 470 * depth;
  const hookPos = (i: number) => ({ x: LINE_X + (i % 2 ? -40 : 40), y: WATER + (bottom - WATER) * HOOKS[i] + 20 });
  const swimmers = seg === 1 ? BITE.map((b, i) => ({ i, k: (wh - (b - SWIM)) / SWIM })).filter((x) => x.k > 0 && x.k < 1) : [];
  const fill = seg === 0 ? easeIO(w / F_IN) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO(wo / F_OUT) : 0;
  const phase = seg === 0 ? "in" : seg === 2 ? "out" : "ready";
  const remain = seg === 0 ? Math.ceil(F_IN - w - 0.001) : seg === 1 ? Math.ceil(F_IN + F_HOLD - w - 0.001) : Math.ceil(F_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, F_START - 0.3, F_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(te, [0.5, 1, F_END - 0.4, F_END], [0, 1, 1, 0], clamp);
  const sgi = Math.max(0, Math.min(2, seg));
  const lineIdx = n * 3 + sgi;
  const splash = seg === 2 && wo >= REEL - 0.2 && wo < LAUNCH(3) + 0.5;
  return (
    <AbsoluteFill style={{ background: "#7fd0ff" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <DockScene f={af} />
        <g transform={`translate(${BARREL.x},${BARREL.y})`}><Barrel n={caught} f={af} /></g>
        {/* 背景閒晃的魚（停的時候也凍結）*/}
        {[[0, 1300, 3], [1, 1430, 4]].map(([j, y, c]) => { const x = 200 + ((af * (1.2 + j * 0.5) + j * 500) % 1100) - 100; return <g key={j} transform={`translate(${j ? 1080 - x : x},${y})`} opacity={0.7}><Fish c={FISH_C[c]} f={af + j * 5} flip={!!j} /></g>; })}
        {swimmers.map(({ i, k }) => { const h = hookPos(i), sx = i % 2 ? -120 : 1200, kk = easeIO(k); return <g key={"sw" + i} transform={`translate(${sx + (h.x + (i % 2 ? -40 : 40) - sx) * kk},${h.y + 20 + Math.sin(f / 5) * 6})`}><Fish c={FISH_C[(i + n) % 6]} f={f} flip={i % 2 === 0} /></g>; })}
        <RodLine bob={bob} depth={depth} hooked={Math.max(0, hooked)} f={f} />
        {/* 拉出水面的水花 */}
        {splash && [-30, 0, 30].map((d, j) => <path key={j} d={`M${LINE_X + d},${WATER} q${d / 2},-40 ${d},-60`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />)}
        {/* 飛向木桶的魚 */}
        {seg === 2 && [0, 1, 2, 3].map((i) => { const k = (wo - LAUNCH(i)) / FLY; if (k < 0 || k >= 1) return null;
          const a = { x: LINE_X, y: WATER - 20 }, b = { x: BARREL.x, y: BARREL.y - 170 };
          return <g key={"fly" + i} transform={`translate(${a.x + (b.x - a.x) * k},${a.y + (b.y - a.y) * k - 320 * Math.sin(Math.PI * k)}) rotate(${-40 + 80 * k})`}><Fish c={FISH_C[i]} f={f} flip /></g>; })}
        <g transform={`translate(${OCTO.x},${OCTO.y})`}><Fisher f={af} fill={fill} phase={phase} /></g>
        {done && <Fireworks t={te} />}
      </svg>
      <Hud score={caught} />
      {seg >= 0 && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? ["IN", "HOLD", "OUT"][sgi] : ["吸", "停", "吐"][sgi]} ${remain}`}
        en={en ? EN_LINES[lineIdx].toUpperCase() : ["INHALE · 甩竿下鉤", `HOLD · 魚上鉤 ×${bitten}`, "EXHALE · 拉上來"][sgi]} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Calm Fishing<br />Breathing Game</> : <>悠閒釣魚<br />呼吸遊戲</>}
        <div style={{ marginTop: 18, fontSize: en ? 36 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "In = cast · Hold = bite · Out = reel" : "吸氣甩竿・停住上鉤・吐氣拉起"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>A full barrel!<br />Great job 🐟</> : <>裝滿一大桶<br />好棒 🐟</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/runner/bgm.wav")} volume={0.2} />
      {Array.from({ length: F_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(FSEG(m, 0))} durationInFrames={sec(F_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(FSEG(m, 0) + 0.3)}><Audio src={staticFile("feelful/runner/whoosh.wav")} volume={0.25} /></Sequence>
          <Sequence from={sec(FSEG(m, 0) + 1.6)}><Audio src={staticFile("feelful/pizza/plop.wav")} volume={0.3} /></Sequence>
          <Sequence from={sec(FSEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          {BITE.map((b, i) => <Sequence key={"b" + i} from={sec(FSEG(m, 1) + b)}><Audio src={staticFile("feelful/jelly/star.wav")} volume={0.15} /></Sequence>)}
          <Sequence from={sec(FSEG(m, 2))} durationInFrames={sec(F_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(FSEG(m, 2) + REEL - 0.2)}><Audio src={staticFile("feelful/fishing/splash.wav")} volume={0.3} /></Sequence>
          {[0, 1, 2, 3].map((i) => <Sequence key={"l" + i} from={sec(FSEG(m, 2) + LAUNCH(i) + FLY)}><Audio src={staticFile("feelful/halloween/pop.wav")} volume={0.15} /></Sequence>)}
        </React.Fragment>
      ))}
      {[0, 0.7, 1.4, 2.1].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/fishing/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(FSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/fishing/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/fishing/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/fishing/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(FSEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/fishing/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/fishing/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
