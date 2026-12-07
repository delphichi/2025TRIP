// @ts-nocheck
// EP10 自律神經呼吸・家族版 15 分鐘（11/12 用戶：讓章魚家族一起；「做成影片」）。場景沿用 Nerve10，主角紅斑只在 Awaluz7 身上。
// 家族＝Calmar4 淺藍小烏賊、Sereno6 淺紫軟絲、Aire8 淡綠小卷、寵物小扇貝 Operla（設計在 FamilySheet.tsx）。
// 時間表 nerve10.json（asatex/nerve/gen_nerve10.py 產生，聲音 sound_nerve10.py 讀同一份）：
//   主角＝breaths；每位家人＝自己的吐氣時間 ev（對上拍 syncAt 之後＝跟主角同一口）。看得到的平靜＝呼吸同步＋右上「同步 N/4」。
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { nerveScene } from "./Nerve10";
import { Squid } from "../Squid";
import { Scallop } from "../Scallop";
import { LOOKS } from "../FamilySheet";
import data from "./nerve10.json";

const FPS = 30, W = 1920, H = 1080;
const TOTAL = data.total, BR = data.breaths, CAP = data.captions, FREE = data.free, SEG3 = data.seg3;
export const nerve10Dur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const svg = (el) => renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg">{el}</svg>).replace(/^<svg[^>]*>|<\/svg>$/g, "");
const last = (arr, t, key = (x) => x) => { let lo = 0, hi = arr.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (key(arr[m]) <= t) { i = m; lo = m + 1; } else hi = m - 1; } return i; };

// 主角呼吸：lv 吸飽程度、ex 吐氣遮罩（泡泡）、phase
export const mainBreath = (t) => {
  if (t >= FREE) return { lv: 0.35 + 0.15 * Math.sin((t - FREE) / 2), ex: 0.25, phase: "free" };
  const i = last(BR, t, (b) => b[0]); if (i < 0) return { lv: 0.15, ex: 0, phase: "pre" };
  const [s, a, e, kind] = BR[i], x = t - s;
  if (x < a) return { lv: kind === "sigh" ? (x < 2 ? 0.75 * ease(x / 2) : 0.75 + 0.25 * ease(x - 2)) : ease(x / a), ex: 0, phase: "in" };
  if (x < a + e) { const u = (x - a) / e; return { lv: 1 - ease(u), ex: Math.min(1, u * 8, (1 - u) * 4), phase: "out" }; }
  return { lv: 0, ex: 0, phase: "gap" };
};
// 家人呼吸：照自己的吐氣時間表
const FAM = data.family.map((m, i) => ({ ...m, look: LOOKS[m.id], col: ["#7fc8ff", "#c7a8ff", "#a8f0c0"][i],
  p0: [[420, 560, 0.30], [1530, 600, 0.30], [1330, 300, 0.24]][i], p2: [[540, 0, 0.40], [1360, 0, 0.40], [1690, 60, 0.32]][i] }));
const memberBreath = (m, t) => {
  const ev = m.ev, i = last(ev, t);
  if (i < 0) return { lv: ease(t / ev[0]), ex: 0 };
  const e0 = ev[i], e1 = ev[i + 1] ?? e0 + 10;
  if (t >= FREE && i === ev.length - 1) return { lv: mainBreath(t).lv, ex: 0.2 };
  const main = e0 >= m.syncAt ? BR[last(BR, e0 + 0.01, (b) => b[0] + b[1])] : null;
  const exDur = main ? main[2] : 0.55 * (e1 - e0), x = t - e0;
  if (x < exDur) { const u = x / exDur; return { lv: 1 - ease(u), ex: Math.min(1, u * 8, (1 - u) * 4), out: true }; }
  return { lv: ease((x - exDur) / Math.max(0.5, e1 - e0 - exDur)), ex: 0, out: false };
};
// 主角表情（11/12）：吸＝睜眼 O 嘴｜嘆息補吸＝專注｜吐＝閉眼吹泡｜空檔＝微笑；家人對上拍、扇貝打開 → 開心 3 秒
const mainFace = (t) => {
  if (t >= FREE) return "rest";
  if (FAM.some((m) => t >= m.syncAt && t < m.syncAt + 3) || (t >= data.bell && t < data.bell + 3)) return "happy";
  const i = last(BR, t, (b) => b[0]); if (i < 0) return "in";
  const [s0, a, e, kind] = BR[i], x = t - s0;
  if (x < a) return kind === "sigh" && x >= 2 ? "hold" : "in";
  if (x < a + e) return t >= SEG3 && (x - a) / e > 0.65 ? "rest" : "out";
  return "rest";
};
const famPos = (t, oy) => FAM.map((m) => {
  const u = ease((t - m.join) / 160), v = ease((t - SEG3) / 200);
  const midX = lerp(m.p0[0], m.p2[0] + (m.p0[0] > 960 ? 40 : -40), u), midY = lerp(m.p0[1], oy + 20 + m.p2[1], u);
  return { m, x: lerp(midX, m.p2[0], v), y: lerp(midY, oy + m.p2[1], v), k: lerp(m.p0[2], m.p2[2], u) };
});
const tenseOf = (m, t) => (t < m.join ? 1 : t >= m.syncAt ? 0 : 1 - ease((t - m.join) / (m.syncAt - m.join)));

