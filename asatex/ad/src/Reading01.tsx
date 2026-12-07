// FeelFul 深夜讀書 S01EP01《人生勝利組的遊戲規則》— Florence Scovel Shinn, The Game of Life (1925, 公有領域)
// 無人深夜長談：深藍夜色、暖色桌燈、窗外雨景。A＝讀書的人、B＝追問的朋友。
// 同一元件輸出 16:9（1920×1080）與 9:16（1080×1920）；所有字卡都在畫面正中間，方便剪 Shorts。
// 燈色＝判決：黃＝改寫後成立、綠＝有條件成立、暗＝危險／無法驗證。
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLOCK, LINES, MARKS, TOTAL } from "./reading01Timeline";

export const R1_FPS = 30;
export const R1_DUR = Math.ceil(TOTAL * R1_FPS);

const SANS = '"PingFang TC", "Noto Sans TC", sans-serif';
const SONG = '"Songti TC", "STSong", serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const CREAM = "#ffe7c4";
const SKY = "#bcd3ff";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fade = (t: number, a: number, b: number, f = 0.5) =>
  Math.min(interpolate(t, [a, a + f], [0, 1], c), interpolate(t, [b - f, b], [1, 0], c));
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
};

// 燈：顏色＋亮度，隨記號平滑切換
const WARM = "#ffb46a", YEL = "#ffd94a", GRN = "#6fe0a0", DIM = "#c98a52";
function lamp(t: number) {
  const k = (m: string, f = 0.8) => interpolate(t, [MARKS[m], MARKS[m] + f], [0, 1], c);
  const on = k("lampOn", 1.6);
  let col = WARM, pow = 1;
  const dimK = k("dim", 1.5) * (1 - k("vY", 0.6));
  col = mix(col, DIM, dimK); pow -= 0.45 * dimK;
  const y = k("vY", 0.6) * (1 - k("vYoff", 1.2));
  col = mix(col, YEL, y); pow += 0.15 * y;
  const g = k("vG", 0.6) * (1 - k("vGoff", 1.2));
  col = mix(col, GRN, g); pow += 0.15 * g;
  const off = k("lampOff", 3);
  pow = pow * (1 - 0.6 * off) * (1 - 0.35 * k("end", 3));
  // 燈剛亮時閃一下
  const flick = t < MARKS.lampOn + 1.8 ? 0.85 + 0.15 * Math.sin(t * 40) : 1;
  return { col, pow: Math.max(0, pow * on * flick) };
}

const Rain: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => {
  const streaks = Array.from({ length: 70 }, (_, i) => {
    const x = random("rx" + i) * w;
    const sp = 0.9 + random("rs" + i) * 0.8;
    const len = 30 + random("rl" + i) * 50;
    const y = ((random("ry" + i) * (h + 200) + t * 520 * sp) % (h + 200)) - 100;
    return <line key={i} x1={x} y1={y} x2={x - len * 0.12} y2={y + len} stroke="#9fb8e8" strokeWidth={1.4} opacity={0.18 + random("ro" + i) * 0.25} />;
  });
  // 玻璃上慢慢滑下的水珠
  const drops = Array.from({ length: 22 }, (_, i) => {
    const x = random("dx" + i) * w;
    const sp = 12 + random("ds" + i) * 30;
    const y = ((random("dy" + i) * h + t * sp) % (h + 40)) - 20;
    const r = 2.5 + random("dr" + i) * 4;
    return <ellipse key={"d" + i} cx={x} cy={y} rx={r} ry={r * 1.25} fill="#cfe0ff" opacity={0.35} />;
  });
  return <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>{streaks}{drops}</svg>;
};

// 窗外城市夜光（模糊的光點）
const Bokeh: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0, filter: "blur(10px)" }}>
    {Array.from({ length: 26 }, (_, i) => {
      const x = random("bx" + i) * w, y = h * (0.45 + random("by" + i) * 0.5);
      const r = 8 + random("br" + i) * 22;
      const tw = 0.5 + 0.5 * Math.sin(t * (0.4 + random("bt" + i)) + i);
      const col = ["#ffcf7a", "#7aa8ff", "#ff9f7a", "#a7c4ff"][i % 4];
      return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={0.12 + 0.18 * tw} />;
    })}
  </svg>
);

