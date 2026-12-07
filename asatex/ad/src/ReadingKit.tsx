// FeelFul 深夜讀書 共用模板（EP01 8 分鐘版起用）：場景、字卡、燈色判決、字幕、章魚呼吸。
// 每集只寫一個 timeline 檔（台詞＋記號）＋一個小 composition。所有字卡置中；同一元件出 16:9 與 9:16。
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { OctoV2 } from "./OctoV2";

export const SANS = '"PingFang TC", "Noto Sans TC", sans-serif';
export const SONG = '"Songti TC", "STSong", serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
export const CREAM = "#ffe7c4";
export const SKY = "#bcd3ff";
export const WARM = "#ffb46a", YEL = "#ffd94a", GRN = "#6fe0a0", DIM = "#c98a52";
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const fade = (t: number, a: number, b: number, f = 0.5) =>
  Math.min(interpolate(t, [a, a + f], [0, 1], cl), interpolate(t, [b - f, b], [1, 0], cl));
export const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
};

// ---------- 時間軸 ----------
export type Spk = "A" | "B" | "N"; // N＝旁白（只描述場景，不顯示名字）
export type Line = { id: string; spk: Spk; text: string; start: number; end: number };
export type Beat =
  | { k: "line"; id: string; spk: Spk; text: string }
  | { k: "pause"; s: number; mark?: string }
  | { k: "until"; mark: string; s: number };
export const L = (id: string, spk: Spk, text: string): Beat => ({ k: "line", id, spk, text });
export const P = (s: number, mark?: string): Beat => ({ k: "pause", s, mark });
export const M = (mark: string): Beat => ({ k: "pause", s: 0, mark });
export const UNTIL = (mark: string, s: number): Beat => ({ k: "until", mark, s }); // 停到 mark 之後 s 秒

export function buildTimeline(script: Beat[], durs: Record<string, number>, gap = 0.4) {
  const lines: Line[] = [];
  const marks: Record<string, number> = {};
  let t = 0;
  for (const b of script) {
    if (b.k === "pause") { if (b.mark) marks[b.mark] = t; t += b.s; }
    else if (b.k === "until") { t = Math.max(t, marks[b.mark] + b.s); }
    else { const d = durs[b.id] ?? 2; lines.push({ id: b.id, spk: b.spk, text: b.text, start: t, end: t + d }); t += d + gap; }
  }
  return { lines, marks, total: t };
}

// 燈：[開始記號, 結束記號, 顏色, 亮度倍率]；沒被蓋到的時間＝暖黃
export type LampSeg = [string, string, string, number];
export function lampAt(t: number, marks: Record<string, number>, segs: LampSeg[], onMark = "lampOn", offMark = "lampOff", endMark = "end") {
  const k = (m: string, f = 0.8) => (marks[m] === undefined ? 0 : interpolate(t, [marks[m], marks[m] + f], [0, 1], cl));
  let col = WARM, pow = 1;
  for (const [a, b, c, p] of segs) {
    const w = k(a, 0.8) * (1 - k(b, 1.2));
    col = mix(col, c, w); pow += (p - 1) * w;
  }
  pow = pow * (1 - 0.6 * k(offMark, 3)) * (1 - 0.35 * k(endMark, 3));
  const flick = t < (marks[onMark] ?? 0) + 1.8 ? 0.85 + 0.15 * Math.sin(t * 40) : 1;
  return { col, pow: Math.max(0, pow * k(onMark, 1.6) * flick) };
}

