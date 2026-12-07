// 書情對談 共用：A 反應鏡頭（ReactionShot）＋ B 白板（Whiteboard／MiniMap／MapReveal）。EP03 起用。
// 白板語法：asatex/FeelFul-書情對談-白板動畫語法.md；每集只換 public/feelful/readingNN/whiteboard.json。
// 只有 5 個動作：appear / connect / judge / camera（保留）/ focus，加 mark、clear；4 種物件 box / text / quote / sticker。
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { cl, Geo, SANS, SERIF } from "./ReadingKit";

// ---------- 白板資料型別 ----------
export type WBItem = { id: string; type: "box" | "text" | "quote"; text: string; sub?: string; src?: string; x: number; y: number };
export type WBBeat = { at: string; do: string; target?: string | string[]; from?: string; to?: string; how?: string; style?: string; color?: string; verdict?: string; mark?: string };
export type WBScene = { id: string; seg: string; title: string; items: WBItem[]; beats: WBBeat[] };
export type WBMapNode = { id: string; text: string; verdict: string; lit_at: string };
export type WBData = { canvas: { w: number; h: number }; map: { title: string; nodes: WBMapNode[]; links: [string, string, string][]; reveal_at: string; hide_at: string; caption: string }; scenes: WBScene[] };

const INK = "#1d2a52", PAPER = "#f4ecdc", MUTED = "#7a6a50", WATER = "#4a9fe0";
export const VCOL: Record<string, string> = { yellow: "#e2a63b", dark: "#555b6e", green: "#2f8f5b" };
const VZH: Record<string, string> = { yellow: "改寫後成立", dark: "不信", green: "有條件成立" };
const ramp = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], cl);
const FS = { box: 84, text: 104, quote: 60 };

// "a07+1.5" → 那句開始後 1.5 秒；"@map" → 時間軸記號
export function makeResolver(lineStart: Record<string, number>, marks: Record<string, number>) {
  return (at: string) => {
    const [k, off] = at.split("+");
    const base = k.startsWith("@") ? marks[k.slice(1)] : lineStart[k];
    if (base === undefined) throw new Error("白板時間對不到：" + at);
    return base + (off ? parseFloat(off) : 0);
  };
}

const textW = (s: string, fs: number) => [...s].reduce((w, ch) => w + (/[\x00-\x7f]/.test(ch) ? 0.56 : 1), 0) * fs;
function boxSize(it: WBItem) {
  if (it.type === "box") return { w: Math.max(360, textW(it.text, FS.box) + 150), h: it.sub ? 270 : 190 };
  if (it.type === "quote") return { w: 1700, h: 300 };
  return { w: textW(it.text, FS.text) + 60, h: it.sub ? 210 : 150 };
}

// 每個白板場景的出場時間（第一個動作前 0.6 秒）到 clear 結束
export function sceneSpan(s: WBScene, R: (a: string) => number) {
  const ts = s.beats.map((b) => R(b.at));
  const clr = s.beats.find((b) => b.do === "clear");
  return { a: Math.min(...ts) - 0.6, b: clr ? R(clr.at) + 0.5 : Math.max(...ts) + 2 };
}
export function boardOpacity(t: number, wb: WBData, R: (a: string) => number) {
  let o = 0;
  for (const s of wb.scenes) {
    const { a, b } = sceneSpan(s, R);
    o = Math.max(o, Math.min(ramp(t, a, 0.5), 1 - ramp(t, b - 0.5, 0.5)));
  }
  const ma = R(wb.map.reveal_at), mb = R(wb.map.hide_at);
  return Math.max(o, Math.min(ramp(t, ma, 0.6), 1 - ramp(t, mb - 0.6, 0.6)));
}

// 畫布 → 畫面：橫式固定比例（每集一致）；直式依這張圖的內容範圍放大、置中在字幕上方
function fitCanvas(g: Geo, wb: WBData, items: { x: number; y: number; w: number; h: number }[]) {
  if (!g.v || !items.length) {
    const s = g.W / wb.canvas.w;
    return { s, ox: g.W / 2 - (wb.canvas.w / 2) * s, oy: g.H * 0.46 - (wb.canvas.h / 2) * s };
  }
  const x0 = Math.min(...items.map((i) => i.x - i.w / 2)) - 80, x1 = Math.max(...items.map((i) => i.x + i.w / 2)) + 80;
  const y0 = Math.min(...items.map((i) => i.y - i.h / 2)) - 120, y1 = Math.max(...items.map((i) => i.y + i.h / 2)) + 80;
  const s = Math.min((g.W * 0.94) / (x1 - x0), (g.H * 0.36) / (y1 - y0), 0.62);
  return { s, ox: g.W / 2 - ((x0 + x1) / 2) * s, oy: g.H * 0.36 - ((y0 + y1) / 2) * s };
}

