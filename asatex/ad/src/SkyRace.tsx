// FeelFul《CalmQuest》LV.3 天空賽道（Sky Rally）：粉紅章魚沿著賽道往上飄（原本坐賽車，用戶說看不清章魚→拿掉車）（0→3000 公尺：草原→雲海→黃昏星空）。
// 路面跟著呼吸彎：吸 4 秒往左、吐 6 秒往右；前方彎道提早出現＝看得到下一口氣。
// 吸氣沿左彎收黃色星星、最左邊穿過檢查點拱門；吐氣從嘴巴吹白泡泡。沒有對手、不會撞車，是兜風不是競速。
// 節奏、大字、配音表跟 LV.1／LV.2 共用（FeelFul.tsx）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, breath, CYCLE, DUR_S, FPS, IN, N, OUT, RND, SANS, sec, START, voTable } from "./FeelFul";

const INK = "#3b2466";
const LEFT = 330, RIGHT = 750, CAR_Y = 1120, V = 300, ROAD_W = 330, MAX_ALT = 3000;
const C = "#e0457b";
const RINGS = Array.from({ length: N }, (_, i) => START + i * CYCLE + IN);
const STARS = Array.from({ length: N }, (_, i) => Array.from({ length: 6 }, (__, j) => START + i * CYCLE + 0.45 + j * 0.6)).flat();
const scoreAt = (t: number) => STARS.filter((c) => c <= t).length * 10 + RINGS.filter((r) => r <= t).length * 50;
// 車（和路中心）在時間 t 的水平位置：吸氣往左、吐氣往右
const xAt = (t: number) => RIGHT + (LEFT - RIGHT) * breath(Math.max(0, Math.min(DUR_S - 0.01, t))).fill;
// 畫面上某個 y 對應「車子幾秒後會開到這裡」
const tAtY = (t: number, y: number) => t + (CAR_Y - y) / V;

const EN_VO = voTable(["Inhale left. Exhale right.", 0],
  [["Breathe in, and steer left.", 0], ["Breathe in. Grab the stars.", 0], ["Gently in.", 0], ["Fill up softly.", 0], ["One last breath in.", 0]],
  [["Breathe out slowly, and glide right.", 0], ["Breathe out. Easy on the curve.", 0], ["And out. Enjoy the view.", 0], ["Let it all go.", 0], ["And all the way out.", 0]],
  ["Three thousand meters up. Well done.", 0]);
// 實測秒數（scripts/feelful_sky_vo.sh 印出來後填回）
const EN_DUR: Record<string, number> = { hook: 3.01, in1: 1.75, out1: 2.73, in2: 2.31, out2: 2.75, in3: 0.85, out3: 2.44, in4: 1.18, out4: 0.97, in5: 1.28, out5: 1.06, end: 2.72 };

