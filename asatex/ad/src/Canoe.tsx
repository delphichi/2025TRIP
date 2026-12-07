// FeelFul《CalmQuest》LV.8 獨木舟（Canoe）概念圖：從封存的衝浪俯視版（SurfTopDown.tsx）改來。
// 俯視海面，獨木舟船頭朝下、往畫面下方滑（畫面往上捲），章魚正面對鏡頭划雙槳；浪方向不變仍在左邊。
// 吸氣＝左邊的浪湧起、往左滑上浪收星星；吐氣＝往右滑、吹泡泡、浪變小。綠色小島換成海龜和噴水的鯨魚。
// 用戶再改：獨木舟用睡前 4-7-8 呼吸（吸 4 往左上浪／停 7 停在浪上完全不動／吐 8 往右滑吹泡泡），畫面上方要寫說明。
// 睡前→夜晚配色（night）：深藍海、月亮倒影、發光浮游生物。
// CanoeSheet＝白天兩格（舊）、Canoe478Sheet＝夜晚三格確認圖、Canoe478＝正式 60 秒（中／英）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#3b2466";
const C = "#e07a3f";
export const CANOE_LEFT = 360, CANOE_RIGHT = 760, CANOE_Y = 1040;
const wrap = (x: number, w: number) => ((x % w) + w) % w;
export const waveEdge = (fill: number) => 120 + 360 * fill;
export const canoeX = (fill: number) => CANOE_RIGHT + (CANOE_LEFT - CANOE_RIGHT) * fill;
const star = (r: number) => `M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`;

// 海龜（俯視）
const Turtle: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => {
  const sw = Math.sin(f / 10) * 18;
  return (
    <g transform={`scale(${k})`}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
        <ellipse key={i} cx={sx * 46} cy={sy * 30} rx={30} ry={14} fill="#7fcf8a" stroke={INK} strokeWidth={4} transform={`rotate(${sx * sy * (sy < 0 ? 30 + sw : 20 - sw / 2)},${sx * 46},${sy * 30})`} />
      ))}
      <ellipse cx={0} cy={56} rx={20} ry={22} fill="#8fdc98" stroke={INK} strokeWidth={4} />
      <circle cx={-7} cy={62} r={3} fill={INK} /><circle cx={7} cy={62} r={3} fill={INK} />
      <ellipse rx={50} ry={58} fill="#3f9a63" stroke={INK} strokeWidth={5} />
      {[[0, -22], [-22, 4], [22, 4], [0, 28]].map(([x, y], i) => <path key={i} d={`M${x},${y - 14} l14,8 l0,14 l-14,8 l-14,-8 l0,-14 Z`} fill="#66bf7d" />)}
    </g>
  );
};

// 鯨魚（俯視，背上噴水）
const Whale: React.FC<{ f: number }> = ({ f }) => {
  const tail = Math.sin(f / 14) * 12;
  const spout = (f / 50) % 1;
  return (
    <g>
      <path d={`M0,-150 C80,-140 100,40 40,140 Q0,170 -40,140 C-100,40 -80,-140 0,-150 Z`} fill="#5b8fd6" stroke={INK} strokeWidth={6} />
      <path d="M0,-120 C50,-110 66,20 28,110 Q0,130 -28,110 C-66,20 -50,-110 0,-120 Z" fill="#7aa9ea" />
      <g transform={`translate(0,150) rotate(${tail})`}><path d="M0,0 C-60,10 -90,50 -80,70 Q-30,50 0,40 Q30,50 80,70 C90,50 60,10 0,0 Z" fill="#5b8fd6" stroke={INK} strokeWidth={6} /></g>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 78} cy={-10} rx={46} ry={18} fill="#5b8fd6" stroke={INK} strokeWidth={5} transform={`rotate(${s * 30},${s * 78},-10)`} />)}
      <circle cy={-70} r={10} fill="#3f6fb5" />
      {/* 噴水 */}
      {spout < 0.6 && [0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i - 2) * 0.35, d = 30 + spout * 160;
        return <circle key={i} cx={Math.cos(a) * d} cy={-70 + Math.sin(a) * d} r={14 * (1 - spout)} fill="#ffffff" opacity={1 - spout / 0.6} />;
      })}
    </g>
  );
};

