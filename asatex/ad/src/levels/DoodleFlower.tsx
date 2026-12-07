// @ts-nocheck
// 纏繞畫呼吸 EP02 花瓣（11/14）：每一瓣左右兩邊紋路不同；配樂＝小星星每小節倒・60 BPM 靜心 lo-fi 拉丁（時間軸對齊音樂）。
// 規則同 EP01：吸氣＝虛線浮出；吐氣＝章魚走過，走過的地方變實線（這集沿葉脈走，兩邊紋路跟著長出來）。
// 資料 doodle02.json（asatex/doodle/gen_doodle02.py）；聲音 sound_doodle02.py。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import aw from "../kit/awaluz7.gen.js";
import { W, H, caption, cue } from "./OneBreath";
import data from "./doodle02.json";

const FPS = 30, TOTAL = data.total, BR = data.breaths, CAP = data.captions, R0 = data.reveal, END = data.end, PT = data.petals;
export const doodleFlowerDur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);
const INK = "#26202e", DASH = "#7f9a86", SANS = "'PingFang TC','Noto Sans TC',sans-serif", RND = "Montserrat,'Arial Rounded MT Bold',Arial,sans-serif";
const poly = (p) => "M" + p.map(([x, y]) => `${x},${y}`).join(" L");
const lenOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const partial = (pts, cum, f) => {
  const need = cum[cum.length - 1] * clamp(f); let i = 1; while (i < pts.length - 1 && cum[i] < need) i++;
  const r = (need - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [lerp(pts[i - 1][0], pts[i][0], clamp(r)), lerp(pts[i - 1][1], pts[i][1], clamp(r))];
  return { d: poly([...pts.slice(0, i), q]), at: q, dx: pts[i][0] - pts[i - 1][0] };
};
const OUT_CUM = lenOf(data.outline), VEIN_CUM = PT.map((p) => lenOf(p.vein));
const solid = (d, w, fill = false) => `<path d="${d}" fill="${fill ? INK : "none"}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dashed = (d, o, w = 4) => `<g opacity="${o.toFixed(3)}"><path d="${d}" fill="none" stroke="${DASH}" stroke-width="14" opacity="0.2" stroke-linecap="round" filter="url(#df-soft)"/><path d="${d}" fill="none" stroke="${DASH}" stroke-width="${w}" stroke-dasharray="11 13" opacity="0.85" stroke-linecap="round"/></g>`;
const defs = `<defs>${PT.map((p, i) => `<clipPath id="df-L${i}"><path d="${poly(p.halfL)} Z"/></clipPath><clipPath id="df-R${i}"><path d="${poly(p.halfR)} Z"/></clipPath><clipPath id="df-P${i}"><path d="${poly(p.edge)} Z"/></clipPath>`).join("")}
  <filter id="df-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="df-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ece4"/><stop offset="1" stop-color="#cfdcd2"/></linearGradient></defs>`;
const desk = `<rect width="${W}" height="${H}" fill="url(#df-bg)"/><rect x="104" y="514" width="880" height="880" rx="44" fill="#000" opacity="0.10" filter="url(#df-soft)"/><rect x="100" y="500" width="880" height="880" rx="44" fill="#f7f4ec"/>`;
// 紋路：只畫到 u（沿葉脈 0..1）為止
const patSvg = (els, u, clip) => `<g clip-path="url(#${clip})">${els.map((e) => {
  const f = clamp((u - e.s0) / Math.max(0.01, e.s1 - e.s0)); if (f <= 0) return "";
  if (e.fill || e.pts.length < 20 || e.s1 - e.s0 < 0.1) return `<g opacity="${ease(f * 1.5).toFixed(3)}">${solid(poly(e.pts), e.w, e.fill)}</g>`;
  return solid(partial(e.pts, lenOf(e.pts), f).d, e.w);
}).join("")}</g>`;
const patDash = (els, clip, o) => `<g clip-path="url(#${clip})" opacity="${o.toFixed(3)}">${els.map((e) => `<path d="${poly(e.pts)}" fill="none" stroke="${DASH}" stroke-width="2.5" stroke-dasharray="6 8"/>`).join("")}</g>`;
const OS = 0.14;
const octoAt = (p, state, pose, fill, flip, t, walk) => aw.awaluz7({ x: p[0], y: p[1] - 360 * OS * 0.92 - (walk ? 5 * Math.abs(Math.sin(t * 7)) : 0), s: OS, state, pose, fill, f: Math.round(t * 30), flip });
const bubbles = (x, y, t) => [0, 1, 2].map((j) => { const u = (t * 0.7 + j / 3) % 1; return `<circle cx="${(x + 30 + Math.sin(u * 6 + j) * 8).toFixed(1)}" cy="${(y - 70 - u * 90).toFixed(1)}" r="${(4 + j * 2) * (1 - u * 0.4)}" fill="none" stroke="#7fb8e8" stroke-width="2.5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
const big = (lang, zh, en, col, sub) => `<text x="540" y="250" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-weight="900" font-size="${lang === "zh" ? 84 : 70}" fill="#fff" stroke="${col}" stroke-width="14" paint-order="stroke">${L(lang, zh, en)}</text>` +
  (sub ? `<text x="540" y="322" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" letter-spacing="4" fill="${col}">${sub}</text>` : "");
const centerSvg = (o) => `<g opacity="${o.toFixed(3)}"><circle cx="${data.cx}" cy="${data.cy}" r="${data.center[0].length ? 44 : 44}" fill="#f7f4ec"/>${data.center.map((c, i) => solid(poly(c), i ? 3 : 5, false)).join("")}${data.center.slice(1).map((c) => `<path d="${poly(c)} Z" fill="${INK}" opacity="0.85"/>`).join("")}</g>`;
const startOf = (k) => (k === "outline" ? data.outline[0] : PT[+k.slice(1)].vein[0]);
const endOf = (k) => (k === "outline" ? data.outline[data.outline.length - 1] : PT[+k.slice(1)].vein[PT[+k.slice(1)].vein.length - 1]);

export const DoodleFlower: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS;
  const cur = BR.find((b) => t >= b.a && t < b.b), ph = cur ? (t < cur.m ? "in" : "out") : null;
  const u = cur ? (ph === "in" ? (t - cur.a) / (cur.m - cur.a) : (t - cur.m) / (cur.b - cur.m)) : 0;
  const done = BR.filter((b) => t >= b.b).map((b) => b.s);
  const shade = ease((t - R0) / 3);
  let g = desk;
  // 陰影（揭曉時長出來）：花後面一圈影子＋每瓣葉脈和邊緣的鉛筆灰
  if (shade > 0) g += `<g opacity="${shade.toFixed(3)}"><path d="${poly(data.outline)} Z" fill="#8d877f" opacity="0.35" transform="translate(10,14)" filter="url(#df-soft)"/></g>`;
  if (done.includes("outline") || (cur && cur.s === "outline" && ph === "out")) g += `<path d="${poly(data.outline)} Z" fill="#fbf9f3" opacity="${done.includes("outline") ? 1 : ease(u)}"/>`;
  PT.forEach((p, i) => {
    const k = `p${i}`;
    if (done.includes(k)) g += patSvg(p.patL, 1, `df-L${i}`) + patSvg(p.patR, 1, `df-R${i}`) + solid(poly(p.vein), 4);
    if (shade > 0) g += `<g clip-path="url(#df-P${i})" opacity="${shade.toFixed(3)}"><path d="${poly(p.vein)}" stroke="#8d877f" stroke-width="44" fill="none" opacity="0.4" filter="url(#df-soft)"/><path d="${poly(p.edge)} Z" stroke="#8d877f" stroke-width="40" fill="none" opacity="0.45" filter="url(#df-soft)"/></g>`;
  });
  let octoPos = data.outline[0], state = "ready", pose = "wave", fill = 0.4, flip = false, walking = false;
  for (const k of done) octoPos = endOf(k);
  if (done.includes("outline")) g += solid(poly(data.outline) + " Z", 6) + centerSvg(1);
  if (cur) {
    const k = cur.s, prev = BR[cur.i - 1], from = prev ? endOf(prev.s) : startOf(k), s0 = startOf(k);
    if (ph === "in") {
      const ap = ease(u * 1.6);
      if (k === "outline") g += dashed(poly(data.outline) + " Z", ap);
      else { const p = PT[+k.slice(1)], i = +k.slice(1); g += dashed(poly(p.vein), ap) + patDash(p.patL, `df-L${i}`, ap * 0.45) + patDash(p.patR, `df-R${i}`, ap * 0.45); }
      const hop = ease(u / 0.35);
      octoPos = [lerp(from[0], s0[0], hop), lerp(from[1], s0[1], hop) - Math.sin(Math.PI * clamp(u / 0.35)) * 120];
      state = "in"; pose = u < 0.35 ? "jump" : "stretch"; fill = 0.2 + 0.75 * ease(u);
    } else {
      const w = ease(u) * 0.15 + u * 0.85;
      if (k === "outline") { const pp = partial(data.outline, OUT_CUM, w); g += dashed(poly(data.outline) + " Z", 1 - ease(u) * 0.4) + solid(pp.d, 6) + centerSvg(clamp((u - 0.85) / 0.15)); octoPos = pp.at; flip = pp.dx < 0; }
      else {
        const i = +k.slice(1), p = PT[i], pp = partial(p.vein, VEIN_CUM[i], w);
        g += patDash(p.patL, `df-L${i}`, 0.45 * (1 - w)) + patDash(p.patR, `df-R${i}`, 0.45 * (1 - w)) + dashed(poly(p.vein), 1 - w) + patSvg(p.patL, w, `df-L${i}`) + patSvg(p.patR, w, `df-R${i}`) + solid(pp.d, 4);
        octoPos = pp.at; flip = pp.dx < 0;
      }
      state = "out"; pose = "idle"; walking = true; fill = 0.95 - 0.75 * ease(u);
    }
  }
  if (done.includes("outline")) g += solid(poly(data.outline) + " Z", 6) + centerSvg(1);
  if (t >= R0) {
    const ru = ease((t - R0) / 0.8), from = endOf(BR[BR.length - 1].s);
    octoPos = [lerp(from[0], 880, ru), lerp(from[1], 1345, ru) - Math.sin(Math.PI * clamp((t - R0) / 0.8)) * 160];
    state = Math.floor(t * 2) % 7 === 0 ? "out" : "happy"; pose = ru < 1 ? "jump" : "wave";
    g += `<text x="170" y="1330" font-family="Snell Roundhand,cursive" font-size="36" fill="${INK}" opacity="${clamp((t - R0 - 0.6) / 0.6)}">A7</text>`;
  } else if (!cur) { state = t % 3.4 < 0.15 ? "out" : "ready"; pose = "wave"; }
  let fg = defs + g + octoAt(octoPos, state, pose, fill, flip, t, walking) + (walking ? bubbles(octoPos[0], octoPos[1], t) : "");
  if (cur) {
    const cnt = ph === "in" ? Math.min(4, Math.floor(u * 4) + 1) : Math.min(6, Math.floor(u * 6) + 1);
    fg += ph === "in" ? big(lang, `吸 ${cnt}`, `In ${cnt}`, "#4f8a63", L(lang, "INHALE · 虛線浮出來", "SEE THE NEXT LINE")) : big(lang, `吐 ${cnt}`, `Out ${cnt}`, "#28a8d8", L(lang, "EXHALE · 走過變成線", "WALK IT INTO INK"));
    fg += `<text x="540" y="1460" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="800" fill="#4f6a58">${L(lang, `第 ${cur.i + 1} / ${BR.length} 口`, `Breath ${cur.i + 1} / ${BR.length}`)}</text>`;
  } else if (t < data.intro) fg += `<g opacity="${clamp((t - 0.6) / 0.6)}">${big(lang, "吐一口氣，畫一筆", "Breathe out, draw a line", "#4f8a63", L(lang, "EP2 · 花瓣", "EP2 · FLOWER"))}</g>` +
    `<g opacity="${clamp((t - 3) / 0.8)}"><text x="540" y="1460" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="38" font-weight="700" fill="#4f6a58">${L(lang, "每一瓣，左右兩種紋路", "Each petal: two patterns")}</text></g>`;
  else if (t >= R0 && t < END) fg += `<g opacity="${clamp((t - R0 - 0.3) / 0.5)}">${cue(lang, L(lang, "畫好了！", "Done!"), 300, "#fff6a8")}</g>`;
  const cap = CAP.find((c) => t >= c.a && t < c.b), co = cap ? Math.min(clamp((t - cap.a) / 0.3), clamp((cap.b - t) / 0.3)) : 0;
  if (cap && t < END) fg += `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1700)}</g>`;
  fg += `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#4f8a63" opacity="0.7">FEELFUL</text>`;
  const endO = clamp((t - END) / 0.6);
  if (endO > 0) fg += `<g opacity="${endO.toFixed(2)}"><rect width="${W}" height="${H}" fill="#1f2230" opacity="0.86"/>` +
    `<text x="540" y="560" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 70 : 60}" font-weight="900" fill="#fff6a8">${L(lang, "吐一口氣，畫一筆", "Doodle Breath")}</text>` +
    `<text x="540" y="640" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="800" fill="#fff" opacity="0.85">EP2 · ${L(lang, "花瓣", "Flower")}</text>` +
    `<text x="540" y="1180" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 44 : 38}" font-weight="800" fill="#fff">${L(lang, "下次換一個圖案，一起畫", "New pattern next time. Draw with us")}</text>` +
    `<text x="540" y="1640" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff" opacity="0.85">Feelful · ${L(lang, "給自己一分鐘，好好呼吸", "Give yourself one minute to breathe")}</text></g>`;
  const dark = Math.max(1 - ease(t / 0.6), ease((t - TOTAL + 1) / 1));
  if (dark > 0.001) fg += `<rect width="${W}" height="${H}" fill="#14151c" opacity="${dark.toFixed(3)}"/>`;
  return (
    <AbsoluteFill style={{ background: "#dfe8e1" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: fg }} />
      {endO > 0 && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: 390, top: 760, width: 300, opacity: endO }} />}
    </AbsoluteFill>
  );
};