// ── 背景：草原 → 雲海 → 黃昏星空（俯視，跟路一起往下捲）──
const Ground: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const meadow = interpolate(t, [17, 22], [1, 0], clamp);
  const sunset = interpolate(t, [36, 41], [0, 1], clamp);
  const deco = Array.from({ length: Math.ceil((DUR_S + 6) / 0.42) }, (_, i) => i);
  return (
    <g>
      <defs>
        <radialGradient id="cloudPuff"><stop offset="0.6" stopColor="#ffffff" /><stop offset="1" stopColor="#e3f1ff" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#bfe3ff" />
      <rect width={1080} height={1920} fill="#9fdc8a" opacity={meadow} />
      <rect width={1080} height={1920} fill="#8a6fd6" opacity={sunset} />
      {/* 地面小點點（草／雲紋／星點），跟著路往下捲 */}
      {Array.from({ length: 70 }, (_, i) => {
        const y = (((i * 263) % 2100) + t * V) % 2100 - 90, x = (i * 157) % 1080;
        const k = i % 3;
        return meadow > 0.5
          ? <path key={i} d={`M${x},${y} l-6,-14 M${x},${y} l0,-16 M${x},${y} l6,-14`} stroke="#6fbf5e" strokeWidth={4} strokeLinecap="round" />
          : sunset > 0.5
            ? <circle key={i} cx={x} cy={y} r={1.5 + k} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 14 + i))} />
            : <ellipse key={i} cx={x} cy={y} rx={30 + k * 14} ry={8 + k * 3} fill="#ffffff" opacity={0.45} />;
      })}
      {/* 路邊景物 */}
      {deco.map((i) => {
        const tp = i * 0.42, y = CAR_Y - (tp - t) * V;
        if (y < -200 || y > 2100) return null;
        const side = i % 2 ? 1 : -1, off = ROAD_W / 2 + 110 + ((i * 53) % 150);
        const x = xAt(tp) + side * off;
        if (x < -120 || x > 1200) return null;
        if (tp < 20) return i % 3 === 0
          ? <g key={i} transform={`translate(${x},${y})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.sin(k * 1.26) * 12} cy={Math.cos(k * 1.26) * 12} r={8} fill={["#ff9fc8", "#fff3a0", "#c7a6ff"][i % 3]} />)}<circle r={6} fill="#ffd84a" /></g>
          : <g key={i} transform={`translate(${x},${y})`}>
            <ellipse cx={10} cy={26} rx={58} ry={20} fill="#2e6b3a" opacity={0.25} />
            <circle r={56} fill="#4fae5c" stroke="#2f7a3d" strokeWidth={6} /><circle cx={-16} cy={-18} r={22} fill="#7fd27a" />
          </g>;
        if (tp < 39) return (
          <g key={i} transform={`translate(${x},${y}) scale(${0.8 + (i % 3) * 0.25})`}>
            {[[-50, 10, 46], [0, -10, 60], [52, 8, 44], [10, 26, 50]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="url(#cloudPuff)" />)}
          </g>
        );
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            {[[-40, 0, 40], [0, -12, 52], [44, 4, 38]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="#f6b7dc" opacity={0.85} />)}
            <path d="M0,-70 l6,18 l18,6 l-18,6 l-6,18 l-6,-18 l-18,-6 l18,-6 Z" fill="#fff6c8" opacity={0.6 + 0.4 * Math.sin(f / 10 + i)} />
          </g>
        );
      })}
    </g>
  );
};

// ── 跟著呼吸彎的路 ──
const Road: React.FC<{ t: number }> = ({ t }) => {
  const ys = Array.from({ length: 112 }, (_, i) => -120 + i * 20);
  const cx = ys.map((y) => xAt(tAtY(t, y)));
  const L = ys.map((y, i) => `${(cx[i] - ROAD_W / 2).toFixed(1)},${y}`), R = ys.map((y, i) => `${(cx[i] + ROAD_W / 2).toFixed(1)},${y}`);
  const mid = ys.map((y, i) => `${cx[i].toFixed(1)},${y}`).join(" ");
  const off = (t * V) % 80;
  return (
    <g>
      <path d={`M${L.join(" L")} L${R.slice().reverse().join(" L")} Z`} fill="#5a4f7a" />
      <path d={`M${L.map((p) => p.replace(/^([\d.-]+)/, (m) => String(+m + 26))).join(" L")} L${R.slice().reverse().map((p) => p.replace(/^([\d.-]+)/, (m) => String(+m - 26))).join(" L")} Z`} fill="#6b5f8f" />
      {[L, R].map((pts, k) => (
        <g key={k}>
          <polyline points={pts.join(" ")} fill="none" stroke="#ffffff" strokeWidth={26} />
          <polyline points={pts.join(" ")} fill="none" stroke="#ff6fa3" strokeWidth={26} strokeDasharray="40 40" strokeDashoffset={-off} />
        </g>
      ))}
      <polyline points={mid} fill="none" stroke="#fff6c8" strokeWidth={10} strokeDasharray="56 44" strokeDashoffset={-((t * V) % 100)} opacity={0.85} />
    </g>
  );
};

const Items: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;
  return (
    <g>
      {RINGS.map((r, i) => {
        const y = CAR_Y - (r - t) * V, x = xAt(r);
        if (y < -300 || y > 2100) return null;
        const passed = t >= r, glow = passed ? interpolate(t - r, [0, 0.7], [1, 0], clamp) : 0;
        const w = ROAD_W + 60;
        return (
          <g key={"g" + i} transform={`translate(${x},${y})`}>
            {[-1, 1].map((s) => <rect key={s} x={s * w / 2 - 14} y={-150} width={28} height={150} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />)}
            <rect x={-w / 2 - 10} y={-200} width={w + 20} height={66} rx={20} fill="#ffe27a" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 12 }, (_, k) => <rect key={k} x={-w / 2 + 8 + k * ((w - 16) / 12)} y={-188} width={(w - 16) / 24} height={20} fill={INK} opacity={0.8} />)}
            <text x={0} y={-146} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={30} fill={INK}>CHECKPOINT ✦</text>
            {glow > 0 && <ellipse cy={-120} rx={w * 0.6 + 120 * (1 - glow)} ry={120 + 80 * (1 - glow)} fill="none" stroke="#fff6c8" strokeWidth={12} opacity={glow} />}
          </g>
        );
      })}
      {STARS.map((c, i) => {
        const y = CAR_Y - (c - t) * V, x = xAt(c);
        if (y < -100 || y > 2000) return null;
        const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
        if (pop <= 0) return null;
        return (
          <g key={"s" + i} transform={`translate(${x},${y - (got ? (1 - pop) * 90 : 0)}) rotate(${f * 2 + i * 30}) scale(${got ? 1 + (1 - pop) * 0.8 : 1})`} opacity={pop}>
            <path d={star(44)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} />
            <path d={star(18)} fill="#fff8d8" />
          </g>
        );
      })}
    </g>
  );
};

// ── 章魚本人沿著賽道往上飄（不坐車，才看得清楚章魚）──
const Runner: React.FC<{ fill: number; phase: string; f: number }> = ({ fill, phase, f }) => {
  const calm = phase === "out";
  const s = (0.86 + 0.26 * fill) * 0.62;
  const bob = Math.sin(f / 10) * 8;
  return (
    <g>
      {/* 影子：浮在路面上 */}
      <ellipse cx={0} cy={235} rx={150 - bob * 2} ry={30} fill="#2a1f45" opacity={0.22} />
      <g transform={`translate(0,${bob}) scale(${s})`}>
        <OctoV2 fill={fill} phase={phase} f={f} />
        {/* 吐氣：從嘴巴吹白泡泡，往後方（畫面下方）飄 */}
        {calm && Array.from({ length: 8 }, (_, i) => {
          const p = (f / 36 + i / 8) % 1, side = i % 2 ? 1 : -1;
          const r = 16 + 40 * Math.min(1, p * 2), o = interpolate(p, [0, 0.1, 0.8, 1], [0, 0.95, 0.8, 0], clamp);
          const bx = side * (20 + p * 160) + Math.sin(f / 9 + i) * 24, by = 170 + p * 520;
          return <g key={i} opacity={o}>
            <circle cx={bx} cy={by} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={8} />
            <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill="#fff" />
          </g>;
        })}
      </g>
    </g>
  );
};

export const SkyRace: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const b = breath(t);
  const x = xAt(t);
  const steer = (Math.atan2((xAt(t + 0.05) - xAt(t - 0.05)) / 0.1, V) * 180) / Math.PI;
  const remain = b.phase === "in" ? Math.ceil(IN - b.k * IN - 0.001) : b.phase === "out" ? Math.ceil(OUT - b.k * OUT - 0.001) : 0;
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, START - 0.2, START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [DUR_S - 4, DUR_S - 3.4, DUR_S - 0.4, DUR_S], [0, 1, 1, 0], clamp);
  const alt = Math.round(interpolate(t, [START, DUR_S - 4], [0, MAX_ALT], clamp) / 10) * 10;
  const vo = EN_VO.map((v) => ({ ...v, dur: EN_DUR[v.id] }));
  return (
    <AbsoluteFill style={{ background: "#bfe3ff", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Ground t={t} f={f} />
        <Road t={t} />
        <Items t={t} f={f} />
        {/* 速度線 */}
        {Array.from({ length: 6 }, (_, i) => {
          const y = ((i * 340 + t * V * 2.2) % 2000) - 80, side = i % 2 ? 1 : -1;
          const rx = xAt(tAtY(t, y)) + side * (ROAD_W / 2 + 40);
          return <path key={i} d={`M${rx},${y} l0,90`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.55} />;
        })}
        <g transform={`translate(${x},${CAR_Y}) rotate(${steer * 0.6})`}><Runner fill={b.fill} phase={b.phase} f={f} /></g>
      </svg>
      {/* 品牌＋HUD（上方安全區 210 以下）*/}
      <div style={{ position: "absolute", top: 212, left: 44, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 2, marginTop: 4, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.3 Sky Rally</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#fff6c8", marginTop: 6, WebkitTextStroke: "6px #3b2466", paintOrder: "stroke fill" }}>⬆ {alt} m</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
          <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(scoreAt(t)).padStart(4, "0")}</div>
        </div>
      </div>
      {b.phase !== "ready" && endMsg < 0.05 && (
        <BigText c={C} top={330} k={pulse}
          zh={b.phase === "in" ? `← ${en ? "IN" : "吸"} ${remain}` : `${en ? "OUT" : "吐"} ${remain} →`}
          en={en ? (b.phase === "in" ? "BREATHE IN · LEFT" : "BREATHE OUT · RIGHT") : b.phase === "in" ? "INHALE · 往左" : "EXHALE · 往右"} />
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 60 : 72, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>← Inhale left<br />Exhale right →</> : <>← 吸氣往左<br />吐氣往右 →</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>3,000 meters up.<br />Well done ✨</> : <>你爬到了 3000 公尺<br />做得很好 ✨</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.4} />
      <Audio src={staticFile("feelful/sky/engine.wav")} volume={0.5} />
      {Array.from({ length: N }, (_, i) => (
        <React.Fragment key={i}>
          <Sequence from={sec(START + i * CYCLE)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.45} /></Sequence>
          <Sequence from={sec(START + i * CYCLE + IN)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/sky/zh/hook.wav")} volume={0.9} />
        <Sequence from={sec(START + 0.1)}><Audio src={staticFile("feelful/sky/zh/in.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(START + IN + 0.2)}><Audio src={staticFile("feelful/sky/zh/out.wav")} volume={0.9} /></Sequence>
        <Sequence from={sec(DUR_S - 3.6)}><Audio src={staticFile("feelful/sky/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && vo.map((v) => <Sequence key={v.id} from={sec(v.at)}><Audio src={staticFile(`feelful/sky/en/${v.id}.wav`)} volume={1} /></Sequence>)}
      {en && vo.filter((v) => v.sub).map((v) => {
        const o = interpolate(t, [v.at - 0.1, v.at + 0.1, v.at + v.dur + 0.5, v.at + v.dur + 0.7], [0, 1, 1, 0], clamp);
        return o > 0 && (
          <div key={"sub" + v.id} style={{ position: "absolute", left: 36, right: 120, top: 1420, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff", textAlign: "center", background: "rgba(59,36,102,.66)", borderRadius: 30, padding: "14px 30px", whiteSpace: "pre-line" }}>{v.text.replace(/\. (?=\S)/g, ".\n")}</div>
          </div>
        );
      })}
      {RINGS.map((r, i) => <Sequence key={"rs" + i} from={sec(r)}><Audio src={staticFile("feelful/ring.wav")} volume={0.45} /></Sequence>)}
      {STARS.map((c, i) => <Sequence key={"cs" + i} from={sec(c)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
