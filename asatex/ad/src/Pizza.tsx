// FeelFul《CalmQuest》LV.15 出披薩 Pizza Rush（2026-10-20 用戶提案，參考等角披薩店經營遊戲）。
//   吸 4：章魚走到披薩機
//   停 7：站著領披薩，停越久疊越多片（每秒一片）
//   吐 8：抱著披薩走到櫃檯交給排隊的客人，拿到的客人消失
// 4-7-8 呼吸（停越久越多片），3 輪＋開場＝60 秒。沿用 LV.14 的等角座標、客人、章魚店長。
// PizzaSheet＝三格確認圖；PizzaRush（PizzaRush／PizzaRushEN）＝正式版 65 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";
import { Fireworks } from "./Halloween";
import { Guest, iso, ShopOcto, ZOOM } from "./Burger";

const INK = "#3b2466";
const C = "#e0452f";
const N = 8;
const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
const cell = (gx: number, gy: number) => [iso(gx, gy), iso(gx + 1, gy), iso(gx + 1, gy + 1), iso(gx, gy + 1)];
// 位置（格子座標；放大後角色要 gx+gy ≲ 7）
export const MACHINE: [number, number] = [0.6, 2.6];
export const AT_MACHINE: [number, number] = [1.7, 3.0];
export const COUNTER: [number, number] = [2.8, 1.8];
export const AT_COUNTER: [number, number] = [2.3, 2.5]; // 章魚在櫃檯內側
export const QUEUE: [number, number][] = [[4.2, 2.2], [4.2, 3.0], [4.2, 3.8], [4.2, 4.6]]; // 客人在櫃檯外面排一斜排