// ---------- 場景 ----------
const Rain: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = random("rx" + i) * w, sp = 0.9 + random("rs" + i) * 0.8, len = 30 + random("rl" + i) * 50;
      const y = ((random("ry" + i) * (h + 200) + t * 520 * sp) % (h + 200)) - 100;
      return <line key={i} x1={x} y1={y} x2={x - len * 0.12} y2={y + len} stroke="#9fb8e8" strokeWidth={1.4} opacity={0.18 + random("ro" + i) * 0.25} />;
    })}
    {Array.from({ length: 22 }, (_, i) => {
      const x = random("dx" + i) * w, sp = 12 + random("ds" + i) * 30;
      const y = ((random("dy" + i) * h + t * sp) % (h + 40)) - 20, r = 2.5 + random("dr" + i) * 4;
      return <ellipse key={"d" + i} cx={x} cy={y} rx={r} ry={r * 1.25} fill="#cfe0ff" opacity={0.35} />;
    })}
  </svg>
);
const Bokeh: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0, filter: "blur(10px)" }}>
    {Array.from({ length: 26 }, (_, i) => {
      const x = random("bx" + i) * w, y = h * (0.45 + random("by" + i) * 0.5), r = 8 + random("br" + i) * 22;
      const tw = 0.5 + 0.5 * Math.sin(t * (0.4 + random("bt" + i)) + i);
      return <circle key={i} cx={x} cy={y} r={r} fill={["#ffcf7a", "#7aa8ff", "#ff9f7a", "#a7c4ff"][i % 4]} opacity={0.12 + 0.18 * tw} />;
    })}
  </svg>
);

export type Geo = { W: number; H: number; v: boolean; u: number; deskY: number; lampX: number; bookX: number; cupX: number; maxW: number; cardY: number; subY: number };
export function geo(W: number, H: number): Geo {
  const v = H > W, u = v ? W / 1080 : H / 1080, cx = W / 2;
  return {
    W, H, v, u, deskY: v ? H * 0.74 : H * 0.76,
    lampX: cx - (v ? 250 : 330) * u, bookX: cx + (v ? 90 : 140) * u, cupX: cx + (v ? 330 : 420) * u,
    maxW: v ? W * 0.86 : 1150 * u, cardY: v ? -H * 0.1 : -40 * u, subY: v ? H * 0.575 : H * 0.83,
  };
}