const Scene: React.FC<{ t: number; W: number; H: number; v: boolean; u: number }> = ({ t, W, H, v, u }) => {
  const { col, pow } = lamp(t);
  const cx = W / 2;
  const deskY = v ? H * 0.74 : H * 0.76;
  const winW = v ? W * 0.84 : 1000 * u, winH = v ? H * 0.5 : 620 * u;
  const winX = cx - winW / 2, winY = v ? H * 0.13 : 70 * u;
  const lampX = cx - (v ? 250 : 330) * u, bookX = cx + (v ? 90 : 140) * u, cupX = cx + (v ? 330 : 420) * u;
  const steam = (i: number) => {
    const p = (t * 0.25 + i * 0.33) % 1;
    return <path key={i} d={`M ${cupX + (i - 1) * 14 * u} ${deskY - 70 * u} q ${12 * u} ${-30 * u} 0 ${-60 * u} q ${-12 * u} ${-30 * u} 0 ${-60 * u}`}
      stroke="#fff" strokeWidth={3 * u} fill="none" opacity={0.18 * Math.sin(p * Math.PI)} transform={`translate(0 ${-p * 50 * u})`} strokeLinecap="round" />;
  };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#070d1f 0%,#0d1a3a 55%,#0a1430 100%)" }}>
      {/* 窗 */}
      <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, borderRadius: 18 * u, overflow: "hidden",
        background: "linear-gradient(180deg,#0b1838,#13254f 70%,#1a2c55)", boxShadow: `inset 0 0 ${80 * u}px #000a` }}>
        <Bokeh w={winW} h={winH} t={t} />
        <Rain w={winW} h={winH} t={t} />
        <div style={{ position: "absolute", left: winW / 2 - 6 * u, top: 0, width: 12 * u, height: winH, background: "#0a1226" }} />
        <div style={{ position: "absolute", top: winH * 0.55 - 6 * u, left: 0, width: winW, height: 12 * u, background: "#0a1226" }} />
      </div>
      <div style={{ position: "absolute", left: winX - 14 * u, top: winY - 14 * u, width: winW + 28 * u, height: winH + 28 * u, borderRadius: 24 * u, border: `${14 * u}px solid #0a1226` }} />
      {/* 桌燈光暈（照亮整個房間的暖光） */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${900 * u}px ${700 * u}px at ${lampX + 40 * u}px ${deskY - 40 * u}px, ${col}${Math.round(Math.min(1, 0.55 * pow) * 255).toString(16).padStart(2, "0")}, transparent 70%)`, mixBlendMode: "screen" }} />
      {/* 桌面 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: deskY, bottom: 0, background: `linear-gradient(180deg, ${mix("#2a1a12", col, 0.25 * pow)} 0%, #120b08 60%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: deskY, height: 3 * u, background: col, opacity: 0.35 * pow }} />
      {/* 檯燈 */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={col} stopOpacity={0.5 * pow} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points={`${lampX - 30 * u},${deskY - 250 * u} ${lampX + 110 * u},${deskY - 250 * u} ${lampX + 330 * u},${deskY} ${lampX - 150 * u},${deskY}`} fill="url(#beam)" />
        <line x1={lampX - 70 * u} y1={deskY} x2={lampX - 70 * u} y2={deskY - 300 * u} stroke="#1c1410" strokeWidth={10 * u} />
        <line x1={lampX - 70 * u} y1={deskY - 300 * u} x2={lampX + 10 * u} y2={deskY - 270 * u} stroke="#1c1410" strokeWidth={10 * u} />
        <path d={`M ${lampX - 40 * u} ${deskY - 250 * u} L ${lampX - 10 * u} ${deskY - 300 * u} L ${lampX + 70 * u} ${deskY - 300 * u} L ${lampX + 120 * u} ${deskY - 250 * u} Z`} fill="#2b1d14" />
        <ellipse cx={lampX + 40 * u} cy={deskY - 250 * u} rx={80 * u} ry={9 * u} fill={col} opacity={Math.min(1, pow)} />
        <ellipse cx={lampX - 70 * u} cy={deskY + 4 * u} rx={60 * u} ry={10 * u} fill="#0d0805" />
        {/* 打開的書 */}
        <g transform={`translate(${bookX} ${deskY - 6 * u})`}>
          <path d={`M 0 0 Q ${-90 * u} ${-26 * u} ${-180 * u} ${-8 * u} L ${-180 * u} ${8 * u} Q ${-90 * u} ${-8 * u} 0 ${14 * u} Z`} fill={mix("#d9c9a8", col, 0.3)} opacity={0.35 + 0.6 * pow} />
          <path d={`M 0 0 Q ${90 * u} ${-26 * u} ${180 * u} ${-8 * u} L ${180 * u} ${8 * u} Q ${90 * u} ${-8 * u} 0 ${14 * u} Z`} fill={mix("#e8dbbd", col, 0.3)} opacity={0.35 + 0.6 * pow} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={-160 * u} x2={-30 * u} y1={(-10 + i * 5) * u} y2={(-14 + i * 5) * u} stroke="#6b5a44" strokeWidth={1.5 * u} opacity={0.5 * pow} />)}
          {[0, 1, 2, 3].map((i) => <line key={"r" + i} x1={30 * u} x2={160 * u} y1={(-14 + i * 5) * u} y2={(-10 + i * 5) * u} stroke="#6b5a44" strokeWidth={1.5 * u} opacity={0.5 * pow} />)}
        </g>
        {/* 茶杯 */}
        <g>
          <rect x={cupX - 38 * u} y={deskY - 66 * u} width={76 * u} height={62 * u} rx={14 * u} fill={mix("#3a2a20", col, 0.35 * pow)} />
          <path d={`M ${cupX + 38 * u} ${deskY - 52 * u} q ${26 * u} 0 ${26 * u} ${20 * u} q 0 ${20 * u} ${-26 * u} ${20 * u}`} stroke={mix("#3a2a20", col, 0.35 * pow)} strokeWidth={8 * u} fill="none" />
          <ellipse cx={cupX} cy={deskY - 2 * u} rx={58 * u} ry={8 * u} fill="#0d0805" />
          {[0, 1, 2].map(steam)}
        </g>
      </svg>
      {/* 暗角 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, #000c 100%)" }} />
    </AbsoluteFill>
  );
};

// 所有字卡共用：置中、半透明夜色底
const Card: React.FC<{ o: number; u: number; maxW: number; children: React.ReactNode; y?: number }> = ({ o, u, maxW, children, y = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${y + (1 - o) * 14 * u}px)` }}>
    <div style={{ maxWidth: maxW, padding: `${34 * u}px ${44 * u}px`, borderRadius: 28 * u, background: "rgba(8,14,32,0.72)", border: `1px solid rgba(255,231,196,0.18)`, backdropFilter: "blur(6px)", textAlign: "center", boxShadow: `0 ${20 * u}px ${60 * u}px #0008` }}>
      {children}
    </div>
  </AbsoluteFill>
);

const Quote: React.FC<{ t: number; a: number; b: number; en: string; src: string; u: number; maxW: number; y: number }> = ({ t, a, b, en, src, u, maxW, y }) => {
  const o = fade(t, a, b, 0.7);
  if (o <= 0) return null;
  return (
    <Card o={o} u={u} maxW={maxW} y={y}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 46 * u, lineHeight: 1.4, color: CREAM }}>“{en}”</div>
      <div style={{ marginTop: 18 * u, fontFamily: SERIF, fontSize: 24 * u, letterSpacing: 3 * u, color: "#c9b79a" }}>— {src} · Florence Scovel Shinn, 1925</div>
    </Card>
  );
};

const Verdict: React.FC<{ t: number; a: number; b: number; col: string; zh: string; note: string; u: number; maxW: number; y: number }> = ({ t, a, b, col, zh, note, u, maxW, y }) => {
  const o = fade(t, a, b, 0.4);
  if (o <= 0) return null;
  return (
    <Card o={o} u={u} maxW={maxW} y={y}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 * u }}>
        <div style={{ width: 30 * u, height: 30 * u, borderRadius: "50%", background: col, boxShadow: `0 0 ${30 * u}px ${col}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52 * u, color: col }}>{zh}</div>
      </div>
      <div style={{ marginTop: 12 * u, fontFamily: SANS, fontSize: 28 * u, color: "#e9e2d6" }}>{note}</div>
    </Card>
  );
};

export const Reading01: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const v = H > W;
  const u = v ? W / 1080 : H / 1080;
  const maxW = v ? W * 0.86 : 1100 * u;
  const cardY = v ? -H * 0.1 : -40 * u; // 字卡中心（略高於正中，留位置給字幕）
  const subY = v ? H * 0.69 : H * 0.83;

  const line = LINES.find((l) => t >= l.start - 0.05 && t < l.end + 0.35);
  const clock = [...CLOCK].reverse().find(([m]) => t >= MARKS[m]);
  const clockO = interpolate(t, [MARKS.lampOn + 0.5, MARKS.lampOn + 1.5], [0, 1], c) * interpolate(t, [MARKS.end, MARKS.end + 1], [1, 0], c);

  // 呼吸圓圈：吸 4 秒放大、吐 6 秒縮小
  const bt = t - MARKS.breath;
  const inBreath = bt >= 0 && bt < 10;
  const scale = bt < 4 ? interpolate(bt, [0, 4], [0.5, 1], { ...c, easing: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x) })
    : interpolate(bt, [4, 10], [1, 0.5], { ...c, easing: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x) });
  const breathO = fade(t, MARKS.breath - 0.3, MARKS.breathEnd + 0.4, 0.6);
  // 最後「一口氣」：圓圈再脹縮一次
  const lb = t - MARKS.lastBreath;
  const lastO = fade(t, MARKS.lastBreath, MARKS.lampOff + 1.5, 0.6);
  const lastScale = interpolate(lb, [0, 1.6, 3.6], [0.5, 0.85, 0.5], c);

  const fadeOut = interpolate(t, [TOTAL - 1.2, TOTAL], [1, 0], c);

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Scene t={t} W={W} H={H} v={v} u={u} />

        {/* 凌晨時鐘 */}
        <div style={{ position: "absolute", top: v ? H * 0.055 : 34 * u, left: 0, right: 0, textAlign: "center", opacity: clockO * 0.85, fontFamily: '"SF Mono", Menlo, monospace', fontSize: 30 * u, letterSpacing: 6 * u, color: "#cdd8f2" }}>
          凌晨 {clock?.[1]}
        </div>
        {/* 直式版：固定系列標頭，切 Shorts 時每段都看得到 */}
        {v ? (
          <div style={{ position: "absolute", top: H * 0.085, left: 0, right: 0, textAlign: "center", opacity: clockO * 0.8, fontFamily: SONG, fontSize: 34 * u, color: CREAM, letterSpacing: 4 * u }}>
            深夜讀書｜人生勝利組的遊戲規則
          </div>
        ) : null}

        {/* 片名卡 */}
        {(() => {
          const o = fade(t, MARKS.title, MARKS.titleOff + 0.3, 0.8);
          return o > 0 ? (
            <Card o={o} u={u} maxW={maxW} y={cardY}>
              <div style={{ fontFamily: SANS, fontSize: 26 * u, letterSpacing: 8 * u, color: "#c9b79a" }}>FeelFul 深夜讀書 · S01EP01</div>
              <div style={{ marginTop: 16 * u, fontFamily: SONG, fontWeight: 700, fontSize: (v ? 72 : 84) * u, color: CREAM, letterSpacing: 4 * u }}>人生勝利組的遊戲規則</div>
              <div style={{ marginTop: 16 * u, fontFamily: SERIF, fontStyle: "italic", fontSize: 28 * u, color: "#d9cdb8" }}>The Game of Life and How to Play It</div>
              <div style={{ marginTop: 6 * u, fontFamily: SERIF, fontSize: 22 * u, color: "#a99c86", letterSpacing: 2 * u }}>Florence Scovel Shinn · 1925</div>
            </Card>
          ) : null;
        })()}

        <Quote t={t} a={MARKS.q1} b={MARKS.q1off + 0.5} en="Most people consider life a battle, but it is not a battle, it is a game." src="The Game" u={u} maxW={maxW} y={cardY} />
        <Quote t={t} a={MARKS.q2} b={MARKS.q2off + 0.3} en="The Game of Life is a game of boomerangs." src="The Law of Karma" u={u} maxW={maxW} y={cardY} />
        <Quote t={t} a={MARKS.q3} b={MARKS.q3off + 0.5} en="Nothing on earth can resist an absolutely nonresistant person." src="The Law of Nonresistance" u={u} maxW={maxW} y={cardY} />

        <Verdict t={t} a={MARKS.vY} b={MARKS.vYoff + 0.2} col={YEL} zh="改寫後成立" note="不是「說了就會發生」，是「說的話會先改變你」" u={u} maxW={maxW} y={cardY} />
        <Verdict t={t} a={MARKS.vG} b={MARKS.vGoff + 0.2} col={GRN} zh="有條件成立" note="不抵抗＝先不在腦中開戰，不是不吭聲" u={u} maxW={maxW} y={cardY} />

        {/* 半夜的手機訊息 */}
        {(() => {
          const o = fade(t, MARKS.phone, MARKS.phoneOff + 0.4, 0.6);
          if (o <= 0) return null;
          const buzz = t - MARKS.phone < 1 ? Math.sin((t - MARKS.phone) * 70) * 4 * u : 0;
          return (
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translate(${buzz}px, ${cardY}px)` }}>
              <div style={{ width: 420 * u, height: 520 * u, borderRadius: 48 * u, background: "#0c1222", border: `${6 * u}px solid #1d2742`, boxShadow: `0 0 ${120 * u}px #6f9dff55`, padding: 26 * u, boxSizing: "border-box" }}>
                <div style={{ textAlign: "center", fontFamily: SANS, color: "#dfe7ff", fontSize: 64 * u, fontWeight: 200, marginTop: 30 * u }}>23:48</div>
                <div style={{ marginTop: 40 * u, background: "rgba(255,255,255,0.12)", borderRadius: 22 * u, padding: 20 * u }}>
                  <div style={{ fontFamily: SANS, fontSize: 20 * u, color: "#9fb0d6" }}>主管 · 現在</div>
                  <div style={{ marginTop: 8 * u, fontFamily: SANS, fontSize: 30 * u, color: "#fff", lineHeight: 1.4 }}>明天來我辦公室一下。</div>
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}

        {/* 呼吸法說明（共用規則：先講呼吸順序） */}
        {(() => {
          const o = fade(t, MARKS.chip, MARKS.chipOff + 0.4, 0.5);
          return o > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: v ? H * 0.2 : 150 * u, display: "flex", justifyContent: "center", opacity: o }}>
              <div style={{ padding: `${12 * u}px ${30 * u}px`, borderRadius: 99, background: "rgba(8,14,32,0.75)", border: `1px solid ${CREAM}55`, fontFamily: SANS, fontWeight: 700, fontSize: 34 * u, color: CREAM, letterSpacing: 2 * u }}>
                吸 4 · 吐 6 · 做 3 次
              </div>
            </div>
          ) : null;
        })()}

        {/* 呼吸圓圈 */}
        {breathO > 0 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: breathO, transform: `translateY(${cardY}px)` }}>
            <div style={{ width: 420 * u, height: 420 * u, borderRadius: "50%", transform: `scale(${inBreath ? scale : 0.5})`, background: `radial-gradient(circle, ${CREAM}55, ${WARM}22 60%, transparent 72%)`, border: `${3 * u}px solid ${CREAM}aa`, boxShadow: `0 0 ${80 * u}px ${WARM}66` }} />
            <div style={{ position: "absolute", textAlign: "center", fontFamily: SANS, color: "#fff" }}>
              <div style={{ fontSize: 56 * u, fontWeight: 800 }}>{bt < 4 ? "吸氣" : "吐氣"}</div>
              <div style={{ fontSize: 96 * u, fontWeight: 200, lineHeight: 1.1 }}>{bt < 4 ? Math.max(1, Math.ceil(4 - bt)) : Math.max(1, Math.ceil(10 - bt))}</div>
              <div style={{ fontFamily: SERIF, fontSize: 24 * u, letterSpacing: 6 * u, color: "#d9cdb8" }}>{bt < 4 ? "INHALE" : "EXHALE"}</div>
            </div>
          </AbsoluteFill>
        ) : null}
        {lastO > 0 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lastO * 0.8, transform: `translateY(${cardY}px)` }}>
            <div style={{ width: 420 * u, height: 420 * u, borderRadius: "50%", transform: `scale(${lastScale})`, background: `radial-gradient(circle, ${CREAM}44, transparent 70%)`, border: `${2 * u}px solid ${CREAM}88` }} />
          </AbsoluteFill>
        ) : null}

        {/* 帶走的行動卡 */}
        {(() => {
          const o = fade(t, MARKS.action, MARKS.actionOff + 0.5, 0.6);
          if (o <= 0) return null;
          const rows: [string, string][] = [["條件", "腦中開始預演衝突時"], ["動作", "吸 4 秒 · 吐 6 秒 × 3 次"], ["觀察", "開口第一句話的語氣"], ["期限", "一週，記下來"]];
          return (
            <Card o={o} u={u} maxW={maxW} y={cardY}>
              <div style={{ fontFamily: SANS, fontSize: 26 * u, letterSpacing: 6 * u, color: "#c9b79a", marginBottom: 18 * u }}>今晚帶走一個測試</div>
              {rows.map(([k, val], i) => (
                <div key={k} style={{ display: "flex", gap: 22 * u, alignItems: "baseline", justifyContent: "flex-start", textAlign: "left", padding: `${8 * u}px 0`, opacity: interpolate(t, [MARKS.action + 0.3 + i * 0.5, MARKS.action + 0.8 + i * 0.5], [0, 1], c) }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 * u, color: GRN, minWidth: 70 * u }}>{k}</div>
                  <div style={{ fontFamily: SANS, fontSize: 38 * u, color: "#fff" }}>{val}</div>
                </div>
              ))}
            </Card>
          );
        })()}

        {/* 片尾 */}
        {(() => {
          const o = interpolate(t, [MARKS.end, MARKS.end + 1.2], [0, 1], c);
          return o > 0 ? (
            <Card o={o} u={u} maxW={maxW} y={cardY}>
              <div style={{ fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 64 * u, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent" }}>FeelFul</div>
              <div style={{ marginTop: 10 * u, fontFamily: SONG, fontWeight: 700, fontSize: 60 * u, color: CREAM, letterSpacing: 6 * u }}>多呼吸一口氣。</div>
              <div style={{ marginTop: 18 * u, fontFamily: SANS, fontSize: 24 * u, color: "#a99c86", letterSpacing: 3 * u }}>一個問題，一本書，一次重新理解生活的機會。</div>
            </Card>
          ) : null;
        })()}

        {/* 字幕：A 暖白、B 淡藍，置中 */}
        {line ? (() => {
          const o = Math.min(interpolate(t, [line.start - 0.05, line.start + 0.2], [0, 1], c), interpolate(t, [line.end + 0.1, line.end + 0.35], [1, 0], c));
          const colr = line.spk === "A" ? CREAM : SKY;
          return (
            <div style={{ position: "absolute", left: 0, right: 0, top: subY, display: "flex", justifyContent: "center", opacity: o, transform: "translateY(-50%)" }}>
              <div style={{ maxWidth: v ? W * 0.86 : 1300 * u, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: (v ? 44 : 42) * u, lineHeight: 1.5, color: colr, textShadow: `0 ${2 * u}px ${10 * u}px #000, 0 0 ${24 * u}px #000c` }}>
                <span style={{ display: "inline-block", width: 14 * u, height: 14 * u, borderRadius: "50%", background: colr, marginRight: 14 * u, verticalAlign: "middle", opacity: 0.8 }} />
                {line.text}
              </div>
            </div>
          );
        })() : null}
      </AbsoluteFill>

      {/* 聲音 */}
      <Audio src={staticFile("feelful/rain/rain.wav")} loop volume={(f) => 0.32 * interpolate(f / fps, [0, 2, TOTAL - 3, TOTAL], [0, 1, 1, 0], c)} />
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => 0.07 * interpolate(f / fps, [0, 4, TOTAL - 3, TOTAL], [0, 1, 1, 0], c)} />
      <Sequence from={Math.round(MARKS.phone * fps)}><Audio src={staticFile("feelful/ring.wav")} volume={0.25} /></Sequence>
      <Sequence from={Math.round(MARKS.breath * fps)} durationInFrames={Math.round(4 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round((MARKS.breath + 4) * fps)} durationInFrames={Math.round(6 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.45} /></Sequence>
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(`feelful/reading01/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
