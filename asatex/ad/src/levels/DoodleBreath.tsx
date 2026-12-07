// @ts-nocheck
// 纏繞畫呼吸 Short EP01 愛心（11/14 用戶「心形 Short 背景音樂 動作音樂 做成影片」）。
// 規則：吸氣＝紙上淡淡浮出虛線；吐氣＝章魚走在線上，走過的地方變深色實線。
// 時間軸＋筆畫 doodle.json（asatex/doodle/gen_doodle.py）；聲音 sound_doodle.py；靜態分鏡 asatex/doodle/frames.js。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import aw from "../kit/awaluz7.gen.js";
import { W, H, caption, cue } from "./OneBreath";
import data from "./doodle.json";

const FPS = 30, TOTAL = data.total, S = data.strokes, BR = data.breaths, CAP = data.captions, FF = data.ff, R0 = data.reveal, END = data.end;
export const doodleDur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);
const INK = "#26202e", DASH = "#8e83b0", SANS = "'PingFang TC','Noto Sans TC',sans-serif", RND = "Montserrat,'Arial Rounded MT Bold',Arial,sans-serif";
const poly = (p) => "M" + p.map(([x, y]) => `${x},${y}`).join(" L");

// 每條筆畫的累積長度（算章魚走到哪）
const LEN = {};
const lenOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
for (const k in S) LEN[k] = lenOf(S[k].pts);
LEN.__heart = lenOf(data.heart);
const partial = (pts, cum, f) => {
  const need = cum[cum.length - 1] * clamp(f); let i = 1; while (i < pts.length - 1 && cum[i] < need) i++;
  const r = (need - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [lerp(pts[i - 1][0], pts[i][0], clamp(r)), lerp(pts[i - 1][1], pts[i][1], clamp(r))];
  return { d: poly([...pts.slice(0, i), q]), at: q, dx: pts[i][0] - pts[i - 1][0] };
};
const solid = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dashed = (d, o) => `<g opacity="${o.toFixed(3)}"><path d="${d}" fill="none" stroke="${DASH}" stroke-width="16" opacity="0.2" stroke-linecap="round" filter="url(#db-soft)"/><path d="${d}" fill="none" stroke="${DASH}" stroke-width="4" stroke-dasharray="12 14" opacity="0.8" stroke-linecap="round"/></g>`;
const HEART = poly(data.heart) + " Z";
const DIVTAIL = data.div.slice(1).map(([x, y]) => `L${x},${y}`).join(" ");
const DIVD = poly(data.div);
const [dx0, dy0] = data.div[0], tip = data.div[data.div.length - 1];
const defs = `<defs><clipPath id="db-h"><path d="${HEART}"/></clipPath>
  <clipPath id="db-L"><path d="M${dx0},${dy0 - 400} L${dx0},${dy0} ${DIVTAIL} L${tip[0]},${tip[1] + 60} L60,${tip[1] + 60} L60,${dy0 - 400} Z"/></clipPath>
  <clipPath id="db-R"><path d="M${dx0},${dy0 - 400} L${dx0},${dy0} ${DIVTAIL} L${tip[0]},${tip[1] + 60} L1020,${tip[1] + 60} L1020,${dy0 - 400} Z"/></clipPath>
  <filter id="db-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <linearGradient id="db-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e4f4"/><stop offset="1" stop-color="#d6dcef"/></linearGradient></defs>`;
const desk = `<rect width="${W}" height="${H}" fill="url(#db-bg)"/><rect x="104" y="514" width="880" height="880" rx="44" fill="#000" opacity="0.10" filter="url(#db-soft)"/><rect x="100" y="500" width="880" height="880" rx="44" fill="#f7f2e8"/>`;
// 章魚：站在筆尖上（原點在頭中心，觸手往下約 360*s）
const OS = 0.14;
const octoAt = (p, state, pose, fill, flip, t) => aw.awaluz7({ x: p[0], y: p[1] - 360 * OS * 0.92 - (pose === "walk" ? 5 * Math.abs(Math.sin(t * 7)) : 0), s: OS, state, pose: pose === "walk" ? "idle" : pose, fill, f: Math.round(t * 30), flip });
const bubbles = (x, y, t) => [0, 1, 2].map((j) => { const u = (t * 0.7 + j / 3) % 1; return `<circle cx="${(x + 30 + Math.sin(u * 6 + j) * 8).toFixed(1)}" cy="${(y - 70 - u * 90).toFixed(1)}" r="${(4 + j * 2) * (1 - u * 0.4)}" fill="none" stroke="#7fb8e8" stroke-width="2.5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
const childrenOf = (k) => Object.keys(S).filter((c) => S[c].parent === k);
const drawStroke = (k) => (k.startsWith("sp") || k === "bigspiral" ? `<g clip-path="url(#db-h)"><g clip-path="url(#db-R)">${solid(poly(S[k].pts), S[k].w)}</g></g>` : k.startsWith("wave") ? `<g clip-path="url(#db-h)"><g clip-path="url(#db-L)">${solid(poly(S[k].pts), S[k].w)}</g></g>` : solid(poly(S[k].pts), S[k].w));
const startOf = (k) => (k === "shade" ? data.heart[0] : S[k].pts[0]);
const endOf = (k) => (k === "shade" ? data.heart[data.heart.length - 1] : S[k].pts[S[k].pts.length - 1]);
const big = (lang, zh, en, col, sub) => `<text x="540" y="250" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-weight="900" font-size="${lang === "zh" ? 84 : 70}" fill="#fff" stroke="${col}" stroke-width="14" paint-order="stroke">${L(lang, zh, en)}</text>` +
  (sub ? `<text x="540" y="322" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" letter-spacing="4" fill="${col}">${sub}</text>` : "");

export const DoodleBreath: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS;
  const cur = BR.find((b) => t >= b.a && t < b.b), ph = cur ? (t < cur.m ? "in" : "out") : null;
  const u = cur ? (ph === "in" ? (t - cur.a) / (cur.m - cur.a) : (t - cur.m) / (cur.b - cur.m)) : 0;
  const done = BR.filter((b) => t >= b.b).map((b) => b.s);
  const shadeU = done.includes("shade") ? 1 : cur && cur.s === "shade" && ph === "out" ? ease(u) : 0;
  let g = desk;
  // 陰影＋右區黑底（最後一口吐氣慢慢長出來）
  if (shadeU > 0) g += `<g clip-path="url(#db-h)" opacity="${shadeU.toFixed(3)}"><g clip-path="url(#db-R)"><rect width="${W}" height="${H}" fill="${INK}"/></g>
    <path d="${HEART}" fill="none" stroke="#8d877f" stroke-width="70" opacity="0.5" filter="url(#db-soft)"/><path d="${DIVD}" fill="none" stroke="#8d877f" stroke-width="50" opacity="0.45" filter="url(#db-soft)"/></g>`;
  const spiralBase = (k) => (shadeU > 0 && S[k].c ? `<g clip-path="url(#db-h)"><g clip-path="url(#db-R)" opacity="${shadeU.toFixed(3)}"><circle cx="${S[k].c[0]}" cy="${S[k].c[1]}" r="${S[k].c[2] + 2}" fill="#f7f2e8"/></g></g>` : "");
  const bigBase = shadeU > 0 ? `<g clip-path="url(#db-h)" opacity="${shadeU.toFixed(3)}"><circle cx="${data.big[0]}" cy="${data.big[1]}" r="${data.big[2] + 3}" fill="#f7f2e8"/></g>` : "";
  // 已完成的筆畫
  let octoPos = startOf(BR[0].s), state = "ready", pose = "idle", flip = false, fill = 0.4, walking = false;
  for (const k of done) {
    if (k === "shade") continue;
    g += (k === "bigspiral" ? bigBase : "") + drawStroke(k) + childrenOf(k).map(drawStroke).join("");
    octoPos = endOf(k);
  }
  // 快轉：其餘波浪、捲鬚、小螺旋一個接一個長出來
  if (t >= FF.a) {
    const N = data.ffItems.length, fu = clamp((t - FF.a) / (FF.b - FF.a)) * N;
    data.ffItems.forEach((k, j) => {
      const p = clamp(fu - j * 0.92);
      if (p <= 0) return;
      const pp = partial(S[k].pts, LEN[k], p), clip = k.startsWith("sp") ? "db-R" : "db-L";
      g += spiralBase(k) + `<g clip-path="url(#db-h)"><g clip-path="url(#${clip})">${solid(pp.d, S[k].w)}</g></g>`;
      if (t < FF.b && p < 1) octoPos = pp.at;
    });
    if (t < FF.b) { state = "happy"; pose = "jump"; }
  }
  // 這一口
  if (cur) {
    const k = cur.s, pts = k === "shade" ? data.heart : S[k].pts, cum = k === "shade" ? LEN.__heart : LEN[k];
    const prev = BR[cur.i - 1], from = cur.i === 4 + 1 ? octoPos : prev ? (prev.s === "shade" ? data.heart[0] : endOf(prev.s)) : startOf(k);
    if (ph === "in") {
      const appear = ease(u * 1.6);
      g += k === "shade" ? `<path d="${HEART}" fill="none" stroke="#8d877f" stroke-width="40" opacity="${(0.25 * appear * (0.7 + 0.3 * Math.sin(t * 3))).toFixed(3)}" filter="url(#db-soft)"/>` + dashed(HEART, appear * 0.6) : dashed(poly(pts), appear);
      const hop = ease(u / 0.35), s0 = startOf(k);
      octoPos = [lerp(from[0], s0[0], hop), lerp(from[1], s0[1], hop) - Math.sin(Math.PI * clamp(u / 0.35)) * 120];
      state = "in"; pose = u < 0.35 ? "jump" : "stretch"; fill = 0.2 + 0.75 * ease(u);
    } else {
      const pp = partial(pts, cum, ease(u) * 0.15 + u * 0.85);
      if (k !== "shade") g += dashed(poly(pts), 1 - ease(u) * 0.3) + (k === "bigspiral" ? bigBase : "") + (k.startsWith("wave") || k === "bigspiral" ? `<g clip-path="url(#db-h)"><g clip-path="url(#db-${k === "bigspiral" ? "R" : "L"})">${solid(pp.d, S[k].w)}</g></g>` : solid(pp.d, S[k].w));
      else g += `<path d="${pp.d}" fill="none" stroke="#8d877f" stroke-width="22" opacity="0.5" stroke-linecap="round" filter="url(#db-soft)"/>`;
      childrenOf(k).forEach((c) => { const cu = clamp((u - S[c].at) / 0.12); if (cu > 0) g += `<g clip-path="url(#db-h)"><g clip-path="url(#db-L)">${solid(partial(S[c].pts, LEN[c], cu).d, S[c].w)}</g></g>`; });
      octoPos = pp.at; flip = pp.dx < 0; state = "out"; pose = "walk"; walking = true; fill = 0.95 - 0.75 * ease(u);
    }
  }
  // 外框與分隔線在陰影之上再描一次（陰影時才需要）
  if (shadeU > 0) g += solid(HEART, 7) + solid(DIVD, 5);
  // 揭曉：簽名＋章魚跳到右下角揮手
  if (t >= R0) {
    const ru = ease((t - R0) / 0.8);
    octoPos = [lerp(data.heart[0][0], 870, ru), lerp(data.heart[0][1], 1340, ru) - Math.sin(Math.PI * clamp((t - R0) / 0.8)) * 160];
    state = Math.floor(t * 2) % 7 === 0 ? "out" : "happy"; pose = ru < 1 ? "jump" : "wave";
    g += `<text x="370" y="1270" font-family="Snell Roundhand,cursive" font-size="36" fill="${INK}" opacity="${clamp((t - R0 - 0.6) / 0.6)}" transform="rotate(-12 370 1270)">A7</text>`;
  } else if (!cur && t < FF.a) { state = t % 3.4 < 0.15 ? "out" : "ready"; pose = "wave"; }
  let fg = defs + g + octoAt(octoPos, state, pose, fill, flip, t) + (walking ? bubbles(octoPos[0], octoPos[1], t) : "");
  // 標題列
  if (cur) {
    const cnt = ph === "in" ? Math.min(4, Math.floor(u * 4) + 1) : Math.min(6, Math.floor(u * 6) + 1);
    fg += ph === "in" ? big(lang, `吸 ${cnt}`, `In ${cnt}`, "#6a3fd8", L(lang, "INHALE · 虛線浮出來", "SEE THE NEXT LINE")) : big(lang, `吐 ${cnt}`, `Out ${cnt}`, "#28a8d8", L(lang, "EXHALE · 走過變成線", "WALK IT INTO INK"));
    fg += `<text x="540" y="1460" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="800" fill="#6a5a90">${L(lang, `第 ${cur.i + 1} / ${BR.length} 口`, `Breath ${cur.i + 1} / ${BR.length}`)}</text>`;
  } else if (t >= FF.a && t < FF.b) fg += big(lang, "▶▶ 快轉", "▶▶ Fast forward", "#e0679a", L(lang, "一口氣一筆", "ONE BREATH · ONE LINE"));
  else if (t < data.intro) fg += `<g opacity="${clamp((t - 0.4) / 0.5)}">${big(lang, "吐一口氣，畫一筆", "Breathe out, draw a line", "#6a3fd8", "DOODLE BREATH")}</g>`;
  else if (t >= R0 && t < END) fg += `<g opacity="${clamp((t - R0 - 0.3) / 0.5)}">${cue(lang, L(lang, "畫好了！", "Done!"), 300, "#fff6a8")}</g>`;
  const cap = CAP.find((c) => t >= c.a && t < c.b), co = cap ? Math.min(clamp((t - cap.a) / 0.3), clamp((cap.b - t) / 0.3)) : 0;
  if (cap && t < END) fg += `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1700)}</g>`;
  fg += `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#6a3fd8" opacity="0.7">FEELFUL</text>`;
  const endO = clamp((t - END) / 0.6);
  if (endO > 0) fg += `<g opacity="${endO.toFixed(2)}"><rect width="${W}" height="${H}" fill="#1f2230" opacity="0.86"/>` +
    `<text x="540" y="560" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 70 : 60}" font-weight="900" fill="#fff6a8">${L(lang, "吐一口氣，畫一筆", "Doodle Breath")}</text>` +
    `<text x="540" y="640" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="800" fill="#fff" opacity="0.85">EP1 · ${L(lang, "愛心", "Heart")}</text>` +
    `<text x="540" y="1180" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 44 : 38}" font-weight="800" fill="#fff">${L(lang, "下次換一個圖案，一起畫", "New pattern next time. Draw with us")}</text>` +
    `<text x="540" y="1640" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff" opacity="0.85">Feelful · ${L(lang, "給自己一分鐘，好好呼吸", "Give yourself one minute to breathe")}</text></g>`;
  const dark = Math.max(1 - ease(t / 0.6), ease((t - TOTAL + 1) / 1));
  if (dark > 0.001) fg += `<rect width="${W}" height="${H}" fill="#14151c" opacity="${dark.toFixed(3)}"/>`;
  return (
    <AbsoluteFill style={{ background: "#e3e0f0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: fg }} />
      {endO > 0 && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: 390, top: 760, width: 300, opacity: endO }} />}
    </AbsoluteFill>
  );
};
