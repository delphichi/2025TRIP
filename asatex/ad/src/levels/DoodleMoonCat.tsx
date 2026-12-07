// @ts-nocheck
// 纏繞畫呼吸 EP03 月亮上的貓（11/14）：配樂 St. Louis Blues 靜心 lo-fi 拉丁（80 BPM，10 口氣 吸4吐8，時間軸對齊音樂）。
// 規則：吸氣＝虛線浮出；吐氣＝章魚走過，走過的地方變實線。資料 doodle03.json（asatex/doodle/gen_doodle03.js，幾何同 frames03.js）。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import aw from "../kit/awaluz7.gen.js";
import { W, H, caption, cue } from "./OneBreath";
import data from "./doodle03.json";

const FPS = 30, TOTAL = data.total, BR = data.breaths, ST = data.steps, CAP = data.captions, R0 = data.reveal, END = data.end;
const INK = data.colors.ink, DASH = data.colors.dash, PAPER = data.colors.paper;
export const doodleMoonCatDur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);
const SANS = "'PingFang TC','Noto Sans TC',sans-serif", RND = "Montserrat,'Arial Rounded MT Bold',Arial,sans-serif";
const poly = (p) => "M" + p.map(([x, y]) => `${x},${y}`).join(" L");
const lenOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const partial = (pts, cum, f) => {
  const need = cum[cum.length - 1] * clamp(f); let i = 1; while (i < pts.length - 1 && cum[i] < need) i++;
  const r = (need - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [lerp(pts[i - 1][0], pts[i][0], clamp(r)), lerp(pts[i - 1][1], pts[i][1], clamp(r))];
  return { d: poly([...pts.slice(0, i), q]), at: q, dx: pts[i][0] - pts[i - 1][0] };
};
const CUM = ST.map((s) => lenOf(s.walk)), MOON_CUM = lenOf(data.moon), CAT_CUM = lenOf(data.cat), TAIL_CUM = lenOf(data.tail);
const CAT_FRAC = CAT_CUM[CAT_CUM.length - 1] / (CAT_CUM[CAT_CUM.length - 1] + TAIL_CUM[TAIL_CUM.length - 1]);
const solid = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dashed = (d, o, w = 5) => `<g opacity="${o.toFixed(3)}"><path d="${d}" fill="none" stroke="${DASH}" stroke-width="16" opacity="0.2" stroke-linecap="round" filter="url(#dm-soft)"/><path d="${d}" fill="none" stroke="${DASH}" stroke-width="${w}" stroke-dasharray="11 13" opacity="0.85" stroke-linecap="round"/></g>`;
const tailShape = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="36" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="26" stroke-linecap="round"/>`;
const defs = `<defs><clipPath id="dm-moon"><path d="${poly(data.moon)} Z"/></clipPath><clipPath id="dm-cat"><path d="${poly(data.cat)} Z"/></clipPath>
  <filter id="dm-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="dm-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2d52"/><stop offset="1" stop-color="#1b1c36"/></linearGradient></defs>`;
const SKYDOTS = [[80, 200], [990, 150], [60, 1650], [1010, 1560], [150, 1820], [940, 1840], [520, 120], [300, 90], [780, 1880]];
const desk = (t) => `<rect width="${W}" height="${H}" fill="url(#dm-bg)"/>` + SKYDOTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#fff" opacity="${(0.35 + 0.3 * Math.sin(t * 1.3 + i * 1.7)).toFixed(2)}"/>`).join("") +
  `<rect x="96" y="414" width="888" height="1100" rx="40" fill="#000" opacity="0.35" filter="url(#dm-soft)"/><rect x="90" y="400" width="900" height="1100" rx="40" fill="${PAPER}"/>`;
const OS = 0.1;
const octoAt = (p, state, pose, fill, flip, t, walk, s = OS) => aw.awaluz7({ x: p[0], y: p[1] - 360 * s * 0.92 - (walk ? 4 * Math.abs(Math.sin(t * 7)) : 0), s, state, pose, fill, f: Math.round(t * 30), flip });
const bubbles = (x, y, t) => [0, 1, 2].map((j) => { const u = (t * 0.6 + j / 3) % 1; return `<circle cx="${(x + 26 + Math.sin(u * 6 + j) * 7).toFixed(1)}" cy="${(y - 50 - u * 80).toFixed(1)}" r="${(3.5 + j * 1.8) * (1 - u * 0.4)}" fill="none" stroke="#7fb8e8" stroke-width="2.5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
const big = (lang, zh, en, col, sub) => `<text x="540" y="230" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-weight="900" font-size="${lang === "zh" ? 84 : 70}" fill="#fff" stroke="${col}" stroke-width="14" paint-order="stroke">${L(lang, zh, en)}</text>` +
  (sub ? `<text x="540" y="302" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" letter-spacing="4" fill="#cfc6f2">${sub}</text>` : "");
// 元件：w 之前實線（剛到的淡入），之後虛線
const elsSvg = (st, w, dashO) => { const c = st.clip ? ` clip-path="url(#dm-${st.clip})"` : "";
  return `<g${c}>${st.els.map((e) => { const f = clamp((w - e.u) / 0.05); return (f < 1 && dashO > 0 ? `<g opacity="${(dashO * (1 - f)).toFixed(3)}">${e.d}</g>` : "") + (f > 0 ? `<g opacity="${f.toFixed(3)}">${e.s}</g>` : ""); }).join("")}</g>`; };
const fillPoly = (st, w) => { const n = Math.max(1, Math.round(40 * clamp(w))); return `<path d="${poly([...st.fillO.slice(0, n + 1), ...st.fillI.slice(0, n + 1).reverse()])} Z" fill="${INK}" clip-path="url(#dm-moon)"/>`; };
const ORDER = [2, 3, 4, 5, 0, 1, 6, 7, 8, 9];

export const DoodleMoonCat: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS;
  const cur = BR.find((b) => t >= b.a && t < b.b), ph = cur ? (t < cur.m ? "in" : "out") : null;
  const u = cur ? (ph === "in" ? (t - cur.a) / (cur.m - cur.a) : (t - cur.m) / (cur.b - cur.m)) : 0;
  const shade = ease((t - R0) / 3);
  let g = desk(t);
  if (shade > 0) g += `<g opacity="${shade.toFixed(3)}"><g clip-path="url(#dm-moon)"><path d="${poly(data.moon.slice(161))}" fill="none" stroke="#8d877f" stroke-width="90" opacity="0.6" filter="url(#dm-soft)"/>${data.seps.map((d) => `<path d="${d}" stroke="#8d877f" stroke-width="30" opacity="0.35" filter="url(#dm-soft)"/>`).join("")}</g>` +
    `<path d="${poly(data.cat.slice(-40))}" fill="none" stroke="#5a544c" stroke-width="40" opacity="0.35" filter="url(#dm-soft)" transform="translate(0,14)"/></g>`;
  let octo = null;
  for (const k of ORDER) {
    const st = ST[k], b = BR[k], isCur = cur && cur.i === k, done = t >= b.b;
    if (!isCur && !done) continue;
    const w = done ? 2 : ph === "in" ? 0 : ease(u) * 0.15 + u * 0.85, ap = done ? 0 : ph === "in" ? ease(u * 1.6) : 1 - ease(u);
    if (st.k === "moon") {
      if (done) g += solid(poly(data.moon), 7) + data.seps.map((d) => solid(d, 4)).join("");
      else if (ph === "in") g += dashed(poly(data.moon), ap);
      else { const pp = partial(data.moon, MOON_CUM, w); g += dashed(poly(data.moon), 1 - ease(u) * 0.5) + solid(pp.d, 7) + `<g opacity="${clamp((u - 0.85) / 0.15)}">${data.seps.map((d) => solid(d, 4)).join("")}</g>`; octo = { p: pp.at, flip: pp.dx < 0 }; }
    } else if (st.k === "cat") {
      if (done) g += tailShape(poly(data.tail)) + `<path d="${poly(data.cat)} Z" fill="${PAPER}"/>` + solid(poly(data.cat) + " Z", 6);
      else if (ph === "in") g += dashed(poly(data.tail), ap) + dashed(poly(data.cat) + " Z", ap);
      else {
        const wc = clamp(w / CAT_FRAC), wt = clamp((w - CAT_FRAC) / (1 - CAT_FRAC));
        g += dashed(poly(data.tail), 1 - wt * 0.6) + `<path d="${poly(data.cat)} Z" fill="${PAPER}" opacity="${ease(wc).toFixed(3)}"/>` + dashed(poly(data.cat) + " Z", 1 - wc * 0.6);
        const pc = partial(data.cat, CAT_CUM, wc); g += solid(pc.d, 6); let pa = pc;
        if (wt > 0) { const ptl = partial(data.tail, TAIL_CUM, wt); g = g.replace(`<path d="${poly(data.cat)} Z" fill="${PAPER}"`, tailShape(ptl.d) + `<path d="${poly(data.cat)} Z" fill="${PAPER}"`); pa = ptl; }
        octo = { p: pa.at, flip: pa.dx < 0 };
      }
    } else {
      if (st.fillO) g += done ? fillPoly(st, 1) : ph === "out" ? fillPoly(st, w) : "";
      g += elsSvg(st, w, done ? 0 : ph === "in" ? ap * 0.8 : 0.8 * (1 - ease(u) * 0.3));
      if (isCur && ph === "out") { const pp = partial(st.walk, CUM[k], w); octo = { p: pp.at, flip: pp.dx < 0 }; }
    }
  }
  // 章魚位置：吸氣時從上一段終點跳到這段起點
  const endOf = (k) => ST[k].walk[ST[k].walk.length - 1], startOf = (k) => ST[k].walk[0];
  let state = "ready", pose = "wave", fill = 0.4, flip = false, walking = false, pos = startOf(0), os = OS;
  if (cur && ph === "in") {
    const from = cur.i > 0 ? endOf(cur.i - 1) : [startOf(0)[0] + 60, startOf(0)[1] - 200], to = startOf(cur.i), hop = ease(u / 0.35);
    pos = [lerp(from[0], to[0], hop), lerp(from[1], to[1], hop) - Math.sin(Math.PI * clamp(u / 0.35)) * 110];
    state = "in"; pose = u < 0.35 ? "jump" : "stretch"; fill = 0.2 + 0.75 * ease(u);
  } else if (cur && octo) { pos = octo.p; flip = octo.flip; state = "out"; pose = "idle"; walking = true; fill = 0.95 - 0.75 * ease(u); }
  else if (t < BR[0].a) { pos = [startOf(0)[0] + 60, startOf(0)[1] - 200]; state = t % 3.4 < 0.15 ? "out" : "ready"; }
  if (t >= R0) {
    const ru = ease((t - R0) / 0.8), from = endOf(9);
    pos = [lerp(from[0], 640, ru), lerp(from[1], 600, ru) - Math.sin(Math.PI * clamp((t - R0) / 0.8)) * 120]; os = lerp(OS, 0.16, ru);
    state = Math.floor(t * 2) % 7 === 0 ? "out" : "happy"; pose = ru < 1 ? "jump" : "wave";
    g += `<text x="210" y="1440" font-family="Snell Roundhand,cursive" font-size="34" fill="${INK}" opacity="${clamp((t - R0 - 0.6) / 0.6)}" transform="rotate(-10 210 1440)">A7</text>`;
  }
  let fg = defs + g + octoAt(pos, state, pose, fill, flip, t, walking, os) + (walking ? bubbles(pos[0], pos[1], t) : "");
  if (cur) {
    const cnt = ph === "in" ? Math.min(4, Math.floor(u * 4) + 1) : Math.min(8, Math.floor(u * 8) + 1);
    fg += ph === "in" ? big(lang, `吸 ${cnt}`, `In ${cnt}`, "#6a3fd8", L(lang, "INHALE · 虛線浮出來", "SEE THE NEXT LINE")) : big(lang, `吐 ${cnt}`, `Out ${cnt}`, "#28a8d8", L(lang, "EXHALE · 慢慢走過去", "WALK IT INTO INK"));
    fg += `<text x="540" y="1600" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="800" fill="#a99be0">${L(lang, `第 ${cur.i + 1} / ${BR.length} 口`, `Breath ${cur.i + 1} / ${BR.length}`)}</text>`;
  } else if (t < data.intro) fg += `<g opacity="${clamp((t - 0.8) / 0.8)}">${big(lang, "吐一口氣，畫一筆", "Breathe out, draw a line", "#6a3fd8", L(lang, "EP3 · 月亮上的貓", "EP3 · MOON CAT"))}</g>` +
    `<g opacity="${clamp((t - 4) / 0.8)}"><text x="540" y="1600" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="38" font-weight="700" fill="#e6e0fa">${L(lang, "吸 4 秒・吐 8 秒・十口氣", "In 4 · Out 8 · ten breaths")}</text></g>`;
  else if (t >= R0 && t < END) fg += `<g opacity="${clamp((t - R0 - 0.3) / 0.5)}">${cue(lang, L(lang, "畫好了！", "Done!"), 300, "#fff6a8")}</g>`;
  const cap = CAP.find((c) => t >= c.a && t < c.b), co = cap ? Math.min(clamp((t - cap.a) / 0.3), clamp((cap.b - t) / 0.3)) : 0;
  if (cap && t < END) fg += `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1720)}</g>`;
  fg += `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#cfc6f2" opacity="0.7">FEELFUL</text>`;
  const endO = clamp((t - END) / 0.6);
  if (endO > 0) fg += `<g opacity="${endO.toFixed(2)}"><rect width="${W}" height="${H}" fill="#1b1c36" opacity="0.88"/>` +
    `<text x="540" y="560" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 70 : 60}" font-weight="900" fill="#fff6a8">${L(lang, "吐一口氣，畫一筆", "Doodle Breath")}</text>` +
    `<text x="540" y="640" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="800" fill="#fff" opacity="0.85">EP3 · ${L(lang, "月亮上的貓", "Moon Cat")}</text>` +
    `<text x="540" y="1180" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 44 : 38}" font-weight="800" fill="#fff">${L(lang, "下次換一個圖案，一起畫", "New pattern next time. Draw with us")}</text>` +
    `<text x="540" y="1640" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff" opacity="0.85">Feelful · ${L(lang, "晚安，好好呼吸", "Good night. Breathe easy")}</text></g>`;
  const dark = Math.max(1 - ease(t / 0.8), ease((t - TOTAL + 1.2) / 1.2));
  if (dark > 0.001) fg += `<rect width="${W}" height="${H}" fill="#101122" opacity="${dark.toFixed(3)}"/>`;
  return (
    <AbsoluteFill style={{ background: "#1b1c36" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: fg }} />
      {endO > 0 && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: 390, top: 760, width: 300, opacity: endO }} />}
    </AbsoluteFill>
  );
};
