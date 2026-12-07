// FeelFul《CalmQuest》LV.18 飛天章魚 Octo Launch（2026-10-20 用戶提案，參考木製投石機＋籃球架）。
//   吸 4：章魚坐在勺子裡，投擲臂慢慢往下壓（蓄力）
//   停 4：壓到底停住不動（力量條已依用戶要求拿掉）
//   吐 6：放開！章魚慢動作飛出去，穿過籃框（+2），再像降落傘飄回勺子
// 吸4停4吐6，4 輪＋開場＝59 秒。草地分四層（遠景剪影／灌木／草葉／地底石頭），10/20 用戶要細節豐富。
// CatapultSheet＝三格確認圖；CatapultRounds＝四輪家族確認圖；OctoLaunch（OctoLaunch／OctoLaunchEN）＝正式版 64.5 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { Fireworks } from "./Halloween";
import { OctoV2 } from "./OctoV2";
import { Squid } from "./Squid";
import { LOOKS } from "./FamilySheet";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";

const INK = "#3b2466";
const C = "#e8762a";
export const GROUND = 1440;
export const PIVOT = { x: 380, y: 1250 };
export const ARM = 240; // 樞軸到勺子
export const HOOP = { x: 760, y: 900 };
// ★10/20 用戶：方向相反 → 勺子在背對籃框的左邊。angle（度）：0＝水平往左，正＝往左下壓，負＝往上甩（-100＝甩過頭頂偏右）
export const cupAt = (angle: number) => { const r = (angle * Math.PI) / 180; return { x: PIVOT.x - Math.cos(r) * ARM, y: PIVOT.y + Math.sin(r) * ARM }; };
// 飛行弧線：從勺子（甩到 -100 度的位置）到籃框，k 0..1
export const flyAt = (k: number) => {
  const a = cupAt(-100), b = { x: HOOP.x, y: HOOP.y - 10 };
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - 220 * Math.sin(Math.PI * k) };
};

