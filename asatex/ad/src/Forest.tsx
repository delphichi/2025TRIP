// FeelFul《CalmQuest》LV.7 森林散步＋方形呼吸（Box Breathing 4-4-4-4）概念圖。
// 俯視森林空地上的「Vision Pro 眼鏡形、直立放」步道（用戶：方形→橢圓→8 字→像 Vision Pro 眼鏡、池塘在中央→直立不要橫放）：
// 上下兩片鏡片狀圓弧、左側中間有鼻樑缺口、右側中間微凹，路不交叉，池塘在正中央。
// 吸氣 4 秒＝從最下面沿左側走到最上面；停 4 秒＝在上面休息點站著不動（停止呼吸不走動）；
// 吐氣 4 秒＝沿右側走回最下面；停 4 秒＝在下面休息點站著不動。
// 正在走的那段亮黃色進度線；吸氣收螢火蟲、吐氣吹泡泡。一圈 16 秒，3 圈＋開場 3 秒＝51 秒。
// ForestSheet＝確認圖；ForestBox＝正式 51 秒（中／英）。「停」用柔和字樣：停一下／HOLD STILL。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#3b2466";
const C = "#2f9a5a";
export const SIDE = 4; // 每段秒數
export const LOOP = { cx: 540, cy: 1050, a: 250, b: 340 };
// θ：π/2＝最下面、π＝左側中間、3π/2＝最上面、0＝右側中間。超橢圓（偏方圓）＋左側鼻樑缺口＋右側小凹
export const loopAt = (th: number) => {
  const c = Math.cos(th), sn = Math.sin(th), pw = 0.62;
  let x = LOOP.cx + LOOP.a * Math.sign(c) * Math.abs(c) ** pw;
  const y = LOOP.cy + LOOP.b * Math.sign(sn) * Math.abs(sn) ** pw;
  const bump = Math.exp(-(((y - LOOP.cy) / 120) ** 2));
  x += c < 0 ? 100 * bump * -c : -34 * bump * c; // 左側中間往內凹（鼻樑）、右側中間往內凹一點
  return { x, y };
};

// 一圈中的位置：u＝0..4（第幾段＋進度）。吸氣走左側（下→上）、停在上、吐氣走右側（上→下）、停在下
export const loopPoint = (u: number) => {
  const s = Math.floor(u) % 4, k = u - Math.floor(u);
  const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
  const th = s === 0 ? Math.PI / 2 + Math.PI * ease(k) : s === 1 ? (3 * Math.PI) / 2 : s === 2 ? (3 * Math.PI) / 2 + Math.PI * ease(k) : Math.PI / 2;
  return { ...loopAt(th), side: s, k, th };
};