// 電玩元素（用戶 11/12 同意）：右上「同步 N/4」＋隊友對上拍提示，安靜、小、不閃
const hud = (t, lang) => ({ oy }) => {
  const en = lang === "en", pos = famPos(t, oy);
  const on = [true, ...FAM.map((m) => t >= m.syncAt)], n = on.filter(Boolean).length;
  const cols = ["#ff9ecf", ...FAM.map((m) => m.col)];
  let s = `<g font-family="Montserrat, Noto Sans TC, PingFang TC, sans-serif"><text x="1440" y="200" font-size="26" font-weight="800" fill="#ffffff" opacity="0.85">${en ? "IN SYNC" : "同步"} ${n}/4</text>`;
  cols.forEach((c, i) => { s += `<circle cx="${1660 + i * 42}" cy="191" r="14" fill="${on[i] ? c : "none"}" stroke="${c}" stroke-width="4" opacity="${on[i] ? 1 : 0.6}"/>`; });
  s += `</g>`;
  pos.forEach(({ m, x, y, k }) => {
    const a = t - m.syncAt; if (a < 0 || a > 10) return;
    const o = Math.min(1, a, (10 - a) / 1.5);
    const label = en ? `${m.name} in sync ✓` : `隊友同步 · ${m.name} ✓`;
    const w = label.length * (en ? 15 : 22) + 40, by = y + 360 * k + 40;
    s += `<g opacity="${o}" transform="translate(${x},${by})"><rect x="${-w / 2}" y="-26" width="${w}" height="46" rx="23" fill="#0b1030" opacity="0.6"/><rect x="${-w / 2}" y="-26" width="${w}" height="46" rx="23" fill="none" stroke="${m.col}" stroke-width="3"/><text y="7" text-anchor="middle" font-family="Montserrat, Noto Sans TC, PingFang TC, sans-serif" font-size="24" font-weight="800" fill="#ffffff">${label}</text></g>`;
  });
  return s;
};

const family = (t, f) => ({ ox, oy }) => {
  let s = "";
  // 寵物小扇貝：第一、二段殼閉緊；第三段慢慢張開（720 秒那一聲小鈴），之後跟著大家吐泡泡
  const scOpen = ease((t - 680) / 80);
  s += `<g transform="translate(300,860) scale(0.22)">${svg(<Scallop fill={scOpen * (0.6 + 0.4 * mainBreath(t).lv)} phase={scOpen > 0.5 ? "out" : "in"} f={f} />)}</g>`;
  if (scOpen > 0.5) { const ex = mainBreath(t).ex; for (let j = 0; j < 2; j++) { const u = (f / 80 + j / 2) % 1; s += `<circle cx="${300 + Math.sin(u * 6 + j) * 8}" cy="${820 - u * 220}" r="${6 + u * 6}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="${(1 - u) * 0.8 * ex}"/>`; } }
  const pos = famPos(t, oy);
  // 第三段：觸手牽成一串
  const link = ease((t - 700) / 120);
  if (link > 0) {
    const pts = [pos[0], { x: ox, y: oy }, pos[1], pos[2]];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], my = Math.max(a.y, b.y) + 150; s += `<path d="M${a.x},${a.y + 110} Q${(a.x + b.x) / 2},${my} ${b.x},${b.y + 110}" stroke="#e7b8e8" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="2 16" opacity="${0.6 * link}"/>`; }
  }
  pos.forEach(({ m, x, y, k }, i) => {
    const b = memberBreath(m, t), tense = tenseOf(m, t), calm = tense < 0.3;
    if (tense > 0.05) { const r = 230 * k + 40, n = 18; let d = ""; for (let j = 0; j <= n; j++) { const a = (j / n) * Math.PI * 2, rr = r + (j % 2 ? 16 : -8); d += `${j ? "L" : "M"}${(x + Math.cos(a) * rr).toFixed(1)},${(y - 40 + Math.sin(a) * rr).toFixed(1)}`; } s += `<path d="${d}Z" fill="${m.col}" fill-opacity="${0.12 * tense * (0.6 + 0.4 * Math.sin(f / 4 + i * 2))}" stroke="${m.col}" stroke-width="4" opacity="${0.75 * tense}"/>`; }
    else s += `<circle cx="${x}" cy="${y - 40}" r="${230 * k + 60}" fill="${m.col}" opacity="0.06"/>`;
    // 11/12 表情（用戶：要有點變化）：緊繃時 吸＝O 嘴、吐＝睜眼微笑；對上拍後 吸＝睜眼微笑、吐＝閉眼微笑；睜眼時會眨眼；對上拍那刻頭上冒小愛心
    const blink = ((t + i * 1.37) % (3.6 + i * 0.5)) < 0.16;
    let face = calm ? (b.out ? "out" : "ready") : (b.out ? "ready" : "in");
    if (face !== "out" && blink) face = "out";
    if (t >= FREE) face = "out";
    s += `<g transform="translate(${x},${y}) scale(${k})">${svg(<Squid kind={m.id} boy fill={0.2 + 0.7 * b.lv} phase={face} f={f} lively={lerp(0.7, 2.4, tense)} look={m.look} />)}</g>`;
    const hu = t - m.syncAt;
    if (hu >= 0 && hu < 3.5) { const a = Math.min(1, hu / 0.4) * (1 - ease((hu - 2.5) / 1)), hy = y - 300 * k - 40 - 50 * ease(hu / 3.5), hs = 2.4 * (0.8 + 0.2 * Math.sin(hu * 6));
      s += `<g transform="translate(${x + 60},${hy}) scale(${hs})" opacity="${a}"><path d="M0,14 C-26,-4 -16,-24 0,-12 C16,-24 26,-4 0,14 Z" fill="#ff9ecf" stroke="#fff" stroke-width="3"/></g>` +
        [0, 1, 2].map((j) => `<circle cx="${x - 70 + j * 60}" cy="${hy + 10 - 20 * Math.sin(hu * 3 + j)}" r="5" fill="#fff6a8" opacity="${a * 0.9}"/>`).join(""); }
    // 泡泡：只在牠自己吐氣時冒（聽到牠的音＝看到牠冒泡）
    if (b.ex > 0.01) for (let j = 0; j < 4; j++) { const bu = (f / 70 + j / 4 + i * 0.3) % 1; s += `<circle cx="${x + 20 + Math.sin(bu * 9 + j + i) * 18}" cy="${y - 280 * k - bu * 300}" r="${4 + j % 3 * 3}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="${(1 - bu) * 0.75 * b.ex}"/>`; }
  });
  return s;
};