// ── 海面（往下滑＝景物往上捲）──
// whale：{ y, k }＝鯨魚位置與大小（用戶：鯨魚往上游、隨呼吸慢慢變大變小）；沒給就跟著海面捲
export const CanoeSea: React.FC<{ t: number; f: number; v?: number; night?: boolean; sunset?: boolean; sc0?: number; whale?: { y: number; k: number } }> = ({ t, f, v = 260, night = false, sunset = false, sc0, whale }) => {
  const sc = sc0 ?? t * v;
  return (
    <g>
      <defs>
        <linearGradient id="seaC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d7fb0" /><stop offset="0.5" stopColor="#2bb3d4" /><stop offset="1" stopColor="#7fe0ec" /></linearGradient>
        <linearGradient id="seaN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1a3f" /><stop offset="0.55" stopColor="#123064" /><stop offset="1" stopColor="#1f4a8a" /></linearGradient>
        <radialGradient id="moonGlow"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.55" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={night ? "url(#seaN)" : "url(#seaC)"} />
      {/* 傍晚：暖橘粉的天光倒映在海面 */}
      {sunset && <>
        <defs><linearGradient id="seaSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9a7a" stopOpacity="0.55" /><stop offset="0.5" stopColor="#f0a0c0" stopOpacity="0.35" /><stop offset="1" stopColor="#7a6ad8" stopOpacity="0.25" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#seaSun)" />
      </>}
      {/* 夜晚：月亮倒影（一條晃動的亮帶）＋發光浮游生物 */}
      {night && <g>
        <ellipse cx={850} cy={820} rx={190} ry={260} fill="url(#moonGlow)" />
        {Array.from({ length: 16 }, (_, i) => { const y = 700 + i * 22, w = 96 - Math.abs(i - 8) * 8 + Math.sin(f / 12 + i) * 16; return <rect key={i} x={840 - w / 2 + Math.sin(f / 20 + i * 0.7) * 14} y={y} width={w} height={10} rx={5} fill="#fff6d0" opacity={0.35} />; })}
        <circle cx={850} cy={690} r={44} fill="#fff6d0" opacity={0.85} /><circle cx={866} cy={681} r={38} fill="#16346c" opacity={0.9} />
        {Array.from({ length: 40 }, (_, i) => { const x = (i * 233) % 1080, y = wrap((i * 377) % 1900 - sc * 0.9, 1900); return <circle key={"b" + i} cx={x} cy={y} r={3 + (i % 3)} fill="#8ff0ff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 15 + i))} />; })}
      </g>}
      {Array.from({ length: 46 }, (_, i) => {
        const x = (i * 197) % 1080, y = wrap((i * 331) % 2000 - sc, 2000) - 60;
        return <path key={i} d={`M${x - 40},${y} q20,-12 40,0 q20,12 40,0`} stroke="#e6fbff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={night ? 0.2 : 0.45} />;
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const x = (i * 263 + 40) % 1080, y = wrap((i * 419) % 2000 - sc * 0.98, 2000) - 60, o = Math.max(0, Math.sin(f / 6 + i * 1.7));
        return <path key={i} d={`M${x},${y - 12} l3,9 l9,3 l-9,3 l-3,9 l-3,-9 l-9,-3 l9,-3 Z`} fill="#ffffff" opacity={o * 0.9} />;
      })}
      {/* 右邊遠處的鯨魚（游得慢）＋兩三隻小海龜 */}
      <g transform={`translate(890,${whale ? whale.y : wrap(1400 - sc * 0.45, 2600) - 300}) scale(${whale ? whale.k : 0.85})`}><Whale f={f} /></g>
      {[[650, 900, 0.7], [690, 1500, 0.8], [620, 2100, 0.6]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x + Math.sin(f / 40 + i) * 20},${wrap(y - sc * 0.8, 2500) - 250}) rotate(${180 + Math.sin(f / 30 + i) * 12})`}><Turtle f={f + i * 20} k={k} /></g>
      ))}
    </g>
  );
};

// ── 左邊的浪（方向不變）：寬度／浪花跟著吸氣量長大 ──
export const CanoeWave: React.FC<{ fill: number; t: number; f: number; v?: number; night?: boolean; sc0?: number }> = ({ fill, t, f, v = 260, night = false, sc0 }) => {
  const sc = sc0 ?? t * v, W = waveEdge(fill);
  const ys = Array.from({ length: 52 }, (_, i) => -80 + i * 40);
  const edge = ys.map((y) => W + (18 + 22 * fill) * Math.sin((y - sc) / 130));
  const pts = ys.map((y, i) => `${edge[i].toFixed(1)},${y}`);
  const lip = ys.map((y, i) => `${(edge[i] + 14 + 70 * fill).toFixed(1)},${y + 6}`);
  return (
    <g>
      <defs>
        <linearGradient id="waveC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#065f8c" /><stop offset="0.6" stopColor="#1596bf" /><stop offset="1" stopColor="#5fd6e6" /></linearGradient>
        <linearGradient id="faceC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1596bf" stopOpacity="0" /><stop offset="0.7" stopColor="#56d3e6" /><stop offset="1" stopColor="#a8f3f4" /></linearGradient>
        <linearGradient id="waveN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#06122e" /><stop offset="0.6" stopColor="#0f2f66" /><stop offset="1" stopColor="#2a6aa8" /></linearGradient>
        <linearGradient id="faceN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0f2f66" stopOpacity="0" /><stop offset="0.7" stopColor="#3a86c0" /><stop offset="1" stopColor="#8fd8ef" /></linearGradient>
      </defs>
      <path d={`M-20,-80 L${ys.map((y, i) => `${(edge[i] + 40 + 50 * fill).toFixed(1)},${y + 20}`).join(" L")} L-20,${ys[ys.length - 1]} Z`} fill="#06587f" opacity={0.25 + 0.2 * fill} />
      <path d={`M-20,-80 L${pts.join(" L")} L-20,${ys[ys.length - 1]} Z`} fill={night ? "url(#waveN)" : "url(#waveC)"} />
      <path d={`M${ys.map((y, i) => `${(edge[i] - 60 - 170 * fill).toFixed(1)},${y}`).join(" L")} L${pts.slice().reverse().join(" L")} Z`} fill={night ? "url(#faceN)" : "url(#faceC)"} />
      {Array.from({ length: 5 }, (_, k) => {
        const x = W * (0.25 + k * 0.15);
        return <path key={k} d={ys.filter((_, i) => i % 2 === 0).map((y, i) => `${i ? "L" : "M"}${(x + 10 * Math.sin((y - sc) / 90 + k)).toFixed(1)},${y}`).join(" ")} stroke="#bff6f8" strokeWidth={5} fill="none" opacity={0.25} strokeDasharray="60 50" strokeDashoffset={sc % 110} />;
      })}
      <path d={`M${pts.join(" L")} L${lip.slice().reverse().join(" L")} Z`} fill="#c9fbfa" opacity={0.6} />
      <polyline points={lip.join(" ")} fill="none" stroke={night ? "#d8f6ff" : "#ffffff"} strokeWidth={14 + 30 * fill} strokeLinejoin="round" />
      {ys.map((y, i) => <circle key={i} cx={edge[i] + 14 + 70 * fill + Math.sin(f / 5 + i) * 5} cy={y + 6} r={(8 + 20 * fill) * (0.65 + 0.35 * Math.abs(Math.sin(i * 1.7)))} fill="#ffffff" />)}
    </g>
  );
};

// ── 獨木舟＋章魚（俯視，船頭朝下＝往下滑；章魚面對鏡頭划雙槳）──
export const CanoeRider: React.FC<{ fill: number; phase: string; f: number; still?: boolean }> = ({ fill, phase, f, still = false }) => {
  const calm = phase === "out";
  const stroke = still ? 0 : Math.sin(f / 9) * 22; // 停的時候槳放平不划
  return (
    <g>
      {/* 船尾（上方）的 V 字浪痕＋吐氣泡泡往後（上）飄 */}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 24},-260 Q${s * 70},-400 ${s * 150},-580`} stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.65} />)}
      {calm && Array.from({ length: 8 }, (_, i) => {
        const p = (f / 36 + i / 8) % 1, side = i % 2 ? 1 : -1, r = 10 + 26 * Math.min(1, p * 2);
        const bx = side * (40 + p * 140) + Math.sin(f / 9 + i) * 14, by = -60 - p * 420;
        return <g key={i} opacity={p < 0.1 ? p * 10 : 1 - Math.max(0, p - 0.8) * 5}>
          <circle cx={bx} cy={by} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={5} /><circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill="#fff" />
        </g>;
      })}
      <ellipse cx={14} cy={20} rx={95} ry={300} fill="#05496b" opacity={0.18} />
      {/* 船身：兩頭尖，船頭在下 */}
      <path d="M0,-280 C70,-200 84,160 0,300 C-84,160 -70,-200 0,-280 Z" fill="#f4a259" stroke={INK} strokeWidth={8} />
      <path d="M0,-240 C52,-170 62,140 0,256 C-62,140 -52,-170 0,-240 Z" fill="#ffd6a0" />
      {[-150, -60, 60, 150].map((y) => <path key={y} d={`M${-46 + Math.abs(y) * 0.12},${y} L${46 - Math.abs(y) * 0.12},${y}`} stroke="#e08a40" strokeWidth={6} opacity={0.6} />)}
      <path d="M0,300 L0,200" stroke="#ff7eb6" strokeWidth={10} strokeLinecap="round" />
      {/* 雙槳 */}
      <g transform={`translate(0,40) rotate(${stroke})`}>
        <rect x={-210} y={-7} width={420} height={14} rx={7} fill="#9a6b44" stroke={INK} strokeWidth={4} />
        {[-1, 1].map((s) => <ellipse key={s} cx={s * 215} cy={0} rx={34} ry={18} fill="#ffe27a" stroke={INK} strokeWidth={5} />)}
      </g>
      <g transform={`translate(0,-30) scale(0.4)`}><OctoV2 fill={fill} phase={phase} f={f} lively={still ? 1 : 3} /></g>
    </g>
  );
};

