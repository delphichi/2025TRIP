// FeelFul《CalmQuest》LV.12 海上跑道閃避 Sea Runner（2026-10-20 用戶提案，參考手機跑酷遊戲：白色跑道伸進海裡＋↔ 滑動手勢）。
// 章魚背對鏡頭在跑道上往前衝，下方一隻手在「指揮」它左右移動：
//   吸 5：手往左滑 → 章魚往左閃，右邊的螃蟹擦身而過
//   吐 5：手往右滑 → 章魚往右閃，左邊的海草擦身而過
// 共振呼吸 吸 5／吐 5（左右對稱）。背景保持乾淨（用戶偏好）。
// RunnerSheet＝兩格確認圖；SeaRunner（SeaRunner／SeaRunnerEN）＝正式版 60 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { tentacle } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";
import { Fireworks } from "./Halloween";

const INK = "#3b2466";
const C = "#1f8fe0";
export const HOR = 640, NEAR = 1700, HALF = 700; // 地平線 y、近處 y、近處跑道半寬
// 透視：距離 d（0＝鏡頭前）→ 縮放 sc
export const proj = (lane: number, d: number) => {
  const sc = 1 / (1 + d);
  return { x: 540 + lane * 0.62 * HALF * sc, y: HOR + (NEAR - HOR) * sc, sc };
};
export const OCTO_D = 0.6; // 章魚站的距離