const Paper: React.FC<{ o: number }> = ({ o }) => (
  <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse at 30% 20%, #fff8ea, ${PAPER} 60%, #e2d2b2)` }} />
);

function edge(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const k = Math.min(Math.abs(dx) > 1e-6 ? a.w / 2 / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-6 ? a.h / 2 / Math.abs(dy) : Infinity);
  return { x: a.x + dx * k, y: a.y + dy * k };
}

export const Whiteboard: React.FC<{ t: number; g: Geo; wb: WBData; R: (a: string) => number }> = ({ t, g, wb, R }) => {
  const sc = wb.scenes.find((s) => { const { a, b } = sceneSpan(s, R); return t >= a && t < b; });
  if (!sc) return null;
  const span = sceneSpan(sc, R);
  const o = Math.min(ramp(t, span.a, 0.5), 1 - ramp(t, span.b - 0.5, 0.5));
  const items = Object.fromEntries(sc.items.map((it) => [it.id, { ...it, ...boxSize(it) }]));
  const { s, ox, oy } = fitCanvas(g, wb, Object.values(items));
  const tgt = (b: WBBeat) => (Array.isArray(b.target) ? b.target : b.target ? [b.target] : []);
  const appearAt: Record<string, { t: number; how: string }> = {};
  const judgeAt: Record<string, { t: number; v: string }> = {};
  const markAt: Record<string, { t: number; m: string }> = {};
  const links: { t: number; from: string; to: string; style: string; color?: string }[] = [];
  const focuses: { t: number; id: string }[] = [];
  for (const b of sc.beats) {
    const bt = R(b.at);
    if (b.do === "appear") tgt(b).forEach((id, i) => { appearAt[id] ??= { t: bt + i * 0.25, how: b.how ?? "fade" }; });
    if (b.do === "judge") tgt(b).forEach((id) => { judgeAt[id] = { t: bt, v: b.verdict ?? "yellow" }; });
    if (b.do === "mark") tgt(b).forEach((id) => { markAt[id] = { t: bt, m: b.mark ?? "check" }; });
    if (b.do === "connect" && b.from && b.to) links.push({ t: bt, from: b.from, to: b.to, style: b.style ?? "arrow", color: b.color });
    if (b.do === "focus") tgt(b).forEach((id) => focuses.push({ t: bt, id }));
  }
  const curFocus = [...focuses].reverse().find((f) => t >= f.t);
  const dimOf = (id: string) => (curFocus ? (curFocus.id === id ? 1 : 1 - 0.38 * ramp(t, curFocus.t, 0.3)) : 1);
  const popOf = (id: string) => (curFocus && curFocus.id === id ? 1 + 0.04 * ramp(t, curFocus.t, 0.3) : 1);

  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Paper o={1} />
      <div style={{ position: "absolute", left: g.v ? 50 * g.u : 80 * g.u, top: g.v ? g.H * 0.12 : 70 * g.u, fontFamily: SANS, fontWeight: 800, fontSize: (g.v ? 46 : 44) * g.u, color: INK, letterSpacing: 2 * g.u }}>
        {sc.title}
        <div style={{ fontSize: 24 * g.u, fontWeight: 500, color: MUTED, marginTop: 6 * g.u, letterSpacing: 3 * g.u }}>第二章 · 繁榮法則</div>
      </div>
      <div style={{ position: "absolute", left: ox, top: oy, width: wb.canvas.w, height: wb.canvas.h, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <svg width={wb.canvas.w} height={wb.canvas.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <marker id="wbArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={INK} /></marker>
          </defs>
          {links.map((l, i) => {
            const A = items[l.from], B = items[l.to];
            if (!A || !B) return null;
            const p = ramp(t, l.t, 0.6);
            if (p <= 0) return null;
            const water = l.color === "water";
            // 水：沿著溝的底下畫一條藍線（左到右），其他：框到框
            const s1 = water ? { x: A.x - A.w / 2, y: A.y + A.h / 2 + 40 } : edge(A, B);
            const e1 = water ? { x: B.x + B.w / 2, y: B.y + B.h / 2 + 40 } : edge(B, A);
            const col = water ? WATER : l.style === "dash" ? "#2f8f5b" : INK;
            return (
              <g key={i}>
                <line x1={s1.x} y1={s1.y} x2={s1.x + (e1.x - s1.x) * p} y2={s1.y + (e1.y - s1.y) * p} stroke={col} strokeWidth={water ? 26 : 12}
                  strokeLinecap="round" strokeDasharray={l.style === "dash" ? "40 26" : undefined} opacity={dimOf("__link") * 0.95}
                  markerEnd={l.style === "arrow" && p > 0.97 ? "url(#wbArrow)" : undefined} />
              </g>
            );
          })}
          {sc.items.map((it) => {
            const ap = appearAt[it.id];
            if (!ap || t < ap.t || it.type !== "box") return null;
            const I = items[it.id];
            const draw = ap.how === "draw" ? ramp(t, ap.t, 0.8) : 1;
            const j = judgeAt[it.id], jk = j ? ramp(t, j.t, 0.4) : 0;
            const stroke = jk > 0 ? VCOL[j!.v] : INK;
            const per = 2 * (I.w + I.h);
            return (
              <g key={it.id} opacity={(ap.how === "fade" ? ramp(t, ap.t, 0.4) : 1) * dimOf(it.id)} transform={`translate(${I.x} ${I.y}) scale(${popOf(it.id)})`}>
                <rect x={-I.w / 2} y={-I.h / 2} width={I.w} height={I.h} rx={34} fill="#fff" fillOpacity={ap.how === "draw" ? ramp(t, ap.t + 0.5, 0.4) : 1}
                  stroke={stroke} strokeWidth={jk > 0 ? 12 : 8} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
              </g>
            );
          })}
          {Object.entries(markAt).map(([id, m]) => {
            const I = items[id], p = ramp(t, m.t, 0.5);
            if (!I || p <= 0) return null;
            const cx = I.x + I.w / 2 + 70, cy = I.y - I.h / 2 - 30;
            const d = m.m === "x" ? `M ${cx - 60} ${cy - 60} L ${cx + 60} ${cy + 60} M ${cx + 60} ${cy - 60} L ${cx - 60} ${cy + 60}` : `M ${cx - 70} ${cy} L ${cx - 15} ${cy + 55} L ${cx + 80} ${cy - 60}`;
            return <path key={id} d={d} stroke={m.m === "x" ? "#b8323a" : "#2f8f5b"} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
          })}
        </svg>
        {sc.items.map((it) => {
          const ap = appearAt[it.id];
          if (!ap || t < ap.t) return null;
          const I = items[it.id];
          const op = (ap.how === "draw" ? ramp(t, ap.t + 0.3, 0.5) : ramp(t, ap.t, 0.4)) * dimOf(it.id);
          const j = judgeAt[it.id], jk = j ? ramp(t, j.t, 0.4) : 0;
          const base: React.CSSProperties = { position: "absolute", left: I.x - I.w / 2, top: I.y - I.h / 2, width: I.w, height: I.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: op, transform: `scale(${popOf(it.id)})` };
          return (
            <React.Fragment key={it.id}>
              {it.type === "box" ? (
                <div style={base}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: FS.box, color: INK, whiteSpace: "nowrap" }}>{it.text}</div>
                  {it.sub ? <div style={{ fontFamily: SANS, fontSize: 52, color: MUTED, marginTop: 8 }}>{it.sub}</div> : null}
                </div>
              ) : it.type === "text" ? (
                <div style={base}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: FS.text, color: it.text.startsWith("×") ? "#b8323a" : INK, whiteSpace: "nowrap" }}>{it.text}</div>
                  {it.sub ? <div style={{ fontFamily: SANS, fontSize: 52, color: MUTED }}>{it.sub}</div> : null}
                </div>
              ) : (
                <div style={{ ...base, alignItems: "flex-start", padding: "30px 46px", borderLeft: "16px solid #e2a63b", background: "rgba(255,255,255,0.6)", boxSizing: "border-box" }}>
                  <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: FS.quote, color: "#2a2a3a", lineHeight: 1.35 }}>“{it.text}”</div>
                  <div style={{ fontFamily: SERIF, fontSize: 40, color: MUTED, marginTop: 14 }}>— {it.src}</div>
                </div>
              )}
              {jk > 0 ? (
                <div style={{ position: "absolute", left: I.x + I.w / 2 - 250, top: I.y - I.h / 2 - 70, opacity: jk, transform: `rotate(-4deg) scale(${0.8 + 0.2 * jk})`, padding: "14px 34px", borderRadius: 60, background: j!.v === "dark" ? "#3b3f4d" : j!.v === "green" ? "#d8f0df" : "#ffd96a", fontFamily: SANS, fontWeight: 800, fontSize: 48, color: j!.v === "dark" ? "#e6e8ef" : "#2a2a1a", whiteSpace: "nowrap" }}>
                  ● {VZH[j!.v]}
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
      <MiniMap t={t} g={g} wb={wb} R={R} />
    </AbsoluteFill>
  );
};

// 右上角小地圖：本章 4 個節點，講完一個亮一格
export const MiniMap: React.FC<{ t: number; g: Geo; wb: WBData; R: (a: string) => number }> = ({ t, g, wb, R }) => (
  <div style={{ position: "absolute", right: (g.v ? 40 : 60) * g.u, top: g.v ? g.H * 0.12 : 60 * g.u, padding: `${14 * g.u}px ${18 * g.u}px`, borderRadius: 18 * g.u, background: "rgba(255,255,255,0.55)", border: `2px solid ${INK}22` }}>
    <div style={{ fontFamily: SANS, fontSize: 18 * g.u, color: MUTED, letterSpacing: 3 * g.u, marginBottom: 8 * g.u }}>本章地圖</div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 * g.u }}>
      {wb.map.nodes.map((n) => {
        const k = ramp(t, R(n.lit_at), 0.6);
        return <div key={n.id} style={{ width: 34 * g.u, height: 34 * g.u, borderRadius: 8 * g.u, background: k > 0 ? VCOL[n.verdict] : "#d5ccba", opacity: 0.35 + 0.65 * k, boxShadow: k > 0.9 ? `0 0 ${12 * g.u}px ${VCOL[n.verdict]}` : undefined }} />;
      })}
    </div>
  </div>
);