// 確認用：吸氣／吐氣兩格並排
export const CanoeSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const t = 3.2;
  const panels = [
    { fill: 0.95, phase: "in", label: "吸氣：左邊浪湧起，往左滑上浪收星星", big: "← 吸 2", en: "INHALE · 往左上浪" },
    { fill: 0.12, phase: "out", label: "吐氣：往右滑，吹泡泡，浪變小", big: "吐 4 →", en: "EXHALE · 往右" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const x = canoeX(p.fill);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <CanoeSea t={t} f={f} />
              <CanoeWave fill={p.fill} t={t} f={f} />
              {p.phase === "in" && [0, 1, 2].map((k) => (
                <g key={k} transform={`translate(${x - 6 - k * 6},${CANOE_Y + 360 + k * 190}) rotate(${f * 2 + k * 30})`}>
                  <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
                </g>
              ))}
              <g transform={`translate(${x},${CANOE_Y}) rotate(${p.phase === "in" ? 8 : -6})`}><CanoeRider fill={p.fill} phase={p.phase} f={f} /></g>
            </svg>
            <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
            <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #075b82", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.8 Canoe</div>
            <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
              <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
              <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {i ? "0110" : "0050"}</div>
            </div>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 44, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 4-7-8 睡前呼吸說明條（畫面下方、安全區之上，目前那一步亮起來）──
export const Guide478: React.FC<{ step: number; en?: boolean }> = ({ step, en = false }) => {
  // 用戶：呼吸標籤移到下面→再更下面（top 1560，已進入下方平台介面區 y>1480，可能被標題／頻道名蓋到，已告知用戶）
  const items = en ? [["IN", 4], ["HOLD", 7], ["OUT", 8]] : [["吸", 4], ["停", 7], ["吐", 8]];
  return (
    <div style={{ position: "absolute", left: 60, right: 160, top: 1560, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "14px 10px 18px", borderRadius: 30, background: "rgba(8,20,52,.62)" }}>
      <div style={{ fontFamily: en ? RND : '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 34, color: "#fff6d0", WebkitTextStroke: "6px #0a1a3f", paintOrder: "stroke fill" }}>{en ? "4-7-8 Sleep Breathing" : "睡前 4-7-8 呼吸法"}</div>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        {items.map(([w, n], i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ color: "#fff6d0", fontSize: 30, fontWeight: 900 }}>→</span>}
            <div style={{ padding: "8px 22px", borderRadius: 26, background: i === step ? "#ffd84a" : "rgba(255,255,255,.18)", border: "4px solid " + (i === step ? "#3b2466" : "rgba(255,255,255,.5)"), fontFamily: en ? RND : '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 34, color: i === step ? "#3b2466" : "#ffffff" }}>{w} {n}{en ? "s" : " 秒"}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

// 確認用：夜晚三格（吸／停／吐）
export const Canoe478Sheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { fill: 0.8, phase: "in", step: 0, big: "← 吸 2", en: "INHALE · 往左上浪", label: "吸 4 秒：往左滑上浪，收星星" },
    { fill: 1, phase: "ready", step: 1, big: "停 5", en: "HOLD · 停在浪上", label: "停 7 秒：停在浪上，槳放平不動" },
    { fill: 0.3, phase: "out", step: 2, big: "吐 6 →", en: "EXHALE · 往右滑", label: "吐 8 秒：往右滑，吹泡泡，浪變小" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const x = canoeX(p.fill);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <CanoeSea t={3.2} f={f} night whale={{ y: [1130, 1080, 1040][i], k: 0.55 + 0.35 * p.fill }} />
              <CanoeWave fill={p.fill} t={3.2} f={f} night />
              {p.phase === "in" && [0, 1].map((k) => (
                <g key={k} transform={`translate(${x - 8 - k * 6},${CANOE_Y + 380 + k * 190}) rotate(${f * 2 + k * 30})`}>
                  <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
                </g>
              ))}
              <g transform={`translate(${x},${CANOE_Y}) rotate(${p.phase === "in" ? 8 : p.phase === "out" ? -6 : 0})`}><CanoeRider fill={p.fill} phase={p.phase} f={p.phase === "ready" ? 0 : f} still={p.phase === "ready"} /></g>
            </svg>
            <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
            <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #0a1a3f", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.8 Night Canoe</div>
            <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
              <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
              <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {["0030", "0060", "0060"][i]}</div>
            </div>
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <Guide478 step={p.step} />
            {/* 概念圖專用：平台下方介面大約從這裡開始（影片裡不畫）*/}
            <div style={{ position: "absolute", left: 0, right: 0, top: 1480, borderTop: "5px dashed #ff4d6d" }} />
            <div style={{ position: "absolute", right: 24, top: 1490, fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 26, color: "#ff8fa3" }}>↓ 平台標題／頻道名區</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版 60 秒：開場 3 秒＋3 輪 4-7-8 ──
const C_START = 3, C_IN = 4, C_HOLD = 7, C_OUT = 8, C_N = 3, C_CYC = C_IN + C_HOLD + C_OUT;
export const C478_DUR_S = C_START + C_N * C_CYC;
export const C478_DUR = Math.round(C478_DUR_S * 30);
const V = 260, HOLD_DRIFT = 0.15; // 停的時候幾乎不往前（只剩很慢的漂）
const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
const phaseAt = (t: number) => {
  if (t < C_START) return { seg: -1, k: t / C_START, fill: 0, n: 0 };
  const u = Math.min(t - C_START, C_N * C_CYC - 0.001), n = Math.floor(u / C_CYC), r = u - n * C_CYC;
  if (r < C_IN) return { seg: 0, k: r / C_IN, fill: ease(r / C_IN), n };
  if (r < C_IN + C_HOLD) return { seg: 1, k: (r - C_IN) / C_HOLD, fill: 1, n };
  return { seg: 2, k: (r - C_IN - C_HOLD) / C_OUT, fill: 1 - ease((r - C_IN - C_HOLD) / C_OUT), n };
};
// 往前滑的距離（停的時候慢下來）
const scrollAt = (t: number) => {
  if (t <= C_START) return t * V;
  const u = t - C_START, per = (C_IN + C_HOLD * HOLD_DRIFT + C_OUT) * V, n = Math.floor(u / C_CYC), r = u - n * C_CYC;
  const part = r < C_IN ? r : r < C_IN + C_HOLD ? C_IN + (r - C_IN) * HOLD_DRIFT : C_IN + C_HOLD * HOLD_DRIFT + (r - C_IN - C_HOLD);
  return C_START * V + n * per + part * V;
};
const SEG_START = (n: number, seg: number) => C_START + n * C_CYC + [0, C_IN, C_IN + C_HOLD][seg];
const EN_LINES: [string, number][] = [["Breathe in for four.", 1.21], ["Hold for seven. Stay still.", 2.65], ["Breathe out for eight, slowly.", 2.56],
  ["Breathe in.", 0.71], ["Hold.", 0.46], ["And breathe out, all the way.", 1.92], ["Last one. Breathe in.", 2.03], ["Hold gently.", 1.06], ["Long, slow breath out.", 1.85]];
const FLY = Array.from({ length: C_N }, (_, n) => [0.3, 0.55, 0.8].map((k) => C_START + n * C_CYC + k * C_IN)).flat();

export const Canoe478: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ph = phaseAt(t), ready = ph.seg < 0, hold = ph.seg === 1;
  const sc = scrollAt(t);
  const x = canoeX(ph.fill);
  const holdF = Math.round(SEG_START(ph.n, 1) * 30);
  const af = hold ? holdF : f; // 停的時候章魚和槳完全不動
  const segLen = [C_IN, C_HOLD, C_OUT][Math.max(0, ph.seg)];
  const remain = Math.ceil(segLen - ph.k * segLen - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, C_START - 0.2, C_START + 0.2], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(t, [C478_DUR_S - 4, C478_DUR_S - 3.4, C478_DUR_S - 0.4, C478_DUR_S], [0, 1, 1, 0], clamp);
  const score = FLY.filter((c) => c <= t).length * 10 + Array.from({ length: C_N }, (_, n) => C_START + (n + 1) * C_CYC).filter((c) => c <= t + 0.01).length * 50;
  const tilt = ph.seg === 0 ? 8 * Math.sin(Math.PI * ph.k) : ph.seg === 2 ? -6 * Math.sin(Math.PI * ph.k) : 0;
  const lineIdx = ph.n * 3 + Math.max(0, ph.seg);
  const bigZh = ["← 吸", "停", "吐"][Math.max(0, ph.seg)], bigEn = ["← IN", "HOLD", "OUT"][Math.max(0, ph.seg)];
  const subZh = ["INHALE · 往左上浪", "HOLD · 停在浪上", "EXHALE · 往右滑"][Math.max(0, ph.seg)];
  return (
    <AbsoluteFill style={{ background: "#0a1a3f" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <CanoeSea t={t} f={f} night sc0={sc} whale={{ y: 1230 - 420 * (t / C478_DUR_S), k: 0.55 + 0.35 * ph.fill }} />
        <CanoeWave fill={ph.fill} t={t} f={f} night sc0={sc} />
        {/* 星星：放在吸氣路上（隨海面往上捲），獨木舟經過就收走 */}
        {FLY.map((c, i) => {
          const y = CANOE_Y + (scrollAt(c) - sc), sx = canoeX(phaseAt(c).fill);
          const got = t >= c, pop = got ? interpolate(t - c, [0, 0.35], [1, 0], clamp) : 1;
          if (pop <= 0 || y > 1950) return null;
          return <g key={i} transform={`translate(${got ? x : sx},${y - (got ? (1 - pop) * 80 : 0)}) rotate(${f * 2 + i * 30}) scale(${got ? 1 + (1 - pop) * 0.8 : 1})`} opacity={pop}>
            <path d={star(42)} fill="#ffe27a" stroke="#c98a12" strokeWidth={4} /><path d={star(17)} fill="#fff8d8" />
          </g>;
        })}
        <g transform={`translate(${x},${CANOE_Y}) rotate(${tilt})`}><CanoeRider fill={ph.fill} phase={ready ? "ready" : ["in", "ready", "out"][ph.seg]} f={af} still={hold} /></g>
      </svg>
      <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
      <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: "5px #0a1a3f", paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.8 Night Canoe</div>
      <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
        <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
        <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>★ {String(score).padStart(4, "0")}</div>
      </div>
      {!ready && endMsg < 0.05 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? bigEn : bigZh} ${remain}${ph.seg === 2 ? " →" : ""}`}
        en={en ? (EN_LINES[lineIdx]?.[0] ?? "").toUpperCase() : subZh} />}
      {!ready && endMsg < 0.05 && <Guide478 step={ph.seg} en={en} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 64 : 72, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>4-7-8 Breathing<br />for Sleep</> : <>睡前<br />4-7-8 呼吸法</>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Three rounds.<br />Good night 🌙</> : <>三輪做完了<br />晚安 🌙</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.3} />
      <Audio src={staticFile("feelful/canoe/ocean478.wav")} volume={0.3} />
      {Array.from({ length: C_N }, (_, n) => (
        <React.Fragment key={n}>
          <Sequence from={sec(SEG_START(n, 0))} durationInFrames={sec(C_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(SEG_START(n, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          <Sequence from={sec(SEG_START(n, 2))} durationInFrames={sec(C_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
          {[0.4, 1.9, 3.3].map((d, j) => <Sequence key={"pi" + j} from={sec(SEG_START(n, 0) + d)}><Audio src={staticFile("feelful/canoe/paddle.wav")} volume={0.25} /></Sequence>)}
          {[0.6, 2.4, 4.2, 6.0].map((d, j) => <Sequence key={"po" + j} from={sec(SEG_START(n, 2) + d)}><Audio src={staticFile("feelful/canoe/paddle.wav")} volume={0.2} /></Sequence>)}
        </React.Fragment>
      ))}
      {!en && <>
        <Audio src={staticFile("feelful/canoe/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(SEG_START(0, i) + 0.15)}><Audio src={staticFile(`feelful/canoe/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(C478_DUR_S - 3.0)}><Audio src={staticFile("feelful/canoe/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/canoe/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(SEG_START(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/canoe/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(C478_DUR_S - 3.0)}><Audio src={staticFile("feelful/canoe/en/end.wav")} volume={1} /></Sequence>
      </>}
      {FLY.map((c, i) => <Sequence key={"c" + i} from={sec(c)}><Audio src={staticFile("feelful/coin.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