// 海＋天空＋跑道（stripe 隨時間往後捲）
export const SeaTrack: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const edge = (side: number) => [-0.45, 30].map((d) => { const sc = 1 / (1 + d); return `${540 + side * HALF * sc},${HOR + (NEAR - HOR) * sc}`; });
  const [l0, l1] = edge(-1), [r0, r1] = edge(1);
  return (
    <g>
      <defs>
        <linearGradient id="srSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4cc4ff" /><stop offset="1" stopColor="#c8f0ff" /></linearGradient>
        <linearGradient id="srSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fd0ff" /><stop offset="1" stopColor="#1f9be6" /></linearGradient>
        <linearGradient id="srTrack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f6ff" /><stop offset="1" stopColor="#ffffff" /></linearGradient>
      </defs>
      <rect width={1080} height={HOR} fill="url(#srSky)" />
      <rect y={HOR} width={1080} height={1920 - HOR} fill="url(#srSea)" />
      {/* 海面亮紋（少量、慢）*/}
      {Array.from({ length: 14 }, (_, i) => {
        const x = (i * 263 + f * 0.4) % 1200 - 60, y = HOR + 60 + ((i * 157) % 1200);
        return <path key={i} d={`M${x},${y} q30,-12 60,0 q30,12 60,0`} stroke="#fff" strokeOpacity={0.35} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M${l1} L${r1} L${r0} L${l0} Z`} fill="url(#srTrack)" />
      {/* 跑道橫紋往後捲 */}
      {Array.from({ length: 14 }, (_, i) => {
        const d = ((i * 0.5 - t * 1.6) % 7 + 7) % 7 - 0.4, d2 = d + 0.22;
        const a = proj(-1 / 0.62, d), b = proj(1 / 0.62, d), c = proj(1 / 0.62, d2), e = proj(-1 / 0.62, d2);
        return <path key={i} d={`M${a.x},${a.y} L${b.x},${b.y} L${c.x},${c.y} L${e.x},${e.y} Z`} fill="#cfe8ff" opacity={0.6} />;
      })}
      {/* 跑道兩側邊 */}
      <path d={`M${l1} L${l0}`} stroke="#a8d8ff" strokeWidth={10} />
      <path d={`M${r1} L${r0}`} stroke="#a8d8ff" strokeWidth={10} />
    </g>
  );
};

// 背面章魚（看得到後腦勺＋護目鏡綁帶），腳底在 (0,0)
export const OctoBack: React.FC<{ f: number; fill: number; lean: number }> = ({ f, fill, lean }) => {
  const run = Math.sin(f / 3);
  const legs = [-150, -92, -32, 32, 92, 150];
  return (
    <g transform={`rotate(${lean * 10}) translate(0,${-Math.abs(run) * 14})`}>
      <ellipse cx={0} cy={10} rx={150} ry={26} fill="#0d5fa0" opacity={0.25} />
      <g transform={`translate(0,-${360 * 0.42}) scale(${0.42 * (0.95 + 0.1 * fill)})`}>
        {legs.map((bx, i) => {
          const side = bx < 0 ? -1 : 1, k = Math.abs(bx) > 120 ? 2 : Math.abs(bx) > 60 ? 1 : 0;
          const tt = tentacle(bx, side, 6 + k * 14 + 10 * Math.sin(f / 3 + i), 40, 200, 12 * Math.sin(f / 4 + i * 1.3));
          return <path key={i} d={tt.d} fill="#e48fc0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
        })}
        <path d="M-235,40 C-268,-110 -205,-298 0,-298 C205,-298 268,-110 235,40 C228,170 130,212 0,212 C-130,212 -228,170 -235,40 Z" fill="#f6b3d6" stroke={INK} strokeWidth={9} />
        <ellipse cx={-70} cy={-200} rx={60} ry={34} fill="#fff" opacity={0.35} transform="rotate(-25,-70,-200)" />
        {[[-120, -80, 22], [90, -150, 16], [140, 40, 18], [-60, 90, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#ef9fca" />)}
        {/* 護目鏡綁帶（從後面看）＋兩側鏡框邊 */}
        <path d="M-246,-30 Q0,-70 246,-30 L244,20 Q0,-20 -244,20 Z" fill="#7a5cc8" stroke={INK} strokeWidth={7} />
        <rect x={-268} y={-50} width={40} height={84} rx={14} fill="#e6dcf5" stroke={INK} strokeWidth={7} />
        <rect x={228} y={-50} width={40} height={84} rx={14} fill="#e6dcf5" stroke={INK} strokeWidth={7} />
      </g>
    </g>
  );
};

// 螃蟹（正面、可愛、舉鉗子），原點在腳底
export const Crab: React.FC<{ f: number }> = ({ f }) => {
  const w = Math.sin(f / 6) * 8;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={110} ry={20} fill="#0d5fa0" opacity={0.25} />
      {[-1, 1].map((s) => [0, 1, 2].map((k) => <path key={s + "l" + k} d={`M${s * 50},-30 L${s * (90 + k * 14)},${-10 + k * 6} L${s * (100 + k * 16)},6`} stroke="#c42a2a" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 78},-92) rotate(${s * (20 + w)})`}>
          <path d="M0,40 L0,0" stroke="#c42a2a" strokeWidth={12} strokeLinecap="round" />
          <path d={`M${-28},-10 Q-30,-56 0,-58 Q30,-56 28,-10 Q14,-30 0,-14 Q-14,-30 -28,-10 Z`} fill="#ff5a4a" stroke="#c42a2a" strokeWidth={6} />
        </g>
      ))}
      <ellipse cx={0} cy={-48} rx={78} ry={52} fill="#ff6a5a" stroke="#c42a2a" strokeWidth={7} />
      <ellipse cx={-26} cy={-70} rx={22} ry={10} fill="#fff" opacity={0.4} />
      {[-1, 1].map((s) => <g key={s}><line x1={s * 22} y1={-92} x2={s * 26} y2={-120} stroke="#c42a2a" strokeWidth={7} /><circle cx={s * 26} cy={-128} r={16} fill="#fff" stroke="#c42a2a" strokeWidth={5} /><circle cx={s * 26} cy={-126} r={7} fill={INK} /></g>)}
      <path d="M-16,-36 Q0,-26 16,-36" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-46} cy={-40} rx={10} ry={6} fill="#ffb3d1" /><ellipse cx={46} cy={-40} rx={10} ry={6} fill="#ffb3d1" />
    </g>
  );
};