// ★10/20 用戶「草地畫面細節豐富些」（參考 Angry Birds 的層次，不照抄）：遠景淡藍剪影山樹 → 中景圓灌木 → 前景草葉 → 地底深藍石頭土層
export const Field: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd8ff" /><stop offset="1" stopColor="#e6f7ff" /></linearGradient>
      <linearGradient id="ctSoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4a9a" /><stop offset="1" stopColor="#1f2a66" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#ctSky)" />
    {[[200, 700], [760, 620]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f / 90 + i) * 16},${y})`}><ellipse rx={90} ry={26} fill="#fff" /><ellipse cx={-30} cy={-18} rx={50} ry={26} fill="#fff" /></g>)}
    {/* 遠景：淡藍色山和樹影剪影 */}
    <path d={`M0,${GROUND - 170} Q120,${GROUND - 300} 260,${GROUND - 210} Q380,${GROUND - 330} 560,${GROUND - 220} Q700,${GROUND - 310} 860,${GROUND - 200} Q980,${GROUND - 280} 1080,${GROUND - 210} L1080,${GROUND} L0,${GROUND} Z`} fill="#b8dcf2" />
    {[[90, 260], [330, 230], [640, 280], [950, 250]].map(([x, h], i) => (
      <g key={i} fill="#a5cfea">
        <rect x={x - 12} y={GROUND - h} width={24} height={h} />
        <ellipse cx={x} cy={GROUND - h} rx={70} ry={46} /><ellipse cx={x - 50} cy={GROUND - h + 40} rx={46} ry={30} /><ellipse cx={x + 52} cy={GROUND - h + 30} rx={44} ry={28} />
      </g>
    ))}
    {/* 中景：圓圓的灌木叢（兩層綠）*/}
    {[[40, 70], [170, 52], [500, 64], [620, 46], [980, 72]].map(([x, r], i) => (
      <g key={i}>
        <circle cx={x} cy={GROUND - r * 0.6} r={r} fill="#6cc04a" />
        <circle cx={x + r * 0.7} cy={GROUND - r * 0.4} r={r * 0.75} fill="#5fb43f" />
        <circle cx={x - r * 0.3} cy={GROUND - r * 0.9} r={r * 0.4} fill="#8ad66a" />
      </g>
    ))}
    {/* 地面：草皮＋地底深藍石頭土層 */}
    <rect y={GROUND} width={1080} height={1920 - GROUND} fill="url(#ctSoil)" />
    {Array.from({ length: 40 }, (_, i) => { const x = (i * 137) % 1080, y = GROUND + 70 + ((i * 89) % 400); return <ellipse key={i} cx={x} cy={y} rx={34 + (i % 4) * 10} ry={20 + (i % 3) * 6} fill={i % 2 ? "#2c3a86" : "#46569f"} />; })}
    <rect y={GROUND - 6} width={1080} height={46} fill="#7fd04a" />
    <path d={`M0,${GROUND + 40} ${Array.from({ length: 28 }, (_, i) => `Q${i * 40 + 20},${GROUND + 60} ${i * 40 + 40},${GROUND + 40}`).join(" ")} L1080,${GROUND - 6} L0,${GROUND - 6} Z`} fill="#6cc04a" />
    {/* 前景草葉：一叢叢尖尖的草，輕輕隨風擺 */}
    {Array.from({ length: 36 }, (_, i) => {
      const x = i * 31 + (i % 3) * 6, h = 34 + ((i * 7) % 4) * 14, sw = Math.sin(f / 18 + i * 0.7) * 6;
      return <path key={i} d={`M${x - 8},${GROUND + 4} Q${x - 4 + sw},${GROUND - h * 0.5} ${x + sw * 1.4},${GROUND - h} Q${x + 4 + sw},${GROUND - h * 0.5} ${x + 8},${GROUND + 4} Z`} fill={i % 2 ? "#4fae35" : "#8ad66a"} />;
    })}
    {/* 小花點綴 */}
    {[[150, 0], [460, 1], [700, 2], [1010, 0]].map(([x, c], i) => <g key={i} transform={`translate(${x},${GROUND - 20})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos(k * 1.26) * 7} cy={Math.sin(k * 1.26) * 7} r={6} fill={["#fff", "#ffe27a", "#ffb3d1"][c]} />)}<circle r={5} fill="#ffb347" /></g>)}
    {/* 球場地板（木頭）*/}
    <path d={`M600,${GROUND - 4} L1080,${GROUND - 4} L1080,${GROUND + 34} L560,${GROUND + 34} Z`} fill="#e9b47a" stroke="#b98450" strokeWidth={4} />
    <path d={`M720,${GROUND + 34} Q840,${GROUND - 4} 980,${GROUND + 34}`} stroke="#fff" strokeWidth={5} fill="none" />
  </g>
);

// 籃球架（側面：底座、柱子、籃板、籃框、網子）；swish＝進球網子晃動
export const Hoop: React.FC<{ swish?: number }> = ({ swish = 0 }) => (
  <g>
    <path d={`M${HOOP.x + 40},${GROUND + 40} L${HOOP.x + 220},${GROUND + 40} A120,40 0 0 0 ${HOOP.x + 40},${GROUND + 40} Z`} fill="#f2ede4" stroke={INK} strokeWidth={5} />
    <rect x={HOOP.x + 116} y={HOOP.y - 120} width={20} height={GROUND + 40 - HOOP.y + 120} fill="#e6e1d8" stroke={INK} strokeWidth={5} />
    <rect x={HOOP.x + 70} y={HOOP.y - 220} width={30} height={240} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={HOOP.x + 76} y={HOOP.y - 140} width={18} height={80} fill="none" stroke="#e0453a" strokeWidth={5} />
    <path d={`M${HOOP.x + 70},${HOOP.y - 40} L${HOOP.x + 116},${HOOP.y - 40}`} stroke={INK} strokeWidth={6} />
    {/* 網子 */}
    <path d={`M${HOOP.x - 60},${HOOP.y} L${HOOP.x - 40 + swish * 8},${HOOP.y + 90} L${HOOP.x + 40 + swish * 8},${HOOP.y + 90} L${HOOP.x + 60},${HOOP.y} Z`} fill="none" stroke="#fff" strokeWidth={4} />
    {[-30, 0, 30].map((d, i) => <path key={i} d={`M${HOOP.x + d * 1.6},${HOOP.y} L${HOOP.x + d + swish * 8},${HOOP.y + 90}`} stroke="#fff" strokeWidth={3} />)}
    <ellipse cx={HOOP.x} cy={HOOP.y} rx={64} ry={14} fill="none" stroke="#e8762a" strokeWidth={9} />
  </g>
);