export const ForestScene: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <radialGradient id="clearF" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stopColor="#c4ec9f" /><stop offset="1" stopColor="#7fc76f" /></radialGradient>
      <radialGradient id="pondF"><stop offset="0" stopColor="#c5f0f6" /><stop offset="1" stopColor="#79c6dc" /></radialGradient>
      <radialGradient id="flyF"><stop offset="0" stopColor="#fff6b0" /><stop offset="1" stopColor="#fff6b0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="#5aa860" />
    <ellipse cx={540} cy={1060} rx={620} ry={600} fill="url(#clearF)" />
    {/* 中間小池塘＋石頭 */}
    <ellipse cx={555} cy={1050} rx={110} ry={175} fill="url(#pondF)" stroke="#5aa7bd" strokeWidth={6} />
    {[[535, 980, 0], [575, 1110, 160]].map(([x, y, a], i) => <path key={i} d="M0,0 L30,-6 A30,16 0 1 1 26,9 Z" fill="#5bbf78" transform={`translate(${x},${y + Math.sin(f / 30 + i) * 3}) rotate(${a})`} />)}
    {[[555, 840, 20], [555, 1260, 18]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#c9c2d6" stroke="#9a92ad" strokeWidth={4} />)}
    {/* 蘑菇＋小花 */}
    {[[190, 1060], [890, 900], [880, 1220]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <rect x={-7} y={-6} width={14} height={22} rx={5} fill="#fff3e0" />
        <path d="M-24,-4 Q0,-36 24,-4 Z" fill="#ff7a8a" stroke={INK} strokeWidth={3} /><circle cx={-8} cy={-14} r={4} fill="#fff" /><circle cx={8} cy={-18} r={3} fill="#fff" />
      </g>
    ))}
    {Array.from({ length: 16 }, (_, i) => {
      const x = 330 + ((i * 173) % 430), y = 850 + ((i * 251) % 420);
      if (Math.abs(x - 540) < 320) return null;
      return <g key={i} transform={`translate(${x},${y})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.sin(k * 1.26) * 7} cy={Math.cos(k * 1.26) * 7} r={5} fill={["#ffb3d1", "#fff3a0", "#d8c4ff"][i % 3]} />)}<circle r={4} fill="#ffd84a" /></g>;
    })}
    {/* 周圍的樹（俯視樹冠＋影子）*/}
    {[[40, 600], [230, 520], [470, 500], [710, 510], [960, 580], [1050, 860], [1060, 1130], [1030, 1450], [840, 1590], [560, 1620], [280, 1600], [40, 1470], [10, 1180], [20, 900], [150, 1740], [930, 1760], [540, 1810], [880, 380], [180, 380]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <ellipse cx={18} cy={22} rx={96} ry={88} fill="#2f6b3a" opacity={0.3} />
        <circle r={92} fill={i % 2 ? "#3f9a52" : "#48a85c"} stroke="#2f7a3d" strokeWidth={6} />
        <circle cx={-26} cy={-22} r={46} fill="#6cc77a" />
        <circle cx={22} cy={14} r={30} fill="#58b86a" />
      </g>
    ))}
    {/* 螢火蟲飄 */}
    {Array.from({ length: 10 }, (_, i) => {
      const x = (i * 211 + Math.sin(f / 40 + i) * 40) % 1080, y = 500 + ((i * 337) % 1300) + Math.cos(f / 35 + i) * 30;
      return <circle key={i} cx={x} cy={y} r={16} fill="url(#flyF)" opacity={0.5 + 0.5 * Math.sin(f / 10 + i)} />;
    })}
  </g>
);

// 直立眼鏡形步道：正在走的那段亮起來；上下兩個休息點
export const LoopPath: React.FC<{ side: number; k: number }> = ({ side, k }) => {
  const arc = (a0: number, a1: number) => `M${Array.from({ length: 121 }, (_, i) => { const p = loopAt(a0 + (a1 - a0) * (i / 120)); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" L")}`;
  const full = arc(0, Math.PI * 2) + " Z";
  const seg = side === 0 ? [Math.PI / 2, (3 * Math.PI) / 2] : side === 2 ? [(3 * Math.PI) / 2, (5 * Math.PI) / 2] : null;
  const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
  const T = loopAt((3 * Math.PI) / 2), B = loopAt(Math.PI / 2);
  return (
    <g>
      <path d={full} fill="none" stroke="#e8cf9f" strokeWidth={92} strokeLinejoin="round" />
      <path d={full} fill="none" stroke="#d9b97f" strokeWidth={92} strokeDasharray="6 44" opacity={0.6} />
      <path d={full} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="18 22" opacity={0.45} />
      {seg && <path d={arc(seg[0], seg[1])} stroke="#fff6c8" strokeWidth={16} fill="none" strokeLinecap="round" />}
      {seg && <path d={arc(seg[0], seg[0] + (seg[1] - seg[0]) * ease(k))} stroke="#ffd84a" strokeWidth={18} fill="none" strokeLinecap="round" />}
      {/* 上下休息點：石頭小圓圈＋小花（停的時候站在這裡）*/}
      {[[T.x, T.y, side === 1], [B.x, B.y, side === 3]].map(([x, y, on], i) => (
        <g key={i} transform={`translate(${x},${y})`}>
          <circle r={78} fill={on ? "#fff1a8" : "#f3e2bb"} opacity={on ? 0.9 : 0.8} />
          {Array.from({ length: 10 }, (_, j) => <ellipse key={j} cx={Math.cos((j / 10) * Math.PI * 2) * 78} cy={Math.sin((j / 10) * Math.PI * 2) * 78} rx={13} ry={10} fill="#c9c2d6" stroke="#9a92ad" strokeWidth={3} />)}
          {[[-40, -30], [42, 34]].map(([fx, fy], j) => <g key={j} transform={`translate(${fx},${fy})`}>{[0, 1, 2, 3, 4].map((q) => <circle key={q} cx={Math.sin(q * 1.26) * 6} cy={Math.cos(q * 1.26) * 6} r={5} fill="#ffb3d1" />)}<circle r={4} fill="#ffd84a" /></g>)}
        </g>
      ))}
    </g>
  );
};

// 走路的章魚：吸氣鼓起、停住維持、吐氣變小吹泡泡
export const Walker: React.FC<{ size: number; side: number; f: number }> = ({ size, side, f }) => {
  const walking = side === 0 || side === 2;
  const step = walking ? Math.sin(f / 4) * 5 : 0;
  const calm = side === 2;
  const tilt = walking ? (side === 0 ? -6 : 6) + Math.sin(f / 4) * 3 : 0;
  return (
    <g transform={`rotate(${tilt})`}>
      <ellipse cx={0} cy={100} rx={86} ry={22} fill="#2f6b3a" opacity={0.3} />
      {calm && Array.from({ length: 7 }, (_, i) => {
        const p = (f / 34 + i / 7) % 1, r = 10 + 24 * Math.min(1, p * 2);
        return <g key={i} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5}><circle cx={60 + p * 200} cy={-10 - p * 160 + Math.sin(f / 9 + i) * 12} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={5} /></g>;
      })}
      <g transform={`translate(0,${-20 + step}) scale(${0.3 + 0.1 * size})`}><OctoV2 fill={size} phase={side === 0 ? "in" : side === 2 ? "out" : "ready"} f={walking ? f : 0} lively={walking ? 2.6 : 1} /></g>
    </g>
  );
};

const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

// 確認用：吸氣那一邊走到一半
export const ForestSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const u = 0.55, p = loopPoint(u);
  return (
    <AbsoluteFill style={{ background: "#5aa860" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <ForestScene f={f} />
        <LoopPath side={p.side} k={p.k} />
        {[0.72, 0.86].map((k, i) => { const q = loopPoint(k); return <g key={i} transform={`translate(${q.x},${q.y - 40}) rotate(${f * 2 + i * 40})`}><circle r={34} fill="#fff6b0" opacity={0.5} /><path d={star(30)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /></g>; })}
        <g transform={`translate(${p.x},${p.y})`}><Walker size={0.55} side={p.side} f={f} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
      <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.7 Forest Box</div>
      <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
        <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ 0020</div>
      </div>
      <BigText zh="吸 2" en="INHALE · 往前走" top={330} k={1} c={C} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 34, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>吸氣走左邊上去 → 上面停 → 吐氣走右邊下來 → 下面停</div>
    </AbsoluteFill>
  );
};

// ── 正式版 51 秒：開場 3 秒＋3 圈（每圈 吸 4／停 4／吐 4／停 4）──
const B_START = 3, LAPS = 3, LAP = SIDE * 4;
export const BOX_DUR_S = B_START + LAPS * LAP;
export const BOX_DUR = Math.round(BOX_DUR_S * 30);
const SEG_ZH = ["吸", "停", "吐", "停"], SEG_EN = ["IN", "HOLD", "OUT", "HOLD"];
const SUB_ZH = ["INHALE · 往上走", "HOLD · 停一下", "EXHALE · 往下走", "HOLD · 停一下"], SUB_EN = ["BREATHE IN", "HOLD STILL", "BREATHE OUT", "HOLD STILL"];
// 英文每一段一句（三圈共 12 句）；秒數為實測（scripts/feelful_forest_vo.sh）
const EN_LINES: [string, number][] = [["Breathe in as you walk up.", 1.53], ["Hold, and stand still.", 1.82], ["Breathe out as you walk down.", 1.88], ["Hold, and rest.", 1.41],
  ["Breathe in.", 0.63], ["Hold.", 0.43], ["Breathe out.", 0.67], ["Hold.", 0.48], ["Last lap. Breathe in.", 2.02], ["Hold gently.", 1.2], ["Breathe out slowly.", 1.18], ["And rest.", 0.66]];
const FLY_U = [0.25, 0.45, 0.65, 0.85]; // 每圈吸氣那段的螢火蟲位置
const sizeAt = (seg: number, k: number) => { const e = (1 - Math.cos(Math.PI * k)) / 2; return seg === 0 ? e : seg === 1 ? 1 : seg === 2 ? 1 - e : 0; };

export const ForestBox: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const u = Math.max(0, Math.min(LAPS * 4 - 0.0001, (t - B_START) / SIDE)); // 0..12
  const lap = Math.floor(u / 4), seg = Math.floor(u) % 4, k = u - Math.floor(u);
  const ready = t < B_START;
  const p = loopPoint(ready ? 3 : u % 4);
  const walking = !ready && (seg === 0 || seg === 2);
  const segStartF = Math.round((B_START + Math.floor(u) * SIDE) * 30);
  const af = walking ? f : segStartF; // 停的時候畫面完全凍結（連觸手都不晃）
  const remain = Math.ceil(SIDE - k * SIDE - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, B_START - 0.2, B_START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [BOX_DUR_S - 4, BOX_DUR_S - 3.4, BOX_DUR_S - 0.4, BOX_DUR_S], [0, 1, 1, 0], clamp);
  const flies = Array.from({ length: LAPS }, (_, L) => FLY_U.map((fu) => ({ L, fu, at: B_START + (L * 4 + fu) * SIDE }))).flat();
  const score = flies.filter((x) => x.at <= t).length * 10 + Array.from({ length: LAPS }, (_, L) => B_START + (L + 1) * LAP).filter((x) => x <= t + 0.01).length * 50;
  const segAt = (i: number) => B_START + i * SIDE;
  return (
    <AbsoluteFill style={{ background: "#5aa860" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <ForestScene f={f} />
        <LoopPath side={ready ? 3 : seg} k={k} />
        {/* 螢火蟲：這一圈吸氣路上的，章魚經過就收走 */}
        {flies.filter((x) => x.L === lap && !ready).map((x, i) => {
          const q = loopPoint(x.fu), got = t >= x.at, pop = got ? interpolate(t - x.at, [0, 0.35], [1, 0], clamp) : 1;
          if (pop <= 0) return null;
          return <g key={i} transform={`translate(${q.x},${q.y - 40 - (got ? (1 - pop) * 70 : 0)}) rotate(${f * 2 + i * 40}) scale(${got ? 1 + (1 - pop) * 0.8 : 1})`} opacity={pop}>
            <circle r={34} fill="#fff6b0" opacity={0.5} /><path d={star(30)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} />
          </g>;
        })}
        <g transform={`translate(${p.x},${p.y})`}><Walker size={ready ? 0 : sizeAt(seg, k)} side={ready ? 3 : seg} f={af} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
      <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.7 Forest Box</div>
      <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
        <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
      </div>
      {!ready && endMsg < 0.05 && <BigText c={C} top={330} k={walking ? pulse : 1}
        zh={`${en ? SEG_EN[seg] : SEG_ZH[seg]} ${remain}`} en={en ? (EN_LINES[lap * 4 + seg]?.[0] ?? SUB_EN[seg]).toUpperCase() : SUB_ZH[seg]} />}
      {/* 英文字幕直接放在大字下面那行（步道上下兩端都有章魚，沒有別的空位放字幕框）*/}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 72, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>A calm walk<br />in the forest</> : <>跟著小章魚<br />散步呼吸</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Three calm laps.<br />Well done 🌳</> : <>三圈走完了<br />做得很好 🌳</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.3} />
      <Audio src={staticFile("feelful/park/birds.wav")} volume={0.15} />
      {Array.from({ length: LAPS * 4 }, (_, i) => {
        const sg = i % 4;
        return <Sequence key={"a" + i} from={sec(segAt(i))} durationInFrames={sec(SIDE)}>
          {sg === 0 && <Audio src={staticFile("feelful/inhale.wav")} volume={0.4} />}
          {sg === 2 && <Audio src={staticFile("feelful/exhale.wav")} volume={0.4} />}
          {(sg === 0 || sg === 2) && <Audio src={staticFile("feelful/forest/steps.wav")} volume={0.35} />}
          {(sg === 1 || sg === 3) && <Audio src={staticFile("feelful/park/bowl.wav")} volume={0.18} />}
        </Sequence>;
      })}
      {!en && <>
        <Audio src={staticFile("feelful/forest/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2, 3].map((i) => <Sequence key={"z" + i} from={sec(segAt(i) + 0.15)}><Audio src={staticFile(`feelful/forest/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(BOX_DUR_S - 3.0)}><Audio src={staticFile("feelful/forest/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/forest/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(segAt(i) + 0.15)}><Audio src={staticFile(`feelful/forest/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(BOX_DUR_S - 3.0)}><Audio src={staticFile("feelful/forest/en/end.wav")} volume={1} /></Sequence>
      </>}
      {flies.map((x, i) => <Sequence key={"c" + i} from={sec(x.at)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