export const Scene: React.FC<{ t: number; g: Geo; col: string; pow: number; children?: React.ReactNode }> = ({ t, g, col, pow, children }) => {
  const { W, H, v, u, deskY, lampX, bookX, cupX } = g;
  const cx = W / 2;
  const winW = v ? W * 0.84 : 1000 * u, winH = v ? H * 0.5 : 620 * u;
  const winX = cx - winW / 2, winY = v ? H * 0.13 : 70 * u;
  const steam = (i: number) => {
    const p = (t * 0.25 + i * 0.33) % 1;
    return <path key={i} d={`M ${cupX + (i - 1) * 14 * u} ${deskY - 70 * u} q ${12 * u} ${-30 * u} 0 ${-60 * u} q ${-12 * u} ${-30 * u} 0 ${-60 * u}`}
      stroke="#fff" strokeWidth={3 * u} fill="none" opacity={0.18 * Math.sin(p * Math.PI)} transform={`translate(0 ${-p * 50 * u})`} strokeLinecap="round" />;
  };
  const a = Math.round(Math.min(1, 0.55 * pow) * 255).toString(16).padStart(2, "0");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#070d1f 0%,#0d1a3a 55%,#0a1430 100%)" }}>
      <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, borderRadius: 18 * u, overflow: "hidden", background: "linear-gradient(180deg,#0b1838,#13254f 70%,#1a2c55)", boxShadow: `inset 0 0 ${80 * u}px #000a` }}>
        <Bokeh w={winW} h={winH} t={t} />
        <Rain w={winW} h={winH} t={t} />
        <div style={{ position: "absolute", left: winW / 2 - 6 * u, top: 0, width: 12 * u, height: winH, background: "#0a1226" }} />
        <div style={{ position: "absolute", top: winH * 0.55 - 6 * u, left: 0, width: winW, height: 12 * u, background: "#0a1226" }} />
      </div>
      <div style={{ position: "absolute", left: winX - 14 * u, top: winY - 14 * u, width: winW + 28 * u, height: winH + 28 * u, borderRadius: 24 * u, border: `${14 * u}px solid #0a1226` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${900 * u}px ${700 * u}px at ${lampX + 40 * u}px ${deskY - 40 * u}px, ${col}${a}, transparent 70%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: deskY, bottom: 0, background: `linear-gradient(180deg, ${mix("#2a1a12", col, 0.25 * Math.min(1, pow))} 0%, #120b08 60%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: deskY, height: 3 * u, background: col, opacity: 0.35 * pow }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={col} stopOpacity={Math.min(0.6, 0.5 * pow)} /><stop offset="1" stopColor={col} stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points={`${lampX - 30 * u},${deskY - 250 * u} ${lampX + 110 * u},${deskY - 250 * u} ${lampX + 330 * u},${deskY} ${lampX - 150 * u},${deskY}`} fill="url(#beam)" />
        <line x1={lampX - 70 * u} y1={deskY} x2={lampX - 70 * u} y2={deskY - 300 * u} stroke="#1c1410" strokeWidth={10 * u} />
        <line x1={lampX - 70 * u} y1={deskY - 300 * u} x2={lampX + 10 * u} y2={deskY - 270 * u} stroke="#1c1410" strokeWidth={10 * u} />
        <path d={`M ${lampX - 40 * u} ${deskY - 250 * u} L ${lampX - 10 * u} ${deskY - 300 * u} L ${lampX + 70 * u} ${deskY - 300 * u} L ${lampX + 120 * u} ${deskY - 250 * u} Z`} fill="#2b1d14" />
        <ellipse cx={lampX + 40 * u} cy={deskY - 250 * u} rx={80 * u} ry={9 * u} fill={col} opacity={Math.min(1, pow)} />
        <ellipse cx={lampX - 70 * u} cy={deskY + 4 * u} rx={60 * u} ry={10 * u} fill="#0d0805" />
      </svg>
      {/* 章魚等「坐在書上」的東西畫在書後面 */}
      {children}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${bookX} ${deskY - 6 * u})`}>
          <path d={`M 0 0 Q ${-90 * u} ${-26 * u} ${-180 * u} ${-8 * u} L ${-180 * u} ${8 * u} Q ${-90 * u} ${-8 * u} 0 ${14 * u} Z`} fill={mix("#d9c9a8", col, 0.3)} opacity={0.35 + 0.6 * Math.min(1, pow)} />
          <path d={`M 0 0 Q ${90 * u} ${-26 * u} ${180 * u} ${-8 * u} L ${180 * u} ${8 * u} Q ${90 * u} ${-8 * u} 0 ${14 * u} Z`} fill={mix("#e8dbbd", col, 0.3)} opacity={0.35 + 0.6 * Math.min(1, pow)} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={-160 * u} x2={-30 * u} y1={(-10 + i * 5) * u} y2={(-14 + i * 5) * u} stroke="#6b5a44" strokeWidth={1.5 * u} opacity={0.5 * pow} />)}
          {[0, 1, 2, 3].map((i) => <line key={"r" + i} x1={30 * u} x2={160 * u} y1={(-14 + i * 5) * u} y2={(-10 + i * 5) * u} stroke="#6b5a44" strokeWidth={1.5 * u} opacity={0.5 * pow} />)}
        </g>
        <rect x={cupX - 38 * u} y={deskY - 66 * u} width={76 * u} height={62 * u} rx={14 * u} fill={mix("#3a2a20", col, 0.35 * Math.min(1, pow))} />
        <path d={`M ${cupX + 38 * u} ${deskY - 52 * u} q ${26 * u} 0 ${26 * u} ${20 * u} q 0 ${20 * u} ${-26 * u} ${20 * u}`} stroke={mix("#3a2a20", col, 0.35 * Math.min(1, pow))} strokeWidth={8 * u} fill="none" />
        <ellipse cx={cupX} cy={deskY - 2 * u} rx={58 * u} ry={8 * u} fill="#0d0805" />
        {[0, 1, 2].map(steam)}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, #000c 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// ---------- 章魚（A 版：只在呼吸段與片尾，從書後探出） ----------