export const nerveFamilyScene = (t, lang = "zh", f = 0, bare = false) => {
  const b = mainBreath(t);
  return nerveScene(t, lang === "none" ? "zh" : lang, f, { state: () => mainFace(t), back: family(t, f), front: bare ? null : hud(t, lang), oy3: 430, br: b, noCap: true, noHud: bare });
};

const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
export const NerveFamily10: React.FC<{ lang?: "zh" | "en" | "none"; at?: number; cover?: boolean }> = ({ lang = "zh", at, cover }) => {
  if (cover) return <NerveCover lang={lang} />;
  const frame = useCurrentFrame(), t = at ?? frame / FPS, f = Math.round(t * FPS);
  const fade = ease(t / 4) * (1 - ease((t - TOTAL + 3) / 3));
  const cap = lang === "none" ? null : CAP.find((c) => !c.pos && t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 1.2) * (1 - ease((t - cap.b + 1.5) / 1.5)) : 0;
  const mc = lang === "none" ? null : CAP.find((c) => c.pos === "mid" && t >= c.a && t < c.b);
  const mo = mc ? ease((t - mc.a) / 0.5) * (1 - ease((t - mc.b + 0.6) / 0.6)) : 0;
  return (
    <AbsoluteFill style={{ background: "#0c1233" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: nerveFamilyScene(t, lang, f, lang === "none") }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", opacity: co }}>
        <div style={{ background: "rgba(11,16,48,.6)", borderRadius: 40, padding: "12px 40px", maxWidth: 1300, textAlign: "center", fontFamily: lang === "zh" ? SANS : RND, fontWeight: 600, fontSize: 34, letterSpacing: lang === "zh" ? 2 : 0.5, color: "#fff" }}>{cap[lang]}</div></div> : null}
      {mc && mo > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", opacity: mo, fontFamily: lang === "zh" ? SANS : RND, fontWeight: 500, fontSize: 54, letterSpacing: lang === "zh" ? 12 : 3, color: "#f2fbff", textShadow: "0 0 18px rgba(127,200,255,.4), 0 2px 12px rgba(0,0,0,.7)" }}>{mc[lang]}</div> : null}
    </AbsoluteFill>
  );
};

/** 封面：結尾全家一起漂起的那一刻＋上方大字 */
const NerveCover: React.FC<{ lang: string }> = ({ lang }) => {
  const en = lang === "en";
  return (
    <AbsoluteFill>
      <NerveFamily10 lang="none" at={812} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(180deg, rgba(12,18,51,.85), rgba(12,18,51,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: en ? 36 : 22, textAlign: "center", fontFamily: en ? RND : SANS, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize: en ? 92 : 90, fontWeight: 800, letterSpacing: en ? 0 : 14, lineHeight: 1.15 }}>{en ? "Calm Down Together" : "一起慢下來"}</div>
        <div style={{ marginTop: en ? 4 : 0, fontSize: en ? 36 : 36, fontWeight: 600, letterSpacing: en ? 1 : 4, color: "#ffc6e4" }}>{en ? "15 min · Nervous System · Physiological Sigh" : "15 分鐘 · 自律神經呼吸 · 生理嘆息"}</div>
      </div>
      <div style={{ position: "absolute", right: 60, bottom: 50, fontFamily: RND, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: "rgba(255,255,255,.7)" }}>FEELFUL</div>
    </AbsoluteFill>
  );
};