// 海草（一叢綠色海草長在小石頭上），原點在底部
export const Seaweed: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <ellipse cx={0} cy={6} rx={110} ry={20} fill="#0d5fa0" opacity={0.25} />
    {[-50, -20, 10, 40].map((x, i) => {
      const s = Math.sin(f / 10 + i) * 18, h = 200 + (i % 2) * 50;
      return <path key={i} d={`M${x - 14},0 Q${x - 30 + s},${-h * 0.5} ${x + s * 1.4},${-h} Q${x + 24 + s},${-h * 0.5} ${x + 14},0 Z`} fill={i % 2 ? "#3fbf6a" : "#56d47e"} stroke="#1f8a4a" strokeWidth={6} strokeLinejoin="round" />;
    })}
    <ellipse cx={0} cy={-6} rx={90} ry={30} fill="#9aa6c8" stroke="#5f6a8f" strokeWidth={6} />
  </g>
);

// 指揮的手＋↔ 箭頭（dir：-1 左、1 右，k＝滑到哪裡 0..1）
export const SwipeHand: React.FC<{ dir: number; k: number }> = ({ dir, k }) => {
  const hx = dir * (-150 + 300 * k);
  return (
    <g>
      <path d="M-190,0 L190,0" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <path d="M-190,0 L-190,0" />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 150},-40 L${s * 200},0 L${s * 150},40`} stroke={s === dir ? "#ffd84a" : "#fff"} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      <path d="M-190,0 L190,0" stroke={INK} strokeWidth={4} strokeOpacity={0.25} strokeLinecap="round" />
      <g transform={`translate(${hx},14)`}>
        <path d="M-8,0 L-8,-26 Q-8,-40 4,-40 Q16,-40 16,-26 L16,10 Q28,4 34,14 Q46,10 50,22 Q62,20 64,34 L64,74 Q64,104 34,108 L6,108 Q-18,106 -30,80 L-44,48 Q-50,34 -36,30 Q-26,28 -18,40 L-8,54 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={4} cy={-34} rx={10} ry={6} fill="#cfe8ff" />
      </g>
    </g>
  );
};

const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.12 Sea Runner</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// ── 確認圖：兩格 吸（往左閃，右邊螃蟹過來）／吐（往右閃，左邊海草過來）──
export const RunnerSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { dir: -1, lane: -0.7, obs: "crab", obsLane: 1, obsD: 0.62, big: "← 吸 3", en: "INHALE · 往左閃", label: "吸 5 秒：手往左滑，章魚往左閃，躲開螃蟹" },
    { dir: 1, lane: 0.7, obs: "weed", obsLane: -1, obsD: 0.62, big: "吐 3 →", en: "EXHALE · 往右閃", label: "吐 5 秒：手往右滑，章魚往右閃，躲開海草" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const o = proj(p.lane, OCTO_D), ob = proj(p.obsLane, p.obsD);
        const far = proj(-p.obsLane, 2.4);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <SeaTrack t={f / 30} f={f} />
              {/* 遠處下一個障礙物 */}
              <g transform={`translate(${far.x},${far.y}) scale(${far.sc * 1.5})`}>{p.obs === "crab" ? <Seaweed f={f} /> : <Crab f={f} />}</g>
              {/* 閃避方向那條路上的星星 */}
              {[0.9, 1.4].map((d, s) => { const q = proj(p.lane, d); return <g key={s} transform={`translate(${q.x},${q.y - 70 * q.sc}) scale(${q.sc}) rotate(${f * 2 + s * 40})`}><circle r={40} fill="#fff6b0" opacity={0.5} /><path d={star(36)} fill="#ffe27a" stroke="#c98a12" strokeWidth={5} /></g>; })}
              <g transform={`translate(${ob.x},${ob.y}) scale(${ob.sc * 1.5})`}>{p.obs === "crab" ? <Crab f={f} /> : <Seaweed f={f} />}</g>
              <g transform={`translate(${o.x},${o.y}) scale(${o.sc / 0.625})`}><OctoBack f={f} fill={p.dir < 0 ? 0.7 : 0.3} lean={p.dir} /></g>
              <g transform={`translate(540,1420)`}><SwipeHand dir={p.dir} k={0.6} /></g>
            </svg>
            <Hud score={20} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（60 秒）：開場 6＋5 輪（吸 5 往左閃／吐 5 往右閃）＋結尾 4 ──
// 每個半拍一個障礙物：吸氣時右線來螃蟹、吐氣時左線來海草；章魚要去的那條線上有 2 顆星。
// 障礙物在上一個半拍就從遠處出現（章魚正站在那條線上 → 有「得閃開」的理由）。
export const R_IN = 5, R_OUT = 5, R_START = 6, R_N = 5, R_END = 4;
export const R_CYC = R_IN + R_OUT;
export const R_DUR_S = R_START + R_N * R_CYC + R_END;
export const R_DUR = Math.round(R_DUR_S * 30);
const SPEED = 1.6; // 跑道往後捲的速度（d／秒，和 SeaTrack 橫紋一致）
const MOVE = 2; // 換線花幾秒
const PASS = 3.5; // 半拍開始後第幾秒，障礙物經過章魚
const STAR_AT = [2.4, 4.2]; // 半拍開始後第幾秒收到星星
const half = (h: number) => R_START + h * R_IN; // 第 h 個半拍開始（偶數＝吸、奇數＝吐）
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const laneOf = (h: number) => (h % 2 ? 0.7 : -0.7); // 第 h 個半拍要閃到哪條線
const EN_LINES = ["Breathe in. Move left.", "Breathe out. Move right.", "Breathe in. Dodge the crab.", "Breathe out. Dodge the seaweed.", "Breathe in, slowly.",
  "Breathe out, slowly.", "Breathe in. Left.", "Breathe out. Right.", "Last one. Breathe in.", "Breathe out, all the way."];

export const SeaRunner: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < R_START;
  const playEnd = R_START + R_N * R_CYC;
  const H = R_N * 2;
  const h = ready ? -1 : t >= playEnd ? H : Math.floor((t - R_START) / R_IN); // 目前第幾個半拍（H＝結尾）
  const w = ready ? 0 : t - half(Math.min(h, H)); // 半拍內第幾秒
  const isIn = h >= 0 && h < H && h % 2 === 0;
  // 章魚在哪條線：開場在右線，每個半拍前 2 秒換線，結尾回到中間
  const lane = ready ? 0.7 : h >= H ? 0.7 * (1 - easeIO(w / 1.5)) : laneOf(h - 1 < 0 ? 1 : h - 1) + (laneOf(h) - laneOf(h - 1 < 0 ? 1 : h - 1)) * easeIO(w / MOVE);
  const dir = h >= 0 && h < H ? (h % 2 ? 1 : -1) : 0;
  const lean = h >= 0 && h < H ? dir * Math.sin(Math.PI * Math.min(1, w / MOVE)) : 0;
  const fill = h < 0 ? 0 : h >= H ? 0 : isIn ? easeIO(w / R_IN) : 1 - easeIO(w / R_OUT);
  // 場上物件：障礙物＋星星，距離 d＝OCTO_D＋SPEED×(經過時間−現在)
  type Item = { d: number; kind: "crab" | "weed" | "star"; lane: number; got?: number; key: string };
  const items: Item[] = [];
  for (let k = 0; k < H; k++) {
    const pass = half(k) + PASS, d = OCTO_D + SPEED * (pass - t);
    if (d > -0.35 && d < 8) items.push({ d, kind: k % 2 ? "weed" : "crab", lane: k % 2 ? -1 : 1, key: "o" + k });
    STAR_AT.forEach((sa, j) => {
      const at = half(k) + sa, ds = OCTO_D + SPEED * (at - t), got = t - at;
      if (ds < 8 && got < 0.35) items.push({ d: Math.max(ds, OCTO_D), kind: "star", lane: laneOf(k), got, key: `s${k}_${j}` });
    });
  }
  const stars = Array.from({ length: H }, (_, k) => STAR_AT.map((sa) => half(k) + sa)).flat();
  const score = stars.filter((a) => t >= a).length * 10 + (t >= playEnd ? 50 : 0);
  const o = proj(lane, OCTO_D);
  const octo = <g key="octo" transform={`translate(${o.x},${o.y}) scale(${o.sc / 0.625})`}><OctoBack f={f} fill={fill} lean={lean} /></g>;
  // 遠的先畫；比章魚近（已經擦身而過）的畫在章魚前面
  const far = items.filter((it) => it.d >= OCTO_D).sort((a, b) => b.d - a.d), near = items.filter((it) => it.d < OCTO_D).sort((a, b) => b.d - a.d);
  const draw = (it: Item) => {
    const q = proj(it.lane, it.d), fade = interpolate(it.d, [6.5, 8], [1, 0], clamp);
    if (it.kind === "star") {
      const g = it.got ?? -1, sc = g > 0 ? 1 + g * 2.5 : 1, op = g > 0 ? 1 - g / 0.35 : fade;
      return <g key={it.key} transform={`translate(${q.x},${q.y - 70 * q.sc - (g > 0 ? g * 200 : 0)}) scale(${q.sc * sc}) rotate(${f * 2})`} opacity={op}><circle r={40} fill="#fff6b0" opacity={0.5} /><path d={star(36)} fill="#ffe27a" stroke="#c98a12" strokeWidth={5} /></g>;
    }
    return <g key={it.key} transform={`translate(${q.x},${q.y}) scale(${q.sc * 1.5})`} opacity={fade}>{it.kind === "crab" ? <Crab f={f} /> : <Seaweed f={f} />}</g>;
  };
  const remain = Math.ceil(R_IN - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, R_START - 0.3, R_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [playEnd + 0.5, playEnd + 1, R_DUR_S - 0.4, R_DUR_S], [0, 1, 1, 0], clamp);
  const handK = easeIO(w / MOVE), handOp = h >= 0 && h < H ? interpolate(w, [0, 0.2, R_IN - 0.4, R_IN], [0, 1, 1, 0.3], clamp) : 0;
  const bigZh = isIn ? `← 吸 ${remain}` : `吐 ${remain} →`, bigEn = isIn ? `← IN ${remain}` : `OUT ${remain} →`;
  const subZh = isIn ? "INHALE · 往左閃" : "EXHALE · 往右閃";
  return (
    <AbsoluteFill style={{ background: "#1f9be6" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <SeaTrack t={t} f={f} />
        {far.map(draw)}
        {octo}
        {near.map(draw)}
        <g transform="translate(540,1420)" opacity={handOp}><SwipeHand dir={dir || 1} k={handK} /></g>
        {h >= H && <Fireworks t={t - playEnd} />}
      </svg>
      <Hud score={score} />
      {h >= 0 && h < H && <BigText c={C} top={330} k={pulse} zh={en ? bigEn : bigZh} en={en ? EN_LINES[h].toUpperCase() : subZh} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Sea Runner<br />Breathing Game</> : <>海上跑道<br />呼吸閃避</>}
        <div style={{ marginTop: 18, fontSize: en ? 38 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "Inhale = left · Exhale = right" : "吸氣往左・吐氣往右"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>You dodged<br />them all! 🎉</> : <>全部躲開了<br />好棒 🎉</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/runner/bgm.wav")} volume={0.2} />
      {Array.from({ length: H }, (_, k) => (
        <React.Fragment key={k}>
          <Sequence from={sec(half(k))} durationInFrames={sec(R_IN)}><Audio src={staticFile(k % 2 ? "feelful/exhale.wav" : "feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(half(k) + PASS - 0.35)}><Audio src={staticFile("feelful/runner/whoosh.wav")} volume={0.25} /></Sequence>
        </React.Fragment>
      ))}
      {stars.map((a, i) => <Sequence key={"s" + i} from={sec(a)}><Audio src={staticFile("feelful/jelly/star.wav")} volume={0.2} /></Sequence>)}
      {[0, 0.7, 1.4, 2.1].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/runner/zh/hook.wav")} volume={0.9} />
        {[0, 1].map((i) => <Sequence key={"z" + i} from={sec(half(i) + 0.15)}><Audio src={staticFile(`feelful/runner/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/runner/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/runner/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(half(i) + 0.15)}><Audio src={staticFile(`feelful/runner/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/runner/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