// show 0..1＝探出程度；fill 0..1＝吸飽；phase in/out/ready；wave＝揮手（左右搖）
export const BookOcto: React.FC<{ g: Geo; t: number; f: number; show: number; fill: number; phase: string; wave?: number }> = ({ g, t, f, show, fill, phase, wave = 0 }) => {
  if (show <= 0) return null;
  const s = (g.v ? 0.42 : 0.4) * g.u;
  const rise = (1 - show) * 260 * g.u;
  const sway = wave * Math.sin(t * 6) * 9;
  return (
    <svg width={g.W} height={g.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs><clipPath id="octoClip"><rect x={0} y={0} width={g.W} height={g.deskY - 2 * g.u} /></clipPath></defs>
      <g clipPath="url(#octoClip)" opacity={Math.min(1, show * 1.5)}>
        <g transform={`translate(${g.bookX} ${g.deskY - 120 * g.u + rise}) rotate(${sway}) scale(${s * (0.92 + 0.12 * fill)})`}>
          <OctoV2 fill={fill} phase={phase} f={f} lively={1.5} />
        </g>
      </g>
    </svg>
  );
};

// 吸氣：星星飛進章魚；吐氣：泡泡從章魚往上飄
export const BreathFx: React.FC<{ g: Geo; inK: number; outK: number }> = ({ g, inK, outK }) => {
  const ox = g.bookX, oy = g.deskY - 170 * g.u;
  return (
    <svg width={g.W} height={g.H} style={{ position: "absolute", inset: 0 }}>
      {inK > 0 && inK < 1 ? [0, 1, 2].map((i) => {
        const k = Math.min(1, Math.max(0, inK * 1.3 - i * 0.15));
        const sx = ox + (i - 1) * 260 * g.u, sy = oy - 300 * g.u;
        return <text key={i} x={sx + (ox - sx) * k} y={sy + (oy - sy) * k} fontSize={46 * g.u * (1 - 0.5 * k)} textAnchor="middle" opacity={1 - k * 0.8} fill="#ffe17a">★</text>;
      }) : null}
      {outK > 0 && outK < 1 ? [0, 1, 2, 3, 4].map((i) => {
        const k = Math.min(1, Math.max(0, outK * 1.2 - i * 0.12));
        return <circle key={i} cx={ox + (i - 2) * 28 * g.u + Math.sin(k * 6 + i) * 14 * g.u} cy={oy - 40 * g.u - k * 380 * g.u} r={(10 + i * 3) * g.u} fill="none" stroke="#dff1ff" strokeWidth={2.5 * g.u} opacity={k > 0 ? (1 - k) * 0.9 : 0} />;
      }) : null}
    </svg>
  );
};

// ---------- 字卡 ----------
export const Card: React.FC<{ o: number; g: Geo; children: React.ReactNode; dy?: number }> = ({ o, g, children, dy = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${g.cardY + dy + (1 - o) * 14 * g.u}px)` }}>
    <div style={{ maxWidth: g.maxW, padding: `${34 * g.u}px ${44 * g.u}px`, borderRadius: 28 * g.u, background: "rgba(8,14,32,0.74)", border: "1px solid rgba(255,231,196,0.18)", textAlign: "center", boxShadow: `0 ${20 * g.u}px ${60 * g.u}px #0008` }}>
      {children}
    </div>
  </AbsoluteFill>
);

export const QuoteCard: React.FC<{ t: number; a: number; b: number; en: string; src: string; g: Geo }> = ({ t, a, b, en, src, g }) => {
  const o = fade(t, a, b, 0.7);
  if (o <= 0) return null;
  const long = en.length > 110;
  return (
    <Card o={o} g={g}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: (long ? 40 : 46) * g.u, lineHeight: 1.4, color: CREAM }}>“{en}”</div>
      <div style={{ marginTop: 18 * g.u, fontFamily: SERIF, fontSize: 24 * g.u, letterSpacing: 2 * g.u, color: "#c9b79a" }}>— {src}</div>
    </Card>
  );
};

// 跨書對照：沒有原句時用書卡（書名＋作者＋年份）
export const BookCard: React.FC<{ t: number; a: number; b: number; zh: string; en: string; who: string; g: Geo }> = ({ t, a, b, zh, en, who, g }) => {
  const o = fade(t, a, b, 0.6);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g}>
      <div style={{ fontFamily: SANS, fontSize: 24 * g.u, letterSpacing: 6 * g.u, color: "#c9b79a" }}>跨書對照</div>
      <div style={{ marginTop: 12 * g.u, fontFamily: SONG, fontWeight: 700, fontSize: 64 * g.u, color: CREAM }}>《{zh}》</div>
      <div style={{ marginTop: 8 * g.u, fontFamily: SERIF, fontStyle: "italic", fontSize: 30 * g.u, color: "#d9cdb8" }}>{en}</div>
      <div style={{ marginTop: 4 * g.u, fontFamily: SERIF, fontSize: 24 * g.u, color: "#a99c86", letterSpacing: 2 * g.u }}>{who}</div>
    </Card>
  );
};