// 片尾：本章地圖展開（只有 4 個節點＋連線＋原則），不是把前面的圖縮小塞進來
export const MapReveal: React.FC<{ t: number; g: Geo; wb: WBData; R: (a: string) => number }> = ({ t, g, wb, R }) => {
  const a = R(wb.map.reveal_at), b = R(wb.map.hide_at);
  const o = Math.min(ramp(t, a, 0.6), 1 - ramp(t, b - 0.6, 0.6));
  if (o <= 0) return null;
  const pos = g.v ? [[0.27, 0.33], [0.73, 0.33], [0.27, 0.47], [0.73, 0.47]] : [[0.3, 0.3], [0.7, 0.3], [0.3, 0.56], [0.7, 0.56]];
  const P = Object.fromEntries(wb.map.nodes.map((n, i) => [n.id, { x: pos[i][0] * g.W, y: pos[i][1] * g.H, k: ramp(t, a + 0.5 + i * 0.6, 0.5), n }]));
  const nw = (g.v ? 430 : 520) * g.u, nh = 130 * g.u;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Paper o={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.18 : 70 * g.u, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 54 * g.u, color: INK, letterSpacing: 4 * g.u }}>{wb.map.title}</div>
      <svg width={g.W} height={g.H} style={{ position: "absolute", inset: 0 }}>
        {wb.map.links.map(([f, to, lab], i) => {
          const A = P[f], B = P[to], k = ramp(t, a + 3.2 + i * 0.5, 0.6);
          if (!A || !B || k <= 0) return null;
          const x2 = A.x + (B.x - A.x) * k, y2 = A.y + (B.y - A.y) * k;
          return (
            <g key={i}>
              <line x1={A.x} y1={A.y + (A.y < B.y ? nh / 2 : -nh / 2)} x2={x2} y2={y2 + (A.y < B.y ? -nh / 2 : nh / 2) * k} stroke={INK} strokeWidth={5 * g.u} strokeDasharray={`${16 * g.u} ${12 * g.u}`} opacity={0.6} />
              <text x={(A.x + B.x) / 2 + 18 * g.u} y={(A.y + B.y) / 2} fontFamily={SANS} fontSize={26 * g.u} fill={MUTED} opacity={k}>{lab}</text>
            </g>
          );
        })}
      </svg>
      {Object.values(P).map(({ x, y, k, n }) => (
        <div key={n.id} style={{ position: "absolute", left: x - nw / 2, top: y - nh / 2, width: nw, height: nh, borderRadius: 26 * g.u, background: "#fff", border: `${6 * g.u}px solid ${VCOL[n.verdict]}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 * g.u, opacity: k, transform: `scale(${0.9 + 0.1 * k})`, boxSizing: "border-box" }}>
          <div style={{ width: 26 * g.u, height: 26 * g.u, borderRadius: "50%", background: VCOL[n.verdict], flexShrink: 0 }} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (g.v ? 36 : 40) * g.u, color: INK, whiteSpace: "nowrap" }}>{n.text}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.52 : g.H * 0.68, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40 * g.u, color: "#2f8f5b", opacity: ramp(t, a + 4.5, 0.6) }}>{wb.map.caption}</div>
    </AbsoluteFill>
  );
};

// ---------- A 反應鏡頭 ----------
// kind：phone（群組＋房貸單＋計算機）／chair（空椅子＋計算機）／hands（手停在書頁）／window（窗外遠處一盞燈）
// freeze＝熱氣停住的時間；push＝推近幅度
export const ReactionShot: React.FC<{ t: number; g: Geo; a: number; b: number; kind: "phone" | "chair" | "hands" | "window"; freeze?: [number, number]; push?: number }> = ({ t, g, a, b, kind, freeze, push = 0.06 }) => {
  const o = Math.min(ramp(t, a, 0.35), 1 - ramp(t, b - 0.35, 0.35));
  if (o <= 0) return null;
  const k = interpolate(t, [a, b], [0, 1], cl);
  const z = 1 + push * k;
  const frozen = freeze && t >= freeze[0] && t < freeze[1];
  const st = frozen ? freeze![0] : t;
  const bar = (g.v ? 0.06 : 0.09) * g.H;
  const steam = (i: number, cx: number, cy: number) => {
    const p = (st * 0.3 + i * 0.33) % 1;
    return <path key={i} d={`M ${cx + i * 40} ${cy} c -30 -50 30 -80 0 -130`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.3 * Math.sin(p * Math.PI)} transform={`translate(0 ${-p * 60})`} />;
  };
  return (
    <AbsoluteFill style={{ opacity: o, background: "#070b1c", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.25 * z})` }}>
        <Img src={staticFile("feelful/reading05/night_bg.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${kind === "window" ? 6 : 16}px) brightness(${kind === "window" ? 0.85 : 0.7})` }} />
      </AbsoluteFill>
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" width={g.W} height={g.H} style={{ position: "absolute", inset: 0 }}>
        <g transform={g.v ? `translate(960 430) scale(${0.72 * z}) translate(-960 -600)` : `translate(960 600) scale(${z}) translate(-960 -600)`}>
          {kind !== "window" ? <rect y={660} width={1920} height={420} fill="#2a1a10" opacity={0.85} /> : null}
          {kind === "phone" ? (
            <>
              <g transform="translate(600 610) rotate(-8)" opacity={0.8} filter="blur(3px)">
                <rect width={440} height={320} rx={6} fill="#efe7d6" />
                <rect x={26} y={28} width={220} height={24} fill="#9a8f7c" />
                {[0, 1, 2].map((i) => <rect key={i} x={26} y={86 + i * 30} width={380 - i * 30} height={10} fill="#c9bfab" />)}
                <text x={26} y={250} fontFamily={SANS} fontSize={36} fontWeight={700} fill="#b8323a">本期應繳 NT$ 38,420</text>
              </g>
              <g transform="translate(850 360) rotate(4)">
                <rect width={330} height={560} rx={44} fill="#111" />
                <rect x={14} y={14} width={302} height={532} rx={32} fill="#1d2435" />
                <rect x={14} y={14} width={302} height={74} rx={32} fill="#2a3350" />
                <text x={36} y={62} fontFamily={SANS} fontSize={24} fontWeight={700} fill="#fff">業務部（42）</text>
                <rect x={30} y={118} width={250} height={100} rx={16} fill="#3a4466" />
                <text x={48} y={154} fontFamily={SANS} fontSize={20} fill="#cfd6ee">主管</text>
                <text x={48} y={192} fontFamily={SANS} fontSize={23} fill="#fff">明早九點全員開會</text>
                <rect x={30} y={238} width={262} height={136} rx={16} fill="#3a4466" opacity={ramp(t, a + 1.2, 0.4)} />
                <text x={48} y={276} fontFamily={SANS} fontSize={20} fill="#cfd6ee" opacity={ramp(t, a + 1.2, 0.4)}>小陳</text>
                <text x={48} y={312} fontFamily={SANS} fontSize={23} fill="#fff" opacity={ramp(t, a + 1.2, 0.4)}>聽說要縮編……</text>
                <text x={48} y={348} fontFamily={SANS} fontSize={23} fill="#fff" opacity={ramp(t, a + 1.2, 0.4)}>真的假的？</text>
                <text x={165} y={520} textAnchor="middle" fontFamily="Menlo" fontSize={20} fill="#7f8bb0">23:47 · 已讀</text>
              </g>
              <g transform="translate(1210 640)">
                <rect width={170} height={230} rx={18} fill="#3a3f4a" />
                <rect x={16} y={16} width={138} height={60} rx={6} fill="#c9d9b0" />
                <text x={146} y={60} textAnchor="end" fontFamily="Menlo" fontSize={30} fill="#233">7 個月</text>
                {Array.from({ length: 9 }, (_, i) => <rect key={i} x={18 + (i % 3) * 46} y={92 + Math.floor(i / 3) * 44} width={36} height={34} rx={6} fill="#5b6170" />)}
              </g>
            </>
          ) : null}
          {kind === "chair" ? (
            <>
              <g transform="translate(700 330)" opacity={0.85}>
                <rect x={40} y={0} width={30} height={380} rx={10} fill="#1a120c" />
                <rect x={250} y={0} width={30} height={380} rx={10} fill="#1a120c" />
                <rect x={40} y={20} width={240} height={160} rx={18} fill="#2a1d14" />
                <rect x={10} y={330} width={300} height={40} rx={12} fill="#2a1d14" />
                <rect x={30} y={360} width={24} height={250} fill="#1a120c" /><rect x={266} y={360} width={24} height={250} fill="#1a120c" />
              </g>
              <g transform="translate(1110 700) rotate(6)">
                <rect width={300} height={200} rx={6} fill="#efe7d6" />
                <text x={24} y={56} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#5a4a36">午餐收據</text>
                <text x={24} y={150} fontFamily={SANS} fontSize={42} fontWeight={800} fill="#b8323a">NT$ ？？？</text>
              </g>
            </>
          ) : null}
          {kind === "hands" ? (
            <g transform="translate(960 760)">
              <path d="M -420 0 Q -210 -60 0 -10 L 0 150 Q -210 100 -420 150 Z" fill="#efe4cc" />
              <path d="M 420 0 Q 210 -60 0 -10 L 0 150 Q 210 100 420 150 Z" fill="#f6ecd8" />
              {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={60} x2={360} y1={20 + i * 22} y2={12 + i * 22} stroke="#a8977a" strokeWidth={5} />)}
              {[0, 1, 2, 3, 4].map((i) => <line key={"l" + i} x1={-360} x2={-60} y1={12 + i * 22} y2={20 + i * 22} stroke="#a8977a" strokeWidth={5} />)}
              <g transform="translate(180 40) rotate(-12)">
                <ellipse cx={0} cy={0} rx={110} ry={70} fill="#e9b892" />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 50} y={-150 - (i === 1 || i === 2 ? 20 : 0)} width={40} height={120} rx={20} fill="#e9b892" />)}
              </g>
            </g>
          ) : null}
          {kind === "window" ? (
            <g>
              <rect x={460} y={140} width={1000} height={620} rx={14} fill="none" stroke="#0a1226" strokeWidth={26} />
              <line x1={960} y1={140} x2={960} y2={760} stroke="#0a1226" strokeWidth={14} />
              <circle cx={1210} cy={420} r={40 + 30 * k} fill="#ffd27a" opacity={0.25 + 0.35 * k} filter="blur(18px)" />
              <circle cx={1210} cy={420} r={9} fill="#fff1c9" opacity={0.6 + 0.4 * k} />
            </g>
          ) : null}
          {kind !== "window" && kind !== "hands" ? (
            <g transform="translate(1430 600)">
              {[0, 1].map((i) => steam(i, 50, -20))}
              <rect width={150} height={170} rx={22} fill="#b9763e" />
              <path d="M 150 44 C 214 44 214 134 150 134" stroke="#b9763e" strokeWidth={20} fill="none" />
            </g>
          ) : null}
          {/* 前景雨痕 */}
          {Array.from({ length: 10 }, (_, i) => {
            const x = 200 + random("ar" + i) * 1520, y = ((random("ay" + i) * 900 + t * 160) % 900) + 60;
            return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 120} stroke="rgba(180,200,255,0.16)" strokeWidth={4} />;
          })}
        </g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 52% 58%, transparent 35%, rgba(0,0,0,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
    </AbsoluteFill>
  );
};