// 投石機：A 字底座＋投擲臂（angle 度）＋勺子
export const Catapult: React.FC<{ angle: number; children?: React.ReactNode }> = ({ angle, children }) => {
  const r = (angle * Math.PI) / 180, back = { x: PIVOT.x + Math.cos(r) * 110, y: PIVOT.y - Math.sin(r) * 110 }, cup = cupAt(angle);
  return (
    <g>
      <path d={`M${PIVOT.x - 150},${GROUND} L${PIVOT.x},${PIVOT.y} L${PIVOT.x + 150},${GROUND} Z`} fill="#e3c08a" stroke="#8a5a32" strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${PIVOT.x - 60},${GROUND - 40} L${PIVOT.x},${PIVOT.y + 90} L${PIVOT.x + 60},${GROUND - 40} Z`} fill="#bfe4ff" stroke="#8a5a32" strokeWidth={6} strokeLinejoin="round" />
      <rect x={PIVOT.x - 190} y={GROUND - 20} width={380} height={24} rx={8} fill="#c9a06a" stroke="#8a5a32" strokeWidth={6} />
      <line x1={back.x} y1={back.y} x2={cup.x} y2={cup.y} stroke="#c9a06a" strokeWidth={30} strokeLinecap="round" />
      <line x1={back.x} y1={back.y} x2={cup.x} y2={cup.y} stroke="#8a5a32" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      <circle cx={PIVOT.x} cy={PIVOT.y} r={18} fill="#8a5a32" />
      <g transform={`translate(${cup.x},${cup.y}) rotate(${-angle})`}>
        <path d="M-56,0 Q-56,40 0,44 Q56,40 56,0 Z" fill="#e8762a" stroke="#8a3f12" strokeWidth={6} />
      </g>
      {children}
    </g>
  );
};

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.18 Octo Launch</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>🏀 {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// 力量條（蓄力 0..1）
const Power: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`translate(${PIVOT.x + 190},${PIVOT.y - 260})`}>
    <rect x={0} y={0} width={40} height={220} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={6} y={6 + 208 * (1 - k)} width={28} height={208 * k} rx={10} fill={k >= 1 ? "#ff5a4a" : "#ffb347"} />
    <text x={20} y={250} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={22} fill={INK}>POWER</text>
  </g>
);

const Octo: React.FC<{ f: number; fill: number; phase: string; s?: number; rot?: number }> = ({ f, fill, phase, s = 0.3, rot = 0 }) => (
  <g transform={`rotate(${rot}) translate(0,-60) scale(${s})`}><OctoV2 fill={fill} phase={phase} f={f} lively={phase === "ready" ? 1 : 2.4} /></g>
);

// ── 確認圖：三格 吸（往下壓蓄力）／停（壓到底不動）／吐（飛出去穿過籃框）──
export const CatapultSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const panels = [
    { mode: "in", angle: 18, power: 0.6, big: "吸 2", en: "INHALE · 往下壓", label: "吸 4 秒：勺子慢慢往下壓，蓄力", score: 0 },
    { mode: "hold", angle: 32, power: 1, big: "停 3", en: "HOLD · 停住不動", label: "停 4 秒：壓到底停住不動", score: 0 },
    { mode: "out", angle: -100, power: 0, big: "吐 4", en: "EXHALE · 飛出去", label: "吐 6 秒：放開！飛過籃框，再飄回來", score: 2 },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const ff = p.mode === "hold" ? 40 : f;
        const cup = cupAt(p.angle);
        const fly = flyAt(0.6);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <Field f={ff} />
              <Hoop swish={p.mode === "out" ? 1 : 0} />
              {p.mode === "out" && <path d={"M" + Array.from({ length: 31 }, (_, k) => { const q = flyAt(k / 30); return `${q.x.toFixed(0)},${q.y.toFixed(0)}`; }).join(" L")} stroke="#fff" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" fill="none" />}
              <Catapult angle={p.angle}>
                {p.mode !== "out" && <g transform={`translate(${cup.x},${cup.y + 6})`}><Octo f={ff} fill={p.mode === "in" ? 0.7 : 1} phase={p.mode === "in" ? "in" : "ready"} /></g>}
              </Catapult>
              {/* 10/20 用戶：POWER 力量條不要（Power 元件保留不用）*/}
              {p.mode === "out" && <>
                <g transform={`translate(${fly.x},${fly.y})`}>
                  {[0, 1, 2].map((k) => <path key={k} d={`M${-70 - k * 10},${-40 + k * 26} l-60,${10 + k * 4}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
                  <Octo f={ff} fill={0.4} phase="out" rot={20} />
                </g>
                <text x={HOOP.x - 200} y={HOOP.y + 200} fontFamily={RND} fontWeight={900} fontSize={56} fill="#ff5a4a" stroke="#fff" strokeWidth={10} paintOrder="stroke">SWISH +2</text>
              </>}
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

// ── 10/20 用戶：4 輪，章魚家族一人玩一次（章魚→花枝→軟絲→小卷）──
export const CREW = [
  { id: "octo", zh: "章魚", en: "Octopus" },
  { id: "cuttle", zh: "花枝", en: "Cuttlefish" },
  { id: "reef", zh: "軟絲", en: "Reef Squid" },
  { id: "mini", zh: "小卷", en: "Baby Squid" },
] as const;
// 家族成員（腳底在原點）；open＝張眼
export const Member: React.FC<{ id: (typeof CREW)[number]["id"]; f: number; fill: number; phase: string; s?: number; rot?: number }> = ({ id, f, fill, phase, s = 0.3, rot = 0 }) => (
  <g transform={`rotate(${rot}) translate(0,-60) scale(${s})`}>
    {id === "octo" && <OctoV2 fill={fill} phase={phase} f={f} lively={phase === "ready" ? 1 : 2.4} />}
    {id === "cuttle" && <g transform="translate(0,-60)"><Squid boy fill={fill} phase={phase} f={f} lively={2} look={LOOKS.squid} /></g>}
    {id === "reef" && <g transform="translate(0,-40)"><Squid kind="reef" boy fill={fill} phase={phase} f={f} lively={2} look={LOOKS.reef} /></g>}
    {id === "mini" && <g transform="translate(0,-60)"><Squid kind="mini" boy fill={fill} phase={phase} f={f} lively={2} look={LOOKS.mini} /></g>}
  </g>
);

// 四格：每格一輪「飛出去」的瞬間；左邊排隊的是還沒輪到的，籃框旁是飛完的
export const CatapultRounds: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const fly = flyAt(0.7);
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {CREW.map((m, i) => {
        const waiting = CREW.slice(i + 1), done = CREW.slice(0, i);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <Field f={f} />
              <Hoop swish={1} />
              <path d={"M" + Array.from({ length: 31 }, (_, k) => { const q = flyAt(k / 30); return `${q.x.toFixed(0)},${q.y.toFixed(0)}`; }).join(" L")} stroke="#fff" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" fill="none" />
              <Catapult angle={-100} />
              {/* 排隊等的（投石機右邊草地上，小一點）*/}
              {waiting.map((w, k) => <g key={w.id} transform={`translate(${610 + k * 72},${GROUND + 6})`}><Member id={w.id} f={f + k * 9} fill={0.5} phase="ready" s={0.17} /></g>)}
              {/* 飛完的（籃框下，開心跳）*/}
              {done.map((d, k) => <g key={d.id} transform={`translate(${880 - k * 70},${GROUND + 6 - Math.abs(Math.sin(f / 6 + k)) * 16})`}><Member id={d.id} f={f + k * 7} fill={0.6} phase="ready" s={0.17} /></g>)}
              <g transform={`translate(${fly.x},${fly.y})`}>
                {[0, 1, 2].map((k) => <path key={k} d={`M${-70 - k * 10},${-40 + k * 26} l-60,${10 + k * 4}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
                <g transform="translate(0,40)"><Member id={m.id} f={f} fill={0.4} phase="out" rot={20} s={m.id === "octo" ? 0.28 : 0.24} /></g>
              </g>
              <text x={HOOP.x - 200} y={HOOP.y + 200} fontFamily={RND} fontWeight={900} fontSize={56} fill="#ff5a4a" stroke="#fff" strokeWidth={10} paintOrder="stroke">SWISH +2</text>
            </svg>
            <Hud score={(i + 1) * 2} />
            <BigText zh={`第 ${i + 1} 輪`} en={`ROUND ${i + 1} · ${m.en.toUpperCase()}`} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>第 {i + 1} 輪：{m.zh}飛出去</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（64.5 秒）：開場 4.5＋4 輪（章魚→花枝→軟絲→小卷；吸 4 壓下／停 4 凍結／吐 6 飛出去）＋結尾 4 ──
// 吐：0.35 秒甩上去 → 0.3～3.0 秒慢動作飛到籃框（+2）→ 3.0～4.2 秒穿過籃框落到籃框下 → 投擲臂 4.0～4.8 秒回正 → 下一位 4.6～5.8 秒跳進勺子。
export const C_IN = 4, C_HOLD = 4, C_OUT = 6, C_START = 4.5, C_N = 4, C_END = 4;
export const C_CYC = C_IN + C_HOLD + C_OUT;
export const C_DUR_S = C_START + C_N * C_CYC + C_END;
export const C_DUR = Math.round(C_DUR_S * 30);
const CSEG = (n: number, s: number) => C_START + n * C_CYC + [0, C_IN, C_IN + C_HOLD][s];
const PRESS = 32; // 壓到底的角度
const SNAP = 0.35, FLY0 = 0.3, FLY1 = 3.0, DROP1 = 4.2, BACK0 = 4.0, BACK1 = 4.8, HOP0 = 4.6, HOP = 1.2;
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const queueX = (slot: number) => 610 + slot * 72;
const doneX = (j: number) => 880 - j * 70;
const CUP_S = (id: string) => (id === "octo" ? 0.3 : 0.26);
const EN_LINES = ["Breathe in. Press down.", "Hold. Stay still.", "Breathe out. Fly!", "Cuttlefish's turn. Breathe in.", "Hold.", "Breathe out. Swish!",
  "Third one. Breathe in.", "Hold gently.", "Breathe out, slowly.", "Last one. Baby squid. Breathe in.", "Hold.", "Breathe out, all the way."];

export const OctoLaunch: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < C_START;
  const playEnd = C_START + C_N * C_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(C_N - 1, Math.floor((t - C_START) / C_CYC));
  const w = ready ? 0 : t - CSEG(n, 0);
  const seg = ready ? -1 : done ? 3 : w < C_IN ? 0 : w < C_IN + C_HOLD ? 1 : 2;
  const hold = seg === 1;
  const af = hold ? Math.round(CSEG(n, 1) * 30) : f;
  const wo = w - C_IN - C_HOLD, te = t - playEnd;
  // 投擲臂角度
  const angle = seg === 0 ? PRESS * easeIO(w / C_IN) : seg === 1 ? PRESS
    : seg === 2 ? (wo < SNAP ? PRESS + (-100 - PRESS) * (1 - Math.pow(1 - wo / SNAP, 2)) : wo < BACK0 ? -100 : -100 * (1 - easeIO((wo - BACK0) / (BACK1 - BACK0)))) : 0;
  const fill = seg === 0 ? easeIO(w / C_IN) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO(wo / C_OUT) : 0.4;
  const hopStart = (j: number) => CSEG(j - 1, 2) + HOP0;
  const launch = (j: number) => CSEG(j, 2);
  // 每位成員現在在哪裡
  const member = (j: number) => {
    const id = CREW[j].id;
    const L = launch(j);
    if (t >= L) {
      const u = t - L;
      if (u < FLY0) { const c = cupAt(angle); return { x: c.x, y: c.y + 6, s: CUP_S(id), rot: 0, phase: "out", fill, back: false }; }
      if (u < FLY1) { const q = flyAt(easeIO((u - FLY0) / (FLY1 - FLY0)) * 0.98 + 0.02 * ((u - FLY0) / (FLY1 - FLY0))); return { x: q.x, y: q.y + 40, s: id === "octo" ? 0.28 : 0.24, rot: 20, phase: "out", fill: Math.max(0, fill), back: false, trail: true }; }
      if (u < DROP1) { const k = (u - FLY1) / (DROP1 - FLY1), kk = k * k; return { x: HOOP.x + (doneX(j) - HOOP.x) * k, y: HOOP.y + 30 + (GROUND + 6 - HOOP.y - 30) * kk, s: (id === "octo" ? 0.28 : 0.24) + (0.17 - (id === "octo" ? 0.28 : 0.24)) * k, rot: 20 * (1 - k), phase: "ready", fill: 0.4, back: false }; }
      return { x: doneX(j), y: GROUND + 6 - Math.abs(Math.sin(af / 6 + j)) * (done ? 26 : 16), s: 0.17, rot: 0, phase: "ready", fill: 0.6, back: true };
    }
    const inCup = j === 0 || t >= hopStart(j) + HOP;
    if (inCup) { const c = cupAt(angle); return { x: c.x, y: c.y + 6, s: CUP_S(id), rot: 0, phase: seg === 0 && n === j ? "in" : "ready", fill: n === j && seg >= 0 ? fill : 0.4, back: false }; }
    if (t >= hopStart(j)) {
      const k = easeIO((t - hopStart(j)) / HOP), a = { x: queueX(0), y: GROUND + 6 }, c = cupAt(0), b = { x: c.x, y: c.y + 6 };
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - 200 * Math.sin(Math.PI * k), s: 0.17 + (CUP_S(id) - 0.17) * k, rot: 0, phase: "ready", fill: 0.5, back: false };
    }
    let slot = j - 1;
    for (let i = 1; i < j; i++) slot -= easeIO((t - hopStart(i)) / HOP);
    return { x: queueX(slot), y: GROUND + 6, s: 0.17, rot: 0, phase: "ready", fill: 0.5, back: false };
  };
  const score = Array.from({ length: C_N }, (_, j) => launch(j) + FLY1).filter((a) => t >= a).length * 2;
  const swishK = Array.from({ length: C_N }, (_, j) => t - (launch(j) + FLY1)).filter((u) => u >= 0 && u < 1.4);
  const swish = swishK.length ? Math.sin(swishK[0] * 12) * Math.exp(-swishK[0] * 2) : 0;
  const remain = seg === 0 ? Math.ceil(C_IN - w - 0.001) : seg === 1 ? Math.ceil(C_IN + C_HOLD - w - 0.001) : Math.ceil(C_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, C_START - 0.3, C_START + 0.1], [0, 1, 1, 0], clamp);
  const endMsg = interpolate(te, [0.4, 0.9, C_END - 0.4, C_END], [0, 1, 1, 0], clamp);
  const sgi = Math.max(0, Math.min(2, seg));
  const who = CREW[n];
  const lineIdx = n * 3 + sgi;
  const showSwish = swishK.length > 0;
  const members = CREW.map((_, j) => ({ j, ...member(j) }));
  const inCupIdx = members.filter((m) => !m.back && Math.abs(m.y - (cupAt(angle).y + 6)) < 1 && Math.abs(m.x - cupAt(angle).x) < 1).map((m) => m.j);
  const draw = (m: (typeof members)[number]) => (
    <g key={m.j} transform={`translate(${m.x},${m.y})`}>
      {m.trail && [0, 1, 2].map((k) => <path key={k} d={`M${-70 - k * 10},${-40 + k * 26} l-60,${10 + k * 4}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
      <Member id={CREW[m.j].id} f={af + m.j * 9} fill={m.fill} phase={m.phase} rot={m.rot} s={m.s} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#8fd8ff" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Field f={af} />
        <Hoop swish={swish} />
        {members.filter((m) => !inCupIdx.includes(m.j)).map(draw)}
        <Catapult angle={angle}>{members.filter((m) => inCupIdx.includes(m.j)).map(draw)}</Catapult>
        {showSwish && <text x={HOOP.x - 200} y={HOOP.y + 200} fontFamily={RND} fontWeight={900} fontSize={56} fill="#ff5a4a" stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={Math.min(1, (1.4 - swishK[0]) / 0.3)}>SWISH +2</text>}
        {done && <Fireworks t={te} />}
      </svg>
      <Hud score={score} />
      {seg >= 0 && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? ["IN", "HOLD", "OUT"][sgi] : ["吸", "停", "吐"][sgi]} ${remain}`}
        en={en ? EN_LINES[lineIdx].toUpperCase() : [`INHALE · ${who.zh}往下壓`, "HOLD · 停住不動", `EXHALE · ${who.zh}飛出去`][sgi]} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Octo Launch<br />Family Hoops</> : <>飛天章魚<br />全家投籃</>}
        <div style={{ marginTop: 18, fontSize: en ? 36 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "In = press · Hold · Out = fly" : "吸氣壓下・停住・吐氣飛出去"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Everyone scored!<br />Great job 🏀</> : <>全家都投進了<br />好棒 🏀</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/catapult/bgm.wav")} volume={0.18} />
      {Array.from({ length: C_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(CSEG(m, 0))} durationInFrames={sec(C_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(CSEG(m, 0))} durationInFrames={sec(C_IN)}><Audio src={staticFile("feelful/catapult/creak.wav")} volume={0.08} /></Sequence>
          <Sequence from={sec(CSEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          <Sequence from={sec(CSEG(m, 2))} durationInFrames={sec(C_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(CSEG(m, 2))}><Audio src={staticFile("feelful/jelly/boing.wav")} volume={0.3} /></Sequence>
          <Sequence from={sec(CSEG(m, 2) + FLY0)}><Audio src={staticFile("feelful/runner/whoosh.wav")} volume={0.2} /></Sequence>
          <Sequence from={sec(CSEG(m, 2) + FLY1)}><Audio src={staticFile("feelful/catapult/swish.wav")} volume={0.3} /></Sequence>
          <Sequence from={sec(CSEG(m, 2) + FLY1 + 0.1)}><Audio src={staticFile("feelful/jelly/star.wav")} volume={0.2} /></Sequence>
        </React.Fragment>
      ))}
      {[0, 0.7, 1.4, 2.1].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/catapult/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(CSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/catapult/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.5)}><Audio src={staticFile("feelful/catapult/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/catapult/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(CSEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/catapult/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.5)}><Audio src={staticFile("feelful/catapult/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