export const VerdictCard: React.FC<{ t: number; a: number; b: number; col: string; zh: string; note: string; g: Geo }> = ({ t, a, b, col, zh, note, g }) => {
  const o = fade(t, a, b, 0.4);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 * g.u }}>
        <div style={{ width: 30 * g.u, height: 30 * g.u, borderRadius: "50%", background: col, boxShadow: `0 0 ${30 * g.u}px ${col}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52 * g.u, color: col === "#555b6e" ? "#c7cbd8" : col }}>{zh}</div>
      </div>
      <div style={{ marginTop: 12 * g.u, fontFamily: SANS, fontSize: 30 * g.u, color: "#e9e2d6" }}>{note}</div>
    </Card>
  );
};

export const TitleCard: React.FC<{ t: number; a: number; b: number; kicker: string; title: string; sub?: string; book: string; g: Geo }> = ({ t, a, b, kicker, title, sub, book, g }) => {
  const o = fade(t, a, b, 0.8);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g}>
      <div style={{ fontFamily: SANS, fontSize: 26 * g.u, letterSpacing: 8 * g.u, color: "#c9b79a" }}>{kicker}</div>
      <div style={{ marginTop: 16 * g.u, fontFamily: SONG, fontWeight: 700, fontSize: (g.v ? 66 : 80) * g.u, color: CREAM, letterSpacing: 4 * g.u }}>{title}</div>
      {sub ? <div style={{ marginTop: 10 * g.u, fontFamily: SONG, fontWeight: 700, fontSize: (g.v ? 46 : 52) * g.u, color: "#f3c98f", letterSpacing: 3 * g.u }}>{sub}</div> : null}
      <div style={{ marginTop: 16 * g.u, fontFamily: SERIF, fontStyle: "italic", fontSize: 26 * g.u, color: "#a99c86" }}>{book}</div>
    </Card>
  );
};

export const ListCard: React.FC<{ t: number; a: number; b: number; head: string; rows: [string, string][]; foot?: string; g: Geo; color?: string }> = ({ t, a, b, head, rows, foot, g, color = GRN }) => {
  const o = fade(t, a, b, 0.6);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g}>
      <div style={{ fontFamily: SANS, fontSize: 26 * g.u, letterSpacing: 6 * g.u, color: "#c9b79a", marginBottom: 18 * g.u }}>{head}</div>
      {rows.map(([k, val], i) => (
        <div key={k} style={{ display: "flex", gap: 22 * g.u, alignItems: "baseline", textAlign: "left", padding: `${8 * g.u}px 0`, opacity: interpolate(t, [a + 0.3 + i * 0.5, a + 0.8 + i * 0.5], [0, 1], cl) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 * g.u, color, minWidth: 70 * g.u }}>{k}</div>
          <div style={{ fontFamily: SANS, fontSize: (g.v ? 36 : 38) * g.u, color: "#fff" }}>{val}</div>
        </div>
      ))}
      {foot ? <div style={{ marginTop: 14 * g.u, fontFamily: SANS, fontSize: 24 * g.u, color: "#a99c86" }}>{foot}</div> : null}
    </Card>
  );
};

export const PrincipleCard: React.FC<{ t: number; a: number; b: number; no: string; name: string; body: string; not: string; g: Geo }> = ({ t, a, b, no, name, body, not, g }) => {
  const o = fade(t, a, b, 0.6);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g}>
      <div style={{ fontFamily: SANS, fontSize: 24 * g.u, letterSpacing: 6 * g.u, color: "#c9b79a" }}>原則 {no} · 入庫</div>
      <div style={{ marginTop: 12 * g.u, fontFamily: SONG, fontWeight: 700, fontSize: 64 * g.u, color: CREAM }}>{name}</div>
      <div style={{ marginTop: 14 * g.u, fontFamily: SANS, fontSize: 34 * g.u, color: "#fff", lineHeight: 1.5 }}>{body}</div>
      <div style={{ marginTop: 12 * g.u, fontFamily: SANS, fontSize: 24 * g.u, color: "#a99c86" }}>不適用：{not}</div>
    </Card>
  );
};

export const Chip: React.FC<{ t: number; a: number; b: number; text: string; g: Geo }> = ({ t, a, b, text, g }) => {
  const o = fade(t, a, b, 0.5);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.2 : 150 * g.u, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ padding: `${12 * g.u}px ${30 * g.u}px`, borderRadius: 99, background: "rgba(8,14,32,0.78)", border: `1px solid ${CREAM}55`, fontFamily: SANS, fontWeight: 700, fontSize: 36 * g.u, color: CREAM, letterSpacing: 2 * g.u }}>{text}</div>
    </div>
  );
};

export const EndCard: React.FC<{ t: number; a: number; g: Geo }> = ({ t, a, g }) => {
  const o = interpolate(t, [a, a + 1.2], [0, 1], cl);
  if (o <= 0) return null;
  return (
    <Card o={o} g={g} dy={-(g.v ? 0.04 * g.H : 110 * g.u)}>
      <div style={{ fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 64 * g.u, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent" }}>FeelFul</div>
      <div style={{ marginTop: 10 * g.u, fontFamily: SONG, fontWeight: 700, fontSize: 60 * g.u, color: CREAM, letterSpacing: 6 * g.u }}>多呼吸一口氣。</div>
      <div style={{ marginTop: 18 * g.u, fontFamily: SANS, fontSize: 24 * g.u, color: "#a99c86", letterSpacing: 3 * g.u }}>一個問題，一本書，一次重新理解生活的機會。</div>
    </Card>
  );
};

// 上方：凌晨時鐘＋系列標頭＋書架（已出場的書亮起來）
export const Header: React.FC<{ t: number; g: Geo; clock: string; o: number; series: string; shelf: { name: string; at: number }[]; when?: string }> = ({ t, g, clock, o, series, shelf, when = "凌晨" }) => (
  <div style={{ position: "absolute", top: g.v ? g.H * 0.05 : 26 * g.u, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ fontFamily: '"SF Mono", Menlo, monospace', fontSize: 28 * g.u, letterSpacing: 6 * g.u, color: "#cdd8f2", opacity: 0.85 }}>{when} {clock}</div>
    {g.v ? <div style={{ marginTop: 8 * g.u, fontFamily: SONG, fontSize: 32 * g.u, color: CREAM, letterSpacing: 4 * g.u, opacity: 0.85 }}>{series}</div> : null}
    <div style={{ marginTop: 10 * g.u, display: "flex", gap: 10 * g.u, justifyContent: "center", flexWrap: "wrap" }}>
      {shelf.map((s) => {
        const k = interpolate(t, [s.at, s.at + 0.8], [0, 1], cl);
        return k > 0 ? (
          <div key={s.name} style={{ opacity: 0.35 + 0.5 * k, padding: `${4 * g.u}px ${14 * g.u}px`, borderRadius: 99, border: `1px solid ${CREAM}44`, fontFamily: SANS, fontSize: 20 * g.u, color: CREAM, transform: `scale(${0.9 + 0.1 * k})` }}>{s.name}</div>
        ) : null;
      })}
    </div>
  </div>
);

export const Subtitle: React.FC<{ t: number; g: Geo; lines: Line[]; names: Partial<Record<Spk, string>> }> = ({ t, g, lines, names }) => {
  const line = lines.find((l) => t >= l.start - 0.05 && t < l.end + 0.35);
  if (!line) return null;
  const o = Math.min(interpolate(t, [line.start - 0.05, line.start + 0.2], [0, 1], cl), interpolate(t, [line.end + 0.1, line.end + 0.35], [1, 0], cl));
  const colr = line.spk === "A" ? CREAM : line.spk === "N" ? "#d8d2c6" : SKY;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: g.subY, display: "flex", justifyContent: "center", opacity: o, transform: "translateY(-50%)" }}>
      <div style={{ maxWidth: g.v ? g.W * 0.88 : 1360 * g.u, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: (g.v ? 42 : 40) * g.u, lineHeight: 1.5, color: colr, textShadow: `0 ${2 * g.u}px ${10 * g.u}px #000, 0 0 ${24 * g.u}px #000c` }}>
        {names[line.spk] ? <span style={{ fontSize: 26 * g.u, fontWeight: 700, opacity: 0.75, marginRight: 14 * g.u, letterSpacing: 2 * g.u }}>{names[line.spk]}</span> : null}
        <span style={line.spk === "N" ? { fontWeight: 400, letterSpacing: 2 * g.u } : undefined}>{line.text}</span>
      </div>
    </div>
  );
};