// 一片披薩（等角看下去的橢圓）
export const PizzaDisc: React.FC = () => (
  <g>
    <ellipse rx={34} ry={17} fill="#e8a040" stroke="#b5712a" strokeWidth={3} />
    <ellipse rx={28} ry={13} fill="#f5c64a" />
    {[[-12, -3], [10, -5], [2, 5], [-4, -8], [16, 3]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={3} fill="#d8452f" />)}
  </g>
);
// 一疊披薩（n 片），原點在最底
export const PizzaStack: React.FC<{ n: number }> = ({ n }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(0,${-i * 9})`}><PizzaDisc /></g>)}</g>
);

// 店面：米色地磚＋客人區紫灰格子＋後牆紅條＋披薩機＋櫃檯
export const PizzaShop: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={1080} height={1920} fill="#bfe6f5" />
    <polygon points={poly([iso(0, 0), iso(N, 0), iso(N, 0, 120), iso(0, 0, 120)])} fill="#fff4e6" stroke="#d63a2a" strokeWidth={5} />
    <polygon points={poly([iso(0, 0), iso(N, 0), iso(N, 0, 22), iso(0, 0, 22)])} fill="#d63a2a" />
    <polygon points={poly([iso(0, 0), iso(0, N), iso(0, N, 120), iso(0, 0, 120)])} fill="#fff9f0" stroke="#d63a2a" strokeWidth={5} />
    <polygon points={poly([iso(0, 0), iso(0, N), iso(0, N, 22), iso(0, 0, 22)])} fill="#d63a2a" />
    {Array.from({ length: N * N }, (_, i) => {
      const gx = i % N, gy = Math.floor(i / N), guest = gx >= 4;
      return <polygon key={i} points={poly(cell(gx, gy))} fill={guest ? ((gx + gy) % 2 ? "#a8909a" : "#bba3ad") : ((gx + gy) % 2 ? "#fbe9c4" : "#f6dfb0")} stroke={guest ? "#93797f" : "#e9cf98"} strokeWidth={2} />;
    })}
    {/* 披薩機（紅色輸送帶烤爐）*/}
    <g>
      {(() => { const a = MACHINE, w = 1.0, d = 1.6, h = 70; const top = [iso(a[0], a[1], h), iso(a[0] + w, a[1], h), iso(a[0] + w, a[1] + d, h), iso(a[0], a[1] + d, h)];
        return <>
          <polygon points={poly([iso(a[0], a[1] + d), iso(a[0] + w, a[1] + d), iso(a[0] + w, a[1] + d, h), iso(a[0], a[1] + d, h)])} fill="#a82a1f" />
          <polygon points={poly([iso(a[0] + w, a[1]), iso(a[0] + w, a[1] + d), iso(a[0] + w, a[1] + d, h), iso(a[0] + w, a[1], h)])} fill="#c4301f" />
          <polygon points={poly(top)} fill="#3d4a66" />
          <polygon points={poly([iso(a[0] + 0.15, a[1] + 0.35, h + 60), iso(a[0] + 0.85, a[1] + 0.35, h + 60), iso(a[0] + 0.85, a[1] + 1.0, h + 60), iso(a[0] + 0.15, a[1] + 1.0, h + 60)])} fill="#5a6070" stroke="#3a3f4c" strokeWidth={4} />
          <polygon points={poly([iso(a[0] + 0.85, a[1] + 0.35, h + 60), iso(a[0] + 0.85, a[1] + 1.0, h + 60), iso(a[0] + 0.85, a[1] + 1.0, h), iso(a[0] + 0.85, a[1] + 0.35, h)])} fill="#474c5a" />
          <g transform={`translate(${iso(a[0] + 0.5, a[1] + 1.35, h).x},${iso(a[0] + 0.5, a[1] + 1.35, h).y})`}><PizzaStack n={2} /></g>
          <text x={iso(a[0] + 0.9, a[1] + 0.6, h + 90).x} y={iso(a[0] + 0.9, a[1] + 0.6, h + 90).y} fontFamily={RND} fontWeight={900} fontSize={26} fill="#fff" stroke="#d63a2a" strokeWidth={6} paintOrder="stroke">MAX</text>
        </>; })()}
    </g>
    {/* 櫃檯（黑色＋紅頂＋收銀機）*/}
    <g>
      {(() => { const a = COUNTER, w = 0.8, d = 1.4, h = 60;
        return <>
          <polygon points={poly([iso(a[0], a[1] + d), iso(a[0] + w, a[1] + d), iso(a[0] + w, a[1] + d, h), iso(a[0], a[1] + d, h)])} fill="#2a2a34" />
          <polygon points={poly([iso(a[0] + w, a[1]), iso(a[0] + w, a[1] + d), iso(a[0] + w, a[1] + d, h), iso(a[0] + w, a[1], h)])} fill="#3a3a46" />
          <polygon points={poly([iso(a[0], a[1], h), iso(a[0] + w, a[1], h), iso(a[0] + w, a[1] + d, h), iso(a[0], a[1] + d, h)])} fill="#d63a2a" />
          <g transform={`translate(${iso(a[0] + 0.4, a[1] + 0.4, h).x},${iso(a[0] + 0.4, a[1] + 0.4, h).y})`}><rect x={-22} y={-34} width={44} height={30} rx={4} fill="#3a7a9a" stroke="#1f3a4a" strokeWidth={3} /></g>
        </>; })()}
    </g>
    {/* 錢堆 */}
    {[0, 1].map((i) => { const q = iso(6.4 + i * 0.4, 0.6); return <g key={i} transform={`translate(${q.x},${q.y - 10})`}><rect x={-26} y={-12} width={52} height={24} rx={4} fill="#7fd36a" stroke="#2f8a3a" strokeWidth={3} transform="skewY(-25)" /></g>; })}
  </g>
);

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.15 Pizza Rush</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>🍕 {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// 章魚抱著 n 片披薩（疊在身體前面）
const Carrier: React.FC<{ f: number; n: number; fill: number; phase: string }> = ({ f, n, fill, phase }) => (
  <g>
    <ShopOcto f={f} fill={fill} phase={phase} />
    {n > 0 && <g transform="translate(62,-24)"><PizzaStack n={n} /></g>}
    {n > 0 && <g transform={`translate(110,${-50 - n * 9})`}><rect x={-30} y={-24} width={60} height={40} rx={14} fill="#fff" stroke="#d8dce8" strokeWidth={3} /><text x={0} y={6} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={24} fill={C}>×{n}</text></g>}
  </g>
);

// ── 確認圖：三格 吸（走去披薩機）／停（領披薩，越停越多）／吐（送到櫃檯，客人拿到就消失）──
export const PizzaSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const lerp = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const panels = [
    { mode: "in", pos: lerp(AT_COUNTER, AT_MACHINE, 0.55), n: 0, served: 0, big: "吸 2", en: "INHALE · 走去披薩機", label: "吸 4 秒：章魚走到披薩機" },
    { mode: "hold", pos: AT_MACHINE, n: 4, served: 0, big: "停 4", en: "HOLD · 領披薩 ×4", label: "停 7 秒：停越久，披薩疊越高" },
    { mode: "out", pos: AT_COUNTER, n: 4, served: 1, big: "吐 5", en: "EXHALE · 送給客人", label: "吐 8 秒：送到櫃檯，客人拿到就消失" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const ff = p.mode === "hold" ? 40 : f;
        const op = iso(p.pos[0], p.pos[1]);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <g transform={ZOOM}>
                <PizzaShop f={ff} />
                {/* 排隊的客人：已拿到的變成一陣煙消失 */}
                {QUEUE.map((q, k) => {
                  const g = iso(q[0], q[1]);
                  if (k < p.served) return <g key={k} transform={`translate(${g.x},${g.y - 60})`}>{[0, 1, 2, 3, 4].map((s) => <circle key={s} cx={Math.cos(s * 1.25) * 30} cy={Math.sin(s * 1.25) * 20} r={18} fill="#fff" opacity={0.8} />)}</g>;
                  return <g key={k} transform={`translate(${g.x},${g.y})`}><Guest f={ff} c={["#6fa8e8", "#f2a0c0", "#8fd07a", "#f2c46a"][k]} /></g>;
                })}
                {p.mode === "out" && (() => { const g = iso(QUEUE[1][0], QUEUE[1][1]); return <g transform={`translate(${g.x + 30},${g.y - 150})`}><PizzaDisc /></g>; })()}
                <g transform={`translate(${op.x},${op.y})`}><Carrier f={ff} n={p.mode === "out" ? p.n - 1 : p.n} fill={p.mode === "in" ? 0.6 : p.mode === "hold" ? 1 : 0.4} phase={p.mode === "in" ? "in" : p.mode === "out" ? "out" : "ready"} /></g>
              </g>
            </svg>
            <Hud score={p.mode === "out" ? 1 : 0} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（65 秒）：開場 4.5＋3 輪（吸 4 走去烤爐／停 7 領披薩／吐 8 送給客人）＋結尾 3.5 ──
// 停：章魚、客人、背景都凍結，只有手上的披薩每秒疊一片（第 0.5、1.5…6.5 秒），停完 7 片。
// 吐：前 3 秒走到櫃檯，之後每 0.7 秒遞一片給排頭客人；每輪 3 位客人拿 2／2／3 片，拿完變一陣煙消失，後面的人往前補。
export const P_IN = 4, P_HOLD = 7, P_OUT = 8, P_START = 4.5, P_N = 3, P_END = 3.5;
export const P_CYC = P_IN + P_HOLD + P_OUT;
export const P_DUR_S = P_START + P_N * P_CYC + P_END;
export const P_DUR = Math.round(P_DUR_S * 30);
const PSEG = (n: number, s: number) => P_START + n * P_CYC + [0, P_IN, P_IN + P_HOLD][s];
const WALK = 3, GIVE0 = 3.1, GIVE_GAP = 0.7, SLICES = 7;
const TAKE = [2, 2, 3]; // 每輪 3 位客人各拿幾片
const GCOL = ["#6fa8e8", "#f2a0c0", "#8fd07a", "#f2c46a", "#b9a0f0", "#7fd8d0", "#f29a7a", "#a8c8f0", "#f0b8e0", "#c8e07a"];
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const giveAt = (m: number, j: number) => PSEG(m, 2) + GIVE0 + j * GIVE_GAP; // 第 m 輪第 j 片遞出去的時間
const stackAt = (m: number, j: number) => PSEG(m, 1) + 0.5 + j; // 第 m 輪第 j 片疊上來的時間
// 每位客人什麼時候拿完離開
const LEAVE: number[] = [];
for (let m = 0; m < P_N; m++) { let c = 0; TAKE.forEach((k) => { c += k; LEAVE.push(giveAt(m, c - 1) + 0.3); }); }
const EN_LINES = ["Breathe in. Walk to the oven.", "Hold. Watch the pizza stack up.", "Breathe out. Serve the customers.", "Breathe in. Back to the oven.", "Hold. Seven slices.",
  "Breathe out, slowly.", "Last one. Breathe in.", "Hold gently.", "Breathe out, all the way."];

export const PizzaRush: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < P_START;
  const playEnd = P_START + P_N * P_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(P_N - 1, Math.floor((t - P_START) / P_CYC));
  const w = ready ? 0 : t - PSEG(n, 0);
  const seg = ready ? -1 : done ? 3 : w < P_IN ? 0 : w < P_IN + P_HOLD ? 1 : 2;
  const hold = seg === 1;
  const af = hold ? Math.round(PSEG(n, 1) * 30) : f; // 停：畫面凍結（披薩照疊）
  const wo = w - P_IN - P_HOLD;
  // 章魚位置
  let pos: [number, number] = AT_COUNTER, walking = false;
  if (seg === 0) { pos = lerp2(AT_COUNTER, AT_MACHINE, easeIO(w / P_IN)); walking = w < P_IN - 0.2; }
  else if (seg === 1) pos = AT_MACHINE;
  else if (seg === 2) { pos = lerp2(AT_MACHINE, AT_COUNTER, easeIO(wo / WALK)); walking = wo < WALK - 0.1; }
  // 手上幾片：停的時候疊上來、吐的時候遞出去
  const stacked = (m: number) => Array.from({ length: SLICES }, (_, j) => stackAt(m, j)).filter((a) => t >= a).length;
  const given = (m: number) => Array.from({ length: SLICES }, (_, j) => giveAt(m, j)).filter((a) => t >= a).length;
  const holding = seg === 1 || seg === 2 ? stacked(n) - given(n) : 0;
  const served = Array.from({ length: P_N }, (_, m) => given(m)).reduce((a, b) => a + b, 0);
  const op = iso(pos[0], pos[1]);
  const bob = walking ? -Math.abs(Math.sin(af / 4)) * 10 : 0;
  const fill = seg === 0 ? easeIO(w / P_IN) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO(wo / P_OUT) : 0;
  const phase = seg === 0 ? "in" : seg === 2 ? "out" : "ready";
  // 排隊：客人 g 現在排第幾（前面每走一位就往前補一格，0.5 秒走過去）
  const slot = (g: number) => g - LEAVE.slice(0, g).reduce((a, lt) => a + easeIO((t - lt) / 0.5), 0);
  const qAt = (k: number): [number, number] => k <= 0 ? QUEUE[0] : k >= 3 ? lerp2(QUEUE[3], [QUEUE[3][0], QUEUE[3][1] + 0.8], k - 3) : lerp2(QUEUE[Math.floor(k)], QUEUE[Math.ceil(k)], k - Math.floor(k));
  // 遞出去的那一片：從章魚飛到排頭客人
  const flying = seg === 2 ? Array.from({ length: SLICES }, (_, j) => ({ j, k: (t - giveAt(n, j)) / 0.35 })).filter((x) => x.k >= -1 && x.k < 0).map((x) => ({ ...x, k: x.k + 1 })) : [];
  const remain = seg === 0 ? Math.ceil(P_IN - w - 0.001) : seg === 1 ? Math.ceil(P_IN + P_HOLD - w - 0.001) : Math.ceil(P_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, P_START - 0.3, P_START + 0.1], [0, 1, 1, 0], clamp);
  const te = t - playEnd;
  const endMsg = interpolate(te, [0.3, 0.8, P_END - 0.3, P_END], [0, 1, 1, 0], clamp);
  const sgi = Math.max(0, Math.min(2, seg));
  const lineIdx = n * 3 + sgi;
  const guestN = P_N * TAKE.length;
  return (
    <AbsoluteFill style={{ background: "#bfe6f5" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={ZOOM}>
          <PizzaShop f={af} />
          {/* 排隊的客人（從後面畫到前面）；拿完的變一陣煙 */}
          {Array.from({ length: guestN }, (_, g) => guestN - 1 - g).map((g) => {
            const lt = LEAVE[g];
            if (t >= lt) {
              const k = (t - lt) / 0.5; if (k > 1) return null;
              const q = iso(QUEUE[0][0], QUEUE[0][1]);
              return <g key={g} transform={`translate(${q.x},${q.y - 60}) scale(${0.8 + 0.6 * k})`} opacity={1 - k}>{[0, 1, 2, 3, 4].map((s2) => <circle key={s2} cx={Math.cos(s2 * 1.25) * 30} cy={Math.sin(s2 * 1.25) * 20} r={18} fill="#fff" />)}</g>;
            }
            const k = slot(g); if (k > 3.6) return null;
            const q = iso(...qAt(k));
            const moving = LEAVE.slice(0, g).some((l2) => t > l2 && t < l2 + 0.5);
            return <g key={g} transform={`translate(${q.x},${q.y})`} opacity={k > 3 ? 1 - (k - 3) / 0.6 : 1}><Guest f={af} walk={moving} c={GCOL[g % GCOL.length]} /></g>;
          })}
          {flying.map((x) => { const a = { x: op.x + 62, y: op.y - 60 }, b0 = iso(QUEUE[0][0], QUEUE[0][1]), b = { x: b0.x + 30, y: b0.y - 110 };
            return <g key={x.j} transform={`translate(${a.x + (b.x - a.x) * x.k},${a.y + (b.y - a.y) * x.k - 50 * Math.sin(Math.PI * x.k)})`}><PizzaDisc /></g>; })}
          <g transform={`translate(${op.x},${op.y + bob})`}><Carrier f={af} n={holding} fill={fill} phase={phase} /></g>
        </g>
        {done && <Fireworks t={te} />}
      </svg>
      <Hud score={served} />
      {seg >= 0 && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? ["IN", "HOLD", "OUT"][sgi] : ["吸", "停", "吐"][sgi]} ${remain}`}
        en={en ? EN_LINES[lineIdx].toUpperCase() : ["INHALE · 走去烤爐", `HOLD · 領披薩 ×${holding}`, "EXHALE · 送給客人"][sgi]} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Pizza Rush<br />4-7-8 Breathing</> : <>出披薩<br />4-7-8 呼吸</>}
        <div style={{ marginTop: 18, fontSize: en ? 38 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "Hold longer = more pizza" : "停越久・披薩越多"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>All served!<br />Great job 🍕</> : <>全部送完了<br />好棒 🍕</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/pizza/bgm.wav")} volume={0.18} />
      {Array.from({ length: P_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(PSEG(m, 0))} durationInFrames={sec(P_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(PSEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          {Array.from({ length: SLICES }, (_, j) => <Sequence key={"st" + j} from={sec(stackAt(m, j))}><Audio src={staticFile("feelful/pizza/plop.wav")} volume={0.25} /></Sequence>)}
          <Sequence from={sec(PSEG(m, 2))} durationInFrames={sec(P_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
          {Array.from({ length: SLICES }, (_, j) => <Sequence key={"gv" + j} from={sec(giveAt(m, j))}><Audio src={staticFile("feelful/coin.wav")} volume={0.12} /></Sequence>)}
        </React.Fragment>
      ))}
      {LEAVE.map((lt, i) => <Sequence key={"lv" + i} from={sec(lt)}><Audio src={staticFile("feelful/halloween/pop.wav")} volume={0.18} /></Sequence>)}
      {[0, 0.7, 1.4].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/pizza/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(PSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/pizza/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.4)}><Audio src={staticFile("feelful/pizza/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/pizza/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(PSEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/pizza/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.4)}><Audio src={staticFile("feelful/pizza/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
